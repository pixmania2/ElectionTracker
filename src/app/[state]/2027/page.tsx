import type { Metadata } from "next";
import ChapterNav, { Chapter } from "@/components/ChapterNav";
import CoverageSection from "@/components/sections/Coverage";
import SwingSection from "@/components/sections/Swing";
import StatePage from "@/components/StatePage";
import { stateParam } from "@/lib/content";

const CHAPTERS = [
  { id: "swing", label: "Build your result" },
  { id: "coverage", label: "Polls and coverage" },
];

export async function generateMetadata({ params }: PageProps<"/[state]/2027">): Promise<Metadata> {
  const st = await stateParam(params);
  const { A, B, C } = st.swing.label;
  return {
    title: "Build your own result, polls and coverage",
    description: `Shift votes between ${A}, ${B} and ${C} to see which of ${st.short}'s ${st.seats} seats change hands, then read the polls and how outlets cover the campaign.`,
  };
}

export default function Page2027({ params }: PageProps<"/[state]/2027">) {
  return (
    <StatePage params={params}>
      {(st) => (
        <>
          <ChapterNav chapters={CHAPTERS} />
          <Chapter id="swing">
            <SwingSection st={st.code} />
          </Chapter>
          <Chapter id="coverage">
            <CoverageSection st={st.code} />
          </Chapter>
        </>
      )}
    </StatePage>
  );
}
