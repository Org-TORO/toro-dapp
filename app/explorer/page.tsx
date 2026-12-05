import traceIndex from "@/src/data/traceIndex.json";
import ExplorerSearch from "./ExplorerSearch";

type TraceEntry = { timestamp: number };
type LotEntry = {
  packagingDate?: number;
  batches?: { trace?: TraceEntry[] }[];
  lotTraces?: TraceEntry[];
};

/** The 5 most recently recorded demo lots (by latest on-chain tx timestamp). */
const demoLots = (Object.entries(traceIndex.lots) as [string, LotEntry][])
  .map(([code, lot]) => {
    const stamps = [
      ...(lot.batches ?? []).flatMap((b) => b.trace ?? []),
      ...(lot.lotTraces ?? []),
    ].map((t) => t.timestamp);
    return [code, stamps.length ? Math.max(...stamps) : (lot.packagingDate ?? 0)] as const;
  })
  .sort((a, b) => b[1] - a[1])
  .slice(0, 5)
  .map(([code]) => code);

export default function ExplorerPage() {
  return <ExplorerSearch demoLots={demoLots} />;
}
