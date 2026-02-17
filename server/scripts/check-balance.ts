#!/usr/bin/env tsx
/**
 * Check token balances on Aztec localnet.
 *
 * Reads token address and server account from deployment.json.
 *
 * Usage:
 *   yarn check-balance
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
  AztecAddress,
} from "../src/aztec.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEPLOYMENT_PATH = path.resolve(__dirname, "../deployment.json");
const DECIMALS = 6;

async function main() {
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

  // 2. Connect
  console.log("\nConnecting to Aztec localnet...");
  const node = await connectToNode();

  // 3. Set up wallet
  console.log("Setting up server wallet...");
  const { wallet, accounts } = await getServerWallet(node);

  // 4. Load token
  console.log("Loading token contract...");
  const token = await loadToken(wallet, tokenAddress);

  // 5. Show balances
  console.log("\n" + "=".repeat(60));
  console.log(`Token: ${tokenAddress}`);
  console.log("=".repeat(60));

  for (let i = 0; i < accounts.length; i++) {
    const addr = accounts[i];
    const balance = await balancePublic(token, addr, addr);
    const label = addr.equals(serverAccount) ? " (server)" : "";
    console.log(
      `  Account ${i}${label}: ${(Number(balance) / 10 ** DECIMALS).toLocaleString()} USDC`
    );
    console.log(`    ${addr}`);
  }

  console.log("=".repeat(60));
}

main().catch((err) => {
  console.error("\nFailed to check balances:", err);
  process.exit(1);
});
