# Aztec Payroll

A privacy-focused payroll application built on the [Aztec Network](https://aztec.network/). Employees submit invoices, admins approve them, and payments are processed as private transactions using Aztec's zero-knowledge infrastructure.

## Architecture

```
aztec-payroll/
├── frontend/          # SvelteKit web application
│   └── src/
│       ├── routes/    # Pages (login, dashboard, portal)
│       └── lib/       # Stores, utilities
├── server/            # Node.js API server
│   ├── src/           # HTTP server, DB layer, Aztec integration
│   └── scripts/       # CLI utilities (deploy, mint, etc.)
└── README.md
```

### Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | SvelteKit 2, Svelte 5, TypeScript, Vite |
| Backend    | Node.js (native HTTP server)            |
| Database   | SQLite 3 (better-sqlite3)               |
| Blockchain | Aztec.js SDK (devnet)                   |
| Auth       | Session tokens (UUID) stored in SQLite  |

## Prerequisites

- **Node.js** >= 18
- **npm**
- **Aztec Sandbox** running locally (for payment features)
  - Default node URL: `http://localhost:8080`

## Getting Started

### 1. Install dependencies

```sh
# Frontend
cd frontend && npm install

# Server
cd ../server && npm install
```

### 2. Start the Aztec Sandbox (optional, required for payments)

Follow the [Aztec docs](https://docs.aztec.network/) to start a local sandbox. The server connects to `http://localhost:8080` by default.

### 3. Deploy the token contract (optional, required for payments)

```sh
cd server
npm run deploy-token
```

This deploys a USDC token contract on the local Aztec network and saves the deployment info to `server/deployment.json`.

### 4. Mint test tokens (optional)

```sh
cd server
npm run mint-tokens
```

### 5. Start the server

```sh
cd server
npm run dev
```

The API server starts on `http://localhost:3002`.

### 6. Start the frontend

```sh
cd frontend
npm run dev
```

The frontend starts on `http://localhost:5173`.

## Default Accounts

All seeded accounts use the password **`aztec123`**.

| Role     | Email                | Name      |
|----------|----------------------|-----------|
| Admin    | `admin@aztecpay.com` | Admin     |
| Employee | `john@aztecpay.com`  | John Doe  |
| Employee | `anon@aztecpay.com`  | Anon Fox  |

## Features

### Authentication

- Role-based login (Admin / Employee tabs)
- Session tokens with configurable expiry (30 min or 2 days with "Remember me")
- Automatic session validation on app startup

### Employee Portal (`/portal`)

- Submit invoices with amount, description, and date
- Track invoice status: **pending** → **approved** / **rejected** → **paid**
- View personal invoice history

### Admin Dashboard (`/dashboard`)

- View team members
- Review all organization invoices
- Approve or reject pending invoices
- Batch-pay all approved invoices via Aztec private transfers
- Monitor server USDC balance on the Aztec network

### Aztec Payment Flow

1. Employee submits an invoice
2. Admin approves the invoice
3. Admin clicks **Pay All** to process approved invoices
4. For each invoice, the server:
   - Creates an ephemeral Aztec account
   - Shields (transfers public → private) USDC tokens to it
   - Generates a claimable payment link
5. Employee receives the link and can claim their private payment

## API Reference

All endpoints (except login and health) require a `Bearer` token in the `Authorization` header.

### Health

| Method | Endpoint  | Description    |
|--------|-----------|----------------|
| GET    | `/health` | Server status  |

### Authentication

| Method | Endpoint       | Description                  |
|--------|----------------|------------------------------|
| POST   | `/auth/login`  | Login with email & password  |
| POST   | `/auth/logout` | Invalidate session           |
| GET    | `/auth/me`     | Validate token & get user    |

### Employees

| Method | Endpoint          | Auth  | Description                |
|--------|-------------------|-------|----------------------------|
| GET    | `/api/employees`  | Admin | List organization employees|

### Invoices

| Method | Endpoint                       | Auth     | Description                  |
|--------|--------------------------------|----------|------------------------------|
| GET    | `/api/invoices`                | Any      | List invoices (scoped by role)|
| POST   | `/api/invoices`                | Employee | Create a new invoice         |
| PUT    | `/api/invoices/:id/approve`    | Admin    | Approve a pending invoice    |
| PUT    | `/api/invoices/:id/reject`     | Admin    | Reject a pending invoice     |
| POST   | `/api/invoices/pay-approved`   | Admin    | Pay all approved invoices    |

### Aztec

| Method | Endpoint              | Auth  | Description               |
|--------|-----------------------|-------|---------------------------|
| GET    | `/api/aztec/balance`  | Admin | Server USDC balance       |

## Database Schema

```sql
orgs     (id, name)
users    (id, org_id, email, hash, name, role)
sessions (token, user_id, expires_at)
invoices (id, org_id, employee_id, amount, description, date, status, created_at)
```

Invoice status values: `pending`, `approved`, `rejected`, `paid`.

## Environment Variables

Create a `.env` file in `server/` to override defaults:

| Variable         | Default                  | Description                    |
|------------------|--------------------------|--------------------------------|
| `AZTEC_NODE_URL` | `http://localhost:8080`  | Aztec sandbox node URL         |
| `CLAIM_BASE_URL` | `http://localhost:5173`  | Base URL for claim links       |

## Scripts

### Server

| Command                    | Description                              |
|----------------------------|------------------------------------------|
| `npm run dev`              | Start server with hot reload             |
| `npm run start`            | Start server                             |
| `npm run deploy-token`     | Deploy USDC token contract on Aztec      |
| `npm run mint-tokens`      | Mint USDC tokens to the server account   |
| `npm run check-balance`    | Check server's USDC balance              |
| `npm run generate-link`    | Generate a test payment link             |

### Frontend

| Command                    | Description                              |
|----------------------------|------------------------------------------|
| `npm run dev`              | Start dev server                         |
| `npm run build`            | Production build                         |
| `npm run preview`          | Preview production build                 |
| `npm run check`            | Type-check with svelte-check             |

## License

Private project.
