import type { MapData } from "@/lib/types";

type Neighbour = { no: number; name: string; slug: string; party: string; district: string };

/**
 * Where the seat sits: a close-up of the seat and the seats around it, each coloured by its 2022
 * winner and labelled, with a small outline of the whole state in the corner for orientation.
 */
export function LocatorMap({
  st,
  map,
  no,
  seats,
  district,
  colorOf,
}: {
  st: string;
  map: MapData;
  no: number;
  seats: Neighbour[];
  district: string;
  colorOf: (party: string) => string;
}) {
  const seat = map.seats.find((s) => s.no === no)!;
  const info = new Map(seats.map((s) => [s.no, s]));

  // Frame the close-up on the seat's district (at least a fixed window around the seat), at
  // a 5:4 shape, kept inside the state so border seats don't sit beside empty space.
  const box = (d: string) => {
    const nums = d.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
    const xs = nums.filter((_, i) => i % 2 === 0);
    const ys = nums.filter((_, i) => i % 2 === 1);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  };
  const framed = map.seats.filter((s) => s.no === no || info.get(s.no)?.district === district).map((s) => box(s.d));
  let [x0, y0, x1, y1] = [
    Math.min(seat.cx - 55, ...framed.map((b) => b[0])),
    Math.min(seat.cy - 45, ...framed.map((b) => b[1])),
    Math.max(seat.cx + 55, ...framed.map((b) => b[2])),
    Math.max(seat.cy + 45, ...framed.map((b) => b[3])),
  ];
  const pad = Math.max(x1 - x0, y1 - y0) * 0.12;
  [x0, y0, x1, y1] = [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
  let w = x1 - x0;
  let h = y1 - y0;
  if (w / h < 1.25) w = h * 1.25;
  else h = w / 1.25;
  const cx = Math.min(Math.max((x0 + x1) / 2, w / 2), map.width - w / 2);
  const cy = Math.min(Math.max((y0 + y1) / 2, h / 2), map.height - h / 2);
  const vb = { x: cx - w / 2, y: cy - h / 2, w, h };
  const near = map.seats.filter((s) => s.cx > vb.x - 40 && s.cx < vb.x + vb.w + 40 && s.cy > vb.y - 40 && s.cy < vb.y + vb.h + 40);
  // Label the other seats in the district, where there is room inside the frame.
  const labelled = near.filter(
    (s) =>
      s.no !== no &&
      info.get(s.no)?.district === district &&
      s.cx > vb.x + vb.w * 0.08 &&
      s.cx < vb.x + vb.w * 0.92 &&
      s.cy > vb.y + vb.h * 0.05 &&
      s.cy < vb.y + vb.h * 0.95,
  );
  const sw = vb.w / 400;

  // Drop labels that would overlap the seat's own label or one already placed (dense city seats).
  const placed: { x: number; y: number; w: number; h: number }[] = [
    { x: seat.cx, y: seat.cy, w: (info.get(no)?.name.length ?? 6) * sw * 15 * 0.6, h: sw * 18 },
  ];
  const labels = labelled.filter((s) => {
    const r = { x: s.cx, y: s.cy, w: (info.get(s.no)?.name.length ?? 6) * sw * 11 * 0.58, h: sw * 13 };
    if (placed.some((p) => Math.abs(p.x - r.x) * 2 < p.w + r.w && Math.abs(p.y - r.y) * 2 < p.h + r.h)) return false;
    placed.push(r);
    return true;
  });

  return (
    <figure className="relative overflow-hidden rounded-2xl border border-ink-700/70 bg-ink-950/70">
      <svg viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} className="block h-auto w-full" role="img" aria-label="The seat and its neighbours">
        <defs>
          <filter id="seat-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={sw * 4} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {near.map((s) => {
          const n = info.get(s.no);
          const same = n?.district === district;
          return s.no === no ? null : (
            <a key={s.no} href={n ? `/${st}/seat/${n.slug}` : undefined}>
              <path
                d={s.d}
                fill={n ? colorOf(n.party) : "#2e1a3d"}
                fillOpacity={same ? 0.6 : 0.2}
                stroke="#12081b"
                strokeWidth={sw * 1.6}
                className="transition-[fill-opacity] hover:fill-opacity-90"
              >
                <title>{n ? `${n.name} (${n.district})` : ""}</title>
              </path>
            </a>
          );
        })}
        <path d={seat.d} fill={colorOf(info.get(no)?.party ?? "")} stroke="#fbf1e3" strokeWidth={sw * 2.5} filter="url(#seat-glow)" />
        {labels.map((s) => (
          <text
            key={s.no}
            x={s.cx}
            y={s.cy}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={sw * 11}
            fill="#e6d2b8"
            fillOpacity={0.75}
            style={{ pointerEvents: "none", paintOrder: "stroke" }}
            stroke="#12081b"
            strokeWidth={sw * 3}
          >
            {info.get(s.no)?.name}
          </text>
        ))}
        <text
          x={seat.cx}
          y={seat.cy}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={sw * 15}
          fontWeight={700}
          fill="#fbf1e3"
          stroke="#12081b"
          strokeWidth={sw * 4}
          style={{ paintOrder: "stroke", pointerEvents: "none" }}
        >
          {info.get(no)?.name}
        </text>
      </svg>

      {/* The whole state, with the close-up's window marked. */}
      <svg
        viewBox={`0 0 ${map.width} ${map.height}`}
        className="absolute right-2 top-2 w-[26%] rounded-lg bg-ink-950/85 p-1.5 ring-1 ring-ink-700"
        aria-hidden
      >
        {/* One shared file per state: drawing every seat here made each seat page far larger. */}
        <image href={`/${st}/outline.svg`} width={map.width} height={map.height} />
        <path d={seat.d} fill="#f2b83b" stroke="none" />
        <rect x={vb.x} y={vb.y} width={vb.w} height={vb.h} fill="#f2b83b" fillOpacity={0.12} stroke="#f2b83b" strokeWidth={8} rx={8} />
      </svg>

      <figcaption className="flex items-center justify-between gap-2 border-t border-ink-700/70 px-3 py-2 text-[11px] text-fog-500">
        <span>{district} district and its neighbours, coloured by 2022 winner. Click a seat to open it.</span>
      </figcaption>
    </figure>
  );
}
