import type { Metadata } from "next";
import SwingExplorer from "@/components/swing/SwingExplorer";
import { getSeats, getSeatSummaries, getStateSummary } from "@/lib/data";
import { getPolls } from "@/lib/news";
import { POLLS_URL, type Range } from "@/lib/news/polls";
import { regionOf } from "@/lib/regions";
import { BLOCS, type PollPreset, type SwingSeat } from "@/lib/swing";

const mid = (r: Range | null) => (r ? (r.lo + r.hi) / 2 : null);

export const metadata: Metadata = {
  title: "Swingometer: build your own 2027 result",
  description: "Shift votes between the NDA, the SP and its allies, and the BSP, and see which of UP's 403 seats change hands.",
};

export default async function SwingPage() {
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
  // Turn each published vote-share poll into a swing from the 2022 result in today's alliances:
  // half the change in the NDA's lead over the SP side moves from one bloc to the other.
  const y22 = getStateSummary().find((y) => y.year === 2022)!;
  const share = (codes: string[]) => y22.parties.filter((p) => codes.includes(p.party)).reduce((a, p) => a + p.share, 0);
  const base = { nda: share(BLOCS.today.NDA), sp: share(BLOCS.today.INDIA), bsp: share(["BSP"]) };
  const published = await getPolls();
  const ownSeats = new Map(
    (published?.seats ?? []).map((p) => [p.pollster, { nda: mid(p.nda) ?? 0, sp: mid(p.spPlus) ?? 0 }] as const),
  );
  const polls: PollPreset[] = (published?.votes ?? [])
    .map((p) => ({ p, nda: mid(p.nda), sp: mid(p.spPlus), bsp: mid(p.bsp) }))
    .filter((x): x is typeof x & { nda: number; sp: number } => x.nda != null && x.sp != null)
    .map(({ p, nda, sp, bsp }) => ({
      pollster: p.pollster,
      date: p.date,
      time: Date.parse(p.date) || 0,
      nda,
      sp,
      bsp,
      toNda: Math.round(((nda - sp - (base.nda - base.sp)) / 2) * 2) / 2,
      toBsp: bsp == null ? 0 : Math.round((bsp - base.bsp) * 2) / 2,
      own: ownSeats.get(p.pollster) ?? null,
    }))
    .sort((a, b) => a.time - b.time);
  return <SwingExplorer seats={seats} summaries={getSeatSummaries()} polls={polls} base={base} pollsUrl={POLLS_URL} />;
}
