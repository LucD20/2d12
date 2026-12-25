// Screenshots of the mockup, one a section in each look and theme, and the measured heights:
//   node foundry/mockups/compact-reactions/shoot.mjs [folder]   (default: a "shots" folder beside this file; deviceScaleFactor 2)
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";
const HERE = fileURLToPath(new URL(".", import.meta.url)), { chromium } = createRequire(import.meta.url)("playwright");
const OUT = path.resolve(process.argv[2] ?? HERE + "shots") + "/";
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch(), errors = [], meas = {};
let n = 0;
for (const [look, theme] of [["modern", "dark"], ["classic", "dark"], ["modern", "light"], ["classic", "light"]]) {
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 });
  page.on("pageerror", e => errors.push(String(e))); page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(`file://${HERE}index.html?look=${look}&theme=${theme}`); await page.waitForSelector("body[data-ready]"); await page.waitForTimeout(300);
  await page.addStyleTag({ content: ".bar { position: static; }" });
  for (const s of await page.$$("[data-shot]")) { await s.screenshot({ path: `${OUT}${await s.getAttribute("data-shot")}-${look}-${theme}.png` }); n++; }
  meas[`${look}-${theme}`] = await page.evaluate(() => ({ ...window.MEAS, cut: [...document.querySelectorAll("#twod12-stack .st-nm, #twod12-stack .st-ev, .rxk .nm, .rxk .rxl > b, .it2 .it-head, .gl2 .gl-r1")].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => `${e.className}: ${e.textContent.slice(0, 30)}`) }));
  await page.close();
}
const phone = await browser.newPage({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2 });
await phone.goto(`file://${HERE}index.html`); await phone.waitForSelector("body[data-ready]");
const wide = await phone.evaluate(() => document.documentElement.scrollWidth);
await browser.close();
const H = meas["modern-dark"].H, keys = [...new Set(Object.keys(H).map(k => k.replace(/-(today|A|B)$/, "")))];
console.log("heights, Modern dark (today / A / B):");
for (const k of keys) console.log(`  ${k.padEnd(14)} ${["today", "A", "B"].map(d => String(H[`${k}-${d}`] ?? "").padStart(4)).join(" ")}`);
for (const [k, m] of Object.entries(meas)) {
  const diff = Object.keys(H).filter(f => m.H[f] !== H[f]).map(f => `${f} ${m.H[f]}`);
  console.log(`${k}: edges ${Object.entries(m.E).map(([f, e]) => `${f} ${e.right}`).join(", ")}${k === "modern-dark" ? "" : `; heights other than Modern dark: ${diff.join(", ") || "none"}`}; text wider than its box: ${m.cut.join(" | ") || "none"}`);
}
console.log(`${n} screenshots in ${OUT}; the phone page is ${wide} px wide (390 is the screen); errors: ${errors.length ? errors.join(" | ") : "none"}`);
