"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { getMySeat, subscribeMySeat } from "@/lib/locate";
import { party, partyColor } from "@/lib/parties";
import { STATES, type StateCode } from "@/lib/states";

export type StorySeat = {
  no: number;
  slug: string;
  name: string;
  d: string;
  cx: number;
  cy: number;
  winners: string[];
  marginPct: (number | null)[];
};

export type StoryStep = {
  id: string;
  place: string;
  /** The chapter shown on the progress rail. */
  chapter: string;
  /** Index into the three elections: 0 = 2012, 1 = 2017, 2 = 2022. */
  year: 0 | 1 | 2;
  mode: "blank" | "winners" | "flips" | "close" | "focus";
  /** "chart" flies every seat off the map into a half circle of seats. */
  layout?: "map" | "chart";
  focus?: string[];
  /** Seats to zoom the map to. */
  zoom?: number[];
  /** Seats to call out by name on the map. */
  labels?: { no: number; text: string }[];
  counter?: { value: string; label: string; color?: string };
};

const YEARS = [2012, 2017, 2022];
const DIM = "#2a1639";
const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";

/** A party's place in the half circle, left to right; anyone unlisted sits with the independents. */
const rank = (order: string[], p: string) => {
  const i = order.indexOf(p);
  return i === -1 ? order.indexOf("IND") : i;
};
/** Fewer rows for a smaller house, so the dots stay large. */
const rowsFor = (n: number) => (n > 300 ? 11 : n > 100 ? 7 : n > 55 ? 5 : 4);

/** Positions for n seats in a parliament-style half circle of radius 1, filled row by row from the inside. */
function hemicycle(n: number, rows: number) {
  const r0 = 0.36;
  const radii = Array.from({ length: rows }, (_, i) => r0 + ((1 - r0) * i) / (rows - 1));
  const total = radii.reduce((a, r) => a + r, 0);
  const counts = radii.map((r) => Math.round((n * r) / total));
  counts[rows - 1] += n - counts.reduce((a, c) => a + c, 0);
  const pts: { x: number; y: number; a: number }[] = [];
  radii.forEach((r, i) => {
    for (let k = 0; k < counts[i]; k++) {
      const a = Math.PI * (1 - k / (counts[i] - 1));
      pts.push({ x: Math.cos(a) * r, y: -Math.sin(a) * r, a });
    }
  });
  // Seat order follows the angle, so each party gets a wedge.
  return pts.sort((p, q) => q.a - p.a);
}

/** A viewBox around the given seats' centres, padded and stretched to the map's shape. */
function frame(seats: StorySeat[], nos: number[] | undefined, W: number, H: number) {
  const pts = nos?.length ? seats.filter((s) => nos.includes(s.no)) : [];
  if (!pts.length) return [0, 0, W, H];
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const s of pts) [x0, y0, x1, y1] = [Math.min(x0, s.cx), Math.min(y0, s.cy), Math.max(x1, s.cx), Math.max(y1, s.cy)];
  const pad = 70;
  let w = Math.max(x1 - x0 + pad * 2, W * 0.3);
  let h = Math.max(y1 - y0 + pad * 2, H * 0.3);
  if (w / h > W / H) h = (w * H) / W;
  else w = (h * W) / H;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  return [Math.min(Math.max(cx - w / 2, 0), W - w), Math.min(Math.max(cy - h / 2, 0), H - h), w, h];
}

