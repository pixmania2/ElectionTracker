import type { Metadata } from "next";
import Link from "next/link";
import { Face } from "@/components/Avatar";
import FindSeat from "@/components/FindSeat";
import StoryScroll, { type StorySeat, type StoryStep } from "@/components/story/StoryScroll";
import { getMap, getSeats, getStateSummary } from "@/lib/data";
import { party, partyColor } from "@/lib/parties";

export const metadata: Metadata = {
  title: "How UP voted, 2012 to 2022",
  description: "A scrolling story of three Uttar Pradesh elections: the SP's 2012 sweep, the BJP's 2017 wave, and 2022's re-election.",
};

export default function StoryPage() {
  const map = getMap();
  const seats = getSeats();
  const state = getStateSummary();
  const shapeOf = new Map(map.seats.map((s) => [s.no, s]));
  const storySeats: StorySeat[] = seats.map((s) => ({
    no: s.no,
    slug: s.slug,
    name: s.name,
    d: shapeOf.get(s.no)!.d,
    cx: shapeOf.get(s.no)!.cx,
    cy: shapeOf.get(s.no)!.cy,
    winners: s.elections.map((e) => e.winner.party),
    marginPct: s.elections.map((e) => e.marginPct),
  }));

  const r = (year: number, code: string) => state.find((y) => y.year === year)!.parties.find((p) => p.party === code)!;
  const flips = (a: number, b: number) => seats.filter((s) => s.elections[a].winner.party !== s.elections[b].winner.party).length;
  const close22 = seats.filter((s) => (s.elections[2].marginPct ?? 99) < 5).length;
  const under1000 = seats.filter((s) => (s.elections[2].margin ?? 1e9) < 1000).length;
  const closest = [...seats].sort((a, b) => (a.elections[2].margin ?? 1e9) - (b.elections[2].margin ?? 1e9))[0];
  const no = (name: string) => seats.find((x) => x.name === name)!.no;
  const east = seats.filter((x) => x.subRegion === "East");
  const eastSp22 = east.filter((x) => ["SP", "RLD", "SBSP"].includes(x.elections[2].winner.party)).length;
  const eastSp17 = east.filter((x) => x.elections[1].winner.party === "SP").length;
  const bspSeat = seats.find((x) => x.elections[2].winner.party === "BSP")!;

  const steps: (StoryStep & { card: React.ReactNode })[] = [
    {
      id: "intro",
      chapter: "Start",
      place: "ghats",
      year: 0,
      mode: "blank",
      card: (
        <>
          <p className="gilded w-fit font-poster text-5xl">तीन चुनाव</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Three elections, three different Uttar Pradeshes
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-fog-300">
            One in six Indians lives in UP, and its 403 seats can swing completely in a single vote. Scroll to see how the state
            changed hands twice in ten years, and what that means for 2027.
          </p>
          <p className="mt-5 font-semibold text-fog-100">Where do you vote? Pick your seat and the story will follow it.</p>
          <FindSeat
            compact
            stay
            seats={seats.map((x) => ({ no: x.no, slug: x.slug, name: x.name, district: x.district, party: x.elections[2].winner.party }))}
          />
          <p className="mt-6 text-sm text-voter">Scroll ↓</p>
        </>
      ),
    },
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
          <VotesVsSeats rows={[r(2017, "BSP"), r(2017, "SP")]} />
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
    {
      id: "close",
      chapter: "2027",
      place: "jhansi",
      year: 2,
      mode: "close",
      labels: [{ no: closest.no, text: `${closest.name}: ${closest.elections[2].margin} votes` }],
      counter: { value: String(close22), label: "seats won by under 5% in 2022", color: "#f2b83b" },
      card: (
        <Card kicker="2027" title="Where it will be decided">
          A big majority hides a lot of close fights. In 2022, {close22} seats were won by less than 5% of the vote and {under1000} by
          fewer than 1,000 votes. The closest, <Link href={`/seat/${closest.slug}`}>{closest.name}</Link>, went to{" "}
          {party(closest.elections[2].winner.party).short} by just {closest.elections[2].margin} votes.
        </Card>
      ),
    },
    {
      id: "next",
      chapter: "2027",
      place: "taj",
      year: 2,
      mode: "winners",
      layout: "chart",
      card: (
        <>
          <p className="gilded w-fit font-poster text-5xl">2027</p>
          <h2 className="mt-1 font-display text-3xl font-bold">What comes next</h2>
          <p className="mt-3 leading-relaxed text-fog-300">
            UP votes again in early 2027. The NDA needs to hold 202 of these seats. Your turn: how big a swing would the SP need to
            take power? Try it, then follow the campaign or look up your own seat.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/2027" className="rounded-xl bg-voter px-4 py-2 font-semibold text-ink-950 hover:bg-genda">
              Build your own 2027
            </Link>
            <Link href="/2027#coverage" className="rounded-xl border border-ink-600 px-4 py-2 font-semibold hover:border-fog-500">
              Campaign coverage
            </Link>
            <Link href="/party" className="rounded-xl border border-ink-600 px-4 py-2 font-semibold hover:border-fog-500">
              The parties
            </Link>
            <Link href="/" className="rounded-xl border border-ink-600 px-4 py-2 font-semibold hover:border-fog-500">
              The 3D map
            </Link>
          </div>
        </>
      ),
    },
  ];

  return (
    <div className="py-6">
      <StoryScroll seats={storySeats} steps={steps.map(({ card, ...step }) => (void card, step))} width={map.width} height={map.height}>
        {steps.map((s) => (
          <div key={s.id}>{s.card}</div>
        ))}
      </StoryScroll>
    </div>
  );
}

function Card({ kicker, title, faces = [], children }: { kicker: string; title: string; faces?: string[]; children: React.ReactNode }) {
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-mono text-sm text-voter">{kicker}</p>
          <h2 className="mt-1 font-display text-2xl font-bold leading-tight sm:text-3xl">{title}</h2>
        </div>
        {faces.length > 0 && (
          <div className="flex shrink-0 -space-x-3">
            {faces.map((id) => (
              <Face key={id} id={id} size={56} />
            ))}
          </div>
        )}
      </div>
      <div className="mt-4 leading-relaxed text-fog-300 [&_a]:text-voter [&_a]:underline [&_b]:text-fog-100">{children}</div>
    </>
  );
}

function VotesVsSeats({ rows }: { rows: { party: string; seats: number; share: number }[] }) {
  return (
    <div className="mt-5 grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 text-xs">
      {rows.map((r) => (
        <div key={r.party} className="contents">
          <span className="font-semibold" style={{ color: partyColor(r.party) }}>
            {party(r.party).short}
          </span>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="h-2 rounded-full" style={{ width: `${r.share * 2}%`, background: partyColor(r.party) }} />
              <span className="font-mono text-fog-500">{r.share.toFixed(1)}% votes</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-2 rounded-full opacity-60" style={{ width: `${(r.seats / 403) * 200}%`, background: partyColor(r.party) }} />
              <span className="font-mono text-fog-500">{r.seats} seats</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
