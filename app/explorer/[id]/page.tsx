import TraceDetailClient from "./TraceDetailClient";
import traceIndex from "@/src/data/traceIndex.json";
import { fetchProductLot } from "@/src/lib/trace";
import { fetchFieldBatchLot } from "@/src/lib/field-batch";
import QRCode from "qrcode";

export function generateStaticParams() {
  return Object.keys(traceIndex.lots).map((id) => ({ id }));
}

// Unknown codes (e.g. counterfeit scans) must render on demand so the
// page can show the unverified-product warning.
export const dynamicParams = true;

// Codes not in the static index are looked up on devnet (batches co-signed in the Toro field app).
// Re-check every 30 s, so a code looked up before its batch was committed doesn't stay "unverified".
export const revalidate = 30;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  return { title: `TORO Trace — ${id}` };
}

export default async function TraceDetailPage({ params }: Props) {
  const { id } = await params;
  const product = (await fetchProductLot(id)) ?? (await fetchFieldBatchLot(id));
  const qrUrl = product ? await QRCode.toDataURL(
    `https://toro-dapp.vercel.app/explorer/${encodeURIComponent(product.lotCode)}`,
    { width: 164, margin: 4, color: { dark: "#0f2a5f", light: "#ffffff" } },
  ) : "";
  return <TraceDetailClient key={id} id={id} product={product} qrUrl={qrUrl} />;
}
