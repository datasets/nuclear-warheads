// Build data/*.csv from the archived FAS Tableau CSVs, then draw charts/*.svg.
//   node scripts/build.mjs        (no dependencies; Node 18+)
//
// The build stops if any check fails (see archive/PROVENANCE.md), so a broken,
// truncated or reshaped download can never replace the published series.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseCSV, toCSV } from "./csv.mjs";
import { drawCharts } from "./charts.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FIRST_YEAR = 1945;
// Last year already published: a refresh whose latest year is earlier is a truncated or broken download.
const MIN_LAST_YEAR = 2026;
const COUNTRIES = {
  "United States": "USA", Russia: "RUS", "United Kingdom": "GBR", France: "FRA", China: "CHN",
  India: "IND", Pakistan: "PAK", Israel: "ISR", "North Korea": "PRK", "South Africa": "ZAF",
};
// FAS's Tableau labels (some with double spaces) -> our names. "World" is FAS's "Total  Inventories".
const SERIES_NAMES = {
  "Total  Inventories": "World", US: "United States", Russia: "Russia", UK: "United Kingdom", France: "France",
  China: "China", India: "India", Pakistan: "Pakistan", Israel: "Israel", "North  Korea": "North Korea", "South Africa": "South Africa",
};

const fail = (msg) => { console.error(`build: ${msg}`); process.exit(1); };
const num = (s, ctx) => {
  if (s === "" || s === undefined) return null;
  const t = s.replace(/,/g, "");
  if (!/^\d+$/.test(t)) fail(`bad value "${s}" (${ctx})`);
  return +t;
};

