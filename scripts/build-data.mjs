// Builds the static data the app reads, from the raw sources in data/raw.
//
//   node scripts/build-data.mjs            every state
//   node scripts/build-data.mjs punjab     just one (codes are in scripts/states.mjs)
//
// Inputs (see data/SOURCES.md for where each one came from):
//   data/raw/tcpd/<State>_AE.csv.gz   TCPD Lok Dhaba assembly results
//   data/processed/<code>_ac.geojson    simplified DataMeet AC boundaries
//   data/raw/eci/<State>_GE2024_AC_segments.csv   seat names, where DataMeet cuts them short
//   data/raw/eci/<State>_AE2022_{results,voters}.csv   ECI's final 2022 votes, electors and turnout
//   data/raw/eci/bye_elections_2022_2025.csv      ECI index cards for by-elections since 2022
//
// Outputs (committed, imported by the app at build time):
//   src/data/<code>/map.json     projected SVG paths for the seats
//   src/data/<code>/seats.json   every seat with full candidate results per election
//   src/data/<code>/state.json   statewide seat and vote totals per election

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { parse } from "csv-parse/sync";
import { pick } from "./states.mjs";
import { geoArea, geoBounds, geoContains, geoMercator, geoPath } from "d3-geo";

const ROOT = path.resolve(import.meta.dirname, "..");
const YEARS = [2012, 2017, 2022];
const MAP_W = 1000;
const MAP_H = 760;

const readCsv = (...p) => parse(fs.readFileSync(path.join(ROOT, "data", "raw", ...p)), { columns: true, skip_empty_lines: true });
const BYE_ROWS = readCsv("eci", "bye_elections_2022_2025.csv");

// ECI's by-election cards give full party names; use the site's (TCPD) codes for the parties it knows.
const PARTY_CODE = {
  "Bharatiya Janata Party": "BJP",
  "Samajwadi Party": "SP",
  "Bahujan Samaj Party": "BSP",
  "Indian National Congress": "INC",
  "Rashtriya Lok Dal": "RLD",
  "Aam Aadmi Party": "AAAP",
  "Shiromani Akali Dal": "SAD",
  "Shiromani Akali Dal (Amritsar)(Simranjit Singh Mann)": "SAD(M)",
  "Apna Dal (Soneylal)": "ADS",
  "Aazad Samaj Party (Kanshi Ram)": "ASPKR",
  "All India Majlis-E-Ittehadul Muslimeen": "AIMIM",
  "Peace Party": "PECP",
  "Suheldev Bharatiya Samaj Party": "SBSP",
  "Nationalist Congress Party": "NCP",
  "Uttarakhand Kranti Dal": "UKKD",
  "Communist Party of India": "CPI",
  Independent: "IND",
};

const pct = (n, of) => +((n / of) * 100).toFixed(2);
const nameKey = (s) => s.toLowerCase().replace(/[^a-z]/g, "");

/**
 * Puts ECI's final figures on a 2022 contest built from TCPD. TCPD was compiled from an earlier
 * release: its electors differ in every seat and its votes in a handful. TCPD still supplies what
 * ECI does not: party codes, incumbency, terms served and past parties.
 */
function applyEci(contest, results, voters, where) {
  const total = +voters.valid + +voters.nota; // TCPD counts NOTA among valid votes, so the site does too
  const left = results.filter((r) => r.party !== "NOTA").map((r) => ({ ...r, votes: +r.votes }));
  const cands = contest.candidates.filter((c) => c.party !== "NOTA");
  if (left.length !== cands.length) throw new Error(`${where}: ${left.length} candidates in ECI, ${cands.length} in TCPD`);
  const take = (test) => {
    const i = left.findIndex(test);
    return i < 0 ? null : left.splice(i, 1)[0];
  };
  let changed = 0;
  const found = new Map();
  for (const c of cands) found.set(c, take((r) => r.votes === c.votes && nameKey(r.candidate) === nameKey(c.name)));
  for (const c of cands) if (!found.get(c)) found.set(c, take((r) => nameKey(r.candidate) === nameKey(c.name)));
  for (const c of cands) if (!found.get(c)) found.set(c, take((r) => r.votes === c.votes));
  // One candidate whose name and votes both differ can only be the one row left over.
  const missing = cands.filter((c) => !found.get(c));
  if (missing.length === 1 && left.length === 1) found.set(missing[0], left.pop());
  for (const c of cands) {
    const r = found.get(c);
    if (!r) throw new Error(`${where}: no ECI row for ${c.name} (${c.votes})`);
    if (c.votes !== r.votes) changed++;
    c.votes = r.votes;
  }
  const nota = contest.candidates.find((c) => c.party === "NOTA");
  if (nota) nota.votes = +voters.nota;
  contest.candidates.sort((a, b) => b.votes - a.votes);
  contest.candidates.forEach((c, i) => {
    c.pos = i + 1;
    c.share = pct(c.votes, total);
  });
  contest.electors = +voters.electors;
  contest.validVotes = total;
  contest.turnout = pct(+voters.voted, +voters.electors);
  return changed;
}

