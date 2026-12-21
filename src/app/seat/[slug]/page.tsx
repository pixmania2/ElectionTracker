import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LocatorMap, VoteShareChart } from "@/components/charts";
import { getMap, getSeat, getSeats } from "@/lib/data";
import { party, partyColor } from "@/lib/parties";
import type { Contest } from "@/lib/types";

const MONTHS = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = (n: number | null | undefined) => (n == null ? "–" : n.toLocaleString("en-IN"));

export function generateStaticParams() {
  return getSeats().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/seat/[slug]">): Promise<Metadata> {
  const seat = getSeat((await params).slug);
  if (!seat) return {};
  return {
    title: `${seat.name} (${seat.no}) results`,
    description: `Assembly election results for ${seat.name}, ${seat.district}, Uttar Pradesh: 2012, 2017 and 2022.`,
  };
}

export default async function SeatPage({ params }: PageProps<"/seat/[slug]">) {
  const seat = getSeat((await params).slug);
  if (!seat) notFound();

  const latest = seat.elections[seat.elections.length - 1];
  const all = getSeats();
  const prev = all[seat.no - 2];
  const next = all[seat.no];

  return (
    <div className="space-y-10">
      <div className="text-sm text-stone-500">
        <Link href="/" className="hover:underline">
          Uttar Pradesh
        </Link>{" "}
        / {seat.district}
      </div>

      <section className="grid gap-8 md:grid-cols-[1fr_260px]">
        <div>
          <p className="text-sm font-medium text-stone-500">Assembly constituency {seat.no}</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
            {seat.name}
            {seat.type !== "GEN" && (
              <span className="ml-3 rounded-md bg-stone-200 px-2 py-0.5 align-middle text-sm font-semibold text-stone-700">
                Reserved {seat.type}
              </span>
            )}
          </h1>
          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
            <Fact k="District" v={seat.district} />
            <Fact k="Lok Sabha seat" v={seat.parliamentary ?? "–"} />
            <Fact k="Region" v={seat.subRegion || "–"} />
            <Fact k="Electors (2022)" v={fmt(latest.electors)} />
          </dl>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[...seat.elections].reverse().map((e) => (
              <ResultCard key={e.year} e={e} />
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-3">
          <LocatorMap map={getMap()} no={seat.no} color={partyColor(latest.winner.party)} />
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Vote share over time</h2>
        <p className="mb-3 text-sm text-stone-500">Parties that won at least 5% of the vote in any election here.</p>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <VoteShareChart elections={seat.elections} />
        </div>
      </section>

      <section className="space-y-8">
        <h2 className="text-lg font-semibold">Full results</h2>
        {[...seat.elections].reverse().map((e) => (
          <ResultTable key={e.year} e={e} title={`${e.year} general election`} />
        ))}
        {seat.byElections.map((e) => (
          <ResultTable
            key={`${e.year}-${e.month}`}
            e={e}
            title={`${e.month ? MONTHS[e.month] + " " : ""}${e.year} by-election`}
          />
        ))}
      </section>

      <nav className="flex justify-between border-t border-stone-200 pt-5 text-sm">
        {prev ? (
          <Link href={`/seat/${prev.slug}`} className="hover:underline">
            ← {prev.no}. {prev.name}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/seat/${next.slug}`} className="hover:underline">
            {next.no}. {next.name} →
          </Link>
        )}
      </nav>

      <p className="text-xs text-stone-500">
        Source: TCPD Lok Dhaba (Trivedi Centre for Political Data, Ashoka University), from ECI statistical reports.
        Constituency name in source data: {seat.tcpdName}.{" "}
        <Link href="/sources" className="underline">
          Methodology
        </Link>
      </p>
    </div>
  );
}

function Fact({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-xs text-stone-500">{k}</dt>
      <dd className="font-medium">{v}</dd>
    </div>
  );
}

function ResultCard({ e }: { e: Contest }) {
  const p = party(e.winner.party);
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-4" style={{ borderTop: `4px solid ${p.color}` }}>
      <div className="text-xs font-semibold tabular-nums text-stone-500">{e.year}</div>
      <div className="mt-1 font-semibold" title={p.name}>
        {p.short} won
      </div>
      <div className="truncate text-sm text-stone-700">{e.winner.name}</div>
      <div className="mt-2 text-xs text-stone-500">
        by {fmt(e.margin)} votes ({e.marginPct?.toFixed(1)}%)
        {e.runnerUp && <> over {party(e.runnerUp.party).short}</>}
      </div>
    </div>
  );
}

function ResultTable({ e, title }: { e: Contest; title: string }) {
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-semibold">{title}</h3>
        <div className="text-xs text-stone-500">
          Turnout {e.turnout?.toFixed(1)}% · {fmt(e.validVotes)} valid votes · {e.candidates.length} candidates
        </div>
      </div>
      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 text-left text-xs uppercase tracking-wide text-stone-500">
            <tr>
              <th className="px-3 py-2 font-semibold">#</th>
              <th className="px-3 py-2 font-semibold">Candidate</th>
              <th className="px-3 py-2 font-semibold">Party</th>
              <th className="px-3 py-2 text-right font-semibold">Votes</th>
              <th className="w-40 px-3 py-2 font-semibold">Share</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {e.candidates.map((c, i) => (
              <tr key={i} className={c.pos === 1 ? "bg-stone-50/60 font-medium" : ""}>
                <td className="px-3 py-1.5 tabular-nums text-stone-400">{c.pos ?? "–"}</td>
                <td className="px-3 py-1.5">
                  {c.name}
                  {c.incumbent && <span className="ml-1.5 text-xs font-normal text-stone-400">incumbent</span>}
                </td>
                <td className="px-3 py-1.5">
                  <span className="inline-flex items-center gap-1.5" title={party(c.party).name}>
                    <span className="h-2.5 w-2.5 rounded-sm" style={{ background: partyColor(c.party) }} />
                    {party(c.party).short}
                  </span>
                </td>
                <td className="px-3 py-1.5 text-right tabular-nums">{fmt(c.votes)}</td>
                <td className="px-3 py-1.5">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 flex-1 rounded-full bg-stone-100">
                      <div
                        className="h-1.5 rounded-full"
                        style={{ width: `${c.share ?? 0}%`, background: partyColor(c.party) }}
                      />
                    </div>
                    <span className="w-11 text-right tabular-nums text-stone-600">{c.share?.toFixed(1)}%</span>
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
