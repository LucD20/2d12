// Screenshots of the sheet-tabs mockup (dark and light, deviceScaleFactor 2) and its checks: at 540 px, with every tab selected in A, B and C,
// no text cut and nothing past the bar's edge; every tab at least 32 px high with an aria-label (a symbol tab a hover name too);
// contrast (4.5 for the selected tab's text and glyph, 3 for the other glyphs and words); no console error.
//   node foundry/mockups/sheet-tabs/shoot.mjs [--standalone]   (--standalone checks standalone/index.html and fails on any outside request)
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const alone = process.argv.includes("--standalone"), url = `file://${here}/${alone ? "standalone/" : ""}index.html`;
const b = await chromium.launch();
let bad = 0;
const fail = (...a) => { bad++; console.log("FAIL", ...a); };
fs.mkdirSync(`${here}/shots`, { recursive: true });

const audit = (pg, id) => pg.evaluate(id => {
  const out = [], nav = document.querySelector(`#${id} .tb`), ncs = getComputedStyle(nav), edge = nav.getBoundingClientRect().right - parseFloat(ncs.paddingRight);
  const sel = nav.querySelector('[aria-selected="true"]').dataset.k;
  if (nav.scrollWidth > nav.clientWidth) out.push(`${id} ${sel}: the bar scrolls sideways`);
  for (const a of nav.children) {
    const r = a.getBoundingClientRect(), k = a.dataset.k;
    if (r.right > edge + 0.5) out.push(`${id} ${sel}: ${k} is past the edge`);
    for (const e of a.querySelectorAll(".n, .lbl, svg")) { const q = e.getBoundingClientRect(); if (q.width && (q.right > r.right + 0.5 || q.left < r.left - 0.5 || q.top < r.top - 0.5 || e.scrollWidth > e.clientWidth + 1)) out.push(`${id} ${sel}: ${k} is cut or out of its tab`); }
    if (r.height < 32 || r.width < 32) out.push(`${id} ${sel}: ${k} is ${Math.round(r.width)} x ${Math.round(r.height)}`);
    if (!a.getAttribute("aria-label")) out.push(`${id}: ${k} has no aria-label`);
    if (a.querySelector("svg") && !a.dataset.tip) out.push(`${id}: ${k} has no hover name`);
    const lbl = a.querySelector(".lbl");
    if (lbl && getComputedStyle(lbl).display !== "none" && parseFloat(getComputedStyle(lbl).fontSize) < 12.5) out.push(`${id}: ${k} is under 12.5 px`);
  }
  return out;
}, id);
// WCAG contrast of each tab's word, glyph and count on its real ground
const contrast = (pg, id) => pg.evaluate(id => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
  const rgba = c => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return d[3] ? [d[0] * 255 / d[3], d[1] * 255 / d[3], d[2] * 255 / d[3], d[3] / 255].map((v, i) => i < 3 ? Math.min(255, v) : v) : [0, 0, 0, 0]; };
  const over = (f, b) => f.slice(0, 3).map((v, i) => v * f[3] + b[i] * (1 - f[3]));
  const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ground = e => { const chain = []; for (let x = e; x; x = x.parentElement) chain.push(rgba(getComputedStyle(x).backgroundColor)); let bg = [255, 255, 255]; for (const c of chain.reverse()) if (c[3]) bg = over(c, bg); return bg; };
  const out = [];
  for (const a of document.querySelectorAll(`#${id} .tb a`)) for (const e of [a, ...a.querySelectorAll("svg, .n, .lbl")]) {
    if (e === a && !e.querySelector(".lbl") && e.querySelector("svg")) continue;
    if (getComputedStyle(e).display === "none") continue;
    const bg = ground(e), fg = over(rgba(getComputedStyle(e).color), bg), x = lum(fg), y = lum(bg);
    out.push({ r: (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05), sel: a.getAttribute("aria-selected") === "true", what: `${a.dataset.k} ${e.tagName.toLowerCase()}${e.className?.baseVal ?? (e.className ? "." + e.className : "")}` });
  }
  return out;
}, id);

