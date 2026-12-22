// Builds the Lok Sabha and census data, keyed to the assembly seats.
//
//   node scripts/build-extra.mjs [state code]   (run by `npm run build:data` after build-data.mjs)
//
// Inputs (see data/SOURCES.md):
//   data/raw/tcpd/<State>_GA.csv.gz        TCPD: Lok Sabha results by assembly segment, 2014 and 2019
//   data/raw/eci/<State>_GE2024_AC_segments.csv       ECI statistical report 34, Lok Sabha 2024, one state
//   data/raw/eci/<State>_GE2024_AC_electors.csv       ECI report 15: electors by sex in each assembly seat
//   data/raw/eci/<State>_GE2024_PC_turnout.csv        ECI report 13: turnout by sex in each Lok Sabha seat
//   data/raw/census/india-districts-census-2011.csv  Census of India 2011, district totals
//
// Outputs:
//   src/data/<code>/ls.json            per seat, the Lok Sabha vote in its segment for 2014, 2019, 2024
//   src/data/<code>/ls-state.json      Lok Sabha seats won per party, rebuilt from the segments
//   src/data/<code>/demographics.json  per district, religion, SC, ST and urban shares

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { parse } from "csv-parse/sync";
import { pick } from "./states.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const RAW = path.join(ROOT, "data", "raw");
const LS_YEARS = [2014, 2019, 2024];

