import Database from 'better-sqlite3';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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
  )
`);

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  monthly_salary: number;
  added_at: string;
}

const stmts = {
  getAll: db.prepare('SELECT * FROM employees ORDER BY added_at DESC'),
  getById: db.prepare('SELECT * FROM employees WHERE id = ?'),
  insert: db.prepare(
    'INSERT INTO employees (id, name, email, role, monthly_salary, added_at) VALUES (?, ?, ?, ?, ?, ?)'
  ),
  update: db.prepare(
    'UPDATE employees SET name = ?, email = ?, role = ?, monthly_salary = ? WHERE id = ?'
  ),
  delete: db.prepare('DELETE FROM employees WHERE id = ?'),
};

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
