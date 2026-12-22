import { parse, type HTMLElement } from "node-html-parser";
import { getContent } from "@/lib/content";
import type { PollColumn } from "@/lib/content/types";
import type { StateCode } from "@/lib/states";

// Opinion polls for the 2027 elections, as tabulated on Wikipedia (CC BY-SA). Each row there
// cites the pollster's own publication; we link back to the table so readers can check them.
// The tables differ from state to state, so columns are found by their headings.

export const pollsUrl = (st: StateCode) => `https://en.wikipedia.org/wiki/${getContent(st).news.pollsPage}#Opinion_polls`;

/**
 * The off switch. Set HIDE_POLLS to `all`, or to state codes such as `up,goa`, and redeploy: poll tables,
 * the swingometer's poll presets and headlines about polls all disappear. Indian law (Representation of the
 * People Act, sections 126 and 126A) stops opinion and exit polls being shown at set times around voting.
 */
export function pollsHidden(st: StateCode) {
  const off = (process.env.HIDE_POLLS ?? "").toLowerCase().split(/[\s,]+/);
  return off.includes("all") || off.includes(st);
}

export type Range = { lo: number; hi: number };
export type Poll = {
  date: string;
  pollster: string;
  /** Null when the table gives no sample size. */
  sample: string | null;
  /** The publication the table cites for this poll, or null when it cites none. */
  source: string | null;
} & Record<PollColumn["key"], Range | null>;

const num = (s: string): Range | null => {
  const m = s.replace(/,/g, "").match(/(\d+(?:\.\d+)?)\s*%?\s*(?:[–\-−]\s*(\d+(?:\.\d+)?))?/);
  if (!m) return null;
  const lo = Number(m[1]);
  return { lo, hi: m[2] ? Number(m[2]) : lo };
};

const clean = (s: string) =>
  s
    .replace(/\[[^\]]{1,4}\]/g, "")
    .replace(/&#\d+;|&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

type Cell = { text: string; data: boolean; notes: string[] };

/** Ids of the footnotes a cell points to. */
const citations = (el: HTMLElement) =>
  el
    .querySelectorAll("a")
    .map((a) => a.getAttribute("href") ?? "")
    .filter((h) => h.startsWith("#cite_note"))
    .map((h) => decodeURIComponent(h.slice(1)));

/** The first web address in each footnote. */
function footnotes(doc: HTMLElement) {
  const links = new Map<string, string>();
  for (const li of doc.querySelectorAll("li")) {
    if (!li.id?.startsWith("cite_note")) continue;
    const href = li.querySelectorAll("a.external").map((a) => a.getAttribute("href") ?? "").find((h) => /^https?:\/\//.test(h));
    if (href) links.set(li.id, href);
  }
  return links;
}

/** Lay a table out as a full grid, repeating merged cells, so every row lines up with the headings. */
function grid(table: HTMLElement): Cell[][] {
  const rows: Cell[][] = [];
  table.querySelectorAll("tr").forEach((tr, y) => {
    rows[y] ??= [];
    let x = 0;
    for (const el of tr.querySelectorAll("td, th")) {
      while (rows[y][x]) x++;
      const cell = { text: clean(el.text), data: el.tagName === "TD", notes: citations(el) };
      const w = Number(el.getAttribute("colspan")) || 1;
      const h = Number(el.getAttribute("rowspan")) || 1;
      for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) (rows[y + dy] ??= [])[x + dx] = cell;
      x += w;
    }
  });
  return rows;
}

export function readTable(html: string, caption: RegExp, columns: PollColumn[]): Poll[] {
  const polls: Poll[] = [];
  const doc = parse(html);
  const notes = footnotes(doc);
  for (const table of doc.querySelectorAll("table")) {
    if (!caption.test(table.querySelector("caption")?.text ?? "")) continue;
    const rows = grid(table);
    const date = (rows[0] ?? []).findIndex((c) => /date|fieldwork|published/i.test(c?.text ?? ""));
    // Heading rows hold coloured blank cells too, so the data starts where the date column does.
    const first = date < 0 ? -1 : rows.findIndex((r) => r[date]?.data);
    if (first < 1) continue;
    // Every heading above a column counts, so a party named under its alliance is still found.
    // A note merged across the whole table ("SAD returns to the NDA…") is not a heading.
    const heads = rows.slice(0, first).filter((r) => new Set(r).size > 1);
    const headings = rows[first].map((_, x) => [...new Set(heads.map((r) => r[x]?.text ?? ""))]);
    const find = (rx: RegExp) => headings.findIndex((h) => h.some((t) => rx.test(t)));
    const pollster = find(/agency|pollster|polling|firm/i);
    const sample = find(/sample/i);
    if (pollster < 0) continue;
    const at = columns.map((c) => ({ key: c.key, xs: headings.flatMap((h, x) => (h.some((t) => c.headers.test(t)) ? [x] : [])) }));

    for (const r of rows.slice(first)) {
      if (!r[date]?.data || !/\d{4}/.test(r[date].text) || !r[pollster]?.data || r[pollster] === r[date]) continue;
      const poll: Poll = {
        date: r[date].text,
        pollster: r[pollster].text,
        sample: sample >= 0 && /\d/.test(r[sample]?.text ?? "") ? r[sample].text : null,
        source: r.flatMap((c) => c?.notes ?? []).map((id) => notes.get(id)).find(Boolean) ?? null,
        A: null,
        B: null,
        C: null,
        others: null,
      };
      for (const { key, xs } of at) {
        // A column can cover several parties: add them up, counting a merged cell once.
        const cells = [...new Set(xs.map((x) => r[x]).filter(Boolean))].map((c) => num(c.text)).filter((v): v is Range => !!v);
        if (cells.length) poll[key] = cells.reduce((a, b) => ({ lo: a.lo + b.lo, hi: a.hi + b.hi }));
      }
      if (poll.A && poll.B) polls.push(poll);
    }
  }
  return polls;
}

export async function fetchPolls(st: StateCode) {
  const { news, polls } = getContent(st);
  const url = `https://en.wikipedia.org/w/api.php?action=parse&page=${news.pollsPage}&prop=text&format=json&formatversion=2&redirects=1`;
  const res = await fetch(url, {
    headers: { "user-agent": "ElectionPollReader/1.0 (open-source civic project)" },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Wikipedia: HTTP ${res.status}`);
  const html: string = (await res.json()).parse.text;
  return { seats: readTable(html, /seat/i, polls), votes: readTable(html, /vote/i, polls) };
}
