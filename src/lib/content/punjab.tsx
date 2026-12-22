import { partyColor } from "../parties";
import { BSP_RULE, gnews, nationalRules, partyReading, partyStats } from "./shared";
import type { StateContent } from "./types";

export const punjab: StateContent = {
  hero: {
    title: "Can the broom sweep twice?",
    intro:
      "The Aam Aadmi Party's only state government faces the voters in early 2027. Every column is a constituency, coloured by who won it and raised by how comfortably. Switch years to watch three different parties take Punjab.",
  },
  tallies: "Three elections, three different winners",
  regions: {
    hi: "तीन अंचल",
    title: "Three lands between the rivers",
    intro:
      "Punjab's rivers divide it into three regions with their own politics. Each map shows a region coloured by its 2022 winners; the bars show how its seats split in each election.",
    note: "Regions follow the Trivedi Centre's grouping of constituencies. Whoever wins Malwa, with well over half the seats, usually wins Punjab.",
    list: [
      { key: "Malwa", place: "qilamubarak", name: "Malwa", hi: "मालवा", note: "South of the Sutlej: cotton country, farm unions, and AAP's strongest ground" },
      { key: "Majha", place: "goldentemple", name: "Majha", hi: "माझा", note: "The border belt around Amritsar, historic centre of Sikh politics" },
      { key: "Doaba", place: "jallianwala", name: "Doaba", hi: "दोआबा", note: "Between the Beas and the Sutlej: large Dalit and emigrant communities" },
    ],
  },
  faces: [
    { title: "In power", hi: "सत्ता में", people: ["mann", "kejriwal"] },
    { title: "Congress", hi: "कांग्रेस", people: ["pargat", "channi", "rahul"] },
    { title: "Akali-BJP alliance", hi: "अकाली-भाजपा", people: ["sukhbir", "harsimrat", "ksdhillon"] },
  ],
  partyIntro:
    "Who is fighting for Punjab in 2027. The Akali Dal and the BJP announced in November 2026 that they would fight together again, six years after they split. Seat counts are from 2022.",
  groups: [
    { key: "GOV", title: "In power", hi: "सत्ता में", note: "AAP has governed Punjab since March 2022." },
    { key: "INC", title: "The main opposition", hi: "मुख्य विपक्ष", note: "Congress, second in 2022 and first in the 2024 Lok Sabha vote." },
    { key: "NDA", title: "Together again", hi: "फिर साथ", note: "The Akali Dal, as senior partner, and the BJP." },
    { key: "ALONE", title: "Outside the big three", hi: "अन्य", note: "Parties outside the three main sides." },
  ],
  profiles: [
    {
      slug: "aap",
      codes: ["AAAP"],
      name: "Aam Aadmi Party",
      hi: "आम आदमी पार्टी",
      symbol: { en: "Broom", hi: "झाड़ू", emoji: "🧹" },
      founded: "2012",
      group: "GOV",
      alliance: "In government, fighting on its own",
      allianceShort: "Defending Punjab in 2027",
      leaders: ["mann", "kejriwal"],
      place: "qilamubarak",
      story:
        "AAP arrived in Punjab by winning four Lok Sabha seats in 2014 and became the main opposition in 2017. In 2022 it swept the state with 92 of 117 seats, and Bhagwant Mann became chief minister. Since losing Delhi, Punjab is the only state it governs.",
      base: "Strongest in Malwa in 2022, with 47% of the vote and 66 of 69 seats. The Lokniti-CSDS survey found it won 56% of OBC Sikhs and a little over a third of upper-caste Hindus.",
      sources: [
        { label: "The Hindu / Lokniti-CSDS post-poll survey, 2022", url: "https://inkl.com/news/aap-wave-rises-on-support-from-all-castes-communities" },
        { label: "Wikipedia: Aam Aadmi Party", url: "https://en.wikipedia.org/wiki/Aam_Aadmi_Party" },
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
      alliance: "Main opposition, fighting against AAP",
      allianceShort: "Main opposition in 2027",
      leaders: ["pargat", "channi", "rahul"],
      place: "jallianwala",
      story:
        "Congress won 77 seats under Amarinder Singh in 2017, replaced him with Charanjit Singh Channi, the state's first Dalit chief minister, months before the 2022 election, and fell to 18. It recovered to win seven of Punjab's 13 Lok Sabha seats in 2024.",
      base: "Did best in Doaba (30%) and Majha (28%) in 2022, and only 20% in Malwa. The Lokniti-CSDS survey found its support fell sharply among Hindu and Sikh Dalits.",
      sources: [
        { label: "The Hindu / Lokniti-CSDS post-poll survey, 2022", url: "https://inkl.com/news/aap-wave-rises-on-support-from-all-castes-communities" },
        { label: "Wikipedia: 2022 Punjab Legislative Assembly election", url: "https://en.wikipedia.org/wiki/2022_Punjab_Legislative_Assembly_election" },
        { label: "Wikipedia: Charanjit Singh Channi", url: "https://en.wikipedia.org/wiki/Charanjit_Singh_Channi" },
      ],
    },
    {
      slug: "sad",
      codes: ["SAD"],
      name: "Shiromani Akali Dal",
      hi: "शिरोमणि अकाली दल",
      symbol: { en: "Scales", hi: "तराज़ू", emoji: "⚖️" },
      founded: "1920",
      group: "NDA",
      alliance: "Allied with the BJP, as senior partner",
      allianceShort: "Allied with the BJP in 2027",
      leaders: ["sukhbir", "harsimrat"],
      place: "goldentemple",
      story:
        "One of India's oldest regional parties, it governed Punjab with the BJP from 2007 to 2017, and in 2012 that alliance became the first government in the state to be re-elected in decades. It left the BJP in 2020 over the farm laws, fell to 3 seats in 2022, and renewed the alliance in November 2026.",
      base: "Its best districts in 2022 were Sri Muktsar Sahib, Tarn Taran and Ferozepur, with 29% to 32% of the vote.",
      sources: [
        { label: "The Federal: the alliance revived", url: "https://thefederal.com/elections-2027/bjp-akali-dal-end-six-year-split-revive-alliance-ahead-of-2027-punjab-elections-263942" },
        { label: "Wikipedia: Shiromani Akali Dal", url: "https://en.wikipedia.org/wiki/Shiromani_Akali_Dal" },
        { label: "Wikipedia: 2012 Punjab Legislative Assembly election", url: "https://en.wikipedia.org/wiki/2012_Punjab_Legislative_Assembly_election" },
      ],
    },
    {
      slug: "bjp",
      codes: ["BJP"],
      name: "Bharatiya Janata Party",
      hi: "भारतीय जनता पार्टी",
      symbol: { en: "Lotus", hi: "कमल", emoji: "🪷" },
      founded: "1980",
      group: "NDA",
      alliance: "Allied with the Akali Dal",
      allianceShort: "Allied with the SAD in 2027",
      leaders: ["ksdhillon", "modi"],
      place: "virasat",
      story:
        "For years the BJP was the Akali Dal's junior partner, fighting 23 of Punjab's seats. On its own it won only 2 seats in 2022, but came close to a fifth of the Lok Sabha vote in 2024 and led in 23 assembly seats.",
      base: "Its best districts in 2022 were Pathankot (30%) and Fazilka (17%). The Lokniti-CSDS survey found a fifth of upper-caste Hindus voted for it.",
      sources: [
        { label: "The Hindu / Lokniti-CSDS post-poll survey, 2022", url: "https://inkl.com/news/aap-wave-rises-on-support-from-all-castes-communities" },
        { label: "The Federal: the alliance revived", url: "https://thefederal.com/elections-2027/bjp-akali-dal-end-six-year-split-revive-alliance-ahead-of-2027-punjab-elections-263942" },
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
      place: "virasat",
      story:
        "Its founder Kanshi Ram was born in Punjab, the state with the highest Scheduled Caste share in India. It fought 2022 with the Akali Dal and won one seat, Nawan Shahr. Mayawati has said it will fight 2027 alone.",
      base: "Almost all in Doaba, where it took 7% in 2022, against under 1% in Malwa and Majha.",
      sources: [
        { label: "The Hindu: the BSP in Punjab", url: "https://inkl.com/news/in-punjab-bsp-s-chronic-spoilsport-role-continues-to-shrink-yet-it-may-be-spoilsport-on-handful-seats" },
        { label: "Wikipedia: Kanshi Ram", url: "https://en.wikipedia.org/wiki/Kanshi_Ram" },
        { label: "Wikipedia: 2022 Punjab Legislative Assembly election", url: "https://en.wikipedia.org/wiki/2022_Punjab_Legislative_Assembly_election" },
      ],
    },
    {
      slug: "sadm",
      codes: ["SAD(M)"],
      name: "Shiromani Akali Dal (Amritsar)",
      hi: "शिरोमणि अकाली दल (अमृतसर)",
      founded: "1994",
      group: "ALONE",
      alliance: "In talks with other Panthic groups",
      allianceShort: "Panthic front talks for 2027",
      leaders: [],
      place: "goldentemple",
      story:
        "Simranjit Singh Mann's party. In December 2026 it was in talks on a joint front with two newer Akali groups: Akali Dal (Waris Punjab De), linked to the Khadoor Sahib MP Amritpal Singh, and Akali Dal (Punar Surjit). Neither existed at the 2022 election, so this page shows only the older party's results.",
      base: "A Sikh nationalist party. Its best districts in 2022 were Malerkotla (15%) and Barnala (11%).",
      sources: [
        { label: "PTI in ThePrint: three Akali groups in talks", url: "https://theprint.in/india/3-akali-factions-in-final-stages-of-talks-for-alliance-ahead-of-punjab-assembly-polls/3121867/" },
        { label: "Wikipedia: Shiromani Akali Dal (Amritsar)", url: "https://en.wikipedia.org/wiki/Shiromani_Akali_Dal_(Amritsar)" },
      ],
    },
  ],
  swingTeaser: "Move votes between AAP, Congress and the renewed Akali-BJP alliance, and watch all 117 seats recount.",
  storyMeta: "A scrolling story of three Punjab elections: the Akali-BJP return of 2012, the Congress win of 2017, and AAP's 2022 sweep.",
  mlas: {
    wave: "Not here. Fewer than half the sitting MLAs who stood again in 2017 won, and in 2022 only about one in four did.",
    switching: null,
  },
  explainer: {
    house: (
      <>
        Each seat elects one MLA for five years. A party or alliance needs <b>59</b> to govern on its own. Punjab has no upper house, so
        the Vidhan Sabha is the whole legislature.
      </>
    ),
    fptp: (r) => (
      <>
        In 2022 AAP turned {r(2022, "AAAP").share.toFixed(1)}% of the vote into {r(2022, "AAAP").seats} seats. In 2017 the Akali Dal won{" "}
        {r(2017, "SAD").share.toFixed(1)}%, more than AAP&apos;s {r(2017, "AAAP").share.toFixed(1)}%, yet took {r(2017, "SAD").seats} seats to
        AAP&apos;s {r(2017, "AAAP").seats}.
      </>
    ),
    reserved: "34 seats are reserved for Scheduled Caste candidates. No community in Punjab is listed as a Scheduled Tribe, so no seat is reserved for one.",
    phases: {
      n: "1",
      title: "day of polling in 2022",
      body: (
        <>
          All of Punjab voted on one day, 20 February 2022, moved from 14 February because of Guru Ravidas Jayanti, when many
          voters travel to Varanasi. Votes were counted on 10 March.
        </>
      ),
    },
    ls: (
      <>
        Punjab also sends 13 MPs to Parliament. Each Lok Sabha seat is made of nine assembly seats, and the two votes often go
        differently: two years after its sweep, AAP won only 3 of the 13 in 2024.
      </>
    ),
    cm: <>Being chief minister does not make a seat safe: in 2022 Charanjit Singh Channi stood in two seats and lost both.</>,
  },
  ls: {
    intro:
      "Punjab elects 13 MPs, and the Election Commission counts each one's votes assembly seat by assembly seat. That lets every Lok Sabha election be read across the same 117 seats, two years after the last assembly vote.",
    stats: (n) => partyStats(n, 59),
    reading: (n) => partyReading(n, 59),
    contest: { 2014: "four parties won seats", 2019: "SAD and BJP allied", 2024: "all fought alone" },
    splitText: "Punjab's voters move fast.",
  },
  people: {
    intro:
      "Punjab is India's only state with a Sikh majority, and has its highest share of Scheduled Castes. Here is what the census says about each district, and how the seats set aside for Scheduled Castes have voted.",
    focus: [
      { key: "sikh", label: "Sikh", color: "#5fd4e6", max: 95 },
      { key: "muslim", label: "Muslim", color: "#2fb35f", max: 12 },
    ],
    group: { key: "sc", label: "Scheduled Caste", min: 20, max: 43 },
    mapText: (top) =>
      `The Sikh share is highest in ${top("sikh")}, and lowest in Doaba. Scheduled Castes are more than a fifth of every district, peaking in ${top("sc")}. Muslims are concentrated around Malerkotla.`,
    reserved: {
      type: "SC",
      text: (won) =>
        `Only SC candidates may stand in an SC seat, but everyone votes. The reserved seats have gone with the winner each time: the Akali Dal took ${won(0, "SAD")} of them in 2012, Congress ${won(1, "INC")} in 2017 and AAP ${won(2, "AAAP")} in 2022.`,
    },
    reservedNote: "34 seats are reserved for Scheduled Castes. Punjab has no Scheduled Tribe seats.",
    scatters: [
      { title: "Sikh share and the AAP vote", x: "sikh", xLabel: "Sikh share of population", parties: ["AAAP"], yLabel: "AAP vote, 2022", color: partyColor("AAAP") },
      { title: "Sikh share and the Congress vote", x: "sikh", xLabel: "Sikh share of population", parties: ["INC"], yLabel: "Congress vote, 2022", color: partyColor("INC") },
    ],
    scatterText: "a district with more Sikhs voting more for AAP does not say how many Sikhs did.",
    districtsNote:
      "Districts formed after the 2011 census (Fazilka, Pathankot and Malerkotla) carry the figures of the districts they were carved from, and are left out of the dot charts. For Malerkotla, carved out of Sangrur, that understates the Muslim share.",
  },
  sexRatio: 895,
  ageParties: ["AAAP", "INC", "SAD", "BJP"],
  polls: [
    { key: "A", label: "AAP", color: partyColor("AAAP"), members: ["AAAP"], headers: /^AAP$/i },
    { key: "B", label: "INC", color: partyColor("INC"), members: ["INC"], headers: /^(INC|Congress)$/i },
    { key: "C", label: "SAD + BJP", color: partyColor("SAD"), members: ["SAD", "BJP"], headers: /^(SAD.*|BJP|NDA)$/i },
    { key: "others", label: "Others", color: "#8a7383", members: [], headers: /^(others?|WPD)$/i },
  ],
  pollsNote: "Polls before 24 November 2026 asked about the SAD and the BJP separately, before their alliance; their figures are added together here. Others includes the Akali Dal (Waris Punjab De), which polls list separately.",
  news: {
    feeds: [
      { id: "gn-pb-election", url: gnews("Punjab assembly election 2027", "en"), lang: "en" },
      { id: "gn-pb-mann", url: gnews("Bhagwant Mann AAP Punjab 2027", "en"), lang: "en" },
      { id: "gn-pb-congress", url: gnews("Punjab Congress 2027 election", "en"), lang: "en" },
      { id: "gn-pb-akali", url: gnews("Akali Dal BJP alliance Punjab 2027", "en"), lang: "en" },
      { id: "gn-hi-pb", url: gnews("पंजाब विधानसभा चुनाव 2027", "hi"), lang: "hi" },
      { id: "the-hindu", outlet: "The Hindu", url: "https://www.thehindu.com/news/national/punjab/feeder/default.rss", lang: "en", filter: true },
      { id: "ht-chandigarh", outlet: "Hindustan Times", url: "https://www.hindustantimes.com/feeds/rss/cities/chandigarh-news/rssfeed.xml", lang: "en", filter: true, national: true },
      { id: "ie-chandigarh", outlet: "The Indian Express", url: "https://indianexpress.com/section/cities/chandigarh/feed/", lang: "en", filter: true, national: true },
      { id: "theprint-politics", outlet: "ThePrint", url: "https://theprint.in/category/politics/feed/", lang: "en", filter: true, national: true },
      { id: "amar-ujala", outlet: "Amar Ujala", url: "https://www.amarujala.com/rss/punjab.xml", lang: "hi", filter: true },
    ],
    terms: [/\b(AAP|SAD)\b|akali|bhagwant mann|badal|channi/i, /अकाली|आम आदमी पार्टी|भगवंत मान|बादल/],
    about: /punjab|akali|\bbadal\b|bhagwant|channi|amritsar|ludhiana|jalandhar|पंजाब|अकाली/i,
    parties: [
      { id: "AAAP", en: /\bAAP\b|aam aadmi|kejriwal|bhagwant mann|\bCM Mann\b|sisodia/i, hi: /आम आदमी पार्टी|केजरीवाल|भगवंत मान|सीएम मान/ },
      ...nationalRules("jakhar|kewal (singh )?dhillon", "channi|warring|pargat|bajwa", "जाखड़", "चन्नी|वड़िंग|परगट|बाजवा"),
      { id: "SAD", en: /\bSAD\b|akali dal|\bakalis?\b|sukhbir|harsimrat/i, hi: /अकाली|सुखबीर|हरसिमरत|शिअद/ },
      BSP_RULE,
      { id: "SAD(M)", en: /simranjit/i, hi: /सिमरनजीत/ },
    ],
    stop: ["punjab"],
    attention: ["AAAP", "INC", "SAD", "BJP", "BSP"],
    outlets: "The Hindu, Hindustan Times, The Indian Express, ThePrint and Amar Ujala",
    pollsPage: "2027_Punjab_Legislative_Assembly_election",
  },
};
