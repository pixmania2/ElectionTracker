// Builds the Lok Sabha and census data, keyed to the 403 assembly seats.
//
//   node scripts/build-extra.mjs   (run by `npm run build:data` after build-data.mjs)
//
// Inputs (see data/SOURCES.md):
//   data/raw/tcpd/Uttar_Pradesh_GA.csv.gz        TCPD: Lok Sabha results by assembly segment, 2014 and 2019
//   data/raw/eci/UP_GE2024_AC_segments.csv       ECI statistical report 34, Lok Sabha 2024, UP rows
//   data/raw/census/india-districts-census-2011.csv  Census of India 2011, district totals
//
// Outputs:
//   src/data/up/ls.json            per seat, the Lok Sabha vote in its segment for 2014, 2019, 2024
//   src/data/up/ls-state.json      Lok Sabha seats won per party, rebuilt from the segments
//   src/data/up/demographics.json  per district, religion, SC, ST and urban shares

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { parse } from "csv-parse/sync";

const ROOT = path.resolve(import.meta.dirname, "..");
const RAW = path.join(ROOT, "data", "raw");
const OUT = path.join(ROOT, "src", "data", "up");
const seats = JSON.parse(fs.readFileSync(path.join(OUT, "seats.json"), "utf8"));
const LS_YEARS = [2014, 2019, 2024];

const titleCase = (s) => s.toLowerCase().replace(/(^|[\s.(-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
// ECI's 2024 report and TCPD use the same party codes for UP, except that TCPD wrote "AD" for
// Apna Dal in 2014. Use the code the rest of the site already knows.
const PARTY = { AD: "ADAL" };

// rows: { year, pcNo, pcName, acNo, name, party, votes }
const rows = [];
const ga = parse(zlib.gunzipSync(fs.readFileSync(path.join(RAW, "tcpd", "Uttar_Pradesh_GA.csv.gz"))), {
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
    party: PARTY[r.Party] ?? r.Party,
    votes: +r.Votes,
  });
}
const e24 = parse(fs.readFileSync(path.join(RAW, "eci", "UP_GE2024_AC_segments.csv")), { columns: true, skip_empty_lines: true });
const nota24 = new Map();
for (const r of e24) {
  nota24.set(+r.ac_no, +r.nota_evm);
  rows.push({
    year: 2024,
    pcNo: +r.pc_no,
    pcName: r.pc_name,
    acNo: +r.ac_no,
    name: titleCase(r.candidate),
    party: PARTY[r.party] ?? r.party,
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
  if (n !== 403) throw new Error(`Lok Sabha ${y}: ${n} of 403 segments`);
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
// Census 2011 predates four of today's districts; each takes the figures of the district it was
// carved out of, and is marked so the site can say so.
const CENSUS_NAME = {
  Prayagraj: "Allahabad",
  Barabanki: "Bara Banki",
  Ayodhya: "Faizabad",
  Amroha: "Jyotiba Phule Nagar",
  Kasganj: "Kanshiram Nagar",
  "Lakhimpur Kheri": "Kheri",
  Hathras: "Mahamaya Nagar",
  Maharajganj: "Mahrajganj",
  Bhadohi: "Sant Ravidas Nagar (Bhadohi)",
  Shravasti: "Shrawasti",
};
const PARENT = { Amethi: "Sultanpur", Hapur: "Ghaziabad", Sambhal: "Moradabad", Shamli: "Muzaffarnagar" };
const census = new Map(
  parse(fs.readFileSync(path.join(RAW, "census", "india-districts-census-2011.csv")), { columns: true, skip_empty_lines: true })
    .filter((r) => r["State name"] === "UTTAR PRADESH")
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
    otherReligion: pct(+r.Christians + +r.Jains + +r.Others_Religions + +r.Religion_Not_Stated, p),
    sc: pct(r.SC, p),
    st: pct(r.ST, p),
    urbanHouseholds: pct(r.Urban_Households, r.Households),
    ...(PARENT[d] ? { parent: PARENT[d] } : {}),
  };
}

fs.writeFileSync(path.join(OUT, "ls.json"), JSON.stringify(ls));
fs.writeFileSync(path.join(OUT, "ls-state.json"), JSON.stringify(lsState));
fs.writeFileSync(path.join(OUT, "demographics.json"), JSON.stringify(demographics, null, 1));
console.log(`demographics for ${Object.keys(demographics).length} districts`);
