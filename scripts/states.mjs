// What differs from state to state when building the data. Used by build-data.mjs and build-extra.mjs.
//
// code      folder under src/data and the first part of the site's URLs
// tcpd      file prefix in data/raw/tcpd
// eci       file prefix of the extracts in data/raw/eci
// census    "State name" in the 2011 census file
// names     where seat names come from: DataMeet's boundary file, or ECI's 2024 report where
//           DataMeet's names are cut short. seatNames then fixes single seats.
// districtOf  seats whose district was formed after the source's list
// censusName, censusParent  today's district -> its 2011 name, or the 2011 district it was cut from

export const STATES = [
  {
    code: "up",
    tcpd: "Uttar_Pradesh",
    eci: "UP",
    census: "UTTAR PRADESH",
    seats: 403,
    districts: 75,
    names: "boundaries",
    // TCPD keeps the district names in use when the 2012 delimitation data was compiled. Map them
    // to the current official names so the site matches what readers know today.
    districtNames: {
      ALLAHABAD: "Prayagraj",
      FAIZABAD: "Ayodhya",
      BADAUN: "Budaun",
      "BHEEM NAGAR": "Sambhal",
      "CHHATRAPATHI SHAHUJI MAHARAJ GAR": "Amethi",
      "GAUTAM BUDH NAGAR": "Gautam Buddha Nagar",
      "JYOTIBA PHULE NAGAR": "Amroha",
      "KANPUR GRAMEEN": "Kanpur Dehat",
      "RAMABAI NAGAR": "Kanpur Dehat",
      "KANSHIRAM NAGAR": "Kasganj",
      KHERI: "Lakhimpur Kheri",
      "LAKHIMPUR KHERI": "Lakhimpur Kheri",
      "MAHAMAYA NAGAR": "Hathras",
      "PANCHSHEEL NAGAR": "Hapur",
      "PRABUDDHA NAGAR": "Shamli",
      "SANT RAVIDAS NAGAR": "Bhadohi",
      "SIDDHARTH NAGAR": "Siddharthnagar",
    },
    censusName: {
      Prayagraj: "Allahabad",
      Barabanki: "Bara Banki",
      Ayodhya: "Faizabad",
      Amroha: "Jyotiba Phule Nagar",
      Kasganj: "Kanshiram Nagar",
      "Lakhimpur Kheri": "Kheri",
      Hathras: "Mahamaya Nagar",
      Maharajganj: "Mahrajganj",
      Bhadohi: "Sant Ravidas Nagar (Bhadohi)",
      Shravasti: "Shrawasti",
    },
    censusParent: { Amethi: "Sultanpur", Hapur: "Ghaziabad", Sambhal: "Moradabad", Shamli: "Muzaffarnagar" },
    rivers: { Ganges: "Ganga", Yamuna: "Yamuna", Ghaghara: "Ghaghara", Betwa: "Betwa", Chambal: "Chambal", Gandak: "Gandak", Son: "Son" },
    cities: [
      ["Lucknow", "लखनऊ", 80.946, 26.847, 1],
      ["Kanpur", "कानपुर", 80.332, 26.449, 2],
      ["Varanasi", "वाराणसी", 82.973, 25.317, 1],
      ["Prayagraj", "प्रयागराज", 81.846, 25.435, 2],
      ["Agra", "आगरा", 78.008, 27.176, 2],
      ["Gorakhpur", "गोरखपुर", 83.373, 26.76, 2],
      ["Meerut", "मेरठ", 77.706, 28.984, 2],
      ["Ayodhya", "अयोध्या", 82.199, 26.799, 2],
      ["Bareilly", "बरेली", 79.432, 28.367, 3],
      ["Jhansi", "झांसी", 78.568, 25.448, 3],
    ],
    alwaysList: ["INC"],
    // ECI's 2024 report and TCPD use the same party codes for UP, except that TCPD wrote "AD" for
    // Apna Dal in 2014. Use the code the rest of the site already knows.
    lsParty: { AD: "ADAL" },
  },
  {
    code: "punjab",
    tcpd: "Punjab",
    eci: "Punjab",
    census: "PUNJAB",
    seats: 117,
    districts: 23,
    names: "eci",
    seatNames: { 37: "Jalandhar Cantt", 41: "Urmar", 53: "S.A.S. Nagar (Mohali)" },
    districtNames: {
      NAWANSHAHR: "Shahid Bhagat Singh Nagar",
      "RUP NAGAR": "Rupnagar",
      "S.A.S. NAGAR": "S.A.S. Nagar",
      MUKATSAR: "Sri Muktsar Sahib",
      FIROZPUR: "Ferozepur",
    },
    // Malerkotla became a district in 2021 with these two seats; TCPD still lists them under Sangrur.
    districtOf: { 105: "Malerkotla", 106: "Malerkotla" },
    censusName: {
      Ferozepur: "Firozpur",
      "Sri Muktsar Sahib": "Muktsar",
      "S.A.S. Nagar": "Sahibzada Ajit Singh Nagar",
    },
    censusParent: { Pathankot: "Gurdaspur", Fazilka: "Ferozepur", Malerkotla: "Sangrur" },
    rivers: { Sutlej: "Sutlej", Beas: "Beas", Ravi: "Ravi" },
    cities: [
      ["Amritsar", "ਅੰਮ੍ਰਿਤਸਰ", 74.872, 31.634, 1],
      ["Ludhiana", "ਲੁਧਿਆਣਾ", 75.857, 30.901, 1],
      ["Jalandhar", "ਜਲੰਧਰ", 75.576, 31.326, 2],
      ["Patiala", "ਪਟਿਆਲਾ", 76.386, 30.34, 2],
      ["Bathinda", "ਬਠਿੰਡਾ", 74.945, 30.211, 2],
      ["Mohali", "ਮੋਹਾਲੀ", 76.717, 30.704, 2],
      ["Pathankot", "ਪਠਾਨਕੋਟ", 75.652, 32.274, 3],
      ["Ferozepur", "ਫ਼ਿਰੋਜ਼ਪੁਰ", 74.613, 30.925, 3],
    ],
    alwaysList: ["INC", "BJP", "SAD"],
    party: { "Shiromani Akali Dal (Amritsar)(Simranjit Singh Mann)": "SAD(M)" },
  },
  {
    code: "uttarakhand",
    tcpd: "Uttarakhand",
    eci: "Uttarakhand",
    census: "UTTARAKHAND",
    seats: 70,
    districts: 13,
    names: "eci",
    seatNames: { 9: "Ghansali", 18: "Dharampur", 21: "Dehradun Cantt" },
    districtNames: {},
    censusName: { Haridwar: "Hardwar", "Pauri Garhwal": "Garhwal" },
    censusParent: {},
    rivers: { Ganges: "Ganga", Yamuna: "Yamuna" },
    cities: [
      ["Dehradun", "देहरादून", 78.032, 30.316, 1],
      ["Haridwar", "हरिद्वार", 78.163, 29.946, 2],
      ["Nainital", "नैनीताल", 79.463, 29.392, 2],
      ["Almora", "अल्मोड़ा", 79.659, 29.597, 3],
      ["Haldwani", "हल्द्वानी", 79.529, 29.219, 3],
      ["Uttarkashi", "उत्तरकाशी", 78.443, 30.727, 2],
      ["Joshimath", "जोशीमठ", 79.566, 30.555, 2],
      ["Pithoragarh", "पिथौरागढ़", 80.218, 29.583, 2],
    ],
    alwaysList: ["INC", "BSP", "AAAP"],
  },
  {
    code: "goa",
    tcpd: "Goa",
    eci: "Goa",
    census: "GOA",
    seats: 40,
    districts: 2,
    names: "eci",
    seatNames: { 13: "St. Cruz", 14: "St. Andre" },
    districtNames: {},
    censusName: {},
    censusParent: {},
    rivers: {},
    cities: [
      ["Panaji", "पणजी", 73.828, 15.491, 1],
      ["Margao", "मडगांव", 73.958, 15.273, 1],
      ["Mapusa", "म्हापसा", 73.815, 15.591, 2],
      ["Vasco", "वास्को", 73.812, 15.396, 2],
      ["Ponda", "फोंडा", 74.013, 15.403, 2],
      ["Canacona", "काणकोण", 74.043, 15.01, 3],
    ],
    alwaysList: ["INC", "AAAP"],
    lsParty: { RVLTGONP: "RGP" },
  },
  {
    code: "manipur",
    tcpd: "Manipur",
    eci: "Manipur",
    census: "MANIPUR",
    seats: 60,
    // The delimitation order, TCPD and the 2011 census all use Manipur's nine districts from
    // before the 2016 reorganisation, so the site does too, and says so.
    districts: 9,
    names: "eci",
    seatNames: { 4: "Kshetrigao", 12: "Keishamthong", 21: "Naoriya Pakhanglakpa", 26: "Bishnupur", 39: "Sugnu" },
    districtNames: {},
    censusName: {},
    censusParent: {},
    rivers: { Balak: "Barak" },
    cities: [
      ["Imphal", "ইম্ফল", 93.937, 24.817, 1],
      ["Churachandpur", "", 93.683, 24.333, 2],
      ["Ukhrul", "", 94.362, 25.117, 2],
      ["Senapati", "", 94.022, 25.267, 2],
      ["Tamenglong", "", 93.5, 24.989, 2],
      ["Jiribam", "", 93.117, 24.805, 2],
      ["Moreh", "", 94.304, 24.246, 3],
    ],
    alwaysList: ["INC"],
  },
];

/** The states named on the command line, or all of them. */
export const pick = () => {
  const want = process.argv.slice(2);
  return want.length ? STATES.filter((s) => want.includes(s.code)) : STATES;
};
