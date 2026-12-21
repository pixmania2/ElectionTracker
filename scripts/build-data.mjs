// Builds the static data the app reads, from the raw sources in data/raw.
//
//   node scripts/build-data.mjs
//
// Inputs (see data/SOURCES.md for where each one came from):
//   data/raw/tcpd/Uttar_Pradesh_AE.csv.gz   TCPD Lok Dhaba assembly results
//   data/processed/up_ac.geojson             simplified DataMeet AC boundaries
//
// Outputs (committed, imported by the app at build time):
//   src/data/up/map.json     projected SVG paths for the 403 seats
//   src/data/up/seats.json   every seat with full candidate results per election
//   src/data/up/state.json   statewide seat and vote totals per election

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { parse } from "csv-parse/sync";
import { geoArea, geoMercator, geoPath } from "d3-geo";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "src", "data", "up");
const YEARS = [2012, 2017, 2022];
const MAP_W = 1000;
const MAP_H = 760;

fs.mkdirSync(OUT, { recursive: true });

// ---------- Boundaries -> projected SVG paths ----------
const geo = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data", "processed", "up_ac.geojson"), "utf8"),
);
// d3-geo is spherical and expects clockwise outer rings; mapshaper writes the opposite
// (RFC 7946) winding, which d3 reads as "the whole globe minus this seat". Rewind any
// polygon whose spherical area is more than a hemisphere.
for (const f of geo.features) {
  if (geoArea(f) > 2 * Math.PI) {
    const g = f.geometry;
    const polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
    for (const poly of polys) for (const ring of poly) ring.reverse();
  }
}
const projection = geoMercator().fitSize([MAP_W, MAP_H], geo);
const toPath = geoPath(projection);
const round = (s) => s.replace(/(\d+\.\d{1})\d+/g, "$1");

const boundaryByNo = new Map();
const mapSeats = geo.features
  .map((f) => {
    const no = f.properties.AC_NO;
    boundaryByNo.set(no, f.properties);
    const [cx, cy] = toPath.centroid(f);
    return { no, d: round(toPath(f)), cx: +cx.toFixed(1), cy: +cy.toFixed(1) };
  })
  .sort((a, b) => a.no - b.no);

// The 3D map extrudes each seat's outline, so it needs the projected rings, not SVG paths.
// Each seat is a list of polygons; each polygon is [outerRing, ...holes] of [x, y] points.
const project = (ring) =>
  ring.map(([lon, lat]) => projection([lon, lat]).map((v) => +v.toFixed(1)));
const map3d = geo.features
  .map((f) => {
    const g = f.geometry;
    const polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
    return { no: f.properties.AC_NO, polys: polys.map((p) => p.map(project)) };
  })
  .sort((a, b) => a.no - b.no);
fs.writeFileSync(path.join(OUT, "map3d.json"), JSON.stringify(map3d));

fs.writeFileSync(
  path.join(OUT, "map.json"),
  JSON.stringify({ width: MAP_W, height: MAP_H, seats: mapSeats }),
);

// TCPD keeps the district names in use when the 2012 delimitation data was compiled. Map them
// to the current official names so the site matches what readers know today.
const DISTRICT_RENAMES = {
  ALLAHABAD: "Prayagraj",
  FAIZABAD: "Ayodhya",
  BADAUN: "Budaun",
  "BHEEM NAGAR": "Sambhal",
  "CHHATRAPATHI SHAHUJI MAHARAJ GAR": "Amethi",
  "GAUTAM BUDH NAGAR": "Gautam Buddha Nagar",
  "JYOTIBA PHULE NAGAR": "Amroha",
  "KANPUR GRAMEEN": "Kanpur Dehat",
  "RAMABAI NAGAR": "Kanpur Dehat",
  "KANSHIRAM NAGAR": "Kasganj",
  KHERI: "Lakhimpur Kheri",
  "LAKHIMPUR KHERI": "Lakhimpur Kheri",
  "MAHAMAYA NAGAR": "Hathras",
  "PANCHSHEEL NAGAR": "Hapur",
  "PRABUDDHA NAGAR": "Shamli",
  "SANT RAVIDAS NAGAR": "Bhadohi",
  "SIDDHARTH NAGAR": "Siddharthnagar",
};

// ---------- Results ----------
const csv = zlib
  .gunzipSync(fs.readFileSync(path.join(ROOT, "data", "raw", "tcpd", "Uttar_Pradesh_AE.csv.gz")))
  .toString("utf8");
const rows = parse(csv, { columns: true, skip_empty_lines: true });

