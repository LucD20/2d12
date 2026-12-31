// The overview of round 4: ../shots/round4-overview.png, 1400 px wide at 2 pixels each, put together from round4.html (run build4.mjs first).
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url); let pw; try { pw = require("playwright"); } catch { pw = require("/opt/node22/lib/node_modules/playwright"); }
const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = process.argv[2] ?? path.join(HERE, "../shots/round4-overview.png");
const browser = await pw.chromium.launch(), p = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 });
p.on("pageerror", e => { console.log("PAGE ERROR", e.message); process.exitCode = 1; });
await p.goto("file://" + path.join(HERE, "../round4.html")); await p.waitForFunction(() => document.body.dataset.ready === "1");
await p.addStyleTag({ content: ".bar{position:static!important}.pg [data-part]{padding:14px 20px 16px;margin:0 -20px;background:var(--ui-bg)}" });
const cut = async (look, theme, part, rows) => { await p.evaluate(([l, t, r]) => { R4.set(l, t); if (r) R4.rows(r); }, [look, theme, rows]); await p.waitForTimeout(300); return (await p.locator(`[data-part=${part}]`).screenshot()).toString("base64"); };
const L = [["Sheet size. Classic, dark", "classic", "dark", "sheet"], ["Tokens, 100 and 50 px. Classic", "classic", "dark", "tokens"], ["Sheet size. Classic, light", "classic", "light", "sheet", [2, 3, 4]], ["Sheet size. Modern, dark", "modern", "dark", "sheet", [2, 3, 4]], ["Sheet size. Modern, light", "modern", "light", "sheet", [2, 3, 4]], ["Tokens, 100 and 50 px. Modern", "modern", "dark", "tokens"], ["In place, real size. Classic, dark", "classic", "dark", "places"], ["The crack of an emptied box: Vigor 17, Resolve 11, Grit 13", "classic", "dark", "crack"]];
let html = ""; for (const [t, ...a] of L) html += `<h2>${t}</h2><img src="data:image/png;base64,${await cut(...a)}">`;
await p.evaluate(h => { R4.set("classic", "dark"); document.body.innerHTML = `<div id="all">${h}</div>`; }, `<h1>Health, round 4: Nonlethal beside Grit</h1><p>The tally counts how much of the damage taken is Nonlethal. It is read against Grit's full value, 16, not against the Grit that is left.</p>${html}`);
await p.addStyleTag({ content: "#all{width:1400px;padding:16px 0 20px;background:var(--ui-bg)}#all h1{margin:0 20px;font:700 25px/1.2 var(--ui-font-display);color:var(--ui-gold)}#all p{margin:4px 20px 0;font-size:16px}#all h2{margin:18px 20px 4px;padding-top:12px;border-top:1px solid var(--ui-rule-gold);font:700 19px/1.25 var(--ui-font-display);color:var(--ui-ink)}#all img{display:block;width:1400px}" });
await p.evaluate(() => Promise.all([...document.images].map(i => i.decode()))); await p.locator("#all").screenshot({ path: OUT });
console.log(OUT, Math.round(fs.statSync(OUT).size / 1024), "KB"); await browser.close();
