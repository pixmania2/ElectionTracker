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
  /** Assembly terms won, counting this election if they won it. */
  terms: number;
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
