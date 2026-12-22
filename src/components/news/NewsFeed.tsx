"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { party, partyColor } from "@/lib/parties";
import { STATES, type StateCode } from "@/lib/states";
import type { Article } from "@/lib/news";

const fmt = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

const PAGE = 30;

export default function NewsFeed({
  st,
  articles,
  topics,
  seatNames,
}: {
  st: StateCode;
  articles: Article[];
  topics: { id: string; label: string }[];
  seatNames: Record<string, string>;
}) {
  const [partyF, setPartyF] = useState<string | null>(null);
  const [topicF, setTopicF] = useState<string | null>(null);
  const [lang, setLang] = useState<"all" | "en" | "hi">("all");
  const [shown, setShown] = useState(PAGE);

  const partyCounts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const a of articles) for (const p of a.parties) c[p] = (c[p] ?? 0) + 1;
    return Object.entries(c).sort((a, b) => b[1] - a[1]);
  }, [articles]);

  const filtered = useMemo(
    () =>
      articles.filter(
        (a) =>
          (!partyF || a.parties.includes(partyF)) &&
          (!topicF || a.topics.includes(topicF)) &&
          (lang === "all" || a.lang === lang),
      ),
    [articles, partyF, topicF, lang],
  );

  return (
    <div>
      <div className="mb-5 space-y-3">
        <div className="flex flex-wrap gap-2">
          <Chip active={!partyF} onClick={() => setPartyF(null)}>
            All parties
          </Chip>
          {partyCounts.map(([p, n]) => (
            <Chip key={p} active={partyF === p} onClick={() => setPartyF(partyF === p ? null : p)} color={partyColor(p)}>
              {party(p).short} <span className="font-mono text-fog-500">{n}</span>
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Chip active={!topicF} onClick={() => setTopicF(null)}>
            All topics
          </Chip>
          {topics.map((t) => (
            <Chip key={t.id} active={topicF === t.id} onClick={() => setTopicF(topicF === t.id ? null : t.id)}>
              {t.label}
            </Chip>
          ))}
          {STATES[st].hindiNews && <span className="mx-1 w-px self-stretch bg-ink-700" />}
          {STATES[st].hindiNews &&
            (["all", "en", "hi"] as const).map((l) => (
            <Chip key={l} active={lang === l} onClick={() => setLang(l)}>
              {l === "all" ? "Both languages" : l === "en" ? "English" : "हिन्दी"}
            </Chip>
          ))}
        </div>
      </div>

      <p className="mb-3 text-sm text-fog-500">
        <span className="font-mono text-fog-300">{filtered.length}</span> headlines
      </p>

      <motion.ul layout className="divide-y divide-ink-800 overflow-hidden rounded-2xl border border-ink-700/70 bg-ink-900/60">
        <AnimatePresence initial={false} mode="popLayout">
          {filtered.slice(0, shown).map((a) => (
            <motion.li
              key={a.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <div className="group grid gap-1 px-4 py-3.5 transition hover:bg-ink-850 sm:grid-cols-[150px_1fr] sm:gap-4">
                <div className="text-xs">
                  <div className="font-semibold text-fog-300">{a.outlet}</div>
                  <div className="font-mono text-fog-500">{fmt.format(new Date(a.published))}</div>
                </div>
                <div>
                  <a
                    href={a.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`leading-snug hover:text-voter ${a.lang === "hi" ? "font-deva text-[17px]" : ""}`}
                  >
                    {a.title}
                  </a>
                  {(a.parties.length > 0 || a.seats.length > 0) && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {a.parties.map((p) => (
                        <span
                          key={p}
                          className="rounded px-1.5 py-0.5 text-[11px] font-semibold"
                          style={{ background: `${partyColor(p)}22`, color: partyColor(p) }}
                        >
                          {party(p).short}
                        </span>
                      ))}
                      {a.seats.map((s) => (
                        <Link
                          key={s}
                          href={`/${st}/seat/${s}`}
                          className="rounded bg-ink-700 px-1.5 py-0.5 text-[11px] text-fog-300 hover:text-fog-100"
                        >
                          {seatNames[s]} seat
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      {filtered.length > shown && (
        <button
          onClick={() => setShown(shown + PAGE)}
          className="mt-4 w-full rounded-xl border border-ink-700 py-3 text-sm text-fog-300 transition hover:bg-ink-850 hover:text-fog-100"
        >
          Show more
        </button>
      )}
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
  color,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  color?: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition ${
        active ? "border-fog-300 bg-fog-100 text-ink-950" : "border-ink-600 text-fog-300 hover:border-fog-500 hover:text-fog-100"
      }`}
    >
      {color && <span className="h-2 w-2 rounded-full" style={{ background: color }} />}
      {children}
    </button>
  );
}
