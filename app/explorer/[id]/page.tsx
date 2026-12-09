import { fetchFieldBatchLot } from "@/src/lib/field-batch";
import TraceDetailClient from "./TraceDetailClient";
import traceIndex from "@/src/data/traceIndex.json";
import { fetchProductLot } from "@/src/lib/trace";
import QRCode from "qrcode";

export function generateStaticParams() {
  return Object.keys(traceIndex.lots).map((id) => ({ id }));
}

// Codes outside the static index are looked up on devnet at request time, then cached for 30 s.
// Do not call connection() or other dynamic APIs here: this route is statically generated
// (generateStaticParams), so Next.js fails those pages with DYNAMIC_SERVER_USAGE (HTTP 500).
export const dynamicParams = true;
export const revalidate = 30;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  return { title: `TORO Trace — ${id}` };
}

export default async function TraceDetailPage({ params }: Props) {
  const { id } = await params;
  let product = await fetchProductLot(id);
  let lookupFailed = false;
  if (!product) {
    try {
      product = await fetchFieldBatchLot(id);
    } catch (error) {
      console.error("field batch lookup failed", error);
      lookupFailed = true;
    }
  }
  const qrUrl = product ? await QRCode.toDataURL(
    `https://toro-dapp.vercel.app/explorer/${encodeURIComponent(product.lotCode)}`,
    { width: 164, margin: 4, color: { dark: "#0f2a5f", light: "#ffffff" } },
  ) : "";
  return <TraceDetailClient key={id} id={id} product={product} qrUrl={qrUrl} lookupFailed={lookupFailed} />;
}
