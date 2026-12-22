import { partyColor } from "../parties";
import { AAP_RULE, BSP_RULE, gnews, nationalRules, partyReading, partyStats } from "./shared";
import type { StateContent } from "./types";

export const uttarakhand: StateContent = {
  hero: {
    title: "Three in a row for the BJP?",
    intro:
      "Uttarakhand had never re-elected a government until 2022. In early 2027 the BJP asks for a third term running. Every column is a constituency, coloured by who won it and raised by how comfortably.",
  },
  tallies: "A one-seat edge, then two BJP wins",
  regions: {
    hi: "गढ़वाल और कुमाऊं",
    title: "Two hill regions, one plain",
    intro:
      "Garhwal in the west and Kumaon in the east each have a share of the hills and of the crowded plains below. Each map is coloured by 2022 winners; the bars show how its seats split in each election.",
    note: "Regions follow the Trivedi Centre's grouping of constituencies. Haridwar counts with Garhwal and Udham Singh Nagar with Kumaon.",
    list: [
      { key: "Garhwal", place: "kedarnath", name: "Garhwal", hi: "गढ़वाल", note: "The char dham shrines, Dehradun, and Haridwar in the plains" },
      { key: "Kumaon", place: "nainital", name: "Kumaon", hi: "कुमाऊं", note: "Nainital, Almora and the farms of Udham Singh Nagar" },
    ],
  },
  faces: [
    { title: "In power", hi: "सत्ता में", people: ["dhami", "ritukhanduri", "modi"] },
    { title: "Congress", hi: "कांग्रेस", people: ["godiyal", "harishrawat", "rahul"] },
    { title: "On its own", hi: "अकेले", people: ["mayawati"] },
  ],
  partyIntro: "Who is fighting for Uttarakhand in 2027. It has mostly been a straight contest between the BJP and Congress. Seat counts are from 2022.",
  groups: [
    { key: "GOV", title: "In power", hi: "सत्ता में", note: "The BJP has governed since 2017." },
    { key: "INC", title: "The main challenge", hi: "मुख्य चुनौती", note: "Congress, 6.4 points behind in 2022." },
    { key: "ALONE", title: "Other parties", hi: "अन्य दल", note: "Small shares that can decide close seats." },
  ],
  profiles: [
    {
      slug: "bjp",
      codes: ["BJP"],
      name: "Bharatiya Janata Party",
      hi: "भारतीय जनता पार्टी",
      symbol: { en: "Lotus", hi: "कमल", emoji: "🪷" },
      founded: "1980",
      group: "GOV",
      alliance: "In government, seeking a third term",
      allianceShort: "Seeking a third term in 2027",
      leaders: ["dhami", "ritukhanduri", "modi"],
      place: "kedarnath",
      story:
        "The BJP won 57 seats in 2017 and changed chief minister twice in 2021, ending with Pushkar Singh Dhami. In 2022 it became the first party to be re-elected in Uttarakhand, though Dhami lost his own seat, Khatima, and returned through a by-election in Champawat.",
      base: "Even across the state in 2022: 44% in Garhwal and 45% in Kumaon. The Lokniti-CSDS survey found over three in four Brahmins and two in three Thakurs in the Garhwal hills voted for it.",
      sources: [
        { label: "The Hindu / Lokniti-CSDS post-poll survey, 2022", url: "https://inkl.com/news/thakur-brahmin-combine-further-consolidated-behind-bjp-in-uttarakhand" },
        { label: "Wikipedia: 2022 Uttarakhand Legislative Assembly election", url: "https://en.wikipedia.org/wiki/2022_Uttarakhand_Legislative_Assembly_election" },
      ],
    },
    {
      slug: "inc",
      codes: ["INC"],
      name: "Indian National Congress",
      hi: "भारतीय राष्ट्रीय कांग्रेस",
      symbol: { en: "Hand", hi: "हाथ", emoji: "✋" },
      founded: "1885",
      group: "INC",
      alliance: "Main opposition",
      allianceShort: "Main opposition in 2027",
      leaders: ["godiyal", "harishrawat", "rahul"],
      place: "nandadevi",
      story:
        "Congress governed from 2012 to 2017, a term broken by a revolt of its own MLAs and a spell of President's Rule in 2016. It fell to 11 seats in 2017 and recovered to 19 in 2022. Ganesh Godiyal, its state president, lost Srinagar in 2022 by a narrow margin.",
      base: "Stronger in Kumaon (40%) than Garhwal (36%) in 2022. The Lokniti-CSDS survey found over three in four Muslims voted for it, and that its share of Dalit votes doubled from 2017.",
      sources: [
        { label: "The Hindu / Lokniti-CSDS post-poll survey, 2022", url: "https://inkl.com/news/thakur-brahmin-combine-further-consolidated-behind-bjp-in-uttarakhand" },
        { label: "Wikipedia: 2016 Uttarakhand political crisis", url: "https://en.wikipedia.org/wiki/2016_Uttarakhand_political_crisis" },
      ],
    },
    {
      slug: "bsp",
      codes: ["BSP"],
      name: "Bahujan Samaj Party",
      hi: "बहुजन समाज पार्टी",
      symbol: { en: "Elephant", hi: "हाथी", emoji: "🐘" },
      founded: "1984",
      group: "ALONE",
      alliance: "Fighting on its own",
      allianceShort: "Going it alone in 2027",
      leaders: ["mayawati"],
      place: "harkipauri",
      story:
        "A force only in the plains. It won 3 seats in 2012, none in 2017 and 2 in 2022, all in Haridwar district, while its statewide share slid from 12% to under 5%.",
      base: "Haridwar district, where it took 19% in 2022; no other district gave it 5%. The Lokniti-CSDS survey put its share of Dalit votes at 16%, down from 39% in 2012.",
      sources: [
        { label: "The Hindu / Lokniti-CSDS post-poll survey, 2022", url: "https://inkl.com/news/thakur-brahmin-combine-further-consolidated-behind-bjp-in-uttarakhand" },
      ],
    },
    {
      slug: "aap",
      codes: ["AAAP"],
      name: "Aam Aadmi Party",
      hi: "आम आदमी पार्टी",
      symbol: { en: "Broom", hi: "झाड़ू", emoji: "🧹" },
      founded: "2012",
      group: "ALONE",
      alliance: "Plans for 2027 not confirmed here",
      allianceShort: "Third-party contender",
      leaders: ["kejriwal"],
      place: "valley",
      story: "AAP fought almost every seat in 2022, its first assembly election in the state, and took 3.3% of the vote without winning one.",
      base: "Its best districts were Bageshwar (14%) and Udham Singh Nagar (7%). The Lokniti-CSDS survey found 14% of Sikhs voted for it.",
      sources: [
        { label: "The Hindu / Lokniti-CSDS post-poll survey, 2022", url: "https://inkl.com/news/thakur-brahmin-combine-further-consolidated-behind-bjp-in-uttarakhand" },
      ],
    },
    {
      slug: "ukd",
      codes: ["UKKD", "UKDP"],
      name: "Uttarakhand Kranti Dal",
      hi: "उत्तराखंड क्रांति दल",
      founded: "1979",
      group: "ALONE",
      alliance: "Regional party",
      allianceShort: "Regional party",
      leaders: [],
      place: "nandadevi",
      story:
        "The party of the movement that won statehood in 2000. Splits have worn it down: a faction, UKD (P), won its last seat, Yamunotri, in 2012. Results for both factions are added together here.",
      base: "Its best districts in 2022 were in the hills: Tehri Garhwal (6%), Almora and Rudraprayag (4% each). It campaigns for a capital at Gairsain and a stricter land law.",
      sources: [
        { label: "ThePrint: the party that fought for statehood", url: "https://theprint.in/politics/2-decades-after-state-formed-party-which-fought-for-uttarakhand-hopes-to-make-poll-comeback/828978" },
        { label: "Wikipedia: Uttarakhand Kranti Dal", url: "https://en.wikipedia.org/wiki/Uttarakhand_Kranti_Dal" },
      ],
    },
  ],
  swingTeaser: "Move votes between the BJP, Congress and the BSP, and watch all 70 seats recount. A few points are enough.",
  storyMeta: "A scrolling story of three Uttarakhand elections: the 2012 photo finish, the BJP's 2017 wave, and the first re-election in 2022.",
  mlas: {
    wave: "Safer than it used to be. Half the sitting MLAs who stood again won in 2017, and two in three did in 2022.",
    switching: "Moves run both ways between the two big parties, which many leaders have crossed between.",
  },
  explainer: {
    house: (
      <>
        Each seat elects one MLA for five years. A party or alliance needs <b>36</b> to govern on its own. Uttarakhand has no upper house, so
        the Vidhan Sabha is the whole legislature.
      </>
    ),
    fptp: (r) => (
      <>
        In 2012 Congress won {r(2012, "INC").share.toFixed(1)}% and {r(2012, "INC").seats} seats, the BJP {r(2012, "BJP").share.toFixed(1)}% and{" "}
        {r(2012, "BJP").seats}. In 2022 a lead of {(r(2022, "BJP").share - r(2022, "INC").share).toFixed(1)} points gave the BJP{" "}
        {r(2022, "BJP").seats} seats to Congress&apos;s {r(2022, "INC").seats}.
      </>
    ),
    reserved: "13 seats are reserved for Scheduled Caste candidates and 2, Chakrata and Nanakmatta, for Scheduled Tribe candidates.",
    phases: {
      n: "1",
      title: "day of polling in 2022",
      body: <>All of Uttarakhand voted on one day, 14 February 2022, and votes were counted on 10 March.</>,
    },
    ls: (
      <>
        Uttarakhand also sends 5 MPs to Parliament. Each Lok Sabha seat is made of 14 assembly seats. The BJP has won all five at every
        election since 2014, even while assembly results moved around.
      </>
    ),
    cm: (
      <>
        Pushkar Singh Dhami was chosen again in 2022 even though he had lost his own seat. A chief minister who is not an MLA has six
        months to become one, and he did so in a by-election in Champawat.
      </>
    ),
  },
  ls: {
    intro:
      "Uttarakhand elects 5 MPs, and the Election Commission counts each one's votes assembly seat by assembly seat. That lets every Lok Sabha election be read across the same 70 seats, two years after the last assembly vote.",
    stats: (n) => partyStats(n, 36),
    reading: (n) => `${partyReading(n, 36)} Voters here give the BJP far bigger leads in national elections than in state ones.`,
    contest: { 2014: "vs Congress", 2019: "vs Congress", 2024: "vs Congress" },
    splitText: "Congress does better when the assembly is at stake.",
  },
  people: {
    intro:
      "Most of the state is hilly, Hindu and thinly peopled; the plains districts of Haridwar and Udham Singh Nagar are denser and more mixed. Here is what the census says about each district, and how the reserved seats have voted.",
    focus: [{ key: "muslim", label: "Muslim", color: "#2fb35f", max: 35 }],
    group: { key: "sc", label: "Scheduled Caste", min: 10, max: 28 },
    mapText: (top) =>
      `Muslims live mostly in the plains: ${top("muslim")}. Scheduled Castes are spread across hills and plains, peaking in ${top("sc")}.`,
    reserved: {
      type: "SC",
      text: (won) =>
        `Only SC candidates may stand in an SC seat, but everyone votes, and SC voters are a minority. The BJP won ${won(0, "BJP")} of the reserved seats in 2012, ${won(1, "BJP")} in 2017 and ${won(2, "BJP")} in 2022.`,
    },
    reservedNote: "13 seats are reserved for Scheduled Castes and 2, Chakrata and Nanakmatta, for Scheduled Tribes.",
    scatters: [
      { title: "Muslim share and the BSP vote", x: "muslim", xLabel: "Muslim share of population", parties: ["BSP"], yLabel: "BSP vote, 2022", color: partyColor("BSP") },
      { title: "Scheduled Caste share and the Congress vote", x: "sc", xLabel: "Scheduled Caste share of population", parties: ["INC"], yLabel: "Congress vote, 2022", color: partyColor("INC") },
    ],
    scatterText: "a district with more Muslims voting more for the BSP does not say how many Muslims did. With only 13 districts, one or two can bend the line.",
    districtsNote: "The state's 13 districts are the same as in 2011.",
  },
  sexRatio: 963,
  ageParties: ["BJP", "INC", "BSP", "AAAP"],
  polls: [
    { key: "A", label: "BJP", color: partyColor("BJP"), members: ["BJP"], headers: /^(BJP|NDA)$/i },
    { key: "B", label: "INC", color: partyColor("INC"), members: ["INC"], headers: /^(INC|Congress|INDIA)$/i },
    { key: "C", label: "BSP", color: partyColor("BSP"), members: ["BSP"], headers: /^BSP$/i },
    { key: "others", label: "Others", color: "#8a7383", members: [], headers: /^others?$/i },
  ],
  news: {
    feeds: [
      { id: "gn-uk-election", url: gnews("Uttarakhand assembly election 2027", "en"), lang: "en" },
      { id: "gn-uk-dhami", url: gnews("Pushkar Singh Dhami 2027 election", "en"), lang: "en" },
      { id: "gn-uk-congress", url: gnews("Uttarakhand Congress 2027", "en"), lang: "en" },
      { id: "gn-hi-uk", url: gnews("उत्तराखंड विधानसभा चुनाव 2027", "hi"), lang: "hi" },
      { id: "the-hindu", outlet: "The Hindu", url: "https://www.thehindu.com/news/national/uttarakhand/feeder/default.rss", lang: "en", filter: true },
      { id: "garhwal-post", outlet: "Garhwal Post", url: "https://garhwalpost.in/feed/", lang: "en", filter: true },
      { id: "theprint-politics", outlet: "ThePrint", url: "https://theprint.in/category/politics/feed/", lang: "en", filter: true, national: true },
      { id: "amar-ujala", outlet: "Amar Ujala", url: "https://www.amarujala.com/rss/uttarakhand.xml", lang: "hi", filter: true },
    ],
    terms: [/\bdhami\b|godiyal|harish rawat/i, /धामी|गोदियाल|हरीश रावत/],
    about: /uttarakhand|dehradun|\bdhami\b|garhwal|kumaon|haridwar|उत्तराखंड|धामी/i,
    parties: [
      ...nationalRules("\\bdhami\\b", "godiyal|harish rawat|karan mahara", "धामी", "गोदियाल|हरीश रावत|माहरा"),
      BSP_RULE,
      AAP_RULE,
      { id: "UKKD", en: /\bUKD\b|kranti dal/i, hi: /क्रांति दल|यूकेडी|उक्रांद/ },
    ],
    stop: ["uttarakhand"],
    attention: ["BJP", "INC", "BSP", "AAAP", "UKKD"],
    outlets: "The Hindu, Garhwal Post, ThePrint and Amar Ujala",
    pollsPage: "2027_Uttarakhand_Legislative_Assembly_election",
  },
};
