import Link from "next/link";
import SegmentMap, { type MapLayer } from "@/components/SegmentMap";
import { Rise } from "@/components/motion";
import { stateDemographics } from "@/components/leaning";
import { getDemographics, getLsSegments, getMap, getSeats } from "@/lib/data";
import { party, partyColor } from "@/lib/parties";
import type { Seat } from "@/lib/types";

const YEARS = [2012, 2017, 2022];

export default function PeopleSection() {
  const seats = getSeats();
  const demo = getDemographics();
  const up = stateDemographics(demo);
  const ls = getLsSegments();

  // Reserved seats: who won them, against all seats.
  const won = (list: Seat[], yi: number) => {
    const c = new Map<string, number>();
    for (const s of list) {
      const p = s.elections[yi].winner.party === "ADS" ? "ADAL" : s.elections[yi].winner.party;
      c.set(p, (c.get(p) ?? 0) + 1);
    }
    return c;
  };
  const sc = seats.filter((s) => s.type === "SC");
  const st = seats.filter((s) => s.type === "ST");
  const gen = seats.filter((s) => s.type === "GEN");
  const lsLead = (list: Seat[]) => {
    const c = new Map<string, number>();
    for (const s of list) {
      const p = ls[s.no - 1].years[2024].cands[0].party;
      c.set(p, (c.get(p) ?? 0) + 1);
    }
    return c;
  };

  // District vote shares in 2022, summed over the district's seats.
  const byDistrict = new Map<string, { votes: Map<string, number>; valid: number; seats: number }>();
  for (const s of seats) {
    const e = s.elections[2];
    const d = byDistrict.get(s.district) ?? { votes: new Map(), valid: 0, seats: 0 };
    d.seats++;
    for (const c of e.candidates) {
      d.valid += c.votes ?? 0;
      d.votes.set(c.party, (d.votes.get(c.party) ?? 0) + (c.votes ?? 0));
    }
    byDistrict.set(s.district, d);
  }
  const districts = [...byDistrict.entries()]
    .filter(([name]) => !demo[name]?.parent)
    .map(([name, d]) => ({
      name,
      muslim: demo[name].muslim,
      sc: demo[name].sc,
      // The SP's 2022 allies fought some seats on their own symbols, so count the alliance.
      sp: (100 * ["SP", "RLD", "SBSP", "Apna Dal (Kamerawadi)", "NCP"].reduce((n, p) => n + (d.votes.get(p) ?? 0), 0)) / d.valid,
      bsp: (100 * (d.votes.get("BSP") ?? 0)) / d.valid,
      bjp: (100 * (d.votes.get("BJP") ?? 0)) / d.valid,
    }));

  const muslimColor = (v: number) => shade("#2fb35f", Math.min(1, v / 50));
  const scColor = (v: number) => shade("#4c6fe0", Math.min(1, Math.max(0, (v - 8) / 25)));
  const layers: MapLayer[] = [
    {
      key: "reserved",
      label: "Reserved seats",
      fills: Object.fromEntries(
        seats.map((s) => [
          s.no,
          s.type === "GEN"
            ? { color: "#55305f", opacity: 0.45, tip: "General seat" }
            : {
                color: partyColor(s.elections[2].winner.party),
                tip: `${s.type}-reserved · ${party(s.elections[2].winner.party).short} won it in 2022`,
              },
        ]),
      ),
      legend: [
        { color: partyColor("BJP"), label: "Reserved, coloured by 2022 winner" },
        { color: "#55305f", label: "General" },
      ],
      note: "84 seats are reserved for Scheduled Castes and 2, Obra and Duddhi in Sonbhadra, for Scheduled Tribes.",
    },
    {
      key: "muslim",
      label: "Muslim share",
      fills: Object.fromEntries(
        seats.map((s) => {
          const d = demo[s.district];
          return [s.no, { color: muslimColor(d.muslim), tip: `${s.district} district: ${d.muslim.toFixed(1)}% Muslim` }];
        }),
      ),
      legend: [5, 15, 25, 35, 50].map((v) => ({ color: muslimColor(v), label: `${v}%` })),
      note: "By district, Census 2011. Every seat takes its district's figure.",
    },
    {
      key: "sc",
      label: "Scheduled Caste share",
      fills: Object.fromEntries(
        seats.map((s) => {
          const d = demo[s.district];
          return [s.no, { color: scColor(d.sc), tip: `${s.district} district: ${d.sc.toFixed(1)}% Scheduled Caste` }];
        }),
      ),
      legend: [10, 15, 20, 25, 30].map((v) => ({ color: scColor(v), label: `${v}%` })),
      note: "By district, Census 2011. Every seat takes its district's figure.",
    },
  ];

  const top = (k: "muslim" | "sc", n = 5) => [...districts].sort((a, b) => b[k] - a[k]).slice(0, n);

  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6">
      <header>
        <p className="gilded w-fit font-poster text-5xl">जनता</p>
        <h2 className="font-display text-4xl font-extrabold tracking-tight sm:text-6xl">Who votes</h2>
        <p className="mt-4 max-w-2xl text-lg text-fog-300">
          Religion and caste shape how UP votes, and the parties plan around them. Here is what the census says about each
          district, and how the seats set aside for Scheduled Castes and Tribes have voted.
        </p>
        <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-ink-700/70 bg-ink-700/70 sm:grid-cols-4">
          <Stat v={`${(up.population / 1e7).toFixed(1)} cr`} k="people in UP in the 2011 census" />
          <Stat v={`${up.muslim.toFixed(1)}%`} k="Muslim" />
          <Stat v={`${up.sc.toFixed(1)}%`} k="Scheduled Castes" />
          <Stat v={`${sc.length + st.length}`} k={`reserved seats: ${sc.length} SC, ${st.length} ST`} />
        </div>
      </header>

      <Rise>
        <section className="rounded-3xl border border-ink-700/70 bg-ink-900/85 p-6 backdrop-blur-xl sm:p-8" data-place="sarnath">
          <h2 className="font-display text-3xl font-bold tracking-tight">The map</h2>
          <p className="mb-6 mt-2 max-w-3xl text-fog-300">
            Muslims are most concentrated in the west and the Rohilkhand belt: {top("muslim", 3).map((d) => `${d.name} ${d.muslim.toFixed(0)}%`).join(", ")}.
            Scheduled Castes are spread more evenly, peaking in {top("sc", 3).map((d) => `${d.name} ${d.sc.toFixed(0)}%`).join(", ")}.
          </p>
          <SegmentMap
            map={getMap()}
            seats={seats.map((s) => ({ no: s.no, slug: s.slug, name: s.name, district: s.district }))}
            layers={layers}
          />
        </section>
      </Rise>

      <section>
        <h2 className="font-display text-3xl font-bold tracking-tight">How the reserved seats vote</h2>
        <p className="mb-6 mt-2 max-w-3xl text-fog-300">
          Only SC candidates may stand in an SC seat, but everyone votes, and in most of them SC voters are a minority. The
          reserved seats have swung with the state, not with the BSP: the party founded to represent Dalits won{" "}
          {won(sc, 0).get("BSP") ?? 0} of them in 2012 but {won(sc, 2).get("BSP") ?? 0} in 2022.
        </p>
        <div className="overflow-x-auto rounded-2xl border border-ink-700/70 bg-ink-900/60">
          <table className="w-full min-w-[36rem] text-sm">
            <thead className="text-left text-xs text-fog-500">
              <tr className="border-b border-ink-700/70">
                <th className="px-4 py-2.5 font-medium">Election</th>
                <th className="px-4 py-2.5 font-medium">SC-reserved seats ({sc.length})</th>
                <th className="px-4 py-2.5 font-medium">General seats ({gen.length})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-800">
              {YEARS.map((y, i) => (
                <tr key={y}>
                  <td className="px-4 py-3 font-mono">{y} assembly</td>
                  <td className="px-4 py-3">
                    <Split c={won(sc, i)} total={sc.length} />
                  </td>
                  <td className="px-4 py-3">
                    <Split c={won(gen, i)} total={gen.length} />
                  </td>
                </tr>
              ))}
              <tr className="bg-ganga/[0.04]">
                <td className="px-4 py-3 font-mono text-ganga">2024 Lok Sabha</td>
                <td className="px-4 py-3">
                  <Split c={lsLead(sc)} total={sc.length} />
                </td>
                <td className="px-4 py-3">
                  <Split c={lsLead(gen)} total={gen.length} />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-fog-500">
          The 2024 row counts the party that came first in each seat&apos;s Lok Sabha vote. The two ST seats are left out:{" "}
          {st.map((s) => `${s.name} (${party(s.elections[2].winner.party).short} in 2022)`).join(", ")}.
        </p>
      </section>

      <section>
        <h2 className="font-display text-3xl font-bold tracking-tight">Make-up and the vote, district by district</h2>
        <p className="mb-6 mt-2 max-w-3xl text-fog-300">
          Each dot is a district, placed by its census make-up and its 2022 vote. These are patterns across places, not a
          measure of how any group votes: a district with more Muslims voting more for the SP does not say how many Muslims did.
        </p>
        <div className="grid gap-6 lg:grid-cols-2">
          <Scatter
            title="Muslim share and the SP alliance vote"
            pts={districts.map((d) => ({ name: d.name, x: d.muslim, y: d.sp }))}
            xLabel="Muslim share of population"
            yLabel="SP alliance vote, 2022"
            color={partyColor("SP")}
          />
          <Scatter
            title="Scheduled Caste share and the BSP vote"
            pts={districts.map((d) => ({ name: d.name, x: d.sc, y: d.bsp }))}
            xLabel="Scheduled Caste share of population"
            yLabel="BSP vote, 2022"
            color={partyColor("BSP")}
          />
        </div>
      </section>

      <section className="rounded-2xl border border-ink-700/70 bg-ink-900/70 p-6 text-sm leading-relaxed text-fog-300">
        <h2 className="font-display text-xl font-bold text-fog-100">What the numbers can&apos;t tell you</h2>
        <p className="mt-2">
          India&apos;s census counts religion and the Scheduled Castes and Tribes, but no other caste. There is no official
          count of OBCs, of upper castes, or of single communities such as Yadavs, Kurmis, Jatavs or Brahmins, though parties
          and pollsters estimate them. The last census was in 2011; the next is under way and will be the first since 1931 to
          count every caste. Figures here are by district because the census is not published by assembly seat.
          {" "}Districts formed after 2011 (Amethi, Hapur, Sambhal and Shamli) carry the figures of the districts they were
          carved from, and are left out of the dot charts.
        </p>
      </section>

      <p className="text-xs text-fog-500">
        Sources: Census of India 2011, district Primary Census Abstract and religion tables, as compiled in the open
        india-districts-census-2011 dataset; election results from TCPD Lok Dhaba and the Election Commission.{" "}
        <Link href="/sources" className="text-fog-300 underline decoration-ink-600 underline-offset-2">
          Methodology
        </Link>
      </p>
    </div>
  );
}