export default function StoryScroll({
  st,
  seats,
  steps,
  children,
  width: W,
  height: H,
}: {
  st: StateCode;
  seats: StorySeat[];
  steps: StoryStep[];
  /** One rendered text card per step, in the same order. */
  children: React.ReactNode[];
  width: number;
  height: number;
}) {
  const info = STATES[st];
  const reduced = useReducedMotion() ?? false;
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const step = steps[active];
  const chart = step.layout === "chart";
  const mine = useSyncExternalStore(subscribeMySeat, () => getMySeat(st), () => null);
  const my = seats.find((s) => s.slug === mine) ?? null;

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const fillOf = (s: StorySeat) => {
    const y = step.year;
    const w = s.winners[y];
    switch (step.mode) {
      case "blank":
        return DIM;
      case "flips":
        return y > 0 && s.winners[y - 1] !== w ? partyColor(w) : DIM;
      case "close":
        return (s.marginPct[y] ?? 99) < 5 ? partyColor(w) : DIM;
      case "focus":
        return step.focus?.includes(w) ? partyColor(w) : DIM;
      default:
        return partyColor(w);
    }
  };

  const rows = rowsFor(seats.length);
  const dots = useMemo(() => hemicycle(seats.length, rows), [seats.length, rows]);
  const dotR = 0.22 / (rows - 1);
  // Where each seat sits in the half circle for each year: index in the party-sorted order.
  const slot = useMemo(
    () =>
      YEARS.map((_, y) => {
        const order = [...seats].sort((a, b) => rank(info.hemicycle, a.winners[y]) - rank(info.hemicycle, b.winners[y]) || a.no - b.no);
        return new Map(order.map((s, i) => [s.no, i]));
      }),
    [seats, info.hemicycle],
  );
  const R = W * 0.46;
  const base = { x: W / 2, y: H * 0.93 };

  const tally = useMemo(() => {
    const t: Record<string, number> = {};
    for (const s of seats) t[s.winners[step.year]] = (t[s.winners[step.year]] ?? 0) + 1;
    return Object.entries(t)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
  }, [seats, step.year]);

  const vb = chart ? [0, 0, W, H] : frame(seats, step.zoom, W, H);
  const k = vb[2] / W; // label and line sizes stay the same on screen when zoomed
  const labels = chart ? [] : (step.labels ?? []).filter((l) => l.no !== my?.no);
  const chapters = [...new Set(steps.map((s) => s.chapter))];
  const goTo = (chapter: string) => {
    const i = steps.findIndex((s) => s.chapter === chapter);
    refs.current[i]?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
  };

  return (
    <div className="relative mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-[minmax(0,440px)_1fr] lg:gap-14">
      {/* The graphic: pinned while the story scrolls past it. */}
      <div className="sticky top-[72px] z-10 order-1 h-[46svh] lg:order-2 lg:top-[96px] lg:h-[calc(100svh-150px)]">
        <div className="flex h-full flex-col gap-2 rounded-3xl border border-ink-700/60 bg-ink-950/55 p-3 backdrop-blur-sm sm:p-5">
          <nav aria-label="Chapters" className="flex gap-1">
            {chapters.map((c) => {
              const on = c === step.chapter;
              const done = chapters.indexOf(c) < chapters.indexOf(step.chapter);
              return (
                <button key={c} onClick={() => goTo(c)} className="group flex-1 text-left" aria-current={on ? "step" : undefined}>
                  <div className={`h-1 rounded-full transition-colors duration-500 ${on ? "bg-voter" : done ? "bg-voter/40" : "bg-ink-700"}`} />
                  <div className={`mt-1 text-[10px] sm:text-xs ${on ? "text-fog-100" : "text-fog-500 group-hover:text-fog-300"}`}>{c}</div>
                </button>
              );
            })}
          </nav>

          <div className="flex items-baseline justify-between gap-3">
            <AnimatePresence mode="wait">
              <motion.span
                key={YEARS[step.year]}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="font-display text-4xl font-extrabold tabular text-fog-100 sm:text-6xl"
              >
                {YEARS[step.year]}
              </motion.span>
            </AnimatePresence>
            <AnimatePresence mode="wait">
              {step.counter && (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-right"
                >
                  <div className="font-display text-3xl font-extrabold tabular sm:text-5xl" style={{ color: step.counter.color ?? "#f2b83b" }}>
                    {step.counter.value}
                  </div>
                  <div className="max-w-[220px] text-[11px] leading-snug text-fog-500 sm:text-xs">{step.counter.label}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <motion.svg
            viewBox={`0 0 ${W} ${H}`}
            animate={{ viewBox: vb.join(" ") }}
            transition={{ duration: reduced ? 0 : 1.2, ease: [0.65, 0, 0.35, 1] }}
            className="min-h-0 w-full flex-1"
            role="img"
            aria-label={chart ? `${info.short}'s ${info.seats} seats as a half circle, grouped by party` : `Map of ${info.short}'s seats`}
          >
            <defs>
              <filter id="story-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation={6 * k} />
              </filter>
            </defs>
            <g style={{ opacity: chart ? 0.06 : 1, transition: reduced ? undefined : "opacity 0.8s ease" }}>
              {seats.map((s) => (
                <path key={s.no} d={s.d} fill={fillOf(s)} stroke="#12081b" strokeWidth={0.7 * k} style={{ transition: "fill 0.9s ease" }} />
              ))}
            </g>

            {/* Each seat as a dot: hidden on its own patch of the map, flying to its place in the half circle. */}
            <g aria-hidden style={{ pointerEvents: "none" }}>
              {seats.map((s) => {
                const i = slot[step.year].get(s.no)!;
                const p = dots[i];
                const x = chart ? base.x + p.x * R : s.cx;
                const y = chart ? base.y + p.y * R : s.cy;
                const delay = reduced ? 0 : chart ? (i % 60) * 8 : ((s.no * 37) % 60) * 6;
                return (
                  <circle
                    key={s.no}
                    r={chart ? R * dotR : 3}
                    fill={fillOf(s)}
                    style={{
                      transform: `translate(${x}px, ${y}px)`,
                      opacity: chart ? 1 : 0,
                      transition: reduced
                        ? undefined
                        : `transform 1.1s ${EASE} ${delay}ms, r 1.1s ${EASE} ${delay}ms, opacity 0.5s ease ${chart ? 0 : 700}ms, fill 0.8s ease`,
                    }}
                  />
                );
              })}
              {chart && (
                <text x={base.x} y={base.y - R * 0.12} textAnchor="middle" fontSize={R * 0.16} fontWeight={800} fill="#fbf1e3" fontFamily="var(--font-display)">
                  {info.seats}
                </text>
              )}
              {chart && (
                <line x1={base.x} x2={base.x} y1={base.y - R * 1.04} y2={base.y - R * 0.3} stroke="#fbf1e3" strokeOpacity={0.5} strokeDasharray="6 6" />
              )}
              {chart && (
                <text x={base.x} y={base.y - R * 1.07} textAnchor="middle" fontSize={20} fill="#b0948a">
                  {info.majority} for a majority
                </text>
              )}
            </g>

            {/* Named seats for this step. */}
            {labels.map((l) => {
              const s = seats.find((x) => x.no === l.no)!;
              return <Callout key={`${step.id}-${l.no}`} x={s.cx} y={s.cy} k={k} text={l.text} />;
            })}

            {/* The reader's own seat, followed through every step. */}
            {my && (
              <g style={{ pointerEvents: "none" }}>
                {chart ? (
                  <circle
                    r={R * dotR * 1.8}
                    fill="none"
                    stroke="#fbf1e3"
                    strokeWidth={3}
                    style={{
                      transform: `translate(${base.x + dots[slot[step.year].get(my.no)!].x * R}px, ${base.y + dots[slot[step.year].get(my.no)!].y * R}px)`,
                      transition: reduced ? undefined : `transform 1.1s ${EASE}`,
                    }}
                  />
                ) : (
                  <>
                    <circle cx={my.cx} cy={my.cy} r={14 * k} fill="#fbf1e3" opacity={0.35} filter="url(#story-glow)" />
                    <circle cx={my.cx} cy={my.cy} r={5 * k} fill="#fbf1e3" stroke="#12081b" strokeWidth={2 * k} />
                    <Callout x={my.cx} y={my.cy} k={k} text={`★ ${my.name}`} strong />
                  </>
                )}
              </g>
            )}
          </motion.svg>

          {my && <MySeatLine seat={my} year={step.year} />}

          <div className="flex items-end gap-4">
            <ul className="grid flex-1 grid-cols-2 gap-x-4 gap-y-1 pb-1 text-[11px] sm:grid-cols-4 sm:text-sm">
              {tally.map(([p, n]) => (
                <li key={p} className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: partyColor(p) }} />
                  <span className="truncate text-fog-300">{party(p).short}</span>
                  <span className="ml-auto font-mono tabular text-fog-100 sm:ml-1">{n}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* The text: one card per step, each tall enough to hold the graphic for a while. */}
      <div className="relative z-20 order-2 lg:order-1">
        {children.map((card, i) => (
          <div
            key={steps[i].id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            data-step={i}
            data-place={steps[i].place}
            className="flex min-h-[85svh] items-end pb-[4svh] first:pt-4 lg:items-center lg:py-10"
          >
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ amount: 0.4 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className={`w-full rounded-3xl border p-5 text-[15px] backdrop-blur-xl sm:p-8 sm:text-base transition-colors duration-500 ${
                i === active ? "border-voter/40 bg-ink-900/85" : "border-ink-700/50 bg-ink-900/60"
              }`}
            >
              {card}
            </motion.div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** A label pinned to a seat: a dot, a short leader line and the text, sized to stay readable when zoomed. */
function Callout({ x, y, k, text, strong = false }: { x: number; y: number; k: number; text: string; strong?: boolean }) {
  const fs = (strong ? 22 : 20) * k;
  const dy = -32 * k;
  return (
    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} style={{ pointerEvents: "none" }}>
      {!strong && <circle cx={x} cy={y} r={4 * k} fill="#fbf1e3" stroke="#12081b" strokeWidth={1.5 * k} />}
      <line x1={x} y1={y - 5 * k} x2={x} y2={y + dy + 6 * k} stroke="#fbf1e3" strokeWidth={1.2 * k} />
      <text
        x={x}
        y={y + dy}
        textAnchor="middle"
        fontSize={fs}
        fontWeight={strong ? 800 : 600}
        fill={strong ? "#f2b83b" : "#fbf1e3"}
        stroke="#12081b"
        strokeWidth={4 * k}
        paintOrder="stroke"
        fontFamily="var(--font-display)"
      >
        {text}
      </text>
    </motion.g>
  );
}

function MySeatLine({ seat, year }: { seat: StorySeat; year: number }) {
  const w = seat.winners[year];
  const before = year > 0 ? seat.winners[year - 1] : null;
  const m = seat.marginPct[year];
  const verb = before && before !== w ? `flipped from the ${party(before).short} to the ${party(w).short}` : `went ${party(w).short}`;
  return (
    <p className="text-xs text-fog-300 sm:text-sm">
      <span className="text-voter">★ Your seat, {seat.name}:</span> {verb} in {YEARS[year]}
      {m != null && `, by ${m.toFixed(1)}%`}.
    </p>
  );
}
