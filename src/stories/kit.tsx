import Link from "next/link";
import type { ReactNode } from "react";
import { Face } from "@/components/Avatar";
import FindSeat from "@/components/FindSeat";
import type { StoryStep } from "@/components/story/StoryScroll";
import { getSeats, getStateSummary } from "@/lib/data";
import { party, partyColor } from "@/lib/parties";
import { STATES, type StateCode } from "@/lib/states";
import type { StateYear } from "@/lib/types";

export type Step = StoryStep & { card: ReactNode };
type Row = StateYear["parties"][number];

/** The numbers every state's story is written from, so no figure is typed in twice. */
export function facts(st: StateCode) {
  const seats = getSeats(st);
  const state = getStateSummary(st);
  const no = (name: string) => {
    const s = seats.find((x) => x.name === name);
    if (!s) throw new Error(`${st}: no seat called ${name}`);
    return s.no;
  };
  const winner = (s: (typeof seats)[number], yi: number) => s.elections[yi].winner.party;
  return {
    st: STATES[st],
    seats,
    /** A party's result in one election. */
    r: (year: number, code: string) => state.find((y) => y.year === year)!.parties.find((p) => p.party === code)!,
    /** Seats won by a different party from one election to the next. */
    flips: (a: number, b: number) => seats.filter((s) => winner(s, a) !== winner(s, b)).length,
    no,
    inRegion: (key: string) => seats.filter((x) => x.subRegion === key),
    /** How many of these seats any of the parties won. */
    wonBy: (list: typeof seats, yi: number, parties: string[]) => list.filter((x) => parties.includes(winner(x, yi))).length,
  };
}
export type Facts = ReturnType<typeof facts>;

/** The opening card: a title, and the picker that lets the story follow the reader's seat. */
export function introStep(f: Facts, title: string, text: ReactNode, place: string): Step {
  return {
    id: "intro",
    chapter: "Start",
    place,
    year: 0,
    mode: "blank",
    card: (
      <>
        <p className="gilded w-fit font-poster text-5xl">तीन चुनाव</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-fog-300">{text}</p>
        <p className="mt-5 font-semibold text-fog-100">Where do you vote? Pick your seat and the story will follow it.</p>
        <FindSeat
          st={f.st.code}
          compact
          stay
          seats={f.seats.map((x) => ({ no: x.no, slug: x.slug, name: x.name, district: x.district, party: x.elections[2].winner.party }))}
        />
        <p className="mt-6 text-sm text-voter">Scroll ↓</p>
      </>
    ),
  };
}

/** The close seats of 2022, which is where 2027 starts. */
export function closeStep(f: Facts, place: string, lead = "A big majority hides a lot of close fights."): Step {
  const margin = (s: Facts["seats"][number]) => s.elections[2].margin ?? 1e9;
  const close22 = f.seats.filter((s) => (s.elections[2].marginPct ?? 99) < 5).length;
  const under1000 = f.seats.filter((s) => margin(s) < 1000).length;
  const closest = [...f.seats].sort((a, b) => margin(a) - margin(b))[0];
  return {
    id: "close",
    chapter: "2027",
    place,
    year: 2,
    mode: "close",
    labels: [{ no: closest.no, text: `${closest.name}: ${closest.elections[2].margin} votes` }],
    counter: { value: String(close22), label: "seats won by under 5% in 2022", color: "#f2b83b" },
    card: (
      <Card kicker="2027" title="Where it will be decided">
        {lead} In 2022, {close22} seats were won by less than 5% of the vote and {under1000} by fewer than 1,000 votes. The closest,{" "}
        <Link href={`/${f.st.code}/seat/${closest.slug}`}>{closest.name}</Link>, went to {party(closest.elections[2].winner.party).short} by
        just {closest.elections[2].margin} votes.
      </Card>
    ),
  };
}

export function nextStep(f: Facts, text: ReactNode, place: string): Step {
  const plain = "rounded-xl border border-ink-600 px-4 py-2 font-semibold hover:border-fog-500";
  const base = `/${f.st.code}`;
  return {
    id: "next",
    chapter: "2027",
    place,
    year: 2,
    mode: "winners",
    layout: "chart",
    card: (
      <>
        <p className="gilded w-fit font-poster text-5xl">2027</p>
        <h2 className="mt-1 font-display text-3xl font-bold">What comes next</h2>
        <p className="mt-3 leading-relaxed text-fog-300">{text}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={`${base}/2027`} className="rounded-xl bg-voter px-4 py-2 font-semibold text-ink-950 hover:bg-genda">
            Build your own 2027
          </Link>
          <Link href={`${base}/2027#coverage`} className={plain}>
            Campaign coverage
          </Link>
          <Link href={`${base}/party`} className={plain}>
            The parties
          </Link>
          <Link href={base} className={plain}>
            The 3D map
          </Link>
        </div>
      </>
    ),
  };
}

export function Card({ kicker, title, faces = [], children }: { kicker: string; title: string; faces?: string[]; children: ReactNode }) {
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-mono text-sm text-voter">{kicker}</p>
          <h2 className="mt-1 font-display text-2xl font-bold leading-tight sm:text-3xl">{title}</h2>
        </div>
        {faces.length > 0 && (
          <div className="flex shrink-0 -space-x-3">
            {faces.map((id) => (
              <Face key={id} id={id} size={56} />
            ))}
          </div>
        )}
      </div>
      <div className="mt-4 leading-relaxed text-fog-300 [&_a]:text-voter [&_a]:underline [&_b]:text-fog-100">{children}</div>
    </>
  );
}

/** Two results side by side, as share of the vote and share of the house. */
export function VotesVsSeats({ of, rows }: { of: number; rows: (Row & { label?: string })[] }) {
  return (
    <div className="mt-5 grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 text-xs">
      {rows.map((r) => (
        <div key={r.label ?? r.party} className="contents">
          <span className="font-semibold" style={{ color: partyColor(r.party) }}>
            {r.label ?? party(r.party).short}
          </span>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="h-2 rounded-full" style={{ width: `${r.share * 1.5}%`, background: partyColor(r.party) }} />
              <span className="font-mono text-fog-500">{r.share.toFixed(1)}% votes</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-2 rounded-full opacity-60" style={{ width: `${(r.seats / of) * 150}%`, background: partyColor(r.party) }} />
              <span className="font-mono text-fog-500">
                {r.seats} {r.seats === 1 ? "seat" : "seats"}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