/** Mix a colour towards the page's dark background: t=0 is background, t=1 the full colour. */
function shade(hex: string, t: number) {
  const bg = [0x29, 0x16, 0x39];
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const k = 0.12 + t * 0.88;
  return `rgb(${c.map((v, i) => Math.round(bg[i] + (v - bg[i]) * k)).join(",")})`;
}

function Split({ c, total }: { c: Map<string, number>; total: number }) {
  const list = [...c.entries()].sort((a, b) => b[1] - a[1]);
  return (
    <div>
      <div className="flex h-2.5 overflow-hidden rounded-full bg-ink-800">
        {list.map(([p, n]) => (
          <div key={p} style={{ width: `${(n / total) * 100}%`, background: partyColor(p) }} title={`${party(p).short} ${n}`} />
        ))}
      </div>
      <div className="mt-1.5 flex flex-wrap gap-x-3 text-xs text-fog-300">
        {list.slice(0, 4).map(([p, n]) => (
          <span key={p}>
            <span style={{ color: partyColor(p) }}>{party(p).short}</span> <span className="font-mono">{n}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

type ScatterProps = {
  title: string;
  pts: { name: string; x: number; y: number }[];
  xLabel: string;
  yLabel: string;
  color: string;
};

function Scatter(props: ScatterProps) {
  // A narrower drawing on phones keeps the labels readable instead of shrinking them.
  return (
    <>
      <div className="sm:hidden">
        <ScatterSvg {...props} W={340} H={300} />
      </div>
      <div className="hidden h-full sm:block">
        <ScatterSvg {...props} W={520} H={360} />
      </div>
    </>
  );
}

function ScatterSvg({ title, pts, xLabel, yLabel, color, W, H }: ScatterProps & { W: number; H: number }) {
  const pad = { l: 44, r: 16, t: 34, b: 44 };
  const xMax = Math.ceil(Math.max(...pts.map((p) => p.x)) / 10) * 10;
  const yMax = Math.ceil(Math.max(...pts.map((p) => p.y)) / 10) * 10;
  const xMin = Math.floor(Math.min(...pts.map((p) => p.x)) / 5) * 5;
  const yMin = Math.floor(Math.min(...pts.map((p) => p.y)) / 10) * 10;
  const x = (v: number) => pad.l + ((v - xMin) / (xMax - xMin)) * (W - pad.l - pad.r);
  const y = (v: number) => H - pad.b - ((v - yMin) / (yMax - yMin)) * (H - pad.t - pad.b);
  // Least-squares line, and the correlation, to show how strong the pattern is.
  const n = pts.length;
  const mx = pts.reduce((a, p) => a + p.x, 0) / n;
  const my = pts.reduce((a, p) => a + p.y, 0) / n;
  const sxy = pts.reduce((a, p) => a + (p.x - mx) * (p.y - my), 0);
  const sxx = pts.reduce((a, p) => a + (p.x - mx) ** 2, 0);
  const syy = pts.reduce((a, p) => a + (p.y - my) ** 2, 0);
  const slope = sxy / sxx;
  const r = sxy / Math.sqrt(sxx * syy);
  const labelled = new Set(
    [...pts]
      .sort((a, b) => b.x - a.x)
      .slice(0, 3)
      .concat([...pts].sort((a, b) => b.y - a.y).slice(0, 2))
      .map((p) => p.name),
  );
  const xt = Array.from({ length: 6 }, (_, i) => xMin + ((xMax - xMin) * i) / 5);
  const yt = Array.from({ length: (yMax - yMin) / 10 + 1 }, (_, i) => yMin + i * 10);
  return (
    <figure className="rounded-2xl border border-ink-700/70 bg-ink-900/60 p-5">
      <figcaption className="flex items-baseline justify-between gap-3">
        <span className="font-display text-lg font-bold">{title}</span>
        <span className="font-mono text-xs text-fog-500">r = {r.toFixed(2)}</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 h-auto w-full" role="img" aria-label={title}>
        {yt.map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="#3a2049" />
            <text x={pad.l - 6} y={y(v) + 4} textAnchor="end" fontSize="11" fontFamily="var(--font-mono)" fill="#b0948a">
              {v}%
            </text>
          </g>
        ))}
        {xt.map((v) => (
          <text key={v} x={x(v)} y={H - pad.b + 16} textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fill="#b0948a">
            {Math.round(v)}%
          </text>
        ))}
        <text x={(pad.l + W - pad.r) / 2} y={H - 6} textAnchor="middle" fontSize="12" fill="#e6d2b8">
          {xLabel}
        </text>
        <text x={pad.l - 34} y={14} fontSize="12" fill="#e6d2b8">
          {yLabel}
        </text>
        <line
          x1={x(xMin)}
          y1={y(my + slope * (xMin - mx))}
          x2={x(xMax)}
          y2={y(my + slope * (xMax - mx))}
          stroke={color}
          strokeOpacity={0.5}
          strokeDasharray="5 4"
          strokeWidth={1.5}
        />
        {pts.map((p) => (
          <g key={p.name}>
            <circle cx={x(p.x)} cy={y(p.y)} r={5} fill={color} fillOpacity={0.75} stroke="#12081b">
              <title>{`${p.name}: ${p.x.toFixed(1)}%, ${p.y.toFixed(1)}%`}</title>
            </circle>
            {labelled.has(p.name) && (
              <text
                x={x(p.x) + (x(p.x) > W * 0.78 ? -8 : 8)}
                y={y(p.y) + 4}
                textAnchor={x(p.x) > W * 0.78 ? "end" : "start"}
                fontSize="11"
                fill="#fbf1e3"
                stroke="#12081b"
                strokeWidth={3}
                style={{ paintOrder: "stroke" }}
              >
                {p.name}
              </text>
            )}
          </g>
        ))}
      </svg>
    </figure>
  );
}

function Stat({ v, k }: { v: string; k: string }) {
  return (
    <div className="bg-ink-900 px-5 py-4">
      <div className="font-display text-3xl font-extrabold text-voter">{v}</div>
      <div className="mt-1 text-xs leading-snug text-fog-500">{k}</div>
    </div>
  );
}
