import Link from "next/link";
import StateMap from "@/components/StateMap";
import { SeatBar } from "@/components/charts";
import { getMap, getSeatSummaries, getSeats, getStateSummary } from "@/lib/data";
import { party } from "@/lib/parties";

export default function Home() {
  const state = getStateSummary();
  const seats = getSeats();
  const latest = state[state.length - 1];

  // Seats that changed hands between the last two general elections.
  const flipped = seats.filter((s) => {
    const [a, b] = s.elections.slice(-2);
    return a.winner.party !== b.winner.party;
  }).length;

  // Closest contests in 2022: the obvious seats to watch in 2027.
  const closest = seats
    .map((s) => ({ s, e: s.elections[s.elections.length - 1] }))
    .sort((a, b) => (a.e.marginPct ?? 0) - (b.e.marginPct ?? 0))
    .slice(0, 10);

  return (
    <div className="space-y-10">
      <section>
        <p className="text-sm font-medium text-orange-700">Uttar Pradesh Vidhan Sabha · 403 seats</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">The road to UP 2027</h1>
        <p className="mt-3 max-w-2xl text-stone-600">
          The current assembly&apos;s five-year term ends in 2027, so polling is expected early in the year. Start with
          the last three elections: pick a year, hover a constituency for its result, or click through for its full history.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Stat label="2022 winner" value={`${party(latest.parties[0].party).short} ${latest.parties[0].seats}`} note={`${latest.parties[0].share.toFixed(1)}% of the vote`} />
        <Stat label="2022 turnout" value={`${latest.turnout.toFixed(1)}%`} note="of registered electors" />
        <Stat label="Seats that changed party" value={String(flipped)} note="between 2017 and 2022" />
      </section>

      <section>
        <StateMap map={getMap()} seats={getSeatSummaries()} />
      </section>

      <section className="grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="text-lg font-semibold">Seat tallies</h2>
          <p className="mb-4 text-sm text-stone-500">The black line marks the majority of 202 seats.</p>
          <div className="space-y-5">
            {[...state].reverse().map((y) => (
              <div key={y.year}>
                <div className="mb-1.5 text-sm font-semibold tabular-nums">{y.year}</div>
                <SeatBar data={y} />
              </div>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-lg font-semibold">Closest seats in 2022</h2>
          <p className="mb-4 text-sm text-stone-500">Winning margin as a share of valid votes.</p>
          <ol className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white text-sm">
            {closest.map(({ s, e }) => (
              <li key={s.no}>
                <Link href={`/seat/${s.slug}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-stone-50">
                  <span className="w-44 truncate font-medium">{s.name}</span>
                  <span className="flex-1 text-stone-500">
                    {party(e.winner.party).short} over {e.runnerUp ? party(e.runnerUp.party).short : "?"}
                  </span>
                  <span className="tabular-nums text-stone-700">
                    {e.margin?.toLocaleString("en-IN")} votes
                  </span>
                  <span className="w-14 text-right tabular-nums text-stone-500">{e.marginPct?.toFixed(2)}%</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white px-5 py-4">
      <div className="text-xs font-semibold uppercase tracking-wide text-stone-500">{label}</div>
      <div className="mt-1 text-2xl font-bold tabular-nums">{value}</div>
      <div className="text-sm text-stone-500">{note}</div>
    </div>
  );
}
