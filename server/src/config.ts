import "dotenv/config";

export const AZTEC_NODE_URL = process.env.AZTEC_NODE_URL || "http://localhost:8080";

export function logConfig(): void {
  console.log("=".repeat(60));
  console.log("Aztec Payroll - Localnet Configuration");
  console.log("=".repeat(60));
  console.log(`Node URL: ${AZTEC_NODE_URL}`);
  console.log(`Proving: disabled (localnet)`);
  console.log("=".repeat(60));
}
