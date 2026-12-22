import { partyColor } from "@/lib/parties";
import { Card, VotesVsSeats, closeStep, facts, introStep, nextStep, type Step } from "./kit";

export function uttarakhand(): Step[] {
  const f = facts("uttarakhand");
  const { r, flips, no, inRegion, wonBy } = f;
  const kumaon = inRegion("Kumaon");
  const garhwal = inRegion("Garhwal");

  return [
    introStep(
      f,
      "The state that never re-elected anyone, until it did",
      "From its birth in 2000, Uttarakhand threw out every government it had, until 2022. Scroll through three elections in its 70 seats, and what they mean for 2027.",
      "nandadevi",
    ),
    {
      id: "2012",
      chapter: "2012",
      place: "harkipauri",
      year: 0,
      mode: "winners",
      counter: { value: `${r(2012, "INC").seats} vs ${r(2012, "BJP").seats}`, label: "seats for Congress and the BJP", color: partyColor("INC") },
      card: (
        <Card kicker="2012" title="A one-seat lead" faces={["harishrawat"]}>
          Congress won {r(2012, "INC").seats} seats and the BJP {r(2012, "BJP").seats}, with less than a point between them in votes.
          Congress governed with the BSP, independents and a regional party, first under Vijay Bahuguna and from 2014 under{" "}
          <b>Harish Rawat</b>.
        </Card>
      ),
    },
    {
      id: "2017",
      chapter: "2017",
      place: "kedarnath",
      year: 1,
      mode: "flips",
      counter: { value: String(flips(0, 1)), label: "of 70 seats changed party", color: partyColor("BJP") },
      card: (
        <Card kicker="2017" title="The BJP sweeps the hills" faces={["modi"]}>
          The BJP won {r(2017, "BJP").seats} of 70 seats. The map lights up only the seats that changed hands: {flips(0, 1)} of them.
          Harish Rawat, the chief minister, stood in two seats and lost both.
        </Card>
      ),
    },
    {
      id: "2017-votes",
      chapter: "2017",
      place: "nainital",
      year: 1,
      mode: "focus",
      layout: "chart",
      focus: ["INC"],
      counter: { value: `${r(2012, "INC").seats} → ${r(2017, "INC").seats}`, label: "Congress seats, on almost the same vote share", color: partyColor("INC") },
      card: (
        <Card kicker="2017" title="Same votes, a third of the seats">
          Congress won <b>{r(2017, "INC").share.toFixed(1)}%</b> of the vote, almost what it had in 2012. What changed was the other side:
          the BJP gained {(r(2017, "BJP").share - r(2012, "BJP").share).toFixed(0)} points while the BSP, independents and small parties
          shrank. In a two-way fight, a third of the vote is no longer enough.
          <VotesVsSeats
            of={f.st.seats}
            rows={[
              { ...r(2012, "INC"), label: "INC 2012" },
              { ...r(2017, "INC"), label: "INC 2017" },
            ]}
          />
        </Card>
      ),
    },
    {
      id: "2022",
      chapter: "2022",
      place: "kedarnath",
      year: 2,
      mode: "winners",
      labels: [
        { no: no("Khatima"), text: "Khatima: CM Dhami loses" },
        { no: no("Lalkuan"), text: "Lalkuan: Rawat loses" },
      ],
      counter: { value: String(r(2022, "BJP").seats), label: "seats for the BJP: re-elected", color: partyColor("BJP") },
      card: (
        <Card kicker="2022" title="Voted back in, without its captain" faces={["dhami", "harishrawat"]}>
          The BJP kept a clear majority with {r(2022, "BJP").seats} seats, the first government the state had returned. But{" "}
          <b>Pushkar Singh Dhami</b>, its chief minister, lost his own seat, Khatima. The party kept him, and he won a by-election in
          Champawat weeks later. Harish Rawat lost too, in Lalkuan.
        </Card>
      ),
    },
    {
      id: "2022-inc",
      chapter: "2022",
      place: "nainital",
      year: 2,
      mode: "focus",
      zoom: kumaon.map((x) => x.no),
      focus: ["INC"],
      counter: { value: `${r(2017, "INC").seats} → ${r(2022, "INC").seats}`, label: "Congress seats, 2017 to 2022", color: partyColor("INC") },
      card: (
        <Card kicker="2022" title="Congress recovers in Kumaon">
          Congress rose to {r(2022, "INC").share.toFixed(1)}% of the vote and {r(2022, "INC").seats} seats. Its best ground was Kumaon in the
          east, with {wonBy(kumaon, 2, ["INC"])} of {kumaon.length} seats, against {wonBy(garhwal, 2, ["INC"])} of {garhwal.length} in Garhwal.
        </Card>
      ),
    },
    closeStep(f, "valley", "Hill seats are small, so a few hundred votes can settle them."),
    nextStep(
      f,
      "Uttarakhand votes again in early 2027. The BJP wants a third term running and needs 36 of these seats. How big a swing would Congress need to stop it? Try it, then follow the campaign or look up your own seat.",
      "nandadevi",
    ),
  ];
}
