import SegmentMap, { type MapLayer } from "@/components/SegmentMap";
import { Rise } from "@/components/motion";
import { getContent } from "@/lib/content";
import { getLsPcs2024, getLsSegments, getMap, getSeats, getSurveys } from "@/lib/data";
import { party, partyColor } from "@/lib/parties";
import { STATES, type StateCode } from "@/lib/states";
import type { CasteSurvey } from "@/lib/types";

/**
 * How groups of voters lean: survey estimates by caste (statewide only, since votes are secret),
 * and the official figures that do exist by place, for women and for age.
 */
export default function VoterGroups({ st: code }: { st: StateCode }) {
  const info = STATES[code];
  const { sexRatio, ageParties } = getContent(code);
  const seats = getSeats(code);
  const ls = getLsSegments(code);
  const pcs = getLsPcs2024(code);
  const surveys = getSurveys(code);

  // ---- Women: turnout by Lok Sabha seat, the roll by assembly seat, candidates and MLAs ----
  const sum = (k: "votersMale" | "votersFemale" | "electorsMale" | "electorsFemale") => pcs.reduce((a, p) => a + (p[k] ?? 0), 0);
  const tMen = (100 * sum("votersMale")) / sum("electorsMale");
  const tWomen = (100 * sum("votersFemale")) / sum("electorsFemale");
  const womenAhead = pcs.filter((p) => (p.turnoutFemale ?? 0) > (p.turnoutMale ?? 0)).length;
  const pcByNo = new Map(pcs.map((p) => [p.no, p]));
  const ratio = (no: number) => {
    const e = ls[no - 1].electors;
    return (1000 * e.female) / e.male;
  };
  const stateRatio = (1000 * ls.reduce((a, s) => a + s.electors.female, 0)) / ls.reduce((a, s) => a + s.electors.male, 0);

  const districts = new Map<string, { female: number; male: number; cands: number; womenCands: number; womenWon: number; seats: number }>();
  for (const s of seats) {
    const d = districts.get(s.district) ?? { female: 0, male: 0, cands: 0, womenCands: 0, womenWon: 0, seats: 0 };
    d.female += ls[s.no - 1].electors.female;
    d.male += ls[s.no - 1].electors.male;
    d.seats++;
    const cs = s.elections[2].candidates.filter((c) => c.party !== "NOTA");
    d.cands += cs.length;
    d.womenCands += cs.filter((c) => c.sex === "F").length;
    if (s.elections[2].winner && cs.find((c) => c.pos === 1)?.sex === "F") d.womenWon++;
    districts.set(s.district, d);
  }
  const dRows = [...districts.entries()].map(([name, d]) => ({ name, ratio: (1000 * d.female) / d.male, ...d }));
  const listed = Math.min(5, Math.floor(dRows.length / 2));
  const fewest = [...dRows].sort((a, b) => a.ratio - b.ratio).slice(0, listed);
  const most = [...dRows].sort((a, b) => b.ratio - a.ratio).slice(0, listed);
  const womenMlas = seats.filter((s) => s.elections[2].candidates.find((c) => c.pos === 1)?.sex === "F");
  const womenCands = seats.reduce((a, s) => a + s.elections[2].candidates.filter((c) => c.sex === "F" && c.party !== "NOTA").length, 0);
  const allCands = seats.reduce((a, s) => a + s.elections[2].candidates.filter((c) => c.party !== "NOTA").length, 0);

  const gapColor = (g: number) => (g >= 0 ? mix("#e2457a", Math.min(1, g / 8)) : mix("#5fd4e6", Math.min(1, -g / 8)));
  // The scale for women on the roll runs from the state's low end to its high end, in steps of 20.
  const byRatio = seats.map((s) => ratio(s.no)).sort((a, b) => a - b);
  const low = Math.floor(byRatio[Math.floor(seats.length * 0.03)] / 20) * 20;
  const span = Math.max(80, Math.ceil(byRatio[Math.floor(seats.length * 0.97)] / 20) * 20 - low);
  const ratioColor = (r: number) => mix("#e2457a", Math.min(1, Math.max(0, (r - low) / span)));
  const layers: MapLayer[] = [
    {
      key: "gap",
      label: "Women's turnout vs men's, 2024",
      fills: Object.fromEntries(
        seats.map((s) => {
          const pc = pcByNo.get(ls[s.no - 1].years[2024].pcNo)!;
          const g = (pc.turnoutFemale ?? 0) - (pc.turnoutMale ?? 0);
          return [
            s.no,
            {
              color: gapColor(g),
              tip: `${pc.name} Lok Sabha seat: women ${pc.turnoutFemale?.toFixed(1)}%, men ${pc.turnoutMale?.toFixed(1)}%`,
            },
          ];
        }),
      ),
      legend: [
        { color: gapColor(-8), label: "Men 8+ pts ahead" },
        { color: gapColor(-2), label: "Men ahead" },
        { color: gapColor(2), label: "Women ahead" },
        { color: gapColor(8), label: "Women 8+ pts ahead" },
      ],
      note: "Turnout by sex is published for each Lok Sabha seat, so every assembly seat takes the figure of the Lok Sabha seat it is in.",
    },
    {
      key: "roll",
      label: "Women on the roll",
      fills: Object.fromEntries(
        seats.map((s) => [s.no, { color: ratioColor(ratio(s.no)), tip: `${Math.round(ratio(s.no))} women on the roll for every 1,000 men (2024)` }]),
      ),
      legend: [1, 2, 3, 4].map((i) => low + (span * i) / 4).map((v) => ({ color: ratioColor(v), label: `${Math.round(v)}` })),
      note: `Women electors per 1,000 men, 2024.${stateRatio < sexRatio ? " Fewer women on the roll than in the population usually means women are missing from it." : ""}`,
    },
  ];

  // ---- Age: candidates and winners, 2022 ----
  const all22 = seats.flatMap((s) => s.elections[2].candidates.filter((c) => c.party !== "NOTA" && c.age));
  const won22 = all22.filter((c) => c.pos === 1);
  const bands = [
    [25, 34],
    [35, 44],
    [45, 54],
    [55, 64],
    [65, 99],
  ] as const;
  const band = (list: typeof all22) => bands.map(([a, b]) => (100 * list.filter((c) => c.age! >= a && c.age! <= b).length) / list.length);
  const candBands = band(all22);
  const wonBands = band(won22);
  const median = (xs: number[]) => {
    const s = [...xs].sort((a, b) => a - b);
    return s[s.length >> 1];
  };
  const byParty = ageParties.map((p) => ({
    p,
    cand: median(all22.filter((c) => c.party === p).map((c) => c.age!)),
    won: won22.filter((c) => c.party === p).length ? median(won22.filter((c) => c.party === p).map((c) => c.age!)) : null,
  }));

  const barScale = Math.min(2.4, 96 / Math.max(...candBands, ...wonBands));
  const ages = { won: median(won22.map((c) => c.age!)), all: median(all22.map((c) => c.age!)) };

  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6">
      <header>
        <p className="gilded w-fit font-poster text-5xl">कौन किसे</p>
        <h2 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">How groups vote</h2>
        <p className="mt-4 max-w-2xl text-lg text-fog-300">
          The ballot is secret, so no one counts how a caste, women or the young voted, district by district. What exists:
          {surveys && " survey estimates for the whole state, and"} official counts of who turns out, who is on the roll and who stands.
        </p>
      </header>

      {surveys && (
      <Rise>
        <section className="rounded-3xl border border-ink-700/70 bg-ink-900/85 p-5 backdrop-blur-xl sm:p-8" data-place="ghats">
          <h3 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Caste: how the coalitions moved, 2019 to 2024</h3>
          <p className="mb-6 mt-2 max-w-3xl text-fog-300">
            The SP rebuilt its 2024 coalition beyond Yadavs and Muslims: among Dalits outside the Jatav community, the NDA went
            from 48% to 29%. The BJP kept the upper castes and most non-Yadav OBCs, though fewer of them.
          </p>
          <CasteChart surveys={surveys.caste} />
          <p className="mt-4 text-xs leading-relaxed text-fog-500">
            {surveys.note} Statewide only: the samples are too small for districts. Rows may not add to 100 because of rounding.{" "}
            {surveys.sources.map((s, i) => (
              <span key={s.url}>
                {i > 0 && " · "}
                <a href={s.url} className="text-fog-300 underline decoration-ink-600 underline-offset-2" target="_blank" rel="noreferrer">
                  {s.label}
                </a>
              </span>
            ))}
          </p>
        </section>
      </Rise>
      )}

      <section>
        <h3 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Women</h3>
        <div className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-ink-700/70 bg-ink-700/70 sm:grid-cols-4">
          <Stat v={`${tWomen.toFixed(1)}%`} k="of women on the roll voted in 2024" />
          <Stat v={`${tMen.toFixed(1)}%`} k="of men" />
          <Stat v={`${womenAhead} of ${pcs.length}`} k="Lok Sabha seats where women turned out more than men" />
          <Stat v={`${Math.round(stateRatio)}`} k="women on the roll per 1,000 men" />
        </div>
        <p className="mb-6 mt-5 max-w-3xl text-fog-300">
          {tWomen >= tMen
            ? `Women now vote at least as often as men in ${info.short}`
            : `In 2024 men in ${info.short} still voted a little more often than women`}
          {stateRatio < 1000
            ? `${tWomen >= tMen ? ", but" : ", and"} fewer of them are on the roll: ${Math.round(stateRatio)}`
            : `, and more women than men are on the roll: ${Math.round(stateRatio)}`}{" "}
          for every 1,000 men, against {sexRatio} in the 2011 census population. In 2022 only {womenCands} of {allCands} candidates (
          {((100 * womenCands) / allCands).toFixed(0)}%) and {womenMlas.length} of {info.seats} MLAs were women.
        </p>
        <div className="rounded-3xl border border-ink-700/70 bg-ink-900/85 p-5 backdrop-blur-xl sm:p-6">
          <SegmentMap st={code} map={getMap(code)} seats={seats.map((s) => ({ no: s.no, slug: s.slug, name: s.name, district: s.district }))} layers={layers} />
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <DistrictList title="Fewest women on the roll" rows={fewest} />
          <DistrictList title="Most women on the roll" rows={most} />
        </div>
      </section>

      <section>
        <h3 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Age</h3>
        <p className="mb-6 mt-2 max-w-3xl text-fog-300">
          Turnout by age is not published, so the official picture is of who stands and who wins.{" "}
          {ages.won > ages.all ? "Winners skew older than candidates: half" : "Half"} of 2022&apos;s MLAs were {ages.won} or older,
          against {ages.all} for all candidates.
        </p>
        <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
          <div className="rounded-2xl border border-ink-700/70 bg-ink-900/70 p-5">
            <div className="flex items-center gap-4 text-sm">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-fog-500" />
                All candidates
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-voter" />
                Winners
              </span>
            </div>
            <div className="mt-4 grid h-44 grid-cols-5 items-end gap-3">
              {bands.map(([a, b], i) => (
                <div key={a} className="flex h-full flex-col justify-end">
                  <div className="flex flex-1 items-end justify-center gap-1">
                    <div className="w-1/2 rounded-t bg-fog-500/70" style={{ height: `${candBands[i] * barScale}%` }} title={`${candBands[i].toFixed(0)}%`} />
                    <div className="w-1/2 rounded-t bg-voter" style={{ height: `${wonBands[i] * barScale}%` }} title={`${wonBands[i].toFixed(0)}%`} />
                  </div>
                  <div className="mt-2 text-center font-mono text-[11px] text-fog-500">{b > 90 ? `${a}+` : `${a}–${b}`}</div>
                  <div className="text-center font-mono text-[11px] text-fog-300">{wonBands[i].toFixed(0)}%</div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-ink-700/70 bg-ink-900/70 p-5">
            <h4 className="font-display text-lg font-bold">Median age, 2022</h4>
            <ul className="mt-3 divide-y divide-ink-800 text-sm">
              {byParty.map((r) => (
                <li key={r.p} className="flex items-center justify-between py-2">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: partyColor(r.p) }} />
                    {party(r.p).short}
                  </span>
                  <span className="font-mono">
                    {r.cand} <span className="text-fog-500">candidates</span>
                    {r.won != null && (
                      <>
                        {" "}
                        · {r.won} <span className="text-fog-500">winners</span>
                      </>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <p className="text-xs text-fog-500">
        Sources: Election Commission of India, Lok Sabha 2024 statistical reports 13 (turnout by sex) and 15 (electors by
        assembly seat); TCPD Lok Dhaba for candidates&apos; sex and age{surveys && "; CSDS-Lokniti surveys as cited above"}.
      </p>
    </div>
  );
}

function CasteChart({ surveys }: { surveys: CasteSurvey[] }) {
  const groups = surveys[0].groups.map((g) => g.group);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-fog-300">
        {[...new Map(surveys.flatMap((s) => s.sides).map((s) => [s.label, s])).values()].map((s) => (
          <span key={s.label} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: sideColor(s.key, s.party) }} />
            {s.label}
          </span>
        ))}
      </div>
      {groups.map((g) => (
        <div key={g} className="grid gap-1.5 sm:grid-cols-[8rem_1fr] sm:items-center">
          <div className="text-sm font-semibold">{g}</div>
          <div className="space-y-1">
            {surveys.map((s) => {
              const row = s.groups.find((r) => r.group === g)!;
              return (
                <div key={s.year} className="flex items-center gap-2">
                  <span className="w-9 shrink-0 font-mono text-[11px] text-fog-500">{s.year}</span>
                  <div className="flex h-5 flex-1 overflow-hidden rounded-md bg-ink-800 text-[10.5px] font-semibold text-ink-950">
                    {s.sides.map((side) => {
                      const v = Number(row[side.key] ?? 0);
                      return (
                        <div
                          key={side.key}
                          className="flex items-center justify-center overflow-hidden whitespace-nowrap"
                          style={{ width: `${v}%`, background: sideColor(side.key, side.party) }}
                          title={`${side.label}: ${v}%`}
                        >
                          {v >= 9 ? `${v}` : ""}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

const sideColor = (key: string, p: string) => (key === "OTH" ? "#55305f" : key === "MGB" ? "#c2577a" : partyColor(p));

function DistrictList({ title, rows }: { title: string; rows: { name: string; ratio: number }[] }) {
  return (
    <div className="rounded-2xl border border-ink-700/70 bg-ink-900/70 p-5">
      <h4 className="font-display text-lg font-bold">{title}</h4>
      <ul className="mt-3 space-y-2 text-sm">
        {rows.map((r) => (
          <li key={r.name} className="grid grid-cols-[1fr_auto] items-center gap-3">
            <span>{r.name}</span>
            <span className="font-mono">{Math.round(r.ratio)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Mix a colour towards the page's dark background: t=0 is background, t=1 the full colour. */
function mix(hex: string, t: number) {
  const bg = [0x29, 0x16, 0x39];
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const k = 0.15 + t * 0.85;
  return `rgb(${c.map((v, i) => Math.round(bg[i] + (v - bg[i]) * k)).join(",")})`;
}

function Stat({ v, k }: { v: string; k: string }) {
  return (
    <div className="bg-ink-900 px-5 py-4">
      <div className="font-display text-2xl font-extrabold text-voter sm:text-3xl">{v}</div>
      <div className="mt-1 text-xs leading-snug text-fog-500">{k}</div>
    </div>
  );
}
