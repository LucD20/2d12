// Working view, not part of the page: node look.mjs out.png
import { createRequire } from "node:module";
import F, { label } from "./set-f.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const out = process.argv[2], keys = Object.keys(F.icons);
const svg = (k, sz) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24">${F.icons[k]}</svg>`;
const row = (sz, bg) => `<div style="display:flex;gap:${sz > 30 ? 10 : 8}px;padding:8px;background:${bg}">${keys.map(k => svg(k, sz)).join("")}</div>`;
const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1700, height: 600 } });
await pg.setContent(`<body style="margin:6px;background:#444;font:11px sans-serif;color:#fff"><div style="display:flex;gap:10px;padding:0 8px">${keys.map(k => `<span style="width:72px">${label(k)}</span>`).join("")}</div>${row(72, "#1f1813")}${row(72, "#f4ebd8")}<div id="s" style="display:inline-block">${[24, 18, 16, 14].map(z => row(z, "#1f1813") + row(z, "#f4ebd8")).join("")}</div>`);
await pg.screenshot({ path: out, fullPage: true });
const b = await pg.locator("#s").screenshot();
await pg.setContent(`<body style="margin:6px;background:#444"><img src="data:image/png;base64,${b.toString("base64")}" style="width:${(20 * 32 + 16) * 2.5}px;image-rendering:pixelated">`);
await pg.screenshot({ path: out.replace(".png", "-s.png"), fullPage: true });
await br.close();
