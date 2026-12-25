// Downloads openly licensed photos of landmarks and political leaders in the tracked states from Wikimedia Commons,
// using each Wikipedia article's lead image, and records the credit and licence for each one.
//
//   node scripts/fetch-images.mjs
//
// Output: public/images/{places,people}/<id>.jpg and src/data/images.json.
// Only files under a free licence are kept: CC BY, CC BY-SA, CC0, public domain, or the
// Government Open Data License - India (GODL) or GNU FDL; all allow reuse with attribution.
import fs from "node:fs";
import sharp from "sharp";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const UA = "image-fetch-script/1.0 (Node.js fetch)";

export const PLACES = [
  { id: "taj", article: "Taj Mahal", name: "Taj Mahal", hi: "ताज महल", city: "Agra" },
  { id: "ghats", article: "Ghats in Varanasi", name: "Ghats of Varanasi", hi: "काशी के घाट", city: "Varanasi" },
  { id: "imambara", article: "Bara Imambara", file: "File:Bara Imambara Lucknow.jpg", name: "Bara Imambara", hi: "बड़ा इमामबाड़ा", city: "Lucknow" },
  { id: "rammandir", article: "Ram Mandir", name: "Ram Mandir", hi: "राम मंदिर", city: "Ayodhya" },
  { id: "sangam", article: "Triveni Sangam", name: "Triveni Sangam", hi: "त्रिवेणी संगम", city: "Prayagraj" },
  { id: "sikri", article: "Fatehpur Sikri", name: "Fatehpur Sikri", hi: "फ़तेहपुर सीकरी", city: "Agra" },
  { id: "jhansi", article: "Jhansi Fort", name: "Jhansi Fort", hi: "झांसी का किला", city: "Jhansi" },
  { id: "sarnath", article: "Dhamek Stupa", name: "Dhamek Stupa, Sarnath", hi: "सारनाथ", city: "Varanasi" },
  { id: "rumi", article: "Rumi Darwaza", name: "Rumi Darwaza", hi: "रूमी दरवाज़ा", city: "Lucknow" },
  { id: "dudhwa", article: "Dudhwa National Park", name: "Dudhwa National Park", hi: "दुधवा", city: "Lakhimpur Kheri" },

  // Punjab
  { id: "goldentemple", article: "Golden Temple", name: "Golden Temple", hi: "स्वर्ण मंदिर", city: "Amritsar" },
  { id: "jallianwala", article: "Jallianwala Bagh", name: "Jallianwala Bagh", hi: "जलियांवाला बाग", city: "Amritsar" },
  { id: "qilamubarak", article: "Qila Mubarak, Bathinda", name: "Qila Mubarak", hi: "क़िला मुबारक", city: "Bathinda" },
  { id: "virasat", article: "Virasat-e-Khalsa", name: "Virasat-e-Khalsa", hi: "विरासत-ए-ख़ालसा", city: "Anandpur Sahib" },

  // Uttarakhand
  { id: "kedarnath", article: "Kedarnath Temple", name: "Kedarnath Temple", hi: "केदारनाथ", city: "Rudraprayag" },
  { id: "harkipauri", article: "Har Ki Pauri", name: "Har Ki Pauri", hi: "हर की पौड़ी", city: "Haridwar" },
  { id: "nainital", article: "Nainital Lake", name: "Naini Lake", hi: "नैनी झील", city: "Nainital" },
  { id: "nandadevi", article: "Nanda Devi", name: "Nanda Devi", hi: "नंदा देवी", city: "Chamoli" },
  { id: "valley", article: "Valley of Flowers National Park", name: "Valley of Flowers", hi: "फूलों की घाटी", city: "Chamoli" },

  // Goa
  { id: "bomjesus", article: "Basilica of Bom Jesus", name: "Basilica of Bom Jesus", hi: "बॉम जीसस बेसिलिका", city: "Old Goa" },
  { id: "dudhsagar", article: "Dudhsagar Falls", name: "Dudhsagar Falls", hi: "दूधसागर", city: "Sanguem" },
  { id: "aguada", article: "Fort Aguada", name: "Fort Aguada", hi: "अगुआडा क़िला", city: "Sinquerim" },
  { id: "palolem", article: "Palolem Beach", name: "Palolem Beach", hi: "पालोलेम", city: "Canacona" },

  // Manipur
  { id: "loktak", article: "Loktak Lake", name: "Loktak Lake", hi: "लोकटक झील", city: "Bishnupur" },
  { id: "imakeithel", article: "Ima Keithel", name: "Ima Keithel, the mothers' market", hi: "इमा कैथेल", city: "Imphal" },
  { id: "dzukou", article: "Dzüko Valley", name: "Dzüko Valley", hi: "ज़ुको घाटी", city: "Senapati" },
];

