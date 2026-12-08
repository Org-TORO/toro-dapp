// ───────── Deployed TORO program ─────────
// Single source of truth. The program itself lives in the toro-contracts repo;
// this file pins which deployment this app talks about.
//
// When the program is redeployed to a new address, change PROGRAM_ID here and
// re-run `pnpm run idl:sync` so src/idl/toro.json matches.

export const PROGRAM_ID = "2cbYretd93guxpURxqhq1UedBtwSHzT2NX6MsrBc4FWc";
export const CLUSTER = "devnet";

// The field-ledger program: batches that main staff and second staff co-sign (2 of 2) in the Toro
// field app (toro.com.vn/sandbox) are committed here. Read live by src/lib/field-batch.ts.
export const FIELD_PROGRAM_ID = "BsjrWm8pVsSvyBzjDCPZR86PFH4HXK1HhJaVMTiD55ep";
export const SOLANA_RPC_URL = process.env.SOLANA_RPC_URL || "https://api.devnet.solana.com";

export const solscanAccountUrl = (address: string = PROGRAM_ID) =>
  `https://solscan.io/account/${address}?cluster=${CLUSTER}`;

export const solscanTxUrl = (txHash: string) =>
  `https://solscan.io/tx/${txHash}?cluster=${CLUSTER}`;
