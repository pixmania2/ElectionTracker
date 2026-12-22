import type { Metadata } from "next";
import Link from "next/link";
import { Face } from "@/components/Avatar";
import ChapterNav, { Chapter } from "@/components/ChapterNav";
import MlasSection from "@/components/sections/Mlas";
import { Rise, Stagger } from "@/components/motion";
import StatePage from "@/components/StatePage";
import { getContent, stateParam } from "@/lib/content";
import { getStateSummary } from "@/lib/data";
import { partyColor } from "@/lib/parties";
import type { StateInfo } from "@/lib/states";

export async function generateMetadata({ params }: PageProps<"/[state]/party">): Promise<Metadata> {
  const st = await stateParam(params);
  return {
    title: "Parties and MLAs",
    description: `Who is fighting ${st.short} 2027, side by side, and the people behind the ${st.seats} seats: incumbents, switchers, veterans and newcomers.`,
  };
}

export default function Parties({ params }: PageProps<"/[state]/party">) {
  return <StatePage params={params}>{(st) => <PartiesContent st={st} />}</StatePage>;
}

function PartiesContent({ st }: { st: StateInfo }) {
  const content = getContent(st.code);
  const latest = getStateSummary(st.code).at(-1)!;
  const seatsOf = (codes: string[]) =>
    latest.parties
      .filter((r) => codes.includes(r.party))
      .reduce((a, r) => a + r.seats, 0);
  const groups = content.groups.map((g) => ({
    ...g,
    parties: content.profiles.filter((p) => p.group === g.key),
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
                {content.partyIntro}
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
                        href={`/${st.code}/party/${p.slug}`}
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
        <MlasSection st={st.code} />
      </Chapter>
    </>
  );
}
