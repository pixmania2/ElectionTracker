import { partyColor } from "@/lib/parties";
import { Card, VotesVsSeats, closeStep, facts, introStep, nextStep, type Step } from "./kit";

export function manipur(): Step[] {
  const f = facts("manipur");
  const { r, flips, no, inRegion, wonBy } = f;
  const hills = inRegion("Hills");
  const BIG = ["BJP", "INC"];

  return [
    introStep(
      f,
      "From one-party rule to a crowded field",
      "In 2012 Congress won 42 of Manipur's 60 seats. Ten years later it won five. Scroll to see how the state changed, and why its next vote is unlike any before it.",
      "loktak",
    ),
    {
      id: "2012",
      chapter: "2012",
      place: "imakeithel",
      year: 0,
      mode: "winners",
      labels: [{ no: no("Thoubal"), text: "Thoubal: Okram Ibobi Singh" }],
      counter: { value: String(r(2012, "INC").seats), label: "of 60 seats for Congress", color: partyColor("INC") },
      card: (
        <Card kicker="2012" title="Congress at its peak" faces={["ibobi"]}>
          <b>Okram Ibobi Singh</b> won a third term running with {r(2012, "INC").seats} seats and {r(2012, "INC").share.toFixed(1)}% of the
          vote. The BJP won none.
        </Card>
      ),
    },
    {
      id: "2017",
      chapter: "2017",
      place: "imakeithel",
      year: 1,
      mode: "winners",
      counter: { value: `${r(2017, "INC").seats} vs ${r(2017, "BJP").seats}`, label: "seats for Congress and the BJP. The BJP formed the government", color: partyColor("BJP") },
      card: (
        <Card kicker="2017" title="First in seats, out of power" faces={["biren", "conrad"]}>
          Congress won {r(2017, "INC").seats} seats, three short of a majority. The BJP, up from zero to {r(2017, "BJP").seats}, put together
          a government with the NPP, the NPF and others, and <b>N. Biren Singh</b>, a former Congress minister, became the state&apos;s
          first BJP chief minister.
        </Card>
      ),
    },
    {
      id: "2017-votes",
      chapter: "2017",
      place: "loktak",
      year: 1,
      mode: "focus",
      layout: "chart",
      focus: BIG,
      counter: { value: `${r(2017, "BJP").share.toFixed(1)}%`, label: "of the vote for the BJP, more than Congress, for fewer seats", color: partyColor("BJP") },
      card: (
        <Card kicker="2017" title="More votes, fewer seats">
          The BJP won <b>{r(2017, "BJP").share.toFixed(1)}%</b> of the vote to Congress&apos;s <b>{r(2017, "INC").share.toFixed(1)}%</b>, but
          seven fewer seats. In first-past-the-post, what counts is where the votes fall, not only how many there are.
          <VotesVsSeats of={f.st.seats} rows={[r(2017, "BJP"), r(2017, "INC")]} />
        </Card>
      ),
    },
    {
      id: "2022",
      chapter: "2022",
      place: "imakeithel",
      year: 2,
      mode: "winners",
      labels: [{ no: no("Heingang"), text: "Heingang: N. Biren Singh" }],
      counter: { value: String(r(2022, "BJP").seats), label: "seats for the BJP: a majority of its own", color: partyColor("BJP") },
      card: (
        <Card kicker="2022" title="The BJP on its own" faces={["biren"]}>
          The BJP won {r(2022, "BJP").seats} seats, a majority without partners. Congress fell from {r(2017, "INC").seats} to{" "}
          {r(2022, "INC").seats}. In all, {flips(1, 2)} of the 60 seats changed party.
        </Card>
      ),
    },
    {
      id: "2022-hills",
      chapter: "2022",
      place: "dzukou",
      year: 2,
      mode: "winners",
      zoom: hills.map((x) => x.no),
      counter: {
        value: `${hills.length - wonBy(hills, 2, BIG)} of ${hills.length}`,
        label: "hill seats won by neither the BJP nor Congress",
        color: partyColor("NPF"),
      },
      card: (
        <Card kicker="2022" title="The hills vote their own way">
          Nineteen of the {hills.length} hill seats are reserved for Scheduled Tribes. In 2022 regional parties and independents won{" "}
          {hills.length - wonBy(hills, 2, BIG)} of the {hills.length}: the NPF in the Naga hills, the new Kuki People&apos;s Alliance in Saikul
          and Singhat, and the NPP and the JD(U) in both the valley and the hills.
        </Card>
      ),
    },
    {
      id: "2023",
      chapter: "2027",
      place: "loktak",
      year: 2,
      mode: "blank",
      card: (
        <Card kicker="Since 2023" title="Violence, and a government that fell">
          Fighting between Meitei and Kuki-Zo communities broke out in May 2023. More than 200 people were killed and tens of thousands
          driven from their homes, many of them still in camps. Biren Singh resigned in February 2025 and the state came under
          President&apos;s rule. A new BJP-led government under <b>Yumnam Khemchand Singh</b> took office in February 2026.
        </Card>
      ),
    },
    closeStep(f, "imakeithel", "Manipur's margins are among the thinnest anywhere."),
    nextStep(
      f,
      "Manipur is due to vote in early 2027, with 31 seats needed to govern. Who can vote safely, and where, will matter as much as any swing. Look at how the numbers stood in 2022, then follow the campaign or look up your own seat.",
      "loktak",
    ),
  ];
}
