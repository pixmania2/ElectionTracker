import type { Metadata } from "next";
import Link from "next/link";
import { regionOf, stateParam } from "@/lib/content";
import { STATE_CODES } from "@/lib/states";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import MySeatButton from "@/components/MySeatButton";
import ShareButtons from "@/components/ShareButtons";
import { LocatorMap } from "@/components/charts";
import { GrowBar, Rise, Stagger } from "@/components/motion";
import { DistrictPeople, LeaningChart, LeaningStrip, leaningSentence, stateDemographics, timeline } from "@/components/leaning";
import { getDemographics, getDistrictDemographics, getLsSegment, getMap, getSeat, getSeats } from "@/lib/data";
import { party, partyColor } from "@/lib/parties";
import type { Contest } from "@/lib/types";

const MONTHS = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = (n: number | null | undefined) => (n == null ? "–" : n.toLocaleString("en-IN"));

// Only each state's first seat is built ahead; Vercel builds and keeps the rest when first opened.
// Building all 690 added about 700 MB to every deployment, and the free plan holds 10 GB in total.
export function generateStaticParams() {
  return STATE_CODES.map((state) => ({ state, slug: getSeats(state)[0].slug }));
}

export async function generateMetadata({ params }: PageProps<"/[state]/seat/[slug]">): Promise<Metadata> {
  const st = await stateParam(params);
  const seat = getSeat(st.code, (await params).slug);
  if (!seat) return {};
  return {
    title: `${seat.name} (${seat.no}) results`,
    description: `Assembly election results for ${seat.name}, ${seat.district}, ${st.name}: 2012, 2017 and 2022.`,
  };
}

export default function SeatPage({ params }: PageProps<"/[state]/seat/[slug]">) {
  // Reading params inside Suspense lets every seat link share one prefetched shell.
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <Suspense fallback={<SeatSkeleton />}>
        <SeatContent params={params} />
      </Suspense>
    </div>
  );
}

function SeatSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-hidden>
      <div className="h-4 w-48 rounded bg-ink-800" />
      <div className="h-16 w-96 max-w-full rounded-xl bg-ink-800" />
      <div className="h-5 w-[32rem] max-w-full rounded bg-ink-800" />
      <div className="grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-44 rounded-2xl bg-ink-850" />
        ))}
      </div>
    </div>
  );
}

