// Screenshots of the mockups (deviceScaleFactor 2) and a check that nothing is wider than the window.  node foundry/mockups/settings-redesign/shoot.mjs
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 960, height: 900 }, deviceScaleFactor: 2 });
pg.on("console", m => { if (m.type() === "error") console.log("console:", m.text()); });
pg.on("pageerror", e => console.log("error:", e.message));
pg.on("requestfailed", r => console.log("failed:", r.url()));
for (const f of ["A", "B", "C"]) {
  await pg.goto(`file://${here}/${f}.html`);
  await pg.evaluate(() => document.fonts.ready);
  const over = await pg.evaluate(() => { const w = document.querySelector(".win").getBoundingClientRect();
    return [...document.querySelectorAll(".win *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > w.right + 0.5; }).map(e => e.tagName + "." + e.className).slice(0, 6); });
  if (over.length) console.log(f, "overflow:", over);
  await pg.screenshot({ path: `${here}/${f}.png`, fullPage: true });
}
await b.close();
console.log("shot");
