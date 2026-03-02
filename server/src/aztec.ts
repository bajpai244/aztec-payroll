import { createAztecNodeClient, type AztecNode } from "@aztec/aztec.js/node";
import { Fr } from "@aztec/aztec.js/fields";
import { AztecAddress } from "@aztec/aztec.js/addresses";
import { EmbeddedWallet } from "@aztec/wallets/embedded";
import { getInitialTestAccountsData } from "@aztec/accounts/testing";
import {
  TokenContract,
  TokenContractArtifact,
} from "@defi-wonderland/aztec-standards/artifacts/src/artifacts/Token.js";
import { AZTEC_NODE_URL, CLAIM_BASE_URL } from "./config.js";

/**
 * Connect to the local Aztec node.
 */
export async function connectToNode(): Promise<AztecNode> {
  const node = createAztecNodeClient(AZTEC_NODE_URL);
  const info = await node.getNodeInfo();
  console.log(
    `Connected to Aztec node v${info.nodeVersion} (chain ${info.chainId})`
  );
  return node;
}

/**
 * Create a EmbeddedWallet using the sandbox's built-in test accounts.
 * Returns the wallet and the first account address (used as the "server" account).
 */
export async function getServerWallet(node: AztecNode): Promise<{
  wallet: EmbeddedWallet;
  serverAccount: AztecAddress;
  accounts: AztecAddress[];
}> {
  const wallet = await EmbeddedWallet.create(node, { pxeOptions: { proverEnabled: false } });
  const accountsData = await getInitialTestAccountsData();
  const accounts: AztecAddress[] = [];

  for (const accData of accountsData.slice(0, 3)) {
    const account = await wallet.createSchnorrAccount(
      accData.secret,
      accData.salt
    );
    accounts.push(account.address);
  }

  return { wallet, serverAccount: accounts[0], accounts };
}

/**
 * Deploy a new token contract (USDC) with the given admin as minter.
 */
export async function deployToken(
  wallet: EmbeddedWallet,
  admin: AztecAddress,
  name = "USDC",
  symbol = "USDC",
  decimals = 6
): Promise<TokenContract> {
  const token = await TokenContract.deployWithOpts(
    { wallet, method: "constructor_with_minter" },
    name,
    symbol,
    decimals,
    admin, // minter
    admin // upgrade_authority
  ).send({ from: admin });
  return token;
}

/**
 * Load an already-deployed token contract by address.
 * Fetches the contract instance from the node and registers it with the PXE
 * so that private function calls (e.g. transfer_public_to_private) work.
 */
export async function loadToken(
  wallet: EmbeddedWallet,
  tokenAddress: AztecAddress
): Promise<TokenContract> {
  const node = createAztecNodeClient(AZTEC_NODE_URL);
  const instance = await node.getContract(tokenAddress);
  if (!instance) {
    throw new Error(`Token contract not found on node at ${tokenAddress}`);
  }
  await wallet.registerContract(instance, TokenContractArtifact);
  return TokenContract.at(tokenAddress, wallet);
}

/**
 * Mint tokens to a recipient's public balance. Localnet has no fees.
 */
export async function mintPublic(
  token: TokenContract,
  minter: AztecAddress,
  to: AztecAddress,
  amount: bigint
): Promise<void> {
  await token.methods.mint_to_public(to, amount).send({ from: minter });
}

/**
 * Transfer tokens from a public balance to a private balance (shielding).
 */
export async function transferPublicToPrivate(
  token: TokenContract,
  from: AztecAddress,
  to: AztecAddress,
  amount: bigint
): Promise<void> {
  await token.methods
    .transfer_public_to_private(from, to, amount, 0n)
    .send({ from });
}

/**
 * Check the public balance of an address.
 */
export async function balancePublic(
  token: TokenContract,
  address: AztecAddress,
  from: AztecAddress
): Promise<bigint> {
  return token.methods.balance_of_public(address).simulate({ from });
}

/**
 * Generate a claimable payment link (aztec-pay compatible).
 * Creates an ephemeral account, shields tokens to it, returns the claim URL.
 */
export async function generatePaymentLink(
  wallet: EmbeddedWallet,
  token: TokenContract,
  serverAccount: AztecAddress,
  amount: number,
  message: string
): Promise<string> {
  const DECIMALS = 6;
  const rawAmount = BigInt(Math.floor(amount * 10 ** DECIMALS));

  // Create ephemeral account
  const ephemeralSecret = Fr.random();
  const ephemeralSalt = Fr.random();
  const ephemeralAccount = await wallet.createSchnorrAccount(
    ephemeralSecret,
    ephemeralSalt
  );

  // Shield tokens to ephemeral account
  await transferPublicToPrivate(
    token,
    serverAccount,
    ephemeralAccount.address,
    rawAmount
  );

  // Encode link data (matches aztec-pay format)
  const linkData = {
    secret: ephemeralSecret.toString(),
    salt: ephemeralSalt.toString(),
    ephemeralAddress: ephemeralAccount.address.toString(),
    senderAddress: serverAccount.toString(),
    amount: amount.toString(),
    message: message || "",
    tokenAddress: token.address.toString(),
  };

  const encoded = Buffer.from(JSON.stringify(linkData)).toString("base64");
  return `${CLAIM_BASE_URL}/claim?data=${encoded}`;
}

export { Fr, AztecAddress, EmbeddedWallet, TokenContract };
