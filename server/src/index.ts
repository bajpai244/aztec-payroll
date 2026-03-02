import { createServer, IncomingMessage, ServerResponse } from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getUserByEmail,
  getUserById,
  getEmployeesByOrg,
  verifyPassword,
  createSession,
  getSession,
  deleteSession,
  pruneExpiredSessions,
  createInvoice,
  getInvoicesByOrg,
  getInvoicesByEmployee,
  getInvoiceById,
  setInvoiceStatus,
  getApprovedInvoicesByOrg,
  type UserRow,
} from './db.js';
import {
  connectToNode,
  getServerWallet,
  loadToken,
  balancePublic,
  generatePaymentLink,
  AztecAddress,
  type EmbeddedWallet,
  type TokenContract,
} from './aztec.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEPLOYMENT_PATH = path.resolve(__dirname, '..', 'deployment.json');

// --- Lazy Aztec connection (initialized on first balance request) ---

let aztecWallet: EmbeddedWallet | null = null;
let aztecToken: TokenContract | null = null;
let aztecServerAccount: AztecAddress | null = null;
let aztecInitPromise: Promise<void> | null = null;

function loadDeployment(): { tokenAddress: string; serverAccount: string } | null {
  try {
    return JSON.parse(readFileSync(DEPLOYMENT_PATH, 'utf-8'));
  } catch {
    return null;
  }
}

async function ensureAztec(): Promise<boolean> {
  if (aztecToken && aztecWallet && aztecServerAccount) return true;

  if (aztecInitPromise) {
    await aztecInitPromise;
    return !!(aztecToken && aztecWallet && aztecServerAccount);
  }

  aztecInitPromise = (async () => {
    const deployment = loadDeployment();
    if (!deployment) return;

    const node = await connectToNode();
    const { wallet, serverAccount } = await getServerWallet(node);
    const tokenAddress = AztecAddress.fromString(deployment.tokenAddress);
    const token = await loadToken(wallet, tokenAddress);

    aztecWallet = wallet;
    aztecToken = token;
    aztecServerAccount = AztecAddress.fromString(deployment.serverAccount);
  })();

  await aztecInitPromise;
  return !!(aztecToken && aztecWallet && aztecServerAccount);
}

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

