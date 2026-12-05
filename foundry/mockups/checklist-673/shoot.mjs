// Screenshots of the mockups, dark and light (deviceScaleFactor 2), and a check that nothing is wider than its box.
//   node foundry/mockups/checklist-673/shoot.mjs
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const SHOTS = [["npc-A", ""], ["npc-A", "demo"], ["npc-B", ""], ["npc-B", "demo"], ["folk-A", ""], ["folk-B", ""], ["feature-A", ""], ["feature-A", "none"], ["feature-B", ""], ["feature-B", "none"], ["feature-B", "pick=2"]];
const b = await chromium.launch();
for (const theme of ["dark", "light"]) {
  const pg = await b.newPage({ viewport: { width: 1060, height: 900 }, deviceScaleFactor: 2 });
  pg.on("console", m => { if (m.type() === "error") console.log("console:", m.text()); });
  pg.on("pageerror", e => console.log("error:", e.message));
  pg.on("requestfailed", r => console.log("failed:", r.url()));
  for (const [f, q] of SHOTS) {
    if (theme === "light" && q) continue;
    await pg.goto(`file://${here}/${f}.html?theme=${theme}${q ? "&" + q : ""}`);
    await pg.evaluate(() => document.fonts.ready);
    const over = await pg.evaluate(() => { const w = document.querySelector(".win").getBoundingClientRect();
      return [...document.querySelectorAll(".win *")].filter(e => { const r = e.getBoundingClientRect(); if (!r.width) return false; if (r.right > w.right + 0.5) return true;
        return e.scrollWidth > e.clientWidth + 1 && !["auto", "scroll", "hidden"].includes(getComputedStyle(e).overflowX) && getComputedStyle(e).display !== "inline" && !["INPUT", "SELECT"].includes(e.tagName); })
        .map(e => e.tagName + "." + e.className + ":" + e.textContent.slice(0, 30)).slice(0, 6); });
    if (over.length) console.log(f, q, theme, "overflow:", over);
    await pg.screenshot({ path: `${here}/shots/${f}${q ? "-" + q.replace("=", "") : ""}-${theme}.png`, fullPage: true });
  }
  await pg.close();
}
await b.close();
console.log("shot");
