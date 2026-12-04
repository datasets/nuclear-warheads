// Build data/*.csv from the archived OWID grapher CSV (FAS estimates), then draw charts/*.svg.
//   node scripts/build.mjs        (no dependencies; Node 18+)
//
// The build stops if any check fails (see archive/PROVENANCE.md).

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

const fail = (msg) => { console.error(`build: ${msg}`); process.exit(1); };
const { header, records } = parseCSV(readFileSync(join(ROOT, "archive/owid-nuclear-warhead-stockpiles.csv"), "utf8"));
if (header.join(",") !== "entity,code,year,number_of_warheads") fail(`unexpected header ${header}`);

const by = new Map(); // entity -> Map(year -> n)
for (const r of records) {
  const isWorld = r.entity === "World";
  if (!isWorld && COUNTRIES[r.entity] === undefined) fail(`unexpected entity ${r.entity}`);
  if (isWorld ? r.code !== "OWID_WRL" : r.code !== COUNTRIES[r.entity]) fail(`unexpected code ${r.code} for ${r.entity}`);
  if (!/^\d{4}$/.test(r.year)) fail(`bad year ${r.year}`);
  if (!/^\d+$/.test(r.number_of_warheads)) fail(`bad value ${r.number_of_warheads} (${r.entity} ${r.year})`);
  if (!by.has(r.entity)) by.set(r.entity, new Map());
  const m = by.get(r.entity);
  if (m.has(+r.year)) fail(`duplicate ${r.entity} ${r.year}`);
  m.set(+r.year, +r.number_of_warheads);
}
const entities = ["World", ...Object.keys(COUNTRIES)];
for (const e of entities) if (!by.has(e)) fail(`missing entity ${e}`);
const lastYear = Math.max(...by.get("World").keys());
if (lastYear < MIN_LAST_YEAR) fail(`latest year ${lastYear} is before the last published year ${MIN_LAST_YEAR}`);
const years = Array.from({ length: lastYear - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);
for (const e of entities) {
  const m = by.get(e);
  if (m.size !== years.length || years.some((y) => !m.has(y))) fail(`${e}: years are not exactly ${FIRST_YEAR}-${lastYear}`);
}
if (records.length !== entities.length * years.length) fail("row count");

// Sanity: the 1945 US value is small and positive; the world peak is in the 1980s.
if (!(by.get("United States").get(1945) > 0)) fail("US 1945 should be positive");
const worldPeak = years.reduce((a, y) => (by.get("World").get(y) > by.get("World").get(a) ? y : a), FIRST_YEAR);
if (worldPeak < 1980 || worldPeak > 1990) fail(`world peak year ${worldPeak} outside the 1980s`);

const countryRows = [];
for (const y of years) for (const [c, iso3] of Object.entries(COUNTRIES)) countryRows.push({ year: y, country: c, iso3, warheads: by.get(c).get(y) });
const worldRows = years.map((y) => ({
  year: y,
  total_inventory: by.get("World").get(y),
  stockpiles_sum: Object.keys(COUNTRIES).reduce((s, c) => s + by.get(c).get(y), 0),
}));

// Cross-check the latest year against the FAS 2026 table (transcribed from the archived FAS page).
// FAS revises its history with each update, so a mismatch is a warning, not a failure.
const fas = parseCSV(readFileSync(join(ROOT, "archive/fas-2026-table.csv"), "utf8")).records;
if (lastYear === 2026) {
  const issues = [];
  for (const f of fas) if (by.get(f.country).get(2026) !== +f.military_stockpile) issues.push(`${f.country} ${by.get(f.country).get(2026)} vs FAS ${f.military_stockpile}`);
  const fasTotal = fas.reduce((s, f) => s + +f.total_inventory, 0);
  if (by.get("World").get(2026) !== fasTotal) issues.push(`World ${by.get("World").get(2026)} vs FAS total inventory ${fasTotal}`);
  if (by.get("South Africa").get(2026) !== 0) issues.push("South Africa 2026 not 0");
  if (issues.length) console.warn(`build: WARNING 2026 differs from the FAS table: ${issues.join("; ")}`);
  else console.log("build: 2026 matches the FAS 2026 table (9 countries and the world total inventory)");
} else console.log(`build: latest year is ${lastYear}; the FAS 2026 table cross-check does not apply`);

writeFileSync(join(ROOT, "data/stockpiles-by-country.csv"), toCSV(["year", "country", "iso3", "warheads"], countryRows));
writeFileSync(join(ROOT, "data/world-total.csv"), toCSV(["year", "total_inventory", "stockpiles_sum"], worldRows));
console.log(`build: ${countryRows.length} country rows and ${worldRows.length} world rows, ${FIRST_YEAR}-${lastYear}`);

drawCharts(ROOT, { years, countries: Object.keys(COUNTRIES), by, lastYear });
