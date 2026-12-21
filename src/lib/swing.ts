// Uniform-swing model for 2027 scenarios, built on each seat's 2022 vote shares.
// Pure functions only, so the same code runs on the server (for defaults) and in the browser.

export type Bloc = "NDA" | "INDIA" | "BSP" | "OTHER";
export type AllianceMode = "2022" | "today";

/** Party share of the valid vote in one seat in 2022, in percentage points. */
export type SwingSeat = {
  no: number;
  slug: string;
  name: string;
  district: string;
  region: string;
  /** 2022 winner's party code. */
  won: string;
  shares: Record<string, number>;
};

// Which parties count towards each bloc. In 2022 the RLD, the SBSP and a few small parties
// fought with the SP, and Congress fought alone; since then the RLD and the SBSP have joined
// the NDA and Congress has joined the SP in the INDIA bloc.
export const BLOCS: Record<AllianceMode, Record<"NDA" | "INDIA", string[]>> = {
  "2022": { NDA: ["BJP", "ADS", "ADAL", "NINSHAD"], INDIA: ["SP", "RLD", "SBSP", "Apna Dal (Kamerawadi)", "NCP"] },
  today: { NDA: ["BJP", "ADS", "ADAL", "NINSHAD", "RLD", "SBSP"], INDIA: ["SP", "INC"] },
};

export const BLOC_LABEL: Record<Bloc, string> = { NDA: "NDA", INDIA: "SP and allies", BSP: "BSP", OTHER: "Others" };
/** A party code whose colour stands for the bloc on maps. */
export const BLOC_PARTY: Record<Bloc, string> = { NDA: "BJP", INDIA: "SP", BSP: "BSP", OTHER: "IND" };

/** A published vote-share poll, turned into slider settings. Shares are in percent. */
export type PollPreset = {
  pollster: string;
  date: string;
  time: number;
  nda: number;
  sp: number;
  bsp: number | null;
  toNda: number;
  toBsp: number;
  /** The pollster's own seat projection, when it published one. */
  own: { nda: number; sp: number } | null;
};

export type Scenario = { mode: AllianceMode; toNda: number; toBsp: number };

export type SeatOutcome = { no: number; bloc: Bloc; party: string; margin: number; shares: Record<Bloc, number> };

export function seatOutcome(s: SwingSeat, sc: Scenario): SeatOutcome {
  const b = BLOCS[sc.mode];
  let nda = 0;
  let india = 0;
  let other = 0;
  let otherParty = "IND";
  for (const [p, v] of Object.entries(s.shares)) {
    if (b.NDA.includes(p)) nda += v;
    else if (b.INDIA.includes(p)) india += v;
    else if (p !== "BSP" && v > other) {
      other = v;
      otherParty = p;
    }
  }
  let bsp = s.shares.BSP ?? 0;
  // A swing to the NDA comes out of the SP side; a BSP gain comes out of both big blocs equally.
  nda += sc.toNda - sc.toBsp / 2;
  india += -sc.toNda - sc.toBsp / 2;
  bsp += sc.toBsp;
  const shares: Record<Bloc, number> = { NDA: Math.max(0, nda), INDIA: Math.max(0, india), BSP: Math.max(0, bsp), OTHER: other };
  const ranked = (Object.entries(shares) as [Bloc, number][]).sort((a, z) => z[1] - a[1]);
  const [win, second] = ranked;
  const party = win[0] === "OTHER" ? (otherParty.startsWith("IND:") ? "IND" : otherParty) : BLOC_PARTY[win[0]];
  return { no: s.no, bloc: win[0], party, margin: win[1] - second[1], shares };
}

export function tally(outcomes: SeatOutcome[]) {
  const t: Record<Bloc, number> = { NDA: 0, INDIA: 0, BSP: 0, OTHER: 0 };
  for (const o of outcomes) t[o.bloc]++;
  return t;
}

/** Average of the seat-level shares: a rough statewide figure, since every seat counts equally. */
export function averageShares(outcomes: SeatOutcome[]) {
  const t: Record<Bloc, number> = { NDA: 0, INDIA: 0, BSP: 0, OTHER: 0 };
  for (const o of outcomes) for (const k of Object.keys(t) as Bloc[]) t[k] += o.shares[k] / outcomes.length;
  return t;
}

/** The smallest swing (in points, negative = towards the SP side) at which a bloc reaches 202 seats. */
export function swingForMajority(seats: SwingSeat[], mode: AllianceMode, bloc: "NDA" | "INDIA", toBsp = 0) {
  // Search from the bloc's worst case towards its best and return the first swing that gives it 202.
  const range = Array.from({ length: 601 }, (_, i) => -30 + i * 0.1);
  const ordered = bloc === "NDA" ? range : [...range].reverse();
  for (const x of ordered) {
    const t = tally(seats.map((s) => seatOutcome(s, { mode, toNda: x, toBsp })));
    if (t[bloc] >= 202) return Math.round(x * 10) / 10;
  }
  return null;
}
