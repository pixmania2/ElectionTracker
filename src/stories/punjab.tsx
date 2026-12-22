import { partyColor } from "@/lib/parties";
import { Card, VotesVsSeats, closeStep, facts, introStep, nextStep, type Step } from "./kit";

export function punjab(): Step[] {
  const f = facts("punjab");
  const { r, flips, no, inRegion, wonBy } = f;
  const malwa = inRegion("Malwa");
  const allied12 = r(2012, "SAD").seats + r(2012, "BJP").seats;
  const alliedShare12 = r(2012, "SAD").share + r(2012, "BJP").share;

  return [
    introStep(
      f,
      "Three elections, three different rulers",
      "The Akali Dal, then Congress, then the Aam Aadmi Party: Punjab has handed its 117 seats to someone new each time. Scroll to see how, and what that means for 2027.",
      "goldentemple",
    ),
    {
      id: "2012",
      chapter: "2012",
      place: "virasat",
      year: 0,
      mode: "winners",
      counter: { value: String(allied12), label: "seats for the Akali Dal and the BJP together", color: partyColor("SAD") },
      card: (
        <Card kicker="2012" title="The Akalis hold on" faces={["sukhbir"]}>
          The Akali Dal and its ally, the BJP, won {allied12} seats, and <b>Parkash Singh Badal</b> stayed chief minister. No Punjab
          government had been re-elected since the state took its present shape in 1966. It was close: {alliedShare12.toFixed(1)}% of the
          vote for the allies, {r(2012, "INC").share.toFixed(1)}% for Congress.
        </Card>
      ),
    },
    {
      id: "2017",
      chapter: "2017",
      place: "qilamubarak",
      year: 1,
      mode: "flips",
      counter: { value: String(flips(0, 1)), label: "of 117 seats changed party", color: partyColor("INC") },
      card: (
        <Card kicker="2017" title="Congress comes back">
          After ten years of Akali rule, Congress under <b>Amarinder Singh</b> won {r(2017, "INC").seats} seats, up from{" "}
          {r(2012, "INC").seats}. The map lights up only the seats that changed hands: {flips(0, 1)} of them.
        </Card>
      ),
    },
    {
      id: "2017-votes",
      chapter: "2017",
      place: "virasat",
      year: 1,
      mode: "focus",
      layout: "chart",
      focus: ["SAD", "AAAP"],
      counter: {
        value: `${r(2017, "SAD").seats} vs ${r(2017, "AAAP").seats}`,
        label: "seats for the Akali Dal and AAP, despite the Akalis getting more votes",
        color: partyColor("AAAP"),
      },
      card: (
        <Card kicker="2017" title="A newcomer takes second place" faces={["kejriwal"]}>
          AAP had never fought a Punjab assembly election. It won <b>{r(2017, "AAAP").share.toFixed(1)}%</b> of the vote, less than the
          Akali Dal&apos;s <b>{r(2017, "SAD").share.toFixed(1)}%</b>, but more seats, and became the main opposition. In
          first-past-the-post, votes bunched in the right seats win more than votes spread evenly.
          <VotesVsSeats of={f.st.seats} rows={[r(2017, "SAD"), r(2017, "AAAP")]} />
        </Card>
      ),
    },
    {
      id: "2022",
      chapter: "2022",
      place: "jallianwala",
      year: 2,
      mode: "winners",
      labels: [{ no: no("Dhuri"), text: "Dhuri: Bhagwant Mann" }],
      counter: { value: String(r(2022, "AAAP").seats), label: "of 117 seats for the Aam Aadmi Party", color: partyColor("AAAP") },
      card: (
        <Card kicker="2022" title="The broom sweeps" faces={["mann", "kejriwal"]}>
          AAP won {r(2022, "AAAP").seats} seats with {r(2022, "AAAP").share.toFixed(1)}% of the vote. Congress fell to{" "}
          {r(2022, "INC").seats} and the Akali Dal to {r(2022, "SAD").seats}. <b>Bhagwant Mann</b>, a comedian turned MP, became chief
          minister.
        </Card>
      ),
    },
    {
      id: "2022-giants",
      chapter: "2022",
      place: "virasat",
      year: 2,
      mode: "blank",
      labels: [
        { no: no("Chamkaur Sahib"), text: "Channi, sitting CM" },
        { no: no("Lambi"), text: "Parkash S. Badal" },
        { no: no("Jalalabad"), text: "Sukhbir S. Badal" },
        { no: no("Patiala"), text: "Amarinder Singh" },
        { no: no("Amritsar East"), text: "Navjot S. Sidhu" },
      ],
      counter: { value: "4", label: "current and former chief ministers beaten on one day", color: partyColor("AAAP") },
      card: (
        <Card kicker="2022" title="The giants fall" faces={["channi", "sukhbir"]}>
          Nearly every big name lost to an AAP candidate. <b>Charanjit Singh Channi</b>, the Congress chief minister, lost both seats he
          stood in. Parkash Singh Badal, five times chief minister, lost Lambi, his son Sukhbir lost Jalalabad, and Amarinder Singh, by
          then in a party of his own, lost Patiala. Rajinder Kaur Bhattal, another former chief minister, lost Lehra.
        </Card>
      ),
    },
    {
      id: "2022-malwa",
      chapter: "2022",
      place: "qilamubarak",
      year: 2,
      mode: "winners",
      zoom: malwa.map((x) => x.no),
      counter: { value: `${wonBy(malwa, 2, ["AAAP"])} of ${malwa.length}`, label: "Malwa seats for AAP", color: partyColor("AAAP") },
      card: (
        <Card kicker="2022" title="Malwa decides">
          South of the Sutlej lies more than half of Punjab&apos;s assembly. AAP won {wonBy(malwa, 2, ["AAAP"])} of Malwa&apos;s{" "}
          {malwa.length} seats, up from {wonBy(malwa, 1, ["AAAP"])} in 2017. In Majha and Doaba, where it was weaker, it still won{" "}
          {r(2022, "AAAP").seats - wonBy(malwa, 2, ["AAAP"])} of {f.seats.length - malwa.length}.
        </Card>
      ),
    },
    closeStep(f, "virasat", "Even a landslide has close fights."),
    nextStep(
      f,
      "Punjab votes again in early 2027. AAP needs to hold 59 of these seats against a Congress that led here in the 2024 Lok Sabha vote, and an Akali Dal back together with the BJP. How big a swing would it take? Try it, then follow the campaign or look up your own seat.",
      "goldentemple",
    ),
  ];
}
