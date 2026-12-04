# Fact check: nuclear-warheads

Claims (README "What stands out", Data table, Caveats; the two `views` in datapackage.json; the charts in `charts/`). All from FAS's Tableau CSVs (retrieved 2026-12-04, archived in `archive/`):

- World total peak 70,374 in 1986 ("about 70,000"); 2026: 12,187 ("about 12,000"), a fall of 82.7% ("more than four-fifths").
- 2026 military stockpiles sum 9,745 ("roughly 9,700"); Russia 4,400 + US 3,700 = 8,100 = 83.1% ("more than four in five").
- Stockpile sum low 9,272 in 2017 ("about 9,300"), lowest since 1958 (1958: 8,268); 9,745 in 2026 ("about 9,700").
- China 260 (2016) to 620 (2026), the largest absolute rise; India 120 to 190, Pakistan 130 to 170, North Korea 5 to 60.
- World total 12,121 (2024) to 12,241 (2025, "about 12,200"): the only year-on-year rise after 1986.
- 2026 table: matches `data/forces-latest.csv`; column sums deployed strategic 3,912, nonstrategic 100, reserve 5,733, stockpile 9,745, retired 2,442, total 12,187.
- World total below the country sum in 7 years: 1967, 1968, 1969, 1976, 1977, 1978, 1980; largest gap 1,295 in 1976.
- Row counts: 820, 82 and 9; years 1945-2026.
- Source switch: the country and world CSVs are byte-identical to the previous OWID-based build (commit 1179499).

Recompute (run in the dataset root; Node 18+, no dependencies):

```sh
node --input-type=module -e '
import {readFileSync} from "node:fs"; import {parseCSV} from "./scripts/csv.mjs";
const C=parseCSV(readFileSync("data/stockpiles-by-country.csv","utf8")).records, W=parseCSV(readFileSync("data/world-total.csv","utf8")).records;
const g=(c,y)=>+C.find(r=>r.country===c&&+r.year===y).warheads, w=(y)=>W.find(r=>+r.year===y);
const peak=W.reduce((a,r)=>+r.total_inventory>+a.total_inventory?r:a);
const after=W.filter(r=>+r.year>1990), smin=after.reduce((a,r)=>+r.stockpiles_sum<+a.stockpiles_sum?r:a);
console.log(JSON.stringify({rows:[C.length,W.length], y2026:w(2026), peak, fall_pct:+(100*(1-w(2026).total_inventory/peak.total_inventory)).toFixed(1),
 us_ru_2026_share:+(100*(g("United States",2026)+g("Russia",2026))/w(2026).stockpiles_sum).toFixed(1),
 us_ru_cut_1986_2026:(g("United States",1986)-g("United States",2026))+(g("Russia",1986)-g("Russia",2026)), world_fall:peak.total_inventory-w(2026).total_inventory,
 stockpile_min_after_1990:smin, last_below:W.filter(r=>+r.year<+smin.year&&+r.stockpiles_sum<+smin.stockpiles_sum).map(r=>r.year).at(-1),
 growth:Object.fromEntries(["China","India","Pakistan","North Korea"].map(c=>[c,[g(c,2016),g(c,2026)]])),
 rises_after_1986:W.filter((r,i)=>+r.year>1986&&+r.total_inventory>+W[i-1].total_inventory).map(r=>[r.year,W[W.indexOf(r)-1].total_inventory,r.total_inventory]),
 bars_2026:C.filter(r=>+r.year===2026).map(r=>[r.country,+r.warheads]).sort((a,b)=>b[1]-a[1]),
 world_below_sum:W.filter(r=>+r.total_inventory<+r.stockpiles_sum).map(r=>[+r.year,r.total_inventory-r.stockpiles_sum])}))'
```