async function SeatContent({ params }: { params: PageProps<"/[state]/seat/[slug]">["params"] }) {
  const st = await stateParam(params);
  const seat = getSeat(st.code, (await params).slug);
  if (!seat) notFound();

  const latest = seat.elections[seat.elections.length - 1];
  const holder = party(latest.winner.party);
  // The latest by-election since 2022, if there has been one, decides who holds the seat now.
  const byElections = [...seat.byElections].sort((a, b) => b.year - a.year || (b.month ?? 0) - (a.month ?? 0));
  const by = byElections.find((e) => e.year > 2022 || (e.year === 2022 && (e.month ?? 0) > 3));
  const now = by && party(by.winner.party);
  const byWhen = by && `${by.month ? MONTHS[by.month] + " " : ""}${by.year}`;
  const all = getSeats(st.code);
  const region = regionOf(st.code, seat.subRegion);
  const prev = all[seat.no - 2];
  const next = all[seat.no];
  const parties = new Set(seat.elections.map((e) => e.winner.party));
  const pts = timeline(seat.elections, getLsSegment(st.code, seat.no));
  const lsPc = getLsSegment(st.code, seat.no).years[2024];
  const people = getDistrictDemographics(st.code, seat.district);
  const story =
    parties.size === 1
      ? `${seat.name} has voted the same way in all three general elections since 2012.`
      : `${seat.name} has changed hands ${countFlips(seat.elections)} time${countFlips(seat.elections) === 1 ? "" : "s"} at general elections since 2012.`;

  return (
    <div className="space-y-16" data-place={region?.place ?? st.places[0]}>
      <Stagger className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div>
          <Rise>
            <div className="flex items-center gap-2 text-sm text-fog-500">
              <Link href={`/${st.code}`} className="hover:text-fog-100">
                {st.name}
              </Link>
              <span>/</span>
              <span>{seat.district}</span>
              {region && (
                <>
                  <span>/</span>
                  <span className="font-poster text-base text-voter">{region.hi}</span>
                  <span>{region.name}</span>
                </>
              )}
              <span className="ml-auto font-mono text-xs">AC {String(seat.no).padStart(3, "0")}</span>
            </div>
          </Rise>
          <Rise>
            <h1 className="mt-3 font-display text-5xl font-extrabold tracking-tight sm:text-7xl">{seat.name}</h1>
          </Rise>
          <Rise>
            <p className="mt-3 max-w-xl text-lg text-fog-300">
              {story} The {holder.name} (<span style={{ color: holder.color }}>{holder.short}</span>) won it in 2022.
              {now && (
                <>
                  {" "}
                  {by.winner.party === latest.winner.party ? "It held the seat" : <>The {now.name} (<span style={{ color: now.color }}>{now.short}</span>) took it</>} in the{" "}
                  <a href="#by-election" className="underline decoration-ink-600 underline-offset-4 hover:text-fog-100">
                    {byWhen} by-election
                  </a>
                  , by {fmt(by.margin)} votes.
                </>
              )}
              {seat.type !== "GEN" && ` Reserved for ${seat.type === "SC" ? "Scheduled Caste" : "Scheduled Tribe"} candidates.`}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
              <MySeatButton st={st.code} slug={seat.slug} />
              <ShareButtons text={`${seat.name}, ${seat.district}: ${now ? `${now.short} won the ${byWhen} by-election` : `${holder.short} won it in 2022`}. How has it voted since 2012?`} />
            </div>
          </Rise>
          <Rise>
            <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-ink-700/70 bg-ink-700/70 sm:grid-cols-4">
              <Fact k="District" v={seat.district} />
              <Fact k="Lok Sabha seat" v={seat.parliamentary ?? "–"} />
              <Fact k="Region" v={region?.name ?? (seat.subRegion || "–")} />
              <Fact k="Electors, 2022" v={fmt(latest.electors)} mono />
            </dl>
          </Rise>
        </div>
        <Rise className="self-end">
          <LocatorMap
            st={st.code}
            map={getMap(st.code)}
            no={seat.no}
            district={seat.district}
            colorOf={partyColor}
            seats={all.map((s) => ({
              no: s.no,
              name: s.name,
              slug: s.slug,
              district: s.district,
              party: s.elections[s.elections.length - 1].winner.party,
            }))}
          />
        </Rise>
      </Stagger>

      <section>
        <h2 className="mb-5 font-display text-3xl font-bold tracking-tight">Every result since 2012</h2>
        <ol className="relative grid gap-4 md:grid-cols-3">
          {[...seat.elections].reverse().map((e) => (
            <ResultCard key={e.year} e={e} />
          ))}
        </ol>
      </section>

      <section>
        <h2 className="font-display text-3xl font-bold tracking-tight">Assembly and Lok Sabha</h2>
        <p className="mb-5 mt-2 max-w-3xl text-fog-300">
          {leaningSentence(seat.name, pts)} Lok Sabha results are counted for each assembly seat inside a parliamentary
          seat, so the same voters can be followed across both kinds of election. {seat.name} is part of{" "}
          <span className="text-fog-100">{lsPc.pc}</span> Lok Sabha seat.
        </p>
        <LeaningStrip pts={pts} />
        <div className="mt-4 rounded-2xl border border-ink-700/70 bg-ink-900/60 p-5">
          <LeaningChart pts={pts} />
        </div>
      </section>

      {people && (
        <section>
          <h2 className="font-display text-3xl font-bold tracking-tight">Who lives here</h2>
          <p className="mb-5 mt-2 max-w-3xl text-sm text-fog-500">
            Census 2011 figures for the district. The census is not published by assembly seat, so a seat can differ from its
            district, most of all in cities.
          </p>
          <DistrictPeople district={seat.district} d={people} state={stateDemographics(getDemographics(st.code))} type={seat.type} info={st} reserved={all.filter((s) => s.type === seat.type).length} />
        </section>
      )}

      <section className="space-y-10">
        <h2 className="font-display text-3xl font-bold tracking-tight">Full results</h2>
        {by && (
          <div id="by-election" className="scroll-mt-24">
            <ResultTable e={by} title={`${byWhen} by-election`} />
          </div>
        )}
        {[...seat.elections].reverse().map((e) => (
          <ResultTable key={e.year} e={e} title={`${e.year} general election`} />
        ))}
        {byElections
          .filter((e) => e !== by)
          .map((e) => (
            <ResultTable key={`${e.year}-${e.month}`} e={e} title={`${e.month ? MONTHS[e.month] + " " : ""}${e.year} by-election`} />
          ))}
      </section>

      <nav className="grid grid-cols-2 gap-4 border-t border-ink-700/70 pt-6 text-sm">
        {prev ? (
          <Link href={`/${st.code}/seat/${prev.slug}`} className="group rounded-xl p-3 hover:bg-ink-850">
            <div className="text-xs text-fog-500">Previous seat</div>
            <div className="font-display text-lg font-bold group-hover:text-voter">← {prev.name}</div>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/${st.code}/seat/${next.slug}`} className="group rounded-xl p-3 text-right hover:bg-ink-850">
            <div className="text-xs text-fog-500">Next seat</div>
            <div className="font-display text-lg font-bold group-hover:text-voter">{next.name} →</div>
          </Link>
        )}
      </nav>

      <p className="text-xs text-fog-500">
        Sources: Election Commission of India statistical reports for 2022 and later by-elections; TCPD Lok Dhaba (Trivedi Centre for
        Political Data, Ashoka University) for earlier elections and for who was a sitting MLA; Lok
        Sabha 2024 by assembly segment from ECI statistical report 34; Census of India 2011. Name in source data:{" "}
        {seat.tcpdName}.{" "}
        <Link href="/sources" className="text-fog-300 underline decoration-ink-600 underline-offset-2">
          Methodology
        </Link>
      </p>
    </div>
  );
}

function countFlips(es: Contest[]) {
  let n = 0;
  for (let i = 1; i < es.length; i++) if (es[i].winner.party !== es[i - 1].winner.party) n++;
  return n;
}

function Fact({ k, v, mono }: { k: string; v: string; mono?: boolean }) {
  return (
    <div className="bg-ink-900 px-4 py-3">
      <dt className="text-xs text-fog-500">{k}</dt>
      <dd className={`mt-0.5 font-medium ${mono ? "font-mono" : ""}`}>{v}</dd>
    </div>
  );
}

function ResultCard({ e }: { e: Contest }) {
  const w = party(e.winner.party);
  const r = e.runnerUp ? party(e.runnerUp.party) : null;
  const wShare = e.winner.share ?? 0;
  const rShare = e.runnerUp?.share ?? 0;
  return (
    <li className="relative overflow-hidden rounded-2xl border border-ink-700/70 bg-ink-900/70 p-5">
      <div className="absolute inset-x-0 top-0 h-1" style={{ background: w.color }} />
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full blur-3xl"
        style={{ background: w.color, opacity: 0.18 }}
      />
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-sm text-fog-500">{e.year}</span>
        <span className="text-xs text-fog-500">Turnout {e.turnout?.toFixed(1)}%</span>
      </div>
      <div className="mt-3 font-display text-2xl font-extrabold" style={{ color: w.color }} title={w.name}>
        {w.short}
      </div>
      <div className="truncate text-fog-100">{e.winner.name}</div>

      <div className="mt-4 space-y-1.5">
        <div className="flex h-2 overflow-hidden rounded-full bg-ink-800">
          <GrowBar width={wShare} color={w.color} className="h-full rounded-full" />
        </div>
        {r && (
          <div className="flex h-2 overflow-hidden rounded-full bg-ink-800">
            <GrowBar width={rShare} color={r.color} delay={0.1} className="h-full rounded-full" />
          </div>
        )}
      </div>
      <div className="mt-3 text-sm text-fog-300">
        Won by <span className="font-mono text-fog-100">{fmt(e.margin)}</span> votes{" "}
        <span className="font-mono text-fog-500">({e.marginPct?.toFixed(1)}%)</span>
        {r && <> over {r.short}</>}
      </div>
    </li>
  );
}

function ResultTable({ e, title }: { e: Contest; title: string }) {
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-xl font-bold">{title}</h3>
        <div className="text-xs text-fog-500">
          Turnout <span className="font-mono text-fog-300">{e.turnout?.toFixed(1)}%</span> ·{" "}
          <span className="font-mono text-fog-300">{fmt(e.validVotes)}</span> valid votes · {e.candidates.length} candidates
        </div>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-ink-700/70 bg-ink-900/60">
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-fog-500">
            <tr className="border-b border-ink-700/70">
              <th className="px-4 py-2.5 font-medium">#</th>
              <th className="px-4 py-2.5 font-medium">Candidate</th>
              <th className="px-4 py-2.5 font-medium">Party</th>
              <th className="px-4 py-2.5 text-right font-medium">Votes</th>
              <th className="w-48 px-4 py-2.5 font-medium">Share</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-800">
            {e.candidates.map((c, i) => (
              <tr key={i} className={c.pos === 1 ? "bg-ink-850/80" : c.party === "NOTA" ? "text-fog-500" : ""}>
                <td className="px-4 py-2 font-mono text-fog-500">{c.pos ?? "–"}</td>
                <td className={`px-4 py-2 ${c.pos === 1 ? "font-semibold" : ""}`}>
                  {c.name}
                  {c.incumbent && <span className="ml-2 rounded bg-ink-700 px-1.5 py-0.5 text-[10px] text-fog-300">sitting MLA</span>}
                </td>
                <td className="px-4 py-2">
                  <span className="inline-flex items-center gap-1.5" title={party(c.party).name}>
                    <span className="h-2 w-2 rounded-full" style={{ background: partyColor(c.party) }} />
                    {party(c.party).short}
                  </span>
                </td>
                <td className="px-4 py-2 text-right font-mono">{fmt(c.votes)}</td>
                <td className="px-4 py-2">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-800">
                      <GrowBar width={c.share ?? 0} color={partyColor(c.party)} delay={Math.min(i, 6) * 0.04} className="h-full rounded-full" />
                    </div>
                    <span className="w-12 text-right font-mono text-fog-300">{c.share?.toFixed(1)}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
