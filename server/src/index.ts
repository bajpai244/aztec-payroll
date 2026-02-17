import { createServer, IncomingMessage, ServerResponse } from 'node:http';
import { randomUUID } from 'node:crypto';
import {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from './db.js';

const PORT = 3002;

function cors(res: ServerResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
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

const server = createServer(async (req, res) => {
  cors(res);

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = req.url || '';
  const method = req.method || '';

  // Health
  if (method === 'GET' && url === '/health') {
    json(res, 200, { status: 'ok', uptime: process.uptime() });
    return;
  }

  // GET /api/employees
  if (method === 'GET' && url === '/api/employees') {
    const employees = getAllEmployees();
    json(res, 200, employees);
    return;
  }

  // POST /api/employees
  if (method === 'POST' && url === '/api/employees') {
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