for (const STATE of pick()) build(STATE);

function build(STATE) {
  const OUT = path.join(ROOT, "src", "data", STATE.code);
  fs.mkdirSync(OUT, { recursive: true });

  // ---------- Boundaries -> projected SVG paths ----------
  const geo = JSON.parse(
    fs.readFileSync(path.join(ROOT, "data", "processed", `${STATE.code}_ac.geojson`), "utf8"),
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
  // Rivers (Natural Earth, public domain).
  // Lines are clipped to the state itself; runs outside it are dropped.
  const RIVERS = STATE.rivers;
  const seatBounds = geo.features.map((f) => [f, geoBounds(f)]);
  const inState = (pt) =>
    seatBounds.some(
      ([f, [[x0, y0], [x1, y1]]]) => pt[0] >= x0 && pt[0] <= x1 && pt[1] >= y0 && pt[1] <= y1 && geoContains(f, pt),
    );
  const riversGeo = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "raw", "rivers", "ne_10m_rivers.geojson"), "utf8"));
  const rivers = [];
  for (const f of riversGeo.features) {
    const name = RIVERS[(f.properties.name ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")];
    if (!name || !f.geometry) continue;
    const lines = f.geometry.type === "MultiLineString" ? f.geometry.coordinates : [f.geometry.coordinates];
    for (const line of lines) {
      let run = [];
      const flush = () => {
        if (run.length > 3) rivers.push({ name, line: run });
        run = [];
      };
      for (const [lon, lat] of line) {
        if (inState([lon, lat])) run.push(projection([lon, lat]).map((v) => +v.toFixed(1)));
        else flush();
      }
      flush();
    }
  }

  // Major cities, for orientation labels on the map.
  const CITIES = STATE.cities.map(([name, hi, lon, lat, rank]) => {
    const [x, y] = projection([lon, lat]);
    return { name, hi, rank, x: +x.toFixed(1), y: +y.toFixed(1) };
  });

  fs.writeFileSync(
    path.join(OUT, "map3d.json"),
    JSON.stringify({
      seats: map3d,
      rivers,
      cities: CITIES,
      // The Mercator projection's parameters, so the browser can place a GPS position on the map.
      proj: { scale: projection.scale(), translate: projection.translate() },
    }),
  );

  fs.writeFileSync(
    path.join(OUT, "map.json"),
    JSON.stringify({ width: MAP_W, height: MAP_H, seats: mapSeats }),
  );


  // ---------- Results ----------
  const csv = zlib
    .gunzipSync(fs.readFileSync(path.join(ROOT, "data", "raw", "tcpd", `${STATE.tcpd}_AE.csv.gz`)))
    .toString("utf8");
  const rows = parse(csv, { columns: true, skip_empty_lines: true });

  const eciSeats = new Map();
  if (STATE.names === "eci") {
    const file = path.join(ROOT, "data", "raw", "eci", `${STATE.eci}_GE2024_AC_segments.csv`);
    for (const r of parse(fs.readFileSync(file), { columns: true })) eciSeats.set(+r.ac_no, r);
  }
  const partyCode = (p) => STATE.party?.[p] ?? p;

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
      party: partyCode(r.Party),
      votes: num(r.Votes),
      share: num(r.Vote_Share_Percentage),
      sex: r.Sex || null,
      age: num(r.Age),
      incumbent: r.Incumbent === "TRUE",
      depositLost: r.Deposit_Lost === "yes",
      // Career fields from TCPD, which links each person across elections: assembly terms won
      // (counting this one if they won it) and, for party switchers, the party they last stood for.
      terms: num(r.No_Terms) ?? 0,
      ...(r.Turncoat === "TRUE" ? { lastParty: partyCode(r.Last_Party) } : {}),
    });
  }

  // ---------- ECI's final 2022 figures ----------
  const bySeat = (list) => Map.groupBy(list, (r) => +r.ac_no);
  const res22 = bySeat(readCsv("eci", `${STATE.eci}_AE2022_results.csv`));
  const vot22 = bySeat(readCsv("eci", `${STATE.eci}_AE2022_voters.csv`));
  let changed = 0;
  for (const c of contests.values()) {
    if (c.year !== 2022 || c.byElection) continue;
    changed += applyEci(c, res22.get(c.no), vot22.get(c.no)[0], `${STATE.code} ${c.no}`);
  }

  // ---------- By-elections since 2022, which TCPD's archive does not have ----------
  for (const [key, rows] of Map.groupBy(BYE_ROWS.filter((r) => r.state === STATE.eci), (r) => `${r.ac_no}|${r.date}`)) {
    const r0 = rows[0];
    const total = +r0.valid + +r0.nota;
    const cands = rows.map((r) => ({
      name: r.candidate === r.candidate.toUpperCase() ? titleCase(r.candidate) : r.candidate,
      party: PARTY_CODE[r.party] ?? r.party,
      votes: +r.votes,
      sex: r.sex,
      age: +r.age,
      // A deposit is lost below a sixth of the valid votes, which by law leave out NOTA.
      depositLost: +r.votes * 6 <= +r0.valid,
    }));
    cands.push({ name: "None Of The Above", party: "NOTA", votes: +r0.nota, sex: null, age: null, depositLost: false });
    cands.sort((a, b) => b.votes - a.votes);
    contests.set(`bye|${key}`, {
      no: +r0.ac_no,
      year: +r0.date.slice(0, 4),
      month: +r0.date.slice(5, 7),
      byElection: true,
      name: r0.ac_name,
      type: r0.type,
      electors: +r0.electors,
      validVotes: total,
      turnout: pct(+r0.voted, +r0.electors),
      enop: null,
      // The cards do not say who was the sitting MLA or how many terms anyone has served.
      candidates: cands.map((c, i) => ({ pos: i + 1, ...c, share: pct(c.votes, total), incumbent: false, terms: null })),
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
      if (!b) throw new Error(`${STATE.code}: no boundary for seat ${c.no}`);
      const eci = eciSeats.get(c.no);
      const name = STATE.seatNames?.[c.no] ?? eci?.ac_name ?? b.AC_NAME;
      seats.set(c.no, {
        no: c.no,
        slug: "",
        name: name.replace(/\s*\((SC|ST)\)\s*$/i, ""),
        tcpdName: c.name,
        type: "GEN",
        district: "",
        parliamentary: eci ? eci.pc_name : titleCase(b.PC_NAME),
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
        seat.district = STATE.districtOf?.[c.no] ?? STATE.districtNames[c.district] ?? titleCase(c.district);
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
  if (districts.size !== STATE.districts) throw new Error(`Expected ${STATE.districts} districts, got ${districts.size}`);
  if (seatList.length !== STATE.seats || mapSeats.length !== STATE.seats) throw new Error(`Expected ${STATE.seats} seats, got ${seatList.length}`);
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
      .filter((p) => p.seats > 0 || p.share >= 1 || STATE.alwaysList.includes(p.party))
      .sort((a, b) => b.seats - a.seats || b.votes - a.votes);
    return { year, totalSeats: seatList.length, turnout: +((polled / electors) * 100).toFixed(2), parties };
  });

  fs.writeFileSync(path.join(OUT, "state.json"), JSON.stringify(state, null, 1));

  console.log(
    `\n${STATE.code}: wrote ${mapSeats.length} map paths, ${seatList.length} seats, ` +
      `${seatList.reduce((n, s) => n + s.byElections.length, 0)} by-elections. ECI changed ${changed} vote counts for 2022.`,
  );
  for (const s of state) {
    console.log(s.year, s.turnout + "%", s.parties.slice(0, 5).map((p) => `${p.party} ${p.seats} (${p.share}%)`).join(", "));
  }
}
