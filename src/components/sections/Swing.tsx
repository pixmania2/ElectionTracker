import SwingExplorer from "@/components/swing/SwingExplorer";
import { getSeats, getSeatSummaries, getStateSummary } from "@/lib/data";
import { getPolls } from "@/lib/news";
import { pollsUrl, type Range } from "@/lib/news/polls";
import { regionOf } from "@/lib/content";
import { STATES, type StateCode } from "@/lib/states";
import type { PollPreset, SwingSeat } from "@/lib/swing";

const mid = (r: Range | null) => (r ? (r.lo + r.hi) / 2 : null);

export default async function SwingSection({ st }: { st: StateCode }) {
  const seats: SwingSeat[] = getSeats(st).map((s) => {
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
      region: regionOf(st, s.subRegion)?.name ?? s.subRegion,
      won: e.winner.party,
      shares,
    };
  });
  // Turn each published vote-share poll into a swing from the 2022 result in today's alliances:
  // half the change in bloc A's lead over bloc B moves from one bloc to the other.
  const y22 = getStateSummary(st).find((y) => y.year === 2022)!;
  const share = (codes: string[]) => y22.parties.filter((p) => codes.includes(p.party)).reduce((a, p) => a + p.share, 0);
  const { today } = STATES[st].swing.blocs;
  const base = { a: share(today.A), b: share(today.B), c: share(today.C) };
  const published = await getPolls(st);
  const ownSeats = new Map(
    (published?.seats ?? []).map((p) => [p.pollster, { a: mid(p.A) ?? 0, b: mid(p.B) ?? 0 }] as const),
  );
  const polls: PollPreset[] = (published?.votes ?? [])
    .map((p) => ({ p, a: mid(p.A), b: mid(p.B), c: mid(p.C) }))
    .filter((x): x is typeof x & { a: number; b: number } => x.a != null && x.b != null)
    .map(({ p, a, b, c }) => ({
      pollster: p.pollster,
      date: p.date,
      time: Date.parse(p.date) || 0,
      a,
      b,
      c,
      toA: Math.round(((a - b - (base.a - base.b)) / 2) * 2) / 2,
      toC: c == null ? 0 : Math.round((c - base.c) * 2) / 2,
      sample: p.sample,
      source: p.source,
      own: ownSeats.get(p.pollster) ?? null,
    }))
    .sort((a, b) => a.time - b.time);
  return <SwingExplorer st={st} seats={seats} summaries={getSeatSummaries(st)} polls={polls} base={base} pollsUrl={pollsUrl(st)} />;
}
