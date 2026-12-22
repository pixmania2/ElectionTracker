import { XMLParser } from "fast-xml-parser";
import type { Feed, NewsContent } from "@/lib/content/types";
import { ELECTION_TERMS, OUTLET_ALIASES } from "./sources";

export type RawItem = {
  title: string;
  outlet: string;
  outletUrl: string | null;
  link: string;
  published: string; // ISO
  lang: "en" | "hi";
  feed: string;
};

const UA = "Mozilla/5.0 (compatible; ElectionNewsReader/1.0)";
const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@", textNodeName: "#text" });

const text = (v: unknown): string => {
  if (v == null) return "";
  if (typeof v === "string" || typeof v === "number") return String(v);
  if (typeof v === "object" && "#text" in (v as object)) return String((v as { "#text": unknown })["#text"]);
  return "";
};

const decode = (s: string) =>
  s
    .replace(/<!\[CDATA\[|\]\]>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();

async function readFeed(feed: Feed, news: NewsContent): Promise<RawItem[]> {
  const res = await fetch(feed.url, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`${feed.id}: HTTP ${res.status}`);
  const doc = parser.parse(await res.text());
  const items: unknown[] = [doc?.rss?.channel?.item ?? []].flat();
  const out: RawItem[] = [];
  for (const it of items as Record<string, unknown>[]) {
    let title = decode(text(it.title));
    const link = text(it.link).trim();
    const date = new Date(text(it.pubDate));
    if (!title || !link || Number.isNaN(date.getTime())) continue;

    let outlet = feed.outlet ?? "";
    let outletUrl: string | null = null;
    if (!feed.outlet) {
      // Google News: publisher in <source url="...">Name</source>, also appended to the title.
      const src = it.source as Record<string, string> | string | undefined;
      outlet = decode(text(src));
      outletUrl = typeof src === "object" ? (src["@url"] ?? null) : null;
      if (outlet && title.endsWith(` - ${outlet}`)) title = title.slice(0, -(outlet.length + 3));
    } else {
      outletUrl = new URL(feed.url).origin;
    }
    outlet = OUTLET_ALIASES[outlet] ?? outlet;
    if (!outlet) continue;
    if (feed.filter && ![...ELECTION_TERMS, ...news.terms].some((rx) => rx.test(title))) continue;
    if (feed.national && !news.about.test(title)) continue;

    out.push({ title, outlet, outletUrl, link, published: date.toISOString(), lang: feed.lang, feed: feed.id });
  }
  return out;
}

/** Fetch every feed; a feed that fails is reported but never breaks the page. */
export async function fetchAll(news: NewsContent) {
  const results = await Promise.allSettled(news.feeds.map((f) => readFeed(f, news)));
  const items: RawItem[] = [];
  const status = news.feeds.map((f, i) => {
    const r = results[i];
    if (r.status === "fulfilled") {
      items.push(...r.value);
      return { id: f.id, ok: true, count: r.value.length };
    }
    return { id: f.id, ok: false, count: 0, error: String(r.reason?.message ?? r.reason) };
  });

  // The same story turns up in several searches: keep one copy per outlet and headline.
  const seen = new Set<string>();
  const unique = items
    .sort((a, b) => b.published.localeCompare(a.published))
    .filter((it) => {
      const key = `${it.outlet}|${it.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  return { items: unique, status };
}