function getAuthUser(req: IncomingMessage, res: ServerResponse): UserRow | null {
  const authHeader = req.headers['authorization'] ?? '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  if (!token) {
    json(res, 401, { error: 'Unauthorized' });
    return null;
  }
  const session = getSession(token);
  if (!session) {
    json(res, 401, { error: 'Unauthorized' });
    return null;
  }
  const user = getUserById(session.user_id);
  if (!user) {
    json(res, 401, { error: 'Unauthorized' });
    return null;
  }
  return user;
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
      const user = getUserByEmail(email);
      if (!user || !verifyPassword(password, user.hash)) {
        json(res, 401, { error: 'Invalid email or password' });
        return;
      }
      const token = randomUUID();
      const expiresAt = Date.now() + (remember ? TWO_DAYS_MS : THIRTY_MIN_MS);
      createSession(token, user.id, expiresAt);
      pruneExpiredSessions();
      json(res, 200, { token, id: user.id, email: user.email, role: user.role, name: user.name });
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
    const user = getUserById(session.user_id);
    if (!user) {
      json(res, 401, { error: 'User not found' });
      return;
    }
    json(res, 200, { id: user.id, email: user.email, role: user.role, name: user.name });
    return;
  }

  // --- Employee Routes (admin only) ---

  // GET /api/employees
  if (method === 'GET' && url === '/api/employees') {
    const user = getAuthUser(req, res);
    if (!user) return;
    if (user.role !== 'admin') {
      json(res, 403, { error: 'Forbidden' });
      return;
    }
    json(res, 200, getEmployeesByOrg(user.org_id));
    return;
  }

  // --- Invoice Routes ---

  // GET /api/invoices
  if (method === 'GET' && url === '/api/invoices') {
    const user = getAuthUser(req, res);
    if (!user) return;
    const invoices = user.role === 'admin'
      ? getInvoicesByOrg(user.org_id)
      : getInvoicesByEmployee(user.id);
    json(res, 200, invoices);
    return;
  }

  // POST /api/invoices
  if (method === 'POST' && url === '/api/invoices') {
    const user = getAuthUser(req, res);
    if (!user) return;
    if (user.role !== 'employee') {
      json(res, 403, { error: 'Only employees can create invoices' });
      return;
    }
    try {
      const body = JSON.parse(await readBody(req));
      const { amount, description, date } = body;
      if (!amount || typeof amount !== 'number' || amount <= 0 || !description || !date) {
        json(res, 400, { error: 'Missing or invalid fields: amount, description, date' });
        return;
      }
      const invoice = createInvoice(user.org_id, user.id, amount, description, date);
      json(res, 201, invoice);
    } catch {
      json(res, 400, { error: 'Invalid JSON body' });
    }
    return;
  }

  // POST /api/invoices/pay-approved
  if (method === 'POST' && url === '/api/invoices/pay-approved') {
    const user = getAuthUser(req, res);
    if (!user) return;
    if (user.role !== 'admin') {
      json(res, 403, { error: 'Forbidden' });
      return;
    }
    try {
      const ready = await ensureAztec();
      if (!ready) {
        json(res, 503, { error: 'Aztec not configured — run deploy-token first' });
        return;
      }
      const approved = getApprovedInvoicesByOrg(user.org_id);
      if (approved.length === 0) {
        json(res, 400, { error: 'No approved invoices to pay' });
        return;
      }

      console.log(`[Pay] Processing ${approved.length} approved invoice(s)...`);
      const results: { invoiceId: string; employeeName: string; amount: number; link: string }[] = [];

      for (const inv of approved) {
        console.log(`[Pay] Generating link for invoice ${inv.id} (${inv.employee_name} — $${inv.amount})...`);
        const link = await generatePaymentLink(
          aztecWallet!,
          aztecToken!,
          aztecServerAccount!,
          inv.amount,
          `Payment for: ${inv.description}`,
        );
        setInvoiceStatus(inv.id, 'paid');
        results.push({
          invoiceId: inv.id,
          employeeName: inv.employee_name ?? 'Unknown',
          amount: inv.amount,
          link,
        });
        console.log(`[Pay] Invoice ${inv.id} paid.`);
      }

      console.log(`[Pay] All ${results.length} invoice(s) paid.`);
      json(res, 200, { results });
    } catch (err: any) {
      console.error('[Pay] Payment failed:', err.message);
      json(res, 500, { error: `Payment failed: ${err.message}` });
    }
    return;
  }

  // PUT /api/invoices/:id/approve
  const approveMatch = method === 'PUT' && url.match(/^\/api\/invoices\/([a-f0-9-]+)\/approve$/);
  if (approveMatch) {
    const user = getAuthUser(req, res);
    if (!user) return;
    if (user.role !== 'admin') {
      json(res, 403, { error: 'Forbidden' });
      return;
    }
    const invoice = getInvoiceById(approveMatch[1]);
    if (!invoice || invoice.org_id !== user.org_id) {
      json(res, 404, { error: 'Invoice not found' });
      return;
    }
    setInvoiceStatus(approveMatch[1], 'approved');
    json(res, 200, { ok: true, status: 'approved' });
    return;
  }

  // PUT /api/invoices/:id/reject
  const rejectMatch = method === 'PUT' && url.match(/^\/api\/invoices\/([a-f0-9-]+)\/reject$/);
  if (rejectMatch) {
    const user = getAuthUser(req, res);
    if (!user) return;
    if (user.role !== 'admin') {
      json(res, 403, { error: 'Forbidden' });
      return;
    }
    const invoice = getInvoiceById(rejectMatch[1]);
    if (!invoice || invoice.org_id !== user.org_id) {
      json(res, 404, { error: 'Invoice not found' });
      return;
    }
    setInvoiceStatus(rejectMatch[1], 'rejected');
    json(res, 200, { ok: true, status: 'rejected' });
    return;
  }

  // --- Aztec Balance ---

  // GET /api/aztec/balance
  if (method === 'GET' && url === '/api/aztec/balance') {
    const user = getAuthUser(req, res);
    if (!user) return;
    if (user.role !== 'admin') {
      json(res, 403, { error: 'Forbidden' });
      return;
    }
    try {
      const ready = await ensureAztec();
      if (!ready) {
        json(res, 503, { error: 'Aztec not configured — run deploy-token first' });
        return;
      }
      const balance = await balancePublic(aztecToken!, aztecServerAccount!, aztecServerAccount!);
      json(res, 200, {
        balance: Number(balance) / 1e6,
        raw: balance.toString(),
        tokenAddress: aztecToken!.address.toString(),
        serverAccount: aztecServerAccount!.toString(),
      });
    } catch (err: any) {
      console.error('[Aztec] Balance check failed:', err.message);
      json(res, 500, { error: 'Failed to fetch Aztec balance' });
    }
    return;
  }

  json(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
