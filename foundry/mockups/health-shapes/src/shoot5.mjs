// The two pictures of round 5, 1400 px wide at 2 pixels each, from round5.html (run build5.mjs first): ../shots/round5-nonlethal.png, ../shots/round5-icons.png.
//   node shoot5.mjs [look theme folder]   another look or theme, for a check
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url); let pw; try { pw = require("playwright"); } catch { pw = require("/opt/node22/lib/node_modules/playwright"); }
const HERE = path.dirname(fileURLToPath(import.meta.url)), [look = "classic", theme = "dark", dir = path.join(HERE, "../shots")] = process.argv.slice(2);
const browser = await pw.chromium.launch(), p = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 });
p.on("pageerror", e => { console.log("PAGE ERROR", e.message); process.exitCode = 1; });
await p.goto("file://" + path.join(HERE, "../round5.html")); await p.waitForFunction(() => document.body.dataset.ready === "1");
const shot = async (name, title, text, parts) => {
  await p.evaluate(([l, t, title, text, parts]) => { R5.set(l, t); const pg = document.querySelector(".pg"), keep = parts.map(k => pg.querySelector(`[data-part="${k}"]`)); pg.innerHTML = `<h2 style="margin:0 0 2px;font-size:24px">${title}</h2><p class="intro" style="margin:0 0 12px;max-width:none">${text}</p>`; for (const k of keep) { k.style.marginBottom = "14px"; pg.append(k); } pg.style.padding = "14px 20px 4px"; }, [look, theme, title, text, parts]);
  await p.waitForTimeout(400); const f = path.join(dir, name); await p.locator(".pg").screenshot({ path: f }); const b = await p.locator(".pg").boundingBox(); console.log(f, Math.round(b.width), "x", Math.round(b.height), Math.round(fs.statSync(f).size / 1024), "KB");
};
await shot("round5-nonlethal.png", "Nonlethal fills Grit's line", "Violet is the Nonlethal damage taken. The line's full width is full Grit, 16: when violet fills it, a creature that is Down makes Checks to stay conscious.", ["sheet", "tokens"]);
await shot("round5-icons.png", "Grit's symbol, best first", "New here: at 0 it breaks in two, as the heart and the brain do. Left out, because the game uses them: a fist (the Fists, the switch to Nonlethal) and a boot (Speed, Hindered, Immobilized).", ["icons"]);
if (process.argv[4]) for (const k of ["hud", "row", "places"]) await shot(`r5-${k}.png`, k, "", [k]);
await browser.close();
