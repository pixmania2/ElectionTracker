import type { Metadata } from "next";
import Link from "next/link";
import SegmentMap, { type MapLayer } from "@/components/SegmentMap";
import { GrowBar, Rise } from "@/components/motion";
import { LS_YEARS, getLsSegments, getLsState, getMap, getSeats } from "@/lib/data";
import { party, partyColor } from "@/lib/parties";

export const metadata: Metadata = {
  title: "The Lok Sabha view: how UP's 403 seats voted for Parliament",
  description:
    "Lok Sabha results for 2014, 2019 and 2024 counted for every assembly seat in Uttar Pradesh, and where voters split between state and national elections.",
};

// Apna Dal (Soneylal) is ADAL in Lok Sabha files and ADS in the 2022 assembly file.
const same = (p: string) => (p === "ADS" ? "ADAL" : p);
// Alliances as they stood at each election. Parties left out stood alone.
const BLOC: Record<number, Partial<Record<string, "NDA" | "OPP">>> = {
  2014: { BJP: "NDA", ADAL: "NDA" },
  2019: { BJP: "NDA", ADAL: "NDA", SP: "OPP", BSP: "OPP", RLD: "OPP" },
  2022: { BJP: "NDA", ADS: "NDA", NINSHAD: "NDA", SP: "OPP", RLD: "OPP", SBSP: "OPP" },
  2024: { BJP: "NDA", ADAL: "NDA", RLD: "NDA", SBSP: "NDA", NINSHAD: "NDA", SP: "OPP", INC: "OPP", AITC: "OPP" },
};
const OPP_NAME: Record<number, string> = { 2019: "SP-BSP-RLD alliance", 2022: "SP alliance", 2024: "SP-Congress alliance" };

