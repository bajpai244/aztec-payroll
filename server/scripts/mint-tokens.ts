#!/usr/bin/env tsx
/**
 * Mint tokens to the server account on Aztec localnet.
 *
 * Reads token address and server account from deployment.json
 * (created by deploy-token.ts).
 *
 * Prerequisites:
 *   - Aztec sandbox running at http://localhost:8080 (or set AZTEC_NODE_URL)
 *   - deployment.json exists (run deploy-token first)
 *
 * Usage:
 *   yarn mint-tokens                  # mint default 10,000 USDC
 *   yarn mint-tokens -- --amount 50000  # mint 50,000 USDC
 */

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { logConfig } from "../src/config.js";
import {
  connectToNode,
  getServerWallet,
  loadToken,
  mintPublic,
  balancePublic,
  AztecAddress,
} from "../src/aztec.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEPLOYMENT_PATH = path.resolve(__dirname, "../deployment.json");
const DECIMALS = 6;
const DEFAULT_AMOUNT = 10_000; // 10,000 USDC

function parseArgs(): { amount: number } {
  const args = process.argv.slice(2);
  let amount = DEFAULT_AMOUNT;
  const idx = args.indexOf("--amount");
  if (idx !== -1 && args[idx + 1]) {
    amount = Number(args[idx + 1]);
    if (isNaN(amount) || amount <= 0) {
      console.error("Invalid --amount value. Must be a positive number.");
      process.exit(1);
    }
  }
  return { amount };
}

async function main() {
  const { amount } = parseArgs();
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
  console.log(`Mint amount:    ${amount.toLocaleString()} USDC`);

  // 2. Connect
  console.log("\nConnecting to Aztec localnet...");
  const node = await connectToNode();

  // 3. Set up wallet (need the same test accounts to have signing authority)
  console.log("Setting up server wallet...");
  const { wallet } = await getServerWallet(node);

  // 4. Load the deployed token
  console.log("Loading token contract...");
  const token = await loadToken(wallet, tokenAddress);

  // 5. Check balance before
  const balanceBefore = await balancePublic(token, serverAccount, serverAccount);
  console.log(`\nBalance before: ${Number(balanceBefore) / 10 ** DECIMALS} USDC`);

  // 6. Mint
  const rawAmount = BigInt(amount) * BigInt(10 ** DECIMALS);
  console.log(`Minting ${amount.toLocaleString()} USDC...`);
  await mintPublic(token, serverAccount, serverAccount, rawAmount);

  // 7. Check balance after
  const balanceAfter = await balancePublic(token, serverAccount, serverAccount);
  console.log(`Balance after:  ${Number(balanceAfter) / 10 ** DECIMALS} USDC`);

  console.log("\n" + "=".repeat(60));
  console.log(`Minted ${amount.toLocaleString()} USDC to server account`);
  console.log("=".repeat(60));
}

main().catch((err) => {
  console.error("\nMint failed:", err);
  process.exit(1);
});
