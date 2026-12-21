import { party, partyColor } from "@/lib/parties";
import type { Contest, MapData, StateYear } from "@/lib/types";

/** A 403-seat bar for one election, split by party, with the majority mark. */
export function SeatBar({ data }: { data: StateYear }) {
  const shown = data.parties.filter((p) => p.seats > 0);
  const majority = Math.floor(data.totalSeats / 2) + 1;
  return (
    <div>
      <div className="relative flex h-7 overflow-hidden rounded-md bg-stone-100">
        {shown.map((p) => (
          <div
            key={p.party}
            style={{ width: `${(p.seats / data.totalSeats) * 100}%`, background: partyColor(p.party) }}
            title={`${party(p.party).name}: ${p.seats} seats`}
          />
        ))}
        <div
          className="absolute inset-y-0 w-px bg-stone-900"
          style={{ left: `${(majority / data.totalSeats) * 100}%` }}
          aria-hidden
        />
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {shown.slice(0, 6).map((p) => (
          <span key={p.party} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: partyColor(p.party) }} />
            <span className="font-medium">{party(p.party).short}</span>
            <span className="tabular-nums text-stone-600">{p.seats}</span>
            <span className="tabular-nums text-stone-400">{p.share.toFixed(1)}%</span>
          </span>
        ))}
        {shown.length > 6 && (
          <span className="text-stone-500">
            Others {shown.slice(6).reduce((n, p) => n + p.seats, 0)}
          </span>
        )}
      </div>
    </div>
  );
}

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
              <line x1={pad.l} x2={W - pad.r} y1={y} y2={y} stroke="#e7e5e4" />
              <text x={pad.l - 6} y={y + 4} textAnchor="end" fontSize="11" fill="#78716c">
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
                    y={pad.t + innerH - h}
                    width={barW - 2}
                    height={h}
                    rx={2}
                    fill={partyColor(p)}
                  >
                    <title>{`${party(p).short} ${e.year}: ${share.toFixed(1)}%`}</title>
                  </rect>
                );
              })}
              <text x={pad.l + gi * groupW + groupW / 2} y={H - 8} textAnchor="middle" fontSize="12" fill="#44403c">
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
        <path key={s.no} d={s.d} fill={s.no === no ? color : "#e7e5e4"} stroke="#fff" strokeWidth={0.6} />
      ))}
      {seat && <circle cx={seat.cx} cy={seat.cy} r={18} fill="none" stroke="#1c1917" strokeWidth={2.5} />}
    </svg>
  );
}
