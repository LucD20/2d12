// Working screenshots for review (not part of the page): node shoot.mjs OUTDIR
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const out = process.argv[2], url = new URL("./index.html", import.meta.url).href;
const br = await chromium.launch();
for (const [name, w, dpr] of [["d1", 1280, 1], ["d2", 1280, 2], ["m", 380, 2]]) {
  const pg = await br.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: dpr });
  await pg.goto(url); await pg.waitForTimeout(500);
  if (w < 500) console.log("wide elements:", await pg.evaluate(() => [...document.querySelectorAll("main *")].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest(".cmpw")).slice(0, 6).map(e => e.className || e.tagName)));
  for (const id of name === "m" ? ["compare", "A"] : ["compare", "T", "A", "B", "C", "D", "E"]) await pg.locator(`#${id}`).screenshot({ path: `${out}/${name}-${id}.png` });
  await pg.close();
}
await br.close();
