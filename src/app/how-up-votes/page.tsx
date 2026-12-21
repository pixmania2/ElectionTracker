import type { Metadata } from "next";
import Link from "next/link";
import { Rise } from "@/components/motion";
import { getSeats, getStateSummary } from "@/lib/data";

export const metadata: Metadata = {
  title: "How Uttar Pradesh votes",
  description: "A plain guide to UP's assembly elections: 403 seats, the 202 majority, reserved seats, phases, EVMs, deposits and how a chief minister is chosen.",
};

const fmt = (n: number) => n.toLocaleString("en-IN");
const crore = (n: number) => `${(n / 1e7).toFixed(1)} crore`;

export default function HowUpVotes() {
  const seats = getSeats();
  const y22 = getStateSummary().find((y) => y.year === 2022)!;
  const sc = seats.filter((s) => s.type === "SC").length;
  const st = seats.filter((s) => s.type === "ST").length;
  const electors = seats.reduce((a, s) => a + (s.elections[2].electors ?? 0), 0);
  const cands = seats.flatMap((s) => s.elections[2].candidates.filter((c) => c.party !== "NOTA"));
  const lost = cands.filter((c) => c.depositLost).length;
  const nota = seats.reduce((a, s) => a + (s.elections[2].candidates.find((c) => c.party === "NOTA")?.votes ?? 0), 0);
  const women = [0, 1, 2].map((y) => seats.filter((s) => s.elections[y].candidates.find((c) => c.pos === 1)?.sex === "F").length);
  const bjp = y22.parties.find((p) => p.party === "BJP")!;
  const y17 = getStateSummary().find((y) => y.year === 2017)!;
  const bsp17 = y17.parties.find((p) => p.party === "BSP")!;
  const sp17 = y17.parties.find((p) => p.party === "SP")!;

  const cards: { n: string; title: string; body: React.ReactNode; place: string }[] = [
    {
      n: "403",
      title: "seats in the Vidhan Sabha",
      place: "imambara",
      body: (
        <>
          UP&apos;s legislative assembly is India&apos;s largest. Each seat elects one MLA for five years. A party or alliance needs{" "}
          <b>202</b> to govern on its own. There is also a 100-member upper house, the Vidhan Parishad, whose members are chosen
          indirectly, mostly by MLAs and local bodies.
        </>
      ),
    },
    {
      n: "1 vote",
      title: "is enough: first past the post",
      place: "sikri",
      body: (
        <>
          Whoever gets the most votes in a seat wins it, even without a majority. That is why seat counts and vote shares can
          diverge so far. In 2017 the BSP won {bsp17.share.toFixed(1)}% of the vote and {bsp17.seats} seats, while the SP won{" "}
          {sp17.share.toFixed(1)}% and {sp17.seats}. In 2022 the BJP turned {bjp.share.toFixed(1)}% into {bjp.seats} seats.
        </>
      ),
    },
    {
      n: `${sc} + ${st}`,
      title: "reserved seats",
      place: "sarnath",
      body: (
        <>
          {sc} seats are reserved for Scheduled Caste candidates and {st} for Scheduled Tribe candidates (both in Sonbhadra).
          Everyone in the seat votes; only the candidates must belong to the group. The other {seats.length - sc - st} are open to all.
        </>
      ),
    },
    {
      n: crore(electors),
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
      n: "7",
      title: "phases of polling",
      place: "rammandir",
      body: (
        <>
          UP is too big to vote in one day, so the Election Commission spreads it over weeks, moving security forces from region to
          region. In 2022 voting ran in seven phases from 10 February to 7 March, and every vote was counted on 10 March. The model
          code of conduct, which limits what governments and parties can do, starts the day the schedule is announced.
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
          one-sixth of the valid votes or less. Most candidates in UP lose it.
        </>
      ),
    },
    {
      n: "80",
      title: "Lok Sabha seats are a different election",
      place: "taj",
      body: (
        <>
          UP also sends 80 MPs to Parliament, the most of any state, in national elections held separately. Each Lok Sabha seat is
          made of about five assembly seats, and the two votes often go differently: the SP won 37 Lok Sabha seats in 2024, two
          years after losing the state.
        </>
      ),
    },
    {
      n: "CM",
      title: "how the chief minister is chosen",
      place: "imambara",
      body: (
        <>
          Voters elect MLAs, not the chief minister. The MLAs of the winning party or alliance choose their leader, and the Governor
          invites that leader to form a government. Neither Yogi Adityanath nor Akhilesh Yadav was an MLA when first made chief
          minister: both were members of Parliament.
        </>
      ),
    },
    {
      n: `${women[0]} → ${women[2]}`,
      title: "women MLAs, 2012 to 2022",
      place: "rumi",
      body: (
        <>
          {women[0]} women won in 2012, {women[1]} in 2017 and {women[2]} in 2022: still under one in eight seats. A law passed in 2023
          will reserve a third of assembly seats for women, but only after the next census and redrawing of boundaries.
        </>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="gilded w-fit font-poster text-5xl">चुनाव कैसे होता है</p>
      <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-6xl">How Uttar Pradesh votes</h1>
      <p className="mt-4 max-w-2xl text-lg text-fog-300">
        New to UP elections? Ten things to know before 2027. Figures for 2022 come from this site&apos;s results data.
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
        <Link href="/story" className="rounded-xl bg-voter px-5 py-2.5 font-semibold text-ink-950 hover:bg-genda">
          Read the story of 2012 to 2022
        </Link>
        <Link href="/swing" className="rounded-xl border border-ink-600 px-5 py-2.5 font-semibold hover:border-fog-500">
          Try the swingometer
        </Link>
        <Link href="/quiz" className="rounded-xl border border-ink-600 px-5 py-2.5 font-semibold hover:border-fog-500">
          Take the quiz
        </Link>
      </div>
    </div>
  );
}
