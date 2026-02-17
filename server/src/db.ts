import Database from 'better-sqlite3';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scryptSync, randomBytes, timingSafeEqual, randomUUID } from 'node:crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '..', 'aztecpay.db');

const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS orgs (
    id   INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT    NOT NULL UNIQUE
  );

  CREATE TABLE IF NOT EXISTS users (
    id     TEXT    PRIMARY KEY,
    org_id INTEGER NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
    email  TEXT    NOT NULL UNIQUE,
    hash   TEXT    NOT NULL,
    name   TEXT    NOT NULL,
    role   TEXT    NOT NULL CHECK(role IN ('admin', 'employee'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token      TEXT    PRIMARY KEY,
    user_id    TEXT    NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS invoices (
    id          TEXT    PRIMARY KEY,
    org_id      INTEGER NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
    employee_id TEXT    NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    amount      REAL    NOT NULL,
    description TEXT    NOT NULL,
    date        TEXT    NOT NULL,
    status      TEXT    NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected', 'paid')),
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  );
`);

// --- Interfaces ---

export interface OrgRow {
  id: number;
  name: string;
}

export interface UserRow {
  id: string;
  org_id: number;
  email: string;
  hash: string;
  name: string;
  role: 'admin' | 'employee';
}

export interface SessionRow {
  token: string;
  user_id: string;
  expires_at: number;
}

export interface Invoice {
  id: string;
  org_id: number;
  employee_id: string;
  amount: number;
  description: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected' | 'paid';
  created_at: string;
  employee_name?: string;
  employee_email?: string;
}

// --- Prepared Statements ---

const stmts = {
  // Orgs
  insertOrg: db.prepare('INSERT INTO orgs (name) VALUES (?)'),
  getOrgByName: db.prepare('SELECT * FROM orgs WHERE name = ?'),

  // Users
  insertUser: db.prepare(
    'INSERT INTO users (id, org_id, email, hash, name, role) VALUES (?, ?, ?, ?, ?, ?)'
  ),
  getUserByEmail: db.prepare('SELECT * FROM users WHERE email = ?'),
  getUserById: db.prepare('SELECT * FROM users WHERE id = ?'),
  getEmployeesByOrg: db.prepare(
    "SELECT id, org_id, email, name, role FROM users WHERE org_id = ? AND role = 'employee'"
  ),

  // Sessions
  insertSession: db.prepare(
    'INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)'
  ),
  getSession: db.prepare(
    'SELECT * FROM sessions WHERE token = ? AND expires_at > ?'
  ),
  deleteSession: db.prepare('DELETE FROM sessions WHERE token = ?'),
  deleteExpiredSessions: db.prepare('DELETE FROM sessions WHERE expires_at <= ?'),

  // Invoices
  insertInvoice: db.prepare(
    'INSERT INTO invoices (id, org_id, employee_id, amount, description, date, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ),
  getInvoicesByOrg: db.prepare(`
    SELECT i.*, u.name AS employee_name, u.email AS employee_email
    FROM invoices i
    JOIN users u ON u.id = i.employee_id
    WHERE i.org_id = ?
    ORDER BY i.created_at DESC
  `),
  getInvoicesByEmployee: db.prepare(
    'SELECT * FROM invoices WHERE employee_id = ? ORDER BY created_at DESC'
  ),
  getInvoiceById: db.prepare('SELECT * FROM invoices WHERE id = ?'),
  updateInvoiceStatus: db.prepare('UPDATE invoices SET status = ? WHERE id = ?'),
  getApprovedInvoicesByOrg: db.prepare(`
    SELECT i.*, u.name AS employee_name, u.email AS employee_email
    FROM invoices i
    JOIN users u ON u.id = i.employee_id
    WHERE i.org_id = ? AND i.status = 'approved'
    ORDER BY i.created_at ASC
  `),
};

// --- Password Hashing ---

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  const derived = scryptSync(password, salt, 64);
  return timingSafeEqual(derived, Buffer.from(hash, 'hex'));
}

// --- Org Functions ---

export function getOrCreateOrg(name: string): OrgRow {
  let org = stmts.getOrgByName.get(name) as OrgRow | undefined;
  if (!org) {
    stmts.insertOrg.run(name);
    org = stmts.getOrgByName.get(name) as OrgRow;
  }
  return org;
}

// --- User Functions ---

export function getUserByEmail(email: string): UserRow | undefined {
  return stmts.getUserByEmail.get(email) as UserRow | undefined;
}

export function getUserById(id: string): UserRow | undefined {
  return stmts.getUserById.get(id) as UserRow | undefined;
}

export function createUser(
  orgId: number, email: string, password: string, name: string, role: 'admin' | 'employee'
): void {
  const id = randomUUID();
  const hash = hashPassword(password);
  stmts.insertUser.run(id, orgId, email, hash, name, role);
}

export function getEmployeesByOrg(orgId: number): Omit<UserRow, 'hash'>[] {
  return stmts.getEmployeesByOrg.all(orgId) as Omit<UserRow, 'hash'>[];
}

// --- Session Functions ---

export function createSession(token: string, userId: string, expiresAt: number): void {
  stmts.insertSession.run(token, userId, expiresAt);
}

export function getSession(token: string): SessionRow | undefined {
  return stmts.getSession.get(token, Date.now()) as SessionRow | undefined;
}

export function deleteSession(token: string): void {
  stmts.deleteSession.run(token);
}

export function pruneExpiredSessions(): void {
  stmts.deleteExpiredSessions.run(Date.now());
}

// --- Invoice Functions ---

export function createInvoice(
  orgId: number, employeeId: string, amount: number, description: string, date: string
): Invoice {
  const id = randomUUID();
  const createdAt = new Date().toISOString();
  stmts.insertInvoice.run(id, orgId, employeeId, amount, description, date, 'pending', createdAt);
  return { id, org_id: orgId, employee_id: employeeId, amount, description, date, status: 'pending', created_at: createdAt };
}

export function getInvoicesByOrg(orgId: number): Invoice[] {
  return stmts.getInvoicesByOrg.all(orgId) as Invoice[];
}

export function getInvoicesByEmployee(employeeId: string): Invoice[] {
  return stmts.getInvoicesByEmployee.all(employeeId) as Invoice[];
}

export function getInvoiceById(id: string): Invoice | undefined {
  return stmts.getInvoiceById.get(id) as Invoice | undefined;
}

export function getApprovedInvoicesByOrg(orgId: number): Invoice[] {
  return stmts.getApprovedInvoicesByOrg.all(orgId) as Invoice[];
}

export function setInvoiceStatus(id: string, status: 'approved' | 'rejected' | 'paid'): boolean {
  const result = stmts.updateInvoiceStatus.run(status, id);
  return result.changes > 0;
}

// --- Seed ---

const aztecOrg = getOrCreateOrg('Aztec');

function seedUser(orgId: number, email: string, name: string, role: 'admin' | 'employee') {
  if (!getUserByEmail(email)) {
    createUser(orgId, email, 'aztec123', name, role);
    console.log(`[db] Seeded ${role}: ${email}`);
  }
}

seedUser(aztecOrg.id, 'admin@aztecpay.com', 'Admin', 'admin');
seedUser(aztecOrg.id, 'john@aztecpay.com', 'John Doe', 'employee');
seedUser(aztecOrg.id, 'anon@aztecpay.com', 'Anon Fox', 'employee');
