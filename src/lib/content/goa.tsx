import { partyColor } from "../parties";
import { AAP_RULE, gnews, nationalRules, partyReading, partyStats } from "./shared";
import type { StateContent } from "./types";

export const goa: StateContent = {
  hero: {
    title: "Small seats, big surprises.",
    intro:
      "India's smallest state by area votes in early 2027. A seat here has about 30,000 voters, so a few hundred votes can decide it, and MLAs often change sides afterwards. Every column is a constituency, coloured by who won it.",
  },
  tallies: "The biggest party does not always govern",
  regions: {
    hi: "उत्तर और दक्षिण",
    title: "North and south",
    intro:
      "The north has leaned to the BJP and the MGP; the south, with more Catholic voters, to Congress and local parties. Each map is coloured by 2022 winners; the bars show how its seats split in each election.",
    note: "Results and census figures use the two districts of the 2022 election. Goa has since created a third, Kushavati, from the inland south: Quepem, Curchorem, Sanvordem, Sanguem and Canacona.",
    list: [
      { key: "North Goa", place: "aguada", name: "North Goa", hi: "उत्तर गोवा", note: "Panaji, Mapusa, the beach belt, and Ponda inland" },
      { key: "South Goa", place: "palolem", name: "South Goa", hi: "दक्षिण गोवा", note: "Margao, Vasco and the villages of Salcete" },
    ],
  },
  faces: [
    { title: "In power", hi: "सत्ता में", people: ["sawant", "sudin", "modi"] },
    { title: "Congress", hi: "कांग्रेस", people: ["yuri", "rahul"] },
    { title: "Other challengers", hi: "अन्य", people: ["sardesai", "kejriwal", "viresh"] },
  ],
  partyIntro:
    "Who is fighting for Goa in 2027. AAP and the Goa Forward Party announced a joint front in September 2026, and Congress has kept talking to the smaller parties about a wider one, so the line-up may still change. Seat counts are from 2022.",
  groups: [
    { key: "GOV", title: "In power", hi: "सत्ता में", note: "The BJP has led the government since 2012, with the MGP's support today." },
    { key: "INC", title: "The main opposition", hi: "मुख्य विपक्ष", note: "Congress, which won 11 seats in 2022 and then lost eight MLAs to the BJP." },
    { key: "OTHER", title: "The other challengers", hi: "अन्य चुनौती", note: "AAP and Goa Forward together; the RGP on its own ticket." },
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
      alliance: "In government, with the MGP's support",
      allianceShort: "Defending Goa in 2027",
      leaders: ["sawant", "modi"],
      place: "dudhsagar",
      story:
        "The BJP won a majority under Manohar Parrikar in 2012. In 2017 it came second with 13 seats but formed the government with smaller parties. Pramod Sawant took over after Parrikar died in 2019 and won 20 seats in 2022, one short of a majority on its own. Eight Congress MLAs joined it that September.",
      base: "Stronger in the north (37%) than the south (29%) in 2022. The Lokniti-CSDS survey found it won 42% of Hindus in the north and 48% in the south, but 22% and 7% of Christians.",
      sources: [
        { label: "The Hindu / Lokniti-CSDS post-poll survey, 2022", url: "https://inkl.com/news/the-religion-factor-in-goa-and-the-north-south-divide" },
        { label: "Scroll: eight Congress MLAs join the BJP", url: "https://scroll.in/latest/1032799/scroll_in" },
        { label: "Wikipedia: Manohar Parrikar", url: "https://en.wikipedia.org/wiki/Manohar_Parrikar" },
        { label: "Wikipedia: Pramod Sawant", url: "https://en.wikipedia.org/wiki/Pramod_Sawant" },
      ],
    },
    {
      slug: "mgp",
      codes: ["MAG"],
      name: "Maharashtrawadi Gomantak Party",
      hi: "महाराष्ट्रवादी गोमंतक पार्टी",
      symbol: { en: "Lion", hi: "सिंह", emoji: "🦁" },
      founded: "1963",
      group: "GOV",
      alliance: "Part of the BJP-led government",
      allianceShort: "With the BJP today",
      leaders: ["sudin"],
      place: "dudhsagar",
      story:
        "Goa's first ruling party after the end of Portuguese rule, led by Dayanand Bandodkar. It now wins two or three seats, in 2022 Marcaim, near Ponda, and Mandrem in the far north, and has often helped decide who governs. It fought 2022 with the Trinamool Congress, then backed the BJP.",
      base: "Almost all in the north, with 12% of the vote there in 2022 and 1% in the south. It grew up among non-Brahmin Hindus.",
      sources: [
        { label: "Wikipedia: Maharashtrawadi Gomantak Party", url: "https://en.wikipedia.org/wiki/Maharashtrawadi_Gomantak_Party" },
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
      alliance: "Main opposition, seeking allies",
      allianceShort: "Main opposition in 2027",
      leaders: ["yuri", "rahul"],
      place: "bomjesus",
      story:
        "Congress was the largest party in 2017 with 17 seats but was beaten to government, and ten of its MLAs crossed to the BJP in 2019. In 2022 it won 11, and eight left the same way within months. It still holds the South Goa Lok Sabha seat.",
      base: "Stronger in the south (29%) than the north (20%) in 2022. The Lokniti-CSDS survey found about a third of Christians in the south voted for it, and that it led among Muslims.",
      sources: [
        { label: "The Hindu / Lokniti-CSDS post-poll survey, 2022", url: "https://inkl.com/news/the-religion-factor-in-goa-and-the-north-south-divide" },
        { label: "Lokmat Times: defections in Goa", url: "https://www.lokmattimes.com/national/ease-of-defection-bjp-thrives-on-goas-tradition-of-slippery-loyalties" },
      ],
    },
    {
      slug: "aap",
      codes: ["AAAP"],
      name: "Aam Aadmi Party",
      hi: "आम आदमी पार्टी",
      symbol: { en: "Broom", hi: "झाड़ू", emoji: "🧹" },
      founded: "2012",
      group: "OTHER",
      alliance: "Allied with the Goa Forward Party",
      allianceShort: "With Goa Forward in 2027",
      leaders: ["kejriwal"],
      place: "palolem",
      story: "After winning nothing in 2017, AAP took its first two Goa seats in 2022, Benaulim and Velim, both in Salcete. It announced an alliance with Goa Forward in September 2026.",
      base: "Spread fairly evenly in 2022, with 8% of the vote in the south and 6% in the north, but both its seats are in Salcete.",
      sources: [
        { label: "The Federal: the Goa First alliance", url: "https://thefederal.com/category/states/south/goa/aap-goa-forward-party-announce-goa-first-alliance-for-2027-assembly-elections-256523" },
        { label: "Newslaundry: the 2022 result", url: "https://www.newslaundry.com/2022/03/11/goa-advantage-bjp-as-rgp-splits-anti-incumbency-vote-with-over-9-of-the-pie" },
      ],
    },
    {
      slug: "gfp",
      codes: ["GFP"],
      name: "Goa Forward Party",
      hi: "गोवा फॉरवर्ड पार्टी",
      symbol: { en: "Coconut", hi: "नारियल", emoji: "🥥" },
      founded: "2016",
      group: "OTHER",
      alliance: "Allied with AAP; Congress still courting it",
      allianceShort: "With AAP in 2027",
      leaders: ["sardesai"],
      place: "bomjesus",
      story:
        "Vijai Sardesai's party won 3 seats in its first election in 2017 and helped put the BJP in power, then left. It fought 2022 with Congress and kept only Sardesai's own seat, Fatorda.",
      base: "Fatorda, in Margao. It stood in only three seats in 2022, and campaigns on Goan identity.",
      sources: [
        { label: "ThePrint: what Goa Forward brings", url: "https://theprint.in/politics/aap-gfp-tie-up-what-goa-forward-partys-vijai-sardesai-brings-to-the-table/3042654/" },
        { label: "Wikipedia: Goa Forward Party", url: "https://en.wikipedia.org/wiki/Goa_Forward_Party" },
      ],
    },
    {
      slug: "rgp",
      codes: ["RGP"],
      name: "Revolutionary Goans Party",
      hi: "रिवोल्यूशनरी गोवन्स पार्टी",
      founded: "2022",
      group: "OTHER",
      alliance: "Its MLA says it will stand on its own ticket",
      allianceShort: "Own ticket in 2027",
      leaders: ["viresh"],
      place: "aguada",
      story:
        "A movement turned party that campaigns on jobs and land for Goans. In its first election it took 9.8% of the vote, third in the state, but one seat: St. Andre, by 76 votes. It has been through a leadership split in 2026.",
      base: "Spread across the state in 2022: 10% of the vote in the north and 9% in the south.",
      sources: [
        { label: "The Goan: the crisis in the RGP", url: "https://www.thegoan.net/spotlight/spotlight-crisis-in-rgp-opens-new-questions-for-opposition/149308.html" },
        { label: "Wikipedia: Revolutionary Goans Party", url: "https://en.wikipedia.org/wiki/Revolutionary_Goans_Party" },
      ],
    },
  ],
  swingTeaser: "Move votes between the NDA, Congress and the AAP side, and watch all 40 seats recount.",
  storyMeta: "A scrolling story of three Goa elections: the BJP's 2012 majority, the 2017 upset, and the split opposition of 2022.",
  mlas: {
    wave: "About half are. Goa's MLAs change party more than most, and voters have returned roughly one in two of those who stood again.",
    switching: "The biggest flow was from Congress to the BJP, which ten Congress MLAs had joined in 2019.",
  },
  explainer: {
    house: (
      <>
        Each seat elects one MLA for five years, and with about 30,000 voters each they are among the smallest in India. A party or alliance
        needs <b>21</b> to govern on its own. Goa has no upper house, so the Vidhan Sabha is the whole legislature.
      </>
    ),
    fptp: (r) => (
      <>
        In 2017 the BJP won more votes than Congress, {r(2017, "BJP").share.toFixed(1)}% to {r(2017, "INC").share.toFixed(1)}%, but fewer seats,{" "}
        {r(2017, "BJP").seats} to {r(2017, "INC").seats}. In 2022 the RGP took {r(2022, "RGP").share.toFixed(1)}% of the vote and{" "}
        {r(2022, "RGP").seats} seat, while the MGP took {r(2022, "MAG").share.toFixed(1)}% and {r(2022, "MAG").seats}.
      </>
    ),
    reserved: "One seat, Pernem, is reserved for Scheduled Caste candidates.",
    phases: {
      n: "1",
      title: "day of polling in 2022",
      body: <>All of Goa voted on one day, 14 February 2022, and votes were counted on 10 March. About 82% of voters turned out.</>,
    },
    ls: (
      <>
        Goa also sends 2 MPs to Parliament, one from the north and one from the south, each covering 20 assembly seats. In 2019 and 2024
        the BJP won the north and Congress the south.
      </>
    ),
    cm: (
      <>
        Winning the most seats is no guarantee. In 2017 Congress had 17 and the BJP 13, but the BJP lined up partners first and Manohar
        Parrikar came back from Delhi, where he was defence minister, to lead them.
      </>
    ),
  },
  ls: {
    intro:
      "Goa elects 2 MPs, and the Election Commission counts each one's votes assembly seat by assembly seat. That lets every Lok Sabha election be read across the same 40 seats, two years after the last assembly vote.",
    stats: (n) => partyStats(n, 21),
    reading: (n) => `${partyReading(n, 21)} With fewer parties standing, the national vote becomes a straight fight that the BJP and Congress split by geography.`,
    contest: { 2014: "vs Congress", 2019: "vs Congress", 2024: "vs Congress" },
    splitText: "Local parties win assembly seats that go to the two big ones in national elections.",
  },
  people: {
    intro:
      "Two in three Goans are Hindu and one in four Christian, with more Christians in the south. Here is what the census says about the two districts.",
    focus: [
      { key: "christian", label: "Christian", color: "#c98bea", max: 40 },
      { key: "muslim", label: "Muslim", color: "#2fb35f", max: 20 },
    ],
    group: { key: "st", label: "Scheduled Tribe", min: 2, max: 18 },
    mapText: (top) => `Christians are ${top("christian", 2)}. Scheduled Tribes are ${top("st", 2)}.`,
    reserved: null,
    reservedNote: "Only one seat, Pernem, is reserved, for Scheduled Castes.",
    scatters: [],
    districtsNote:
      "With only two districts in the census, these figures say little about any one seat. The third district, Kushavati, is newer than the census.",
  },
  sexRatio: 973,
  ageParties: ["BJP", "INC", "AAAP", "RGP"],
  polls: [
    { key: "A", label: "NDA", color: partyColor("BJP"), members: ["BJP", "MAG"], headers: /^(NDA|BJP\+?)$/i },
    { key: "B", label: "INDIA", color: partyColor("INC"), members: ["INC"], headers: /^(INDIA|INC\+?|UPA)$/i },
    { key: "C", label: "AAP", color: partyColor("AAAP"), members: ["AAAP"], headers: /^AAP\+?$/i },
    { key: "others", label: "Others", color: "#8a7383", members: [], headers: /^others?$/i },
  ],
  pollsNote: "Pollsters differ on whether they count Goa Forward and the RGP with Congress, with AAP or under Others.",
  news: {
    feeds: [
      { id: "gn-ga-election", url: gnews("Goa assembly election 2027", "en"), lang: "en" },
      { id: "gn-ga-sawant", url: gnews("Pramod Sawant BJP Goa election", "en"), lang: "en" },
      { id: "gn-ga-opposition", url: gnews("Goa Congress GFP RGP AAP alliance", "en"), lang: "en" },
      { id: "the-hindu", outlet: "The Hindu", url: "https://www.thehindu.com/news/national/goa/feeder/default.rss", lang: "en", filter: true },
      { id: "toi-goa", outlet: "The Times of India", url: "https://timesofindia.indiatimes.com/rssfeeds/3012535.cms", lang: "en", filter: true },
      { id: "navhind", outlet: "The Navhind Times", url: "https://www.navhindtimes.in/feed/", lang: "en", filter: true },
      { id: "herald", outlet: "O Heraldo", url: "https://www.heraldgoa.in/feed", lang: "en", filter: true },
      { id: "theprint-politics", outlet: "ThePrint", url: "https://theprint.in/category/politics/feed/", lang: "en", filter: true, national: true },
    ],
    terms: [/\b(AAP|GFP|RGP|MGP)\b|sawant|sardesai|goa forward|alemao|dhavalikar/i],
    about: /\bgoa\b|\bgoan|panaji|panjim|margao|pramod sawant|sardesai/i,
    parties: [
      ...nationalRules("pramod sawant|\\bCM Sawant\\b", "alemao|patkar|chodankar"),
      AAP_RULE,
      { id: "GFP", en: /\bGFP\b|goa forward|sardesai/i },
      { id: "RGP", en: /\bRGP\b|revolutionary goans|viresh borkar|manoj parab/i },
      { id: "MAG", en: /\bMGP\b|gomantak|dhavalikar/i },
    ],
    stop: ["goa", "goan"],
    attention: ["BJP", "INC", "AAAP", "GFP", "RGP", "MAG"],
    outlets: "The Hindu, The Times of India, The Navhind Times, O Heraldo and ThePrint",
    pollsPage: "2027_Goa_Legislative_Assembly_election",
  },
};
