How many nuclear warheads each country has held, every year since 1945, as estimated by the Federation of American Scientists (FAS) Nuclear Information Project (Hans M. Kristensen, Matt Korda and colleagues, building on the work of Robert S. Norris, Thomas Cochran and William Arkin). One table gives the military stockpile of each of the ten countries that have had nuclear weapons: the United States, Russia (the Soviet Union up to 1991), the United Kingdom, France, China, India, Pakistan, Israel, North Korea and South Africa. A second gives FAS's estimate of the world total inventory, which also counts retired warheads waiting to be taken apart. At the start of 2026 the world had an estimated 12,187 warheads, of which 9,745 were in military stockpiles.

![Nuclear warheads in the world, 1945-2026: estimated total inventory, peaking at 70,374 in 1986 and falling to 12,187 in 2026](charts/world-total.svg)

## What stands out

The world's nuclear arsenal peaked at an estimated 70,374 warheads in 1986 and has since fallen by 83%, to 12,187 in 2026. Over the same years the US and Russian military stockpiles together fell by 55,376, and the two still hold 83% of the warheads in military stockpiles (8,100 of 9,745). But the fall is slowing, and the warheads countries keep for use are rising again: military stockpiles added up to 9,272 in 2017, the lowest since 1958, and 9,745 in 2026. China's stockpile grew from 260 in 2016 to 620 in 2026, India's from 120 to 190, Pakistan's from 130 to 170 and North Korea's from 5 to 60. In 2025 the world total rose, from 12,121 to 12,241, the only year-on-year rise in these estimates since 1986.

![Military stockpiles by country, 2026: Russia 4,400, United States 3,700, China 620, France 290, United Kingdom 225, India 190, Pakistan 170, Israel 90, North Korea 60](charts/stockpiles-latest.svg)

## Data

- `data/stockpiles-by-country.csv`: one row per country and year, 1945-2026 (820 rows). Columns: `year`, `country`, `iso3`, `warheads` (estimated military stockpile). Every country has a row for every year; years before a country's first weapons are 0.
- `data/world-total.csv`: one row per year, 1945-2026 (82 rows). Columns: `year`, `total_inventory` (FAS's world total, including retired warheads awaiting dismantlement) and `stockpiles_sum` (the ten country stockpiles added up, computed for this dataset).

FAS's definitions:

- **Military stockpile**: warheads "in the custody of the military and earmarked for use by military forces", whether deployed on missiles and at bomber bases or held in reserve.
- **Total inventory**: the military stockpile plus "retired, but still intact, warheads awaiting dismantlement".

## Caveats

- **These are estimates.** FAS: "The exact number of nuclear weapons in each country's possession is a closely held national secret, so the estimates presented here come with significant uncertainty." FAS says its US estimate is based on "real" numbers the US government has declassified, while the estimates for several other countries are "highly uncertain"; Israel is the most opaque. The United Kingdom stopped publishing figures in 2021 and France in 2026.
- **Stockpile is not total inventory.** The country series exclude retired warheads; only the world total includes them. In 2026 FAS estimates 1,020 retired Russian warheads and 1,342 retired US warheads awaiting dismantlement, on top of their stockpiles of 4,400 and 3,700.
- **Don't subtract to get retired warheads.** The world total and the country series are separate FAS estimates. In 7 years (1967-69, 1976-78 and 1980) the world total is below the sum of the country stockpiles, by up to 1,295 (1976), so `total_inventory` minus `stockpiles_sum` is not a reliable count of retired warheads.
- **Russia includes the Soviet Union.** The Russia series is the Soviet Union's arsenal up to 1991.
- **FAS revises its history.** Each update can change earlier years as new information comes out, so figures here may differ from older FAS publications. The 2026 country values match the FAS "Status of World Nuclear Forces 2026" table.
- **A warhead count is not a measure of destructive power.** Warheads range from low-yield bombs to multi-megaton weapons.

## Source and licence

Federation of American Scientists, Nuclear Information Project: Hans M. Kristensen, Matt Korda, Robert S. Norris, Eliana Johns and Mackenzie Knight-Boyle, Estimated Global Nuclear Warhead Inventories and Status of World Nuclear Forces 2026, https://fas.org/initiative/status-world-nuclear-forces/. Year-by-year figures from Our World in Data's republication of the FAS series ("with minor processing by Our World in Data"), https://ourworldindata.org/grapher/nuclear-warhead-stockpiles, dataset version 2026-05-13, retrieved 2026-12-04.

Licence: Creative Commons Attribution 4.0 International (CC BY 4.0). Our World in Data records the FAS data's licence as CC BY 4.0 and does not mark it non-redistributable; the FAS page states no other terms. The figures are factual estimates.

Please cite: Hans M. Kristensen, Matt Korda, Robert S. Norris, Eliana Johns and Mackenzie Knight-Boyle, Federation of American Scientists, Estimated Global Nuclear Warhead Inventories (2026), via Our World in Data. This is DataHub's tidy compilation of the FAS estimates; it is not an official FAS product.

This dataset is updated annually. FAS updates its estimates about once a year (Our World in Data expects the next update around May 2027). A GitHub Actions job checks Our World in Data every month; when the figures change, it rebuilds the tables and charts on a review branch and opens an issue, so that this README's dated figures are updated before the new data reaches the main branch. The build checks that every country has every year, that values are whole numbers, that no year already published goes missing, and that 2026 matches the FAS 2026 table; see `archive/PROVENANCE.md`. The figures quoted in this README are from the 2026 update (Our World in Data version 2026-05-13).
