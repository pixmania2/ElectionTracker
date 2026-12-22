// Where campaign coverage comes from. Everything here is free and needs no API key.
//
// Google News search feeds aggregate dozens of Indian outlets and name the publisher of each
// item, which is what makes side-by-side comparison possible. Publisher feeds are read
// directly as well, so coverage does not depend on one aggregator; their items are kept only
// if the headline is about the election (see ELECTION_TERMS). Each state's
// feeds are listed in src/lib/content.

/** A publisher-feed headline is kept only if it matches one of these. */
export const ELECTION_TERMS = [
  /\belection|\bpolls?\b|\bvoters?\b|\bassembly\b|\bcampaign|\brally\b|\balliance|\bseat|\bticket|\bcandidate|\bmanifesto|\bsurvey\b|\bdelimitation|\bSIR\b|\bECI\b/i,
  // "SP" alone is skipped here: in UP news it is as often a police Superintendent as the party.
  // Leaders and state parties are added per state in src/lib/content.
  /\b(BJP|BSP|RLD|SBSP)\b/,
  /चुनाव|मतदा|विधानसभा|गठबंधन|टिकट|प्रत्याशी|भाजपा|बीजेपी|कांग्रेस|रैली|सर्वे/,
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
