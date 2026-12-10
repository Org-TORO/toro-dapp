import { NextResponse } from "next/server";
import { listCachedFieldBatches } from "@/src/lib/field-batch";

// The latest batches co-signed in the Toro field app, for the explorer's "just recorded" chips.
export async function GET() {
  try {
    const batches = await listCachedFieldBatches();
    return NextResponse.json(batches, { headers: { "cache-control": "public, s-maxage=20, stale-while-revalidate=60" } });
  } catch (error) {
    console.error("field batch list failed", error);
    return NextResponse.json([], { status: 503 });
  }
}
