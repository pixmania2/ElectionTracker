// Rule-based tagging of headlines: which parties, topics and places a headline is about.
// Deliberately simple and inspectable; it reads headlines only, never article text.

type Rule = { id: string; en?: RegExp; hi?: RegExp };

export const PARTY_RULES: Rule[] = [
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
];

export const TOPIC_RULES: (Rule & { label: string })[] = [
  { id: "alliance", label: "Alliances and seat sharing", en: /alliance|seat[- ]shar|tie-up|\bdeal\b|gathbandhan|\bINDIA bloc\b/i, hi: /गठबंधन|सीट बंटवार|समझौत/ },
  { id: "candidates", label: "Candidates and defections", en: /ticket|candidate|joins?\b|switch(es|ed)?\b|defect|contest|turncoat/i, hi: /टिकट|प्रत्याशी|उम्मीदवार|शामिल|दल बदल/ },
  { id: "polls", label: "Surveys and polls", en: /survey|opinion poll|projection|predicts?\b/i, hi: /सर्वे|सर्वेक्षण|ओपिनियन पोल/ },
  { id: "eci", label: "Schedule and electoral rolls", en: /election commission|\bECI\b|phases?\b|schedule|voter list|electoral roll|\bSIR\b|delimitation/i, hi: /चुनाव आयोग|चरण|मतदाता सूची|परिसीमन/ },
  { id: "campaign", label: "Rallies and campaigning", en: /rally|yatra|roadshow|campaign|outreach/i, hi: /रैली|यात्रा|रोड शो|प्रचार|जनसभा/ },
  { id: "social", label: "Caste and social coalitions", en: /\bcaste|\bdalit|\bOBC\b|brahmin|muslim|jatav|kurmi|yadav vote|\bPDA\b/i, hi: /जाति|दलित|पिछड़|ब्राह्मण|मुस्लिम/ },
];

const match = (r: Rule, title: string, lang: "en" | "hi") =>
  !!(lang === "hi" ? (r.hi?.test(title) || r.en?.test(title)) : r.en?.test(title));

export function tagParties(title: string, lang: "en" | "hi") {
  return PARTY_RULES.filter((r) => match(r, title, lang)).map((r) => r.id);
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