export default function LokSabhaPage() {
  const seats = getSeats();
  const ls = getLsSegments();
  const state = getLsState();
  const map = getMap();

  const leads = LS_YEARS.map((y) => {
    const c = new Map<string, number>();
    for (const s of ls) c.set(s.years[y].cands[0].party, (c.get(s.years[y].cands[0].party) ?? 0) + 1);
    return { year: y, parties: [...c.entries()].sort((a, b) => b[1] - a[1]) };
  });
  const blocLeads = (y: number) => {
    let nda = 0;
    let opp = 0;
    for (const s of ls) {
      const b = BLOC[y][s.years[y].cands[0].party];
      if (b === "NDA") nda++;
      if (b === "OPP") opp++;
    }
    return { nda, opp };
  };
  const b24 = blocLeads(2024);
  const b19 = blocLeads(2019);

  // 2022 assembly winner against the 2024 Lok Sabha leader, by alliance.
  const pairs = seats.map((s, i) => {
    const a = s.elections[2].winner.party;
    const l = ls[i].years[2024].cands[0].party;
    return { s, a, l, ab: BLOC[2022][a] ?? ("OTH" as const), lb: BLOC[2024][l] ?? ("OTH" as const) };
  });
  const ndaToOpp = pairs.filter((p) => p.ab === "NDA" && p.lb === "OPP");
  const oppToNda = pairs.filter((p) => p.ab === "OPP" && p.lb === "NDA");
  const partyChanged = pairs.filter((p) => same(p.a) !== same(p.l)).length;

  // Counted the other way: 2019 Lok Sabha leader against the 2022 assembly winner.
  const split19 = seats.filter((s, i) => same(s.elections[2].winner.party) !== same(ls[i].years[2019].cands[0].party)).length;

  const legendOf = (y: number) =>
    leads.find((l) => l.year === y)!.parties.map(([p, n]) => ({ color: partyColor(p), label: `${party(p).short} ${n}` }));
  const layers: MapLayer[] = [
    ...[...LS_YEARS].reverse().map((y) => ({
      key: String(y),
      label: `Lok Sabha ${y}`,
      fills: Object.fromEntries(
        ls.map((s) => {
          const [a, b] = s.years[y].cands;
          return [
            s.no,
            {
              color: partyColor(a.party),
              opacity: 0.35 + Math.min(1, (a.share - (b?.share ?? 0)) / 25) * 0.65,
              tip: `${y}: ${party(a.party).short} led by ${(a.share - (b?.share ?? 0)).toFixed(1)} pts (${s.years[y].pc} Lok Sabha seat)`,
            },
          ];
        }),
      ),
      legend: legendOf(y),
      note: "Brighter means a bigger lead. Numbers are assembly seats where the party came first in the Lok Sabha vote.",
    })),
    {
      key: "split",
      label: "Changed sides, 2022 to 2024",
      fills: Object.fromEntries(
        pairs.map((p) => {
          const moved = p.ab !== p.lb && p.ab !== "OTH" && p.lb !== "OTH";
          return [
            p.s.no,
            {
              color: moved ? partyColor(p.l) : "#55305f",
              opacity: moved ? 1 : 0.5,
              tip: `${party(p.a).short} won it in 2022; ${party(p.l).short} led here in 2024`,
            },
          ];
        }),
      ),
      legend: [
        { color: partyColor("SP"), label: `NDA in 2022, SP-Congress in 2024: ${ndaToOpp.length}` },
        { color: partyColor("BJP"), label: `SP alliance in 2022, NDA in 2024: ${oppToNda.length}` },
        { color: "#55305f", label: "Same side both times" },
      ],
      note: "Alliances as they stood at each election. The RLD and SBSP fought 2022 with the SP and 2024 with the NDA, so their seats count as changing sides only if the vote moved.",
    },
  ];

  const maxSeats = 80;
  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6">
      <header>
        <p className="gilded w-fit font-poster text-5xl">लोक सभा</p>
        <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-6xl">The Lok Sabha view</h1>
        <p className="mt-4 max-w-2xl text-lg text-fog-300">
          UP elects 80 MPs, and the Election Commission counts each one&apos;s votes assembly seat by assembly seat. That
          lets every Lok Sabha election be read as a dress rehearsal for the assembly: the same 403 seats, the same voters,
          two years apart.
        </p>
        <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-ink-700/70 bg-ink-700/70 sm:grid-cols-4">
          <Stat v={String(b24.opp)} k="assembly seats where the SP-Congress alliance led in 2024" />
          <Stat v={String(b24.nda)} k="where the NDA led in 2024" />
          <Stat v={String(ndaToOpp.length)} k="NDA seats in 2022 where the SP-Congress alliance led in 2024" />
          <Stat v="202" k="seats needed for a majority in the assembly" />
        </div>
      </header>

      <Rise>
        <section className="rounded-3xl border border-ink-700/70 bg-ink-900/85 p-6 backdrop-blur-xl sm:p-8" data-place="ganga">
          <h2 className="font-display text-3xl font-bold tracking-tight">Every assembly seat, in the Lok Sabha vote</h2>
          <p className="mb-6 mt-2 max-w-3xl text-fog-300">
            Read as an assembly result, 2024 would have given the SP-Congress alliance {b24.opp} seats, a majority, two years
            after the NDA won 273. In 2019 the NDA led in {b19.nda} and the SP-BSP-RLD alliance in {b19.opp}. Tap a seat to open
            it.
          </p>
          <SegmentMap
            map={map}
            seats={seats.map((s) => ({ no: s.no, slug: s.slug, name: s.name, district: s.district }))}
            layers={layers}
          />
        </section>
      </Rise>

      <section>
        <h2 className="font-display text-3xl font-bold tracking-tight">80 MPs, three elections</h2>
        <p className="mb-6 mt-2 max-w-3xl text-fog-300">
          Lok Sabha seats won in UP, added up from the assembly-seat counts. The 2024 count uses EVM votes only; postal
          ballots, published separately, did not change any result.
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          {state.map((y) => (
            <div key={y.year} className="rounded-2xl border border-ink-700/70 bg-ink-900/70 p-5">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-2xl text-fog-100">{y.year}</span>
                <span className="text-xs text-fog-500">{OPP_NAME[y.year] ? `vs ${OPP_NAME[y.year]}` : "four-way contest"}</span>
              </div>
              <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-ink-800">
                {y.parties
                  .filter((p) => p.seats)
                  .map((p) => (
                    <div key={p.party} style={{ width: `${(p.seats / maxSeats) * 100}%`, background: partyColor(p.party) }} title={`${party(p.party).short} ${p.seats}`} />
                  ))}
              </div>
              <ul className="mt-4 space-y-2 text-sm">
                {y.parties.slice(0, 6).map((p) => (
                  <li key={p.party} className="grid grid-cols-[4.5rem_1fr_3rem] items-center gap-2">
                    <span className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full" style={{ background: partyColor(p.party) }} />
                      {party(p.party).short}
                    </span>
                    <div className="h-1.5 overflow-hidden rounded-full bg-ink-800">
                      <GrowBar width={p.share * 2} color={partyColor(p.party)} className="h-full rounded-full" />
                    </div>
                    <span className="text-right font-mono">
                      {p.seats}
                      <span className="ml-1 text-[10px] text-fog-500">{p.share.toFixed(0)}%</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-ink-700/70 bg-ink-900/70 p-6">
          <h2 className="font-display text-2xl font-bold tracking-tight">Seats that led one way, then the other</h2>
          <p className="mt-2 text-fog-300">
            In {partyChanged} of the 403 seats a different party came first in the 2024 Lok Sabha vote than won the seat in
            2022. Going the other way, {split19} seats elected a different party in 2022 from the one that led in 2019.
            Voters in UP do not vote the same way twice.
          </p>
          <h3 className="mt-6 text-sm font-semibold uppercase tracking-wider text-fog-500">Biggest swings to the SP-Congress alliance</h3>
          <ul className="mt-3 divide-y divide-ink-800">
            {ndaToOpp
              .map((p) => {
                const c = ls[p.s.no - 1].years[2024].cands;
                return { ...p, lead: c[0].share - c[1].share };
              })
              .sort((a, b) => b.lead - a.lead)
              .slice(0, 8)
              .map((p) => (
                <li key={p.s.no} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <Link href={`/seat/${p.s.slug}`} className="min-w-0 truncate hover:text-voter">
                    {p.s.name} <span className="text-fog-500">· {p.s.district}</span>
                  </Link>
                  <span className="shrink-0 font-mono">
                    <span style={{ color: partyColor(p.a) }}>{party(p.a).short}</span>
                    <span className="text-fog-500"> → </span>
                    <span style={{ color: partyColor(p.l) }}>{party(p.l).short}</span>
                    <span className="ml-2 text-fog-300">+{p.lead.toFixed(1)}</span>
                  </span>
                </li>
              ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-ink-700/70 bg-ink-900/70 p-6">
          <h2 className="font-display text-2xl font-bold tracking-tight">The other way</h2>
          <p className="mt-2 text-fog-300">
            Only {oppToNda.length} seats the SP alliance won in 2022 had the NDA ahead in 2024. Six were RLD seats in
            western UP, which came over with the party when it joined the NDA.
          </p>
          <ul className="mt-4 divide-y divide-ink-800">
            {oppToNda.slice(0, 12).map((p) => (
              <li key={p.s.no} className="flex items-center justify-between gap-3 py-2 text-sm">
                <Link href={`/seat/${p.s.slug}`} className="min-w-0 truncate hover:text-voter">
                  {p.s.name} <span className="text-fog-500">· {p.s.district}</span>
                </Link>
                <span className="shrink-0 font-mono">
                  <span style={{ color: partyColor(p.a) }}>{party(p.a).short}</span>
                  <span className="text-fog-500"> → </span>
                  <span style={{ color: partyColor(p.l) }}>{party(p.l).short}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <p className="text-xs text-fog-500">
        Sources: 2014 and 2019 from TCPD Lok Dhaba&apos;s assembly-segment files; 2024 from the Election Commission&apos;s
        statistical report 34, Details of Assembly Segment of PC.{" "}
        <Link href="/sources" className="text-fog-300 underline decoration-ink-600 underline-offset-2">
          Methodology
        </Link>
      </p>
    </div>
  );
}

function Stat({ v, k }: { v: string; k: string }) {
  return (
    <div className="bg-ink-900 px-5 py-4">
      <div className="font-display text-3xl font-extrabold text-voter">{v}</div>
      <div className="mt-1 text-xs leading-snug text-fog-500">{k}</div>
    </div>
  );
}
