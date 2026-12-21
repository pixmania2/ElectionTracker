import type { Metadata } from "next";
import ChapterNav, { Chapter } from "@/components/ChapterNav";
import LokSabhaSection from "@/components/sections/LokSabha";
import PeopleSection from "@/components/sections/People";
import VoterGroups from "@/components/sections/VoterGroups";

export const metadata: Metadata = {
  title: "Voters: who they are, how groups vote, and the Lok Sabha view",
  description:
    "Religion, caste and reserved seats in UP's districts; survey estimates of how castes voted; women's turnout and the roll; and Lok Sabha results for every assembly seat.",
};

export default function VotersPage() {
  return (
    <>
      <ChapterNav
        chapters={[
          { id: "who", label: "Who they are" },
          { id: "groups", label: "Caste, women, age" },
          { id: "lok-sabha", label: "Lok Sabha view" },
        ]}
      />
      <Chapter id="who">
        <PeopleSection />
      </Chapter>
      <Chapter id="groups">
        <VoterGroups />
      </Chapter>
      <Chapter id="lok-sabha">
        <LokSabhaSection />
      </Chapter>
    </>
  );
}
