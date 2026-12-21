"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { party, partyColor } from "@/lib/parties";

export type StorySeat = { no: number; d: string; winners: string[]; marginPct: (number | null)[] };

export type StoryStep = {
  id: string;
  place: string;
  /** Index into the three elections: 0 = 2012, 1 = 2017, 2 = 2022. */
  year: 0 | 1 | 2;
  mode: "blank" | "winners" | "flips" | "close" | "focus";
  focus?: string[];
  counter?: { value: string; label: string; color?: string };
};

const YEARS = [2012, 2017, 2022];
const DIM = "#2a1639";

// Seats in the hemicycle run left to right roughly from the SP's side to the BJP's.
const ORDER = ["SP", "INC", "RLD", "PECP", "QED", "AIMIM", "NCP", "IEMC", "BSP", "IND", "JDL", "SBSP", "NINSHAD", "AD", "ADAL", "ADS", "BJP"];
const rank = (p: string) => {
  const i = ORDER.indexOf(p);
  return i === -1 ? ORDER.indexOf("IND") : i;
};

/** Positions for 403 seats in a parliament-style half circle, filled row by row from the inside. */
function hemicycle(n: number, rows = 11) {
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

export default function StoryScroll({
  seats,
  steps,
  children,
  width,
  height,
}: {
  seats: StorySeat[];
  steps: StoryStep[];
  /** One rendered text card per step, in the same order. */
  children: React.ReactNode[];
  width: number;
  height: number;
}) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const step = steps[active];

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

  const dots = useMemo(() => hemicycle(seats.length), [seats.length]);
  const ordered = useMemo(
    () => YEARS.map((_, y) => [...seats].sort((a, b) => rank(a.winners[y]) - rank(b.winners[y]) || a.no - b.no)),
    [seats],
  );

  const tally = useMemo(() => {
    const t: Record<string, number> = {};
    for (const s of seats) t[s.winners[step.year]] = (t[s.winners[step.year]] ?? 0) + 1;
    return Object.entries(t)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
  }, [seats, step.year]);

  return (
    <div className="relative mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-[minmax(0,440px)_1fr] lg:gap-14">
      {/* The graphic: pinned while the story scrolls past it. */}
      <div className="sticky top-[72px] z-10 order-1 h-[44svh] lg:order-2 lg:top-[96px] lg:h-[calc(100svh-150px)]">
        <div className="flex h-full flex-col gap-2 rounded-3xl border border-ink-700/60 bg-ink-950/55 p-3 backdrop-blur-sm sm:p-5">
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

          <svg viewBox={`0 0 ${width} ${height}`} className="min-h-0 w-full flex-1" role="img" aria-label="Map of UP's seats">
            {seats.map((s) => (
              <path key={s.no} d={s.d} fill={fillOf(s)} stroke="#12081b" strokeWidth={0.7} style={{ transition: "fill 0.9s ease" }} />
            ))}
          </svg>
          <div className="flex items-end gap-4">
            <svg viewBox="-1.05 -1.05 2.1 1.12" className="hidden w-[46%] max-w-[260px] shrink-0 sm:block" role="img" aria-label="Assembly seats by party">
              {ordered[step.year].map((s, i) => (
                <circle
                  key={s.no}
                  cx={dots[i].x}
                  cy={dots[i].y}
                  r={0.024}
                  fill={fillOf(s)}
                  style={{ transition: `fill 0.8s ease ${(i % 40) * 6}ms` }}
                />
              ))}
              <text x={0} y={-0.06} textAnchor="middle" fontSize={0.18} fontWeight={800} fill="#fbf1e3" fontFamily="var(--font-display)">
                403
              </text>
            </svg>
            <ul className="grid flex-1 grid-cols-2 gap-x-4 gap-y-1 pb-1 text-[11px] sm:text-sm">
              {tally.map(([p, n]) => (
                <li key={p} className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: partyColor(p) }} />
                  <span className="truncate text-fog-300">{party(p).short}</span>
                  <span className="ml-auto font-mono tabular text-fog-100">{n}</span>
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
