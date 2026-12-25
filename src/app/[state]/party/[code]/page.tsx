import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PersonCard } from "@/components/Avatar";
import ShareButtons from "@/components/ShareButtons";
import { CountUp, GrowBar, Rise, Stagger } from "@/components/motion";
import { getMap, getSeats, getStateSummary, YEARS } from "@/lib/data";
import { party, partyColor } from "@/lib/parties";
import { getContent, profile, stateParam } from "@/lib/content";
import { STATE_CODES } from "@/lib/states";

// One party per state is built ahead and the rest when first opened, as on the seat pages.
export function generateStaticParams() {
  return STATE_CODES.map((state) => ({ state, code: getContent(state).profiles[0].slug }));
}

export async function generateMetadata({ params }: PageProps<"/[state]/party/[code]">): Promise<Metadata> {
  const st = await stateParam(params);
  const p = profile(st.code, (await params).code);
  return p ? { title: p.name, description: `The ${p.name} in ${st.name}: seats won and vote share since 2012, strongholds and near misses.` } : { title: "Party" };
}

export default function PartyPage({ params }: PageProps<"/[state]/party/[code]">) {
  return (
    <Suspense fallback={<PartySkeleton />}>
      <PartyContent params={params} />
    </Suspense>
  );
}

function PartySkeleton() {
  return (
    <div className="mx-auto min-h-screen w-full max-w-7xl animate-pulse space-y-6 px-4 py-10 sm:px-6" aria-hidden>
      <div className="h-4 w-48 rounded bg-ink-800" />
      <div className="h-16 w-96 max-w-full rounded-xl bg-ink-800" />
      <div className="h-5 w-[32rem] max-w-full rounded bg-ink-800" />
    </div>
  );
}

