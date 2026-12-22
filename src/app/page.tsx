import Link from "next/link";
import { Rise, Stagger } from "@/components/motion";
import { getStateSummary } from "@/lib/data";
import { party, partyColor } from "@/lib/parties";
import { STATE_LIST, type StateInfo } from "@/lib/states";

/** The opening page: pick a state. */
export default function Home() {
  const seats = STATE_LIST.reduce((n, s) => n + s.seats, 0);
  return (
    <div data-place="taj" className="mx-auto max-w-7xl px-4 pb-6 pt-8 sm:px-6 sm:pt-14">
      <Stagger>
        <Rise>
          <p className="gilded w-fit font-poster text-5xl leading-tight sm:text-7xl">सियासत भारत</p>
        </Rise>
        <Rise>
          <h1 className="mt-2 font-display text-3xl font-extrabold leading-[1.02] tracking-tight sm:text-5xl">
            Five states vote in early 2027. <span className="font-light text-fog-300">Which one is yours?</span>
          </h1>
        </Rise>
        <Rise>
          <p className="mt-4 max-w-2xl leading-relaxed text-fog-300 sm:text-lg">
            Pick a state to see its map in 3D, how every seat has voted since 2012, who is fighting whom, what the polls say, and what it
            would take to win. {seats} seats in all.
          </p>
        </Rise>
      </Stagger>

      <ul className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 lg:grid-cols-6">
        {STATE_LIST.map((st, i) => (
          <li key={st.code} className={i === 0 ? "sm:col-span-2 lg:col-span-3" : i === 1 ? "lg:col-span-3" : "lg:col-span-2"}>
            <StateCard st={st} wide={i === 0} />
          </li>
        ))}
      </ul>
      <p className="mt-5 text-xs leading-relaxed text-fog-500">
        Maps show each seat in the colour of the party that won it in 2022, and are not drawn to one scale. Chief ministers are as of December
        2026.
      </p>
    </div>
  );
}

function StateCard({ st, wide }: { st: StateInfo; wide: boolean }) {
  const top = getStateSummary(st.code)
    .find((y) => y.year === 2022)!
    .parties.filter((p) => p.seats > 0)
    .slice(0, 3);
  return (
    <Link
      href={`/${st.code}`}
      className="group relative flex h-full gap-4 overflow-hidden rounded-3xl border border-ink-700/70 bg-ink-900/80 p-5 backdrop-blur-xl transition hover:-translate-y-1 hover:border-voter/60 focus-visible:border-voter sm:min-h-60 sm:p-6"
    >
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <p className="font-poster text-xl leading-snug text-voter">{st.local}</p>
        <h2 className="font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">{st.name}</h2>
        <p className="mt-1 text-sm text-fog-300">
          <span className="font-mono text-fog-100">{st.seats}</span> seats, <span className="font-mono text-fog-100">{st.majority}</span> to win
        </p>
        <div className="mt-auto pt-4">
          <p className="text-xs text-fog-500">Won in 2022</p>
          <p className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-sm">
            {top.map((p) => (
              <span key={p.party} className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2 w-2 rounded-full" style={{ background: partyColor(p.party) }} />
                {party(p.party).short} <span className="font-mono text-fog-300">{p.seats}</span>
              </span>
            ))}
          </p>
          <p className="mt-2 text-xs text-fog-500">
            Chief minister: <span className="text-fog-300">{st.cm}</span>, {party(st.cmParty).short}
          </p>
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- a small vector drawing, nothing to optimise */}
      <img
        src={`/${st.code}/map.svg`}
        alt=""
        className={`max-h-52 self-center object-contain transition duration-500 group-hover:scale-105 ${wide ? "w-[46%] sm:w-1/2" : "w-[40%]"}`}
      />
    </Link>
  );
}
