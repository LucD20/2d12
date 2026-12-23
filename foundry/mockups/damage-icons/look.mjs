// Working view, not part of the page: every icon large, and the 14 px drawing at 1x blown up 5 times, so a redraw can be judged. node look.mjs [out.png] [sets]
import { createRequire } from "node:module";
import { SETS, TYPES, sprite, use, faBoxes } from "./sets.mjs";
import { DARK, INK } from "./lib.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const out = process.argv[2] ?? "look.png", only = process.argv[3];
const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1500, height: 900 } });
const fa = await faBoxes(pg);
const sets = ["T", ...SETS.map(s => s.key)].filter(k => !only || only.includes(k));
const row = (k, sz, col, bg) => `<div class="r" style="background:${bg}">${TYPES.map(([t]) => `<span style="color:${col ? col[t] : bg === "#f4ebd8" ? "#24190f" : "#efe6d5"};width:${sz}px;height:${sz}px">${use(k, t)}</span>`).join("")}</div>`;
await pg.setContent(`<style>body{margin:8px;background:#444;font:12px sans-serif;color:#fff}.r{display:flex;gap:14px;padding:8px}.r span{display:block}.di{width:100%;height:100%;display:block}h3{margin:6px 0 2px}</style>${sprite(fa)}
${sets.map(k => `<h3>${k}</h3><div id="big-${k}">${row(k, 96, DARK, "#1f1813")}</div><div id="sm-${k}" style="display:inline-block">${row(k, 14, DARK, "#1f1813")}${row(k, 14, INK, "#f4ebd8")}${row(k, 14, null, "#f4ebd8")}</div>`).join("")}`);
await pg.screenshot({ path: out, fullPage: true });
// the small rows again, each pixel five times as large
const { default: fs } = await import("node:fs");
const zoomed = [];
for (const k of sets) { const b = await pg.locator(`#sm-${k}`).screenshot(); zoomed.push(`<div style="color:#fff;font:12px sans-serif">${k}</div><img src="data:image/png;base64,${b.toString("base64")}" style="width:${(12 * 28 + 2) * 5}px;image-rendering:pixelated;display:block">`); }
await pg.setContent(`<body style="margin:8px;background:#444">${zoomed.join("")}`);
await pg.screenshot({ path: out.replace(".png", "-14.png"), fullPage: true });
await br.close();
