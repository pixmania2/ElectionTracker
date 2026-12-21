import type { Metadata } from "next";
import ChapterNav, { Chapter } from "@/components/ChapterNav";
import ExplainerSection from "@/components/sections/Explainer";
import QuizSection from "@/components/sections/QuizSection";

export const metadata: Metadata = {
  title: "How UP votes, and a quiz",
  description:
    "How Uttar Pradesh elects its assembly: seats, the majority mark, reserved seats, phases, EVMs, deposits and the chief minister. Then test yourself on seats that flipped.",
};

export default function LearnPage() {
  return (
    <>
      <ChapterNav
        chapters={[
          { id: "how", label: "How UP votes" },
          { id: "quiz", label: "Quiz: guess who won" },
        ]}
      />
      <Chapter id="how">
        <ExplainerSection />
      </Chapter>
      <Chapter id="quiz">
        <div className="mx-auto max-w-4xl px-4 pb-12 sm:px-6">
          <QuizSection />
        </div>
      </Chapter>
    </>
  );
}
