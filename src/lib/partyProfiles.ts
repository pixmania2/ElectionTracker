// Background on the parties that matter in UP. Facts here are stable history (founding, symbol,
// leaders), written from the parties' Wikipedia articles; results come from the TCPD data.

export type Profile = {
  slug: string;
  /** TCPD codes that refer to this party across the three elections. */
  codes: string[];
  name: string;
  hi: string;
  symbol?: { en: string; hi: string; emoji: string };
  founded: string;
  alliance2027: "NDA" | "INDIA" | "Alone" | "Unclear";
  leaders: string[];
  place: string;
  story: string;
  base: string;
};

export const PROFILES: Profile[] = [
  {
    slug: "bjp",
    codes: ["BJP"],
    name: "Bharatiya Janata Party",
    hi: "भारतीय जनता पार्टी",
    symbol: { en: "Lotus", hi: "कमल", emoji: "🪷" },
    founded: "1980",
    alliance2027: "NDA",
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
    alliance2027: "INDIA",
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
    alliance2027: "Alone",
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
    alliance2027: "INDIA",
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
    alliance2027: "NDA",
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
    alliance2027: "NDA",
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
    alliance2027: "NDA",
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
    alliance2027: "NDA",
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
    alliance2027: "Unclear",
    leaders: ["chandrashekhar"],
    place: "jhansi",
    story:
      "Founded by Chandrashekhar Azad of the Bhim Army, it competes with the BSP for young Dalit voters. Azad won the Nagina Lok Sabha seat in 2024.",
    base: "Young Dalit voters, mostly in western UP.",
  },
];

export const profile = (slug: string) => PROFILES.find((p) => p.slug === slug);
export const profileForCode = (code: string) => PROFILES.find((p) => p.codes.includes(code));
