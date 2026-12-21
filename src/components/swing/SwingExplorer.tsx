"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { party, partyColor } from "@/lib/parties";
import {
  BLOC_LABEL,
  BLOC_PARTY,
  BLOCS,
  type AllianceMode,
  type Bloc,
  type PollPreset,
  type Scenario,
  type SwingSeat,
  averageShares,
  seatOutcome,
  swingForMajority,
  tally,
} from "@/lib/swing";
import type { SeatSummary } from "@/lib/types";

const SeatMap3D = dynamic(() => import("../map/SeatMap3D"), { ssr: false, loading: () => <div className="h-full animate-pulse rounded-3xl bg-ink-900/50" /> });

const ORDER: Bloc[] = ["NDA", "INDIA", "BSP", "OTHER"];
const colorOf = (b: Bloc) => (b === "OTHER" ? "#8A7383" : partyColor(BLOC_PARTY[b]));

const PRESETS: { label: string; note: string; sc: Scenario }[] = [
  { label: "2022 as it was", note: "The 2022 alliances, no swing", sc: { mode: "2022", toNda: 0, toBsp: 0 } },
  { label: "Today's alliances", note: "RLD and SBSP with the NDA, Congress with the SP", sc: { mode: "today", toNda: 0, toBsp: 0 } },
  { label: "Close race", note: "Four points from the NDA to the SP side", sc: { mode: "today", toNda: -4, toBsp: 0 } },
  { label: "SP wave", note: "Eight points to the SP side", sc: { mode: "today", toNda: -8, toBsp: 0 } },
  { label: "BSP revival", note: "BSP up six, from both big blocs", sc: { mode: "today", toNda: 0, toBsp: 6 } },
];

