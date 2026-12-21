// Screenshots of the build-choices mockup (dark and light, deviceScaleFactor 2) and its checks: the clicks, no sideways scroll at 640 and
// 860 px, nothing past a window's edge, no cut text, no console error.
//   node foundry/mockups/build-choices/shoot.mjs [--standalone]   (--standalone checks standalone/index.html and fails on any outside request)
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const alone = process.argv.includes("--standalone"), url = `file://${here}/${alone ? "standalone/" : ""}index.html`;
const b = await chromium.launch();
let bad = 0;
const fail = (...a) => { bad++; console.log("FAIL", ...a); };
// what is wider than its box, what passes its window's right edge, what is cut with an ellipsis
const audit = (pg, sel, tag) => pg.evaluate(([sel, tag]) => {
  const out = [];
  for (const w of document.querySelectorAll(sel)) {
    const edge = w.getBoundingClientRect().right;
    if (w.scrollWidth > w.clientWidth + 1) out.push(`${tag}: ${sel} scrolls sideways (${w.scrollWidth} > ${w.clientWidth})`);
    for (const e of w.querySelectorAll("*")) {
      if (!e.offsetParent || e.closest("svg")) continue;
      const cs = getComputedStyle(e), r = e.getBoundingClientRect();
      if (r.right > edge + 0.5) out.push(`${tag}: past the edge: ${e.tagName}.${e.className} "${e.textContent.slice(0, 30)}"`);
      if (cs.display !== "inline" && e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0) out.push(`${tag}: ${cs.textOverflow === "ellipsis" ? "cut" : "wider than its box"}: ${e.tagName}.${e.className} "${e.textContent.slice(0, 30)}"`);
    }
  }
  return out.slice(0, 8);
}, [sel, tag]);
// round 3: a row is a picture, a name and a Frequency (no cost box, no "Passive"); one picture a card; a stats row stays on one line
const rowsAudit = (pg, tag) => pg.evaluate(tag => {
  const out = [], by = {};
  for (const r of document.querySelectorAll(".ol-r")) {
    if (!r.offsetParent) continue;
    const nm = r.querySelector(".nm")?.textContent.trim(), use = r.querySelector("svg.pic use")?.getAttribute("href");
    if (!use || !document.querySelector(use)) out.push(`${tag}: no picture: ${nm}`);
    else if ((by[use] ??= nm) !== nm) out.push(`${tag}: ${nm} and ${by[use]} share a picture`);
    if (r.querySelector(".cost, .ps-pill") || /Passive|\bAP\b|\d\s?R\b/.test(r.textContent)) out.push(`${tag}: a cost in the row: ${nm}`);
    if (r.querySelector(".pic").getBoundingClientRect().left > r.querySelector(".nm").getBoundingClientRect().left) out.push(`${tag}: the picture is not before the name: ${nm}`);
  }
  for (const st of document.querySelectorAll(".ol-st")) {
    if (!st.offsetParent) continue;
    const tops = new Set([...st.children].map(d => Math.round(d.getBoundingClientRect().top)));
    if (tops.size > 1) out.push(`${tag}: a stats row wraps`);
    for (const e of st.querySelectorAll("dt, dd")) if (e.getBoundingClientRect().height > parseFloat(getComputedStyle(e).lineHeight) * 1.5 || e.scrollWidth > e.clientWidth + 1) out.push(`${tag}: a stat wraps or is cut: ${e.textContent}`);
  }
  for (const sh of document.querySelectorAll("#prop .sh, #any .sh")) {
    const g = [...sh.querySelectorAll(".ol-st")].filter(st => st.offsetParent).map(st => [...st.children].map(d => Math.round(d.getBoundingClientRect().left)).join());
    if (new Set(g).size > 1) out.push(`${tag}: the stats rows' columns don't line up`);
  }
  return out.slice(0, 8);
}, tag);
// WCAG contrast of every text in the proposed sheets and the windows (the Today drawing and disabled buttons left out), on its real ground
const low = { dark: [99, ""], light: [99, ""] };
const contrast = (pg, theme, tag) => pg.evaluate(() => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
  const rgba = c => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return d[3] ? [d[0] * 255 / d[3], d[1] * 255 / d[3], d[2] * 255 / d[3], d[3] / 255].map((v, i) => i < 3 ? Math.min(255, v) : v) : [0, 0, 0, 0]; };
  const over = (f, b) => f.slice(0, 3).map((v, i) => v * f[3] + b[i] * (1 - f[3]));
  const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ground = e => { const chain = []; for (let x = e; x; x = x.parentElement) chain.push(rgba(getComputedStyle(x).backgroundColor)); let bg = [255, 255, 255]; for (const c of chain.reverse()) if (c[3]) bg = over(c, bg); return bg; };
  let min = [99, ""];
  for (const root of document.querySelectorAll("#prop .sh, #any .sh, .bcw")) for (const e of root.querySelectorAll("*")) {
    if (!e.offsetParent || e.closest("svg, :disabled") || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    const cs = getComputedStyle(e), bg = ground(e), fg = over(rgba(cs.color), bg), a = lum(fg), b = lum(bg), r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    if (r < min[0]) min = [r, `${e.tagName.toLowerCase()}.${String(e.className).split(" ")[0]} "${e.textContent.trim().slice(0, 24)}" ${cs.color} on rgb(${bg.map(Math.round)})`];
  }
  return min;
}).then(m => { if (m[0] < low[theme][0]) low[theme] = [m[0], `${tag}: ${m[1]}`]; });
const only = process.argv.find(a => a.startsWith("--theme="))?.slice(8);   // one theme a process, to run the two side by side
for (const theme of only ? [only] : ["dark", "light"]) {
  const pg = await b.newPage({ viewport: { width: 1180, height: 900 }, deviceScaleFactor: 2 });
  pg.on("console", m => { if (m.type() === "error") fail("console:", m.text()); });
  pg.on("pageerror", e => fail("error:", e.message));
  pg.on("request", r => { if (alone && !r.url().startsWith(url) && !r.url().startsWith("data:")) fail("outside request:", r.url()); });
  pg.on("requestfailed", r => fail("request failed:", r.url()));
  await pg.goto(`${url}?theme=${theme}`);
  await pg.evaluate(() => document.fonts.ready);
  const shot = async (sel, name) => { if (!alone) await pg.locator(sel).screenshot({ path: `${here}/shots/${name}-${theme}.png` }); };
  const check = async (sel, tag) => { for (const x of [...await audit(pg, sel, tag), ...await rowsAudit(pg, tag)]) fail(x); await contrast(pg, theme, tag); };
  const C = pg.locator('[data-win="c"]'), N = pg.locator('[data-win="n"]');
  const set = (k, v) => pg.locator(`[data-set="${k}"][data-v="${v}"]`).click();
  const step = (w, name) => w.locator(".steps button", { hasText: name }).click();

  // 1 and 2: the Build tab
  await check(".sh", "sheets");
  await shot("#p1", "1-build-tab");
  await shot("#p2", "2-paladin-level2");
  const earth = pg.locator("#prop .ol-h", { hasText: "Earth" });
  await earth.click();
  if (await earth.getAttribute("aria-expanded") !== "false" || await pg.locator("#prop .ol-r", { hasText: "Stonebind Grit" }).isVisible()) fail("Earth did not fold");
  await earth.click();
  const row = pg.locator("#prop .ol-r", { hasText: "Heat Shimmer" });
  await row.click();
  if (await row.getAttribute("aria-expanded") !== "true" || !(await pg.locator("#prop .ol-card .ap-title", { hasText: "Heat Shimmer" }).isVisible())) fail("Heat Shimmer's card did not open");
  await check(".sh", "sheets, two cards open");
  await row.click();
  await pg.locator("#prop .lv-t").click();
  if (await pg.locator("#prop .ol-h").first().isVisible()) fail("Level 1 did not fold");
  await pg.locator("#prop .lv-t").click();

  // 3: the Choices window, every step at both widths and in the three states
  for (const w of [860, 640]) for (const lock of ["new", "built"]) {
    await set("w", w); await set("lock", lock);
    for (const s of ["Folk", "Class", "Level 1"]) {
      await step(C, s); await check(".bcw", `choices ${w} ${lock} ${s}`);
      await shot('[data-win="c"]', `3-choices-${s.toLowerCase().replace(" ", "")}-${lock}-${w}`);
    }
  }
  await set("w", 860); await set("lock", "new"); await step(C, "Folk");
  await C.locator(".seg button", { hasText: "Mind" }).click();   // a third Attribute takes the place of the first
  if (await C.locator('.seg button[aria-pressed="true"]', { hasText: /Body|Mind|Appeal|Instinct/ }).count() !== 2) fail("the Human's two Attributes");
  await C.locator(".ol-r", { hasText: "Quick Study" }).click();
  if (!(await C.locator(".ap-title", { hasText: "Quick Study" }).isVisible())) fail("Quick Study's card");
  await step(C, "Class"); await C.locator(".seg button", { hasText: "Mind" }).click(); await step(C, "Level 1");
  await C.locator(".ol-mk").first().click();   // drop Fault Line
  if (!(await C.locator(".foot .msg").innerText()).includes("Spells 2 / 3") || !(await C.locator(".foot .primary").isDisabled())) fail("dropping a spell blocks Save");
  await C.locator(".ol-r", { hasText: "Fault Line" }).click();   // the row chooses it again
  if (await C.locator(".foot .primary").isDisabled()) fail("choosing the spell again");

  // 4: creation, Level 1
  await check(".bcw", "creation dual");
  await shot('[data-win="n"]', "4-creation-dual");
  await N.locator(".seg button", { hasText: "Single Gate" }).click();
  const txt = () => N.innerText();
  if (!/Spells 2 \/ 2/.test(await txt()) || await N.locator(".ol-h", { hasText: "Fire" }).count()) fail("Single Gate keeps Earth, 2 spells");
  if ((await N.locator(".foot .msg").innerText()).trim()) fail("Single Gate must not block: " + await N.locator(".foot .msg").innerText());
  if (!(await N.locator('.steps [aria-current] .sv').innerText()).includes("Earth")) fail("the step line's Level 1 cell");
  await check(".bcw", "creation single");
  await shot('[data-win="n"]', "4-creation-single-earth");
  await N.locator(".seg button", { hasText: "Fire" }).click();
  if (!/Spells 0 \/ 1/.test(await txt())) fail("Single Gate, Fire: 1 spell");
  await N.locator(".seg button", { hasText: "Dual Gate" }).click();
  if (!(await N.locator(".foot .msg").innerText()).includes("Gates 1 / 2")) fail("Dual Gate with one Gate");
  await check(".bcw", "creation dual, one Gate");
  await shot('[data-win="n"]', "4-creation-dual-one-gate");
  await N.locator(".cw-btn", { hasText: "Quick build" }).click();
  if (!/Spells 3 \/ 3/.test(await txt()) || (await N.locator(".foot .msg").innerText()).trim()) fail("Quick build");
  await step(N, "Skills"); await step(N, "Level 1");
  await N.locator(".ol-r", { hasText: "Living Stone" }).focus(); await pg.keyboard.press("Enter");
  if (!(await N.locator(".ap-title", { hasText: "Living Stone" }).isVisible()) || !(await pg.evaluate(() => document.activeElement?.textContent.includes("Living Stone")))) fail("the keyboard opens a card and keeps the focus");
  if (alone && theme === "dark") console.log("fonts loaded:", (await pg.evaluate(() => [...document.fonts].filter(f => f.status === "loaded").map(f => f.family + " " + f.style))).join(", "));
  await pg.close();
}
await b.close();
for (const [t, [r, what]] of Object.entries(low)) if (r < 99) { console.log(`lowest contrast, ${t}: ${r.toFixed(2)} (${what})`); if (r < 4.5) fail(`contrast under 4.5 in ${t}`); }
console.log(bad ? `${bad} FAILED` : alone ? "standalone: clean, no outside request" : "shots written, all checks passed");
process.exit(bad ? 1 : 0);
