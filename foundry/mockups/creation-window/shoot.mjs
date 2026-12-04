// Screenshots of the creation window mockups, dark and light (deviceScaleFactor 1): every step of A, the main states of B.
//   node foundry/mockups/creation-window/shoot.mjs [--standalone]   (--standalone shoots standalone/ and fails on any outside request)
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const alone = process.argv.includes("--standalone");
const SHOTS = [["create-A", "step=0", "1-folk"], ["create-A", "step=0&folk=human", "1-folk-human"], ["create-A", "step=1", "2-class"], ["create-A", "step=2", "3-level1"], ["create-A", "step=3", "4-skills"], ["create-A", "step=4", "5-summary"],
  ["create-A", "step=2&cls=sorcerer", "3-level1-sorcerer"],
  ["create-B", "", "1-top"], ["create-B", "folk=human", "1-top-human"], ["create-B", "at=s-class", "2-class"], ["create-B", "at=s-l1", "3-level1"], ["create-B", "at=s-skills", "4-skills"]];
const b = await chromium.launch();
let bad = 0;
for (const theme of ["dark", "light"]) {
  const pg = await b.newPage({ viewport: { width: 980, height: 900 }, deviceScaleFactor: 1 });
  pg.on("console", m => { if (m.type() === "error") { bad++; console.log("console:", m.text()); } });
  pg.on("pageerror", e => { bad++; console.log("error:", e.message); });
  pg.on("request", r => { if (alone && !r.url().startsWith("file://" + here + "/standalone/create-") && !r.url().startsWith("data:")) { bad++; console.log("outside request:", r.url()); } });
  pg.on("requestfailed", r => { bad++; console.log("failed:", r.url()); });
  for (const [f, q, tag] of SHOTS) {
    await pg.goto(`file://${here}/${alone ? "standalone/" : ""}${f}.html?theme=${theme}${q ? "&" + q : ""}`);
    await pg.evaluate(() => document.fonts.ready);
    // anything wider than its box, or a window wider than the page
    const over = await pg.evaluate(() => [...document.querySelectorAll(".win *")].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1 && !["auto", "scroll", "hidden"].includes(getComputedStyle(e).overflowX) && e.clientWidth > 0 && getComputedStyle(e).display !== "inline").map(e => e.tagName + "." + e.className + ":" + e.textContent.slice(0, 30)).slice(0, 5));
    if (over.length && theme === "dark") console.log(f, q, "overflow:", over);
    if (!alone) await pg.screenshot({ path: `${here}/shots/${f.slice(-1)}-${tag}-${theme}.png`, fullPage: true });
  }
  if (alone && theme === "dark") { const fonts = await pg.evaluate(() => [...document.fonts].filter(f => f.status === "loaded").map(f => f.family + " " + f.style)); console.log("fonts loaded:", fonts.join(", ")); }
  await pg.close();
}
await b.close();
console.log(alone ? (bad ? "standalone: NOT clean" : "standalone: no outside request") : "shot");
