#!/usr/bin/env tsx
/**
 * Generate a claimable payment link (compatible with aztec-pay's /claim page).
 *
 * Prerequisites:
 *   - Aztec sandbox running at http://localhost:8080 (or set AZTEC_NODE_URL)
 *   - deployment.json exists (run deploy-token first)
 *   - Server account has enough public USDC balance (run mint-tokens if needed)
 *
 * Usage:
 *   yarn generate-link -- --amount 50
 *   yarn generate-link -- --amount 100 --message "January salary"
 *
 * Environment:
 *   CLAIM_BASE_URL  - Base URL for claim page (default: http://localhost:5173)
 */

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { logConfig } from "../src/config.js";
import {
  connectToNode,
  getServerWallet,
  loadToken,
  balancePublic,
  generatePaymentLink,
  AztecAddress,
} from "../src/aztec.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEPLOYMENT_PATH = path.resolve(__dirname, "../deployment.json");
const DECIMALS = 6;

function parseArgs(): { amount: number; message: string } {
  const args = process.argv.slice(2);
  let amount = 0;
  let message = "";

  const amountIdx = args.indexOf("--amount");
  if (amountIdx !== -1 && args[amountIdx + 1]) {
    amount = Number(args[amountIdx + 1]);
  }

  const msgIdx = args.indexOf("--message");
  if (msgIdx !== -1 && args[msgIdx + 1]) {
    message = args[msgIdx + 1];
  }

  if (!amount || amount <= 0) {
    console.error("Usage: generate-link --amount <USDC amount> [--message <text>]");
    process.exit(1);
  }

  return { amount, message };
}

async function main() {
  const { amount, message } = parseArgs();
  logConfig();

  // 1. Load deployment info
  let deployment: { tokenAddress: string; serverAccount: string };
  try {
    deployment = JSON.parse(readFileSync(DEPLOYMENT_PATH, "utf-8"));
  } catch {
    console.error(`Could not read ${DEPLOYMENT_PATH}`);
    console.error("Run deploy-token first:  yarn deploy-token");
    process.exit(1);
  }

  const tokenAddress = AztecAddress.fromString(deployment.tokenAddress);
  const serverAccount = AztecAddress.fromString(deployment.serverAccount);

  console.log(`\nToken:          ${tokenAddress}`);
  console.log(`Server account: ${serverAccount}`);
  console.log(`Amount:         ${amount} USDC`);
  if (message) console.log(`Message:        ${message}`);

  // 2. Connect and set up wallet
  console.log("\nConnecting to Aztec localnet...");
  const node = await connectToNode();

  console.log("Setting up server wallet...");
  const { wallet } = await getServerWallet(node);

  // 3. Load token and check balance
  console.log("Loading token contract...");
  const token = await loadToken(wallet, tokenAddress);

  const rawAmount = BigInt(Math.floor(amount * 10 ** DECIMALS));
  const balance = await balancePublic(token, serverAccount, serverAccount);

  if (balance < rawAmount) {
    console.error(
      `\nInsufficient balance: ${Number(balance) / 10 ** DECIMALS} USDC (need ${amount} USDC)`
    );
    console.error("Run mint-tokens first:  yarn mint-tokens");
    process.exit(1);
  }

  console.log(`Balance:        ${Number(balance) / 10 ** DECIMALS} USDC`);

  // 4. Generate payment link
  console.log(`\nGenerating payment link for ${amount} USDC...`);
  const link = await generatePaymentLink(wallet, token, serverAccount, amount, message);

  // 5. Print result
  console.log("\n" + "=".repeat(60));
  console.log("Claimable link generated!");
  console.log("=".repeat(60));
  console.log(`\n${link}\n`);
  console.log("=".repeat(60));

  const newBalance = await balancePublic(token, serverAccount, serverAccount);
  console.log(`Server balance: ${Number(newBalance) / 10 ** DECIMALS} USDC`);
  console.log("=".repeat(60));
}

main().catch((err) => {
  console.error("\nLink generation failed:", err);
  process.exit(1);
});
