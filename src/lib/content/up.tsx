import { partyColor } from "../parties";
import { gnews } from "./shared";
import type { StateContent } from "./types";

export const up: StateContent = {
  hero: {
    title: "Who holds the heartland?",
    intro:
      "India's most populous state votes in early 2027. Every column is a constituency, coloured by who won it and raised by how comfortably. Switch years to watch the state turn over.",
  },
  tallies: "Three elections, three different states",
  regions: {
    hi: "सात अंचल",
    title: "One state, seven regions",
    intro:
      "UP votes as several states at once. Each map shows a region coloured by its 2022 winners; the bars show how its seats split in each election.",
    note: "Regions follow the Trivedi Centre's grouping of constituencies. Names in Hindi are the ones used in UP politics; boundaries between them are approximate.",
    // TCPD's sub-regions of Uttar Pradesh, with the names people use for them.
    list: [
  { key: "West", place: "sikri", name: "Paschim", hi: "पश्चिम", note: "Sugarcane belt, Jat and Muslim votes, the RLD's home ground" },
  { key: "Rohilkhand", place: "dudhwa", name: "Rohilkhand", hi: "रुहेलखंड", note: "Bareilly, Moradabad and Rampur" },
  { key: "Doab", place: "taj", name: "Doab", hi: "दोआब", note: "Between the Ganga and Yamuna: Agra to Kanpur" },
  { key: "Avadh", place: "imambara", name: "Awadh", hi: "अवध", note: "Lucknow, Ayodhya and the old Nawabi heartland" },
  { key: "Bundelkhand", place: "jhansi", name: "Bundelkhand", hi: "बुंदेलखंड", note: "Drought-hit plateau around Jhansi and Banda" },
  { key: "North-East", place: "dudhwa", name: "Terai", hi: "तराई", note: "Along the Nepal border, Gorakhpur to Bahraich" },
  { key: "East", place: "ghats", name: "Purvanchal", hi: "पूर्वांचल", note: "Varanasi, Azamgarh and the Bhojpuri east" },
],
  },
  faces: [
    { title: "Ruling alliance", hi: "एनडीए", people: ["yogi", "modi", "keshav", "jayant", "anupriya", "rajbhar"] },
    { title: "Opposition", hi: "इंडिया गठबंधन", people: ["akhilesh", "dimple", "rahul", "priyanka"] },
    { title: "On their own", hi: "अकेले", people: ["mayawati", "chandrashekhar"] },
  ],
  partyIntro: "Who is fighting for Uttar Pradesh in 2027, grouped by the alliances they are in today. Seat counts are from 2022.",
  groups: [
    { key: "NDA", title: "The ruling alliance", hi: "एनडीए", note: "The BJP and its partners, who hold the state today." },
    { key: "INDIA", title: "The main challenge", hi: "इंडिया गठबंधन", note: "The Samajwadi Party and Congress." },
    { key: "Alone", title: "On their own", hi: "अकेले", note: "Parties outside both blocs." },
  ],
  // Facts here are stable history (founding, symbol, leaders), written from the parties' Wikipedia
  // articles; results come from the TCPD data.
  profiles: [
  {
    slug: "bjp",
    codes: ["BJP"],
    name: "Bharatiya Janata Party",
    hi: "भारतीय जनता पार्टी",
    symbol: { en: "Lotus", hi: "कमल", emoji: "🪷" },
    founded: "1980",
    group: "NDA",
    alliance: "Part of the BJP-led NDA",
    allianceShort: "NDA in 2027",
    leaders: ["yogi", "modi", "keshav", "brajesh"],
    place: "rammandir",
    story:
      "The BJP rose in UP on the Ram temple movement of the early 1990s, then spent fifteen years out of power. In 2017 it returned with its largest ever win, and in 2022 Yogi Adityanath became the first chief minister in decades to be voted back in after a full term.",
    base: "Upper castes, much of the non-Yadav OBC vote and a growing share of non-Jatav Dalits, built through alliances with smaller caste-based parties.",
  },
  {
    slug: "sp",
    codes: ["SP"],
    name: "Samajwadi Party",
    hi: "समाजवादी पार्टी",
    symbol: { en: "Bicycle", hi: "साइकिल", emoji: "🚲" },
    founded: "1992",
    group: "INDIA",
    alliance: "Part of the opposition INDIA bloc",
    allianceShort: "INDIA bloc in 2027",
    leaders: ["akhilesh", "dimple", "mulayam"],
    place: "imambara",
    story:
      "Founded by Mulayam Singh Yadav, the SP has formed three governments in UP. Akhilesh Yadav led it to a clear majority in 2012 and became the state's youngest chief minister at 38. After a heavy defeat in 2017 it doubled its seats in 2022 and won the most UP seats in the 2024 Lok Sabha election.",
    base: "Yadavs and Muslims at its core, with Akhilesh's 'PDA' pitch (backward castes, Dalits and minorities) aimed at widening it.",
  },
  {
    slug: "bsp",
    codes: ["BSP"],
    name: "Bahujan Samaj Party",
    hi: "बहुजन समाज पार्टी",
    symbol: { en: "Elephant", hi: "हाथी", emoji: "🐘" },
    founded: "1984",
    group: "Alone",
    alliance: "Fighting on its own",
    allianceShort: "Going it alone in 2027",
    leaders: ["mayawati"],
    place: "sarnath",
    story:
      "Founded by Kanshi Ram to give Dalits their own political voice, the BSP made Mayawati India's first Dalit woman chief minister and won a majority on its own in 2007. Its seats have since fallen in every election, to a single seat in 2022.",
    base: "Jatav Dalits remain loyal, but most other groups the party once drew have moved to the BJP or SP.",
  },
  {
    slug: "inc",
    codes: ["INC"],
    name: "Indian National Congress",
    hi: "भारतीय राष्ट्रीय कांग्रेस",
    symbol: { en: "Hand", hi: "हाथ", emoji: "✋" },
    founded: "1885",
    group: "INDIA",
    alliance: "Part of the opposition INDIA bloc",
    allianceShort: "INDIA bloc in 2027",
    leaders: ["rahul", "priyanka", "ajayrai"],
    place: "sangam",
    story:
      "Congress ruled UP for most of the decades after independence but has not formed a government there since 1989. It won 2 seats in 2022 despite a campaign led by Priyanka Gandhi, and now fights alongside the SP.",
    base: "Scattered support with pockets around Rae Bareli and Amethi, its family strongholds.",
  },
  {
    slug: "rld",
    codes: ["RLD"],
    name: "Rashtriya Lok Dal",
    hi: "राष्ट्रीय लोक दल",
    symbol: { en: "Hand pump", hi: "हैंडपंप", emoji: "🚰" },
    founded: "1996",
    group: "NDA",
    alliance: "Part of the BJP-led NDA",
    allianceShort: "NDA in 2027",
    leaders: ["jayant"],
    place: "sikri",
    story:
      "The party of Chaudhary Charan Singh's heirs, strongest in the sugarcane belt of western UP. It fought 2022 with the SP and won 8 seats, then switched to the NDA before the 2024 general election.",
    base: "Jat farmers of the west, with Muslim support in some seats.",
  },
  {
    slug: "ads",
    codes: ["ADS", "ADAL"],
    name: "Apna Dal (Soneylal)",
    hi: "अपना दल (सोनेलाल)",
    symbol: { en: "Cup and saucer", hi: "कप-प्लेट", emoji: "☕" },
    founded: "2016",
    group: "NDA",
    alliance: "Part of the BJP-led NDA",
    allianceShort: "NDA in 2027",
    leaders: ["anupriya"],
    place: "ghats",
    story:
      "Anupriya Patel's breakaway from the Apna Dal founded by her father, Sonelal Patel. A BJP ally since 2014, it is now the third-largest party in the assembly, with 12 seats.",
    base: "Kurmi voters in eastern and central UP.",
  },
  {
    slug: "sbsp",
    codes: ["SBSP"],
    name: "Suheldev Bharatiya Samaj Party",
    hi: "सुहेलदेव भारतीय समाज पार्टी",
    founded: "2002",
    group: "NDA",
    alliance: "Part of the BJP-led NDA",
    allianceShort: "NDA in 2027",
    leaders: ["rajbhar"],
    place: "ghats",
    story:
      "Om Prakash Rajbhar's party has switched sides more than once: with the BJP in 2017, with the SP in 2022, and back with the BJP since 2023.",
    base: "The Rajbhar community and other backward castes of Purvanchal.",
  },
  {
    slug: "nishad",
    codes: ["NINSHAD"],
    name: "Nishad Party",
    hi: "निषाद पार्टी",
    founded: "2016",
    group: "NDA",
    alliance: "Part of the BJP-led NDA",
    allianceShort: "NDA in 2027",
    leaders: [],
    place: "sangam",
    story: "Sanjay Nishad's party speaks for the river communities of boatmen and fishers. It won 6 seats in 2022 as a BJP ally.",
    base: "Nishad, Mallah and Kewat communities along the Ganga and its rivers.",
  },
  {
    slug: "aspkr",
    codes: ["ASPKR"],
    name: "Azad Samaj Party (Kanshi Ram)",
    hi: "आज़ाद समाज पार्टी (कांशीराम)",
    founded: "2020",
    group: "Alone",
    alliance: "Alliance for 2027 not yet settled",
    allianceShort: "Alliance unclear in 2027",
    leaders: ["chandrashekhar"],
    place: "jhansi",
    story:
      "Founded by Chandrashekhar Azad of the Bhim Army, it competes with the BSP for young Dalit voters. Azad won the Nagina Lok Sabha seat in 2024.",
    base: "Young Dalit voters, mostly in western UP.",
  },
],
  swingTeaser: "Move votes between the NDA, the SP and its allies, and the BSP, and watch all 403 seats recount.",
  storyMeta: "A scrolling story of three Uttar Pradesh elections: the SP's 2012 sweep, the BJP's 2017 wave, and 2022's re-election.",
  mlas: {
    wave: "It depends on the wave. In 2017 most sitting MLAs who stood again were thrown out; in 2022 most survived.",
    switching: "The biggest flow was out of the BSP, much of it into the SP.",
  },
  explainer: {
    house: (
      <>
        UP&apos;s legislative assembly is India&apos;s largest. Each seat elects one MLA for five years. A party or alliance needs{" "}
        <b>202</b> to govern on its own. There is also a 100-member upper house, the Vidhan Parishad, whose members are chosen
        indirectly, mostly by MLAs and local bodies.
      </>
    ),
    fptp: (r) => (
      <>
        In 2017 the BSP won {r(2017, "BSP").share.toFixed(1)}% of the vote and {r(2017, "BSP").seats} seats, while the SP won{" "}
        {r(2017, "SP").share.toFixed(1)}% and {r(2017, "SP").seats}. In 2022 the BJP turned {r(2022, "BJP").share.toFixed(1)}% into{" "}
        {r(2022, "BJP").seats} seats.
      </>
    ),
    reserved: "84 seats are reserved for Scheduled Caste candidates and 2 for Scheduled Tribe candidates (both in Sonbhadra).",
    phases: {
      n: "7",
      title: "phases of polling",
      body: (
        <>
          UP is too big to vote in one day, so the Election Commission spreads it over weeks, moving security forces from region to
          region. In 2022 voting ran in seven phases from 10 February to 7 March, and every vote was counted on 10 March.
        </>
      ),
    },
    ls: (
      <>
        UP also sends 80 MPs to Parliament, the most of any state, in national elections held separately. Each Lok Sabha seat is
        made of about five assembly seats, and the two votes often go differently: the SP won 37 Lok Sabha seats in 2024, two
        years after losing the state.
      </>
    ),
    cm: (
      <>
        Neither Yogi Adityanath nor Akhilesh Yadav was an MLA when first made chief minister: both were members of Parliament.
      </>
    ),
  },
  ls: {
    // Alliances as they stood at each election. Parties left out stood alone.
    sides: {
      2014: { BJP: "NDA", ADAL: "NDA" },
      2019: { BJP: "NDA", ADAL: "NDA", SP: "OPP", BSP: "OPP", RLD: "OPP" },
      2022: { BJP: "NDA", ADS: "NDA", ADAL: "NDA", NINSHAD: "NDA", SP: "OPP", RLD: "OPP", SBSP: "OPP" },
      2024: { BJP: "NDA", ADAL: "NDA", RLD: "NDA", SBSP: "NDA", NINSHAD: "NDA", SP: "OPP", INC: "OPP", AITC: "OPP" },
    },
    flows: [
      ["NDA", "OPP"],
      ["OPP", "NDA"],
    ],
    flowLegend: ["NDA in 2022, SP-Congress in 2024", "SP alliance in 2022, NDA in 2024"],
    intro:
      "UP elects 80 MPs, and the Election Commission counts each one's votes assembly seat by assembly seat. That lets every Lok Sabha election be read as a dress rehearsal for the assembly: the same 403 seats, the same voters, two years apart.",
    stats: (n) => [
      [String(n.leads[2024].OPP), "assembly seats where the SP-Congress alliance led in 2024"],
      [String(n.leads[2024].NDA), "where the NDA led in 2024"],
      [String(n.flows[0]), "NDA seats in 2022 where the SP-Congress alliance led in 2024"],
      ["202", "seats needed for a majority in the assembly"],
    ],
    reading: (n) =>
      `Read as an assembly result, 2024 would have given the SP-Congress alliance ${n.leads[2024].OPP} seats, a majority, two years after the NDA won 273. In 2019 the NDA led in ${n.leads[2019].NDA} and the SP-BSP-RLD alliance in ${n.leads[2019].OPP}.`,
    splitNote:
      "Alliances as they stood at each election. The RLD and SBSP fought 2022 with the SP and 2024 with the NDA, so their seats count as changing sides only if the vote moved.",
    contest: { 2014: "four-way contest", 2019: "vs SP-BSP-RLD alliance", 2024: "vs SP-Congress alliance" },
    splitText: "Voters in UP do not vote the same way twice.",
    flowText: [
      { title: "Biggest swings to the SP-Congress alliance" },
      {
        title: "The other way",
        body: (n) =>
          `Only ${n} seats the SP alliance won in 2022 had the NDA ahead in 2024. Six were RLD seats in western UP, which came over with the party when it joined the NDA.`,
      },
    ],
  },
  people: {
    intro:
      "Religion and caste shape how UP votes, and the parties plan around them. Here is what the census says about each district, and how the seats set aside for Scheduled Castes and Tribes have voted.",
    focus: [{ key: "muslim", label: "Muslim", color: "#2fb35f", max: 50 }],
    group: { key: "sc", label: "Scheduled Caste", min: 8, max: 33 },
    mapText: (top) =>
      `Muslims are most concentrated in the west and the Rohilkhand belt: ${top("muslim")}. Scheduled Castes are spread more evenly, peaking in ${top("sc")}.`,
    reserved: {
      type: "SC",
      text: (won) =>
        `Only SC candidates may stand in an SC seat, but everyone votes, and in most of them SC voters are a minority. The reserved seats have swung with the state, not with the BSP: the party founded to represent Dalits won ${won(0, "BSP")} of them in 2012 but ${won(2, "BSP")} in 2022.`,
    },
    reservedNote: "84 seats are reserved for Scheduled Castes and 2, Obra and Duddhi in Sonbhadra, for Scheduled Tribes.",
    scatters: [
      {
        title: "Muslim share and the SP alliance vote",
        x: "muslim",
        xLabel: "Muslim share of population",
        // The SP's 2022 allies fought some seats on their own symbols, so count the alliance.
        parties: ["SP", "RLD", "SBSP", "Apna Dal (Kamerawadi)", "NCP"],
        yLabel: "SP alliance vote, 2022",
        color: partyColor("SP"),
      },
      {
        title: "Scheduled Caste share and the BSP vote",
        x: "sc",
        xLabel: "Scheduled Caste share of population",
        parties: ["BSP"],
        yLabel: "BSP vote, 2022",
        color: partyColor("BSP"),
      },
    ],
    scatterText: "a district with more Muslims voting more for the SP does not say how many Muslims did.",
    communities: "such as Yadavs, Kurmis, Jatavs or Brahmins",
    districtsNote:
      "Districts formed after 2011 (Amethi, Hapur, Sambhal and Shamli) carry the figures of the districts they were carved from, and are left out of the dot charts.",
  },
  sexRatio: 912,
  ageParties: ["BJP", "SP", "BSP", "INC"],
  polls: [
    { key: "A", label: "NDA", color: partyColor("BJP"), members: ["BJP", "ADS", "NINSHAD", "RLD", "SBSP"], headers: /^NDA$/i },
    { key: "B", label: "SP+", color: partyColor("SP"), members: ["SP", "INC"], headers: /^(SP\+?|INDIA)$/i },
    { key: "C", label: "BSP", color: partyColor("BSP"), members: ["BSP"], headers: /^BSP\+?$/i },
    { key: "others", label: "Others", color: "#8a7383", members: [], headers: /^others?$/i },
  ],
  news: {
    feeds: [
  { id: "gn-up-election", url: gnews('"Uttar Pradesh" election 2027', "en"), lang: "en" },
  { id: "gn-up-polls", url: gnews('"UP polls" OR "UP elections" 2027', "en"), lang: "en" },
  { id: "gn-akhilesh", url: gnews("Akhilesh Yadav 2027", "en"), lang: "en" },
  { id: "gn-yogi", url: gnews("Yogi Adityanath 2027 election", "en"), lang: "en" },
  { id: "gn-mayawati", url: gnews("Mayawati BSP 2027", "en"), lang: "en" },
  { id: "gn-congress", url: gnews('Congress "Uttar Pradesh" 2027', "en"), lang: "en" },
  { id: "gn-hi-up", url: gnews("यूपी चुनाव 2027", "hi"), lang: "hi" },
  { id: "gn-hi-vidhansabha", url: gnews("उत्तर प्रदेश विधानसभा चुनाव 2027", "hi"), lang: "hi" },

  { id: "the-hindu", outlet: "The Hindu", url: "https://www.thehindu.com/news/national/uttar-pradesh/feeder/default.rss", lang: "en", filter: true },
  { id: "ht-lucknow", outlet: "Hindustan Times", url: "https://www.hindustantimes.com/feeds/rss/cities/lucknow-news/rssfeed.xml", lang: "en", filter: true },
  { id: "toi-lucknow", outlet: "The Times of India", url: "https://timesofindia.indiatimes.com/rssfeeds/-2128819658.cms", lang: "en", filter: true },
  { id: "ie-lucknow", outlet: "The Indian Express", url: "https://indianexpress.com/section/cities/lucknow/feed/", lang: "en", filter: true },
  { id: "theprint-politics", outlet: "ThePrint", url: "https://theprint.in/category/politics/feed/", lang: "en", filter: true },
  { id: "amar-ujala-up", outlet: "Amar Ujala", url: "https://www.amarujala.com/rss/uttar-pradesh.xml", lang: "hi", filter: true },
],
    terms: [/akhilesh|mayawati|jayant chaudhary|rajbhar|anupriya|chandrashekhar azad/i, /सपा|बसपा|अखिलेश|मायावती/],
    about: /uttar pradesh|\bUP\b|lucknow|akhilesh|yogi|mayawati/i,
    parties: [
  { id: "BJP", en: /\bBJP\b|bharatiya janata|\byogi\b|adityanath|\bmodi\b|amit shah|keshav (prasad )?maurya|brajesh pathak|\bNDA\b/i, hi: /भाजपा|बीजेपी|योगी|मोदी|एनडीए/ },
  { id: "SP", en: /\bSP\b|samajwadi|akhilesh|dimple yadav|shivpal|\bPDA\b/i, hi: /सपा|समाजवादी|अखिलेश|शिवपाल/ },
  { id: "BSP", en: /\bBSP\b|bahujan samaj|mayawati|akash anand/i, hi: /बसपा|मायावती|आकाश आनंद/ },
  { id: "INC", en: /congress|rahul gandhi|priyanka|ajay rai/i, hi: /कांग्रेस|राहुल|प्रियंका/ },
  { id: "RLD", en: /\bRLD\b|rashtriya lok dal|jayant chaudhary/i, hi: /रालोद|आरएलडी|जयंत/ },
  { id: "ADS", en: /apna dal|anupriya patel/i, hi: /अपना दल|अनुप्रिया/ },
  { id: "SBSP", en: /\bSBSP\b|suheldev|rajbhar/i, hi: /सुभासपा|राजभर/ },
  { id: "NINSHAD", en: /nishad party|sanjay nishad/i, hi: /निषाद पार्टी|संजय निषाद/ },
  { id: "ASPKR", en: /azad samaj|chandrashekhar azad|chandra shekhar azad/i, hi: /आजाद समाज|चंद्रशेखर/ },
  { id: "AIMIM", en: /\bAIMIM\b|owaisi/i, hi: /ओवैसी|एआईएमआईएम/ },
  { id: "AAAP", en: /aam aadmi|kejriwal/i, hi: /आम आदमी पार्टी|केजरीवाल/ },
],
    stop: ["up", "uttar", "pradesh"],
    attention: ["BJP", "SP", "BSP", "INC", "RLD", "SBSP", "ADS", "ASPKR"],
    outlets: "The Hindu, Hindustan Times, The Times of India, The Indian Express, ThePrint and Amar Ujala",
    pollsPage: "2027_Uttar_Pradesh_Legislative_Assembly_election",
  },
};
