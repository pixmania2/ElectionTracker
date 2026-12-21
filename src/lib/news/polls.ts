import { parse } from "node-html-parser";

// Opinion polls for the 2027 election, as tabulated on Wikipedia (CC BY-SA). Each row there
// cites the pollster's own publication; we link back to the table so readers can check them.

export const POLLS_PAGE = "2027_Uttar_Pradesh_Legislative_Assembly_election";
export const POLLS_URL = `https://en.wikipedia.org/wiki/${POLLS_PAGE}#Opinion_polls`;

export type Range = { lo: number; hi: number };
export type Poll = {
  date: string;
  pollster: string;
  sample: string | null;
  nda: Range | null;
  spPlus: Range | null;
  bsp: Range | null;
  others: Range | null;
};

const num = (s: string): Range | null => {
  const m = s.replace(/,/g, "").match(/(\d+(?:\.\d+)?)\s*(?:[–\-−]\s*(\d+(?:\.\d+)?))?/);
  if (!m) return null;
  const lo = Number(m[1]);
  return { lo, hi: m[2] ? Number(m[2]) : lo };
};

const clean = (s: string) =>
  s
    .replace(/\[\d+\]/g, "")
    .replace(/\s+/g, " ")
    .trim();

function readTable(html: string, caption: RegExp): Poll[] {
  const root = parse(html);
  const table = root.querySelectorAll("table").find((t) => caption.test(t.querySelector("caption")?.text ?? ""));
  if (!table) return [];
  const polls: Poll[] = [];
  for (const tr of table.querySelectorAll("tr")) {
    const cells = tr.querySelectorAll("td").map((td) => clean(td.text));
    // Data rows: date, pollster, sample, margin of error, NDA, SP+, BSP, others, lead, ref
    if (cells.length < 8 || !/\d{4}/.test(cells[0])) continue;
    polls.push({
      date: cells[0],
      pollster: cells[1],
      sample: /\d/.test(cells[2]) ? cells[2] : null,
      nda: num(cells[4]),
      spPlus: num(cells[5]),
      bsp: num(cells[6]),
      others: num(cells[7]),
    });
  }
  return polls;
}

export async function fetchPolls() {
  const url = `https://en.wikipedia.org/w/api.php?action=parse&page=${POLLS_PAGE}&prop=text&format=json&formatversion=2&redirects=1`;
  const res = await fetch(url, {
    headers: { "user-agent": "UP2027ElectionTracker/0.1 (open-source civic project)" },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Wikipedia: HTTP ${res.status}`);
  const html: string = (await res.json()).parse.text;
  return { seats: readTable(html, /seat/i), votes: readTable(html, /vote/i) };
}
