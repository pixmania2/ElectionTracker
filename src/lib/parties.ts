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
  AAAP: { name: "Aam Aadmi Party", short: "AAP", color: "#3A9AD9" },
  ASPKR: { name: "Azad Samaj Party (Kanshi Ram)", short: "ASP(KR)", color: "#B5E48C" },
  IND: { name: "Independent", short: "IND", color: "#7F8AA3" },
  NOTA: { name: "None of the Above", short: "NOTA", color: "#5D6A8A" },
};

const OTHER = "#8A7383";

export function party(code: string): PartyInfo {
  return PARTIES[code] ?? { name: code, short: code, color: OTHER };
}

export const partyColor = (code: string) => party(code).color;
