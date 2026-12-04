// Screenshots of the NPC Builder mockups, dark and light (deviceScaleFactor 1), the main states of A and B.
//   node foundry/mockups/npc-builder/shoot.mjs [--standalone]   (--standalone opens standalone/ and fails on any outside request)
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const alone = process.argv.includes("--standalone");
const WALL = "health=1&damage=-1&ad=1&speed=4", EXTRA = "x=14&rw=1&tags=Humanoid";
const SHOTS = [["A", "", "1-edit"], ["A", "edit=0", "2-read"], ["A", WALL, "3-wall"], ["A", EXTRA, "4-extras"], ["A", "rank=elite", "5-elite"], ["A", "rank=minion", "6-minion"], ["A", "pick=1", "7-add"],
  ["B", "", "1-form"], ["B", WALL, "2-wall"], ["B", EXTRA, "3-extras"], ["B", "rank=elite", "4-elite"], ["B", "rank=minion", "5-minion"]];
const b = await chromium.launch();
let bad = 0;
for (const theme of ["dark", "light"]) {
  for (const [v, q, tag] of SHOTS) {
    if (theme === "light" && !/^[1234]-/.test(tag)) continue;
    const pg = await b.newPage({ viewport: { width: v === "A" ? 800 : 1240, height: 900 }, deviceScaleFactor: 1 });
    pg.on("console", m => { if (m.type() === "error") { bad++; console.log("console:", m.text()); } });
    pg.on("pageerror", e => { bad++; console.log("error:", e.message); });
    pg.on("request", r => { if (alone && !r.url().startsWith("file://" + here + "/standalone/builder-") && !r.url().startsWith("data:")) { bad++; console.log("outside request:", r.url()); } });
    pg.on("requestfailed", r => { bad++; console.log("failed:", r.url()); });
    await pg.goto(`file://${here}/${alone ? "standalone/" : ""}builder-${v}.html?theme=${theme}${q ? "&" + q : ""}`);
    await pg.evaluate(() => document.fonts.ready);
    // anything wider than its box
    const over = await pg.evaluate(() => [...document.querySelectorAll(".win *")].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1 && !["auto", "scroll", "hidden"].includes(getComputedStyle(e).overflowX) && e.clientWidth > 0 && getComputedStyle(e).display !== "inline").map(e => e.tagName + "." + e.className + ":" + e.textContent.slice(0, 30)).slice(0, 5));
    if (over.length) console.log(v, q, theme, "overflow:", over);
    if (!alone) await pg.screenshot({ path: `${here}/shots/${v}-${tag}-${theme}.png`, fullPage: true });
    if (alone && theme === "dark" && tag.startsWith("1-")) console.log(v, "fonts loaded:", (await pg.evaluate(() => [...document.fonts].filter(f => f.status === "loaded").map(f => f.family + " " + f.style))).join(", "));
    await pg.close();
  }
}
await b.close();
console.log(alone ? (bad ? "standalone: NOT clean" : "standalone: no outside request") : "shot");
