// Screenshots (dark and light, 2x) and checks of the build-dividers mockup.
//   node shoot.mjs               shots/ and the checks on index.html
//   node shoot.mjs --standalone  the checks on standalone/index.html; fails on any request that leaves the file
import { createRequire } from "node:module";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const here = path.dirname(fileURLToPath(import.meta.url)), alone = process.argv.includes("--standalone");
const url = `file://${here}/${alone ? "standalone/" : ""}index.html`, shots = path.join(here, "shots");
fs.mkdirSync(shots, { recursive: true });
const br = await chromium.launch();
let bad = 0;
const fail = (...a) => { bad++; console.log("FAIL", ...a); };
// per sheet: its height; each row's middle against its picture, name and Frequency; the arrow against its row; two lines with no row between
const audit = pg => pg.evaluate(() => {
  const out = { h: {}, bad: [] }, mid = e => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; };
  for (const f of document.querySelectorAll("figure.opt")) {
    const ol = f.querySelector(".ol"), app = f.querySelector(".application");
    out.h[f.id] = Math.round(ol.getBoundingClientRect().height * 10) / 10;
    if (Math.round(ol.getBoundingClientRect().width) !== 521 && innerWidth > 600) out.bad.push(`${f.id}: the outline is ${ol.getBoundingClientRect().width} px wide`);
    if (app.scrollWidth > app.clientWidth + 1) out.bad.push(`${f.id}: scrolls sideways`);
    for (const r of f.querySelectorAll(".ol-r")) {
      const m = mid(r), nm = r.querySelector(".nm"), name = nm.textContent;
      for (const [w, e] of [["picture", r.querySelector(".ol-pic")], ["name", nm], ["Frequency", r.querySelector(".fq")]]) if (e && Math.abs(mid(e) - m) > 1) out.bad.push(`${f.id}: ${name}: its ${w} is ${(mid(e) - m).toFixed(1)} px off the row's middle`);
      if (nm.scrollWidth > nm.clientWidth + 1 || nm.getBoundingClientRect().height > 22) out.bad.push(`${f.id}: ${name}: the name is cut or wraps`);
      const p = r.querySelector(".ol-pic"); if (!p.naturalWidth) out.bad.push(`${f.id}: ${name}: no picture`);
    }
    for (const a of f.querySelectorAll(".ol-g.in > .ol-arw")) { if (!a.nextElementSibling.matches(".ol-rows")) continue;   // beside a band: the system's own place, untouched
      const d = mid(a) - mid(a.nextElementSibling.querySelector(".ol-ln")); if (Math.abs(d - 0.5) > 0.6) out.bad.push(`${f.id}: an arrow is ${d.toFixed(1)} px from its row's middle (today: 0.5)`); }
    // every line drawn (a border-top with a width), top to bottom: two with no row, stats or band between them are a doubled line
    const marks = [];
    for (const e of ol.querySelectorAll("*")) { const cs = getComputedStyle(e), r = e.getBoundingClientRect(); if (!r.height) continue;
      for (const s of ["Top", "Bottom"]) if (parseFloat(cs[`border${s}Width`]) > 0 && cs[`border${s}Style`] !== "none" && !e.closest(".ar-card")) marks.push({ y: s === "Top" ? r.top : r.bottom, line: 1 });
      if (e.matches(".ol-ln, .ol-st, .ol-h, .lv-h")) marks.push({ y: mid(e), line: 0 }); }
    marks.sort((a, b) => a.y - b.y);
    for (let i = 1; i < marks.length; i++) if (marks[i].line && marks[i - 1].line) out.bad.push(`${f.id}: two lines in a row at ${Math.round(marks[i].y)}`);
  }
  if (document.documentElement.scrollWidth > innerWidth + 1) out.bad.push(`the page scrolls sideways at ${innerWidth} px (${document.documentElement.scrollWidth})`);
  return out;
});
for (const theme of ["dark", "light"]) {
  const pg = await br.newPage({ viewport: { width: 2260, height: 1200 }, deviceScaleFactor: 2 });
  pg.on("console", m => { if (m.type() === "error") fail("console:", m.text().slice(0, 200)); });
  pg.on("pageerror", e => fail("page error:", String(e).slice(0, 200)));
  if (alone) pg.on("request", r => { if (!/^(data:|file:\/\/.*standalone\/index\.html)/.test(r.url())) fail("a request leaves the file:", r.url().slice(0, 120)); });
  await pg.goto(`${url}?theme=${theme}`);
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(200);
  const a = await audit(pg);
  for (const x of a.bad) fail(`(${theme})`, x);
  if (theme === "dark") for (const c of ["tobin", "ragde"]) console.log(c, ["today", "a", "b", "c"].map(k => `${k} ${a.h[`${c}-${k}`]} px (${Math.round((1 - a.h[`${c}-${k}`] / a.h[`${c}-today`]) * 100)}% shorter)`).join(", "));
  if (!alone) {
    for (const c of ["tobin", "ragde"]) {
      for (const k of ["today", "a", "b", "c"]) await (await pg.$(`#${c}-${k} .application`)).screenshot({ path: path.join(shots, `${c}-${k}-${theme}.png`) });
      await (await pg.$(`#${c} .row`)).screenshot({ path: path.join(shots, `compare-${c}-${theme}.png`) });
    }
    // a real pointer on a row, to see the system's own hover between the lines
    await pg.hover("#tobin-a .ol-rw:nth-child(2) .ol-ln"); await (await pg.$("#tobin-a .application")).screenshot({ path: path.join(shots, `hover-tobin-a-${theme}.png`) });
  }
  // the Pictures switch: each size keeps the rows in line
  for (const s of ["20", "22", "24", "26"]) { await pg.click(`[data-set=pic][data-v="${s}"]`); const x = await audit(pg); for (const y of x.bad) fail(`(${theme}, pictures ${s})`, y); }
  await pg.click('[data-set=pic][data-v=""]');
  // narrow: the options stack and the page does not scroll sideways
  for (const w of [390, 700]) { await pg.setViewportSize({ width: w, height: 900 }); await pg.waitForTimeout(100); const n = await audit(pg); for (const x of n.bad) fail(`(${theme}, ${w} px)`, x);
    if (!alone && w === 390) await pg.screenshot({ path: path.join(shots, `narrow-390-${theme}.png`) }); }
  await pg.close();
}
await br.close();
console.log(bad ? `${bad} FAILED` : `ok (${alone ? "standalone" : "index"})`);
process.exit(bad ? 1 : 0);
