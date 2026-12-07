import traceIndex from "../data/traceIndex.json";
import { solscanTxUrl } from "./toro";
import type { FieldBatch } from "./field-batch";

// ───────── Types ─────────

export type TraceStage = {
  stage: number;
  stageName: string;
  txHash: string;
  timestamp: number;
  recorder: string;
  details: Record<string, string | number>;
};

export type ProductBatch = {
  batchId: string;
  batchHash: string;
  sourceType: string;
  trace: TraceStage[];
};

export type ProductLot = {
  lotCode: string;
  totalCans: number;
  packagingDate: number;
  batches: ProductBatch[];
  lotTraces: TraceStage[];
  /** Set when the code is a batch co-signed in the Toro field app (read live from devnet). */
  fieldBatch?: FieldBatch;
};

// ───────── Local JSON Index ─────────
// Generated from on-chain events. Re-run the indexer script after redeploying.
// When the backend indexer is ready, replace this with API calls.

const index = traceIndex as unknown as {
  lots: Record<string, ProductLot>;
};

export async function fetchProductLot(lotCode: string): Promise<ProductLot | null> {
  const wanted = lotCode.trim().toLowerCase();
  const key = Object.keys(index.lots).find((k) => k.toLowerCase() === wanted);
  if (key) return index.lots[key];
  return fetchFieldBatchLot(lotCode.trim());
}

/** Batches co-signed in the Toro field app are not in the static index: ask the live reader. */
async function fetchFieldBatchLot(code: string): Promise<ProductLot | null> {
  if (!code) return null;
  const response = await fetch(`/api/field-batches/${encodeURIComponent(code)}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`field batch lookup failed: ${response.status}`);
  return (await response.json()) as ProductLot;
}

// ───────── Explorer URL ─────────

export function explorerUrl(txHash: string): string {
  return solscanTxUrl(txHash);
}

// ═══════════════════════════════════════════════════════════════════════════════
// The index is generated from Solana devnet events. Re-run after reseeding:
//   npx tsx scripts/indexer-solana.ts
// ═══════════════════════════════════════════════════════════════════════════════
