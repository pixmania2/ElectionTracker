import type { Metadata } from "next";
import ChapterNav, { Chapter } from "@/components/ChapterNav";
import ExplainerSection from "@/components/sections/Explainer";
import QuizSection from "@/components/sections/QuizSection";
import StatePage from "@/components/StatePage";
import { stateParam } from "@/lib/content";

export async function generateMetadata({ params }: PageProps<"/[state]/learn">): Promise<Metadata> {
  const st = await stateParam(params);
  return {
    title: `How ${st.short} votes, and a quiz`,
    description: `How ${st.name} elects its assembly: seats, the majority mark, reserved seats, polling days, EVMs, deposits and the chief minister. Then test yourself on seats that flipped.`,
  };
}

export default function LearnPage({ params }: PageProps<"/[state]/learn">) {
  return (
    <StatePage params={params}>
      {(st) => (
        <>
          <ChapterNav
            chapters={[
              { id: "how", label: `How ${st.short} votes` },
              { id: "quiz", label: "Quiz: guess who won" },
            ]}
          />
          <Chapter id="how">
            <ExplainerSection st={st.code} />
          </Chapter>
          <Chapter id="quiz">
            <div className="mx-auto max-w-4xl px-4 pb-12 sm:px-6">
              <QuizSection st={st.code} />
            </div>
          </Chapter>
        </>
      )}
    </StatePage>
  );
}
