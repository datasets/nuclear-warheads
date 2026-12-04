// Download FAS's nuclear warhead estimates into archive/ and record each file in
// archive/sources.json.
//   node scripts/fetch.mjs        (no dependencies; Node 18+)
//
// FAS's "Status of World Nuclear Forces" page embeds two Tableau Public
// dashboards. Tableau serves each one's data as CSV when the view URL is asked
// for `:format=csv` (the `:showVizHome=no` part of the query string matters).
// This endpoint is undocumented, so both CSVs are required and checked for
// shape here and in build.mjs: a failed, empty or reshaped response stops the
// run and nothing is written over the archived copies.
// The FAS page itself is archived for provenance only; if it fails (e.g. on a
// GitHub runner) the archived copy is kept and the run carries on.

import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARCHIVE = join(ROOT, "archive");
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const TABLEAU = "https://public.tableau.com/views";
const Q = "Dashboard1?:showVizHome=no&:format=csv";

// [url, local name, required, expected first line (required files only)]
const FILES = [
  [`${TABLEAU}/EstimatedGlobalNuclearWarheadInventories1945-2021/${Q}`, "fas-tableau-inventories-1945-latest.csv", true,
    "Measure Names,Year,Measure Values"],
  [`${TABLEAU}/EstimatedGlobalNuclearWarheadInventories2021/${Q}`, "fas-tableau-forces-latest.csv", true,
    "Country1,Measure Names,SUM([Deployed Strategic] + [Deployed Nonstrategic] + [Reserve...,Measure Values,Deployed Nonstrategic,Deployed Strategic,Military Stockpile,Reserve/ Nondeployed,Retired,Total Inventory"],
  ["https://fas.org/initiative/status-world-nuclear-forces/", "fas-status-world-nuclear-forces.html", false],
];

const sha = (b) => createHash("sha256").update(b).digest("hex");
const retrieved = new Date().toISOString().slice(0, 10);
const srcPath = join(ARCHIVE, "sources.json");
const previous = existsSync(srcPath) ? JSON.parse(readFileSync(srcPath, "utf8")) : [];
const out = [];
const pending = []; // write only after every required file has passed

for (const [url, name, required, firstLine] of FILES) {
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const type = res.headers.get("content-type") || "";
    const body = Buffer.from(await res.arrayBuffer());
    if (required) {
      if (!type.startsWith("text/csv")) throw new Error(`content-type ${type}, expected text/csv`);
      const text = body.toString("utf8").replace(/^﻿/, "");
      const head = text.split(/\r?\n/)[0];
      if (head !== firstLine) throw new Error(`unexpected header: ${head.slice(0, 200)}`);
      if (text.split(/\r?\n/).filter(Boolean).length < 30) throw new Error("too few lines");
    } else if (body.length < 500) throw new Error(`only ${body.length} bytes`);
    const old = previous.find((p) => p.file === name);
    const same = old && old.sha256 === sha(body);
    pending.push([join(ARCHIVE, name), body]);
    out.push({ url, file: name, retrieved: same ? old.retrieved : retrieved, bytes: body.length, sha256: sha(body) });
    console.log(`${name}: ${body.length} bytes${same ? " (unchanged)" : ""}`);
  } catch (e) {
    if (required) {
      console.error(`fetch: FAILED ${url}: ${e.message}. Nothing written.`);
      process.exit(1);
    }
    const old = previous.find((p) => p.file === name);
    if (!old) { console.error(`fetch: ${url}: ${e.message} and no archived copy`); process.exit(1); }
    out.push(old);
    console.warn(`${name}: ${e.message}; keeping the archived copy from ${old.retrieved}`);
  }
}

for (const [path, body] of pending) writeFileSync(path, body);
writeFileSync(srcPath, JSON.stringify(out, null, 2) + "\n");
