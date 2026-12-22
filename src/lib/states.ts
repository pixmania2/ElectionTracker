// The states the site tracks, with the few facts every page and the browser code need.
// Longer text and party profiles live in src/lib/content, which only the server loads.
import type { SwingConfig } from "./swing";

export const STATE_CODES = ["up", "punjab", "uttarakhand", "goa", "manipur"] as const;
export type StateCode = (typeof STATE_CODES)[number];

export type StateInfo = {
  code: StateCode;
  name: string;
  /** The name used in running text: "UP", "Punjab". */
  short: string;
  /** The state's name in its own script. */
  local: string;
  seats: number;
  majority: number;
  lsSeats: number;
  /** Chief minister and party code, as of December 2026. */
  cm: string;
  cmParty: string;
  /** Landmark photos for the page backdrop; the first is the default. See media.ts. */
  places: string[];
  /** Rivers to name on the 3D map. */
  rivers: string[];
  searchHint: string;
  /** Parties in the story's half circle, left to right. */
  hemicycle: string[];
  quizVerdicts: [number, string][];
  /** Coverage has Hindi headlines as well as English. */
  hindiNews: boolean;
  swing: SwingConfig;
};

export const STATES: Record<StateCode, StateInfo> = {
  up: {
    code: "up",
    name: "Uttar Pradesh",
    short: "UP",
    local: "उत्तर प्रदेश",
    seats: 403,
    majority: 202,
    lsSeats: 80,
    cm: "Yogi Adityanath",
    cmParty: "BJP",
    places: ["taj", "ghats", "imambara", "rammandir", "sangam", "sikri", "jhansi", "sarnath", "rumi", "dudhwa"],
    rivers: ["Ganga", "Yamuna", "Ghaghara"],
    searchHint: "Ayodhya",
    hemicycle: ["SP", "INC", "RLD", "PECP", "QED", "AIMIM", "NCP", "IEMC", "BSP", "IND", "JDL", "SBSP", "NINSHAD", "AD", "ADAL", "ADS", "BJP"],
    quizVerdicts: [
      [10, "Perfect. You could run a war room."],
      [8, "Sharp. You know your Purvanchal from your Paschim."],
      [6, "Not bad: better than most exit polls."],
      [4, "UP is hard to read. Try the story, then come back."],
      [0, "UP surprised you. It surprises everyone."],
    ],
    hindiNews: true,
    swing: {
      // In 2022 the RLD, the SBSP and a few small parties fought with the SP, and Congress fought
      // alone; since then the RLD and the SBSP have joined the NDA and Congress has joined the SP.
      blocs: {
        "2022": { A: ["BJP", "ADS", "ADAL", "NINSHAD"], B: ["SP", "RLD", "SBSP", "Apna Dal (Kamerawadi)", "NCP"], C: ["BSP"] },
        today: { A: ["BJP", "ADS", "ADAL", "NINSHAD", "RLD", "SBSP"], B: ["SP", "INC"], C: ["BSP"] },
      },
      label: { A: "NDA", B: "SP and allies", C: "BSP" },
      side: { A: "NDA", B: "SP side", C: "BSP" },
      party: { A: "BJP", B: "SP", C: "BSP" },
      modes: { "2022": "RLD and SBSP with the SP", today: "RLD and SBSP with the NDA, INC with the SP" },
      presets: [
        { label: "2022 as it was", note: "The 2022 alliances, no swing", sc: { mode: "2022", toA: 0, toC: 0 } },
        { label: "Today's alliances", note: "RLD and SBSP with the NDA, Congress with the SP", sc: { mode: "today", toA: 0, toC: 0 } },
        { label: "Close race", note: "Four points from the NDA to the SP side", sc: { mode: "today", toA: -4, toC: 0 } },
        { label: "SP wave", note: "Eight points to the SP side", sc: { mode: "today", toA: -8, toC: 0 } },
        { label: "BSP revival", note: "BSP up six, from both big blocs", sc: { mode: "today", toA: 0, toC: 6 } },
      ],
    },
  },
  punjab: {
    code: "punjab",
    name: "Punjab",
    short: "Punjab",
    local: "ਪੰਜਾਬ",
    seats: 117,
    majority: 59,
    lsSeats: 13,
    cm: "Bhagwant Mann",
    cmParty: "AAAP",
    places: ["goldentemple", "jallianwala", "qilamubarak", "virasat"],
    rivers: ["Sutlej", "Beas", "Ravi"],
    searchHint: "Ludhiana",
    hemicycle: ["INC", "LIP", "AAAP", "IND", "BSP", "SAD", "BJP"],
    quizVerdicts: [
      [10, "Perfect. You could run a war room."],
      [8, "Sharp. You know your Majha from your Malwa."],
      [6, "Not bad: better than most exit polls."],
      [4, "Punjab swings hard. Try the story, then come back."],
      [0, "Punjab surprised you. It surprised its own leaders."],
    ],
    hindiNews: true,
    swing: {
      blocs: {
        "2022": { A: ["AAAP"], B: ["INC"], C: ["SAD", "BSP"] },
        today: { A: ["AAAP"], B: ["INC"], C: ["SAD", "BJP"] },
      },
      label: { A: "AAP", B: "Congress", C: "Akali front" },
      side: { A: "AAP", B: "Congress", C: "Akali front" },
      party: { A: "AAAP", B: "INC", C: "SAD" },
      modes: { "2022": "SAD with the BSP, BJP apart", today: "SAD with the BJP, BSP alone" },
      presets: [
        { label: "2022 as it was", note: "The 2022 alliances, no swing", sc: { mode: "2022", toA: 0, toC: 0 } },
        { label: "Today's alliances", note: "The Akali Dal back with the BJP", sc: { mode: "today", toA: 0, toC: 0 } },
        { label: "Congress closes in", note: "Eight points from AAP to Congress", sc: { mode: "today", toA: -8, toC: 0 } },
        { label: "Congress wave", note: "Twelve points from AAP to Congress", sc: { mode: "today", toA: -12, toC: 0 } },
        { label: "Akali revival", note: "The SAD and BJP up ten, from both", sc: { mode: "today", toA: 0, toC: 10 } },
      ],
    },
  },
  uttarakhand: {
    code: "uttarakhand",
    name: "Uttarakhand",
    short: "Uttarakhand",
    local: "उत्तराखंड",
    seats: 70,
    majority: 36,
    lsSeats: 5,
    cm: "Pushkar Singh Dhami",
    cmParty: "BJP",
    places: ["kedarnath", "harkipauri", "nainital", "nandadevi", "valley"],
    rivers: ["Ganga", "Yamuna"],
    searchHint: "Haldwani",
    hemicycle: ["INC", "BSP", "IND", "UKDP", "BJP"],
    quizVerdicts: [
      [10, "Perfect. You could run a war room."],
      [8, "Sharp. You know your Garhwal from your Kumaon."],
      [6, "Not bad: better than most exit polls."],
      [4, "The hills are hard to read. Try the story, then come back."],
      [0, "Uttarakhand surprised you. It has form."],
    ],
    hindiNews: true,
    swing: {
      blocs: {
        "2022": { A: ["BJP"], B: ["INC"], C: ["BSP"] },
        today: { A: ["BJP"], B: ["INC"], C: ["BSP"] },
      },
      label: { A: "BJP", B: "Congress", C: "BSP" },
      side: { A: "BJP", B: "Congress", C: "BSP" },
      party: { A: "BJP", B: "INC", C: "BSP" },
      modes: null,
      presets: [
        { label: "2022 as it was", note: "No swing", sc: { mode: "2022", toA: 0, toC: 0 } },
        { label: "Dead heat", note: "Three points from the BJP to Congress", sc: { mode: "2022", toA: -3, toC: 0 } },
        { label: "Congress wave", note: "Seven points to Congress", sc: { mode: "2022", toA: -7, toC: 0 } },
        { label: "BJP hat-trick", note: "Four points to the BJP", sc: { mode: "2022", toA: 4, toC: 0 } },
      ],
    },
  },
  goa: {
    code: "goa",
    name: "Goa",
    short: "Goa",
    local: "गोंय",
    seats: 40,
    majority: 21,
    lsSeats: 2,
    cm: "Pramod Sawant",
    cmParty: "BJP",
    places: ["bomjesus", "aguada", "dudhsagar", "palolem"],
    rivers: [],
    searchHint: "Mapusa",
    hemicycle: ["INC", "GFP", "NCP", "AAAP", "RGP", "IND", "GVP", "MAG", "BJP"],
    quizVerdicts: [
      [10, "Perfect. You could run a war room."],
      [8, "Sharp. You know your Bardez from your Salcete."],
      [6, "Not bad: better than most exit polls."],
      [4, "Small seats, big surprises. Try the story, then come back."],
      [0, "Goa surprised you. Its MLAs often do."],
    ],
    hindiNews: false,
    swing: {
      blocs: {
        "2022": { A: ["BJP"], B: ["INC", "GFP"], C: ["AAAP"] },
        today: { A: ["BJP", "MAG"], B: ["INC"], C: ["AAAP", "GFP"] },
      },
      label: { A: "NDA", B: "Congress", C: "AAP side" },
      side: { A: "NDA", B: "Congress", C: "AAP side" },
      party: { A: "BJP", B: "INC", C: "AAAP" },
      modes: { "2022": "GFP with Congress, MGP outside the NDA", today: "MGP with the BJP, GFP with AAP" },
      presets: [
        { label: "2022 as it was", note: "The 2022 alliances, no swing", sc: { mode: "2022", toA: 0, toC: 0 } },
        { label: "Today's alliances", note: "The MGP with the BJP, the GFP with AAP", sc: { mode: "today", toA: 0, toC: 0 } },
        { label: "Close race", note: "Four points from the NDA to Congress", sc: { mode: "today", toA: -4, toC: 0 } },
        { label: "Congress wave", note: "Eight points to Congress", sc: { mode: "today", toA: -8, toC: 0 } },
        { label: "AAP side surges", note: "AAP and the GFP up eight", sc: { mode: "today", toA: 0, toC: 8 } },
      ],
    },
  },
  manipur: {
    code: "manipur",
    name: "Manipur",
    short: "Manipur",
    local: "মণিপুর",
    seats: 60,
    majority: 31,
    lsSeats: 2,
    cm: "Yumnam Khemchand Singh",
    cmParty: "BJP",
    places: ["loktak", "imakeithel", "dzukou"],
    rivers: ["Barak"],
    searchHint: "Thoubal",
    hemicycle: ["INC", "AITC", "NCP", "MSCP", "KPA", "IND", "LJP", "NPF", "JD(U)", "NPEP", "NPP", "BJP"],
    quizVerdicts: [
      [10, "Perfect. You could run a war room."],
      [8, "Sharp. You know the valley and the hills."],
      [6, "Not bad: better than most exit polls."],
      [4, "Six parties won seats here. Try the story, then come back."],
      [0, "Manipur surprised you. Its margins are tiny."],
    ],
    hindiNews: false,
    swing: {
      blocs: {
        "2022": { A: ["BJP"], B: ["INC"], C: ["NPP"] },
        today: { A: ["BJP"], B: ["INC"], C: ["NPP"] },
      },
      label: { A: "BJP", B: "Congress", C: "NPP" },
      side: { A: "BJP", B: "Congress", C: "NPP" },
      party: { A: "BJP", B: "INC", C: "NPP" },
      modes: null,
      presets: [
        { label: "2022 as it was", note: "No swing", sc: { mode: "2022", toA: 0, toC: 0 } },
        { label: "Congress recovers", note: "Eight points from the BJP to Congress", sc: { mode: "2022", toA: -8, toC: 0 } },
        { label: "Congress wave", note: "Fourteen points to Congress", sc: { mode: "2022", toA: -14, toC: 0 } },
        { label: "NPP gains", note: "The NPP up eight where it stood", sc: { mode: "2022", toA: 0, toC: 8 } },
      ],
    },
  },
};

export const STATE_LIST = STATE_CODES.map((c) => STATES[c]);
export const isState = (code: string): code is StateCode => (STATE_CODES as readonly string[]).includes(code);
/** The state a site path belongs to, or null on the pages shared by all states. */
export const stateFromPath = (path: string | null) => {
  const code = (path ?? "").split("/")[1];
  return isState(code) ? STATES[code] : null;
};
