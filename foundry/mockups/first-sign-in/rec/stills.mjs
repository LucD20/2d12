// The Look's pictures (a sheet, the HUD, a chat card, in both looks), cut from the gallery's own pages:  node stills.mjs [--theme light]
import { createRequire } from "node:module"; import { spawnSync } from "node:child_process"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { serve } from "../../../gallery/looks/serve.mjs";
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "../media"), { chromium } = createRequire(path.join(OUT, "../../../twod12/"))("playwright");
const light = process.argv.includes("light"), theme = light ? "light" : "dark", { server, base } = serve(), browser = await chromium.launch();
const JOBS = [["sheet", "sheet.html?who=aveline", 610, 1500, ".mk-win", { x: -9, y: -9, width: 348, height: 330 }], ["hud", "hud.html?s=target", 1504, 330, ".hud-main", { x: 0, y: 0, width: 262, height: 172 }]];
await Promise.all(["modern", "classic"].flatMap(look => JOBS.map(async ([name, url, w, h, sel, c]) => {
  const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 }); p.on("pageerror", e => console.log(name, look, String(e)));
  await p.goto(`${base}/${url}&look=${look}&theme=${theme}`); await p.waitForFunction(() => document.body.dataset.ready, null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(400);
  const b = await p.locator(sel).first().boundingBox(), id = `look-${name}-${look}${light ? "-light" : ""}`, png = `/tmp/claude-0/s/689487290182/scratchpad/${id}.png`;
  await p.screenshot({ path: png.replace(".png", "-full.png") }); await p.screenshot({ path: png, clip: { ...c, x: b.x + c.x, y: b.y + c.y } });
  spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", png, "-c:v", "libwebp", "-quality", "84", path.join(OUT, `${id}.webp`)]); console.log(id, b); await p.close();
})));
await browser.close(); server.close();
