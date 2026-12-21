"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { party, partyColor } from "@/lib/parties";
import type { MapData, SeatSummary } from "@/lib/types";

type Mode = "winner" | "margin";

const YEARS = [2012, 2017, 2022];

// Narrow wins fade toward white so safe seats stand out from close contests.
function marginOpacity(m: number | null) {
  if (m == null) return 1;
  if (m < 5) return 0.35;
  if (m < 10) return 0.6;
  if (m < 20) return 0.8;
  return 1;
}

export default function StateMap({ map, seats }: { map: MapData; seats: SeatSummary[] }) {
  const router = useRouter();
  const [year, setYear] = useState(2022);
  const [mode, setMode] = useState<Mode>("winner");
  const [focusParty, setFocusParty] = useState<string | null>(null);
  const [hover, setHover] = useState<{ no: number; x: number; y: number; w: number } | null>(null);
  const [query, setQuery] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);

  const byNo = useMemo(() => new Map(seats.map((s) => [s.no, s])), [seats]);

  const tally = useMemo(() => {
    const t: Record<string, number> = {};
    for (const s of seats) {
      const p = s.results[year]?.party;
      if (p) t[p] = (t[p] ?? 0) + 1;
    }
    return Object.entries(t).sort((a, b) => b[1] - a[1]);
  }, [seats, year]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return seats
      .filter((s) => s.name.toLowerCase().includes(q) || s.district.toLowerCase().includes(q) || String(s.no) === q)
      .slice(0, 8);
  }, [seats, query]);

  const hovered = hover ? byNo.get(hover.no) : null;
  const hoveredResult = hovered?.results[year];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <div>
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-lg border border-stone-300 bg-white p-0.5" role="tablist" aria-label="Election year">
            {YEARS.map((y) => (
              <button
                key={y}
                role="tab"
                aria-selected={y === year}
                onClick={() => setYear(y)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium tabular-nums transition ${
                  y === year ? "bg-stone-900 text-white" : "text-stone-600 hover:text-stone-900"
                }`}
              >
                {y}
              </button>
            ))}
          </div>
          <div className="inline-flex rounded-lg border border-stone-300 bg-white p-0.5" aria-label="Colour by">
            {(["winner", "margin"] as Mode[]).map((m) => (
              <button
                key={m}
                aria-pressed={m === mode}
                onClick={() => setMode(m)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                  m === mode ? "bg-stone-200 text-stone-900" : "text-stone-500 hover:text-stone-900"
                }`}
              >
                {m === "winner" ? "Winning party" : "Winner + margin"}
              </button>
            ))}
          </div>
        </div>

        <div
          ref={wrapRef}
          className="relative rounded-xl border border-stone-200 bg-white"
          onMouseLeave={() => setHover(null)}
        >
          <svg
            viewBox={`0 0 ${map.width} ${map.height}`}
            className="block h-auto w-full"
            role="img"
            aria-label={`Map of Uttar Pradesh's 403 assembly constituencies coloured by ${year} winner`}
          >
            {map.seats.map((g) => {
              const r = byNo.get(g.no)?.results[year];
              const p = r?.party ?? "";
              const dim = focusParty && p !== focusParty;
              return (
                <path
                  key={g.no}
                  d={g.d}
                  fill={partyColor(p)}
                  fillOpacity={dim ? 0.08 : mode === "margin" ? marginOpacity(r?.marginPct ?? null) : 1}
                  stroke="#fff"
                  strokeWidth={0.5}
                  className="cursor-pointer outline-none"
                  tabIndex={0}
                  aria-label={`${byNo.get(g.no)?.name}: ${party(p).short} won in ${year}`}
                  onMouseMove={(e) => {
                    const box = wrapRef.current!.getBoundingClientRect();
                    setHover({ no: g.no, x: e.clientX - box.left, y: e.clientY - box.top, w: box.width });
                  }}
                  onFocus={() => setHover({ no: g.no, x: 16, y: 16, w: wrapRef.current?.clientWidth ?? 600 })}
                  onClick={() => router.push(`/seat/${byNo.get(g.no)!.slug}`)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") router.push(`/seat/${byNo.get(g.no)!.slug}`);
                  }}
                />
              );
            })}
            {hover && <path d={map.seats[hover.no - 1]?.d} fill="none" stroke="#111" strokeWidth={1.6} pointerEvents="none" />}
          </svg>

          {hovered && hoveredResult && hover && (
            <div
              className="pointer-events-none absolute z-10 w-60 rounded-lg border border-stone-200 bg-white/95 p-3 text-sm shadow-lg backdrop-blur"
              style={{
                left: Math.max(4, Math.min(hover.x + 14, hover.w - 250)),
                top: hover.y + 14,
              }}
            >
              <div className="font-semibold text-stone-900">
                {hovered.no}. {hovered.name}
                {hovered.type !== "GEN" && <span className="ml-1 text-xs font-medium text-stone-500">({hovered.type})</span>}
              </div>
              <div className="text-xs text-stone-500">{hovered.district} district</div>
              <div className="mt-2 flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm" style={{ background: partyColor(hoveredResult.party) }} />
                <span className="font-medium">{party(hoveredResult.party).short}</span>
                <span className="truncate text-stone-600">{hoveredResult.winner}</span>
              </div>
              <div className="mt-1 text-xs text-stone-500">
                {year} margin {hoveredResult.marginPct?.toFixed(1)}%
                {hoveredResult.runnerUp && ` over ${party(hoveredResult.runnerUp).short}`}
              </div>
            </div>
          )}
        </div>
        {mode === "margin" && (
          <p className="mt-2 text-xs text-stone-500">
            Lighter shades are closer contests: under 5%, 5–10%, 10–20% and over 20% of valid votes.
          </p>
        )}
      </div>

      <aside className="space-y-6">
        <div>
          <label htmlFor="seat-search" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-500">
            Find a constituency
          </label>
          <input
            id="seat-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Name, district or number"
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-500"
          />
          {matches.length > 0 && (
            <ul className="mt-1 divide-y divide-stone-100 rounded-lg border border-stone-200 bg-white text-sm">
              {matches.map((s) => (
                <li key={s.no}>
                  <Link href={`/seat/${s.slug}`} className="flex justify-between px-3 py-2 hover:bg-stone-50">
                    <span>
                      {s.no}. {s.name}
                    </span>
                    <span className="text-stone-400">{s.district}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-baseline justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500">Seats won, {year}</h3>
            {focusParty && (
              <button onClick={() => setFocusParty(null)} className="text-xs text-stone-500 underline">
                Show all
              </button>
            )}
          </div>
          <ul className="space-y-0.5 text-sm">
            {tally.map(([p, n]) => (
              <li key={p}>
                <button
                  onClick={() => setFocusParty(focusParty === p ? null : p)}
                  aria-pressed={focusParty === p}
                  className={`flex w-full items-center gap-2 rounded-md px-2 py-1 text-left hover:bg-stone-100 ${
                    focusParty === p ? "bg-stone-100" : ""
                  }`}
                  title={party(p).name}
                >
                  <span className="h-3 w-3 shrink-0 rounded-sm" style={{ background: partyColor(p) }} />
                  <span className="flex-1 truncate">{party(p).short}</span>
                  <span className="font-medium tabular-nums">{n}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-stone-500">Click a party to highlight its seats. Majority is 202 of 403.</p>
        </div>
      </aside>
    </div>
  );
}
