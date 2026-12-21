// TCPD's sub-regions of Uttar Pradesh, with the names people use for them.
export const REGIONS: { key: string; name: string; hi: string; note: string }[] = [
  { key: "West", name: "Paschim", hi: "पश्चिम", note: "Sugarcane belt, Jat and Muslim votes, the RLD's home ground" },
  { key: "Rohilkhand", name: "Rohilkhand", hi: "रुहेलखंड", note: "Bareilly, Moradabad and Rampur" },
  { key: "Doab", name: "Doab", hi: "दोआब", note: "Between the Ganga and Yamuna: Agra to Kanpur" },
  { key: "Avadh", name: "Awadh", hi: "अवध", note: "Lucknow, Ayodhya and the old Nawabi heartland" },
  { key: "Bundelkhand", name: "Bundelkhand", hi: "बुंदेलखंड", note: "Drought-hit plateau around Jhansi and Banda" },
  { key: "North-East", name: "Terai", hi: "तराई", note: "Along the Nepal border, Gorakhpur to Bahraich" },
  { key: "East", name: "Purvanchal", hi: "पूर्वांचल", note: "Varanasi, Azamgarh and the Bhojpuri east" },
];

export const regionOf = (key: string) => REGIONS.find((r) => r.key === key);