const titleCase = (s) => s.toLowerCase().replace(/(^|[\s.(-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());

for (const STATE of pick()) build(STATE);

function build(STATE) {
  const OUT = path.join(ROOT, "src", "data", STATE.code);
  const seats = JSON.parse(fs.readFileSync(path.join(OUT, "seats.json"), "utf8"));
  console.log(`\n${STATE.code}`);
  const partyCode = (p) => STATE.lsParty?.[p] ?? STATE.party?.[p] ?? p;

  // rows: { year, pcNo, pcName, acNo, name, party, votes }
  const rows = [];
  const ga = parse(zlib.gunzipSync(fs.readFileSync(path.join(RAW, "tcpd", `${STATE.tcpd}_GA.csv.gz`))), {
    columns: true,
    skip_empty_lines: true,
  });
  for (const r of ga) {
    if (r.Year !== "2014" && r.Year !== "2019") continue;
    if (r.Poll_No !== "0") continue;
    rows.push({
      year: +r.Year,
      pcNo: +r.PC_No,
      pcName: titleCase(r.PC_Name),
      acNo: +r.Constituency_No,
      name: titleCase(r.Candidate),
      party: partyCode(r.Party),
      votes: +r.Votes,
    });
  }
  const e24 = parse(fs.readFileSync(path.join(RAW, "eci", `${STATE.eci}_GE2024_AC_segments.csv`)), { columns: true, skip_empty_lines: true });
  const nota24 = new Map();
  for (const r of e24) {
    nota24.set(+r.ac_no, +r.nota_evm);
    rows.push({
      year: 2024,
      pcNo: +r.pc_no,
      pcName: r.pc_name,
      acNo: +r.ac_no,
      name: titleCase(r.candidate),
      party: partyCode(r.party),
      votes: +r.votes_evm,
    });
  }
  // ECI lists NOTA once per segment, not as a candidate row; add it so shares match ECI's.
  for (const [acNo, votes] of nota24) {
    const any = rows.find((r) => r.year === 2024 && r.acNo === acNo);
    rows.push({ ...any, name: "None of the Above", party: "NOTA", votes });
  }

  const ls = seats.map((s) => {
    const out = { no: s.no, years: {} };
    for (const y of LS_YEARS) {
      const here = rows.filter((r) => r.year === y && r.acNo === s.no && r.party !== "NOTA");
      if (!here.length) continue;
      const valid = rows.filter((r) => r.year === y && r.acNo === s.no).reduce((a, r) => a + r.votes, 0);
      here.sort((a, b) => b.votes - a.votes);
      out.years[y] = {
        pc: here[0].pcName,
        pcNo: here[0].pcNo,
        valid,
        // The top five in the segment are enough for every chart on the site.
        cands: here.slice(0, 5).map((r) => ({ name: r.name, party: r.party, votes: r.votes, share: +((r.votes / valid) * 100).toFixed(2) })),
      };
    }
    return out;
  });
  for (const y of LS_YEARS) {
    const n = ls.filter((s) => s.years[y]).length;
    if (n !== seats.length) throw new Error(`Lok Sabha ${y}: ${n} of ${seats.length} segments`);
  }

  // Lok Sabha seats won, rebuilt by adding up each constituency's segments. ECI's report gives EVM
  // votes only; postal ballots are left out, which could only matter in the closest contests.
  const lsState = LS_YEARS.map((y) => {
    const pcs = new Map();
    for (const r of rows.filter((r) => r.year === y && r.party !== "NOTA")) {
      const pc = pcs.get(r.pcNo) ?? { no: r.pcNo, name: r.pcName, by: new Map() };
      const key = `${r.party}|${r.name}`;
      pc.by.set(key, (pc.by.get(key) ?? 0) + r.votes);
      pcs.set(r.pcNo, pc);
    }
    const won = {};
    const votes = {};
    let total = 0;
    const winners = [];
    for (const pc of pcs.values()) {
      const ranked = [...pc.by.entries()].sort((a, b) => b[1] - a[1]);
      const [party, name] = ranked[0][0].split("|");
      won[party] = (won[party] ?? 0) + 1;
      winners.push({ no: pc.no, name: pc.name, party, winner: name, margin: ranked[0][1] - (ranked[1]?.[1] ?? 0) });
      for (const [k, v] of ranked) {
        const p = k.split("|")[0];
        votes[p] = (votes[p] ?? 0) + v;
        total += v;
      }
    }
    const parties = Object.keys(votes)
      .map((p) => ({ party: p, seats: won[p] ?? 0, share: +((votes[p] / total) * 100).toFixed(2) }))
      .filter((p) => p.seats > 0 || p.share >= 0.5)
      .sort((a, b) => b.seats - a.seats || b.share - a.share);
    console.log(`LS ${y}`, parties.slice(0, 6).map((p) => `${p.party} ${p.seats} (${p.share}%)`).join(", "));
    return { year: y, seats: pcs.size, parties, pcs: winners.sort((a, b) => a.no - b.no) };
  });

  // ---------- Census 2011, by district ----------
  // Districts formed after the census take the figures of the district they were carved out of, and
  // are marked so the site can say so.
  const CENSUS_NAME = STATE.censusName;
  const PARENT = STATE.censusParent;
  const census = new Map(
    parse(fs.readFileSync(path.join(RAW, "census", "india-districts-census-2011.csv")), { columns: true, skip_empty_lines: true })
      .filter((r) => r["State name"] === STATE.census)
      .map((r) => [r["District name"], r]),
  );
  const pct = (a, b) => +((100 * +a) / +b).toFixed(2);
  const demographics = {};
  for (const d of [...new Set(seats.map((s) => s.district))].sort()) {
    const from = PARENT[d] ?? d;
    const r = census.get(CENSUS_NAME[from] ?? from);
    if (!r) throw new Error(`No census row for ${d}`);
    const p = r.Population;
    demographics[d] = {
      population: +p,
      hindu: pct(r.Hindus, p),
      muslim: pct(r.Muslims, p),
      sikh: pct(r.Sikhs, p),
      buddhist: pct(r.Buddhists, p),
      christian: pct(r.Christians, p),
      otherReligion: pct(+r.Jains + +r.Others_Religions + +r.Religion_Not_Stated, p),
      sc: pct(r.SC, p),
      st: pct(r.ST, p),
      urbanHouseholds: pct(r.Urban_Households, r.Households),
      ...(PARENT[d] ? { parent: PARENT[d] } : {}),
    };
  }

  // ---------- 2024 electors and turnout by sex ----------
  // Report 15 lists seats by name within each Lok Sabha seat; match them to report 34's numbers.
  const acNoByName = new Map(e24.map((r) => [`${r.pc_name}|${r.ac_name}`, +r.ac_no]));
  const electors = parse(fs.readFileSync(path.join(RAW, "eci", `${STATE.eci}_GE2024_AC_electors.csv`)), { columns: true });
  for (const r of electors) {
    if (r.ac_name.startsWith("SPS ")) continue; // special polling stations, not a seat
    const no = acNoByName.get(`${r.pc_name}|${r.ac_name}`);
    if (!no) throw new Error(`No seat number for ${r.ac_name} (${r.pc_name})`);
    ls[no - 1].electors = { male: +r.male, female: +r.female, tg: +r.tg };
  }
  if (ls.some((s) => !s.electors)) throw new Error("Electors missing for some seats");
  const turnout = parse(fs.readFileSync(path.join(RAW, "eci", `${STATE.eci}_GE2024_PC_turnout.csv`)), { columns: true });
  const ls24 = lsState.find((y) => y.year === 2024);
  for (const r of turnout) {
    const pc = ls24.pcs.find((p) => p.no === +r.pc_no);
    Object.assign(pc, {
      turnout: +r.turnout,
      turnoutMale: +r.turnout_male,
      turnoutFemale: +r.turnout_female,
      votersMale: +r.voters_male,
      votersFemale: +r.voters_female,
      electorsMale: +r.electors_male,
      electorsFemale: +r.electors_female,
    });
  }
  if (ls24.pcs.some((p) => p.turnout == null)) throw new Error("Turnout missing for some Lok Sabha seats");

  fs.writeFileSync(path.join(OUT, "ls.json"), JSON.stringify(ls));
  fs.writeFileSync(path.join(OUT, "ls-state.json"), JSON.stringify(lsState));
  fs.writeFileSync(path.join(OUT, "demographics.json"), JSON.stringify(demographics, null, 1));
  console.log(`demographics for ${Object.keys(demographics).length} districts`);
}