export const PEOPLE = [
  { id: "yogi", article: "Yogi Adityanath", party: "BJP", role: "Chief Minister since 2017" },
  { id: "modi", article: "Narendra Modi", party: "BJP", role: "Prime Minister, MP from Varanasi" },
  { id: "keshav", article: "Keshav Prasad Maurya", party: "BJP", role: "Deputy Chief Minister" },
  { id: "brajesh", article: "Brajesh Pathak", party: "BJP", role: "Deputy Chief Minister" },
  { id: "akhilesh", article: "Akhilesh Yadav", party: "SP", role: "SP president, Chief Minister 2012 to 2017" },
  { id: "mulayam", article: "Mulayam Singh Yadav", party: "SP", role: "SP founder, three-time Chief Minister (died 2022)" },
  { id: "dimple", article: "Dimple Yadav", party: "SP", role: "MP from Mainpuri" },
  { id: "mayawati", article: "Mayawati", party: "BSP", role: "BSP president, four-time Chief Minister" },
  { id: "akash", article: "Akash Anand", party: "BSP", role: "BSP national coordinator" },
  { id: "rahul", article: "Rahul Gandhi", party: "INC", role: "Leader of the Opposition, MP from Rae Bareli" },
  { id: "priyanka", article: "Priyanka Gandhi", party: "INC", role: "Congress general secretary" },
  { id: "ajayrai", article: "Ajay Rai", party: "INC", role: "UP Congress president" },
  { id: "jayant", article: "Jayant Chaudhary", party: "RLD", role: "RLD president, Union minister" },
  { id: "anupriya", article: "Anupriya Patel", party: "ADAL", role: "Apna Dal (Soneylal) president, Union minister" },
  { id: "rajbhar", article: "Om Prakash Rajbhar", party: "SBSP", role: "SBSP president, UP minister" },
  { id: "nishad", article: "Sanjay Nishad", party: "NINSHAD", role: "NISHAD Party president, UP minister" },
  { id: "chandrashekhar", article: "Chandrashekhar Azad (politician)", name: "Chandrashekhar Azad", party: "ASPKR", role: "Azad Samaj Party founder, MP from Nagina" },

  // Punjab
  { id: "mann", article: "Bhagwant Mann", party: "AAAP", role: "Chief Minister since 2022" },
  { id: "kejriwal", article: "Arvind Kejriwal", party: "AAAP", role: "AAP founder and national convenor" },
  { id: "pargat", article: "Pargat Singh", party: "INC", role: "Punjab Congress president" },
  { id: "channi", article: "Charanjit Singh Channi", party: "INC", role: "Chief Minister 2021 to 2022, MP from Jalandhar" },
  { id: "sukhbir", article: "Sukhbir Singh Badal", party: "SAD", role: "Shiromani Akali Dal president" },
  { id: "harsimrat", article: "Harsimrat Kaur Badal", party: "SAD", role: "MP from Bathinda" },
  { id: "ksdhillon", article: "Kewal Singh Dhillon", party: "BJP", role: "Punjab BJP president" },

  // Uttarakhand
  { id: "dhami", article: "Pushkar Singh Dhami", party: "BJP", role: "Chief Minister since 2021" },
  { id: "godiyal", article: "Ganesh Godiyal", party: "INC", role: "Uttarakhand Congress president" },
  { id: "harishrawat", article: "Harish Rawat", party: "INC", role: "Chief Minister 2014 to 2017" },
  { id: "ritukhanduri", article: "Ritu Khanduri Bhushan", party: "BJP", role: "Speaker of the assembly" },

  // Goa
  { id: "sawant", article: "Pramod Sawant", party: "BJP", role: "Chief Minister since 2019" },
  { id: "sudin", article: "Sudin Dhavalikar", party: "MAG", role: "MGP leader, Goa minister" },
  { id: "yuri", article: "Yuri Alemao", party: "INC", role: "Leader of the Opposition in Goa" },
  { id: "sardesai", article: "Vijai Sardesai", party: "GFP", role: "Goa Forward Party president" },
  { id: "viresh", article: "Viresh Borkar", party: "RGP", role: "Revolutionary Goans MLA, St. Andre" },

  // Manipur
  { id: "khemchand", article: "Yumnam Khemchand Singh", party: "BJP", role: "Chief Minister since February 2026" },
  { id: "biren", article: "N. Biren Singh", party: "BJP", role: "Chief Minister 2017 to 2025" },
  { id: "ibobi", article: "Okram Ibobi Singh", party: "INC", role: "Chief Minister 2002 to 2017" },
  { id: "conrad", article: "Conrad Sangma", party: "NPP", role: "NPP president, Chief Minister of Meghalaya" },
];

