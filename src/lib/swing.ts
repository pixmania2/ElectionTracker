// Uniform-swing model for 2027 scenarios, built on each seat's 2022 vote shares.
// Pure functions only, so the same code runs on the server (for defaults) and in the browser.
// Each state names three blocs in states.ts: A usually holds power, B is its main rival and C is
// the third force. Everyone else counts as "OTHER".

export type Side = "A" | "B" | "C";
export type Bloc = Side | "OTHER";
export type AllianceMode = "2022" | "today";
export type Scenario = { mode: AllianceMode; toA: number; toC: number };

export type SwingConfig = {
  /** Party codes in each bloc, as it stood in 2022 and as it stands today. */
  blocs: Record<AllianceMode, Record<Side, string[]>>;
  /** Full label ("SP and allies") and the shorter one used mid-sentence ("SP side"). */
  label: Record<Side, string>;
  side: Record<Side, string>;
  /** A party code whose colour stands for the bloc on maps. */
  party: Record<Side, string>;
  /** What changed between the two alliance settings, or null where nothing did. */
  modes: Record<AllianceMode, string> | null;
  presets: { label: string; note: string; sc: Scenario }[];
};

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

/** A published vote-share poll, turned into slider settings. Shares are in percent. */
export type PollPreset = {
  pollster: string;
  date: string;
  time: number;
  a: number;
  b: number;
  c: number | null;
  toA: number;
  toC: number;
  sample: string | null;
  source: string | null;
  /** The pollster's own seat projection, when it published one. */
  own: { a: number; b: number } | null;
};

export type SeatOutcome = { no: number; bloc: Bloc; party: string; margin: number; shares: Record<Bloc, number> };

export function seatOutcome(s: SwingSeat, sc: Scenario, cfg: SwingConfig): SeatOutcome {
  const blocs = cfg.blocs[sc.mode];
  let a = 0;
  let b = 0;
  let c = 0;
  let other = 0;
  let otherParty = "IND";
  for (const [p, v] of Object.entries(s.shares)) {
    if (blocs.A.includes(p)) a += v;
    else if (blocs.B.includes(p)) b += v;
    else if (blocs.C.includes(p)) c += v;
    else if (v > other) {
      other = v;
      otherParty = p;
    }
  }
  // A swing to A comes out of B; a gain for C comes out of A and B equally, where C stood.
  const toC = c > 0 ? sc.toC : 0;
  a += sc.toA - toC / 2;
  b += -sc.toA - toC / 2;
  c += toC;
  const shares: Record<Bloc, number> = { A: Math.max(0, a), B: Math.max(0, b), C: Math.max(0, c), OTHER: other };
  const ranked = (Object.entries(shares) as [Bloc, number][]).sort((x, z) => z[1] - x[1]);
  const [win, second] = ranked;
  const party = win[0] === "OTHER" ? (otherParty.startsWith("IND:") ? "IND" : otherParty) : cfg.party[win[0]];
  return { no: s.no, bloc: win[0], party, margin: win[1] - second[1], shares };
}

export function tally(outcomes: SeatOutcome[]) {
  const t: Record<Bloc, number> = { A: 0, B: 0, C: 0, OTHER: 0 };
  for (const o of outcomes) t[o.bloc]++;
  return t;
}

/** Average of the seat-level shares: a rough statewide figure, since every seat counts equally. */
export function averageShares(outcomes: SeatOutcome[]) {
  const t: Record<Bloc, number> = { A: 0, B: 0, C: 0, OTHER: 0 };
  for (const o of outcomes) for (const k of Object.keys(t) as Bloc[]) t[k] += o.shares[k] / outcomes.length;
  return t;
}

/** The smallest swing (in points, negative = towards B) at which a bloc reaches a majority. */
export function swingForMajority(seats: SwingSeat[], cfg: SwingConfig, majority: number, mode: AllianceMode, bloc: "A" | "B", toC = 0) {
  // Search from the bloc's worst case towards its best and return the first swing that gives it one.
  const range = Array.from({ length: 601 }, (_, i) => -30 + i * 0.1);
  const ordered = bloc === "A" ? range : [...range].reverse();
  for (const x of ordered) {
    const t = tally(seats.map((s) => seatOutcome(s, { mode, toA: x, toC }, cfg)));
    if (t[bloc] >= majority) return Math.round(x * 10) / 10;
  }
  return null;
}
