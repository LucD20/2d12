// Check sheets: node sheetcheck.mjs OUT.png  -> every set large (64), real size, and real size 4x, dark and light.
import { createRequire } from "node:module";
import { SETS, KEYS, TABS, svg, todayTab } from "./sets.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const out = process.argv[2] ?? "check.png", only = process.argv[3];
const G = { dark: ["#1f1813", "#b8a589", "#d1ad62", "#efe6d5"], light: ["#f4ebd8", "#594631", "#735016", "#24190f"] };
const row = (s, g, size, zoom = 1) => `<div class="r" style="zoom:${zoom}">${KEYS.map(k => `<span style="width:${Math.max(size + 8, 30 / zoom)}px">${svg(s.id, k, "", TABS.includes(k) ? size : Math.round(size * (size > 30 ? 1 : 0.7)))}</span>`).join("")}</div>`;
const html = `<style>body{margin:0;background:#555;font:12px sans-serif}.p{padding:8px 10px;margin:6px}.r{display:flex;align-items:center;margin:4px 0}.r span{display:inline-flex;justify-content:center}svg{image-rendering:pixelated}</style>` +
  SETS.filter(s => !only || only.includes(s.id)).map(s => Object.entries(G).map(([g, [bg, ink, acc]]) => `<div class="p" style="background:${bg};color:${ink};--acc:${acc}">${s.key} ${g}${row(s, g, 64)}${row(s, g, 20)}</div>`).join("")).join("");
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1700, height: 100 } }); await p.setContent(html); await p.screenshot({ path: out, fullPage: true });
// the real size, 4 times larger (pixels kept)
const z = `<style>body{margin:0;background:#555}.p{padding:4px 6px}.r{display:flex;gap:6px}</style>` + SETS.filter(s => !only || only.includes(s.id)).map(s => Object.entries(G).map(([g, [bg, ink, acc]]) => `<div class="p" style="background:${bg};color:${ink};--acc:${acc}"><div class="r">${KEYS.map(k => svg(s.id, k, "", TABS.includes(k) ? 20 : 14)).join("")}</div></div>`).join("")).join("");
const p2 = await b.newPage({ viewport: { width: 420, height: 100 } }); await p2.setContent(z); const small = await p2.screenshot({ fullPage: true });
const p3 = await b.newPage({ viewport: { width: 1680, height: 100 } }); await p3.setContent(`<body style="margin:0"><img style="width:1680px;image-rendering:pixelated" src="data:image/png;base64,${small.toString("base64")}">`); await p3.screenshot({ path: out.replace(".png", "-4x.png"), fullPage: true });
await b.close();