const FREE = /^(cc[ -]by|cc[ -]by[ -]sa|cc0|public domain|pd|godl|gfdl)/i;

async function api(params) {
  const url = "https://en.wikipedia.org/w/api.php?" + new URLSearchParams({ format: "json", formatversion: "2", origin: "*", ...params });
  for (let i = 0; ; i++) {
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    if (r.ok) return r.json();
    if (r.status !== 429 || i === 5) throw new Error(`${r.status} ${url}`);
    await new Promise((res) => setTimeout(res, 3000 * (i + 1)));
  }
}

const strip = (html = "") =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

async function leadImage(article, width, override) {
  let file = override;
  if (!file) {
    const page = (await api({ action: "query", prop: "pageimages", piprop: "name", titles: article, redirects: "1" })).query.pages[0];
    if (!page?.pageimage) return null;
    file = "File:" + page.pageimage;
  }
  const info = (
    await api({ action: "query", prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: String(width), titles: file })
  ).query.pages[0].imageinfo?.[0];
  if (!info) return null;
  const m = info.extmetadata ?? {};
  return {
    file,
    thumb: info.thumburl ?? info.url,
    page: info.descriptionurl,
    license: strip(m.LicenseShortName?.value),
    artist: (strip(m.Artist?.value) || "Unknown").replace(/^(.+)\1$/, "$1"),
  };
}

async function download(url, out, quality) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    if (r.ok) {
      fs.mkdirSync(path.dirname(out), { recursive: true });
      // Commons serves some portraits as PNG; store everything as real JPEG so the .jpg name holds
      // and the share-image renderer, which sniffs the bytes, can read it.
      const buf = Buffer.from(await r.arrayBuffer());
      fs.writeFileSync(out, await sharp(buf).flatten({ background: "#12081b" }).jpeg({ quality, mozjpeg: true }).toBuffer());
      return;
    }
    await new Promise((res) => setTimeout(res, 1500 * (i + 1)));
  }
  throw new Error("download failed " + url);
}

const result = { places: [], people: [] };
for (const [kind, list, width, quality] of [
  // Backdrops sit under a dark wash, so they can be compressed harder than the portraits.
  ["places", PLACES, 1600, 60],
  ["people", PEOPLE, 400, 85],
]) {
  for (const item of list) {
    const img = await leadImage(item.article, width, item.file);
    if (!img || !FREE.test(img.license)) {
      console.warn(`skip ${item.id}: ${img ? img.license : "no image"}`);
      continue;
    }
    const rel = `/images/${kind}/${item.id}.jpg`;
    if (!fs.existsSync(path.join(ROOT, "public", rel))) await download(img.thumb, path.join(ROOT, "public", rel), quality);
    const rest = { ...item };
    delete rest.article;
    delete rest.file;
    result[kind].push({ ...rest, name: rest.name ?? item.article, src: rel, credit: { artist: img.artist, license: img.license, page: img.page } });
    console.log(`${kind}/${item.id}: ${img.license}, ${img.artist.slice(0, 50)}`);
    await new Promise((res) => setTimeout(res, 1200));
  }
}
fs.writeFileSync(path.join(ROOT, "src", "data", "images.json"), JSON.stringify(result, null, 2) + "\n");
console.log(`Saved ${result.places.length} places and ${result.people.length} people.`);
