import { party, partyColor } from "@/lib/parties";
import type { Contest, MapData } from "@/lib/types";

/**
 * Vote share of the main parties in a seat across elections, as grouped bars.
 * Parties shown are those that reached 5% in any of the elections.
 */
export function VoteShareChart({ elections }: { elections: Contest[] }) {
  const parties = new Set<string>();
  for (const e of elections)
    for (const c of e.candidates) if ((c.share ?? 0) >= 5 && c.party !== "IND" && c.party !== "NOTA") parties.add(c.party);
  const list = [...parties].sort((a, b) => {
    const total = (p: string) =>
      elections.reduce((n, e) => n + (e.candidates.find((c) => c.party === p)?.share ?? 0), 0);
    return total(b) - total(a);
  });

  const W = 640;
  const H = 220;
  const pad = { l: 34, r: 8, t: 10, b: 28 };
  const innerW = W - pad.l - pad.r;
  const innerH = H - pad.t - pad.b;
  const max = Math.max(
    10,
    ...elections.flatMap((e) => list.map((p) => e.candidates.find((c) => c.party === p)?.share ?? 0)),
  );
  const yMax = Math.ceil(max / 10) * 10;
  const groupW = innerW / elections.length;
  const barW = Math.min(28, (groupW - 24) / Math.max(1, list.length));

  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Vote share by party and year">
        {Array.from({ length: yMax / 10 + 1 }, (_, i) => i * 10).map((v) => {
          const y = pad.t + innerH - (v / yMax) * innerH;
          return (
            <g key={v}>
              <line x1={pad.l} x2={W - pad.r} y1={y} y2={y} stroke="#3a2049" />
              <text x={pad.l - 6} y={y + 4} textAnchor="end" fontSize="11" fontFamily="var(--font-mono)" fill="#b0948a">
                {v}%
              </text>
            </g>
          );
        })}
        {elections.map((e, gi) => {
          const gx = pad.l + gi * groupW + (groupW - barW * list.length) / 2;
          return (
            <g key={e.year}>
              {list.map((p, i) => {
                const share = e.candidates.find((c) => c.party === p)?.share ?? 0;
                const h = (share / yMax) * innerH;
                return (
                  <rect
                    key={p}
                    x={gx + i * barW + 1}
                    y={pad.t + innerH}
                    width={barW - 2}
                    height={0}
                    rx={2}
                    fill={partyColor(p)}
                  >
                    <title>{`${party(p).short} ${e.year}: ${share.toFixed(1)}%`}</title>
                    <animate attributeName="height" from="0" to={h} dur="0.9s" begin={`${gi * 0.15}s`} fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.16 1 0.3 1" />
                    <animate attributeName="y" from={pad.t + innerH} to={pad.t + innerH - h} dur="0.9s" begin={`${gi * 0.15}s`} fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.16 1 0.3 1" />
                  </rect>
                );
              })}
              <text x={pad.l + gi * groupW + groupW / 2} y={H - 8} textAnchor="middle" fontSize="12" fontFamily="var(--font-mono)" fill="#e6d2b8">
                {e.year}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {list.map((p) => (
          <span key={p} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: partyColor(p) }} />
            {party(p).short}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

/** Small state outline with one seat highlighted. */
export function LocatorMap({ map, no, color }: { map: MapData; no: number; color: string }) {
  const seat = map.seats.find((s) => s.no === no);
  return (
    <svg viewBox={`0 0 ${map.width} ${map.height}`} className="h-auto w-full" role="img" aria-label="Location in Uttar Pradesh">
      {map.seats.map((s) => (
        <path key={s.no} d={s.d} fill={s.no === no ? color : "#2e1a3d"} stroke="#12081b" strokeWidth={0.6} />
      ))}
      {seat && <>
          <circle cx={seat.cx} cy={seat.cy} r={22} fill="none" stroke={color} strokeWidth={2} opacity={0.5}>
            <animate attributeName="r" values="14;40" dur="2s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.7;0" dur="2s" repeatCount="indefinite" />
          </circle>
          <circle cx={seat.cx} cy={seat.cy} r={14} fill="none" stroke="#f2b83b" strokeWidth={2.5} />
        </>}
    </svg>
  );
}
