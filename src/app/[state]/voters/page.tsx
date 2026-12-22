import type { Metadata } from "next";
import ChapterNav, { Chapter } from "@/components/ChapterNav";
import LokSabhaSection from "@/components/sections/LokSabha";
import PeopleSection from "@/components/sections/People";
import VoterGroups from "@/components/sections/VoterGroups";
import StatePage from "@/components/StatePage";
import { stateParam } from "@/lib/content";
import { getSurveys } from "@/lib/data";

export async function generateMetadata({ params }: PageProps<"/[state]/voters">): Promise<Metadata> {
  const st = await stateParam(params);
  return {
    title: "Voters: who they are, how groups vote, and the Lok Sabha view",
    description: `Religion, caste and reserved seats in ${st.short}'s districts; ${
      getSurveys(st.code) ? "survey estimates of how castes voted; " : ""
    }women's turnout and the roll; and Lok Sabha results for every assembly seat.`,
  };
}

export default function VotersPage({ params }: PageProps<"/[state]/voters">) {
  return (
    <StatePage params={params}>
      {(st) => (
        <>
          <ChapterNav
            chapters={[
              { id: "who", label: "Who they are" },
              { id: "groups", label: getSurveys(st.code) ? "Caste, women, age" : "Women and age" },
              { id: "lok-sabha", label: "Lok Sabha view" },
            ]}
          />
          <Chapter id="who">
            <PeopleSection st={st.code} />
          </Chapter>
          <Chapter id="groups">
            <VoterGroups st={st.code} />
          </Chapter>
          <Chapter id="lok-sabha">
            <LokSabhaSection st={st.code} />
          </Chapter>
        </>
      )}
    </StatePage>
  );
}
