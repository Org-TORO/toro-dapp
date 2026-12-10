// Server only. Reads batches committed by the Toro field app straight from Solana devnet: no indexer,
// no backend. A batch account lives at PDA ["batch", sha256(batch code)] of FIELD_PROGRAM_ID and holds
// the catch fields, the data hash and both co-signers. Layout mirrors the program's `Batch` account
// (same order as toro_internal/toro_chain/internal/program/program.go DecodeBatch).
import { createHash } from "node:crypto";
import { unstable_cache } from "next/cache";
import { decodeBase58, encodeBase58 } from "./base58";
import { FIELD_PROGRAM_ID, SOLANA_RPC_URL } from "./toro";
import type { ProductLot } from "./trace";

export type FieldBatch = {
  batchCode: string;
  batchAccount: string;
  entityAccount: string;
  orgId: string | null;
  dataHash: string;
  batchType: "fresh" | "frozen";
  catchingDate: number;
  catchingLocation: string;
  catchingMethod: string;
  fishType: string;
  fishQuality: string;
  fishQuantity: string;
  mainStaff: string;
  secondStaff: string;
  approvedAt: number;
  committedAt: number;
  txHash: string | null;
};

export type FieldBatchSummary = Pick<FieldBatch, "batchCode" | "fishType" | "committedAt">;

const sha256 = (...parts: Uint8Array[]) => {
  const hash = createHash("sha256");
  for (const part of parts) hash.update(part);
  return new Uint8Array(hash.digest());
};
const utf8 = (text: string) => new TextEncoder().encode(text);
const accountDiscriminator = (name: string) => sha256(utf8(`account:${name}`)).slice(0, 8);
const BATCH_DISCRIMINATOR = accountDiscriminator("Batch");
const ENTITY_DISCRIMINATOR = accountDiscriminator("Entity");

// ed25519 point decompression (RFC 8032 §5.1.3, ZIP-215 rules, as Solana's is_on_curve): a 32-byte
// string is on the curve when x² = (y² − 1) / (d·y² + 1) has a square root mod p.
const P = (BigInt(1) << BigInt(255)) - BigInt(19);
const D = BigInt("37095705934669439343138083508754565189542113879843219016388785533085940283555");

const mod = (a: bigint) => ((a % P) + P) % P;
function pow(base: bigint, exponent: bigint): bigint {
  let result = BigInt(1);
  let b = mod(base);
  for (let e = exponent; e > BigInt(0); e >>= BigInt(1)) {
    if (e & BigInt(1)) result = mod(result * b);
    b = mod(b * b);
  }
  return result;
}

function isOnCurve(bytes: Uint8Array): boolean {
  const le = Uint8Array.from(bytes);
  le[31] &= 0x7f;
  const y = mod(BigInt(`0x${Buffer.from(le).reverse().toString("hex")}`));
  const y2 = mod(y * y);
  const u = mod(y2 - BigInt(1));
  const v = mod(D * y2 + BigInt(1));
  const v3 = mod(v * v * v);
  const x = mod(u * v3 * pow(u * v3 * v3 * v, (P - BigInt(5)) / BigInt(8)));
  const vx2 = mod(v * x * x);
  return vx2 === u || vx2 === mod(-u);
}

/** Solana's findProgramAddress: the first bump (from 255 down) whose hash is off the ed25519 curve. */
function findProgramAddress(seeds: Uint8Array[], programId: string): string {
  const program = decodeBase58(programId);
  const marker = utf8("ProgramDerivedAddress");
  for (let bump = 255; bump >= 0; bump--) {
    const candidate = sha256(...seeds, Uint8Array.of(bump), program, marker);
    if (!isOnCurve(candidate)) return encodeBase58(candidate);
  }
  throw new Error("no program address");
}

export const batchAccountFor = (batchCode: string) =>
  findProgramAddress([utf8("batch"), sha256(utf8(batchCode))], FIELD_PROGRAM_ID);

