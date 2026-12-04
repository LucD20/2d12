// Screenshots of the four mockups, dark and light (deviceScaleFactor 1). node foundry/mockups/folk-class-sheets/shoot.mjs
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const SHOTS = [["folk-A", ""], ["folk-A", "edit=1", "edit"], ["folk-B", ""], ["folk-B", "tab=arts", "arts"], ["folk-B", "tab=numbers", "numbers"], ["class-A", ""], ["class-A", "edit=1", "edit"], ["class-B", ""], ["class-B", "tab=l4", "level4"], ["class-B", "tab=stages", "stages"], ["class-B", "tab=numbers", "numbers"]];
const b = await chromium.launch();
for (const theme of ["dark", "light"]) {
  const pg = await b.newPage({ viewport: { width: 800, height: 900 }, deviceScaleFactor: 1 });
  pg.on("console", m => { if (m.type() === "error") console.log("console:", m.text()); });
  pg.on("requestfailed", r => console.log("failed:", r.url()));
  for (const [f, q, tag] of SHOTS) {
    await pg.goto(`file://${here}/${f}.html?theme=${theme}${q ? "&" + q : ""}`);
    await pg.evaluate(() => document.fonts.ready);
    const over = await pg.evaluate(() => [...document.querySelectorAll(".win *")].filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow === "visible" && e.clientWidth > 0 && getComputedStyle(e).display !== "inline").map(e => e.className + ":" + e.textContent.slice(0, 30)).slice(0, 5));
    if (over.length && theme === "dark") console.log(f, q, "overflow:", over);
    await pg.screenshot({ path: `${here}/shots/${f}${tag ? "-" + tag : ""}-${theme}.png`, fullPage: true });
  }
  await pg.close();
}
await b.close();
console.log("shot");
