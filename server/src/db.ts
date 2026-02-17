import Database from 'better-sqlite3';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scryptSync, randomBytes, timingSafeEqual } from 'node:crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '..', 'aztecpay.db');

const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS employees (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    role TEXT NOT NULL,
    monthly_salary REAL NOT NULL,
    added_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    hash TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );
`);

// --- Interfaces ---

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  monthly_salary: number;
  added_at: string;
}

export interface AdminRow {
  id: number;
  email: string;
  hash: string;
}

export interface SessionRow {
  token: string;
  admin_id: number;
  expires_at: number;
}

// --- Prepared Statements ---

const stmts = {
  // Employees
  getAll: db.prepare('SELECT * FROM employees ORDER BY added_at DESC'),
  getById: db.prepare('SELECT * FROM employees WHERE id = ?'),
  insert: db.prepare(
    'INSERT INTO employees (id, name, email, role, monthly_salary, added_at) VALUES (?, ?, ?, ?, ?, ?)'
  ),
  update: db.prepare(
    'UPDATE employees SET name = ?, email = ?, role = ?, monthly_salary = ? WHERE id = ?'
  ),
  delete: db.prepare('DELETE FROM employees WHERE id = ?'),

  // Admins
  getAdminByEmail: db.prepare('SELECT * FROM admins WHERE email = ?'),
  getAdminById: db.prepare('SELECT * FROM admins WHERE id = ?'),
  insertAdmin: db.prepare('INSERT INTO admins (email, hash) VALUES (?, ?)'),

  // Sessions
  insertSession: db.prepare('INSERT INTO sessions (token, admin_id, expires_at) VALUES (?, ?, ?)'),
  getSession: db.prepare('SELECT * FROM sessions WHERE token = ? AND expires_at > ?'),
  deleteSession: db.prepare('DELETE FROM sessions WHERE token = ?'),
  deleteExpiredSessions: db.prepare('DELETE FROM sessions WHERE expires_at <= ?'),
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

// --- Employee Functions ---

export function getAllEmployees(): Employee[] {
  return stmts.getAll.all() as Employee[];
}

export function getEmployeeById(id: string): Employee | undefined {
  return stmts.getById.get(id) as Employee | undefined;
}

export function createEmployee(
  id: string,
  name: string,
  email: string,
  role: string,
  monthlySalary: number
): Employee {
  const addedAt = new Date().toISOString();
  stmts.insert.run(id, name, email, role, monthlySalary, addedAt);
  return { id, name, email, role, monthly_salary: monthlySalary, added_at: addedAt };
}

export function updateEmployee(
  id: string,
  name: string,
  email: string,
  role: string,
  monthlySalary: number
): boolean {
  const result = stmts.update.run(name, email, role, monthlySalary, id);
  return result.changes > 0;
}

export function deleteEmployee(id: string): boolean {
  const result = stmts.delete.run(id);
  return result.changes > 0;
}

// --- Admin Functions ---

export function getAdminByEmail(email: string): AdminRow | undefined {
  return stmts.getAdminByEmail.get(email) as AdminRow | undefined;
}

export function getAdminById(id: number): AdminRow | undefined {
  return stmts.getAdminById.get(id) as AdminRow | undefined;
}

export function createAdmin(email: string, password: string): void {
  const hash = hashPassword(password);
  stmts.insertAdmin.run(email, hash);
}

// --- Session Functions ---

export function createSession(token: string, adminId: number, expiresAt: number): void {
  stmts.insertSession.run(token, adminId, expiresAt);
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

// --- Seed Admin ---

const SEED_EMAIL = 'admin@aztecpay.com';
const SEED_PASSWORD = 'aztec123';

const existing = getAdminByEmail(SEED_EMAIL);
if (!existing) {
  createAdmin(SEED_EMAIL, SEED_PASSWORD);
  console.log(`[db] Seeded admin: ${SEED_EMAIL}`);
}
