import type { Metadata } from "next";
import SwingExplorer from "@/components/swing/SwingExplorer";
import { getSeats, getSeatSummaries } from "@/lib/data";
import { regionOf } from "@/lib/regions";
import type { SwingSeat } from "@/lib/swing";

export const metadata: Metadata = {
  title: "Swingometer: build your own 2027 result",
  description: "Shift votes between the NDA, the SP and its allies, and the BSP, and see which of UP's 403 seats change hands.",
};

export default function SwingPage() {
  const seats: SwingSeat[] = getSeats().map((s) => {
    const e = s.elections[2];
    const shares: Record<string, number> = {};
    for (const c of e.candidates) {
      if (c.share == null || c.party === "NOTA") continue;
      // Independents and tiny parties are compared one by one, so key independents by name.
      const key = c.party === "IND" ? `IND:${c.name}` : c.party;
      shares[key] = (shares[key] ?? 0) + c.share;
    }
    return {
      no: s.no,
      slug: s.slug,
      name: s.name,
      district: s.district,
      region: regionOf(s.subRegion)?.name ?? s.subRegion,
      won: e.winner.party,
      shares,
    };
  });
  return <SwingExplorer seats={seats} summaries={getSeatSummaries()} />;
}
