"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { party, partyColor } from "@/lib/parties";

export type QuizSeat = {
  slug: string;
  name: string;
  district: string;
  region: string;
  before: string;
  winner: string;
  winnerName: string;
  marginPct: number;
  margin: number;
  options: { party: string; name: string; share: number }[];
};

const ROUNDS = 10;

function pick<T>(items: T[], n: number) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

const VERDICT = [
  [10, "Perfect. You could run a war room."],
  [8, "Sharp. You know your Purvanchal from your Paschim."],
  [6, "Not bad: better than most exit polls."],
  [4, "UP is hard to read. Try the story, then come back."],
  [0, "UP surprised you. It surprises everyone."],
] as const;

export default function Quiz({ pool }: { pool: QuizSeat[] }) {
  const [round, setRound] = useState<QuizSeat[] | null>(null);
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  // Questions are drawn when the reader starts, so the server and browser never disagree.
  const start = () => {
    setRound(pick(pool, ROUNDS).map((q) => ({ ...q, options: pick(q.options, 3) })));
    setI(0);
    setAnswer(null);
    setScore(0);
  };
  const choose = (p: string) => {
    if (answer || !round) return;
    setAnswer(p);
    if (p === round[i].winner) setScore((s) => s + 1);
  };
  const next = () => {
    setAnswer(null);
    setI((x) => x + 1);
  };

  const q = round?.[i];
  const done = round && i >= round.length;
  const verdict = VERDICT.find(([min]) => score >= min)![1];
  const shareText = `I got ${score}/${ROUNDS} guessing who won Uttar Pradesh's seats in 2022. Can you beat it?`;

  return (
    <div data-place="sarnath" className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="gilded w-fit font-poster text-5xl">बूझो तो जानें</p>
      <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Guess who won</h1>
      <p className="mt-3 text-lg text-fog-300">
        Ten seats that changed hands or went down to the wire in 2022. You get the seat and who held it before. Pick the winner.
      </p>

      <div className="mt-8 rounded-3xl border border-ink-700/70 bg-ink-900/85 p-6 backdrop-blur-xl sm:p-8">
        {!round && (
          <div className="flex flex-col items-start gap-4">
            <p className="text-fog-300">
              {pool.length} seats in the pool. Each game picks ten at random.
            </p>
            <button onClick={start} className="rounded-xl bg-voter px-6 py-3 font-semibold text-ink-950 hover:bg-genda">
              Start the quiz
            </button>
          </div>
        )}

        {round && q && (
          <AnimatePresence mode="wait">
            <motion.div key={i} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
              <div className="flex items-center justify-between text-sm text-fog-500">
                <span>
                  Seat {i + 1} of {round.length}
                </span>
                <span>
                  Score <b className="text-fog-100">{score}</b>
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-800">
                <motion.div className="h-full bg-voter" animate={{ width: `${(i / round.length) * 100}%` }} />
              </div>
              <h2 className="mt-6 font-display text-4xl font-extrabold">{q.name}</h2>
              <p className="mt-1 text-fog-300">
                {q.district} district{q.region && `, ${q.region}`}. In 2017 the{" "}
                <b style={{ color: partyColor(q.before) }}>{party(q.before).name}</b> won it.
              </p>
              <p className="mt-5 font-semibold">Who won it in 2022?</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {q.options.map((o) => {
                  const right = answer && o.party === q.winner;
                  const wrong = answer === o.party && o.party !== q.winner;
                  return (
                    <button
                      key={o.party}
                      onClick={() => choose(o.party)}
                      disabled={!!answer}
                      className={`rounded-2xl border-2 p-4 text-left transition ${
                        right ? "border-emerald-400 bg-emerald-400/10" : wrong ? "border-rose-500 bg-rose-500/10" : "border-ink-700 hover:border-fog-500"
                      } ${answer && !right && !wrong ? "opacity-50" : ""}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full" style={{ background: partyColor(o.party) }} />
                        <span className="font-display text-xl font-bold">{party(o.party).short}</span>
                      </div>
                      <div className="mt-1 text-xs text-fog-500">{party(o.party).name}</div>
                      {answer && <div className="mt-2 font-mono text-sm text-fog-300">{o.share.toFixed(1)}%</div>}
                    </button>
                  );
                })}
              </div>
              {answer && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5 rounded-2xl bg-ink-950/60 p-4">
                  <p className="font-semibold">{answer === q.winner ? "Right!" : `It was the ${party(q.winner).short}.`}</p>
                  <p className="mt-1 text-sm text-fog-300">
                    {q.winnerName} won by {q.margin.toLocaleString("en-IN")} votes ({q.marginPct.toFixed(1)}%)
                    {q.before !== q.winner ? `, taking it from the ${party(q.before).short}` : ", holding it"}.{" "}
                    <Link href={`/seat/${q.slug}`} className="text-voter underline">
                      See the seat
                    </Link>
                  </p>
                  <button onClick={next} className="mt-4 rounded-xl bg-fog-100 px-5 py-2 font-semibold text-ink-950 hover:bg-voter">
                    {i + 1 < round.length ? "Next seat →" : "See your score"}
                  </button>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        )}

        {done && (
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
            <div className="font-display text-7xl font-extrabold text-voter">
              {score}/{ROUNDS}
            </div>
            <p className="mt-3 text-lg">{verdict}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button onClick={start} className="rounded-xl bg-voter px-5 py-2.5 font-semibold text-ink-950 hover:bg-genda">
                Play again
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${window.location.href}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-ink-600 px-5 py-2.5 font-semibold hover:border-fog-500"
              >
                Share on WhatsApp
              </a>
              <Link href="/story" className="rounded-xl border border-ink-600 px-5 py-2.5 font-semibold hover:border-fog-500">
                Read the story
              </Link>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
