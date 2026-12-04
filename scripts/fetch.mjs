// Download FAS's nuclear warhead estimates, as republished by Our World in Data,
// into archive/ and record each file in archive/sources.json.
//   node scripts/fetch.mjs        (no dependencies; Node 18+)
//
// Only the data file is required. The metadata and the FAS page are archived
// for provenance; if one of them fails (e.g. on a GitHub runner), the archived
// copy is kept and the run carries on.

import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARCHIVE = join(ROOT, "archive");
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const GRAPHER = "https://ourworldindata.org/grapher/nuclear-warhead-stockpiles";

// [url, local name, required]
const FILES = [
  [`${GRAPHER}.csv?v=1&csvType=full&useColumnShortNames=true`, "owid-nuclear-warhead-stockpiles.csv", true],
  [`${GRAPHER}.metadata.json?v=1&csvType=full&useColumnShortNames=true`, "owid-nuclear-warhead-stockpiles.metadata.json", false],
  ["https://api.ourworldindata.org/v1/indicators/1229473.metadata.json", "owid-indicator-1229473.metadata.json", false],
  ["https://fas.org/initiative/status-world-nuclear-forces/", "fas-status-world-nuclear-forces.html", false],
];

const sha = (b) => createHash("sha256").update(b).digest("hex");
const retrieved = new Date().toISOString().slice(0, 10);
const srcPath = join(ARCHIVE, "sources.json");
const previous = existsSync(srcPath) ? JSON.parse(readFileSync(srcPath, "utf8")) : [];
const out = [];

for (const [url, name, required] of FILES) {
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 500) throw new Error(`only ${buf.length} bytes`);
    // The metadata JSON carries a download date that changes every day; keep it
    // out of the archive so an unchanged dataset makes no commit.
    let body = buf;
    if (name.endsWith(".json")) {
      const j = JSON.parse(buf.toString("utf8"));
      delete j.dateDownloaded;
      body = Buffer.from(JSON.stringify(j, null, 2) + "\n");
    }
    const old = previous.find((p) => p.file === name);
    const same = old && old.sha256 === sha(body);
    writeFileSync(join(ARCHIVE, name), body);
    out.push({ url, file: name, retrieved: same ? old.retrieved : retrieved, bytes: body.length, sha256: sha(body) });
    console.log(`${name}: ${body.length} bytes${same ? " (unchanged)" : ""}`);
  } catch (e) {
    if (required) throw new Error(`${url}: ${e.message}`);
    const old = previous.find((p) => p.file === name);
    if (!old) throw new Error(`${url}: ${e.message} and no archived copy`);
    out.push(old);
    console.warn(`${name}: ${e.message}; keeping the archived copy from ${old.retrieved}`);
  }
}

writeFileSync(srcPath, JSON.stringify(out, null, 2) + "\n");
