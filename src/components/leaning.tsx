import { party, partyColor } from "@/lib/parties";
import type { StateInfo } from "@/lib/states";
import type { Contest, Demographics, LsSegment } from "@/lib/types";

type Point = {
  year: number;
  kind: "assembly" | "lok sabha";
  shares: Map<string, number>;
  first: { party: string; share: number };
  second: { party: string; share: number } | null;
};

/** The seat's six elections since 2012, assembly and Lok Sabha, oldest first. */
export function timeline(elections: Contest[], ls: LsSegment): Point[] {
  const pts: Point[] = [];
  for (const e of elections) {
    const shares = new Map<string, number>();
    for (const c of e.candidates) if (c.party !== "NOTA") shares.set(c.party, Math.max(shares.get(c.party) ?? 0, c.share ?? 0));
    pts.push({
      year: e.year,
      kind: "assembly",
      shares,
      first: { party: e.winner.party, share: e.winner.share ?? 0 },
      second: e.runnerUp ? { party: e.runnerUp.party, share: e.runnerUp.share ?? 0 } : null,
    });
  }
  for (const [y, v] of Object.entries(ls.years)) {
    const shares = new Map<string, number>();
    for (const c of v.cands) shares.set(c.party, Math.max(shares.get(c.party) ?? 0, c.share));
    pts.push({
      year: +y,
      kind: "lok sabha",
      shares,
      first: { party: v.cands[0].party, share: v.cands[0].share },
      second: v.cands[1] ? { party: v.cands[1].party, share: v.cands[1].share } : null,
    });
  }
  return pts.sort((a, b) => a.year - b.year);
}

/** One sentence on how the seat's last Lok Sabha vote compares with its last assembly vote. */
export function leaningSentence(name: string, pts: Point[]) {
  const ae = pts.filter((p) => p.kind === "assembly").at(-1)!;
  const ls = pts.filter((p) => p.kind === "lok sabha").at(-1)!;
  const lead = (p: Point) => (p.first.share - (p.second?.share ?? 0)).toFixed(1);
  const a = party(ae.first.party).short;
  const l = party(ls.first.party).short;
  if (ae.first.party === ls.first.party)
    return `${name} went the same way both times: ${a} won the seat in ${ae.year}, and in the ${ls.year} Lok Sabha vote ${l} led here again, by ${lead(ls)} points.`;
  return `${name} split: ${a} won the seat in ${ae.year}, but in the ${ls.year} Lok Sabha vote ${l} led here by ${lead(ls)} points.`;
}

/**
 * Vote share of the main parties in the seat across all six elections since 2012, assembly and
 * Lok Sabha alternating, as lines. Lok Sabha points are hollow.
 */
export function LeaningChart({ pts }: { pts: Point[] }) {
  // A narrower drawing on phones keeps the labels readable instead of shrinking them.
  return (
    <>
      <div className="sm:hidden">
        <LeaningSvg pts={pts} W={360} H={230} />
      </div>
      <div className="hidden sm:block">
        <LeaningSvg pts={pts} W={640} H={250} />
      </div>
    </>
  );
}

