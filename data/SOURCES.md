# Data sources

| File | Source | Retrieved | Licence / terms |
| --- | --- | --- | --- |
| `raw/tcpd/Uttar_Pradesh_AE.csv.gz` | TCPD Lok Dhaba archive, <https://raw.githubusercontent.com/tcpd/tcpd-ld-data-archive/main/downloads/Uttar_Pradesh/Uttar_Pradesh_AE.csv.gz> (data as of June 2023) | 2026-12-21 | No explicit licence published. TCPD asks for the citation below and for attribution to the Trivedi Centre for Political Data. |
| `raw/boundaries/India_AC.*` | DataMeet maps, <https://github.com/datameet/maps/tree/master/assembly-constituencies> | 2026-12-21 | MIT |
| `processed/up_ac.geojson` | Derived: UP's 403 seats filtered from `India_AC.shp`, simplified to 8% with mapshaper | 2026-12-21 | MIT (as above) |

## Citation for TCPD data

Ananay Agarwal, Neelesh Agrawal, Saloni Bhogale, Sudheendra Hangal, Francesca Refsum Jensenius, Mohit Kumar,
Chinmay Narayan, Basim U Nissa, Priyamvada Trivedi, and Gilles Verniers. 2021. "TCPD Indian Elections Data v2.0",
Trivedi Centre for Political Data, Ashoka University.

## Rebuilding

```sh
# 1. Boundaries (only if the shapefile changes)
npx mapshaper data/raw/boundaries/India_AC.shp \
  -filter "ST_NAME.toUpperCase().indexOf('UTTAR PRADESH')===0" \
  -simplify 8% keep-shapes -filter-fields AC_NO,AC_NAME,DIST_NAME,PC_NAME \
  -o data/processed/up_ac.geojson format=geojson precision=0.0001

# 2. App data (src/data/up/*.json)
npm run build:data
```

## Checks

`scripts/build-data.mjs` fails if there are not exactly 403 seats or if any seat lacks one of the 2012, 2017
and 2022 general elections. Statewide totals it prints were checked against published results:
2012 SP 224, 2017 BJP 312, 2022 BJP 255 / SP 111 with BJP at 41.3% of the vote.

Seat numbers match between TCPD and DataMeet for all 403 seats; 11 names differ only in spelling
(for example Chhaprauli / CHAPRAULI). The app uses the DataMeet spelling and shows the TCPD one on each seat page.

District names come from TCPD's 2022 rows, mapped to today's official names (Allahabad is shown as
Prayagraj, Prabuddha Nagar as Shamli, and so on; see `DISTRICT_RENAMES` in the build script).
The build fails unless that gives UP's 75 districts. Lok Sabha seat names come from DataMeet.

## Rivers (map decoration)

- **Source:** Natural Earth, 1:10m "rivers and lake centerlines" (public domain).
  `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_rivers_lake_centerlines.geojson`
- Save it as `data/raw/rivers/ne_10m_rivers.geojson` (7 MB, not committed) before running `npm run build:data`.
- The build keeps the Ganga, Yamuna, Ghaghara, Betwa, Chambal, Gandak and Son, clipped to UP's boundary.
- City label positions are coordinates typed into `scripts/build-data.mjs`.

## Photographs

- **Source:** Wikimedia Commons, using the lead image of each Wikipedia article listed in `scripts/fetch-images.mjs`.
- **Licences:** only CC BY, CC BY-SA, CC0, public domain, GNU FDL or GODL-India files are kept; anything else is skipped.
- `npm run fetch:images` downloads them to `public/images/` and writes the artist, licence and file page of each to
  `src/data/images.json`. The site credits every photo on the Sources page and under the backdrop.
- Party background text in `src/lib/partyProfiles.ts` is written from the parties' Wikipedia articles; all numbers on
  party pages come from the TCPD results.

## Fonts for share images

`assets/fonts/` holds static WOFF cuts of Bricolage Grotesque (weights 500 and 800) from
Fontsource's CDN (cdn.jsdelivr.net/fontsource), used only to draw the generated share images.
Bricolage Grotesque is released under the SIL Open Font License 1.1.
