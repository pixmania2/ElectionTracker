// Party codes follow TCPD Lok Dhaba. Several codes refer to the same party in different years
// (Apna Dal (Soneylal) is ADAL in 2017 and ADS in 2022), so the display name is shared.

type PartyInfo = { name: string; short: string; color: string };

const PARTIES: Record<string, PartyInfo> = {
  BJP: { name: "Bharatiya Janata Party", short: "BJP", color: "#F47216" },
  SP: { name: "Samajwadi Party", short: "SP", color: "#D7263D" },
  BSP: { name: "Bahujan Samaj Party", short: "BSP", color: "#1D3F8F" },
  INC: { name: "Indian National Congress", short: "INC", color: "#1BA2D6" },
  RLD: { name: "Rashtriya Lok Dal", short: "RLD", color: "#1E8C45" },
  ADS: { name: "Apna Dal (Soneylal)", short: "AD(S)", color: "#7B3FA0" },
  ADAL: { name: "Apna Dal (Soneylal)", short: "AD(S)", color: "#7B3FA0" },
  AD: { name: "Apna Dal", short: "AD", color: "#9B6BC0" },
  SBSP: { name: "Suheldev Bharatiya Samaj Party", short: "SBSP", color: "#D9A400" },
  NINSHAD: { name: "Nishad Party", short: "NISHAD", color: "#E0559A" },
  JDL: { name: "Jansatta Dal (Loktantrik)", short: "JD(L)", color: "#8B5A2B" },
  PECP: { name: "Peace Party", short: "PECP", color: "#2E9E8F" },
  QED: { name: "Quami Ekta Dal", short: "QED", color: "#5D7A2E" },
  IEMC: { name: "Ittehad-e-Millat Council", short: "IEMC", color: "#00897B" },
  NCP: { name: "Nationalist Congress Party", short: "NCP", color: "#00695C" },
  AIMIM: { name: "All India Majlis-e-Ittehadul Muslimeen", short: "AIMIM", color: "#0F5E45" },
  AAAP: { name: "Aam Aadmi Party", short: "AAP", color: "#0B6FA4" },
  IND: { name: "Independent", short: "IND", color: "#8A8F98" },
  NOTA: { name: "None of the Above", short: "NOTA", color: "#B8BCC2" },
};

const OTHER = "#A7ABB2";

export function party(code: string): PartyInfo {
  return PARTIES[code] ?? { name: code, short: code, color: OTHER };
}

export const partyColor = (code: string) => party(code).color;