function LeaningSvg({ pts, W, H }: { pts: Point[]; W: number; H: number }) {
  const parties = new Set<string>();
  for (const p of pts) for (const [k, v] of p.shares) if (v >= 8 && k !== "IND") parties.add(k);
  const list = [...parties].sort(
    (a, b) => pts.reduce((n, p) => n + (p.shares.get(b) ?? 0), 0) - pts.reduce((n, p) => n + (p.shares.get(a) ?? 0), 0),
  );
  const pad = { l: 34, r: W < 500 ? 6 : 16, t: 14, b: 44 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const yMax = Math.max(50, Math.ceil(Math.max(...pts.flatMap((p) => [...p.shares.values()])) / 10) * 10);
  const x = (i: number) => pad.l + (i + 0.5) * (iw / pts.length);
  const y = (v: number) => pad.t + ih - (v / yMax) * ih;

  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Vote share by party, assembly and Lok Sabha elections">
        {pts.map((p, i) =>
          p.kind === "lok sabha" ? (
            <rect key={p.year} x={x(i) - iw / pts.length / 2} y={pad.t} width={iw / pts.length} height={ih} fill="#5fd4e6" fillOpacity={0.06} />
          ) : null,
        )}
        {Array.from({ length: yMax / 10 + 1 }, (_, i) => i * 10).map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="#3a2049" />
            <text x={pad.l - 6} y={y(v) + 4} textAnchor="end" fontSize="11" fontFamily="var(--font-mono)" fill="#b0948a">
              {v}%
            </text>
          </g>
        ))}
        {list.map((p) => {
          const d = pts
            .map((pt, i) => (pt.shares.has(p) ? `${x(i)},${y(pt.shares.get(p)!)}` : null))
            .filter(Boolean)
            .join(" L");
          return (
            <g key={p}>
              <path d={`M${d}`} fill="none" stroke={partyColor(p)} strokeWidth={2.5} strokeLinejoin="round" strokeOpacity={0.85} />
              {pts.map((pt, i) =>
                pt.shares.has(p) ? (
                  <circle
                    key={i}
                    cx={x(i)}
                    cy={y(pt.shares.get(p)!)}
                    r={4.5}
                    fill={pt.kind === "lok sabha" ? "#12081b" : partyColor(p)}
                    stroke={partyColor(p)}
                    strokeWidth={2}
                  >
                    <title>{`${party(p).short}, ${pt.year} ${pt.kind}: ${pt.shares.get(p)!.toFixed(1)}%`}</title>
                  </circle>
                ) : null,
              )}
            </g>
          );
        })}
        {pts.map((p, i) => (
          <g key={p.year}>
            <text x={x(i)} y={H - 24} textAnchor="middle" fontSize="12" fontFamily="var(--font-mono)" fill="#e6d2b8">
              {p.year}
            </text>
            <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="10.5" fill={p.kind === "lok sabha" ? "#5fd4e6" : "#b0948a"}>
              {p.kind === "lok sabha" ? (W < 500 ? "LS" : "Lok Sabha") : W < 500 ? "Assem." : "Assembly"}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {list.map((p) => (
          <span key={p} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: partyColor(p) }} />
            {party(p).short}
          </span>
        ))}
        <span className="flex items-center gap-1.5 text-fog-500">
          <span className="h-2.5 w-2.5 rounded-full border-2 border-fog-500" />
          hollow = Lok Sabha vote in this seat&apos;s area
        </span>
      </figcaption>
    </figure>
  );
}

