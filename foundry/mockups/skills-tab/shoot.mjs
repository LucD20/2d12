// Screenshots of the standalone copies (deviceScaleFactor 1): dark and light, read and edit. node foundry/mockups/skills-tab/shoot.mjs
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const dir = process.argv.includes("--linked") ? here : path.join(here, "standalone");
const b = await chromium.launch();
for (const theme of ["dark", "light"]) {
  const pg = await b.newPage({ viewport: { width: 620, height: 900 }, deviceScaleFactor: 1 });
  pg.on("console", m => { if (m.type() === "error") console.log("console:", m.text()); });
  pg.on("pageerror", e => console.log("error:", e.message));
  pg.on("requestfailed", r => console.log("failed:", r.url()));
  pg.on("request", r => { if (!r.url().startsWith("file://" + dir) && !r.url().startsWith("data:") && dir.endsWith("standalone")) console.log("outside request:", r.url()); });
  for (const f of ["skills-A", "skills-B"]) for (const edit of [false, true]) {
    await pg.goto(`file://${dir}/${f}.html?theme=${theme}${edit ? "&edit=1" : ""}`);
    await pg.evaluate(() => document.fonts.ready);
    const over = await pg.evaluate(() => [...document.querySelectorAll(".sk-win *")].filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow === "visible" && e.clientWidth > 0 && getComputedStyle(e).display !== "inline").map(e => e.className + ":" + e.textContent.trim().slice(0, 30)).slice(0, 6));
    if (over.length && theme === "dark") console.log(f, edit ? "edit" : "read", "overflow:", over);
    await pg.screenshot({ path: `${here}/shots/${f}${edit ? "-edit" : ""}-${theme}.png`, fullPage: true });
  }
  await pg.close();
}
await b.close();
console.log("shot");
