import { getMap, getSeats } from "@/lib/data";
import { party, partyColor } from "@/lib/parties";
import { REGIONS } from "@/lib/regions";
import { GrowBar } from "./motion";



const YEARS = [2012, 2017, 2022];

function bbox(paths: string[]) {
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const d of paths) {
    for (const m of d.matchAll(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g)) {
      const x = +m[1];
      const y = +m[2];
      if (x < x0) x0 = x;
      if (y < y0) y0 = y;
      if (x > x1) x1 = x;
      if (y > y1) y1 = y;
    }
  }
  return { x0, y0, w: x1 - x0, h: y1 - y0 };
}

/** Seven regions as small maps, each with how its seats split in the last three elections. */
export default function Regions() {
  const map = getMap();
  const seats = getSeats();
  const pathByNo = new Map(map.seats.map((s) => [s.no, s.d]));

  return (
    <section data-place="sikri">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-poster text-xl text-voter">सात अंचल</p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">One state, seven regions</h2>
        </div>
        <p className="max-w-md text-sm text-fog-500">
          UP votes as several states at once. Each map shows a region coloured by its 2022 winners; the bars show how its seats
          split in each election.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {REGIONS.map((r, idx) => {
          const list = seats.filter((s) => s.subRegion === r.key);
          const box = bbox(list.map((s) => pathByNo.get(s.no)!));
          const pad = Math.max(box.w, box.h) * 0.06;
          return (
            <article
              key={r.key}
              className={`group relative overflow-hidden rounded-2xl border border-ink-700/70 bg-gradient-to-b from-ink-850/90 to-ink-900/90 p-5 transition hover:border-voter/40 ${
                idx === 0 ? "lg:col-span-1" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-poster text-2xl leading-none text-voter">{r.hi}</div>
                  <div className="mt-1 font-display text-lg font-bold">{r.name}</div>
                </div>
                <div className="text-right">
                  <div className="font-display text-2xl font-extrabold tabular">{list.length}</div>
                  <div className="text-[11px] text-fog-500">seats</div>
                </div>
              </div>

              <svg
                viewBox={`${box.x0 - pad} ${box.y0 - pad} ${box.w + pad * 2} ${box.h + pad * 2}`}
                className="my-3 h-44 w-full drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)] transition duration-500 group-hover:scale-[1.03]"
                role="img"
                aria-label={`Map of ${r.name} coloured by 2022 winners`}
              >
                {list.map((s) => (
                  <path
                    key={s.no}
                    d={pathByNo.get(s.no)}
                    fill={partyColor(s.elections[2].winner.party)}
                    stroke="#12081b"
                    strokeWidth={Math.max(box.w, box.h) / 260}
                  >
                    <title>{`${s.name}: ${party(s.elections[2].winner.party).short}`}</title>
                  </path>
                ))}
              </svg>

              <div className="space-y-1.5">
                {YEARS.map((y, yi) => {
                  const t: Record<string, number> = {};
                  for (const s of list) {
                    const p = s.elections[yi].winner.party;
                    t[p] = (t[p] ?? 0) + 1;
                  }
                  const parts = Object.entries(t).sort((a, b) => b[1] - a[1]);
                  const [top, n] = parts[0];
                  return (
                    <div key={y} className="flex items-center gap-2 text-xs">
                      <span className="w-8 font-mono text-fog-500">{y}</span>
                      <div className="flex h-2.5 flex-1 overflow-hidden rounded-full bg-ink-800">
                        {parts.map(([p, c], i) => (
                          <GrowBar key={p} width={(c / list.length) * 100} color={partyColor(p)} delay={yi * 0.08 + i * 0.03} className="h-full" />
                        ))}
                      </div>
                      <span className="w-16 text-right font-mono" style={{ color: partyColor(top) }}>
                        {party(top).short} {n}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-fog-500">{r.note}</p>
            </article>
          );
        })}
        <article className="flex flex-col justify-center rounded-2xl border border-dashed border-ink-600 p-5 text-sm text-fog-500">
          Regions follow the Trivedi Centre&apos;s grouping of constituencies. Names in Hindi are the ones used in UP
          politics; boundaries between them are approximate.
        </article>
      </div>
    </section>
  );
}
