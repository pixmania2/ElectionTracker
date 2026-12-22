import { partyColor } from "../parties";
import { gnews, nationalRules, partyReading, partyStats } from "./shared";
import type { StateContent } from "./types";

export const manipur: StateContent = {
  hero: {
    title: "A valley, the hills, and a hard vote.",
    intro:
      "Manipur is due to vote in early 2027, its first assembly election since ethnic violence broke out in May 2023. Every column is a constituency, coloured by who won it and raised by how comfortably.",
  },
  tallies: "From a Congress landslide to a BJP majority",
  regions: {
    hi: "घाटी और पहाड़",
    title: "The valley and the hills",
    intro:
      "The small Imphal valley, home mostly to Meiteis, elects 40 of the 60 MLAs. The hills around it, home mostly to Naga and Kuki-Zo tribes, elect 20. Each map is coloured by 2022 winners.",
    note: "Regions follow the Trivedi Centre's grouping of constituencies. Districts are the nine that existed when the seats were drawn; seven more were created in December 2016.",
    list: [
      { key: "Plains", place: "imakeithel", name: "Imphal valley", hi: "घाटी", note: "Imphal, Thoubal and Bishnupur, plus Jiribam in the west" },
      { key: "Hills", place: "dzukou", name: "The hills", hi: "पहाड़", note: "Ukhrul, Senapati, Tamenglong, Chandel and Churachandpur" },
    ],
  },
  faces: [
    { title: "In power", hi: "सत्ता में", people: ["khemchand", "biren", "modi"] },
    { title: "Congress", hi: "कांग्रेस", people: ["ibobi", "rahul"] },
    { title: "Regional parties", hi: "क्षेत्रीय दल", people: ["conrad"] },
  ],
  partyIntro:
    "Who is fighting for Manipur in 2027. No alliances for the election had been confirmed by December 2026, so parties are grouped by where they stand on the present government. Seat counts are from 2022.",
  groups: [
    { key: "GOV", title: "In government or backing it", hi: "सरकार के साथ", note: "The BJP, and the parties supporting it in the present house." },
    { key: "OPP", title: "Outside the government", hi: "सरकार से बाहर", note: "Congress, and the KPA, which withdrew its support in 2023." },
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
      alliance: "Leads the government",
      allianceShort: "Leads the government",
      leaders: ["khemchand", "biren", "modi"],
      place: "imakeithel",
      story:
        "The BJP had no seats in 2012. It won 21 in 2017 and formed a government with smaller parties under N. Biren Singh, then a majority of 32 in 2022. Biren Singh resigned in February 2025, and after nearly a year of President's Rule Yumnam Khemchand Singh became chief minister in February 2026.",
      base: "Stronger in the valley, with 42% of the vote and 25 of 40 seats in 2022, than in the hills, with 32% and 7 of 20.",
      sources: [
        { label: "PTI in ThePrint: Khemchand Singh sworn in", url: "https://theprint.in/india/yumnam-khemchand-singh-sworn-in-as-manipur-cm-at-imphals-lok-bhavan/2845844" },
        { label: "Wikipedia: N. Biren Singh", url: "https://en.wikipedia.org/wiki/N._Biren_Singh" },
      ],
    },
    {
      slug: "npp",
      codes: ["NPP", "NPEP"],
      from: 2017,
      name: "National People's Party",
      hi: "नेशनल पीपुल्स पार्टी",
      symbol: { en: "Book", hi: "किताब", emoji: "📖" },
      founded: "2013",
      group: "GOV",
      alliance: "Supports the government; 2027 plans open",
      allianceShort: "2027 alliances open",
      leaders: ["conrad"],
      place: "loktak",
      story:
        "The party of Meghalaya's chief minister, Conrad Sangma. It won 4 seats in Manipur in 2017 and 7 in 2022, when it came second in votes. It withdrew support from the BJP government in November 2024, and backs the present one.",
      base: "Won votes in both the valley (20%) and the hills (13%) in 2022.",
      sources: [
        { label: "The Wire: the NPP returns to the NDA in Manipur", url: "https://thewire.in/politics/it-was-biren-we-were-not-supporting-npp-returns-to-nda-fold-in-manipur" },
        { label: "Wikipedia: National People's Party (India)", url: "https://en.wikipedia.org/wiki/National_People's_Party_(India)" },
      ],
    },
    {
      slug: "npf",
      codes: ["NPF"],
      name: "Naga People's Front",
      hi: "नागा पीपुल्स फ्रंट",
      symbol: { en: "Cock", hi: "मुर्गा", emoji: "🐓" },
      founded: "2002",
      group: "GOV",
      alliance: "Supports the government; 2027 plans open",
      allianceShort: "2027 alliances open",
      leaders: [],
      place: "dzukou",
      story:
        "Based in Nagaland and led by its chief minister, Neiphiu Rio, the NPF speaks for Naga voters in Manipur's hills. It has won 4 or 5 seats at each election since 2012. Losii Dikho, one of its MLAs, is a deputy chief minister.",
      base: "Naga-majority hill seats. It won all three seats in Ukhrul in 2022, and stood nowhere in the valley.",
      sources: [
        { label: "Deccan Herald: Naga issues in the hill seats", url: "https://www.deccanherald.com/india/naga-issues-in-focus-as-hill-constituencies-goes-for-polls-in-manipur-1087164.html" },
        { label: "Wikipedia: Naga People's Front", url: "https://en.wikipedia.org/wiki/Naga_People's_Front" },
      ],
    },
    {
      slug: "jdu",
      codes: ["JD(U)"],
      name: "Janata Dal (United)",
      hi: "जनता दल (यूनाइटेड)",
      symbol: { en: "Arrow", hi: "तीर", emoji: "🏹" },
      founded: "2003",
      group: "GOV",
      alliance: "Supports the government; 2027 plans open",
      allianceShort: "2027 alliances open",
      leaders: [],
      place: "imakeithel",
      story: "Bihar's ruling party won 6 seats here in 2022 after winning none in 2017. Five of the six MLAs joined the BJP within months.",
      base: "Took 13% of the vote in the valley and 7% in the hills in 2022, when it won four seats and two.",
      sources: [
        { label: "Scroll: five of six JD(U) MLAs merge with the BJP", url: "https://scroll.in/latest/1031951/scroll_in" },
        { label: "Wikipedia: Janata Dal (United)", url: "https://en.wikipedia.org/wiki/Janata_Dal_(United)" },
      ],
    },
    {
      slug: "inc",
      codes: ["INC"],
      name: "Indian National Congress",
      hi: "भारतीय राष्ट्रीय कांग्रेस",
      symbol: { en: "Hand", hi: "हाथ", emoji: "✋" },
      founded: "1885",
      group: "OPP",
      alliance: "Main opposition",
      allianceShort: "Main opposition in 2027",
      leaders: ["ibobi", "rahul"],
      place: "imakeithel",
      story:
        "Congress governed for 15 years under Okram Ibobi Singh and won 42 of 60 seats in 2012. It was still the largest party in 2017 but could not form a government, and fell to 5 seats in 2022. In 2024, a year after the violence began, it won both of Manipur's Lok Sabha seats.",
      base: "Thoubal district is its firmest ground: 34% of the vote and four of its ten seats in 2022.",
      sources: [
        { label: "Wikipedia: 2022 Manipur Legislative Assembly election", url: "https://en.wikipedia.org/wiki/2022_Manipur_Legislative_Assembly_election" },
      ],
    },
    {
      slug: "kpa",
      codes: ["KPA"],
      name: "Kuki People's Alliance",
      hi: "कुकी पीपुल्स अलायंस",
      founded: "2022",
      group: "OPP",
      alliance: "Withdrew support from the government in 2023",
      allianceShort: "Outside the government",
      leaders: [],
      place: "loktak",
      story:
        "Formed just before the 2022 election, it stood in two seats and won both, Saikul and Singhat. It withdrew support from the BJP government in August 2023 over the violence.",
      base: "Kuki-Zo voters in the hills.",
      sources: [
        { label: "The Hindu: a new party eyes tribal unity", url: "https://inkl.com/news/manipur-assembly-election-new-party-eyes-non-naga-tribal-unity" },
        { label: "Wikipedia: Kuki People's Alliance", url: "https://en.wikipedia.org/wiki/Kuki_People's_Alliance" },
      ],
    },
  ],
  swingTeaser: "Move votes between the BJP, Congress and the NPP, and watch all 60 seats recount.",
  storyMeta: "A scrolling story of three Manipur elections: the Congress landslide of 2012, the 2017 tussle for power, and the BJP's 2022 majority.",
  mlas: {
    wave: "About as safe as a coin toss, a little better each time. Just over half of those who stood again won in both 2017 and 2022.",
    switching: "The biggest flow was from Congress to the BJP.",
  },
  explainer: {
    house: (
      <>
        Each seat elects one MLA for five years: 40 from the Imphal valley and 20 from the hills. A party or alliance needs <b>31</b> to govern
        on its own. Manipur has no upper house, so the Legislative Assembly is the whole legislature.
      </>
    ),
    fptp: (r) => (
      <>
        In 2017 the BJP won more votes than Congress, {r(2017, "BJP").share.toFixed(1)}% to {r(2017, "INC").share.toFixed(1)}%, but fewer seats,{" "}
        {r(2017, "BJP").seats} to {r(2017, "INC").seats}. In 2022 Congress took {r(2022, "INC").share.toFixed(1)}% of the vote and only{" "}
        {r(2022, "INC").seats} seats, while the NPF won as many with {r(2022, "NPF").share.toFixed(1)}%.
      </>
    ),
    reserved: "19 seats, all in the hills, are reserved for Scheduled Tribe candidates and 1, Sekmai, for Scheduled Caste candidates.",
    phases: {
      n: "2",
      title: "phases of polling in 2022",
      body: (
        <>
          Manipur voted on 28 February and 5 March 2022, and votes were counted on 10 March. About nine in ten voters turned out, among
          the highest rates in India. How voting will be arranged for people displaced since 2023 is for the Election Commission to decide.
        </>
      ),
    },
    ls: (
      <>
        Manipur also sends 2 MPs to Parliament: one from Inner Manipur, in the valley, and one from Outer Manipur, which covers the hills
        and some valley seats and is reserved for Scheduled Tribes. Congress won both in 2024.
      </>
    ),
    cm: (
      <>
        When no government can be formed or continue, the Centre can take over through President&apos;s Rule. Manipur was under it from
        February 2025 to February 2026, before Yumnam Khemchand Singh was sworn in.
      </>
    ),
  },
  ls: {
    intro:
      "Manipur elects 2 MPs, and the Election Commission counts each one's votes assembly seat by assembly seat. That lets every Lok Sabha election be read across the same 60 seats, two years after the last assembly vote.",
    stats: (n) => partyStats(n, 31),
    reading: (n) =>
      `${partyReading(n, 31)} The 2024 vote came a year after ethnic violence broke out, with many voters displaced and repolling at some booths, so read it with care.`,
    contest: { 2014: "vs Congress", 2019: "BJP and NPF one each", 2024: "Congress won both" },
    splitText: "The swing between 2022 and 2024 was among the largest of the five states here.",
  },
  people: {
    intro:
      "Manipur is close to evenly split between Hindus and Christians, with older Meitei faiths and a Muslim minority. The valley and the hills differ sharply. Here is what the census says about each district, and how the reserved seats have voted.",
    focus: [
      { key: "christian", label: "Christian", color: "#c98bea", max: 95 },
      { key: "muslim", label: "Muslim", color: "#2fb35f", max: 26 },
    ],
    group: { key: "st", label: "Scheduled Tribe", min: 0, max: 96 },
    mapText: (top) =>
      `Christians, and Scheduled Tribes, are the great majority in the hills (${top("christian")} Christian) and a minority in the valley. Muslims, known here as Pangals, live mainly in the valley: ${top("muslim")}.`,
    reserved: {
      type: "ST",
      text: (won) =>
        `Only ST candidates may stand in an ST seat, but everyone on its roll votes. All 19 are in the hills. Congress won ${won(0, "INC")} of them in 2012 and ${won(1, "INC")} in 2017 but ${won(2, "INC") || "none"} in 2022, when the BJP took ${won(2, "BJP")} and the NPF ${won(2, "NPF")}.`,
    },
    reservedNote: "19 seats are reserved for Scheduled Tribes, all in the hills, and 1, Sekmai, for Scheduled Castes.",
    scatters: [
      { title: "Scheduled Tribe share and the BJP vote", x: "st", xLabel: "Scheduled Tribe share of population", parties: ["BJP"], yLabel: "BJP vote, 2022", color: partyColor("BJP") },
      { title: "Scheduled Tribe share and the NPF vote", x: "st", xLabel: "Scheduled Tribe share of population", parties: ["NPF"], yLabel: "NPF vote, 2022", color: partyColor("NPF") },
    ],
    scatterText: "the NPF stands only in Naga areas, for example. With nine districts, these are two clusters, valley and hills, more than a trend.",
    districtsNote:
      "Figures use the nine districts of the 2011 census. Seven more were created in December 2016. The religion of followers of Sanamahism is counted under other religions.",
  },
  sexRatio: 985,
  ageParties: ["BJP", "INC", "NPP", "NPF"],
  polls: [
    { key: "A", label: "BJP", color: partyColor("BJP"), members: ["BJP"], headers: /^(BJP\+?|NDA)$/i },
    { key: "B", label: "INC", color: partyColor("INC"), members: ["INC"], headers: /^(INC\+?|INDIA)$/i },
    { key: "C", label: "NPP", color: partyColor("NPP"), members: ["NPP"], headers: /^NPP$/i },
    { key: "others", label: "Others", color: "#8a7383", members: [], headers: /^others?$/i },
  ],
  news: {
    feeds: [
      { id: "gn-mn-election", url: gnews("Manipur assembly election 2027", "en"), lang: "en" },
      { id: "gn-mn-politics", url: gnews("Manipur BJP Congress NPP election", "en"), lang: "en" },
      { id: "gn-mn-cm", url: gnews("Khemchand Singh Manipur chief minister", "en"), lang: "en" },
      { id: "the-hindu", outlet: "The Hindu", url: "https://www.thehindu.com/news/national/manipur/feeder/default.rss", lang: "en", filter: true },
      { id: "eastmojo", outlet: "EastMojo", url: "https://eastmojo.com/feed/", lang: "en", filter: true, national: true },
      { id: "theprint-politics", outlet: "ThePrint", url: "https://theprint.in/category/politics/feed/", lang: "en", filter: true, national: true },
    ],
    terms: [/\b(NPP|NPF|KPA)\b|khemchand|biren singh|ibobi/i],
    about: /manipur|imphal|khemchand|biren singh|ibobi|churachandpur|kuki|meitei/i,
    parties: [
      ...nationalRules("khemchand|biren", "ibobi|akoijam|bimol"),
      { id: "NPP", en: /\bNPP\b|national people'?s party|conrad sangma/i },
      { id: "NPF", en: /\bNPF\b|naga people'?s front|neiphiu rio|losii dikho/i },
      { id: "JD(U)", en: /\bJD ?\(?U\)?|janata dal/i },
      { id: "KPA", en: /\bKPA\b|kuki people'?s alliance/i },
    ],
    stop: ["manipur", "manipuri"],
    attention: ["BJP", "INC", "NPP", "NPF", "JD(U)", "KPA"],
    outlets: "The Hindu, EastMojo and ThePrint",
    pollsPage: "2027_Manipur_Legislative_Assembly_election",
  },
};