async function rpc<T>(method: string, params: unknown[]): Promise<T> {
  const response = await fetch(SOLANA_RPC_URL, {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  if (!response.ok) throw new Error(`RPC ${method}: HTTP ${response.status}`);
  const body = (await response.json()) as { result?: T; error?: { message: string } };
  if (body.error) throw new Error(`RPC ${method}: ${body.error.message}`);
  return body.result as T;
}

class Reader {
  private offset = 0;
  private view: DataView;
  constructor(private bytes: Uint8Array) {
    this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  }
  take(n: number) {
    if (this.offset + n > this.bytes.length) throw new Error("account data too short");
    const out = this.bytes.slice(this.offset, this.offset + n);
    this.offset += n;
    return out;
  }
  u8() { return this.take(1)[0]; }
  u32() { const v = this.view.getUint32(this.offset, true); this.take(4); return v; }
  u64() { const v = this.view.getBigUint64(this.offset, true); this.take(8); return v; }
  i64() { const v = this.view.getBigInt64(this.offset, true); this.take(8); return Number(v); }
  pubkey() { return encodeBase58(this.take(32)); }
  str() { return new TextDecoder().decode(this.take(this.u32())); }
}

const sameBytes = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((x, i) => x === b[i]);

function decodeBatch(data: Uint8Array, batchAccount: string): Omit<FieldBatch, "orgId" | "txHash"> | null {
  if (!sameBytes(data.slice(0, 8), BATCH_DISCRIMINATOR)) return null;
  const r = new Reader(data.slice(8));
  return {
    batchAccount,
    entityAccount: r.pubkey(),
    batchCode: r.str(),
    dataHash: Buffer.from(r.take(32)).toString("hex"),
    batchType: r.u8() === 1 ? "frozen" : "fresh",
    catchingDate: r.i64(),
    catchingLocation: r.str(),
    catchingMethod: r.str(),
    fishType: r.str(),
    fishQuality: r.str(),
    fishQuantity: r.str(),
    mainStaff: r.pubkey(),
    secondStaff: r.pubkey(),
    approvedAt: r.i64(),
    committedAt: r.i64(),
  };
}

type AccountInfo = { value: { data: [string, string] } | null };
const fromBase64 = (data: string) => new Uint8Array(Buffer.from(data, "base64"));

async function readAccount(address: string): Promise<Uint8Array | null> {
  const info = await rpc<AccountInfo>("getAccountInfo", [address, { encoding: "base64", commitment: "confirmed" }]);
  return info.value ? fromBase64(info.value.data[0]) : null;
}

/** The batch with this code, or null if none was committed. Throws only when devnet cannot be reached. */
export async function fetchFieldBatch(batchCode: string): Promise<FieldBatch | null> {
  const batchAccount = batchAccountFor(batchCode);
  const data = await readAccount(batchAccount);
  const batch = data ? decodeBatch(data, batchAccount) : null;
  if (!batch) return null;

  const [entity, signatures] = await Promise.all([
    readAccount(batch.entityAccount).catch(() => null),
    rpc<{ signature: string; err: unknown }[]>("getSignaturesForAddress", [
      batchAccount,
      { limit: 25, commitment: "confirmed" },
    ]).catch(() => []),
  ]);
  const orgId =
    entity && sameBytes(entity.slice(0, 8), ENTITY_DISCRIMINATOR) ? new Reader(entity.slice(8)).u64().toString() : null;
  // The account is created by the commit transaction, so the oldest successful signature is that commit.
  const commit = [...signatures].reverse().find((s) => !s.err);
  return { ...batch, orgId, txHash: commit?.signature ?? null };
}

/** The most recently committed batches, newest first. */
export async function listFieldBatches(limit = 6): Promise<FieldBatchSummary[]> {
  const accounts = await rpc<{ pubkey: string; account: { data: [string, string] } }[]>("getProgramAccounts", [
    FIELD_PROGRAM_ID,
    {
      encoding: "base64",
      commitment: "confirmed",
      filters: [{ memcmp: { offset: 0, bytes: encodeBase58(BATCH_DISCRIMINATOR) } }],
    },
  ]);
  return accounts
    .map((a) => {
      try {
        return decodeBatch(fromBase64(a.account.data[0]), a.pubkey);
      } catch {
        return null;
      }
    })
    .filter((b): b is NonNullable<typeof b> => b !== null)
    // Only batches from the field app (BATCH-<id>), not test fixtures written straight to the program.
    .filter((b) => b.batchCode.startsWith("BATCH-"))
    .sort((a, b) => b.committedAt - a.committedAt)
    .slice(0, limit)
    .map(({ batchCode, fishType, committedAt }) => ({ batchCode, fishType, committedAt }));
}

// Codes from the field app look like BATCH-1796632339987. Anything else is answered without asking devnet.
const CODE = /^[A-Za-z0-9_-]{1,64}$/;

/** The passport for a field-app batch code, or null if no such batch is on chain. Throws if devnet is down. */
export async function fetchFieldBatchLot(code: string): Promise<ProductLot | null> {
  const wanted = code.trim();
  if (!CODE.test(wanted)) return null;
  // Codes are stored upper case; a typed "batch-123" should still find "BATCH-123".
  const batch =
    (await fetchFieldBatch(wanted)) ??
    (wanted !== wanted.toUpperCase() ? await fetchFieldBatch(wanted.toUpperCase()) : null);
  return batch ? fieldBatchToLot(batch) : null;
}

export const listCachedFieldBatches = unstable_cache(listFieldBatches, ["recent-field-batches"], {
  revalidate: 20,
});

const batchMissing = new Error("Field batch not found");
const loadCachedFieldBatchLot = unstable_cache(async (code: string) => {
  const lot = await fetchFieldBatchLot(code);
  // Cache committed records. A missing batch can appear as soon as it is signed.
  if (!lot) throw batchMissing;
  return lot;
}, ["field-batch-passport"], { revalidate: 60 });

export async function fetchCachedFieldBatchLot(code: string): Promise<ProductLot | null> {
  const wanted = code.trim();
  if (!CODE.test(wanted)) return null;
  try {
    return await loadCachedFieldBatchLot(wanted);
  } catch (error) {
    if (error === batchMissing) return null;
    throw error;
  }
}

// d/m/yyyy, the format the demo lots use ("15/5/2024").
const vnDate = (seconds: number) =>
  new Date(seconds * 1000).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "numeric", month: "numeric", year: "numeric" });

/** Shapes a field batch like a trace lot, so the passport page shows it as stage 1 (catch · source). */
export function fieldBatchToLot(batch: FieldBatch): ProductLot {
  return {
    lotCode: batch.batchCode,
    totalCans: 0,
    packagingDate: batch.catchingDate,
    batches: [
      {
        batchId: batch.batchCode,
        batchHash: `0x${batch.dataHash}`,
        sourceType: "Vessel",
        trace: [
          {
            stage: 1,
            stageName: "Source",
            txHash: batch.txHash ?? "",
            timestamp: batch.committedAt,
            recorder: batch.mainStaff,
            details: {
              "Source Type": "Vessel",
              "Fish Species": batch.fishType,
              "Catch Date": vnDate(batch.catchingDate),
              "Fishing Method": batch.catchingMethod,
              "Catch Area": batch.catchingLocation,
              Region: batch.catchingLocation,
              "Catch Weight (kg)": batch.fishQuantity,
              Grade: batch.fishQuality,
            },
          },
        ],
      },
    ],
    lotTraces: [],
    fieldBatch: batch,
  };
}
