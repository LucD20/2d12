// Fits, checks and shoots the sheets: node foundry/mockups/icon-sheets-2/build.mjs [a b c d e f] [--1x]
// Writes sheet-<id>.png (2x, dark; numbered) and, when every batch is asked for, art-final.json (for the merge into tools/icon-art.mjs).
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { IDS, TITLES, REF, MATS, iconSvg, measure, batch, fitOf, applyFit, faults } from "./lib.mjs";
const here = path.dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), one = args.includes("--1x"), ids = args.filter(a => IDS.includes(a)), run = ids.length ? ids : IDS;
const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch(), pg = await br.newPage();
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;"), uri = s => `data:image/svg+xml;base64,${Buffer.from(s).toString("base64")}`;
const font = f => fs.readFileSync(path.join(here, "../../twod12/fonts", f)).toString("base64");
const css = `@font-face{font-family:S;src:url(data:font/woff2;base64,${font("source-sans-3.woff2")});font-weight:200 900}@font-face{font-family:T;src:url(data:font/woff2;base64,${font("source-serif-4.woff2")});font-weight:200 900}
body{margin:0;background:#17120f;color:#efe6d8;font:15px/1.3 S;width:1180px}main{padding:20px 24px}h1{font:600 24px T;margin:0 0 4px}p{margin:0 0 16px;color:#b5a88f}h2{font-size:16px;margin:18px 0 12px;padding:5px 9px;background:#30261e}.g{display:grid;grid-template-columns:repeat(6,1fr);gap:16px 10px}figure{margin:0}img{vertical-align:bottom;margin-right:8px}figcaption{margin-top:5px}b{color:#e0a840;margin-right:6px}`;
let bad = 0, n = 0; const final = {}, seen = new Map(Object.entries(REF).map(([k, v]) => [v[2], k])), fail = (...a) => { bad++; console.log("FAIL", ...a); };
for (const id of IDS) {
  let B; try { B = await batch(id); } catch (e) { if (run.includes(id)) fail(id, e.message); continue; }
  const names = B.GROUPS.flatMap(g => g[1]).filter(x => B.ART[x]), start = n; n += names.length; if (!run.includes(id)) continue;
  B.bad.forEach(x => fail(id, x));
  for (const x of names) { const s = B.ART[x][2];
    if (/<text|<image|<foreignObject|href=|<script/i.test(s)) fail(x, "holds a text, an image or a link");
    if (!/^[\x00-\x7f]*$/.test(s)) fail(x, "holds a non-ASCII character");
    for (const m of s.matchAll(/url\(#([\w-]+)\)/g)) if (m[1] !== "bl" && !(m[1].slice(2) in MATS)) fail(x, "unknown material", m[1]);
    if ((s.match(/#bl\)/g) ?? []).length > 2) fail(x, "more than two soft glows");
    if (seen.has(s)) fail(x, "same art as", seen.get(s)); seen.set(s, x);
    if (await pg.evaluate(v => !!new DOMParser().parseFromString(v, "image/svg+xml").querySelector("parsererror"), iconSvg(B.ART[x]))) { fail(x, "is not valid SVG"); B.ART[x] = null; } }
  const ok = names.filter(x => B.ART[x]), fit = fitOf(await measure(pg, ok.map(x => [x, B.ART[x][2]])), B.LEAVES), art = Object.fromEntries(ok.map(x => [x, applyFit(B.ART[x], fit[x])]));
  Object.assign(final, art);
  for (const [x, b] of Object.entries(await measure(pg, ok.map(x => [x, art[x][2]])))) { const f = faults(x, b, B); if (f.length) fail(x, f.join("; ")); }
  let i = start; const num = Object.fromEntries(names.map(x => [x, ++i]));
  const html = `<!doctype html><meta charset="utf-8"><style>${css}</style><main><h1>${esc(TITLES[id])}</h1><p>Each picture at 96 and 32 px. Say a number to have one redrawn.</p>${B.GROUPS.map(([g, ns]) => `<h2>${esc(g)}</h2><div class="g">${ns.filter(x => art[x]).map(x => { const u = uri(iconSvg(art[x])); return `<figure><img src="${u}" width="96" height="96"><img src="${u}" width="32" height="32"><figcaption><b>${num[x]}</b>${esc(x)}</figcaption></figure>`; }).join("")}</div>`).join("")}</main>`;
  const p2 = await br.newPage({ viewport: { width: 1180, height: 900 }, deviceScaleFactor: one ? 1 : 2 });
  await p2.setContent(html); await p2.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(x => x.decode())]));
  await p2.screenshot({ path: path.join(here, `sheet-${id}.png`), fullPage: true }); await p2.close();
  console.log(`sheet-${id}.png: ${ok.length} icons, ${start + 1} to ${n}`);
}
await br.close();
if (run.length === IDS.length && !bad) fs.writeFileSync(path.join(here, "art-final.json"), JSON.stringify(final).replace(/\],"/g, '],\n"'));
console.log(bad ? `${bad} FAILED` : "all checks passed"); process.exit(bad ? 1 : 0);
