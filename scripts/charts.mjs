// Draw charts/world-total.svg and charts/stockpiles-latest.svg from the built data.
// Static SVGs for the README; light and dark themes via prefers-color-scheme.

import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const fmt = (n) => n.toLocaleString("en-US");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

const STYLE = `<style>
  .surface{fill:#fcfcfb} .ink{fill:#0b0b0b} .ink2{fill:#52514e} .muted{fill:#898781}
  .grid{stroke:#e1e0d9;stroke-width:1} .base{stroke:#c3c2b7;stroke-width:1}
  .series{stroke:#2a78d6} .fill{fill:#2a78d6} .wash{fill:#2a78d6;fill-opacity:.1}
  .dotring{stroke:#fcfcfb}
  text{font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
  .title{font-size:17px;font-weight:600} .sub{font-size:13px} .tick{font-size:11.5px;font-variant-numeric:tabular-nums}
  .lab{font-size:12.5px} .val{font-size:12.5px;font-weight:600} .note{font-size:11px}
  @media (prefers-color-scheme: dark){
    .surface{fill:#1a1a19} .ink{fill:#f0efec} .ink2{fill:#c3c2b7}
    .grid{stroke:#2c2c2a} .base{stroke:#383835}
    .series{stroke:#3987e5} .fill{fill:#3987e5} .wash{fill:#3987e5;fill-opacity:.14} .dotring{stroke:#1a1a19}
  }
</style>`;

