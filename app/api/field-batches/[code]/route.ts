import { NextResponse } from "next/server";
import { fetchCachedFieldBatchLot } from "@/src/lib/field-batch";

// One batch co-signed in the Toro field app, shaped as a trace lot for the passport page.
export async function GET(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  try {
    const lot = await fetchCachedFieldBatchLot(code);
    if (!lot) {
      return NextResponse.json({ error: "not found" }, { status: 404, headers: { "cache-control": "no-store" } });
    }
    // The account is committed, but supporting RPC calls can fail independently.
    const cacheControl = lot.fieldBatch?.orgId && lot.fieldBatch.txHash
      ? "public, s-maxage=86400, stale-while-revalidate=604800"
      : "public, s-maxage=20";
    return NextResponse.json(lot, { headers: { "cache-control": cacheControl } });
  } catch (error) {
    console.error("field batch lookup failed", error);
    return NextResponse.json({ error: "devnet unavailable" }, { status: 503 });
  }
}
