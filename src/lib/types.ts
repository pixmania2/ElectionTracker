export type Candidate = {
  pos: number | null;
  name: string;
  party: string;
  votes: number | null;
  share: number | null;
  sex: string | null;
  age: number | null;
  incumbent: boolean;
  depositLost: boolean;
  /** Assembly terms won, counting this election if they won it. Null for by-elections since 2022, where the source does not say. */
  terms: number | null;
  /** Set when the candidate switched parties: the party they last contested for. */
  lastParty?: string;
};

export type Placing = { name: string; party: string; votes: number | null; share: number | null };

export type Contest = {
  year: number;
  month: number | null;
  byElection: boolean;
  type: string;
  electors: number | null;
  validVotes: number | null;
  turnout: number | null;
  enop: number | null;
  candidates: Candidate[];
  winner: Placing;
  runnerUp: Placing | null;
  margin: number | null;
  marginPct: number | null;
};

export type Seat = {
  no: number;
  slug: string;
  name: string;
  tcpdName: string;
  type: "GEN" | "SC" | "ST";
  district: string;
  parliamentary: string | null;
  subRegion: string;
  elections: Contest[];
  byElections: Contest[];
};

/** The small per-seat record the interactive map needs on the client. */
export type SeatSummary = {
  no: number;
  slug: string;
  name: string;
  type: string;
  district: string;
  results: Record<number, { party: string; winner: string; marginPct: number | null; runnerUp: string | null }>;
};

export type MapData = {
  width: number;
  height: number;
  seats: { no: number; d: string; cx: number; cy: number }[];
};

export type StateYear = {
  year: number;
  totalSeats: number;
  turnout: number;
  parties: { party: string; seats: number; votes: number; share: number }[];
};

/** One assembly seat's share of a Lok Sabha vote: how its voters split in that segment. */
export type LsSegmentYear = {
  pc: string;
  pcNo: number;
  valid: number;
  cands: { name: string; party: string; votes: number; share: number }[];
};
export type LsSegment = { no: number; years: Record<number, LsSegmentYear>; electors: { male: number; female: number; tg: number } };

export type LsStateYear = {
  year: number;
  seats: number;
  parties: { party: string; seats: number; share: number }[];
  pcs: { no: number; name: string; party: string; winner: string; margin: number }[];
};

/** Census 2011 shares for a district, in per cent of its population. */
export type Demographics = {
  population: number;
  hindu: number;
  muslim: number;
  sikh: number;
  buddhist: number;
  christian: number;
  otherReligion: number;
  sc: number;
  st: number;
  urbanHouseholds: number;
  /** Set for districts formed after 2011: the district whose figures they carry. */
  parent?: string;
};

export type LsPc = LsStateYear["pcs"][number] & {
  turnout?: number;
  turnoutMale?: number;
  turnoutFemale?: number;
  votersMale?: number;
  votersFemale?: number;
  electorsMale?: number;
  electorsFemale?: number;
};

export type CasteSurvey = {
  year: number;
  sides: { key: string; label: string; party: string }[];
  groups: ({ group: string } & Record<string, number | string>)[];
};
