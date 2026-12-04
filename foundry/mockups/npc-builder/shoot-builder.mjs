// Screenshots of the remake (builder.html), dark and light (deviceScaleFactor 1).
//   node foundry/mockups/npc-builder/shoot-builder.mjs [--standalone]   (--standalone opens standalone/builder.html and fails on any outside request)
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const alone = process.argv.includes("--standalone");
const CUSTOM = "health=56&ad=15&t2=2d6&t3=" + encodeURIComponent("2d6 + 5");
const SHOTS = [["", "1"], [CUSTOM, "2-custom"], ["rw=1&tags=Humanoid&rwT=Fi", "3-resist"], ["cv=120", "4-cv-typed"], ["rank=elite", "5-elite"], ["rank=minion", "6-minion"], ["pick=1", "7-add"]];
const b = await chromium.launch();
let bad = 0;
for (const theme of ["dark", "light"]) {
  for (const [q, tag] of SHOTS) {
    if (theme === "light" && !/^[123]/.test(tag)) continue;
    const pg = await b.newPage({ viewport: { width: 1240, height: 900 }, deviceScaleFactor: 1 });
    pg.on("console", m => { if (m.type() === "error") { bad++; console.log("console:", m.text()); } });
    pg.on("pageerror", e => { bad++; console.log("error:", e.message); });
    pg.on("request", r => { if (alone && !r.url().startsWith("file://" + here + "/standalone/builder.html") && !r.url().startsWith("data:")) { bad++; console.log("outside request:", r.url()); } });
    pg.on("requestfailed", r => { bad++; console.log("failed:", r.url()); });
    await pg.goto(`file://${here}/${alone ? "standalone/" : ""}builder.html?theme=${theme}${q ? "&" + q : ""}`);
    await pg.evaluate(() => document.fonts.ready);
    if (tag === "3-resist") {   // the add line, used as a GM would: Fire, 2, Resistance
      await pg.fill('[data-f="rwN"]', "2"); await pg.click('[data-a="rwAdd"][data-v="resist"]');
    }
    const over = await pg.evaluate(() => [...document.querySelectorAll(".win *")].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1 && !["auto", "scroll", "hidden"].includes(getComputedStyle(e).overflowX) && e.clientWidth > 0 && getComputedStyle(e).display !== "inline" && !e.matches("input, select")).map(e => e.tagName + "." + e.className + ":" + e.textContent.slice(0, 30)).slice(0, 5));
    if (over.length) console.log(q, theme, "overflow:", over);
    if (!alone) await pg.screenshot({ path: `${here}/shots/builder-${tag}-${theme}.png`, fullPage: true });
    if (alone && theme === "dark" && tag === "1") console.log("fonts loaded:", (await pg.evaluate(() => [...document.fonts].filter(f => f.status === "loaded").map(f => f.family + " " + f.style))).join(", "));
    await pg.close();
  }
}
// typing: a value off the presets lights no cell, moves the CV, and keeps the cursor in its field
if (!alone) {
  const pg = await b.newPage({ viewport: { width: 1240, height: 900 }, deviceScaleFactor: 1 });
  pg.on("pageerror", e => { bad++; console.log("error:", e.message); });
  await pg.goto(`file://${here}/builder.html`);
  const st = () => pg.evaluate(() => ({ cv: document.querySelector('[data-f="cv"]').value, lit: [...document.querySelectorAll('.cellb[data-k="health"][aria-pressed="true"]')].length, vig: document.querySelector('[data-f="vigor"]').value, res: document.querySelector('[data-f="resolve"]').value, focus: document.activeElement?.dataset?.f ?? "", plate: document.querySelector(".plate .pr span").textContent, hp: document.querySelector(".prev .rl dd").textContent }));
  console.log("start", JSON.stringify(await st()));
  await pg.fill('[data-f="health"]', "70"); console.log("health 70", JSON.stringify(await st()));
  await pg.click('.cellb[data-k="health"][data-v="2"]'); console.log("High", JSON.stringify(await st()));
  await pg.fill('[data-f="vigor"]', "50"); console.log("vigor 50", JSON.stringify(await st()));
  await pg.fill('[data-f="cv"]', "140"); await pg.click('[data-f="arms"]'); console.log("cv 140", JSON.stringify(await st()), "reset shown:", await pg.isVisible('[data-a="cvAuto"]'));
  await pg.click('[data-a="cvAuto"]'); console.log("computed", JSON.stringify(await st()));
  await pg.fill('[data-t="t2"]', "2d8"); console.log("t2 2d8", JSON.stringify(await st()), await pg.textContent('[data-o="pct-dmg"]'));
  await pg.fill('[data-f="body"]', "3"); console.log("body 3:", await pg.textContent('[data-o="attrSum"]'));
  await pg.selectOption('[data-s="tagAdd"]', "Humanoid"); await pg.click('[data-a="rank"][data-v="grunt"]'); console.log("grunt", JSON.stringify(await st()));
  await pg.close();
}
await b.close();
console.log(alone ? (bad ? "standalone: NOT clean" : "standalone: no outside request") : bad ? "errors: " + bad : "shot");
