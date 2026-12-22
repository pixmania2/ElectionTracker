import Link from "next/link";
import StatePage from "@/components/StatePage";
import { getContent } from "@/lib/content";
import type { StateInfo } from "@/lib/states";
import MapExplorer from "@/components/map/MapExplorer";
import Faces from "@/components/Faces";
import FindSeat from "@/components/FindSeat";
import Regions from "@/components/Regions";
import { CountUp, GrowBar, Rise, Stagger } from "@/components/motion";
import { getMap, getSeatSummaries, getSeats, getStateSummary } from "@/lib/data";
import { party, partyColor } from "@/lib/parties";

export default function Home({ params }: PageProps<"/[state]">) {
  return <StatePage params={params}>{(st) => <StateHome st={st} />}</StatePage>;
}

function StateHome({ st }: { st: StateInfo }) {
  const code = st.code;
  const { hero, tallies, swingTeaser } = getContent(code);
  const state = getStateSummary(code);
  const seats = getSeats(code);

  // Seats that changed hands between the last two general elections, grouped by who held them.
  const flows = new Map<string, Map<string, number>>();
  let flipped = 0;
  for (const s of seats) {
    const [a, b] = s.elections.slice(-2);
    const from = a.winner.party;
    const to = b.winner.party;
    if (from !== to) flipped++;
    if (!flows.has(from)) flows.set(from, new Map());
    flows.get(from)!.set(to, (flows.get(from)!.get(to) ?? 0) + 1);
  }
  const flowRows = [...flows.entries()]
    .map(([from, tos]) => ({
      from,
      total: [...tos.values()].reduce((a, b) => a + b, 0),
      tos: [...tos.entries()].sort((a, b) => (a[0] === from ? -1 : b[0] === from ? 1 : b[1] - a[1])),
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  const closest = seats
    .map((s) => ({ s, e: s.elections[s.elections.length - 1] }))
    .sort((a, b) => (a.e.marginPct ?? 0) - (b.e.marginPct ?? 0))
    .slice(0, 12);
  const under5 = seats.filter((s) => (s.elections[s.elections.length - 1].marginPct ?? 0) < 5).length;

  return (
    <div>
      <MapExplorer
        st={code}
        map={getMap(code)}
        seats={getSeatSummaries(code)}
        intro={
          <Stagger>
            <Rise>
              <p className="gilded font-poster text-4xl leading-none sm:text-6xl">{st.local}</p>
            </Rise>
            <Rise>
              <h1 className="mt-2 font-display text-3xl font-extrabold leading-[0.95] tracking-tight sm:mt-3 sm:text-4xl">
                {st.seats} seats. <span className="font-light text-fog-300">{hero.title}</span>
              </h1>
            </Rise>
            <Rise>
              <p className="mt-4 hidden max-w-lg text-sm leading-relaxed text-fog-300 sm:block sm:text-base">
                {hero.intro}
              </p>
            </Rise>
          </Stagger>
        }
        footer={
          <dl className="flex w-fit gap-px overflow-hidden rounded-2xl border border-voter/20 bg-voter/10 backdrop-blur-xl">
            <Stat label="Seats that changed party in 2022" value={flipped} />
            <Stat label="Won by under 5%" value={under5} />
          </dl>
        }
      />

      <div className="mx-auto max-w-7xl space-y-24 px-4 pt-20 sm:px-6">
      <div data-place="rammandir">
        <FindSeat
          st={code}
          seats={seats.map((s) => ({ no: s.no, slug: s.slug, name: s.name, district: s.district, party: s.elections[2].winner.party }))}
        />
      </div>

      <Regions st={code} />

      <Faces st={code} />

      <section data-place="imambara" className="grid gap-12 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <SectionHead title={tallies} kicker="Seat tallies" />
          <div className="space-y-7">
            {[...state].reverse().map((y) => {
              const won = y.parties.filter((p) => p.seats > 0);
              return (
                <div key={y.year}>
                  <div className="mb-2 flex items-baseline justify-between">
                    <span className="font-mono text-sm font-semibold">{y.year}</span>
                    <span className="text-xs text-fog-500">
                      Turnout <span className="font-mono text-fog-300">{y.turnout.toFixed(1)}%</span>
                    </span>
                  </div>
                  <div className="relative flex h-9 overflow-hidden rounded-lg bg-ink-800">
                    {won.map((p, i) => (
                      <GrowBar
                        key={p.party}
                        width={(p.seats / y.totalSeats) * 100}
                        color={partyColor(p.party)}
                        delay={i * 0.05}
                        className="h-full border-r border-ink-950/60"
                        title={`${party(p.party).name}: ${p.seats}`}
                      />
                    ))}
                    <div className="absolute inset-y-0 left-1/2 w-0.5 bg-fog-100/80" aria-hidden />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    {won.slice(0, 5).map((p) => (
                      <span key={p.party} className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full" style={{ background: partyColor(p.party) }} />
                        <span className="font-medium">{party(p.party).short}</span>
                        <span className="font-mono text-fog-300">{p.seats}</span>
                        <span className="font-mono text-xs text-fog-500">{p.share.toFixed(1)}%</span>
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-5 text-xs text-fog-500">The white line marks the {st.majority}-seat majority.</p>
        </div>

        <div>
          <SectionHead title="Where 2017's seats went in 2022" kicker="Seats changing hands" />
          <div className="space-y-5">
            {flowRows.map((r) => (
              <div key={r.from}>
                <div className="mb-1.5 flex items-baseline gap-2 text-sm">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ background: partyColor(r.from) }} />
                  <span className="font-semibold">{party(r.from).short}</span>
                  <span className="text-fog-500">held {r.total} seat{r.total === 1 ? "" : "s"} after 2017</span>
                </div>
                <div className="flex h-6 overflow-hidden rounded-md bg-ink-800">
                  {r.tos.map(([to, n], i) => (
                    <GrowBar
                      key={to}
                      width={(n / r.total) * 100}
                      color={partyColor(to)}
                      delay={i * 0.06}
                      className={`h-full border-r border-ink-950/60 ${to === r.from ? "opacity-40" : ""}`}
                      title={`${n} to ${party(to).short}`}
                    />
                  ))}
                </div>
                <div className="mt-1 text-xs text-fog-500">
                  {r.tos
                    .map(([to, n]) => (to === r.from ? `kept ${n}` : `${n} to ${party(to).short}`))
                    .join(" · ")}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section data-place="jhansi">
        <SectionHead title="The battlegrounds for 2027" kicker="Closest seats in 2022" />
        <ol className="grid gap-px overflow-hidden rounded-2xl border border-ink-700/70 bg-ink-700/70 sm:grid-cols-2 lg:grid-cols-3">
          {closest.map(({ s, e }, i) => (
            <li key={s.no} className="bg-ink-900">
              <Link href={`/${code}/seat/${s.slug}`} className="group flex h-full flex-col gap-2 p-4 transition hover:bg-ink-850">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-lg font-bold group-hover:text-voter">{s.name}</span>
                  <span className="font-mono text-xs text-fog-500">#{i + 1}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="h-2 w-2 rounded-full" style={{ background: partyColor(e.winner.party) }} />
                  <span>{party(e.winner.party).short}</span>
                  <span className="text-fog-500">beat</span>
                  <span className="h-2 w-2 rounded-full" style={{ background: partyColor(e.runnerUp!.party) }} />
                  <span>{party(e.runnerUp!.party).short}</span>
                </div>
                <div className="mt-auto flex items-baseline justify-between text-xs text-fog-500">
                  <span>{s.district}</span>
                  <span>
                    by <span className="font-mono text-sm text-fog-100">{e.margin?.toLocaleString("en-IN")}</span> votes
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section data-place="sangam" className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-voter/30 bg-ink-900/80 p-8 backdrop-blur-xl sm:flex-row sm:items-center">
        <div>
          <p className="font-poster text-xl text-voter">हवा का रुख</p>
          <h2 className="font-display text-2xl font-bold">How big a swing does it take?</h2>
          <p className="mt-1 text-fog-300">
            {swingTeaser}
          </p>
        </div>
        <Link href={`/${code}/2027`} className="rounded-xl bg-voter px-5 py-3 font-semibold text-ink-950 transition hover:bg-genda">
          Open the swingometer
        </Link>
      </section>

      <section data-place="ghats" className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-voter/30 bg-ink-900/80 p-8 backdrop-blur-xl sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold">What the campaign trail is saying</h2>
          <p className="mt-1 text-fog-300">The same stories, side by side across outlets, with the latest opinion polls.</p>
        </div>
        <Link
          href={`/${code}/2027#coverage`}
          className="rounded-xl bg-fog-100 px-5 py-3 font-semibold text-ink-950 transition hover:bg-voter"
        >
          Read the coverage
        </Link>
      </section>
      </div>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color?: string }) {
  return (
    <div className="min-w-[120px] bg-ink-950/70 px-4 py-3">
      <dd className="font-display text-3xl font-extrabold sm:text-4xl" style={color ? { color } : undefined}>
        <CountUp value={value} />
      </dd>
      <dt className="mt-1 text-xs leading-snug text-fog-500">{label}</dt>
    </div>
  );
}

function SectionHead({ title, kicker }: { title: string; kicker: string }) {
  return (
    <div className="mb-6">
      <p className="text-sm text-voter">{kicker}</p>
      <h2 className="mt-1 font-display text-3xl font-bold tracking-tight">{title}</h2>
    </div>
  );
}
