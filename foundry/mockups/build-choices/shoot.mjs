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
for (const theme of ["dark", "light"]) {
  const pg = await b.newPage({ viewport: { width: 1180, height: 900 }, deviceScaleFactor: 2 });
  pg.on("console", m => { if (m.type() === "error") fail("console:", m.text()); });
  pg.on("pageerror", e => fail("error:", e.message));
  pg.on("request", r => { if (alone && !r.url().startsWith(url) && !r.url().startsWith("data:")) fail("outside request:", r.url()); });
  pg.on("requestfailed", r => fail("request failed:", r.url()));
  await pg.goto(`${url}?theme=${theme}`);
  await pg.evaluate(() => document.fonts.ready);
  const shot = async (sel, name) => { if (!alone) await pg.locator(sel).screenshot({ path: `${here}/shots/${name}-${theme}.png` }); };
  const check = async (sel, tag) => { for (const x of await audit(pg, sel, tag)) fail(x); };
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
  for (const w of [860, 640]) for (const lock of ["rest", "built", "new"]) {
    await set("w", w); await set("lock", lock);
    for (const s of ["Folk", "Class", "Level 1"]) {
      await step(C, s); await check(".bcw", `choices ${w} ${lock} ${s}`);
      if (lock === "rest" || (lock === "built" && s === "Level 1") || (lock === "new" && s !== "Level 1")) await shot('[data-win="c"]', `3-choices-${s.toLowerCase().replace(" ", "")}-${lock}-${w}`);
    }
  }
  await set("w", 860); await set("lock", "new"); await step(C, "Folk");
  await C.locator(".seg button", { hasText: "Mind" }).click();   // a third Attribute takes the place of the first
  if (await C.locator('.seg button[aria-pressed="true"]', { hasText: /Body|Mind|Appeal|Instinct/ }).count() !== 2) fail("the Human's two Attributes");
  await C.locator(".ol-r", { hasText: "Quick Study" }).click();
  if (!(await C.locator(".ap-title", { hasText: "Quick Study" }).isVisible())) fail("Quick Study's card");
  await set("lock", "rest"); await step(C, "Level 1");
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
console.log(bad ? `${bad} FAILED` : alone ? "standalone: clean, no outside request" : "shots written, all checks passed");
process.exit(bad ? 1 : 0);