async function PartyContent({ params }: { params: Promise<{ state: string; code: string }> }) {
  const st = await stateParam(params);
  const p = profile(st.code, (await params).code);
  if (!p) notFound();

  const color = partyColor(p.codes[0]);
  // An older, unrelated party can share a code, so a profile may start from a given year.
  const is = (code: string | undefined, year: number) => !!code && p.codes.includes(code) && year >= (p.from ?? 0);
  const state = getStateSummary(st.code);
  const seats = getSeats(st.code);
  const map = getMap(st.code);

  const byYear = YEARS.map((y) => {
    const rows = state.find((s) => s.year === y)!.parties.filter((r) => is(r.party, y));
    return { year: y, seats: rows.reduce((a, r) => a + r.seats, 0), share: rows.reduce((a, r) => a + r.share, 0) };
  });
  const latest = byYear[2];
  const best = byYear.reduce((a, b) => (b.seats > a.seats ? b : a));

  const won = (yi: number) => new Set(seats.filter((s) => is(s.elections[yi].winner.party, YEARS[yi])).map((s) => s.no));
  const wins = [0, 1, 2].map(won);
  const strongholds = seats.filter((s) => wins.every((w) => w.has(s.no)));
  const safest = seats
    .filter((s) => wins[2].has(s.no))
    .sort((a, b) => (b.elections[2].marginPct ?? 0) - (a.elections[2].marginPct ?? 0))
    .slice(0, 5);
  const nearMisses = seats
    .filter((s) => is(s.elections[2].runnerUp?.party, 2022))
    .sort((a, b) => (a.elections[2].marginPct ?? 0) - (b.elections[2].marginPct ?? 0))
    .slice(0, 5);

  return (
    <div data-place={p.place}>
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-50"
          style={{ background: `radial-gradient(900px 500px at 15% 0%, ${color}55, transparent 65%)` }}
        />
        <Stagger className="relative mx-auto max-w-7xl px-4 pb-14 pt-12 sm:px-6">
          <Rise>
            <Link href={`/${st.code}/party`} className="text-sm text-fog-500 hover:text-fog-100">
              ← All parties
            </Link>
          </Rise>
          <Rise>
            <p className="mt-6 font-poster text-4xl leading-[1.35] sm:text-5xl" style={{ color }}>
              {p.hi}
            </p>
          </Rise>
          <Rise>
            <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-6xl">{p.name}</h1>
          </Rise>
          <Rise>
            <div className="mt-5 flex flex-wrap gap-2 text-sm">
              {p.symbol && (
                <Chip>
                  <span className="text-lg">{p.symbol.emoji}</span> Symbol: {p.symbol.en}{" "}
                  <span className="font-deva text-fog-500">{p.symbol.hi}</span>
                </Chip>
              )}
              <Chip>Founded {p.founded}</Chip>
              <Chip>{p.alliance}</Chip>
            </div>
            <div className="mt-4">
              <ShareButtons text={`The ${p.name} in ${st.name}: ${latest.seats} seat${latest.seats === 1 ? "" : "s"} in 2022. Its record since 2012:`} />
            </div>
          </Rise>
          <Rise>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-fog-300">{p.story}</p>
            <p className="mt-3 max-w-2xl text-sm text-fog-500">
              <span className="text-fog-300">Where its votes come from: </span>
              {p.base}
            </p>
            {p.sources && (
              <p className="mt-3 max-w-2xl text-xs leading-relaxed text-fog-500">
                Background checked against{" "}
                {p.sources.map((s, i) => (
                  <span key={s.url}>
                    {i > 0 && "; "}
                    <a className="underline decoration-ink-600 underline-offset-2 hover:text-fog-100" href={s.url} target="_blank" rel="noopener noreferrer">
                      {s.label}
                    </a>
                  </span>
                ))}
                . Vote figures are from our own seat results. Survey figures are estimates.
              </p>
            )}
          </Rise>
          {p.leaders.length > 0 && (
            <Rise>
              <div className="mt-10 flex flex-wrap gap-6">
                {p.leaders.map((id) => (
                  <PersonCard key={id} st={st.code} id={id} size={96} />
                ))}
              </div>
            </Rise>
          )}
        </Stagger>
      </section>

      <div className="mx-auto max-w-7xl space-y-20 px-4 sm:px-6">
        <section className="grid gap-4 sm:grid-cols-3">
          <Big label="Seats in 2022" value={latest.seats} color={color} />
          <Big label="Vote share in 2022" value={latest.share} decimals={1} suffix="%" color={color} />
          <Big label={best.seats ? `Best result since 2012, in ${best.year}` : "No seats won since 2012"} value={best.seats} suffix={best.seats === 1 ? " seat" : " seats"} />
        </section>

        <section>
          <Head kicker="Three elections" title="Where it won" />
          <div className="grid gap-4 md:grid-cols-3">
            {YEARS.map((y, yi) => (
              <figure key={y} className="rounded-2xl border border-ink-700/70 bg-ink-900/70 p-4 backdrop-blur">
                <figcaption className="flex items-baseline justify-between">
                  <span className="font-mono text-fog-500">{y}</span>
                  <span className="font-display text-2xl font-bold tabular" style={{ color }}>
                    {byYear[yi].seats}
                    <span className="ml-1 text-xs font-normal text-fog-500">seats · {byYear[yi].share.toFixed(1)}%</span>
                  </span>
                </figcaption>
                <svg viewBox={`0 0 ${map.width} ${map.height}`} className="mt-3 h-auto w-full" role="img" aria-label={`Seats won in ${y}`}>
                  {map.seats.map((s) => (
                    <path key={s.no} d={s.d} fill={wins[yi].has(s.no) ? color : "#2e1a3d"} stroke="#12081b" strokeWidth={0.8} />
                  ))}
                </svg>
                <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-ink-800">
                  <GrowBar width={(byYear[yi].seats / st.seats) * 100} color={color} className="h-full" delay={yi * 0.1} />
                </div>
              </figure>
            ))}
          </div>
        </section>

        <section className="grid gap-10 lg:grid-cols-3">
          <SeatList
            st={st.code}
            title="Strongholds"
            note={`Won in all three elections: ${strongholds.length} seat${strongholds.length === 1 ? "" : "s"}.`}
            seats={strongholds.slice(0, 8).map((s) => ({ slug: s.slug, name: s.name, district: s.district }))}
          />
          <SeatList
            st={st.code}
            title="Safest wins of 2022"
            note="Largest winning margins."
            seats={safest.map((s) => ({ slug: s.slug, name: s.name, district: s.district, stat: `+${s.elections[2].marginPct?.toFixed(1)}%` }))}
          />
          <SeatList
            st={st.code}
            title="Near misses of 2022"
            note="Closest second places: the seats to watch in 2027."
            seats={nearMisses.map((s) => ({
              slug: s.slug,
              name: s.name,
              district: s.district,
              stat: `${s.elections[2].margin?.toLocaleString("en-IN")} votes`,
              by: s.elections[2].winner.party,
            }))}
          />
        </section>

        <nav className="flex flex-wrap gap-2 pb-4">
          {getContent(st.code).profiles.filter((x) => x.slug !== p.slug).map((x) => (
            <Link
              key={x.slug}
              href={`/${st.code}/party/${x.slug}`}
              className="flex items-center gap-2 rounded-full border border-ink-700 bg-ink-900/70 px-3 py-1.5 text-sm backdrop-blur hover:border-fog-500"
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: partyColor(x.codes[0]) }} />
              {party(x.codes[0]).short}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-1.5 rounded-full border border-ink-600 bg-ink-900/70 px-3 py-1 text-fog-300 backdrop-blur">
      {children}
    </span>
  );
}

function Big({ label, value, color, decimals, suffix }: { label: string; value: number; color?: string; decimals?: number; suffix?: string }) {
  return (
    <div className="rounded-2xl border border-ink-700/70 bg-ink-900/70 p-5 backdrop-blur">
      <div className="font-display text-5xl font-extrabold tabular" style={{ color }}>
        <CountUp value={value} decimals={decimals} suffix={suffix} />
      </div>
      <div className="mt-1 text-sm text-fog-500">{label}</div>
    </div>
  );
}

function Head({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="mb-6">
      <p className="text-sm text-voter">{kicker}</p>
      <h2 className="font-display text-3xl font-bold tracking-tight">{title}</h2>
    </div>
  );
}

function SeatList({
  st,
  title,
  note,
  seats,
}: {
  st: string;
  title: string;
  note: string;
  seats: { slug: string; name: string; district: string; stat?: string; by?: string }[];
}) {
  return (
    <div>
      <h3 className="font-display text-xl font-bold">{title}</h3>
      <p className="mb-3 text-sm text-fog-500">{note}</p>
      {seats.length === 0 ? (
        <p className="text-sm text-fog-500">None.</p>
      ) : (
        <ul className="divide-y divide-ink-700/70 overflow-hidden rounded-xl border border-ink-700/70 bg-ink-900/70 backdrop-blur">
          {seats.map((s) => (
            <li key={s.slug}>
              <Link href={`/${st}/seat/${s.slug}`} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm hover:bg-ink-800">
                <span>
                  {s.name}
                  <span className="ml-2 text-xs text-fog-500">{s.district}</span>
                </span>
                <span className="shrink-0 font-mono text-xs text-fog-300">
                  {s.stat}
                  {s.by && <span style={{ color: partyColor(s.by) }}> to {party(s.by).short}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
