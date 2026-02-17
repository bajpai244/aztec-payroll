import { createServer, IncomingMessage, ServerResponse } from 'node:http';
import { randomUUID } from 'node:crypto';
import {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getAdminByEmail,
  getAdminById,
  verifyPassword,
  createSession,
  getSession,
  deleteSession,
  pruneExpiredSessions,
} from './db.js';

const PORT = 3002;
const TWO_DAYS_MS = 2 * 24 * 60 * 60 * 1000;
const THIRTY_MIN_MS = 30 * 60 * 1000;

function cors(res: ServerResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function json(res: ServerResponse, status: number, data: unknown) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

function requireAuth(req: IncomingMessage, res: ServerResponse): boolean {
  const authHeader = req.headers['authorization'] ?? '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  if (!token || !getSession(token)) {
    json(res, 401, { error: 'Unauthorized' });
    return false;
  }
  return true;
}

const server = createServer(async (req, res) => {
  cors(res);

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = req.url || '';
  const method = req.method || '';

  // --- Health ---

  if (method === 'GET' && url === '/health') {
    json(res, 200, { status: 'ok', uptime: process.uptime() });
    return;
  }

  // --- Auth Routes ---

  // POST /auth/login
  if (method === 'POST' && url === '/auth/login') {
    try {
      const body = JSON.parse(await readBody(req));
      const { email, password, remember } = body;
      if (!email || !password) {
        json(res, 400, { error: 'Email and password are required' });
        return;
      }
      const adminRow = getAdminByEmail(email);
      if (!adminRow || !verifyPassword(password, adminRow.hash)) {
        json(res, 401, { error: 'Invalid email or password' });
        return;
      }
      const token = randomUUID();
      const expiresAt = Date.now() + (remember ? TWO_DAYS_MS : THIRTY_MIN_MS);
      createSession(token, adminRow.id, expiresAt);
      pruneExpiredSessions();
      json(res, 200, { token, email: adminRow.email });
    } catch {
      json(res, 400, { error: 'Invalid JSON body' });
    }
    return;
  }

  // POST /auth/logout
  if (method === 'POST' && url === '/auth/logout') {
    const authHeader = req.headers['authorization'] ?? '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    if (token) deleteSession(token);
    json(res, 200, { ok: true });
    return;
  }

  // GET /auth/me
  if (method === 'GET' && url === '/auth/me') {
    const authHeader = req.headers['authorization'] ?? '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    if (!token) {
      json(res, 401, { error: 'No token' });
      return;
    }
    const session = getSession(token);
    if (!session) {
      json(res, 401, { error: 'Session expired or invalid' });
      return;
    }
    const adminRow = getAdminById(session.admin_id);
    json(res, 200, { email: adminRow?.email ?? '' });
    return;
  }

  // --- Employee Routes (protected) ---

  // GET /api/employees
  if (method === 'GET' && url === '/api/employees') {
    if (!requireAuth(req, res)) return;
    const employees = getAllEmployees();
    json(res, 200, employees);
    return;
  }

  // POST /api/employees
  if (method === 'POST' && url === '/api/employees') {
    if (!requireAuth(req, res)) return;
    try {
      const body = JSON.parse(await readBody(req));
      const { name, email, role, monthly_salary } = body;
      if (!name || !email || !role || typeof monthly_salary !== 'number' || monthly_salary <= 0) {
        json(res, 400, { error: 'Missing or invalid fields: name, email, role, monthly_salary' });
        return;
      }
      const employee = createEmployee(randomUUID(), name, email, role, monthly_salary);
      json(res, 201, employee);
    } catch {
      json(res, 400, { error: 'Invalid JSON body' });
    }
    return;
  }

  // PUT /api/employees/:id
  const putMatch = method === 'PUT' && url.match(/^\/api\/employees\/([a-f0-9-]+)$/);
  if (putMatch) {
    if (!requireAuth(req, res)) return;
    const id = putMatch[1];
    const existing = getEmployeeById(id);
    if (!existing) {
      json(res, 404, { error: 'Employee not found' });
      return;
    }
    try {
      const body = JSON.parse(await readBody(req));
      const name = body.name ?? existing.name;
      const email = body.email ?? existing.email;
      const role = body.role ?? existing.role;
      const monthly_salary = body.monthly_salary ?? existing.monthly_salary;
      if (typeof monthly_salary !== 'number' || monthly_salary <= 0) {
        json(res, 400, { error: 'Invalid monthly_salary' });
        return;
      }
      updateEmployee(id, name, email, role, monthly_salary);
      json(res, 200, { ...existing, name, email, role, monthly_salary });
    } catch {
      json(res, 400, { error: 'Invalid JSON body' });
    }
    return;
  }

  // DELETE /api/employees/:id
  const delMatch = method === 'DELETE' && url.match(/^\/api\/employees\/([a-f0-9-]+)$/);
  if (delMatch) {
    if (!requireAuth(req, res)) return;
    const id = delMatch[1];
    const deleted = deleteEmployee(id);
    if (!deleted) {
      json(res, 404, { error: 'Employee not found' });
      return;
    }
    json(res, 200, { ok: true });
    return;
  }

  json(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