// 1. Year-by-year series: long format, one row per series and year.
const S = parseCSV(readFileSync(join(ROOT, "archive/fas-tableau-inventories-1945-latest.csv"), "utf8"));
if (S.header.join(",") !== "Measure Names,Year,Measure Values") fail(`unexpected series header ${S.header}`);
const by = new Map(); // entity -> Map(year -> n or null)
for (const r of S.records) {
  const e = SERIES_NAMES[r["Measure Names"]];
  if (!e) fail(`unexpected series "${r["Measure Names"]}"`);
  if (!/^\d{4}$/.test(r.Year)) fail(`bad year ${r.Year}`);
  if (!by.has(e)) by.set(e, new Map());
  const m = by.get(e);
  if (m.has(+r.Year)) fail(`duplicate ${e} ${r.Year}`);
  m.set(+r.Year, num(r["Measure Values"], `${e} ${r.Year}`));
}
const entities = ["World", ...Object.keys(COUNTRIES)];
for (const e of entities) if (!by.has(e)) fail(`missing series ${e}`);
const lastYear = Math.max(...by.get("World").keys());
if (lastYear < MIN_LAST_YEAR) fail(`latest year ${lastYear} is before the last published year ${MIN_LAST_YEAR}`);
const years = Array.from({ length: lastYear - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);
for (const e of entities) {
  const m = by.get(e);
  if (m.size !== years.length || years.some((y) => !m.has(y))) fail(`${e}: years are not exactly ${FIRST_YEAR}-${lastYear}`);
}
if (S.records.length !== entities.length * years.length) fail("row count");
// FAS leaves a cell blank before a country's first warheads. A blank is allowed only
// before the first value; it becomes 0 (no warheads). A blank in the world total, or
// any gap after a country's first value, stops the build.
for (const e of entities) {
  const m = by.get(e);
  const first = years.find((y) => m.get(y) !== null);
  if (first === undefined) fail(`${e}: no values`);
  if (e === "World" && first !== FIRST_YEAR) fail("world total starts late");
  for (const y of years) {
    if (m.get(y) === null) {
      if (y > first) fail(`${e} ${y}: blank after the first value (${first})`);
      m.set(y, 0);
    }
  }
}
if (!(by.get("United States").get(1945) > 0)) fail("US 1945 should be positive");
const worldPeak = years.reduce((a, y) => (by.get("World").get(y) > by.get("World").get(a) ? y : a), FIRST_YEAR);
if (worldPeak < 1980 || worldPeak > 1990) fail(`world peak year ${worldPeak} outside the 1980s`);

// 2. Latest-year breakdown by country (FAS's "Status of World Nuclear Forces" dashboard).
// One row per country and measure; the measure columns repeat on every row.
const F = parseCSV(readFileSync(join(ROOT, "archive/fas-tableau-forces-latest.csv"), "utf8"));
const COLS = {
  deployed_strategic: "Deployed Strategic", deployed_nonstrategic: "Deployed Nonstrategic",
  reserve_nondeployed: "Reserve/ Nondeployed", military_stockpile: "Military Stockpile",
  retired: "Retired", total_inventory: "Total Inventory",
};
for (const c of Object.values(COLS)) if (!F.header.includes(c)) fail(`forces: missing column ${c}`);
const forces = new Map();
for (const r of F.records) {
  const c = r.Country1;
  if (!COUNTRIES[c]) fail(`forces: unexpected country "${c}"`);
  const row = { year: lastYear, country: c, iso3: COUNTRIES[c] };
  for (const [k, col] of Object.entries(COLS)) row[k] = num(r[col], `forces ${c} ${col}`);
  const prev = forces.get(c);
  if (prev && Object.keys(COLS).some((k) => prev[k] !== row[k])) fail(`forces: ${c} rows disagree`);
  forces.set(c, row);
}
const forceRows = [...forces.values()].sort((a, b) => b.military_stockpile - a.military_stockpile);
for (const f of forceRows) {
  const ctx = `forces ${f.country}`;
  for (const k of ["deployed_strategic", "deployed_nonstrategic", "reserve_nondeployed", "military_stockpile", "total_inventory"])
    if (f[k] === null) fail(`${ctx}: ${k} blank`);
  if (f.deployed_strategic + f.deployed_nonstrategic + f.reserve_nondeployed !== f.military_stockpile) fail(`${ctx}: deployed + reserve != stockpile`);
  if (f.military_stockpile + (f.retired ?? 0) !== f.total_inventory) fail(`${ctx}: stockpile + retired != total inventory`);
  // The snapshot carries no year: it must agree with the series' latest year, or the two dashboards are out of step.
  if (by.get(f.country).get(lastYear) !== f.military_stockpile)
    fail(`${ctx}: stockpile ${f.military_stockpile} != series ${lastYear} value ${by.get(f.country).get(lastYear)} (dashboards out of step?)`);
}
for (const c of Object.keys(COUNTRIES)) if (!forces.has(c) && by.get(c).get(lastYear) !== 0) fail(`forces: ${c} missing but has warheads in ${lastYear}`);
const forcesTotal = forceRows.reduce((s, f) => s + f.total_inventory, 0);
if (forcesTotal !== by.get("World").get(lastYear)) fail(`forces: total inventory ${forcesTotal} != world total ${by.get("World").get(lastYear)}`);
console.log(`build: ${lastYear} breakdown agrees with the series (${forceRows.length} countries, total inventory ${forcesTotal})`);

// 3. Write.
const countryRows = [];
for (const y of years) for (const [c, iso3] of Object.entries(COUNTRIES)) countryRows.push({ year: y, country: c, iso3, warheads: by.get(c).get(y) });
const worldRows = years.map((y) => ({
  year: y,
  total_inventory: by.get("World").get(y),
  stockpiles_sum: Object.keys(COUNTRIES).reduce((s, c) => s + by.get(c).get(y), 0),
}));
writeFileSync(join(ROOT, "data/stockpiles-by-country.csv"), toCSV(["year", "country", "iso3", "warheads"], countryRows));
writeFileSync(join(ROOT, "data/world-total.csv"), toCSV(["year", "total_inventory", "stockpiles_sum"], worldRows));
writeFileSync(join(ROOT, "data/forces-latest.csv"), toCSV(["year", "country", "iso3", ...Object.keys(COLS)], forceRows));
console.log(`build: ${countryRows.length} country rows, ${worldRows.length} world rows, ${forceRows.length} breakdown rows; ${FIRST_YEAR}-${lastYear}`);

drawCharts(ROOT, { years, countries: Object.keys(COUNTRIES), by, lastYear });
