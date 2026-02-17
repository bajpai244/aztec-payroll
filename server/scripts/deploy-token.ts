#!/usr/bin/env tsx
/**
 * Deploy a USDC token contract to Aztec localnet.
 *
 * Prerequisites:
 *   - Aztec sandbox running at http://localhost:8080 (or set AZTEC_NODE_URL)
 *
 * Usage:
 *   yarn deploy-token
 *
 * Outputs:
 *   - deployment.json  (token address + server account info)
 */

import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { logConfig } from "../src/config.js";
import { connectToNode, getServerWallet, deployToken, mintPublic, balancePublic } from "../src/aztec.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEPLOYMENT_PATH = path.resolve(__dirname, "../deployment.json");

async function main() {
  logConfig();

  // 1. Connect to the local node
  console.log("\nConnecting to Aztec localnet...");
  const node = await connectToNode();

  // 2. Set up the server wallet using sandbox test accounts
  console.log("\nSetting up server wallet...");
  const { wallet, serverAccount, accounts } = await getServerWallet(node);
  console.log(`Server account (minter): ${serverAccount}`);
  console.log(`Total test accounts loaded: ${accounts.length}`);

  // 3. Deploy the token contract
  console.log("\nDeploying USDC token contract...");
  const token = await deployToken(wallet, serverAccount);
  console.log(`Token deployed at: ${token.address}`);

  // 4. Verification: mint a small amount and check balance
  console.log("\nVerifying: minting 1000 USDC to server account...");
  const amount = 1000n * 1_000_000n; // 1000 USDC (6 decimals)
  await mintPublic(token, serverAccount, serverAccount, amount);

  const balance = await balancePublic(token, serverAccount, serverAccount);
  console.log(`Server public balance: ${Number(balance) / 1e6} USDC`);

  // 5. Save deployment info
  const deployment = {
    environment: "localnet",
    tokenAddress: token.address.toString(),
    serverAccount: serverAccount.toString(),
    deployedAt: new Date().toISOString(),
  };

  writeFileSync(DEPLOYMENT_PATH, JSON.stringify(deployment, null, 2));

  console.log("\n" + "=".repeat(60));
  console.log("Deployment complete!");
  console.log("=".repeat(60));
  console.log(`Token address:  ${deployment.tokenAddress}`);
  console.log(`Server account: ${deployment.serverAccount}`);
  console.log(`Saved to:       ${DEPLOYMENT_PATH}`);
  console.log("=".repeat(60));
  console.log("\nNext steps:");
  console.log("  yarn mint-tokens           # mint more tokens to the server account");
  console.log("  yarn dev                   # start the server");
  console.log("=".repeat(60));
}

main().catch((err) => {
  console.error("\nDeployment failed:", err);
  process.exit(1);
});
