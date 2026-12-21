import Link from "next/link";
import type { Metadata } from "next";
import { GrowBar, Rise, Stagger } from "@/components/motion";
import NewsFeed from "@/components/news/NewsFeed";
import { getSeats, getStateSummary } from "@/lib/data";
import { getCoverage, type Article } from "@/lib/news";
import { POLLS_URL, type Poll, type Range } from "@/lib/news/polls";
import { TOPIC_RULES } from "@/lib/news/tag";
import { party, partyColor } from "@/lib/parties";

export const metadata: Metadata = {
  title: "Campaign coverage and polls",
  description: "UP 2027 election headlines from dozens of outlets in English and Hindi, compared side by side, with opinion polls.",
};

const ALLIANCES = [
  { key: "nda", label: "NDA", color: partyColor("BJP"), members: ["BJP", "ADS", "NINSHAD", "RLD", "SBSP"] },
  { key: "spPlus", label: "SP+", color: partyColor("SP"), members: ["SP", "INC"] },
  { key: "bsp", label: "BSP", color: partyColor("BSP"), members: ["BSP"] },
  { key: "others", label: "Others", color: "#8a7383", members: [] },
] as const;

const when = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

export default async function NewsPage() {
  const c = await getCoverage();
  const outlets = new Set(c.articles.map((a) => a.outlet)).size;
  const seatNames = Object.fromEntries(getSeats().map((s) => [s.slug, s.name]));
  const failed = c.feeds.filter((f) => !f.ok);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 space-y-20">
      <Stagger>
        <Rise>
          <p className="gilded w-fit font-poster text-4xl leading-none">चुनावी चर्चा</p>
        </Rise>
        <Rise>
          <h1 className="mt-2 font-display text-5xl font-extrabold tracking-tight sm:text-6xl">
            The campaign, <span className="font-light text-fog-300">outlet by outlet</span>
          </h1>
        </Rise>
        <Rise>
          <p className="mt-4 max-w-2xl text-lg text-fog-300">
            <span className="font-mono text-fog-100">{c.articles.length}</span> election headlines from{" "}
            <span className="font-mono text-fog-100">{outlets}</span> outlets in the last three weeks, in English and Hindi.
            Read how different newsrooms frame the same story, who they cover, and what the polls say.
          </p>
          <p className="mt-2 text-xs text-fog-500">
            Updated {when.format(new Date(c.fetchedAt))} IST. Refreshes hourly.
            {failed.length > 0 && ` ${failed.length} of ${c.feeds.length} feeds could not be reached this time.`}
          </p>
        </Rise>
      </Stagger>

      {c.polls && c.polls.seats.length > 0 && <Polls seats={c.polls.seats} votes={c.polls.votes} />}

      {c.stories.length > 0 && (
        <section data-place="ghats">
          <Head kicker="Same story, different headlines" title="How the outlets framed it" />
          <div className="grid gap-4 lg:grid-cols-2">
            {c.stories.map((story, i) => (
              <StoryCard key={i} story={story} />
            ))}
          </div>
        </section>
      )}

      {c.outletParty.length > 0 && (
        <section data-place="rumi">
          <Head kicker="Who is covering whom" title="Party mentions by outlet" />
          <p className="-mt-3 mb-5 max-w-2xl text-sm text-fog-500">
            Share of each outlet&apos;s election headlines that mention a party or its leaders. It shows where attention goes,
            not whether coverage is favourable.
          </p>
          <AttentionGrid rows={c.outletParty} />
        </section>
      )}

      <section data-place="sangam">
        <Head kicker="Every headline" title="Latest coverage" />
        {c.articles.length > 0 ? (
          <NewsFeed articles={c.articles} topics={TOPIC_RULES.map((t) => ({ id: t.id, label: t.label }))} seatNames={seatNames} />
        ) : (
          <p className="rounded-2xl border border-ink-700 p-6 text-fog-300">
            The news feeds could not be reached just now. This page tries again within the hour.
          </p>
        )}
      </section>

      <p className="text-xs leading-relaxed text-fog-500">
        Headlines link to each publisher; we show headlines only. Sources: Google News search feeds and the publishers&apos;
        own RSS feeds (The Hindu, Hindustan Times, The Times of India, The Indian Express, ThePrint, Amar Ujala). Party and
        topic tags come from keyword rules applied to the headline. Polls:{" "}
        <a className="underline" href={POLLS_URL}>
          Wikipedia&apos;s table of published opinion polls
        </a>
        , each citing its pollster.
      </p>
    </div>
  );
}

