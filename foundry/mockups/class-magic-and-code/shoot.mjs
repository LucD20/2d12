// The shots: node shoot.mjs [part of a name]. Opens index.html as a file. The recommended alternatives in both looks and themes, the others in Modern dark.
import fs from "node:fs"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
const HERE = fileURLToPath(new URL(".", import.meta.url)), only = process.argv[2] ?? "", { chromium } = createRequire(import.meta.url)("playwright");
fs.mkdirSync(`${HERE}shots`, { recursive: true });
const browser = await chromium.launch();
for (const [look, theme] of [["modern", "dark"], ["modern", "light"], ["classic", "dark"], ["classic", "light"]]) {
  const page = await browser.newPage({ viewport: { width: 1660, height: 1000 }, deviceScaleFactor: 2 });
  page.on("pageerror", e => console.log("page:", e.message)); page.on("requestfailed", r => console.log("asked for and not found:", r.url().slice(0, 160)));
  await page.goto(`file://${HERE}index.html?look=${look}&theme=${theme}`); await page.evaluate(() => document.fonts.ready);
  for (const s of await page.$$(".mk-s")) {
    const id = await s.getAttribute("data-s"), first = look === "modern" && theme === "dark"; if (!id.includes(only)) continue;
    // what doesn't fit: a box wider inside than out (the text field aside)
    if (theme === "dark") for (const w of await s.evaluate(e => [...e.querySelectorAll(".window-content, .window-content *")].filter(x => x.scrollWidth > x.clientWidth + 1 && x.clientWidth > 0 && !["TEXTAREA", "INPUT", "SELECT"].includes(x.tagName) && getComputedStyle(x).display !== "inline").map(x => `${x.tagName}.${x.className} ${x.scrollWidth}>${x.clientWidth}`).slice(0, 4))) console.log(`${look} ${id}: wide: ${w}`);
    if (first || /^(magic-B|code-A|code-place)/.test(id)) await s.screenshot({ path: `${HERE}shots/${id}-${look}-${theme}.png` });
  }
  await page.close();
}
await browser.close(); console.log(`${fs.readdirSync(`${HERE}shots`).length} shots`);
