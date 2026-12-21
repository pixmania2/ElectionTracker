import type { Metadata } from "next";
import Link from "next/link";
import { Face } from "@/components/Avatar";
import ChapterNav, { Chapter } from "@/components/ChapterNav";
import MlasSection from "@/components/sections/Mlas";
import { Rise, Stagger } from "@/components/motion";
import { getStateSummary } from "@/lib/data";
import { partyColor } from "@/lib/parties";
import { PROFILES } from "@/lib/partyProfiles";

export const metadata: Metadata = {
  title: "Parties and MLAs",
  description:
    "Who is fighting UP 2027, grouped by alliance, and the people behind the 403 seats: incumbents, switchers, veterans and newcomers.",
};

const GROUPS: { key: string; title: string; hi: string; note: string }[] = [
  {
    key: "NDA",
    title: "The ruling alliance",
    hi: "एनडीए",
    note: "The BJP and its partners, who hold the state today.",
  },
  {
    key: "INDIA",
    title: "The main challenge",
    hi: "इंडिया गठबंधन",
    note: "The Samajwadi Party and Congress.",
  },
  {
    key: "Alone",
    title: "On their own",
    hi: "अकेले",
    note: "Parties outside both blocs.",
  },
  { key: "Unclear", title: "On their own", hi: "अकेले", note: "" },
];

export default function Parties() {
  const latest = getStateSummary().at(-1)!;
  const seatsOf = (codes: string[]) =>
    latest.parties
      .filter((r) => codes.includes(r.party))
      .reduce((a, r) => a + r.seats, 0);
  const groups = ["NDA", "INDIA", "Alone"].map((k) => ({
    ...GROUPS.find((g) => g.key === k)!,
    parties: PROFILES.filter((p) =>
      k === "Alone"
        ? p.alliance2027 === "Alone" || p.alliance2027 === "Unclear"
        : p.alliance2027 === k,
    ),
  }));

  return (
    <>
      <ChapterNav
        chapters={[
          { id: "parties", label: "Parties and faces" },
          { id: "mlas", label: "Who gets elected" },
        ]}
      />
      <Chapter id="parties">
        <div
          data-place="imambara"
          className="mx-auto max-w-7xl px-4 py-12 sm:px-6"
        >
          <Stagger>
            <Rise>
              <p className="gilded w-fit font-poster text-5xl">दल और दिग्गज</p>
            </Rise>
            <Rise>
              <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
                The parties and their faces
              </h1>
            </Rise>
            <Rise>
              <p className="mt-4 max-w-2xl text-lg text-fog-300">
                Who is fighting for Uttar Pradesh in 2027, grouped by the
                alliances they are in today. Seat counts are from 2022.
              </p>
            </Rise>
          </Stagger>

          <div className="mt-14 space-y-16">
            {groups.map((g) => (
              <section key={g.key}>
                <div className="mb-5 flex flex-wrap items-baseline gap-3">
                  <h2 className="font-display text-2xl font-bold">{g.title}</h2>
                  <span className="font-poster text-xl text-voter">{g.hi}</span>
                  <span className="text-sm text-fog-500">{g.note}</span>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {g.parties.map((p) => {
                    const color = partyColor(p.codes[0]);
                    return (
                      <Link
                        key={p.slug}
                        href={`/party/${p.slug}`}
                        className="group relative overflow-hidden rounded-2xl border border-ink-700/70 bg-ink-900/75 p-5 backdrop-blur transition hover:-translate-y-1 hover:border-fog-500"
                      >
                        <div
                          className="absolute inset-x-0 top-0 h-1"
                          style={{ background: color }}
                        />
                        <div
                          className="absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-20 blur-2xl transition group-hover:opacity-40"
                          style={{ background: color }}
                        />
                        <div className="relative flex items-start justify-between gap-3">
                          <div>
                            <div
                              className="font-deva text-sm"
                              style={{ color }}
                            >
                              {p.hi}
                            </div>
                            <div className="mt-1 font-display text-xl font-bold leading-tight">
                              {p.name}
                            </div>
                            {p.symbol && (
                              <div className="mt-1 text-sm text-fog-500">
                                {p.symbol.emoji} {p.symbol.en}
                              </div>
                            )}
                          </div>
                          <div className="text-right">
                            <div
                              className="font-display text-3xl font-extrabold tabular"
                              style={{ color }}
                            >
                              {seatsOf(p.codes)}
                            </div>
                            <div className="text-[11px] text-fog-500">
                              seats
                            </div>
                          </div>
                        </div>
                        <div className="relative mt-5 flex -space-x-3">
                          {p.leaders.map((id) => (
                            <Face key={id} id={id} size={52} />
                          ))}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      </Chapter>
      <Chapter id="mlas">
        <MlasSection />
      </Chapter>
    </>
  );
}
