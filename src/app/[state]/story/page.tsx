import type { Metadata } from "next";
import StatePage from "@/components/StatePage";
import StoryScroll, { type StorySeat } from "@/components/story/StoryScroll";
import { getContent, stateParam } from "@/lib/content";
import { getMap, getSeats } from "@/lib/data";
import type { StateCode } from "@/lib/states";
import { STORIES } from "@/stories";

export async function generateMetadata({ params }: PageProps<"/[state]/story">): Promise<Metadata> {
  const st = await stateParam(params);
  return { title: `How ${st.short} voted, 2012 to 2022`, description: getContent(st.code).storyMeta };
}

export default function StoryPage({ params }: PageProps<"/[state]/story">) {
  return <StatePage params={params}>{(st) => <Story st={st.code} />}</StatePage>;
}

function Story({ st }: { st: StateCode }) {
  const map = getMap(st);
  const shapeOf = new Map(map.seats.map((s) => [s.no, s]));
  const seats: StorySeat[] = getSeats(st).map((s) => ({
    no: s.no,
    slug: s.slug,
    name: s.name,
    d: shapeOf.get(s.no)!.d,
    cx: shapeOf.get(s.no)!.cx,
    cy: shapeOf.get(s.no)!.cy,
    winners: s.elections.map((e) => e.winner.party),
    marginPct: s.elections.map((e) => e.marginPct),
  }));
  const steps = STORIES[st]();

  return (
    <div className="py-6">
      <StoryScroll st={st} seats={seats} steps={steps.map(({ card, ...step }) => (void card, step))} width={map.width} height={map.height}>
        {steps.map((s) => (
          <div key={s.id}>{s.card}</div>
        ))}
      </StoryScroll>
    </div>
  );
}
