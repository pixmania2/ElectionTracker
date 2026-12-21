"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { party, partyColor } from "@/lib/parties";
import type { MapData, SeatSummary } from "@/lib/types";
import type { HeightMode } from "./SeatMap3D";

const SeatMap3D = dynamic(() => import("./SeatMap3D"), {
  ssr: false,
  loading: () => <MapLoading />,
});

const YEARS = [2012, 2017, 2022];

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}
const subscribeNoop = () => () => {};

export default function MapExplorer({ map, seats }: { map: MapData; seats: SeatSummary[] }) {
  const router = useRouter();
  const reduced = useReducedMotion() ?? false;
  const webgl = useSyncExternalStore(subscribeNoop, hasWebGL, () => true);
  const [year, setYear] = useState(2022);
  const [view, setView] = useState<"3d" | "2d">("3d");
  const [mode, setMode] = useState<HeightMode>("margin");
  const [focusParty, setFocusParty] = useState<string | null>(null);
  const [hover, setHover] = useState<{ no: number; x: number; y: number; w: number } | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");

  const byNo = useMemo(() => new Map(seats.map((s) => [s.no, s])), [seats]);
  const show3d = view === "3d" && webgl;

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
      .slice(0, 7);
  }, [seats, query]);

  const go = (no: number) => router.push(`/seat/${byNo.get(no)!.slug}`);
  const onHover = (no: number | null, x?: number, y?: number) =>
    setHover(no == null ? null : { no, x: x ?? 20, y: y ?? 60, w: boxRef.current?.clientWidth ?? 800 });

  const hovered = hover ? byNo.get(hover.no) : null;
  const hr = hovered?.results[year];

  return (
    <div className="overflow-hidden rounded-3xl border border-ink-700/70 bg-ink-900/60 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)] backdrop-blur">
      <div className="grid lg:grid-cols-[1fr_300px]">
        <div ref={boxRef} className="relative h-[420px] sm:h-[600px]" onMouseLeave={() => setHover(null)}>
          {/* Controls */}
          <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-2 sm:left-4 sm:top-4">
            <Segmented
              id="year"
              value={year}
              options={YEARS.map((y) => ({ value: y, label: String(y) }))}
              onChange={setYear}
              strong
            />
            {webgl && (
              <Segmented
                id="view"
                value={view}
                options={[
                  { value: "3d", label: "3D" },
                  { value: "2d", label: "2D" },
                ]}
                onChange={setView}
              />
            )}
            {show3d && (
              <Segmented
                id="mode"
                value={mode}
                options={[
                  { value: "margin", label: "Height: margin" },
                  { value: "battleground", label: "Height: closeness" },
                ]}
                onChange={setMode}
              />
            )}
          </div>

          {show3d ? (
            <SeatMap3D
              seats={seats}
              year={year}
              mode={mode}
              focusParty={focusParty}
              hovered={hover?.no ?? null}
              onHover={onHover}
              onSelect={go}
              reducedMotion={reduced}
            />
          ) : (
            <FlatMap map={map} byNo={byNo} year={year} focusParty={focusParty} hover={hover?.no ?? null} onHover={onHover} onSelect={go} />
          )}

          <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex justify-between text-[11px] text-fog-500">
            <span>
              {show3d
                ? mode === "margin"
                  ? "Taller columns are safer wins. Drag to rotate, scroll to zoom."
                  : "Taller columns were closer fights. Drag to rotate, scroll to zoom."
                : "Hover a seat for its result, click for its history."}
            </span>
          </div>

          <AnimatePresence>
            {hovered && hr && hover && (
              <motion.div
                key="tip"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.12 }}
                className="pointer-events-none absolute z-20 w-64 rounded-xl border border-ink-600 bg-ink-850/95 p-3.5 text-sm shadow-2xl backdrop-blur"
                style={{ left: hover.x + 290 > hover.w ? Math.max(8, hover.x - 272) : hover.x + 16, top: hover.y + 16 }}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-base font-bold">{hovered.name}</span>
                  <span className="font-mono text-xs text-fog-500">AC {hovered.no}</span>
                </div>
                <div className="text-xs text-fog-500">
                  {hovered.district}
                  {hovered.type !== "GEN" && ` · reserved ${hovered.type}`}
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <span className="h-3 w-3 rounded-sm" style={{ background: partyColor(hr.party) }} />
                  <span className="font-semibold">{party(hr.party).short}</span>
                  <span className="truncate text-fog-300">{hr.winner}</span>
                </div>
                <div className="mt-1 text-xs text-fog-500">
                  Won by <span className="font-mono text-fog-300">{hr.marginPct?.toFixed(1)}%</span>
                  {hr.runnerUp && ` over ${party(hr.runnerUp).short}`} in {year}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <aside className="space-y-6 border-t border-ink-700/70 p-5 lg:border-l lg:border-t-0">
          <div className="relative">
            <label htmlFor="seat-search" className="mb-2 block text-xs font-medium text-fog-500">
              Find a constituency
            </label>
            <input
              id="seat-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Name, district or number"
              className="w-full rounded-xl border border-ink-600 bg-ink-950/60 px-3.5 py-2.5 text-sm text-fog-100 outline-none placeholder:text-fog-700 focus:border-voter/70"
            />
            <AnimatePresence>
              {matches.length > 0 && (
                <motion.ul
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="absolute inset-x-0 z-30 mt-1 overflow-hidden rounded-xl border border-ink-600 bg-ink-850 text-sm shadow-2xl"
                >
                  {matches.map((s) => (
                    <li key={s.no}>
                      <Link href={`/seat/${s.slug}`} className="flex justify-between gap-2 px-3.5 py-2 hover:bg-ink-700">
                        <span className="truncate">{s.name}</span>
                        <span className="shrink-0 text-fog-500">{s.district}</span>
                      </Link>
                    </li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>

          <div>
            <div className="mb-2 flex items-baseline justify-between">
              <h3 className="text-xs font-medium text-fog-500">Seats won in {year}</h3>
              {focusParty && (
                <button onClick={() => setFocusParty(null)} className="text-xs text-voter hover:underline">
                  Show all
                </button>
              )}
            </div>
            <LayoutGroup>
              <ul className="space-y-1">
                {tally.map(([p, n]) => (
                  <motion.li key={p} layout transition={{ type: "spring", stiffness: 500, damping: 40 }}>
                    <button
                      onClick={() => setFocusParty(focusParty === p ? null : p)}
                      aria-pressed={focusParty === p}
                      title={party(p).name}
                      className={`group relative flex w-full items-center gap-2.5 overflow-hidden rounded-lg px-2.5 py-1.5 text-left text-sm transition ${
                        focusParty === p ? "bg-ink-700" : "hover:bg-ink-800"
                      } ${focusParty && focusParty !== p ? "opacity-50" : ""}`}
                    >
                      <motion.span
                        className="absolute inset-y-0 left-0 opacity-15"
                        style={{ background: partyColor(p) }}
                        animate={{ width: `${(n / 403) * 100}%` }}
                        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      />
                      <span className="relative h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: partyColor(p) }} />
                      <span className="relative flex-1 truncate">{party(p).short}</span>
                      <span className="relative font-mono tabular">{n}</span>
                    </button>
                  </motion.li>
                ))}
              </ul>
            </LayoutGroup>
            <p className="mt-3 text-xs leading-relaxed text-fog-500">
              Click a party to light up only its seats. A majority is 202 of 403.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Segmented<T extends string | number>({
  id,
  value,
  options,
  onChange,
  strong,
}: {
  id: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  strong?: boolean;
}) {
  return (
    <div className="flex rounded-xl border border-ink-600/80 bg-ink-950/70 p-1 backdrop-blur" role="radiogroup">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={String(o.value)}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`relative rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
              active ? (strong ? "text-ink-950" : "text-fog-100") : "text-fog-500 hover:text-fog-100"
            }`}
          >
            {active && (
              <motion.span
                layoutId={`seg-${id}`}
                className={`absolute inset-0 rounded-lg ${strong ? "bg-fog-100" : "bg-ink-700"}`}
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
              />
            )}
            <span className="relative font-mono">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function FlatMap({
  map,
  byNo,
  year,
  focusParty,
  hover,
  onHover,
  onSelect,
}: {
  map: MapData;
  byNo: Map<number, SeatSummary>;
  year: number;
  focusParty: string | null;
  hover: number | null;
  onHover: (no: number | null, x?: number, y?: number) => void;
  onSelect: (no: number) => void;
}) {
  return (
    <svg
      viewBox={`-20 -40 ${map.width + 40} ${map.height + 60}`}
      className="h-full w-full"
      role="img"
      aria-label={`Map of Uttar Pradesh's 403 assembly constituencies coloured by ${year} winner`}
    >
      {map.seats.map((g) => {
        const s = byNo.get(g.no)!;
        const p = s.results[year]?.party ?? "";
        return (
          <path
            key={g.no}
            d={g.d}
            fill={partyColor(p)}
            fillOpacity={focusParty && p !== focusParty ? 0.08 : 0.92}
            stroke="#0a1120"
            strokeWidth={0.7}
            className="cursor-pointer outline-none transition-[fill-opacity] duration-300 focus-visible:stroke-voter"
            tabIndex={0}
            aria-label={`${s.name}: ${party(p).short} won in ${year}`}
            onMouseMove={(e) => {
              const box = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect();
              onHover(g.no, e.clientX - box.left, e.clientY - box.top);
            }}
            onFocus={() => onHover(g.no)}
            onClick={() => onSelect(g.no)}
            onKeyDown={(e) => e.key === "Enter" && onSelect(g.no)}
          />
        );
      })}
      {hover && <path d={map.seats[hover - 1].d} fill="none" stroke="#eef1f8" strokeWidth={1.8} pointerEvents="none" />}
    </svg>
  );
}

function MapLoading() {
  return (
    <div className="flex h-full items-center justify-center">
      <motion.div
        className="h-1 w-40 overflow-hidden rounded-full bg-ink-700"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <motion.div
          className="h-full w-1/3 rounded-full bg-voter"
          animate={{ x: ["-100%", "300%"] }}
          transition={{ repeat: Infinity, duration: 1.1, ease: "easeInOut" }}
        />
      </motion.div>
    </div>
  );
}