let webgl: boolean | null = null;
const hasWebGL = () => {
  if (webgl !== null) return webgl;
  try {
    const gl = document.createElement("canvas").getContext("webgl2") as WebGL2RenderingContext | null;
    webgl = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webgl = false;
  }
  return webgl;
};
const noop = () => () => {};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export default function SwingExplorer({
  seats,
  summaries,
  polls,
  base: base22,
  pollsUrl,
}: {
  seats: SwingSeat[];
  summaries: SeatSummary[];
  polls: PollPreset[];
  /** Statewide 2022 vote shares in today's alliances. */
  base: { nda: number; sp: number; bsp: number };
  pollsUrl: string;
}) {
  const router = useRouter();
  const reduced = useReducedMotion() ?? false;
  const gl = useSyncExternalStore(noop, hasWebGL, () => true);
  const [sc, setSc] = useState<Scenario>({ mode: "today", toNda: 0, toBsp: 0 });
  // The hover card's position is worked out when the pointer moves, flipping left near the right edge.
  const [hover, setHover] = useState<{ no: number; left: number; top: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const onHover = (no: number | null, x = 0, y = 0) => {
    if (no == null) return setHover(null);
    const w = box.current?.clientWidth ?? 9999;
    const h = box.current?.clientHeight ?? 9999;
    setHover({ no, left: x + 272 > w ? x - 256 : x + 16, top: Math.min(y + 16, h - 190) });
  };

  const outcomes = useMemo(() => seats.map((s) => seatOutcome(s, sc)), [seats, sc]);
  const t = tally(outcomes);
  const avg = averageShares(outcomes);
  const base = useMemo(() => seats.map((s) => seatOutcome(s, { mode: "2022", toNda: 0, toBsp: 0 })), [seats]);
  const flips = outcomes
    .map((o, i) => ({ o, s: seats[i], was: base[i] }))
    .filter((x) => x.o.bloc !== x.was.bloc)
    .sort((a, b) => a.o.margin - b.o.margin);
  const needIndia = useMemo(() => swingForMajority(seats, sc.mode, "INDIA", sc.toBsp), [seats, sc.mode, sc.toBsp]);
  const needNda = useMemo(() => swingForMajority(seats, sc.mode, "NDA", sc.toBsp), [seats, sc.mode, sc.toBsp]);

  const mapSeats: SeatSummary[] = useMemo(
    () =>
      summaries.map((s, i) => ({
        ...s,
        results: { 2027: { party: outcomes[i].party, winner: BLOC_LABEL[outcomes[i].bloc], marginPct: outcomes[i].margin, runnerUp: null } },
      })),
    [summaries, outcomes],
  );

  const hs = hover ? seats.find((s) => s.no === hover.no) : null;
  const ho = hover ? outcomes.find((o) => o.no === hover.no) : null;

  return (
    <div data-place="sangam" className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
        <aside className="space-y-6">
          <div>
            <p className="gilded w-fit font-poster text-5xl">हवा का रुख</p>
            <h2 className="font-display text-4xl font-extrabold tracking-tight">Build your own 2027</h2>
            <p className="mt-3 text-fog-300">
              Start from each seat&apos;s 2022 vote, pick the alliances, then move votes between the blocs. Every seat is
              recounted as you drag.
            </p>
          </div>

          <div className="rounded-2xl border border-ink-700/70 bg-ink-900/80 p-5 backdrop-blur-md">
            <Tally t={t} />
            <p className="mt-3 text-xs text-fog-500">
              {flips.length} seat{flips.length === 1 ? "" : "s"} change bloc compared with 2022. Average vote per seat: NDA{" "}
              {avg.NDA.toFixed(1)}%, SP side {avg.INDIA.toFixed(1)}%, BSP {avg.BSP.toFixed(1)}%.
            </p>
          </div>

          <div className="space-y-5 rounded-2xl border border-ink-700/70 bg-ink-900/80 p-5 backdrop-blur-md">
            <div>
              <div className="mb-2 text-sm font-semibold">Alliances</div>
              <div className="grid grid-cols-2 gap-2">
                {(["2022", "today"] as AllianceMode[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => setSc({ ...sc, mode: m })}
                    aria-pressed={sc.mode === m}
                    className={`rounded-xl border px-3 py-2 text-left text-sm transition ${
                      sc.mode === m ? "border-voter/60 bg-voter/10" : "border-ink-700 hover:border-ink-600"
                    }`}
                  >
                    <div className="font-semibold">{m === "2022" ? "As in 2022" : "As today"}</div>
                    <div className="text-[11px] text-fog-500">
                      {m === "2022" ? "RLD and SBSP with the SP" : "RLD and SBSP with the NDA, INC with the SP"}
                    </div>
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-fog-500">
                Allies&apos; 2022 votes are assumed to move with them. NDA: {BLOCS[sc.mode].NDA.filter((p) => p !== "ADAL").map((p) => party(p).short).join(", ")}. SP side:{" "}
                {BLOCS[sc.mode].INDIA.filter((p) => p.length < 8).map((p) => party(p).short).join(", ")}.
              </p>
            </div>

            <Slider
              label="Swing between NDA and SP side"
              value={sc.toNda}
              min={-15}
              max={15}
              left={{ text: "to SP side", color: partyColor("SP") }}
              right={{ text: "to NDA", color: partyColor("BJP") }}
              onChange={(v) => setSc({ ...sc, toNda: v })}
            />
            <Slider
              label="BSP gains or loses"
              value={sc.toBsp}
              min={-10}
              max={15}
              left={{ text: "BSP loses", color: "#8A7383" }}
              right={{ text: "BSP gains", color: partyColor("BSP") }}
              onChange={(v) => setSc({ ...sc, toBsp: v })}
            />

            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  title={p.note}
                  onClick={() => setSc(p.sc)}
                  className="rounded-full border border-ink-600 px-3 py-1 text-xs text-fog-300 hover:border-voter hover:text-fog-100"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <Need
                label={needNda !== null && needNda > 0 ? "NDA needs for 202" : "NDA holds 202 until"}
                value={needNda}
                color={partyColor("BJP")}
              />
              <Need
                label={needIndia !== null && needIndia < 0 ? "SP side needs for 202" : "SP side holds 202 until"}
                value={needIndia}
                color={partyColor("SP")}
              />
            </div>
          </div>
        </aside>

        <section className="space-y-6">
          <div className="relative h-[44svh] min-h-[320px] overflow-hidden rounded-3xl border border-ink-700/60 bg-ink-950/40 sm:h-[60svh] sm:min-h-[420px] lg:h-[calc(100svh-150px)]" ref={box} onMouseLeave={() => setHover(null)}>
            {gl ? (
              <SeatMap3D
                seats={mapSeats}
                year={2027}
                mode="battleground"
                focusParty={null}
                hovered={hover?.no ?? null}
                onHover={onHover}
                onSelect={(no) => router.push(`/seat/${seats.find((s) => s.no === no)!.slug}`)}
                reducedMotion={reduced}
                showRivers
                showCities={false}
              />
            ) : (
              <p className="p-6 text-fog-500">The 3D map needs WebGL, which this browser does not offer.</p>
            )}
            <div className="pointer-events-none absolute left-4 top-4 rounded-xl bg-ink-950/70 px-3 py-2 text-xs text-fog-300 backdrop-blur">
              Taller columns are closer contests. Tap or click a seat to open it.
            </div>
            <AnimatePresence>
              {hs && ho && hover && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="pointer-events-none absolute z-10 w-60 rounded-xl border border-voter/30 bg-ink-900/95 p-3 text-sm shadow-2xl"
                  style={{ left: hover.left, top: hover.top }}
                >
                  <div className="font-display font-bold">{hs.name}</div>
                  <div className="text-xs text-fog-500">
                    {hs.district} · won by {party(hs.won).short} in 2022
                  </div>
                  <ul className="mt-2 space-y-1">
                    {ORDER.filter((b) => ho.shares[b] > 0.5).map((b) => (
                      <li key={b} className="flex items-center gap-2 text-xs">
                        <span className="h-2 w-2 rounded-full" style={{ background: colorOf(b) }} />
                        <span className={b === ho.bloc ? "font-semibold" : "text-fog-300"}>{BLOC_LABEL[b]}</span>
                        <span className="ml-auto font-mono">{ho.shares[b].toFixed(1)}%</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {polls.length > 0 && (
            <PollPanel
              polls={polls}
              base={base22}
              url={pollsUrl}
              seatsFor={(p) => tally(seats.map((x) => seatOutcome(x, { mode: "today", toNda: clamp(p.toNda, -15, 15), toBsp: clamp(p.toBsp, -10, 15) })))}
              onLoad={(p) => setSc({ mode: "today", toNda: clamp(p.toNda, -15, 15), toBsp: clamp(p.toBsp, -10, 15) })}
            />
          )}

          <div className="rounded-2xl border border-ink-700/70 bg-ink-900/80 p-5 backdrop-blur-md">
            <h2 className="font-display text-xl font-bold">Seats that change bloc</h2>
            <p className="mb-3 text-sm text-fog-500">Compared with how they voted in 2022, closest first.</p>
            {flips.length === 0 ? (
              <p className="text-sm text-fog-500">None yet. Move a slider.</p>
            ) : (
              <ul className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2 xl:grid-cols-3">
                {flips.slice(0, 30).map(({ o, s, was }) => (
                  <li key={s.no}>
                    <Link href={`/seat/${s.slug}`} className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-ink-800">
                      <span className="truncate">{s.name}</span>
                      <span className="ml-auto shrink-0 text-xs" style={{ color: colorOf(was.bloc) }}>
                        {BLOC_LABEL[was.bloc]}
                      </span>
                      <span className="text-fog-500">→</span>
                      <span className="shrink-0 text-xs font-semibold" style={{ color: colorOf(o.bloc) }}>
                        {BLOC_LABEL[o.bloc]}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {flips.length > 30 && <p className="mt-2 text-xs text-fog-500">and {flips.length - 30} more.</p>}
          </div>
          {/* On phones the controls and the map don't fit on one screen, so keep the count in view while dragging. */}
          <div className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-30 grid grid-cols-4 gap-1 rounded-2xl border border-ink-700 bg-ink-950/90 px-2 py-2 text-center shadow-2xl backdrop-blur-md lg:hidden">
            {ORDER.map((b) => (
              <div key={b}>
                <div className="font-display text-lg font-bold tabular" style={{ color: colorOf(b) }}>
                  {t[b]}
                </div>
                <div className="text-[10px] text-fog-500">{BLOC_LABEL[b]}</div>
              </div>
            ))}
          </div>
          <p className="pb-20 text-xs leading-relaxed text-fog-500 lg:pb-0">
            How this works: a uniform swing adds the same number of points to a bloc in every seat and takes them from the other.
            Real elections swing unevenly, so treat this as a way to see how sensitive the seats are, not as a forecast.
          </p>
        </section>
      </div>
    </div>
  );
}

function Tally({ t }: { t: Record<Bloc, number> }) {
  const lead = ORDER.reduce((a, b) => (t[b] > t[a] ? b : a));
  return (
    <div>
      <div className="flex items-baseline gap-3">
        <motion.span key={`${lead}-${t[lead]}`} initial={{ y: 6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="font-display text-6xl font-extrabold tabular" style={{ color: colorOf(lead) }}>
          {t[lead]}
        </motion.span>
        <span className="text-sm text-fog-300">
          seats for the {BLOC_LABEL[lead]}
          <span className="block text-xs text-fog-500">{t[lead] >= 202 ? "a majority" : `short of 202 by ${202 - t[lead]}`}</span>
        </span>
      </div>
      <div className="relative mt-4 flex h-4 overflow-hidden rounded-full bg-ink-800">
        {ORDER.map((b) => (
          <motion.div key={b} animate={{ width: `${(t[b] / 403) * 100}%` }} transition={{ type: "spring", stiffness: 260, damping: 32 }} style={{ background: colorOf(b) }} />
        ))}
        <div className="absolute inset-y-[-3px] left-1/2 w-0.5 bg-fog-100" title="202-seat majority" />
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2 text-center">
        {ORDER.map((b) => (
          <div key={b}>
            <div className="font-display text-xl font-bold tabular" style={{ color: colorOf(b) }}>
              {t[b]}
            </div>
            <div className="text-[11px] text-fog-500">{BLOC_LABEL[b]}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  left,
  right,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  left: { text: string; color: string };
  right: { text: string; color: string };
  onChange: (v: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  const zero = ((0 - min) / (max - min)) * 100;
  return (
    <label className="block">
      <div className="mb-2 flex items-baseline justify-between text-sm">
        <span className="font-semibold">{label}</span>
        <span className="font-display font-semibold tabular" style={{ color: value === 0 ? undefined : value > 0 ? right.color : left.color }}>
          {value === 0 ? "none" : `${Math.abs(value).toFixed(1)} pts ${value > 0 ? right.text : left.text}`}
        </span>
      </div>
      <div className="relative h-8">
        <div className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-ink-800" />
        <div
          className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full"
          style={{
            left: `${Math.min(pct, zero)}%`,
            width: `${Math.abs(pct - zero)}%`,
            background: value >= 0 ? right.color : left.color,
          }}
        />
        <div className="absolute top-1/2 h-4 w-px -translate-y-1/2 bg-fog-500" style={{ left: `${zero}%` }} />
        <input
          type="range"
          min={min}
          max={max}
          step={0.5}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="swing-range absolute inset-0 w-full"
          aria-label={label}
        />
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-fog-500">
        <span>← {left.text}</span>
        <span>{right.text} →</span>
      </div>
    </label>
  );
}

function Need({ label, value, color }: { label: string; value: number | null; color: string }) {
  return (
    <div className="rounded-xl bg-ink-950/60 p-3">
      <div className="text-fog-500">{label}</div>
      <div className="mt-1 font-display text-lg font-bold" style={{ color }}>
        {value === null ? "out of reach" : value === 0 ? "no swing" : `${Math.abs(value).toFixed(1)} pts`}
      </div>
      <div className="text-[11px] text-fog-500">{value === null || value === 0 ? "\u00a0" : value < 0 ? "swing to the SP side" : "swing to the NDA"}
      </div>
    </div>
  );
}

/** The published polls as a lead-over-time chart, each one loadable into the sliders. */
function PollPanel({
  polls,
  base,
  url,
  seatsFor,
  onLoad,
}: {
  polls: PollPreset[];
  base: { nda: number; sp: number; bsp: number };
  url: string;
  seatsFor: (p: PollPreset) => Record<Bloc, number>;
  onLoad: (p: PollPreset) => void;
}) {
  const W = 640;
  const H = 180;
  const pad = { l: 44, r: 16, t: 16, b: 28 };
  const leads = polls.map((p) => p.nda - p.sp);
  const baseLead = base.nda - base.sp;
  const lo = Math.min(-5, ...leads, baseLead) - 2;
  const hi = Math.max(5, ...leads, baseLead) + 2;
  const t0 = Math.min(...polls.map((p) => p.time));
  const t1 = Math.max(...polls.map((p) => p.time));
  const x = (t: number) => pad.l + (t1 === t0 ? 0.5 : (t - t0) / (t1 - t0)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + ((hi - v) / (hi - lo)) * (H - pad.t - pad.b);
  const ticks = [-10, -5, 0, 5, 10, 15, 20].filter((v) => v > lo && v < hi);
  const nda = partyColor("BJP");
  const sp = partyColor("SP");
  return (
    <div className="rounded-2xl border border-ink-700/70 bg-ink-900/80 p-5 backdrop-blur-md">
      <h2 className="font-display text-xl font-bold">What the polls imply</h2>
      <p className="mb-3 text-sm text-fog-500">
        The NDA&apos;s lead over the SP side in each published vote-share poll. The dashed line is the 2022 result in today&apos;s
        alliances, a {baseLead.toFixed(1)}-point NDA lead. Load a poll to see the seats it implies here.
      </p>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="NDA lead over the SP side in each opinion poll">
        {ticks.map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke={v === 0 ? "#74596a" : "#3a2049"} strokeWidth={v === 0 ? 1.2 : 1} />
            <text x={pad.l - 8} y={y(v) + 4} textAnchor="end" fontSize={11} fill="#b0948a">
              {v > 0 ? `+${v}` : v}
            </text>
          </g>
        ))}
        <text x={W - pad.r} y={y(0) - 6} textAnchor="end" fontSize={10.5} fill="#b0948a">
          NDA ahead ↑
        </text>
        <text x={W - pad.r} y={y(0) + 14} textAnchor="end" fontSize={10.5} fill="#b0948a">
          SP side ahead ↓
        </text>
        <text x={W - pad.r} y={y(baseLead) - 6} textAnchor="end" fontSize={10.5} fill="#f2b83b">
          2022 result
        </text>
        {[polls[0], polls.at(-1)!].map((p, i) => (
          <text key={i} x={x(p.time)} y={H - 6} textAnchor={i ? "end" : "start"} fontSize={11} fill="#b0948a">
            {p.date}
          </text>
        ))}
        <line x1={pad.l} x2={W - pad.r} y1={y(baseLead)} y2={y(baseLead)} stroke="#f2b83b" strokeDasharray="5 5" />
        {polls.length > 1 && (
          <polyline
            points={polls.map((p) => `${x(p.time)},${y(p.nda - p.sp)}`).join(" ")}
            fill="none"
            stroke="#e6d2b8"
            strokeOpacity={0.35}
          />
        )}
        {polls.map((p) => {
          const lead = p.nda - p.sp;
          return (
            <g key={`${p.pollster}-${p.date}`} className="cursor-pointer" onClick={() => onLoad(p)}>
              <circle cx={x(p.time)} cy={y(lead)} r={7} fill={lead >= 0 ? nda : sp} stroke="#12081b" strokeWidth={2} />
              <title>{`${p.pollster}, ${p.date}: NDA ${p.nda}%, SP side ${p.sp}%`}</title>
            </g>
          );
        })}
      </svg>
      <ul className="mt-3 divide-y divide-ink-800 text-sm">
        {[...polls].reverse().map((p) => {
          const t = seatsFor(p);
          return (
            <li key={`${p.pollster}-${p.date}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2">
              <span className="min-w-[150px] font-semibold">{p.pollster}</span>
              <span className="text-xs text-fog-500">{p.date}</span>
              <span className="text-xs">
                <span style={{ color: nda }}>NDA {p.nda}%</span> · <span style={{ color: sp }}>SP side {p.sp}%</span>
                {p.bsp != null && <span className="text-fog-500"> · BSP {p.bsp}%</span>}
              </span>
              <span className="ml-auto text-right text-xs text-fog-300">
                {p.own && (
                  <span className="mr-3">
                    their seats: <b style={{ color: nda }}>{p.own.nda}</b>–<b style={{ color: sp }}>{p.own.sp}</b>
                  </span>
                )}
                this model: <b style={{ color: nda }}>{t.NDA}</b>–<b style={{ color: sp }}>{t.INDIA}</b>
              </span>
              <button onClick={() => onLoad(p)} className="rounded-full border border-ink-600 px-3 py-0.5 text-xs hover:border-voter">
                Load
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-[11px] text-fog-500">
        Polls as listed in{" "}
        <a href={url} className="underline" target="_blank" rel="noopener noreferrer">
          Wikipedia&apos;s table
        </a>
        , each citing its pollster. &ldquo;This model&rdquo; applies each poll&apos;s swing evenly to every seat. Pollsters model seats
        region by region, so their own projections can differ a lot: the gap is a measure of how much depends on where the votes
        move, not just how many.
      </p>
    </div>
  );
}
