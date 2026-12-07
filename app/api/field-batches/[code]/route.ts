import { NextResponse } from "next/server";
import { fetchFieldBatchLot } from "@/src/lib/field-batch";

// One batch co-signed in the Toro field app, shaped as a trace lot for the passport page.
export async function GET(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  try {
    const lot = await fetchFieldBatchLot(code);
    if (!lot) {
      // Short cache: the batch may be committed a moment later.
      return NextResponse.json({ error: "not found" }, { status: 404, headers: { "cache-control": "public, s-maxage=5" } });
    }
    // A committed batch never changes.
    return NextResponse.json(lot, { headers: { "cache-control": "public, s-maxage=86400, stale-while-revalidate=604800" } });
  } catch (error) {
    console.error("field batch lookup failed", error);
    return NextResponse.json({ error: "devnet unavailable" }, { status: 503 });
  }
}
