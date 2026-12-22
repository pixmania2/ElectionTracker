// Rule-based tagging of headlines: which parties, topics and places a headline is about.
// Deliberately simple and inspectable; it reads headlines only, never article text.

import type { NewsRule as Rule } from "@/lib/content/types";

export const TOPIC_RULES: (Rule & { label: string })[] = [
  { id: "alliance", label: "Alliances and seat sharing", en: /alliance|seat[- ]shar|tie-up|\bdeal\b|gathbandhan|\bINDIA bloc\b/i, hi: /गठबंधन|सीट बंटवार|समझौत/ },
  { id: "candidates", label: "Candidates and defections", en: /ticket|candidate|joins?\b|switch(es|ed)?\b|defect|contest|turncoat/i, hi: /टिकट|प्रत्याशी|उम्मीदवार|शामिल|दल बदल/ },
  { id: "polls", label: "Surveys and polls", en: /survey|(opinion|exit) polls?\b|projection|predicts?\b/i, hi: /सर्वे|सर्वेक्षण|ओपिनियन पोल|एग्जिट पोल/ },
  { id: "eci", label: "Schedule and electoral rolls", en: /election commission|\bECI\b|phases?\b|schedule|voter list|electoral roll|\bSIR\b|delimitation/i, hi: /चुनाव आयोग|चरण|मतदाता सूची|परिसीमन/ },
  { id: "campaign", label: "Rallies and campaigning", en: /rally|yatra|roadshow|campaign|outreach/i, hi: /रैली|यात्रा|रोड शो|प्रचार|जनसभा/ },
  { id: "social", label: "Caste and social coalitions", en: /\bcaste|\bdalit|\bsikh|panthic|\btribal|\bmeitei|\bkuki|\bnaga\b|\bOBC\b|brahmin|muslim|jatav|kurmi|yadav vote|\bPDA\b/i, hi: /जाति|दलित|पिछड़|ब्राह्मण|मुस्लिम/ },
];

const match = (r: Rule, title: string, lang: "en" | "hi") =>
  !!(lang === "hi" ? (r.hi?.test(title) || r.en?.test(title)) : r.en?.test(title));

export function tagParties(rules: Rule[], title: string, lang: "en" | "hi") {
  return rules.filter((r) => match(r, title, lang)).map((r) => r.id);
}

export function tagTopics(title: string, lang: "en" | "hi") {
  return TOPIC_RULES.filter((r) => match(r, title, lang)).map((r) => r.id);
}

/**
 * Seat names mentioned in an English headline. Only names of six or more letters are matched,
 * whole-word, so short names that are also common words do not produce false hits.
 */
export function makeSeatMatcher(seats: { slug: string; name: string }[]) {
  const usable = seats.filter((s) => s.name.replace(/[^a-z]/gi, "").length >= 6);
  const rx = usable.map((s) => ({ slug: s.slug, rx: new RegExp(`\\b${s.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i") }));
  return (title: string) => rx.filter((r) => r.rx.test(title)).map((r) => r.slug);
}
