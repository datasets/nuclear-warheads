# Fact check: nuclear-warheads

Claims (README intro, "What stands out", Data, Caveats; PACK.md; the two charts in `charts/`). All from FAS estimates via OWID (dataset version 2026-05-13):

- 2026: world total inventory 12,187; military stockpiles sum 9,745.
- World total peak: 70,374 in 1986; 2026 is 83% lower (1 - 12,187/70,374 = 82.7%).
- US + Russia 2026 stockpiles: 3,700 + 4,400 = 8,100, 83% of 9,745 (83.1%).
- "Almost all of that cut came from the United States and Russia": US stockpile 23,317 (1986) to 3,700; Russia 40,159 (1986) to 4,400: together -55,376 against a world-total fall of 58,187 (95%).
- Stockpile sum 9,272 in 2017 is the lowest since 1958 (1958: 8,268); 9,745 in 2026.
- China 260 (2016) to 620 (2026); India 120 to 190; Pakistan 130 to 170; North Korea 5 to 60.
- World total 12,121 (2024) to 12,241 (2025): the only year-on-year rise after 1986.
- 2026 bar chart: Russia 4,400, United States 3,700, China 620, France 290, United Kingdom 225, India 190, Pakistan 170, Israel 90, North Korea 60; South Africa 0 (peak 6 in 1989, 0 from 1990).
- World total below the country sum in 7 years: 1967, 1968, 1969, 1976, 1977, 1978, 1980; largest gap 1,295 in 1976.
- 2026 retired awaiting dismantlement (FAS footnotes, not in the CSVs): Russia 1,020, United States 1,342.
- Row counts: 820 and 82; years 1945-2026.

Also check: the 2026 values against the FAS table on `archive/fas-status-world-nuclear-forces.html` (transcribed in `archive/fas-2026-table.csv`); the definitions and quotes in the README against that page; the licence statement against `archive/owid-indicator-1229473.metadata.json`; the CSVs against `archive/owid-nuclear-warhead-stockpiles.csv` (unchanged values).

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
