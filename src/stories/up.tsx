import { partyColor } from "@/lib/parties";
import { Card, VotesVsSeats, closeStep, facts, introStep, nextStep, type Step } from "./kit";

export function up(): Step[] {
  const f = facts("up");
  const { r, flips, no, inRegion, wonBy } = f;
  const east = inRegion("East");
  const eastSp22 = wonBy(east, 2, ["SP", "RLD", "SBSP"]);
  const eastSp17 = wonBy(east, 1, ["SP"]);
  const bspSeat = f.seats.find((x) => x.elections[2].winner.party === "BSP")!;

  return [
    introStep(
      f,
      "Three elections, three different Uttar Pradeshes",
      "One in six Indians lives in UP, and its 403 seats can swing completely in a single vote. Scroll to see how the state changed hands twice in ten years, and what that means for 2027.",
      "ghats",
    ),
    {
      id: "2012",
      chapter: "2012",
      place: "imambara",
      year: 0,
      mode: "winners",
      counter: { value: String(r(2012, "SP").seats), label: "seats for the Samajwadi Party, a clear majority", color: partyColor("SP") },
      card: (
        <Card kicker="2012" title="The cycle sweeps the state" faces={["akhilesh", "mulayam"]}>
          The Samajwadi Party won {r(2012, "SP").seats} seats on {r(2012, "SP").share.toFixed(1)}% of the vote. Mulayam Singh Yadav
          handed the top job to his son, and <b>Akhilesh Yadav</b> became UP&apos;s youngest chief minister at 38.
        </Card>
      ),
    },
    {
      id: "2012-bsp",
      chapter: "2012",
      place: "sarnath",
      year: 0,
      mode: "focus",
      focus: ["BSP"],
      counter: { value: "206 → 80", label: "BSP seats, 2007 to 2012", color: partyColor("BSP") },
      card: (
        <Card kicker="2012" title="Mayawati loses power" faces={["mayawati"]}>
          Five years earlier the BSP had won a majority on its own. In 2012 it fell to {r(2012, "BSP").seats} seats, though it still
          drew {r(2012, "BSP").share.toFixed(1)}% of the vote. Hold on to that number: it matters later.
        </Card>
      ),
    },
    {
      id: "2017",
      chapter: "2017",
      place: "taj",
      year: 1,
      mode: "flips",
      counter: { value: String(flips(0, 1)), label: "of 403 seats changed party", color: partyColor("BJP") },
      card: (
        <Card kicker="2017" title="A saffron wave" faces={["modi", "yogi"]}>
          Riding Narendra Modi&apos;s popularity, the BJP won {r(2017, "BJP").seats} seats, its biggest UP win ever, up from{" "}
          {r(2012, "BJP").seats}. The map lights up only the seats that changed hands: {flips(0, 1)} of them. The party picked the
          Gorakhpur MP <b>Yogi Adityanath</b> as chief minister.
        </Card>
      ),
    },
    {
      id: "2017-votes",
      chapter: "2017",
      place: "sikri",
      year: 1,
      mode: "focus",
      layout: "chart",
      focus: ["SP", "BSP"],
      counter: { value: "19 vs 47", label: "seats for the BSP and the SP, despite the BSP getting more votes", color: partyColor("BSP") },
      card: (
        <Card kicker="2017" title="More votes, fewer seats">
          The BSP won <b>{r(2017, "BSP").share.toFixed(1)}%</b> of the vote, more than the SP&apos;s{" "}
          <b>{r(2017, "SP").share.toFixed(1)}%</b>, yet ended with {r(2017, "BSP").seats} seats to the SP&apos;s {r(2017, "SP").seats}.
          In first-past-the-post, votes spread evenly across the state win little; votes bunched in the right seats win a lot.
          <VotesVsSeats of={f.st.seats} rows={[r(2017, "BSP"), r(2017, "SP")]} />
        </Card>
      ),
    },
    {
      id: "2022",
      chapter: "2022",
      place: "rammandir",
      year: 2,
      mode: "winners",
      labels: [
        { no: no("Gorakhpur Urban"), text: "Gorakhpur Urban: Yogi Adityanath" },
        { no: no("Karhal"), text: "Karhal: Akhilesh Yadav" },
      ],
      counter: { value: String(r(2022, "BJP").seats), label: "seats for the BJP: re-elected", color: partyColor("BJP") },
      card: (
        <Card kicker="2022" title="Voted back in" faces={["yogi", "akhilesh"]}>
          The BJP lost seats but kept a clear majority with {r(2022, "BJP").seats}, and its vote share rose to{" "}
          {r(2022, "BJP").share.toFixed(1)}%. It was the first time in 37 years that UP returned a government for a second term.
        </Card>
      ),
    },
    {
      id: "2022-sp",
      chapter: "2022",
      place: "ghats",
      year: 2,
      mode: "focus",
      zoom: east.map((x) => x.no),
      focus: ["SP", "RLD", "SBSP"],
      counter: { value: `${r(2017, "SP").seats} → ${r(2022, "SP").seats}`, label: "SP seats, 2017 to 2022", color: partyColor("SP") },
      card: (
        <Card kicker="2022" title="The SP comes back fighting" faces={["akhilesh", "jayant", "rajbhar"]}>
          Allied with the RLD and the SBSP, Akhilesh Yadav&apos;s SP more than doubled its seats to {r(2022, "SP").seats} and took{" "}
          {r(2022, "SP").share.toFixed(1)}% of the vote, its best since 2012. The east, Purvanchal, moved most: the SP and its allies
          won {eastSp22} of its {east.length} seats, up from {eastSp17} for the SP in 2017. Both of those allies have since crossed over
          to the BJP.
        </Card>
      ),
    },
    {
      id: "2022-bsp",
      chapter: "2022",
      place: "sarnath",
      year: 2,
      mode: "focus",
      labels: [{ no: bspSeat.no, text: `${bspSeat.name}: the BSP's only seat` }],
      focus: ["BSP"],
      counter: { value: String(r(2022, "BSP").seats), label: "seat for the BSP", color: partyColor("BSP") },
      card: (
        <Card kicker="2022" title="The elephant stumbles" faces={["mayawati"]}>
          From 80 seats in 2012 to just {r(2022, "BSP").seats}. The BSP&apos;s vote share fell from {r(2012, "BSP").share.toFixed(1)}% to{" "}
          {r(2022, "BSP").share.toFixed(1)}%, and most of what it lost went to the BJP. Can it win them back, or will new Dalit voices
          such as Chandrashekhar Azad take its place?
        </Card>
      ),
    },
    closeStep(f, "jhansi"),
    nextStep(
      f,
      "UP votes again in early 2027. The NDA needs to hold 202 of these seats. Your turn: how big a swing would the SP need to take power? Try it, then follow the campaign or look up your own seat.",
      "taj",
    ),
  ];
}
