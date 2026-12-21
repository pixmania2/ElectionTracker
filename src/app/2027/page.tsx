import type { Metadata } from "next";
import ChapterNav, { Chapter } from "@/components/ChapterNav";
import CoverageSection from "@/components/sections/Coverage";
import SwingSection from "@/components/sections/Swing";

export const metadata: Metadata = {
  title: "2027: build your own result, polls and coverage",
  description:
    "Shift votes between the NDA, the SP and its allies, and the BSP to see which of UP's 403 seats change hands, then read the polls and how outlets cover the campaign.",
};

export default function Page2027() {
  return (
    <>
      <ChapterNav
        chapters={[
          { id: "swing", label: "Build your result" },
          { id: "coverage", label: "Polls and coverage" },
        ]}
      />
      <Chapter id="swing">
        <SwingSection />
      </Chapter>
      <Chapter id="coverage">
        <CoverageSection />
      </Chapter>
    </>
  );
}
