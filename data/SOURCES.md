# Data sources

| File | Source | Retrieved | Licence / terms |
| --- | --- | --- | --- |
| `raw/tcpd/Uttar_Pradesh_AE.csv.gz` | TCPD Lok Dhaba archive, <https://raw.githubusercontent.com/tcpd/tcpd-ld-data-archive/main/downloads/Uttar_Pradesh/Uttar_Pradesh_AE.csv.gz> (data as of June 2023) | 2026-12-21 | No explicit licence published. TCPD asks for the citation below and for attribution to the Trivedi Centre for Political Data. |
| `raw/boundaries/India_AC.*` | DataMeet maps, <https://github.com/datameet/maps/tree/master/assembly-constituencies> | 2026-12-21 | MIT |
| `raw/tcpd/Uttar_Pradesh_GA.csv.gz` | TCPD Lok Dhaba archive, Lok Sabha results by assembly segment, same folder as above (`Uttar_Pradesh_GA.csv.gz`). 2014 and 2019 rows are used | 2026-12-21 | As TCPD above |
| `raw/tcpd/Uttar_Pradesh_GE.csv.gz` | TCPD Lok Dhaba archive, Lok Sabha results by parliamentary seat (kept for checks, not read by the build) | 2026-12-21 | As TCPD above |
| `raw/eci/UP_GE2024_AC_segments.csv` | Uttar Pradesh rows of the Election Commission of India's Lok Sabha 2024 statistical report 34, "Details of Assembly Segment of PC", <https://www.eci.gov.in/eci-backend/public/all_files/GE-2024-statistical-report/34-Details-Of-Assembly-Segment-Of-PC.xls> (12 MB, all India; not committed). Columns: PC, AC, electors, NOTA (EVM) and each candidate's EVM votes | 2026-12-21 | Government of India publication |
| `raw/eci/UP_GE2024_AC_electors.csv` | UP rows of ECI Lok Sabha 2024 statistical report 15, "Assembly Segment Wise Information of Electors" (electors by sex, general + NRI + service) | 2026-12-21 | Government of India publication |
| `raw/eci/UP_GE2024_PC_turnout.csv` | UP rows of ECI Lok Sabha 2024 statistical report 13, "PC Wise Voters Turn Out" (voters and turnout by sex for each Lok Sabha seat) | 2026-12-21 | Government of India publication |
| `src/data/up/surveys.json` | CSDS-Lokniti post-poll survey estimates of how caste groups voted in UP, 2019 and 2024 Lok Sabha, as published in The Hindu and tabulated in ISAS Insights 752 (NUS, July 2024). Entered by hand | 2026-12-21 | Figures cited with attribution; survey estimates, statewide only |
| `raw/census/india-districts-census-2011.csv` | Census of India 2011 district totals (Primary Census Abstract and religion table C-01), as compiled in <https://github.com/nishusharma1608/india-census-2011-analysis> | 2026-12-21 | Census data is a Government of India publication; the compilation carries no licence. Figures were spot-checked against the census (Rampur 50.6% Muslim, Sonbhadra 22.6% SC and 20.7% ST) |
| `processed/up_ac.geojson` | Derived: UP's 403 seats filtered from `India_AC.shp`, simplified to 8% with mapshaper | 2026-12-21 | MIT (as above) |

## Citation for TCPD data

Ananay Agarwal, Neelesh Agrawal, Saloni Bhogale, Sudheendra Hangal, Francesca Refsum Jensenius, Mohit Kumar,
Chinmay Narayan, Basim U Nissa, Priyamvada Trivedi, and Gilles Verniers. 2021. "TCPD Indian Elections Data v2.0",
Trivedi Centre for Political Data, Ashoka University.

## Lok Sabha and census notes

`scripts/build-extra.mjs` writes `ls.json`, `ls-state.json` and `demographics.json`. It fails unless all 403
assembly seats have a Lok Sabha result for 2014, 2019 and 2024. Adding up the segments gives the published Lok
Sabha results: 2014 BJP 71, SP 5, INC 2, AD 2; 2019 BJP 62, BSP 10, SP 5, AD(S) 2, INC 1; 2024 SP 37, BJP 33,
INC 6, RLD 2, AD(S) 1, ASP(KR) 1. The 2024 report gives EVM votes only, without postal ballots, so 2024 shares
can differ from final figures by a fraction of a point.

Census 2011 is published by district, not by assembly seat, so each seat shows its district's figures. Four of
today's districts were formed after 2011 and take their parent's figures: Amethi (Sultanpur), Hapur
(Ghaziabad), Sambhal (Moradabad) and Shamli (Muzaffarnagar). Other districts were only renamed (Allahabad is
Prayagraj, Faizabad is Ayodhya, and so on; see `CENSUS_NAME` in the script). The census counts SC and ST but no
other caste.

No source publishes how castes, women or age groups voted by district: votes are secret and the post-poll
surveys are statewide. The site uses the surveys only statewide, and official counts (turnout by sex per Lok
Sabha seat, electors by sex per assembly seat, candidates' sex and age) for anything by place. No 2022 assembly
survey table by caste could be checked against a primary source, so 2022 is left out.

The ECI files are old-format `.xls`; the UP extracts were made with Python's `xlrd`
(`ignore_workbook_corruption=True`, needed for ECI's file) by `scripts/extract-eci-2024.py`, keeping rows where State/UT Name is Uttar Pradesh.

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