function worldChart({ years, by, lastYear }) {
  const W = 720, H = 396, m = { l: 64, r: 92, t: 74, b: 72 };
  const w = W - m.l - m.r, h = H - m.t - m.b;
  const world = by.get("World");
  const max = Math.max(...years.map((y) => world.get(y)));
  const yMax = Math.ceil(max / 20000) * 20000;
  const x = (y) => m.l + ((y - years[0]) / (lastYear - years[0])) * w;
  const yy = (v) => m.t + h - (v / yMax) * h;
  const pts = years.map((y) => [x(y), yy(world.get(y))]);
  const line = pts.map(([a, b], i) => `${i ? "L" : "M"}${a.toFixed(1)},${b.toFixed(1)}`).join("");
  const area = `${line}L${x(lastYear).toFixed(1)},${yy(0)}L${x(years[0]).toFixed(1)},${yy(0)}Z`;
  const peakYear = years.reduce((a, y) => (world.get(y) > world.get(a) ? y : a), years[0]);
  const peak = world.get(peakYear), last = world.get(lastYear);
  const ticksY = [];
  for (let v = 0; v <= yMax; v += 20000) ticksY.push(v);
  const ticksX = [1945, 1960, 1975, 1990, 2005, lastYear].filter((y, i, a) => y <= lastYear && (y === lastYear || lastYear - y >= 6));
  const fall = Math.round((1 - last / peak) * 100);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
<title id="t">Nuclear warheads in the world, ${years[0]}-${lastYear}</title>
<desc id="d">Area chart of the estimated world total inventory of nuclear warheads, ${years[0]} to ${lastYear}. It rises from ${fmt(world.get(years[0]))} in ${years[0]} to a peak of ${fmt(peak)} in ${peakYear}, then falls to ${fmt(last)} in ${lastYear}, ${fall}% below the peak.</desc>
${STYLE}
<rect class="surface" width="${W}" height="${H}" rx="8"/>
<text class="ink title" x="${m.l - 40}" y="30">Nuclear warheads in the world, ${years[0]}–${lastYear}</text>
<text class="ink2 sub" x="${m.l - 40}" y="50">Estimated total inventory, including retired warheads awaiting dismantlement</text>
${ticksY.map((v) => `<line class="${v ? "grid" : "base"}" x1="${m.l}" x2="${m.l + w}" y1="${yy(v)}" y2="${yy(v)}"/><text class="muted tick" x="${m.l - 8}" y="${yy(v) + 4}" text-anchor="end">${fmt(v)}</text>`).join("\n")}
${ticksX.map((y) => `<text class="muted tick" x="${x(y)}" y="${m.t + h + 20}" text-anchor="middle">${y}</text>`).join("\n")}
<path class="wash" d="${area}"/>
<path class="series" d="${line}" fill="none" stroke-width="2" stroke-linejoin="round"/>
<circle class="fill dotring" cx="${x(peakYear)}" cy="${yy(peak)}" r="4.5" stroke-width="2"/>
<text class="ink2 lab" x="${x(peakYear)}" y="${yy(peak) - 12}" text-anchor="middle"><tspan class="ink val">${fmt(peak)}</tspan> at the peak in ${peakYear}</text>
<circle class="fill dotring" cx="${x(lastYear)}" cy="${yy(last)}" r="4.5" stroke-width="2"/>
<text class="ink val" x="${x(lastYear) + 10}" y="${yy(last) - 2}">${fmt(last)}</text>
<text class="ink2 lab" x="${x(lastYear) + 10}" y="${yy(last) + 14}">${lastYear}</text>
<text class="muted note" x="${m.l - 40}" y="${H - 28}">Source: Federation of American Scientists (Kristensen, Korda et al.), via Our World in Data. All figures are estimates.</text>
<text class="muted note" x="${m.l - 40}" y="${H - 12}">datahub.io/core/nuclear-warheads</text>
</svg>
`;
}

function barChart({ countries, by, lastYear }) {
  const rows = countries.map((c) => [c, by.get(c).get(lastYear)]).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const dropped = countries.filter((c) => by.get(c).get(lastYear) === 0);
  const W = 720, bar = 18, gap = 12, m = { l: 128, r: 70, t: 74, b: 78 };
  const H = m.t + rows.length * (bar + gap) - gap + m.b;
  const w = W - m.l - m.r;
  const max = rows[0][1];
  const total = rows.reduce((s, [, v]) => s + v, 0);
  const top2 = rows[0][1] + rows[1][1];
  const share = Math.round((top2 / total) * 100);
  const x = (v) => (v / max) * w;
  const r = 4;
  const barPath = (y0, len) => {
    const L = Math.max(len, 1.5), rr = Math.min(r, L / 2, bar / 2);
    return `M${m.l},${y0}H${(m.l + L - rr).toFixed(1)}Q${(m.l + L).toFixed(1)},${y0} ${(m.l + L).toFixed(1)},${y0 + rr}V${y0 + bar - rr}Q${(m.l + L).toFixed(1)},${y0 + bar} ${(m.l + L - rr).toFixed(1)},${y0 + bar}H${m.l}Z`;
  };
  const label = (c) => (c === "Russia" ? "Russia" : c);
  const body = rows.map(([c, v], i) => {
    const y0 = m.t + i * (bar + gap);
    return `<text class="ink2 lab" x="${m.l - 10}" y="${y0 + 13}" text-anchor="end">${esc(label(c))}</text>
<path class="fill" d="${barPath(y0, x(v))}"/>
<text class="ink val" x="${m.l + x(v) + 8}" y="${y0 + 13}">${fmt(v)}</text>`;
  }).join("\n");
  const yEnd = m.t + rows.length * (bar + gap) - gap;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
<title id="t">Nuclear warheads in military stockpiles by country, ${lastYear}</title>
<desc id="d">Bar chart of estimated military stockpiles in ${lastYear}, largest first: ${rows.map(([c, v]) => `${c} ${fmt(v)}`).join(", ")}. Together ${fmt(total)}; ${rows[0][0]} and ${rows[1][0]} hold ${share}%.</desc>
${STYLE}
<rect class="surface" width="${W}" height="${H}" rx="8"/>
<text class="ink title" x="24" y="30">Who has nuclear weapons: military stockpiles, ${lastYear}</text>
<text class="ink2 sub" x="24" y="50">Estimated warheads available for use. ${rows[0][0]} and the ${rows[1][0]} hold ${share}% of the ${fmt(total)}.</text>
<line class="base" x1="${m.l}" x2="${m.l}" y1="${m.t - 6}" y2="${yEnd + 6}"/>
${body}
<text class="muted note" x="24" y="${H - 44}">Excludes retired warheads awaiting dismantlement.${dropped.includes("South Africa") ? " South Africa built six warheads and dismantled them (estimated stockpile zero from 1990)." : ""}</text>
<text class="muted note" x="24" y="${H - 28}">Source: Federation of American Scientists (Kristensen, Korda et al.), via Our World in Data. All figures are estimates.</text>
<text class="muted note" x="24" y="${H - 12}">datahub.io/core/nuclear-warheads</text>
</svg>
`;
}

export function drawCharts(root, d) {
  mkdirSync(join(root, "charts"), { recursive: true });
  writeFileSync(join(root, "charts/world-total.svg"), worldChart(d));
  writeFileSync(join(root, "charts/stockpiles-latest.svg"), barChart(d));
  console.log("charts: charts/world-total.svg, charts/stockpiles-latest.svg");
}
