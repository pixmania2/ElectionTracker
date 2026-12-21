# UP 2027 Election Tracker

A dashboard for the build-up to the 2027 Uttar Pradesh assembly election:

- **Map:** a 3D map of all 403 constituencies (React Three Fiber), coloured by the 2012, 2017 or
  2022 winner and raised by winning margin or by closeness. A 2D view is one click away.
- **Seat pages:** full candidate results, vote share over time and by-elections for every seat.
- **Coverage:** election headlines from 80+ outlets in English and Hindi, grouped so the same
  story can be compared across outlets, party attention by outlet, and published opinion polls.
  Refreshed at most hourly, with no API keys and no cron job.

Still to come: 2027 candidates with their affidavits, and a transparent seat-leaning estimate.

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
| `src/app/news/` | Coverage page |
| `src/lib/news/` | Feed list, fetching, tagging, story grouping and poll parsing |
| `src/components/map/` | 3D map (`SeatMap3D`) and the explorer around it, with a 2D fallback |
| `src/components/motion.tsx` | Shared animation pieces (Motion) |
