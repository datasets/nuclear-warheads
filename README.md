The world had about 12,000 nuclear warheads in 2026, down from about 70,000 at the peak in 1986. This dataset gives the number held by each country every year since 1945, as estimated by the Federation of American Scientists (FAS).

## What stands out

- **The world's arsenal peaked at about 70,000 warheads in 1986.** By 2026 it was down to about 12,000, a fall of more than four-fifths.
- **Russia and the United States still hold most of them.** Of the roughly 9,700 warheads kept for use in 2026, Russia has 4,400 and the US 3,700: more than four in five.
- **The warheads kept for use are rising again.** Military stockpiles bottomed out at about 9,300 in 2017, the lowest since 1958, and were back up to about 9,700 by 2026.
- **China is adding the most.** Its stockpile went from 260 in 2016 to 620 in 2026. India, Pakistan and North Korea are growing too.
- **The world total is still falling, but slowly**: about 12,200 in 2026, much the same as in 2024. Warheads in military stockpiles, ready for use, are rising again: about 9,750 in 2026, up from 9,300 in 2020. The total falls only because the US and Russia are still taking apart old ones.

## Stories from this data

- [Is the world building more nuclear weapons again?](https://datahub.io/blog/nuclear-warheads-rising): After 30 years of cuts, the world's military stockpiles of nuclear warheads are about 5% above their 2017 low, and China accounts for about three quarters of the net increase.

## Data

Estimates from the Federation of American Scientists (FAS), one row per country per year since 1945.

- `data/stockpiles-by-country.csv`: one row per country and year, 1945-2026 (820 rows). Columns: `year`, `country`, `iso3`, `warheads` (estimated military stockpile). Ten countries: the United States, Russia (the Soviet Union up to 1991), the United Kingdom, France, China, India, Pakistan, Israel, North Korea and South Africa. Years before a country's first weapons are 0.
- `data/world-total.csv`: one row per year, 1945-2026 (82 rows). Columns: `year`, `total_inventory` (FAS's world total, including retired warheads awaiting dismantlement) and `stockpiles_sum` (the ten country stockpiles added up, computed for this dataset).
- `data/forces-latest.csv`: the latest year (2026) by country, nine rows. Columns: `deployed_strategic`, `deployed_nonstrategic`, `reserve_nondeployed`, `military_stockpile`, `retired` (blank where FAS gives no estimate) and `total_inventory`.

FAS's definitions:

- **Military stockpile**: warheads "in the custody of the military and earmarked for use by military forces", whether deployed on missiles and at bomber bases or held in reserve.
- **Total inventory**: the military stockpile plus "retired, but still intact, warheads awaiting dismantlement".

The 2026 figures:

| Country | Deployed strategic | Deployed nonstrategic | Reserve | Military stockpile | Retired | Total inventory |
|---|---:|---:|---:|---:|---:|---:|
| Russia | 1,796 | 0 | 2,604 | 4,400 | 1,020 | 5,420 |
| United States | 1,670 | 100 | 1,930 | 3,700 | 1,342 | 5,042 |
| China | 34 | 0 | 586 | 620 | | 620 |
| France | 280 | 0 | 10 | 290 | 80 | 370 |
| United Kingdom | 120 | 0 | 105 | 225 | | 225 |
| India | 12 | 0 | 178 | 190 | | 190 |
| Pakistan | 0 | 0 | 170 | 170 | | 170 |
| Israel | 0 | 0 | 90 | 90 | | 90 |
| North Korea | 0 | 0 | 60 | 60 | | 60 |
| **World** | 3,912 | 100 | 5,733 | 9,745 | 2,442 | 12,187 |

FAS's data give India 12 deployed strategic warheads; the table on FAS's web page shows 0 (see `archive/PROVENANCE.md`). The world peak was 70,374 in 1986; the 2017 stockpile low was 9,272; the world total went from 12,121 in 2024 to 12,241 in 2025.

## Caveats

- **These are estimates.** FAS: "The exact number of nuclear weapons in each country's possession is a closely held national secret, so the estimates presented here come with significant uncertainty." FAS bases its US estimate on figures the US government has declassified; the estimates for several other countries are highly uncertain, and Israel is the most opaque.
- **Stockpile is not total inventory.** The country series exclude retired warheads; only the world total and `forces-latest.csv` include them.
- **Don't subtract to get retired warheads.** The world total and the country series are separate FAS estimates. In 7 years (1967-69, 1976-78 and 1980) the world total is below the sum of the country stockpiles, by up to 1,295 (1976), so `total_inventory` minus `stockpiles_sum` is not a reliable count of retired warheads.
- **Russia includes the Soviet Union** up to 1991.
- **FAS revises its history.** Each update can change earlier years as new information comes out, so figures here may differ from older FAS publications.
- **A warhead count is not a measure of destructive power.** Warheads range from low-yield bombs to multi-megaton weapons.

## Source and licence

Federation of American Scientists, Nuclear Information Project: Hans M. Kristensen, Matt Korda, Eliana Johns, Mackenzie Knight-Boyle and Robert S. Norris, [Status of World Nuclear Forces 2026](https://fas.org/initiative/status-world-nuclear-forces/) and its Estimated Global Nuclear Warhead Inventories, 1945-2026. The data come from the two Tableau Public dashboards embedded on that page, retrieved 2026-12-04; see `archive/PROVENANCE.md`.

Please cite: Hans M. Kristensen, Matt Korda, Eliana Johns, Mackenzie Knight-Boyle and Robert S. Norris, Federation of American Scientists, Status of World Nuclear Forces 2026. This is DataHub's tidy compilation of the FAS estimates; it is not an official FAS product.

Licence: this compilation is dedicated to the public domain under the [Open Data Commons Public Domain Dedication and License (PDDL) 1.0](https://opendatacommons.org/licenses/pddl/1-0/). FAS states no licence for these estimates (its site has no terms-of-use page; the footer says only "© 2026"). The figures are factual counts, which are not protected by copyright in the US, where FAS is based. Please credit FAS as above.

## Upkeep

This dataset is updated annually, when FAS publishes new estimates. A GitHub Actions job fetches the FAS data on the 9th of each month. If it changed and passes the checks, the rebuilt data goes live and the job opens an issue, so that the dated figures above are brought up to date. The job fails, and publishes nothing, if the download is broken, truncated or changes shape. The view titles and descriptions in `datapackage.json` are hand-written (the 2026 year in the bar view's title, and the figures in both descriptions), so update them on each refresh.
