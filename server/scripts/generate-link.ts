#!/usr/bin/env tsx
/**
 * Generate a claimable payment link (compatible with aztec-pay's /claim page).
 *
 * Transfers tokens from the server's public balance to an ephemeral account's
 * private balance, then prints a link that can be opened in aztec-pay to claim.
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
  transferPublicToPrivate,
  AztecAddress,
  Fr,
} from "../src/aztec.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEPLOYMENT_PATH = path.resolve(__dirname, "../deployment.json");
const DECIMALS = 6;
const CLAIM_BASE_URL = process.env.CLAIM_BASE_URL || "http://localhost:5173";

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

  // 4. Create ephemeral account
  console.log("\nCreating ephemeral account...");
  const ephemeralSecret = Fr.random();
  const ephemeralSalt = Fr.random();
  const ephemeralAccount = await wallet.createSchnorrAccount(ephemeralSecret, ephemeralSalt);
  console.log(`Ephemeral addr: ${ephemeralAccount.address}`);

  // 5. Transfer public -> private (shield to ephemeral)
  console.log(`Transferring ${amount} USDC to ephemeral account (public -> private)...`);
  await transferPublicToPrivate(token, serverAccount, ephemeralAccount.address, rawAmount);
  console.log("Transfer complete.");

  // 6. Build link data (matching aztec-pay's format exactly)
  const linkData = {
    secret: ephemeralSecret.toString(),
    salt: ephemeralSalt.toString(),
    ephemeralAddress: ephemeralAccount.address.toString(),
    senderAddress: serverAccount.toString(),
    amount: amount.toString(),
    message: message || "",
    tokenAddress: tokenAddress.toString(),
  };

  const encoded = Buffer.from(JSON.stringify(linkData)).toString("base64");
  const link = `${CLAIM_BASE_URL}/claim?data=${encoded}`;

  // 7. Print result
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
