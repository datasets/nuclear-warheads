# Provenance

Retrieved 2026-12-04 by `scripts/fetch.mjs`. No key or login is needed. Every request sends `User-Agent: datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`; no personal details. Terms were looked for before download (see Licence).

## What was fetched

FAS's [Status of World Nuclear Forces](https://fas.org/initiative/status-world-nuclear-forces/) page embeds two Tableau Public dashboards (`<tableau-viz src=...>` in the archived page). Tableau serves a dashboard's underlying data as CSV when the view URL is requested with `?:showVizHome=no&:format=csv`. This is FAS's own data, the primary source; no republisher is used.

| File here | Source URL | Notes |
|---|---|---|
| `fas-tableau-inventories-1945-latest.csv` | https://public.tableau.com/views/EstimatedGlobalNuclearWarheadInventories1945-2021/Dashboard1?:showVizHome=no&:format=csv | The year-by-year series, long format: `Measure Names, Year, Measure Values`; 11 series (10 countries and "Total  Inventories") x 82 years, 1945-2026; 902 data rows. Series names carry double spaces ("North  Korea", "Total  Inventories"); values have thousands separators in quotes ("4,400"); a blank means no value (before a country's first weapons). The dashboard name says 2021 but the data run to 2026 |
| `fas-tableau-forces-latest.csv` | https://public.tableau.com/views/EstimatedGlobalNuclearWarheadInventories2021/Dashboard1?:showVizHome=no&:format=csv | The current-year breakdown by country (nine countries): deployed strategic, deployed nonstrategic, reserve/nondeployed, military stockpile, retired, total inventory. One row per country and measure; the measure columns repeat on every row. It has no year column: the build takes the year from the series and checks the two agree |
| `fas-status-world-nuclear-forces.html` | https://fas.org/initiative/status-world-nuclear-forces/ | The FAS page (2026 table, definitions, footnotes), for provenance. Checked for embedded API keys or tokens: none found, nothing redacted |

`sources.json` records each URL, size, sha256 and retrieval date. The endpoint is undocumented, so `fetch.mjs` treats both CSVs as required and makes first checks: it stops, writing nothing, on an HTTP error, a non-CSV response, a changed header or a near-empty file. Subtler truncation (a partial file that still has the right header) is caught by the build's completeness checks, and in the refresh job a failed build means nothing is pushed. Only the FAS page may fail (the archived copy is then kept).

## Which measure is which

The per-country series in the 1945-2026 dashboard is the **military stockpile**, not the total inventory: its 2026 values (US 3,700, Russia 4,400, France 290) equal the "Military Stockpile" column of the forces dashboard and of the FAS 2026 table, not "Total Inventory" (US 5,042, Russia 5,420, France 370). The "Total  Inventories" series is the world total inventory (stockpiles plus retired warheads): 12,187 in 2026, equal to the forces dashboard's total inventory summed over countries.

## Check against the previous build (Our World in Data)

The first version of this dataset (2026-12-04, commit fa7504a) was built from Our World in Data's republication of the FAS series (grapher `nuclear-warhead-stockpiles`, dataset version 2026-05-13). On 2026-12-04 every one of the 902 values (10 countries and the world total, 1945-2026) was compared with the FAS Tableau CSV: **no differences**. The 285 FAS blanks are all years before a country's first value, where OWID and this dataset have 0; South Africa's 0 from 1990 is an explicit 0 in FAS's data. The rebuilt `stockpiles-by-country.csv` and `world-total.csv` are byte-identical to the OWID-based ones. OWID is no longer used.

## What the build does

`scripts/build.mjs` reshapes the series into `data/stockpiles-by-country.csv` (one row per country and year; blanks before a country's first weapons become 0) and `data/world-total.csv` (`total_inventory`, plus `stockpiles_sum`, the ten countries added up). It writes the forces dashboard to `data/forces-latest.csv` (one row per country; `retired` blank where FAS gives none). It then draws `charts/world-total.svg` and `charts/stockpiles-latest.svg` (`scripts/charts.mjs`).

Checks (the build stops if any fails): the series' exact header and the forces columns it needs; only the expected series and countries; whole non-negative numbers; no duplicates; every series has every year from 1945 to the latest year; no blank after a country's first value, none in the world total; the latest year is not before 2026 (`MIN_LAST_YEAR`); the world peak falls in the 1980s; in the forces data, deployed strategic + nonstrategic + reserve = military stockpile and stockpile + retired = total inventory for each country, each country's stockpile equals its series value for the latest year, and the countries' total inventories add up to the world total. On 2026-12-04 all checks passed.

## Notes on FAS's own figures

- The forces dashboard gives India 12 deployed strategic warheads (12 + 178 reserve = 190). The HTML table on the FAS page showed 0 deployed for India, so its row did not add up; the dashboard's figures are consistent. Deployed strategic warheads add to 3,912, matching FAS's text ("some 3,912 are deployed with operational forces"); the US's 100 deployed nonstrategic warheads come on top.
- FAS's page is not fully consistent with itself: its opening text and table give 12,187 warheads at the start of 2026, matching the data; a later "historical context" paragraph says "an estimated 12,321 at the beginning of 2026". This dataset uses the data (12,187).

## Upkeep

Living, annual. `.github/workflows/update.yml` re-fetches both CSVs on the 9th of each month and rebuilds. If `data/` is unchanged it stops. If it changed, it pushes the rebuilt data, charts and archive to a branch `refresh/<date>` and opens an issue, because the README, `datapackage.json` description and views quote dated 2026 figures and need a reviewer (and a fact check of any changed headline) before the new data goes live. If FAS updates one dashboard but not the other, the build fails until both agree.

## Licence

FAS states no licence for these estimates. Its site has no terms-of-use page that we could find (https://fas.org/terms-of-use/ returned HTTP 404 on 2026-12-04; that response is not archived); the status page carries only "Federation of American Scientists © 2026" in its footer and describes the estimates as a "public service". The figures are factual estimates (counts of warheads), which are not protected by copyright in the US, where FAS is based. We therefore dedicate this compilation to the public domain under the ODC Public Domain Dedication and License 1.0 (PDDL) and credit FAS (Kristensen, Korda, Johns, Knight-Boyle and Norris). The earlier CC BY 4.0 label came from Our World in Data's metadata, not from FAS, and no longer applies now that OWID is not used.

FAS archived page: sha256 `50e6f6b1b234f0347149228dccd0e4f4426bbfd07c0507110fe0daf966096d96`.
