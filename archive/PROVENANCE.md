# Provenance

Retrieved 2026-12-04 by `scripts/fetch.mjs`. No key or login is needed. Every request sends `User-Agent: datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`; no personal details. Terms were read before the data file was downloaded (see Licence).

## What was fetched

| File here | Source URL | Notes |
|---|---|---|
| `owid-nuclear-warhead-stockpiles.csv` | https://ourworldindata.org/grapher/nuclear-warhead-stockpiles.csv?v=1&csvType=full&useColumnShortNames=true | The data: columns `entity, code, year, number_of_warheads`; 11 entities (10 countries and World) x 82 years, 1945-2026; 902 data rows, 903 lines including the header |
| `owid-nuclear-warhead-stockpiles.metadata.json` | https://ourworldindata.org/grapher/nuclear-warhead-stockpiles.metadata.json?v=1&csvType=full&useColumnShortNames=true | Chart metadata: definitions, citation, last updated 2026-05-13, next update 2027-05-13. The daily-changing `dateDownloaded` field is removed so an unchanged source makes no commit |
| `owid-indicator-1229473.metadata.json` | https://api.ourworldindata.org/v1/indicators/1229473.metadata.json | Indicator metadata: origin (FAS), date published 2026-03-30, licence, `nonRedistributable: false` |
| `fas-status-world-nuclear-forces.html` | https://fas.org/initiative/status-world-nuclear-forces/ | FAS's Status of World Nuclear Forces page (2026 table, definitions, footnotes). Checked for embedded API keys or tokens: none found, nothing redacted |
| `fas-2026-table.csv` | transcribed from the FAS page above | The "Status of World Nuclear Forces, 2026" table, by hand: deployed strategic, deployed nonstrategic, reserve/nondeployed, military stockpile, total inventory per country. Used only as a cross-check |

`sources.json` records each URL, size, sha256 and retrieval date.

FAS publishes its year-by-year history as a chart image, not a data file; Our World in Data's grapher CSV is the machine-readable copy of that series. OWID describes its processing as "minor". FAS's page shows the current year's table; its 2026 military stockpiles match OWID's 2026 country values exactly (Russia 4,400, United States 3,700, China 620, France 290, United Kingdom 225, India 190, Pakistan 170, Israel 90, North Korea 60; sum 9,745), and FAS's total inventory (sum 12,187) matches OWID's 2026 World value.

The FAS page is not fully consistent with itself. Its opening text and its table give 12,187 warheads at the start of 2026, matching OWID; a later "historical context" paragraph says "down from a peak of approximately 70,300 in 1986 to an estimated 12,321 at the beginning of 2026". This dataset uses 12,187. Two further oddities in the FAS 2026 table, kept as published: India's reserve (178) does not add up to its stockpile (190), and the deployed strategic column adds to 3,900 while FAS's total row says about 3,912.

## What the build does

`scripts/build.mjs` reshapes the OWID CSV, keeping values unchanged: country rows go to `data/stockpiles-by-country.csv` (OWID's `code` becomes `iso3`), World rows to `data/world-total.csv` as `total_inventory`, with `stockpiles_sum` added (the ten countries summed). It then draws `charts/world-total.svg` and `charts/stockpiles-latest.svg` (`scripts/charts.mjs`).

Checks (the build stops if any fails): exact header; only the expected ten countries and World, with their expected codes; whole, non-negative numbers; no duplicates; every entity has every year from 1945 to the latest year; the world peak falls in the 1980s. If the latest year is 2026, it compares the 2026 values with `fas-2026-table.csv` and warns (without stopping, because FAS revises past years) on any mismatch. On 2026-12-04 all ten values matched.

## Upkeep

Living, annual. FAS updates its estimates about once a year (the 2026 table was published 30 March 2026) and Our World in Data picks them up (its metadata gives the next update as 2027-05-13). The OWID grapher CSV has a stable URL and answered from GitHub Actions on 2026-12-04, so `.github/workflows/update.yml` re-fetches it on the 9th of each month and rebuilds. If `data/` is unchanged it stops. If it changed, it does not commit to `main`: it pushes the rebuilt data, charts and archive to a branch `refresh/<date>` and opens an issue, because the README, `datapackage.json` title and dated figures describe the 2026 update and need a reviewer (and a fresh fact check of any changed headline) before the new data goes live. The build also stops if the latest year falls below the last published year (`MIN_LAST_YEAR`) or if the 1945 to latest-year grid is incomplete, so a truncated download can never replace the series. Only the data file is required; if a metadata file or the FAS page fails, the archived copy is kept. When the latest year moves past 2026, the FAS 2026 cross-check stops applying: transcribe the new FAS table into `fas-2026-table.csv` (and rename the year in `build.mjs`) to restore it.

## Licence

FAS's site has no terms-of-use page that we could find (https://fas.org/terms-of-use/ returned HTTP 404 on 2026-12-04; that response is not archived); the status page carries only "Federation of American Scientists © 2026" in its footer and describes the estimates as a "public service". Our World in Data's indicator metadata (archived as `owid-indicator-1229473.metadata.json`) records the FAS origin as:

> "license": { "name": "CC BY 4.0" }

with `"nonRedistributable": false`. OWID's FAQ: "Most of the data on Our World in Data comes from third-party providers ... and is subject to the license terms of those providers." The CC BY 4.0 label therefore rests on OWID's recorded attribution, not on an explicit grant on FAS's own page. We label the data CC BY 4.0 and credit FAS (and OWID for processing). The figures are also factual estimates (counts), which are not protected by copyright in the US, where FAS is based.

FAS archived page: sha256 `50e6f6b1b234f0347149228dccd0e4f4426bbfd07c0507110fe0daf966096d96`.
