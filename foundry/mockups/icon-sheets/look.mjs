// Scratch: contact sheets at 256 px (look-N.png, in the scratch folder given) and the measure of every subject.
//   node look.mjs OUTDIR [--raw]     (--raw: the art as written, without its fit)
import { createRequire } from "node:module";
import { all, fitted, iconSvg, measure } from "./lib.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const out = process.argv[2], raw = process.argv.includes("--raw"), only = process.argv.find(a => a.startsWith("--ids="))?.slice(6).split(",");
const list = all().filter(i => !only || only.includes(i.id)).map(i => ({ ...i, use: raw ? i.art : fitted(i.name, i.art) }));
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1560, height: 1100 } });
const m = await measure(pg, list.map(i => [i.id, i.use[2]]));
for (const i of list) { const r = m[i.id]; console.log(i.id.padStart(4), i.name.padEnd(28), `box ${r.x0},${r.y0} ${r.x1},${r.y1}`.padEnd(30), `mass ${(r.cx - 16).toFixed(1)},${(r.cy - 16).toFixed(1)}`.padEnd(16), `margins L${r.x0.toFixed(1)} R${(32 - r.x1).toFixed(1)} T${r.y0.toFixed(1)} B${(32 - r.y1).toFixed(1)}`); }
if (out) for (let p = 0; p * 24 < list.length; p++) {
  await pg.setContent(`<body style="margin:0;background:#151210;display:grid;grid-template-columns:repeat(6,256px);gap:4px;font:14px sans-serif;color:#fff">${list.slice(p * 24, p * 24 + 24).map(i => `<div style="position:relative"><img width="256" height="256" src="data:image/svg+xml;base64,${Buffer.from(iconSvg(i.use)).toString("base64")}"><b style="position:absolute;left:4px;top:2px;background:#000;padding:0 4px">${i.id}</b><img width="32" height="32" style="position:absolute;right:0;bottom:0;outline:2px solid #151210" src="data:image/svg+xml;base64,${Buffer.from(iconSvg(i.use)).toString("base64")}"></div>`).join("")}</body>`);
  await pg.screenshot({ path: `${out}/look-${p + 1}.png`, fullPage: true });
}
await b.close();
