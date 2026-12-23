// Photographs the page: node shoot.mjs  (frames.jpg, tally.jpg, callouts.jpg, and check shots in /tmp or the folder given)
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url), { chromium } = require("playwright");
const HERE = path.dirname(fileURLToPath(import.meta.url)), url = "file://" + path.join(HERE, "index.html");
const b = await chromium.launch(), errors = [];
async function shot(query, file, { scale = 1, quality = 82, width = 2330 } = {}) {
  const p = await b.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: scale });
  p.on("console", m => { if (m.type() === "error") errors.push(`${query}: ${m.text()}`); }); p.on("pageerror", e => errors.push(`${query}: ${e.message}`));
  await p.goto(url + query); await p.waitForSelector("body[data-ready]", { timeout: 20000 });
  await p.screenshot({ path: file, fullPage: true, type: "jpeg", quality }); await p.close();
}
await shot("?sheet=frames", path.join(HERE, "frames.jpg"), { width: 2580 });
await shot("?sheet=tally", path.join(HERE, "tally.jpg"), { scale: 2, quality: 74 });
await shot("?sheet=callouts", path.join(HERE, "callouts.jpg"), { scale: 2, quality: 74 });
console.log(errors.length ? "console errors:\n" + errors.join("\n") : "no console errors");
await b.close();