const report = {};
for (const theme of ["dark", "light"]) {
  const pg = await b.newPage({ viewport: { width: 1180, height: 900 }, deviceScaleFactor: 2 });
  pg.on("console", m => { if (m.type() === "error") fail("console:", m.text()); });
  pg.on("pageerror", e => fail("error:", e.message));
  pg.on("request", r => { if (alone && !r.url().startsWith(url) && !r.url().startsWith("data:")) fail("outside request:", r.url()); });
  pg.on("requestfailed", r => fail("request failed:", r.url()));
  await pg.goto(`${url}?theme=${theme}`);
  await pg.waitForSelector("html[data-ready]");
  const shot = async (sel, name) => { if (!alone) await pg.locator(sel).screenshot({ path: `${here}/shots/${name}-${theme}.png` }); };
  const min = JSON.parse(await pg.evaluate(() => document.documentElement.dataset.min));
  const low = { sel: [99, ""], rest: [99, ""] };

  // 0: today must show the cut
  if (!(await pg.evaluate(() => [...document.querySelectorAll("#s0 .tb a")].some(a => a.scrollWidth > a.clientWidth)))) fail("Today is drawn with no cut word");
  await shot("#p0", "0-today");
  for (const v of ["a", "b", "c"]) {
    if (await pg.locator(`#s${v} .sh`).evaluate(e => e.getBoundingClientRect().width) !== 540) fail(`${v}: the sheet is not 540 px`);
    const keys = await pg.locator(`#s${v} .tb a`).evaluateAll(l => l.map(a => a.dataset.k));
    for (const k of keys) {
      await pg.locator(`#s${v} .tb a[data-k="${k}"]`).click();
      if (await pg.locator(`#s${v} .tb a[data-k="${k}"]`).getAttribute("aria-selected") !== "true") fail(`${v}: ${k} did not select`);
      for (const x of await audit(pg, "s" + v)) fail(x);
      for (const c of await contrast(pg, "s" + v)) { const g = c.sel ? low.sel : low.rest; if (c.r < g[0]) { g[0] = c.r; g[1] = `${v} ${c.what}`; } }
      if (k === "items" || k === "build") { await pg.mouse.move(5, 5); await shot(`#s${v}`, `${v}-selected-${k}`); }
    }
    for (const id of ["n" + v, "w" + v]) for (const x of await audit(pg, id)) fail(x);
    // the keyboard: an arrow moves the focus, Enter selects
    await pg.locator(`#s${v} .tb a[data-k="actions"]`).click();
    await pg.keyboard.press("ArrowRight"); await pg.keyboard.press("Enter");
    if (await pg.locator(`#s${v} .tb a[data-k="spells"]`).getAttribute("aria-selected") !== "true") fail(`${v}: the keyboard did not select Spells`);
    await shot(`#s${v}`, `${v}-keyboard-focus`);
    await pg.locator(`#s${v} .tb a[data-k="actions"]`).click();
    await pg.locator(`#s${v} .tb a[data-k="mastery"]`).hover();
    await shot(`#s${v}`, `${v}-hover`);
    await pg.mouse.move(5, 5); await pg.evaluate(() => document.activeElement?.blur());
    if (min[v].pc > 540 || min[v].npc > 540) fail(`${v}: does not hold at 540 px (${min[v].pc})`);
    await shot("#p" + v, v);
  }
  if (low.sel[0] < 4.5) fail(`${theme}: selected contrast ${low.sel[0].toFixed(2)} (${low.sel[1]})`);
  if (low.rest[0] < 3) fail(`${theme}: contrast ${low.rest[0].toFixed(2)} (${low.rest[1]})`);
  report[theme] = { min, selected: `${low.sel[0].toFixed(2)} (${low.sel[1]})`, others: `${low.rest[0].toFixed(2)} (${low.rest[1]})`, cSize: await pg.locator("#sc .tb .lbl").first().evaluate(e => getComputedStyle(e).fontSize) };
  if (!alone) await pg.screenshot({ path: `${here}/shots/page-${theme}.png`, fullPage: true });
  if (alone && theme === "dark") console.log("fonts loaded:", (await pg.evaluate(() => [...document.fonts].filter(f => f.status === "loaded").map(f => f.family))).join(", "));
  await pg.close();
}
await b.close();
console.log(JSON.stringify(report, null, 1));
console.log(bad ? `${bad} FAILED` : alone ? "standalone: clean, no outside request" : "shots written, all checks passed");
process.exit(bad ? 1 : 0);
