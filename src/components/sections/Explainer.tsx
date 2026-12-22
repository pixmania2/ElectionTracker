import Link from "next/link";
import { Rise } from "@/components/motion";
import { getContent } from "@/lib/content";
import type { Card } from "@/lib/content/types";
import { getSeats, getStateSummary } from "@/lib/data";
import { STATES, type StateCode } from "@/lib/states";

const fmt = (n: number) => n.toLocaleString("en-IN");
const big = (n: number) => (n >= 1e7 ? `${(n / 1e7).toFixed(1)} crore` : `${(n / 1e5).toFixed(1)} lakh`);
const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
/** 47 of 403 reads "under one in eight". */
const oneIn = (k: number, n: number) => `${n % k ? "under " : ""}one in ${WORDS[Math.floor(n / k)] ?? Math.floor(n / k)}`;

export default function ExplainerSection({ st: code }: { st: StateCode }) {
  const info = STATES[code];
  const text = getContent(code).explainer;
  const state = getStateSummary(code);
  const seats = getSeats(code);
  const y22 = state.find((y) => y.year === 2022)!;
  const sc = seats.filter((s) => s.type === "SC").length;
  const st = seats.filter((s) => s.type === "ST").length;
  const electors = seats.reduce((a, s) => a + (s.elections[2].electors ?? 0), 0);
  const cands = seats.flatMap((s) => s.elections[2].candidates.filter((c) => c.party !== "NOTA"));
  const lost = cands.filter((c) => c.depositLost).length;
  const nota = seats.reduce((a, s) => a + (s.elections[2].candidates.find((c) => c.party === "NOTA")?.votes ?? 0), 0);
  const women = [0, 1, 2].map((y) => seats.filter((s) => s.elections[y].candidates.find((c) => c.pos === 1)?.sex === "F").length);
  const r = (year: number, p: string) => state.find((y) => y.year === year)!.parties.find((x) => x.party === p)!;

  const cards: Card[] = [
    {
      n: String(info.seats),
      title: "seats in the Vidhan Sabha",
      place: "imambara",
      body: text.house,
    },
    {
      n: "1 vote",
      title: "is enough: first past the post",
      place: "sikri",
      body: (
        <>
          Whoever gets the most votes in a seat wins it, even without a majority. That is why seat counts and vote shares can
          diverge so far. {text.fptp(r)}
        </>
      ),
    },
    {
      n: [sc, st].filter(Boolean).join(" + "),
      title: sc + st === 1 ? "reserved seat" : "reserved seats",
      place: "sarnath",
      body: (
        <>
          {text.reserved} Everyone in the seat votes; only the candidates must belong to the group. The other {seats.length - sc - st} are open to all.
        </>
      ),
    },
    {
      n: big(electors),
      title: "registered voters in 2022",
      place: "ghats",
      body: (
        <>
          About {y22.turnout.toFixed(0)}% of them voted. Anyone who is an Indian citizen, 18 or older and on the electoral roll can vote. A
          candidate must be at least 25.
        </>
      ),
    },
    {
      n: text.phases.n,
      title: text.phases.title,
      place: "rammandir",
      body: (
        <>
          {text.phases.body} The model code of conduct, which limits what governments and parties can do, starts the day the schedule is announced.
        </>
      ),
    },
    {
      n: "EVM",
      title: "electronic voting machines",
      place: "jhansi",
      body: (
        <>
          Voters press a button next to a candidate&apos;s name and party symbol. A VVPAT printer beside the machine shows a paper
          slip with the choice for a few seconds before it drops into a sealed box, so votes can be checked against paper. The last
          button is <b>NOTA</b>, &ldquo;none of the above&rdquo;: {fmt(nota)} people pressed it in 2022. NOTA votes are counted but
          cannot change who wins.
        </>
      ),
    },
    {
      n: fmt(lost),
      title: `of ${fmt(cands.length)} candidates lost their deposit in 2022`,
      place: "dudhwa",
      body: (
        <>
          Standing costs a deposit of ₹10,000, or ₹5,000 for SC and ST candidates. It is kept by the state if the candidate gets
          one-sixth of the valid votes or less. {lost * 2 > cands.length && `Most candidates in ${info.short} lose it.`}
        </>
      ),
    },
    {
      n: String(info.lsSeats),
      title: "Lok Sabha seats are a different election",
      place: "taj",
      body: text.ls,
    },
    {
      n: "CM",
      title: "how the chief minister is chosen",
      place: "imambara",
      body: (
        <>
          Voters elect MLAs, not the chief minister. The MLAs of the winning party or alliance choose their leader, and the Governor
          invites that leader to form a government. {text.cm}
        </>
      ),
    },
    {
      n: `${women[0]} → ${women[2]}`,
      title: "women MLAs, 2012 to 2022",
      place: "rumi",
      body: (
        <>
          {women[0]} {women[0] === 1 ? "woman" : "women"} won in 2012, {women[1]} in 2017 and {women[2]} in 2022: still {oneIn(women[2], info.seats)} seats. A law passed in 2023
          will reserve a third of assembly seats for women, but only after the next census and redrawing of boundaries.
        </>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="gilded w-fit font-poster text-5xl">चुनाव कैसे होता है</p>
      <h2 className="font-display text-4xl font-extrabold tracking-tight sm:text-6xl">How {info.name} votes</h2>
      <p className="mt-4 max-w-2xl text-lg text-fog-300">
        New to {info.short} elections? Ten things to know before 2027. Figures for 2022 come from this site&apos;s results data.
      </p>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {cards.map((c) => (
          <Rise key={c.title}>
            <article data-place={c.place} className="h-full rounded-3xl border border-ink-700/70 bg-ink-900/85 p-6 backdrop-blur-xl sm:p-8">
              <div className="font-display text-5xl font-extrabold text-voter">{c.n}</div>
              <h2 className="mt-1 font-display text-xl font-bold">{c.title}</h2>
              <p className="mt-3 leading-relaxed text-fog-300 [&_b]:text-fog-100">{c.body}</p>
            </article>
          </Rise>
        ))}
      </div>
      <div className="mt-12 flex flex-wrap gap-3">
        <Link href={`/${code}/story`} className="rounded-xl bg-voter px-5 py-2.5 font-semibold text-ink-950 hover:bg-genda">
          Read the story of 2012 to 2022
        </Link>
        <Link href={`/${code}/2027`} className="rounded-xl border border-ink-600 px-5 py-2.5 font-semibold hover:border-fog-500">
          Try the swingometer
        </Link>
        <Link href={`/${code}/learn#quiz`} className="rounded-xl border border-ink-600 px-5 py-2.5 font-semibold hover:border-fog-500">
          Take the quiz
        </Link>
      </div>
    </div>
  );
}
