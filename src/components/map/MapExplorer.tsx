"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { party, partyColor } from "@/lib/parties";
import { STATES, type StateCode } from "@/lib/states";
import type { MapData, SeatSummary } from "@/lib/types";
import type { HeightMode } from "./SeatMap3D";

const SeatMap3D = dynamic(() => import("./SeatMap3D"), {
  ssr: false,
  loading: () => <MapLoading />,
});

const YEARS = [2012, 2017, 2022];

// Checked once per page load. Each check creates a WebGL context and browsers allow only a
// handful (about 16) at a time, so running it on every render would push out the map's own
// context and blank the map.
let webglSupport: boolean | null = null;
function hasWebGL() {
  if (webglSupport !== null) return webglSupport;
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    webglSupport = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webglSupport = false;
  }
  return webglSupport;
}
const subscribeNoop = () => () => {};
const isCoarse = () => window.matchMedia("(pointer: coarse)").matches;


type Insets = { right: number; left: number; wide: boolean };

/**
 * The home page hero: a full-width 3D map with the page's heading, controls and party tally
 * floating over it on wide screens, and stacked around it on phones.
 */
export default function MapExplorer({
  st,
  map,
  seats,
  intro,
  footer,
}: {
  st: StateCode;
  map: MapData;
  seats: SeatSummary[];
  intro: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const router = useRouter();
  const info = STATES[st];
  const reduced = useReducedMotion() ?? false;
  const webgl = useSyncExternalStore(subscribeNoop, hasWebGL, () => true);
  const touch = useSyncExternalStore(subscribeNoop, isCoarse, () => false);
  const [pinned, setPinned] = useState<number | null>(null);
  const [year, setYear] = useState(2022);
  const [view, setView] = useState<"3d" | "2d">("3d");
  const [mode, setMode] = useState<HeightMode>("margin");
  const [rivers, setRivers] = useState(true);
  const [cities, setCities] = useState(true);
  const [focusParty, setFocusParty] = useState<string | null>(null);
  const [hover, setHover] = useState<{ no: number; x: number; y: number; w: number } | null>(null);
  const [query, setQuery] = useState("");
  const [insets, setInsets] = useState<Insets>({ right: 0, left: 0, wide: false });
  const boxRef = useRef<HTMLDivElement>(null);

  // On wide screens the overlays cover the top-left and right of the canvas; tell the 3D
  // camera how much, so it frames the state in the space that is left.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const w = e.contentRect.width;
      const wide = w >= 1024;
      setInsets(wide ? { right: 330 / w, left: Math.min(0.34, 430 / w), wide } : { right: 0, left: 0, wide });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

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

  // On touch screens a tap shows the seat's card first; a second tap on the card opens it.
  const go = (no: number) => (touch ? setPinned(no) : router.push(`/${st}/seat/${byNo.get(no)!.slug}`));
  const onHover = (no: number | null, x?: number, y?: number) =>
    setHover(no == null ? null : { no, x: x ?? 20, y: y ?? 60, w: boxRef.current?.clientWidth ?? 800 });

  const hovered = hover ? byNo.get(hover.no) : null;
  const hr = hovered?.results[year];
  const leader = tally[0];

  // Rendered twice (over the map on wide screens, under it on phones), so the sliding highlights
  // need ids of their own in each place.
  const controls = (at: string) => (
    <div className="pointer-events-auto -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 lg:pb-0">
      <Segmented id={`${at}-year`} value={year} options={YEARS.map((y) => ({ value: y, label: String(y) }))} onChange={setYear} strong />
      {webgl && (
        <Segmented
          id={`${at}-view`}
          value={view}
          options={[
            { value: "3d", label: "3D" },
            { value: "2d", label: "2D" },
          ]}
          onChange={setView}
        />
      )}
      {show3d && (
        <>
          <Segmented
            id={`${at}-mode`}
            value={mode}
            options={[
              { value: "margin", label: "Safe seats rise" },
              { value: "battleground", label: "Close fights rise" },
            ]}
            onChange={setMode}
          />
          {info.rivers.length > 0 && (
            <Toggle on={rivers} onClick={() => setRivers(!rivers)} color="var(--color-ganga)">
              Rivers
            </Toggle>
          )}
          <Toggle on={cities} onClick={() => setCities(!cities)} color="var(--color-voter)">
            Cities
          </Toggle>
        </>
      )}
    </div>
  );

  return (
    <section data-place="taj" className="relative lg:h-[calc(100svh-74px)] lg:min-h-[680px]">
      {/* Heading and controls: above the map on phones, floating over its top-left on wide screens. */}
      <div className="pointer-events-none relative z-10 space-y-5 px-4 pt-6 sm:px-6 lg:absolute lg:left-10 lg:top-10 lg:max-w-[400px] lg:p-0">
        <div className="pointer-events-auto">{intro}</div>
        <div className="hidden lg:block">{controls("wide")}</div>
      </div>

      <div
        ref={boxRef}
        className="relative mt-2 h-[46svh] min-h-[320px] max-h-[520px] lg:absolute lg:inset-0 lg:mt-0 lg:h-auto lg:max-h-none"
        onMouseLeave={() => setHover(null)}
      >
        {show3d ? (
          <SeatMap3D
            st={st}
            seats={seats}
            year={year}
            mode={mode}
            focusParty={focusParty}
            hovered={hover?.no ?? null}
            onHover={onHover}
            onSelect={go}
            reducedMotion={reduced}
            showRivers={rivers}
            showCities={cities}
            rightInset={insets.right}
            leftInset={insets.left}
            touch={touch}
          />
        ) : (
          <div className={`h-full ${insets.wide ? "py-8 pl-[440px] pr-[340px]" : "p-2"}`}>
            <FlatMap label={`Map of ${info.name}'s ${info.seats} assembly constituencies coloured by ${year} winner`} map={map} byNo={byNo} year={year} focusParty={focusParty} hover={hover?.no ?? null} onHover={onHover} onSelect={go} />
          </div>
        )}

        <AnimatePresence>
          {!touch && hovered && hr && hover && (
            <motion.div
              key="tip"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.12 }}
              className="pointer-events-none absolute z-20 w-64 rounded-xl border border-voter/30 bg-ink-900/95 p-3.5 text-sm shadow-[0_20px_50px_-10px_rgba(0,0,0,0.8)] backdrop-blur"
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

        <div className="pointer-events-none absolute bottom-3 left-4 text-[11px] text-fog-500 lg:bottom-6 lg:left-10">
          {touch
            ? show3d
              ? "Tap a seat. Two fingers to turn and zoom."
              : "Tap a seat for its result."
            : show3d
              ? "Drag to turn the state, scroll to zoom, click a seat to open it."
              : "Hover a seat for its result, click to open it."}
        </div>
      </div>

      {/* Phones: the tapped seat, the controls, and a compact tally. */}
      <div className="relative z-10 space-y-4 px-4 sm:px-6 lg:hidden">
        <AnimatePresence>
          {pinned != null && byNo.get(pinned) && (
            <motion.div
              key={pinned}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="-mt-16 flex items-center gap-3 rounded-2xl border border-voter/30 bg-ink-900/95 p-3.5 shadow-2xl backdrop-blur"
            >
              <PinnedSeat st={st} s={byNo.get(pinned)!} year={year} />
              <button onClick={() => setPinned(null)} aria-label="Close" className="shrink-0 rounded-full p-2 text-fog-500">
                ✕
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        {controls("phone")}
        <MobileTally st={st} tally={tally} year={year} focusParty={focusParty} setFocusParty={setFocusParty} />
      </div>

      {/* Party tally and search: a panel on the right on wide screens. */}
      <aside className="relative z-10 mx-4 mt-4 hidden space-y-5 rounded-2xl border border-voter/20 bg-ink-900/75 p-5 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:mx-6 lg:absolute lg:right-6 lg:top-6 lg:mx-0 lg:mt-0 lg:block lg:max-h-[calc(100%-3rem)] lg:w-[300px] lg:overflow-y-auto">
        <div>
          <div className="text-xs text-fog-500">Seats won in {year}</div>
          {leader && (
            <div className="mt-1 flex items-baseline gap-2">
              <motion.span
                key={`${year}-${leader[0]}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-display text-5xl font-extrabold tabular"
                style={{ color: partyColor(leader[0]) }}
              >
                {leader[1]}
              </motion.span>
              <span className="text-sm text-fog-300">
                for {party(leader[0]).name}
                <span className="block text-xs text-fog-500">{leader[1] >= info.majority ? "a majority" : `short of the ${info.majority} majority`}</span>
              </span>
            </div>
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
                    className="absolute inset-y-0 left-0 opacity-20"
                    style={{ background: partyColor(p) }}
                    animate={{ width: `${(n / info.seats) * 100}%` }}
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
        <p className="text-xs leading-relaxed text-fog-500">
          {focusParty ? (
            <button onClick={() => setFocusParty(null)} className="text-voter hover:underline">
              Show all parties
            </button>
          ) : (
            "Click a party to light up only its seats."
          )}
        </p>

        <div className="relative">
          <label htmlFor="seat-search" className="mb-2 block text-xs text-fog-500">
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
                className="absolute inset-x-0 bottom-full z-30 mb-1 overflow-hidden rounded-xl border border-ink-600 bg-ink-850 text-sm shadow-2xl lg:bottom-auto lg:top-full lg:mb-0 lg:mt-1"
              >
                {matches.map((s) => (
                  <li key={s.no}>
                    <Link href={`/${st}/seat/${s.slug}`} className="flex justify-between gap-2 px-3.5 py-2 hover:bg-ink-700">
                      <span className="truncate">{s.name}</span>
                      <span className="shrink-0 text-fog-500">{s.district}</span>
                    </Link>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>
      </aside>

      {footer && (
        <div className="relative z-10 mx-4 mt-6 sm:mx-6 lg:absolute lg:bottom-12 lg:left-10 lg:mx-0 lg:mt-0">{footer}</div>
      )}
    </section>
  );
}

function PinnedSeat({ st, s, year }: { st: StateCode; s: SeatSummary; year: number }) {
  const r = s.results[year];
  return (
    <Link href={`/${st}/seat/${s.slug}`} className="flex min-w-0 flex-1 items-center gap-3">
      <span className="h-10 w-1.5 shrink-0 rounded-full" style={{ background: partyColor(r?.party ?? "") }} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-display text-lg font-bold leading-tight">{s.name}</span>
        <span className="block truncate text-xs text-fog-500">
          {s.district} · {party(r?.party ?? "").short} by {r?.marginPct?.toFixed(1)}% in {year}
        </span>
      </span>
      <span className="shrink-0 rounded-full bg-voter px-3 py-1.5 text-xs font-semibold text-ink-950">Open</span>
    </Link>
  );
}

/** The seat count as one stacked bar with tappable party chips. */
function MobileTally({
  st,
  tally,
  year,
  focusParty,
  setFocusParty,
}: {
  st: StateCode;
  tally: [string, number][];
  year: number;
  focusParty: string | null;
  setFocusParty: (p: string | null) => void;
}) {
  const { seats: total, majority } = STATES[st];
  const [lead, n] = tally[0] ?? ["", 0];
  return (
    <div className="rounded-2xl border border-voter/20 bg-ink-900/80 p-4 backdrop-blur-xl">
      <div className="flex items-baseline justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-4xl font-extrabold tabular" style={{ color: partyColor(lead) }}>
            {n}
          </span>
          <span className="text-sm text-fog-300">{party(lead).short} seats</span>
        </div>
        <span className="text-xs text-fog-500">{n >= majority ? "majority" : `short of ${majority}`} · {year}</span>
      </div>
      <div className="relative mt-3 flex h-3 overflow-hidden rounded-full bg-ink-800">
        {tally.map(([p, k]) => (
          <motion.div
            key={p}
            layout
            className="h-full"
            style={{ background: partyColor(p), opacity: focusParty && focusParty !== p ? 0.25 : 1 }}
            animate={{ width: `${(k / total) * 100}%` }}
          />
        ))}
        <div className="absolute inset-y-0 left-1/2 w-px bg-fog-100/80" title={`${majority} for a majority`} />
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {tally.map(([p, k]) => (
          <button
            key={p}
            onClick={() => setFocusParty(focusParty === p ? null : p)}
            aria-pressed={focusParty === p}
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition ${
              focusParty === p ? "border-fog-100 bg-ink-700" : "border-ink-700"
            } ${focusParty && focusParty !== p ? "opacity-50" : ""}`}
          >
            <span className="h-2 w-2 rounded-full" style={{ background: partyColor(p) }} />
            {party(p).short} <span className="font-mono">{k}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Toggle({ on, onClick, color, children }: { on: boolean; onClick: () => void; color: string; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-2 text-xs font-semibold backdrop-blur transition sm:text-sm ${
        on ? "border-ink-600 bg-ink-800/80 text-fog-100" : "border-ink-700 bg-ink-950/60 text-fog-500"
      }`}
    >
      <span className="h-2 w-2 rounded-full transition" style={{ background: on ? color : "transparent", boxShadow: on ? `0 0 8px ${color}` : undefined, border: `1px solid ${color}` }} />
      {children}
    </button>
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
    <div className="flex shrink-0 rounded-xl border border-ink-600/80 bg-ink-950/70 p-1 backdrop-blur" role="radiogroup">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={String(o.value)}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`relative whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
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
  label,
  map,
  byNo,
  year,
  focusParty,
  hover,
  onHover,
  onSelect,
}: {
  label: string;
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
      aria-label={label}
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
            stroke="#12081b"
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
