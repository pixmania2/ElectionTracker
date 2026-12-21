// Where campaign coverage comes from. Everything here is free and needs no API key.
//
// Google News search feeds aggregate dozens of Indian outlets and name the publisher of each
// item, which is what makes side-by-side comparison possible. Publisher feeds are read
// directly as well, so coverage does not depend on one aggregator; their items are kept only
// if the headline is about the election (see ELECTION_TERMS).

export type Feed = {
  id: string;
  url: string;
  lang: "en" | "hi";
  /** Set for a publisher's own feed; Google News items carry their own publisher name. */
  outlet?: string;
  /** Publisher feeds carry all state news, so they are filtered to election headlines. */
  filter?: boolean;
};

const gnews = (q: string, lang: "en" | "hi") =>
  `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=${lang === "en" ? "en-IN" : "hi"}&gl=IN&ceid=IN:${lang}`;

export const FEEDS: Feed[] = [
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
];

/** A publisher-feed headline is kept only if it matches one of these. */
export const ELECTION_TERMS = [
  /\belection|\bpolls?\b|\bvoters?\b|\bassembly\b|\bcampaign|\brally\b|\balliance|\bseat|\bticket|\bcandidate|\bmanifesto|\bsurvey\b|\bdelimitation|\bSIR\b|\bECI\b/i,
  // "SP" alone is skipped here: in UP news it is as often a police Superintendent as the party.
  /\b(BJP|BSP|RLD|SBSP)\b/,
  /akhilesh|mayawati|jayant chaudhary|rajbhar|anupriya|chandrashekhar azad/i,
  /चुनाव|मतदा|विधानसभा|गठबंधन|टिकट|प्रत्याशी|भाजपा|बीजेपी|सपा|बसपा|कांग्रेस|अखिलेश|मायावती|रैली|सर्वे/,
];

/** Google News and feeds spell some outlets differently; fold them together. */
export const OUTLET_ALIASES: Record<string, string> = {
  "Times of India": "The Times of India",
  "The Indian Express": "The Indian Express",
  "Indian Express": "The Indian Express",
  "Hindustan Times": "Hindustan Times",
  "The Economic Times": "The Economic Times",
  "Economic Times": "The Economic Times",
  "NDTV": "NDTV",
  "ndtv.com": "NDTV",
  "Dainik Jagran": "Jagran",
  "Jagran": "Jagran",
  "News18": "News18",
  "News18 Hindi": "News18 Hindi",
  "ThePrint": "ThePrint",
  "The Print": "ThePrint",
};
