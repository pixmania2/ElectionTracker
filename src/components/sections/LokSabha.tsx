import Link from "next/link";
import SegmentMap, { type MapLayer } from "@/components/SegmentMap";
import { GrowBar, Rise } from "@/components/motion";
import { getContent } from "@/lib/content";
import type { LsNumbers } from "@/lib/content/types";
import { LS_YEARS, getLsSegments, getLsState, getMap, getSeats } from "@/lib/data";
import { party, partyColor } from "@/lib/parties";
import { STATES, type StateCode } from "@/lib/states";

// Parties filed under different codes in different years. Apna Dal (Soneylal) is ADAL in Lok
// Sabha files and ADS in the 2022 assembly file; the National People's Party is NPEP in 2017.
const same = (p: string) => (p === "ADS" ? "ADAL" : p === "NPEP" ? "NPP" : p);
const count = (list: string[]) => {
  const c = new Map<string, number>();
  for (const x of list) c.set(x, (c.get(x) ?? 0) + 1);
  return [...c.entries()].sort((a, b) => b[1] - a[1]);
};

export default function LokSabhaSection({ st }: { st: StateCode }) {
  const info = STATES[st];
  const text = getContent(st).ls;
  const seats = getSeats(st);
  const ls = getLsSegments(st);
  const state = getLsState(st);
  const map = getMap(st);

  // Alliances as they stood at each election where the state's politics runs on them; otherwise
  // each party is its own side.
  const sideOf = (y: number, p: string) => (text.sides ? (text.sides[y][p] ?? "OTH") : same(p));
  const leads = LS_YEARS.map((y) => ({ year: y, parties: count(ls.map((s) => same(s.years[y].cands[0].party))) }));

  // 2022 assembly winner against the 2024 Lok Sabha leader.
  const pairs = seats.map((s, i) => {
    const a = s.elections[2].winner.party;
    const l = ls[i].years[2024].cands[0].party;
    return { s, a, l, ab: sideOf(2022, a), lb: sideOf(2024, l) };
  });
  const movers = pairs.filter((p) => p.ab !== p.lb && p.ab !== "OTH" && p.lb !== "OTH");
  const flows = text.flows ?? count(movers.map((p) => `${p.ab}>${p.lb}`)).slice(0, 2).map(([k]) => k.split(">") as [string, string]);
  const flowSeats = flows.map(([from, to]) => pairs.filter((p) => p.ab === from && p.lb === to));
  const partyChanged = pairs.filter((p) => same(p.a) !== same(p.l)).length;
  // Counted the other way: 2019 Lok Sabha leader against the 2022 assembly winner.
  const split19 = seats.filter((s, i) => same(s.elections[2].winner.party) !== same(ls[i].years[2019].cands[0].party)).length;
  const n: LsNumbers = {
    leads: Object.fromEntries(LS_YEARS.map((y) => [y, Object.fromEntries(count(ls.map((s) => sideOf(y, s.years[y].cands[0].party))))])),
    top: Object.fromEntries(leads.map((l) => [l.year, l.parties])),
    flows: flowSeats.map((f) => f.length),
    partyChanged,
    split19,
  };

  const legendOf = (y: number) =>
    leads.find((l) => l.year === y)!.parties.slice(0, 8).map(([p, n]) => ({ color: partyColor(p), label: `${party(p).short} ${n}` }));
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
      label: text.sides ? "Changed sides, 2022 to 2024" : "Changed party, 2022 to 2024",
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
        ...(text.flowLegend
          ? text.flowLegend.map((label, i) => ({ color: partyColor([info.swing.party.B, info.swing.party.A][i]), label: `${label}: ${flowSeats[i].length}` }))
          : count(movers.map((p) => p.lb)).map(([p, k]) => ({ color: partyColor(p), label: `Moved to ${party(p).short}: ${k}` }))),
        { color: "#55305f", label: text.sides ? "Same side both times" : "Same party both times" },
      ],
      note: text.splitNote ?? "Coloured by the party that led in the 2024 Lok Sabha vote, where a different one won the seat in 2022.",
    },
  ];

  const flowTitle = (i: number) => (flows[i] ? `${flows[i].map((p) => party(p).short).join(" in 2022, ")} in 2024` : "");

  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6">
      <header>
        <p className="gilded w-fit font-poster text-5xl">लोक सभा</p>
        <h2 className="font-display text-4xl font-extrabold tracking-tight sm:text-6xl">The Lok Sabha view</h2>
        <p className="mt-4 max-w-2xl text-lg text-fog-300">
          {text.intro}
        </p>
        <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-ink-700/70 bg-ink-700/70 sm:grid-cols-4">
          {text.stats(n).map(([v, k]) => (
            <Stat key={k} v={v} k={k} />
          ))}
        </div>
      </header>

      <Rise>
        <section className="rounded-3xl border border-ink-700/70 bg-ink-900/85 p-6 backdrop-blur-xl sm:p-8" data-place="ganga">
          <h2 className="font-display text-3xl font-bold tracking-tight">Every assembly seat, in the Lok Sabha vote</h2>
          <p className="mb-6 mt-2 max-w-3xl text-fog-300">
            {text.reading(n)} Tap a seat to open it.
          </p>
          <SegmentMap
            st={st}
            map={map}
            seats={seats.map((s) => ({ no: s.no, slug: s.slug, name: s.name, district: s.district }))}
            layers={layers}
          />
        </section>
      </Rise>

      <section>
        <h2 className="font-display text-3xl font-bold tracking-tight">{info.lsSeats} MPs, three elections</h2>
        <p className="mb-6 mt-2 max-w-3xl text-fog-300">
          Lok Sabha seats won in {info.short}, added up from the assembly-seat counts. The 2024 count uses EVM votes only; postal
          ballots, published separately, did not change any result.
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          {state.map((y) => (
            <div key={y.year} className="rounded-2xl border border-ink-700/70 bg-ink-900/70 p-5">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-2xl text-fog-100">{y.year}</span>
                <span className="text-xs text-fog-500">{text.contest[y.year]}</span>
              </div>
              <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-ink-800">
                {y.parties
                  .filter((p) => p.seats)
                  .map((p) => (
                    <div key={p.party} style={{ width: `${(p.seats / info.lsSeats) * 100}%`, background: partyColor(p.party) }} title={`${party(p.party).short} ${p.seats}`} />
                  ))}
              </div>
              <ul className="mt-4 space-y-2 text-sm">
                {y.parties.filter((p) => p.share >= 0.5).slice(0, 6).map((p) => (
                  <li key={p.party} className="grid grid-cols-[4.5rem_1fr_3rem] items-center gap-2">
                    <span className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full" style={{ background: partyColor(p.party) }} />
                      {party(p.party).short}
                    </span>
                    <div className="h-1.5 overflow-hidden rounded-full bg-ink-800">
                      <GrowBar width={Math.min(100, p.share * 2)} color={partyColor(p.party)} className="h-full rounded-full" />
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

      <section className={`grid gap-6 ${flows.length > 1 ? "lg:grid-cols-2" : ""}`}>
        <div className="rounded-2xl border border-ink-700/70 bg-ink-900/70 p-6">
          <h2 className="font-display text-2xl font-bold tracking-tight">Seats that led one way, then the other</h2>
          <p className="mt-2 text-fog-300">
            In {partyChanged} of the {info.seats} seats a different party came first in the 2024 Lok Sabha vote than won the seat in
            2022. Going the other way, {split19} seats elected a different party in 2022 from the one that led in 2019.
            {text.splitText}
          </p>
          <h3 className="mt-6 text-sm font-semibold uppercase tracking-wider text-fog-500">{text.flowText?.[0].title ?? flowTitle(0)}</h3>
          <ul className="mt-3 divide-y divide-ink-800">
            {(flowSeats[0] ?? [])
              .map((p) => {
                const c = ls[p.s.no - 1].years[2024].cands;
                return { ...p, lead: c[0].share - c[1].share };
              })
              .sort((a, b) => b.lead - a.lead)
              .slice(0, 8)
              .map((p) => (
                <li key={p.s.no} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <Link href={`/${st}/seat/${p.s.slug}`} className="min-w-0 truncate hover:text-voter">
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
        {flows.length > 1 && (
        <div className="rounded-2xl border border-ink-700/70 bg-ink-900/70 p-6">
          <h2 className="font-display text-2xl font-bold tracking-tight">{text.flowText?.[1].title ?? flowTitle(1)}</h2>
          <p className="mt-2 text-fog-300">
            {text.flowText?.[1].body(flowSeats[1].length) ??
              `The next most common move between the two votes: ${flowSeats[1].length} seat${flowSeats[1].length === 1 ? "" : "s"}.`}
          </p>
          <ul className="mt-4 divide-y divide-ink-800">
            {flowSeats[1].slice(0, 12).map((p) => (
              <li key={p.s.no} className="flex items-center justify-between gap-3 py-2 text-sm">
                <Link href={`/${st}/seat/${p.s.slug}`} className="min-w-0 truncate hover:text-voter">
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
        )}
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
