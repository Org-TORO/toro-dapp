import TraceDetailClient from "./TraceDetailClient";
import FieldBatchPassport from "./FieldBatchPassport";
import traceIndex from "@/src/data/traceIndex.json";
import { fetchCachedFieldBatchLot } from "@/src/lib/field-batch";
import { fetchProductLot } from "@/src/lib/trace";
import { passportQr } from "../passport-qr";

export function generateStaticParams() {
  return Object.keys(traceIndex.lots).map((id) => ({ id }));
}

// Build indexed lots ahead of time and render other passports on demand.
export const dynamicParams = true;
export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  return { title: `TORO Trace — ${id}` };
}

export default async function TraceDetailPage({ params }: Props) {
  const { id } = await params;
  const product = await fetchProductLot(id);
  if (!product) {
    let result: "missing" | "failed" = "missing";
    try {
      const batch = await fetchCachedFieldBatchLot(id);
      if (batch) {
        const qrUrl = await passportQr(batch.lotCode);
        return <TraceDetailClient key={id} id={id} product={batch} qrUrl={qrUrl} />;
      }
    } catch (error) {
      console.error("field batch lookup failed", error);
      result = "failed";
    }
    return <FieldBatchPassport key={id} id={id} initialResult={result} checkedAt={Date.now()} />;
  }

  const qrUrl = await passportQr(product.lotCode);
  return <TraceDetailClient key={id} id={id} product={product} qrUrl={qrUrl} />;
}
