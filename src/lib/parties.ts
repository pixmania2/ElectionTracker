// Party codes follow TCPD Lok Dhaba. Several codes refer to the same party in different years
// (Apna Dal (Soneylal) is ADAL in 2017 and ADS in 2022), so the display name is shared.

type PartyInfo = { name: string; short: string; color: string };

const PARTIES: Record<string, PartyInfo> = {
  BJP: { name: "Bharatiya Janata Party", short: "BJP", color: "#FF7A1A" },
  SP: { name: "Samajwadi Party", short: "SP", color: "#EF3B4E" },
  BSP: { name: "Bahujan Samaj Party", short: "BSP", color: "#4C6FE0" },
  INC: { name: "Indian National Congress", short: "INC", color: "#35B8EE" },
  RLD: { name: "Rashtriya Lok Dal", short: "RLD", color: "#2FB35F" },
  ADS: { name: "Apna Dal (Soneylal)", short: "AD(S)", color: "#A35BD6" },
  ADAL: { name: "Apna Dal (Soneylal)", short: "AD(S)", color: "#A35BD6" },
  AD: { name: "Apna Dal", short: "AD", color: "#B78AE0" },
  SBSP: { name: "Suheldev Bharatiya Samaj Party", short: "SBSP", color: "#F0C02E" },
  NINSHAD: { name: "Nishad Party", short: "NISHAD", color: "#F06AAE" },
  JDL: { name: "Jansatta Dal (Loktantrik)", short: "JD(L)", color: "#B8804A" },
  PECP: { name: "Peace Party", short: "PECP", color: "#3CC4B2" },
  QED: { name: "Quami Ekta Dal", short: "QED", color: "#8DB04A" },
  IEMC: { name: "Ittehad-e-Millat Council", short: "IEMC", color: "#26B3A3" },
  NCP: { name: "Nationalist Congress Party", short: "NCP", color: "#2A9D8F" },
  AITC: { name: "All India Trinamool Congress", short: "TMC", color: "#2BB673" },
  AIMIM: { name: "All India Majlis-e-Ittehadul Muslimeen", short: "AIMIM", color: "#3FA37E" },
  AAAP: { name: "Aam Aadmi Party", short: "AAP", color: "#F5D547" },
  ASPKR: { name: "Azad Samaj Party (Kanshi Ram)", short: "ASP(KR)", color: "#B5E48C" },
  SAD: { name: "Shiromani Akali Dal", short: "SAD", color: "#8E6BF2" },
  "SAD(M)": { name: "Shiromani Akali Dal (Amritsar)", short: "SAD(A)", color: "#C3A6F7" },
  "SAD(S)": { name: "Shiromani Akali Dal (Sanyukt)", short: "SAD(S)", color: "#B08CF5" },
  LIP: { name: "Lok Insaaf Party", short: "LIP", color: "#3CC4B2" },
  PPOP: { name: "People's Party of Punjab", short: "PPP", color: "#C9A227" },
  PnPP: { name: "People's Party of Punjab", short: "PPP", color: "#C9A227" },
  PLC: { name: "Punjab Lok Congress", short: "PLC", color: "#6FA8C9" },
  MAG: { name: "Maharashtrawadi Gomantak Party", short: "MGP", color: "#EF5B5B" },
  GFP: { name: "Goa Forward Party", short: "GFP", color: "#2FB35F" },
  RGP: { name: "Revolutionary Goans Party", short: "RGP", color: "#B07CF0" },
  GVP: { name: "Goa Vikas Party", short: "GVP", color: "#B8804A" },
  GSM: { name: "Goa Suraksha Manch", short: "GSM", color: "#D98E5F" },
  UGDP: { name: "United Goans Democratic Party", short: "UGDP", color: "#8DB04A" },
  NPP: { name: "National People's Party", short: "NPP", color: "#E8C547" },
  // TCPD lists the National People's Party as NPEP in 2017.
  NPEP: { name: "National People's Party", short: "NPP", color: "#E8C547" },
  NPF: { name: "Naga People's Front", short: "NPF", color: "#E2457A" },
  "JD(U)": { name: "Janata Dal (United)", short: "JD(U)", color: "#2FB35F" },
  KPA: { name: "Kuki People's Alliance", short: "KPA", color: "#9B7BEA" },
  MSCP: { name: "Manipur State Congress Party", short: "MSCP", color: "#3CC4B2" },
  MPP: { name: "Manipur People's Party", short: "MPP", color: "#B8804A" },
  NEINDP: { name: "North East India Development Party", short: "NEIDP", color: "#D98E5F" },
  LJP: { name: "Lok Janshakti Party", short: "LJP", color: "#6C8CFF" },
  RPPRINAT: { name: "Republican Party of India (Athawale)", short: "RPI(A)", color: "#4C6FE0" },
  UKKD: { name: "Uttarakhand Kranti Dal", short: "UKD", color: "#3CC4B2" },
  UKDP: { name: "Uttarakhand Kranti Dal (P)", short: "UKD(P)", color: "#3CC4B2" },
  UtRM: { name: "Uttarakhand Raksha Morcha", short: "URM", color: "#8DB04A" },
  CPI: { name: "Communist Party of India", short: "CPI", color: "#D9363E" },
  CPM: { name: "Communist Party of India (Marxist)", short: "CPI(M)", color: "#D9363E" },
  "CPI(ML)(L)": { name: "CPI (Marxist-Leninist) Liberation", short: "CPI(ML)", color: "#D9363E" },
  SHS: { name: "Shiv Sena", short: "SHS", color: "#E8833A" },
  IND: { name: "Independent", short: "IND", color: "#7F8AA3" },
  NOTA: { name: "None of the Above", short: "NOTA", color: "#5D6A8A" },
};

const OTHER = "#8A7383";

export function party(code: string): PartyInfo {
  return PARTIES[code] ?? { name: code, short: code, color: OTHER };
}

export const partyColor = (code: string) => party(code).color;
