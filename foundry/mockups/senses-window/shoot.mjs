// node foundry/mockups/senses-window/shoot.mjs  writes shot.png (dark) and shot-light.png, 2x
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1260, height: 900 }, deviceScaleFactor: 2 });
pg.on("console", m => { if (m.type() === "error") console.log("console:", m.text()); });
pg.on("requestfailed", r => console.log("failed:", r.url()));
for (const [t, f] of [["dark", "shot.png"], ["light", "shot-light.png"]]) {
  await pg.goto(`file://${here}/index.html?theme=${t}`);
  await pg.evaluate(() => document.fonts.ready);
  const over = await pg.evaluate(() => [...document.querySelectorAll(".win")].flatMap(w => { const R = w.getBoundingClientRect(); return [...w.querySelectorAll("*")].filter(e => e.getBoundingClientRect().right > R.right + 0.5).map(e => e.tagName + "." + e.className); }).slice(0, 6));
  if (over.length) console.log(t, "overflow:", over);
  await pg.screenshot({ path: path.join(here, f), fullPage: true });
}
await b.close();
console.log("shot");
