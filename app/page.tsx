import ExpansionMap from "@/components/ExpansionMap";
import { fetchProductLot } from "@/src/lib/trace";
import LandingPageClient from "./LandingPageClient";

export default async function LandingPage() {
  const lot = await fetchProductLot("TORO-01");
  return <LandingPageClient lot={lot} expansionMap={<ExpansionMap />} />;
}
