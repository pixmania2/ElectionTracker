import { parse, type HTMLElement } from "node-html-parser";
import { getContent } from "@/lib/content";
import type { PollColumn } from "@/lib/content/types";
import type { StateCode } from "@/lib/states";

// Opinion polls for the 2027 elections, as tabulated on Wikipedia (CC BY-SA). Each row there
// cites the pollster's own publication; we link back to the table so readers can check them.
// The tables differ from state to state, so columns are found by their headings.

export const pollsUrl = (st: StateCode) => `https://en.wikipedia.org/wiki/${getContent(st).news.pollsPage}#Opinion_polls`;

export type Range = { lo: number; hi: number };
export type Poll = {
  date: string;
  pollster: string;
  sample: string | null;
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

type Cell = { text: string; data: boolean };

/** Lay a table out as a full grid, repeating merged cells, so every row lines up with the headings. */
function grid(table: HTMLElement): Cell[][] {
  const rows: Cell[][] = [];
  table.querySelectorAll("tr").forEach((tr, y) => {
    rows[y] ??= [];
    let x = 0;
    for (const el of tr.querySelectorAll("td, th")) {
      while (rows[y][x]) x++;
      const cell = { text: clean(el.text), data: el.tagName === "TD" };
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
  for (const table of parse(html).querySelectorAll("table")) {
    if (!caption.test(table.querySelector("caption")?.text ?? "")) continue;
    const rows = grid(table);
    const date = (rows[0] ?? []).findIndex((c) => /date|fieldwork|published/i.test(c?.text ?? ""));
    // Heading rows hold coloured blank cells too, so the data starts where the date column does.
    const first = date < 0 ? -1 : rows.findIndex((r) => r[date]?.data);
    if (first < 1) continue;
    // Every heading above a column counts, so a party named under its alliance is still found.
    const headings = rows[first].map((_, x) => [...new Set(rows.slice(0, first).map((r) => r[x]?.text ?? ""))]);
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