function Head({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="mb-6">
      <p className="text-sm text-voter">{kicker}</p>
      <h2 className="mt-1 font-display text-3xl font-bold tracking-tight">{title}</h2>
    </div>
  );
}

const mid = (r: Range | null) => (r ? (r.lo + r.hi) / 2 : 0);
const show = (r: Range | null, pct = false) =>
  r ? (r.lo === r.hi ? `${r.lo}${pct ? "%" : ""}` : `${r.lo}–${r.hi}${pct ? "%" : ""}`) : "–";

function Polls({ seats, votes }: { seats: Poll[]; votes: Poll[] }) {
  // 2022 result grouped into today's alliances, for reference against the polls.
  const y2022 = getStateSummary().find((y) => y.year === 2022)!;
  const sum = (members: readonly string[], key: "seats" | "share") =>
    y2022.parties.filter((p) => members.includes(p.party)).reduce((n, p) => n + p[key], 0);
  const nda = sum(ALLIANCES[0].members, "seats");
  const spp = sum(ALLIANCES[1].members, "seats");
  const bsp = sum(ALLIANCES[2].members, "seats");
  const base: Poll = {
    date: "March 2022",
    pollster: "2022 result in today's alliances",
    sample: null,
    nda: { lo: nda, hi: nda },
    spPlus: { lo: spp, hi: spp },
    bsp: { lo: bsp, hi: bsp },
    others: { lo: 403 - nda - spp - bsp, hi: 403 - nda - spp - bsp },
  };

  return (
    <section data-place="sarnath">
      <Head kicker="Opinion polls" title="What the surveys project" />
      <p className="-mt-4 mb-6 text-sm text-fog-300">
        Want to see what each poll would mean seat by seat?{" "}
        <Link href="/swing" className="text-voter underline">
          Load it into the swingometer
        </Link>
        .
      </p>
      <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <div className="min-w-0">
          <h3 className="mb-3 text-sm text-fog-500">Seat projections, out of 403. The white line is the 202-seat majority.</h3>
          <div className="space-y-4">
            {[...seats, base].map((p, i) => (
              <div key={i} className={p === base ? "border-t border-dashed border-ink-600 pt-4" : ""}>
                <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-semibold">{p.pollster}</span>
                  <span className="text-xs text-fog-500">
                    {p.date}
                    {p.sample && ` · sample ${p.sample}`}
                  </span>
                </div>
                <div className="relative flex h-7 overflow-hidden rounded-md bg-ink-800">
                  {ALLIANCES.map((a, j) => (
                    <GrowBar
                      key={a.key}
                      width={(mid(p[a.key]) / 403) * 100}
                      color={a.color}
                      delay={j * 0.05}
                      className={`h-full border-r border-ink-950/60 ${p === base ? "opacity-50" : ""}`}
                      title={`${a.label}: ${show(p[a.key])}`}
                    />
                  ))}
                  <div className="absolute inset-y-0 left-1/2 w-0.5 bg-fog-100/80" aria-hidden />
                </div>
                <div className="mt-1 flex flex-wrap gap-x-4 text-xs">
                  {ALLIANCES.map((a) => (
                    <span key={a.key} className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full" style={{ background: a.color }} />
                      {a.label} <span className="font-mono text-fog-300">{show(p[a.key])}</span>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {votes.length > 0 && (
          <div className="min-w-0">
            <h3 className="mb-3 text-sm text-fog-500">Projected vote share</h3>
            <div className="overflow-x-auto rounded-2xl border border-ink-700/70">
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-fog-500">
                  <tr className="border-b border-ink-700/70">
                    <th className="px-3 py-2 font-medium">Pollster</th>
                    {ALLIANCES.map((a) => (
                      <th key={a.key} className="px-3 py-2 text-right font-medium" style={{ color: a.color }}>
                        {a.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-800">
                  {votes.map((p, i) => {
                    const lead = ALLIANCES.reduce((best, a) => (mid(p[a.key]) > mid(p[best.key]) ? a : best), ALLIANCES[0]);
                    return (
                      <tr key={i}>
                        <td className="px-3 py-2">
                          <div className="font-medium">{p.pollster}</div>
                          <div className="text-xs text-fog-500">{p.date}</div>
                        </td>
                        {ALLIANCES.map((a) => (
                          <td
                            key={a.key}
                            className={`px-3 py-2 text-right font-mono ${a.key === lead.key ? "font-bold" : "text-fog-300"}`}
                            style={a.key === lead.key ? { color: a.color } : undefined}
                          >
                            {show(p[a.key], true)}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-fog-500">
              Alliance lines follow the pollsters, who group parties differently. Polls published months before voting have a
              mixed record in UP; treat the spread between them as the real signal.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

function StoryCard({ story }: { story: Article[] }) {
  const parties = [...new Set(story.flatMap((a) => a.parties))];
  return (
    <div className="rounded-2xl border border-ink-700/70 bg-ink-900/60 p-5">
      <div className="mb-3 flex items-center justify-between gap-2 text-xs text-fog-500">
        <span>
          <span className="font-mono text-fog-300">{story.length}</span> outlets
        </span>
        <span className="flex gap-1">
          {parties.map((p) => (
            <span key={p} className="h-2 w-2 rounded-full" style={{ background: partyColor(p) }} title={party(p).short} />
          ))}
        </span>
      </div>
      <ul className="space-y-3">
        {story.slice(0, 5).map((a) => (
          <li key={a.id} className="grid grid-cols-[110px_1fr] gap-3">
            <span className="pt-0.5 text-xs font-semibold text-fog-500">{a.outlet}</span>
            <a
              href={a.link}
              target="_blank"
              rel="noopener noreferrer"
              className={`leading-snug hover:text-voter ${a.lang === "hi" ? "font-deva" : ""}`}
            >
              {a.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AttentionGrid({ rows }: { rows: { outlet: string; total: number; parties: Record<string, number> }[] }) {
  const cols = ["BJP", "SP", "BSP", "INC", "RLD", "SBSP", "ADS", "ASPKR"].filter((p) =>
    rows.some((r) => (r.parties[p] ?? 0) > 0),
  );
  return (
    <div className="overflow-x-auto rounded-2xl border border-ink-700/70 bg-ink-900/60">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-ink-700/70 text-xs text-fog-500">
            <th className="px-4 py-2.5 text-left font-medium">Outlet</th>
            <th className="px-3 py-2.5 text-right font-medium">Headlines</th>
            {cols.map((p) => (
              <th key={p} className="px-3 py-2.5 text-center font-semibold" style={{ color: partyColor(p) }}>
                {party(p).short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-800">
          {rows.map((r) => (
            <tr key={r.outlet}>
              <td className="px-4 py-2 font-medium">{r.outlet}</td>
              <td className="px-3 py-2 text-right font-mono text-fog-500">{r.total}</td>
              {cols.map((p) => {
                const share = (r.parties[p] ?? 0) / r.total;
                return (
                  <td key={p} className="px-1.5 py-1.5">
                    <div
                      className="rounded-md py-1.5 text-center font-mono text-xs"
                      style={{
                        background: `color-mix(in srgb, ${partyColor(p)} ${Math.round(share * 85)}%, transparent)`,
                        color: share > 0.35 ? "#12081b" : "#e6d2b8",
                      }}
                    >
                      {share > 0 ? `${Math.round(share * 100)}%` : "·"}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
