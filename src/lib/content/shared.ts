import { party } from "../parties";
import type { LsNumbers, NewsRule } from "./types";

/** A Google News search feed for India, in English or Hindi. */
export const gnews = (q: string, lang: "en" | "hi") =>
  `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=${lang === "en" ? "en-IN" : "hi"}&gl=IN&ceid=IN:${lang}`;

/** Party rules shared by the states outside UP; each state adds its own leaders and parties. */
export const nationalRules = (bjp: string, inc: string, bjpHi = "", incHi = ""): NewsRule[] => [
  {
    id: "BJP",
    en: new RegExp(`\\bBJP\\b|bharatiya janata|\\bmodi\\b|amit shah|\\bNDA\\b|${bjp}`, "i"),
    hi: new RegExp(`भाजपा|बीजेपी|मोदी|एनडीए${bjpHi && `|${bjpHi}`}`),
  },
  {
    id: "INC",
    en: new RegExp(`congress(?!man)|rahul gandhi|priyanka gandhi|${inc}`, "i"),
    hi: new RegExp(`कांग्रेस|राहुल|प्रियंका${incHi && `|${incHi}`}`),
  },
];
export const AAP_RULE: NewsRule = { id: "AAAP", en: /\bAAP\b|aam aadmi|kejriwal/i, hi: /आम आदमी पार्टी|केजरीवाल/ };
export const BSP_RULE: NewsRule = { id: "BSP", en: /\bBSP\b|bahujan samaj|mayawati/i, hi: /बसपा|मायावती/ };

const list = (rows: [string, number][]) => rows.map(([p, k]) => `${p === "IND" ? "independents" : party(p).short} in ${k}`).join(", ").replace(/, ([^,]*)$/, " and $1");

/** Reads a Lok Sabha vote as an assembly result, party by party. */
export const partyReading = (n: LsNumbers, majority: number) => {
  const [p, k] = n.top[2024][0];
  return `In the 2024 Lok Sabha vote the ${party(p).short} came first in ${k} assembly seats, ${
    k >= majority ? `more than the ${majority} needed for a majority here` : `short of the ${majority} needed for a majority here`
  }. The full order in 2024 was ${list(n.top[2024])}. In 2019 it was ${list(n.top[2019])}.`;
};

/** The four headline numbers for a state read party by party. */
export const partyStats = (n: LsNumbers, majority: number): [string, string][] => [
  [String(n.top[2024][0][1]), `assembly seats where the ${party(n.top[2024][0][0]).short} led in 2024`],
  [String(n.top[2024][1][1]), `where the ${party(n.top[2024][1][0]).short} led in 2024`],
  [String(n.partyChanged), "seats led by a different party in 2024 from the one elected in 2022"],
  [String(majority), "seats needed for a majority in the assembly"],
];