/** The six elections as a strip of small cards: who came first and by how much. */
export function LeaningStrip({ pts }: { pts: Point[] }) {
  return (
    <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
      {pts.map((p) => {
        const f = party(p.first.party);
        const lead = p.first.share - (p.second?.share ?? 0);
        return (
          <li
            key={p.year}
            className={`relative overflow-hidden rounded-xl border p-3 ${p.kind === "lok sabha" ? "border-ganga/25 bg-ganga/[0.04]" : "border-ink-700/70 bg-ink-900/70"}`}
          >
            <div className="absolute inset-x-0 top-0 h-0.5" style={{ background: f.color }} />
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-sm text-fog-300">{p.year}</span>
              <span className={`text-[11px] ${p.kind === "lok sabha" ? "text-ganga" : "text-fog-500"}`}>
                {p.kind === "lok sabha" ? "Lok Sabha" : "Assembly"}
              </span>
            </div>
            <div className="mt-1.5 font-display text-xl font-extrabold" style={{ color: f.color }} title={f.name}>
              {f.short}
            </div>
            <div className="text-xs text-fog-500">
              {p.first.share.toFixed(1)}%{p.second && <> · ahead of {party(p.second.party).short} by {lead.toFixed(1)}</>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

const RELIGIONS: { key: keyof Demographics; label: string; color: string }[] = [
  { key: "hindu", label: "Hindu", color: "#ff9f1c" },
  { key: "muslim", label: "Muslim", color: "#2fb35f" },
  { key: "sikh", label: "Sikh", color: "#5fd4e6" },
  { key: "buddhist", label: "Buddhist", color: "#e2457a" },
  { key: "christian", label: "Christian", color: "#c98bea" },
  { key: "otherReligion", label: "Other or not stated", color: "#7f8aa3" },
];

/** Census 2011 religion, SC and ST shares for the seat's district, against the state's. */
export function DistrictPeople({
  district,
  d: census,
  state,
  type,
  info,
  reserved,
}: {
  district: string;
  d: Demographics;
  state: Demographics;
  type: "GEN" | "SC" | "ST";
  info: StateInfo;
  /** How many of the state's seats are reserved for this seat's group. */
  reserved: number;
}) {
  // Where hardly any Christians live, count them with the other small faiths.
  const d = state.christian < 1 ? { ...census, christian: 0, otherReligion: census.otherReligion + census.christian } : census;
  const rows = [
    { label: "Scheduled Castes", v: d.sc, s: state.sc, color: "#4c6fe0" },
    { label: "Scheduled Tribes", v: d.st, s: state.st, color: "#3cc4b2" },
    ...RELIGIONS.filter((r) => ["muslim", "sikh", "christian"].includes(r.key) && (r.key === "muslim" || (state[r.key] as number) >= 5)).map((r) => ({
      label: r.label,
      v: d[r.key] as number,
      s: state[r.key] as number,
      color: r.color,
    })),
    { label: "Urban households", v: d.urbanHouseholds, s: state.urbanHouseholds, color: "#f2b83b" },
  ];
  const max = Math.max(...rows.map((r) => Math.max(r.v, r.s)), 30);
  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
      <div className="rounded-2xl border border-ink-700/70 bg-ink-900/60 p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-lg font-bold">Religion in {district} district</h3>
          <span className="font-mono text-xs text-fog-500">{(d.population / 1e5).toFixed(1)} lakh people</span>
        </div>
        <div className="mt-4 flex h-5 overflow-hidden rounded-full bg-ink-800">
          {RELIGIONS.map((r) => (
            <div key={r.key} style={{ width: `${d[r.key]}%`, background: r.color }} title={`${r.label}: ${(d[r.key] as number).toFixed(1)}%`} />
          ))}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {RELIGIONS.filter((r) => (d[r.key] as number) >= 0.1).map((r) => (
            <li key={r.key} className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: r.color }} />
              {r.label} <span className="font-mono text-fog-300">{(d[r.key] as number).toFixed(1)}%</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm leading-relaxed text-fog-300">
          {type === "GEN"
            ? "This is a general seat: anyone can stand."
            : `This seat is reserved for ${type === "SC" ? "Scheduled Caste" : "Scheduled Tribe"} candidates: only they can stand, but everyone on the roll votes. ${reserved} of ${info.short}'s ${info.seats} seats ${reserved === 1 ? "is" : "are"} ${type}-reserved.`}{" "}
          {d.parent && `${district} was carved out of ${d.parent} after the 2011 census, so these are ${d.parent}'s figures.`}
        </p>
      </div>
      <div className="rounded-2xl border border-ink-700/70 bg-ink-900/60 p-5">
        <h3 className="font-display text-lg font-bold">Compared with all of {info.short}</h3>
        <ul className="mt-4 space-y-3.5">
          {rows.map((r) => (
            <li key={r.label}>
              <div className="flex items-baseline justify-between text-sm">
                <span>{r.label}</span>
                <span className="font-mono">
                  {r.v.toFixed(1)}% <span className="text-fog-500">· {info.short} {r.s.toFixed(1)}%</span>
                </span>
              </div>
              <div className="relative mt-1.5 h-2 rounded-full bg-ink-800">
                <div className="h-full rounded-full" style={{ width: `${(r.v / max) * 100}%`, background: r.color }} />
                <div className="absolute -top-1 h-4 w-0.5 rounded bg-fog-100" style={{ left: `${(r.s / max) * 100}%` }} title={`${info.short}: ${r.s.toFixed(1)}%`} />
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs leading-relaxed text-fog-500">
          The white tick is the state figure. The census counts only SC and ST castes; there is no official count of OBCs,
          upper castes or individual castes{info.code === "up" && " such as Yadavs or Jatavs"}.
        </p>
      </div>
    </div>
  );
}

/** Population-weighted state totals, leaving out districts that only repeat a parent's figures. */
export function stateDemographics(all: Record<string, Demographics>): Demographics {
  const ds = Object.values(all).filter((d) => !d.parent);
  const pop = ds.reduce((n, d) => n + d.population, 0);
  const avg = (k: keyof Demographics) => ds.reduce((n, d) => n + (d[k] as number) * d.population, 0) / pop;
  return {
    population: pop,
    hindu: avg("hindu"),
    muslim: avg("muslim"),
    sikh: avg("sikh"),
    buddhist: avg("buddhist"),
    christian: avg("christian"),
    otherReligion: avg("otherReligion"),
    sc: avg("sc"),
    st: avg("st"),
    urbanHouseholds: avg("urbanHouseholds"),
  };
}
