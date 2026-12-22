"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { StateCode } from "@/lib/states";
import type { MapData } from "@/lib/types";

export type MapLayer = {
  key: string;
  label: string;
  /** Per seat number: fill colour, opacity and a one-line tooltip. */
  fills: Record<number, { color: string; opacity?: number; tip: string }>;
  legend: { color: string; label: string }[];
  note?: string;
};

type Seat = { no: number; slug: string; name: string; district: string };

/**
 * A flat map of a state's assembly seats with switchable colourings. Hovering names the seat and
 * the layer's tooltip; clicking opens the seat's page.
 */
export default function SegmentMap({ st, map, seats, layers }: { st: StateCode; map: MapData; seats: Seat[]; layers: MapLayer[] }) {
  const router = useRouter();
  const [active, setActive] = useState(layers[0].key);
  const [hover, setHover] = useState<{ no: number; x: number; y: number; w: number } | null>(null);
  const layer = layers.find((l) => l.key === active) ?? layers[0];
  const info = new Map(seats.map((s) => [s.no, s]));
  const h = hover ? info.get(hover.no) : null;

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-1.5" role="tablist">
        {layers.map((l) => (
          <button
            key={l.key}
            role="tab"
            aria-selected={l.key === active}
            onClick={() => setActive(l.key)}
            className={`rounded-full border px-3.5 py-1.5 text-sm transition ${
              l.key === active ? "border-voter bg-voter text-ink-950" : "border-ink-700 text-fog-300 hover:border-fog-500 hover:text-fog-100"
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>
      <div className="relative overflow-hidden rounded-2xl border border-ink-700/70 bg-ink-950/70" onMouseLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${map.width} ${map.height}`} className="block h-auto w-full" role="img" aria-label={layer.label}>
          {map.seats.map((s) => {
            const f = layer.fills[s.no];
            return (
              <path
                key={s.no}
                d={s.d}
                fill={f?.color ?? "#291639"}
                fillOpacity={f?.opacity ?? 1}
                stroke={hover?.no === s.no ? "#fbf1e3" : "#12081b"}
                strokeWidth={hover?.no === s.no ? 2 : 0.6}
                className="cursor-pointer transition-[fill,fill-opacity] duration-500"
                onMouseMove={(e) => {
                  const r = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect();
                  setHover({ no: s.no, x: e.clientX - r.left, y: e.clientY - r.top, w: r.width });
                }}
                onClick={() => {
                  const seat = info.get(s.no);
                  if (seat) router.push(`/${st}/seat/${seat.slug}`);
                }}
              />
            );
          })}
        </svg>
        {hover && h && (
          <div
            className="pointer-events-none absolute z-10 w-max max-w-64 rounded-xl border border-ink-700 bg-ink-900/95 px-3 py-2 text-sm shadow-xl backdrop-blur"
            style={{ left: hover.x + 14, top: hover.y + 14, transform: hover.x > hover.w * 0.6 ? "translateX(calc(-100% - 28px))" : undefined }}
          >
            <div className="font-semibold">{h.name}</div>
            <div className="text-xs text-fog-500">{h.district}</div>
            <div className="mt-1 text-fog-300">{layer.fills[hover.no]?.tip}</div>
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
        {layer.legend.map((l) => (
          <span key={l.label} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: l.color }} />
            {l.label}
          </span>
        ))}
      </div>
      {layer.note && <p className="mt-2 text-xs text-fog-500">{layer.note}</p>}
    </div>
  );
}
