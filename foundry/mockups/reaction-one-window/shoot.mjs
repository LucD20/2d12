// Screenshots of the mockup's figures: node foundry/mockups/reaction-one-window/shoot.mjs  ->  shots/<figure>-<look>-<theme>.png (deviceScaleFactor 2).
// Every figure in Modern dark; the recommended design's figures (data-all) in the four pairs. Then the whole page at 1400 px and at 390 px.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
const HERE = fileURLToPath(new URL(".", import.meta.url)), { chromium } = createRequire(import.meta.url)("playwright");
fs.rmSync(HERE + "shots", { recursive: true, force: true }); fs.mkdirSync(HERE + "shots");
const browser = await chromium.launch(), errors = [];
let n = 0;
for (const [look, theme] of [["modern", "dark"], ["modern", "light"], ["classic", "dark"], ["classic", "light"]]) {
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 });
  page.on("pageerror", e => errors.push(String(e))); page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(`file://${HERE}index.html?look=${look}&theme=${theme}`); await page.waitForSelector("body[data-ready]"); await page.waitForTimeout(300);
  const first = look === "modern" && theme === "dark";
  for (const f of await page.$$(first ? "figure[data-shot]" : "figure[data-shot][data-all]")) { await f.screenshot({ path: `${HERE}shots/${await f.getAttribute("data-shot")}-${look}-${theme}.png` }); n++; }
  if (first) await page.screenshot({ path: `${HERE}shots/page-1400.png`, fullPage: true });
  await page.close();
}
const phone = await browser.newPage({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2 });
await phone.goto(`file://${HERE}index.html`); await phone.waitForSelector("body[data-ready]"); await phone.waitForTimeout(300);
const wide = await phone.evaluate(() => document.documentElement.scrollWidth);
await phone.screenshot({ path: `${HERE}shots/page-phone.png`, fullPage: true });
await browser.close();
console.log(`${n} figures; the phone page is ${wide} px wide (390 is the screen); errors: ${errors.length ? errors.join(" | ") : "none"}`);
