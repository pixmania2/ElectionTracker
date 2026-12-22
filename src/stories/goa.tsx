import { partyColor } from "@/lib/parties";
import { Card, VotesVsSeats, closeStep, facts, introStep, nextStep, type Step } from "./kit";

export function goa(): Step[] {
  const f = facts("goa");
  const { r, flips, no } = f;

  return [
    introStep(
      f,
      "Winning the vote is only half of it",
      "Goa's 40 seats are the smallest in the five states here, and what happens after the count can matter as much as the count itself. Scroll through three elections, and what they mean for 2027.",
      "bomjesus",
    ),
    {
      id: "2012",
      chapter: "2012",
      place: "aguada",
      year: 0,
      mode: "winners",
      counter: { value: String(r(2012, "BJP").seats), label: "seats for the BJP: a bare majority", color: partyColor("BJP") },
      card: (
        <Card kicker="2012" title="Parrikar's majority">
          The BJP under <b>Manohar Parrikar</b> won {r(2012, "BJP").seats} of 40 seats, just enough to govern alone, and its ally the MGP won{" "}
          {r(2012, "MAG").seats}. Congress fell to {r(2012, "INC").seats}.
        </Card>
      ),
    },
    {
      id: "2017",
      chapter: "2017",
      place: "palolem",
      year: 1,
      mode: "winners",
      counter: { value: `${r(2017, "INC").seats} vs ${r(2017, "BJP").seats}`, label: "seats for Congress and the BJP. The BJP formed the government", color: partyColor("INC") },
      card: (
        <Card kicker="2017" title="First in seats, out of power" faces={["sardesai"]}>
          Congress won the most seats, {r(2017, "INC").seats}, four short of a majority. Within days the BJP, with {r(2017, "BJP").seats},
          had signed up Goa Forward, the MGP and independents, and Parrikar was back as chief minister. In 2019, ten Congress MLAs
          joined the BJP.
        </Card>
      ),
    },
    {
      id: "2017-votes",
      chapter: "2017",
      place: "dudhsagar",
      year: 1,
      mode: "focus",
      layout: "chart",
      focus: ["INC", "BJP"],
      counter: { value: `${r(2017, "BJP").share.toFixed(1)}%`, label: "of the vote for the BJP, more than Congress, for fewer seats", color: partyColor("BJP") },
      card: (
        <Card kicker="2017" title="More votes, fewer seats">
          The BJP won <b>{r(2017, "BJP").share.toFixed(1)}%</b> of the vote to Congress&apos;s <b>{r(2017, "INC").share.toFixed(1)}%</b>, but
          fewer seats. In first-past-the-post, what counts is where the votes fall, not only how many there are.
          <VotesVsSeats of={f.st.seats} rows={[r(2017, "BJP"), r(2017, "INC")]} />
        </Card>
      ),
    },
    {
      id: "2022",
      chapter: "2022",
      place: "aguada",
      year: 2,
      mode: "winners",
      labels: [{ no: no("Sanquelim"), text: "Sanquelim: Pramod Sawant" }],
      counter: { value: String(r(2022, "BJP").seats), label: "seats for the BJP: one short of a majority", color: partyColor("BJP") },
      card: (
        <Card kicker="2022" title="One seat short" faces={["sawant", "sudin"]}>
          In its first election since Parrikar&apos;s death, the BJP under <b>Pramod Sawant</b> won {r(2022, "BJP").seats} seats, one short of a
          majority. The MGP and independents backed it. Between 2017 and 2022, {flips(1, 2)} of the 40 seats changed party. That
          September, eight of Congress&apos;s {r(2022, "INC").seats} MLAs crossed to the BJP.
        </Card>
      ),
    },
    {
      id: "2022-new",
      chapter: "2022",
      place: "palolem",
      year: 2,
      mode: "focus",
      focus: ["AAAP", "RGP", "GFP"],
      labels: [
        { no: no("Benaulim"), text: "Benaulim: AAP" },
        { no: no("St. Andre"), text: "St. Andre: RGP" },
        { no: no("Fatorda"), text: "Fatorda: Goa Forward" },
      ],
      counter: { value: `${r(2022, "RGP").share.toFixed(1)}%`, label: "of the vote for the new RGP, and one seat", color: partyColor("RGP") },
      card: (
        <Card kicker="2022" title="New parties split the field" faces={["viresh", "kejriwal"]}>
          The Revolutionary Goans won {r(2022, "RGP").share.toFixed(1)}% of the vote in their first election and {r(2022, "RGP").seats} seat. AAP won{" "}
          {r(2022, "AAAP").seats} seats with {r(2022, "AAAP").share.toFixed(1)}%. The Trinamool Congress took {r(2022, "AITC").share.toFixed(1)}% and
          nothing. Together they had more than a fifth of the vote, and the BJP won with a third.
        </Card>
      ),
    },
    closeStep(f, "dudhsagar", "With about 30,000 voters in a seat, every contest is a small one."),
    nextStep(
      f,
      "Goa votes again in early 2027, and 21 seats make a majority. Whether the opposition fights together may matter more than any swing. Try it both ways, then follow the campaign or look up your own seat.",
      "bomjesus",
    ),
  ];
}
