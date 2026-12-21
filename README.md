# UP 2027 Election Tracker

A dashboard for the build-up to the 2027 Uttar Pradesh assembly election. Phase 1 covers history:
a map of all 403 constituencies coloured by the 2012, 2017 or 2022 winner, and a page for every
seat with full candidate results, vote share over time and by-elections.

Later phases add campaign news tagged by seat, 2027 candidates with their affidavits, and a
transparent seat-leaning estimate.

## Running it

```sh
npm install
npm run dev          # http://localhost:3000
npm run build        # prerenders the home page and all 403 seat pages
```

## Data

Results come from TCPD Lok Dhaba (Ashoka University), compiled from Election Commission of India
statistical reports. Boundaries come from DataMeet. `data/SOURCES.md` lists every file, where it came
from, its licence, the checks run on it, and how to rebuild.

`npm run build:data` regenerates `src/data/up/*.json` from the raw files in `data/`.

## Layout

| Path | What it holds |
| --- | --- |
| `scripts/build-data.mjs` | Turns raw results and boundaries into the app's JSON |
| `src/data/up/` | Generated: map paths, per-seat results, statewide totals |
| `src/app/page.tsx` | State overview with the interactive map |
| `src/app/seat/[slug]/` | Constituency pages |
| `src/app/sources/` | Sources and methodology shown on the site |
| `src/components/` | Map and charts (plain SVG, no map library) |
