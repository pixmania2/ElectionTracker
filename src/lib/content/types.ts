import type { ReactNode } from "react";
import type { Demographics } from "../types";
import type { StateYear } from "../types";

export type Region = { key: string; name: string; hi: string; note: string; place: string };

export type Profile = {
  slug: string;
  /** TCPD codes that refer to this party across the three elections. */
  codes: string[];
  /** Ignore results before this year, where an older party used the same code. */
  from?: number;
  name: string;
  hi: string;
  symbol?: { en: string; hi: string; emoji: string };
  founded: string;
  /** Which of the state's `groups` the party belongs to, and how its page words the alliance. */
  group: string;
  alliance: string;
  /** Short form for share images. */
  allianceShort: string;
  leaders: string[];
  place: string;
  story: string;
  /** Where its votes come from: our own results, or a survey named in the text. Never an unsourced claim. */
  base: string;
  /** Where the background above was checked. Vote counts come from our own data and need no entry. */
  sources?: { label: string; url: string }[];
};

export type LsNumbers = {
  /** Assembly seats where each side came first, by Lok Sabha year. */
  leads: Record<number, Record<string, number>>;
  /** Party leads by year, largest first. */
  top: Record<number, [string, number][]>;
  flows: number[];
  partyChanged: number;
  split19: number;
};

export type LsContent = {
  /** Alliance side of each party by year; without it, every party is its own side. */
  sides?: Record<number, Partial<Record<string, string>>>;
  /** The two moves (2022 side to 2024 side) listed in detail. Without it, the two most common. */
  flows?: [string, string][];
  /** Map legend for the two moves, when sides are alliances. */
  flowLegend?: [string, string];
  intro: string;
  stats: (n: LsNumbers) => [string, string][];
  reading: (n: LsNumbers) => string;
  splitNote?: string;
  contest: Record<number, string>;
  splitText: string;
  flowText?: [{ title: string }, { title: string; body: (n: number) => string }];
};

export type ReligionKey = "muslim" | "sikh" | "christian";

export type PeopleContent = {
  intro: string;
  focus: { key: ReligionKey; label: string; color: string; max: number }[];
  /** The Scheduled Caste or Tribe share worth mapping here, with its colour range in per cent. */
  group: { key: "sc" | "st"; label: string; min: number; max: number };
  mapText: (top: (k: keyof Demographics, n?: number) => string) => string;
  /** Reserved seats compared with general ones, when there are enough of them. */
  reserved: { type: "SC" | "ST"; text: (won: (yi: number, party: string) => number) => string } | null;
  reservedNote: string;
  scatters: { title: string; x: keyof Demographics; xLabel: string; parties: string[]; yLabel: string; color: string }[];
  scatterText?: string;
  /** Examples of communities the census does not count. */
  communities?: string;
  districtsNote: string;
};

export type PollColumn = { key: "A" | "B" | "C" | "others"; label: string; color: string; members: string[]; headers: RegExp };

export type NewsRule = { id: string; en?: RegExp; hi?: RegExp };
export type Feed = {
  id: string;
  url: string;
  lang: "en" | "hi";
  /** Set for a publisher's own feed; Google News items carry their own publisher name. */
  outlet?: string;
  /** Publisher feeds carry all news, so they are filtered to election headlines. */
  filter?: boolean;
  /** National feeds: keep only headlines that also name the state or its leaders. */
  national?: boolean;
};

export type NewsContent = {
  feeds: Feed[];
  /** Names that mark a headline as election news here, on top of the shared terms. */
  terms: RegExp[];
  /** Matches headlines about this state, for national feeds. */
  about: RegExp;
  parties: NewsRule[];
  /** Extra words too common in this state's headlines to tell stories apart. */
  stop: string[];
  attention: string[];
  outlets: string;
  pollsPage: string;
};

export type Card = { n: string; title: string; body: ReactNode; place: string };

export type StateContent = {
  hero: { title: string; intro: string };
  tallies: string;
  regions: { hi: string; title: string; intro: string; note: string; list: Region[] };
  faces: { title: string; hi: string; people: string[] }[];
  partyIntro: string;
  groups: { key: string; title: string; hi: string; note: string }[];
  profiles: Profile[];
  swingTeaser: string;
  storyMeta: string;
  mlas: { wave: string; switching: string | null };
  explainer: {
    house: ReactNode;
    fptp: (r: (year: number, party: string) => StateYear["parties"][number]) => ReactNode;
    reserved: string;
    phases: { n: string; title: string; body: ReactNode };
    ls: ReactNode;
    cm: ReactNode;
  };
  ls: LsContent;
  people: PeopleContent;
  /** Women per 1,000 men in the 2011 census population. */
  sexRatio: number;
  ageParties: string[];
  polls: PollColumn[];
  pollsNote?: string;
  news: NewsContent;
};
