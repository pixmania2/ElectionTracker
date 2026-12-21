import type { Metadata } from "next";
import Link from "next/link";
import { GrowBar, Rise } from "@/components/motion";
import { getSeats } from "@/lib/data";
import { party, partyColor } from "@/lib/parties";

export const metadata: Metadata = {
  title: "Who gets elected: UP's MLAs",
  description: "How often sitting MLAs lose, who switched parties before 2022, the longest-serving members and the newcomers in UP's assembly.",
};

export default function MlasPage() {
  const seats = getSeats();
  const winners = (y: number) => seats.map((s) => ({ seat: s, c: s.elections[y].candidates[0] }));

  const incumbency = [1, 2].map((y) => {
    const stood = seats.flatMap((s) => s.elections[y].candidates.filter((c) => c.incumbent));
    return { year: [2012, 2017, 2022][y], stood: stood.length, won: stood.filter((c) => c.pos === 1).length };
  });

  const w22 = winners(2);
  const firstTime = w22.filter((w) => w.c.terms === 1).length;
  const ages = w22.map((w) => w.c.age).filter((a): a is number => a != null).sort((a, b) => a - b);
  const youngest = [...w22].filter((w) => w.c.age).sort((a, b) => a.c.age! - b.c.age!).slice(0, 3);
  const veterans = [...w22].sort((a, b) => b.c.terms - a.c.terms).slice(0, 10);

  // Switchers who finished first or second in 2022, grouped by where they came from and went.
  const switchers = seats.flatMap((s) =>
    s.elections[2].candidates.filter((c) => c.lastParty && (c.pos ?? 9) <= 2).map((c) => ({ seat: s, c })),
  );
  const flows = Object.entries(
    switchers.reduce<Record<string, number>>((m, { c }) => {
      const k = `${c.lastParty}>${c.party}`;
      m[k] = (m[k] ?? 0) + 1;
      return m;
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  const switchWins = switchers.filter((x) => x.c.pos === 1);
  const maxFlow = flows[0]?.[1] ?? 1;

  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6">
      <header>
        <p className="gilded w-fit font-poster text-5xl">माननीय विधायक</p>
        <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-6xl">Who gets elected</h1>
        <p className="mt-4 max-w-2xl text-lg text-fog-300">
          The people behind the 403 seats: how safe a sitting MLA really is, who changed sides, and who has been there for decades.
        </p>
        <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-ink-700/70 bg-ink-700/70 sm:grid-cols-4">
          <Stat v={String(firstTime)} k="first-time MLAs elected in 2022" />
          <Stat v={String(ages[ages.length >> 1])} k="median age of 2022's MLAs" />
          <Stat v={String(switchWins.length)} k="2022 winners who had switched party" />
          <Stat v={String(veterans[0].c.terms)} k={`terms for ${veterans[0].c.name}, the most of anyone`} />
        </div>
      </header>

      <Rise>
        <section data-place="imambara" className="rounded-3xl border border-ink-700/70 bg-ink-900/85 p-6 backdrop-blur-xl sm:p-8">
          <h2 className="font-display text-2xl font-bold">Is a sitting MLA safe?</h2>
          <p className="mt-2 text-fog-300">
            It depends on the wave. In 2017 most sitting MLAs who stood again were thrown out; in 2022 most survived.
          </p>
          <div className="mt-6 space-y-5">
            {incumbency.map((r) => (
              <div key={r.year}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="font-semibold">{r.year}</span>
                  <span className="text-fog-300">
                    {r.won} of {r.stood} sitting MLAs re-elected ({Math.round((r.won / r.stood) * 100)}%)
                  </span>
                </div>
                <div className="h-4 overflow-hidden rounded-full bg-ink-800">
                  <GrowBar width={(r.won / r.stood) * 100} color="#f2b83b" className="h-full" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </Rise>

      <Rise>
        <section data-place="rumi" className="grid gap-8 rounded-3xl border border-ink-700/70 bg-ink-900/85 p-6 backdrop-blur-xl sm:p-8 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-bold">Changing sides</h2>
            <p className="mt-2 text-fog-300">
              {switchers.length} candidates who finished first or second in 2022 had stood for a different party last time.{" "}
              {switchWins.length} of them won. The biggest flow was out of the BSP, much of it into the SP.
            </p>
            <ul className="mt-6 space-y-2.5">
              {flows.map(([k, n]) => {
                const [from, to] = k.split(">");
                return (
                  <li key={k} className="grid grid-cols-[120px_1fr_auto] sm:grid-cols-[150px_1fr_auto] items-center gap-3 text-sm">
                    <span>
                      <b style={{ color: partyColor(from) }}>{party(from).short}</b> <span className="text-fog-500">→</span>{" "}
                      <b style={{ color: partyColor(to) }}>{party(to).short}</b>
                    </span>
                    <div className="h-3 overflow-hidden rounded-full bg-ink-800">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${(n / maxFlow) * 100}%`, background: `linear-gradient(90deg, ${partyColor(from)}, ${partyColor(to)})` }}
                      />
                    </div>
                    <span className="font-mono text-fog-300">{n}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-fog-100">Switchers who won in 2022</h3>
            <ul className="mt-3 max-h-[380px] divide-y divide-ink-800 overflow-auto pr-2 text-sm">
              {switchWins.map(({ seat, c }) => (
                <li key={seat.no} className="flex items-center gap-2 py-1.5">
                  <Link href={`/seat/${seat.slug}`} className="min-w-0 truncate hover:text-voter">
                    {c.name}
                  </Link>
                  <span className="hidden min-w-0 truncate text-xs text-fog-500 sm:inline">{seat.name}</span>
                  <span className="ml-auto shrink-0 text-xs">
                    <span style={{ color: partyColor(c.lastParty!) }}>{party(c.lastParty!).short}</span>
                    <span className="text-fog-500"> → </span>
                    <span style={{ color: partyColor(c.party) }}>{party(c.party).short}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </Rise>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <Rise>
          <section data-place="taj" className="h-full rounded-3xl border border-ink-700/70 bg-ink-900/85 p-6 backdrop-blur-xl sm:p-8">
            <h2 className="font-display text-2xl font-bold">The veterans</h2>
            <p className="mt-2 text-fog-300">The most assembly terms won by anyone elected in 2022. Some have since left the house.</p>
            <ol className="mt-5 space-y-2">
              {veterans.map(({ seat, c }) => (
                <li key={seat.no} className="flex items-center gap-3">
                  <span className="w-8 text-right font-display text-2xl font-extrabold text-voter">{c.terms}</span>
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: partyColor(c.party) }} />
                  <span className="font-semibold">{c.name}</span>
                  <Link href={`/seat/${seat.slug}`} className="ml-auto text-sm text-fog-500 hover:text-voter">
                    {seat.name}
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        </Rise>
        <Rise>
          <section data-place="dudhwa" className="h-full rounded-3xl border border-ink-700/70 bg-ink-900/85 p-6 backdrop-blur-xl sm:p-8">
            <h2 className="font-display text-2xl font-bold">The youngest</h2>
            <p className="mt-2 text-fog-300">
              Ages range from {ages[0]} to {ages.at(-1)}. The youngest MLAs elected in 2022:
            </p>
            <ul className="mt-5 space-y-3">
              {youngest.map(({ seat, c }) => (
                <li key={seat.no} className="flex items-center gap-3">
                  <span className="font-display text-3xl font-extrabold text-ganga">{c.age}</span>
                  <div>
                    <div className="font-semibold">{c.name}</div>
                    <Link href={`/seat/${seat.slug}`} className="text-sm text-fog-500 hover:text-voter">
                      {party(c.party).short}, {seat.name}
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </Rise>
      </div>
      <p className="text-xs text-fog-500">
        Terms, party switches and sitting-MLA status are from the Trivedi Centre for Political Data, which links each candidate across
        elections. Ages are as declared at nomination.
      </p>
    </div>
  );
}

function Stat({ v, k }: { v: string; k: string }) {
  return (
    <div className="bg-ink-900/90 p-5">
      <div className="font-display text-4xl font-extrabold text-voter">{v}</div>
      <div className="mt-1 text-sm text-fog-300">{k}</div>
    </div>
  );
}
