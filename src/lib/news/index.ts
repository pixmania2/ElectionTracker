import "server-only";
import { cacheLife } from "next/cache";
import { getContent } from "@/lib/content";
import { getSeats } from "@/lib/data";
import type { StateCode } from "@/lib/states";
import { cluster } from "./cluster";
import { fetchAll } from "./fetch";
import { fetchPolls, pollsHidden, type Poll } from "./polls";
import { makeSeatMatcher, tagParties, tagTopics } from "./tag";

export type Article = {
  id: string;
  title: string;
  outlet: string;
  outletUrl: string | null;
  link: string;
  published: string;
  lang: "en" | "hi";
  parties: string[];
  topics: string[];
  seats: string[];
};

export type Coverage = {
  fetchedAt: string;
  articles: Article[];
  stories: Article[][];
  outletParty: { outlet: string; total: number; parties: Record<string, number> }[];
  polls: { seats: Poll[]; votes: Poll[] } | null;
  feeds: { id: string; ok: boolean; count: number; error?: string }[];
};

const WINDOW_DAYS = 21;

/**
 * Everything the coverage page shows. Cached for an hour: the first visitor after that
 * triggers a refresh in the background, so the page stays fast and needs no cron job.
 */
export async function getCoverage(st: StateCode): Promise<Coverage> {
  "use cache";
  cacheLife("hours");

  const content = getContent(st);
  const [news, polls] = await Promise.allSettled([fetchAll(content.news), pollsHidden(st) ? null : fetchPolls(st)]);
  const fetchedAt = new Date().toISOString();
  const seatMatch = makeSeatMatcher(getSeats(st));
  const cutoff = Date.now() - WINDOW_DAYS * 86400_000;

  const raw = news.status === "fulfilled" ? news.value.items : [];
  const articles: Article[] = raw
    .filter((it) => Date.parse(it.published) >= cutoff)
    .map((it, i) => ({
      id: `a${i}`,
      title: it.title,
      outlet: it.outlet,
      outletUrl: it.outletUrl,
      link: it.link,
      published: it.published,
      lang: it.lang,
      parties: tagParties(content.news.parties, it.title, it.lang),
      topics: tagTopics(it.title, it.lang),
      seats: it.lang === "en" ? seatMatch(it.title) : [],
    }))
    // Headlines often quote the numbers, so they go when polls are switched off.
    .filter((a) => !(pollsHidden(st) && a.topics.includes("polls")));

  // Which parties each outlet's election headlines are about: a rough read of where
  // each newsroom's attention goes, not a measure of bias.
  const byOutlet = new Map<string, Article[]>();
  for (const a of articles) byOutlet.set(a.outlet, [...(byOutlet.get(a.outlet) ?? []), a]);
  const outletParty = [...byOutlet.entries()]
    .map(([outlet, list]) => {
      const parties: Record<string, number> = {};
      for (const a of list) for (const p of a.parties) parties[p] = (parties[p] ?? 0) + 1;
      return { outlet, total: list.length, parties };
    })
    .filter((o) => o.total >= 4)
    .sort((a, b) => b.total - a.total)
    .slice(0, 12);

  return {
    fetchedAt,
    articles,
    stories: cluster(articles, content.news.stop).slice(0, 8),
    outletParty,
    polls: polls.status === "fulfilled" ? polls.value : null,
    feeds:
      news.status === "fulfilled"
        ? news.value.status
        : [{ id: "all", ok: false, count: 0, error: String(news.reason) }],
  };
}

/** Just the opinion polls, for pages that don't need the headlines. Cached like the coverage. */
export async function getPolls(st: StateCode) {
  "use cache";
  cacheLife("hours");
  if (pollsHidden(st)) return null;
  try {
    return await fetchPolls(st);
  } catch {
    return null;
  }
}