const num = (v) => (v === "" || v == null ? null : Number(v));
const titleCase = (s) =>
  s
    .toLowerCase()
    .replace(/(^|[\s\-(])([a-z])/g, (_, p, c) => p + c.toUpperCase());

// Group rows into contests: one general-election contest per seat per year, plus by-elections.
const contests = new Map();
for (const r of rows) {
  const year = Number(r.Year);
  if (year < 2012) continue; // the current (2008) delimitation was first used in 2012
  const no = Number(r.Constituency_No);
  const poll = Number(r.Poll_No);
  const key = `${no}|${year}|${poll}`;
  if (!contests.has(key)) {
    contests.set(key, {
      no,
      year,
      month: num(r.month),
      byElection: poll !== 0,
      name: r.Constituency_Name,
      type: r.Constituency_Type,
      district: r.District_Name,
      subRegion: r.Sub_Region,
      electors: num(r.Electors),
      validVotes: num(r.Valid_Votes),
      turnout: num(r.Turnout_Percentage),
      enop: num(r.ENOP),
      candidates: [],
    });
  }
  contests.get(key).candidates.push({
    pos: num(r.Position),
    // 2012 and 2017 names are in capitals in the source; 2022 names are already mixed case.
    name: r.Candidate === r.Candidate.toUpperCase() ? titleCase(r.Candidate) : r.Candidate,
    party: r.Party,
    votes: num(r.Votes),
    share: num(r.Vote_Share_Percentage),
    sex: r.Sex || null,
    age: num(r.Age),
    incumbent: r.Incumbent === "TRUE",
    depositLost: r.Deposit_Lost === "yes",
  });
}

const seats = new Map();
for (const c of contests.values()) {
  c.candidates.sort((a, b) => (a.pos ?? 999) - (b.pos ?? 999));
  const [w, ru] = c.candidates;
  c.winner = { name: w.name, party: w.party, votes: w.votes, share: w.share };
  c.runnerUp = ru ? { name: ru.name, party: ru.party, votes: ru.votes, share: ru.share } : null;
  c.margin = ru ? w.votes - ru.votes : null;
  c.marginPct = ru && c.validVotes ? +(((w.votes - ru.votes) / c.validVotes) * 100).toFixed(2) : null;

  if (!seats.has(c.no)) {
    const b = boundaryByNo.get(c.no);
    seats.set(c.no, {
      no: c.no,
      slug: "",
      name: b ? b.AC_NAME.replace(/\s*\((SC|ST)\)\s*$/i, "") : titleCase(c.name),
      tcpdName: c.name,
      type: "GEN",
      district: "",
      parliamentary: b ? titleCase(b.PC_NAME) : null,
      subRegion: titleCase(c.subRegion || ""),
      elections: [],
      byElections: [],
    });
  }
  const seat = seats.get(c.no);
  const contest = { ...c };
  for (const k of ["no", "name", "district", "subRegion"]) delete contest[k];
  if (c.byElection) seat.byElections.push(contest);
  else {
    seat.elections.push(contest);
    if (c.year === 2022) {
      // Reservation status and district as of the latest election.
      seat.type = c.type;
      seat.district = DISTRICT_RENAMES[c.district] ?? titleCase(c.district);
    }
  }
}

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const seatList = [...seats.values()].sort((a, b) => a.no - b.no);
for (const s of seatList) {
  s.slug = `${s.no}-${slugify(s.name)}`;
  s.elections.sort((a, b) => a.year - b.year);
  s.byElections.sort((a, b) => a.year - b.year || (a.month ?? 0) - (b.month ?? 0));
}

const districts = new Set(seatList.map((s) => s.district));
if (districts.size !== 75) throw new Error(`Expected 75 districts, got ${districts.size}`);
if (seatList.length !== 403) throw new Error(`Expected 403 seats, got ${seatList.length}`);
for (const s of seatList) {
  const years = s.elections.map((e) => e.year).join(",");
  if (years !== YEARS.join(",")) throw new Error(`Seat ${s.no} has elections ${years}`);
}

fs.writeFileSync(path.join(OUT, "seats.json"), JSON.stringify(seatList));

// ---------- Statewide summary ----------
const state = YEARS.map((year) => {
  const seatsWon = {};
  const votes = {};
  let valid = 0;
  let electors = 0;
  let polled = 0;
  for (const s of seatList) {
    const e = s.elections.find((x) => x.year === year);
    seatsWon[e.winner.party] = (seatsWon[e.winner.party] ?? 0) + 1;
    valid += e.validVotes;
    electors += e.electors;
    polled += (e.turnout / 100) * e.electors;
    for (const c of e.candidates) votes[c.party] = (votes[c.party] ?? 0) + c.votes;
  }
  const parties = Object.keys(votes)
    .map((p) => ({
      party: p,
      seats: seatsWon[p] ?? 0,
      votes: votes[p],
      share: +((votes[p] / valid) * 100).toFixed(2),
    }))
    .filter((p) => p.seats > 0 || p.share >= 1 || p.party === "INC")
    .sort((a, b) => b.seats - a.seats || b.votes - a.votes);
  return { year, totalSeats: seatList.length, turnout: +((polled / electors) * 100).toFixed(2), parties };
});

fs.writeFileSync(path.join(OUT, "state.json"), JSON.stringify(state, null, 1));

console.log(
  `Wrote ${mapSeats.length} map paths, ${seatList.length} seats, ` +
    `${seatList.reduce((n, s) => n + s.byElections.length, 0)} by-elections.`,
);
for (const s of state) {
  console.log(s.year, s.turnout + "%", s.parties.slice(0, 5).map((p) => `${p.party} ${p.seats} (${p.share}%)`).join(", "));
}
