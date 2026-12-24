# Siyasat Bharat

सियासत भारत: a tracker for the build-up to the assembly elections due in early 2027 in Uttar Pradesh, Punjab,
Uttarakhand, Goa and Manipur. The opening page picks a state; each state then has the same six sections:

- **Map:** a 3D map of every constituency (React Three Fiber), coloured by the 2012, 2017 or 2022 winner and raised by
  winning margin or by closeness. A 2D view is one click away.
- **Story:** a scrolling account of the last three elections.
- **2027:** a swingometer, published opinion polls, and headlines grouped so the same story can be compared across
  outlets. Refreshed at most hourly, with no API keys and no cron job.
- **Voters:** census figures, turnout, and the Lok Sabha vote by assembly seat.
- **Parties** and **Learn:** party pages, MLAs, how the election works, and a quiz.

Every seat also has its own page with full candidate results since 2012.

## Running it

```sh
npm install
npm run dev          # http://localhost:3000
npm run build
```

## Data

Results for 2022 and by-elections since come from the Election Commission of India's statistical reports; earlier ones from
TCPD Lok Dhaba (Ashoka University), compiled from the same reports.
Boundaries come from DataMeet. `data/SOURCES.md` lists every file, where it came from, its licence, the checks run on
it, and how to rebuild.

`npm run build:data` regenerates `src/data/<state>/*.json` from the raw files in `data/`.

To hide opinion polls, for the periods around voting when they may not be shown, set `HIDE_POLLS=all` (or state codes, such as
`HIDE_POLLS=up,goa`) on Vercel and redeploy.

## Layout

| Path | What it holds |
| --- | --- |
| `scripts/states.mjs` | What differs between states when building the data |
| `scripts/build-data.mjs`, `build-extra.mjs` | Turn raw results, boundaries and census into the app's JSON |
| `src/data/<state>/` | Generated: map shapes, per-seat results, Lok Sabha, census |
| `src/lib/states.ts` | The list of states, their size, chief minister and landmarks |
| `src/lib/content/<state>.tsx` | Each state's words: regions, parties, leaders, rules, swing blocs, news feeds |
| `src/stories/` | Each state's scrolling story |
| `src/app/page.tsx` | The state selector |
| `src/app/[state]/` | Every section, shared by all states |
| `src/lib/news/` | Fetching, tagging, story grouping and poll parsing |
| `src/components/map/` | 3D map (`SeatMap3D`) and the explorer around it, with a 2D fallback |

## Adding a state

1. Add it to `scripts/states.mjs`, put its raw files in `data/`, and run the build scripts.
2. Add it to `src/lib/states.ts`, then write `src/lib/content/<state>.tsx` and `src/stories/<state>.tsx`. TypeScript
   lists whatever is missing.
3. List its photos in `scripts/fetch-images.mjs` and run `npm run fetch:images`.

## Licence

The code is under the [MIT licence](LICENSE). That licence does not cover the material below, which belongs to others and
keeps its own terms:

- **Election, boundary and census data** in `data/` and the files generated from it in `src/data/`. `data/SOURCES.md` lists
  the source and terms of each. TCPD's data has no published licence; TCPD asks to be cited.
- **Photographs** in `public/images/`, from Wikimedia Commons. Each one's artist, licence and source page are in
  `src/data/images.json`.
- **The Bricolage Grotesque font** in `assets/fonts/`, under the SIL Open Font License 1.1.
