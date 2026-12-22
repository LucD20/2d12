// A contact sheet for checking the drawings: every symbol at 64 px and 18 px on both grounds, at 1x and 2x, plus each one's box and ink.
//   node look.mjs [outdir]
import fs from "node:fs";
import { createRequire } from "node:module";
import { CODES, NAMES, TREATS, svg, uri } from "./sets.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const out = process.argv[2] ?? "."; fs.mkdirSync(out, { recursive: true });
const sheet = g => `<div class="g ${g}">${TREATS.map(t => `<div class="row"><b>${t.name}</b>${CODES.map(c => `<span class="cell"><img class="big" src="${uri(svg(c, t.key, g))}"><span class="sm"><img src="${uri(svg(c, t.key, g))}"><img class="s16" src="${uri(svg(c, t.key, g))}"></span><em>${NAMES[c].slice(0, 6)}</em></span>`).join("")}</div>`).join("")}</div>`;
const html = `<style>body{margin:0;font:12px sans-serif}.g{padding:10px}.dark{background:#16110e;color:#cbb}.light{background:#f4ebd8;color:#432}.row{display:flex;align-items:center;gap:6px;margin:4px 0}.row b{width:60px}
.cell{display:flex;flex-direction:column;align-items:center;width:76px}.big{width:64px;height:64px;outline:1px dotted #8885}.sm img{width:18px;height:18px;margin:3px}.sm .s16{width:16px;height:16px}em{font-size:10px}</style>${sheet("dark")}${sheet("light")}`;
const browser = await chromium.launch();
await Promise.all([1, 2].map(async k => { const pg = await browser.newPage({ viewport: { width: 1230, height: 600 }, deviceScaleFactor: k }); await pg.setContent(html); await pg.screenshot({ path: `${out}/look-${k}x.png`, fullPage: true }); }));
// box and ink: nothing may touch the 24 box's edge; the ink (covered share of the box) shows which symbols are heavy or light
const pg = await browser.newPage(); 
const rows = await pg.evaluate(async list => { const res = [];
  for (const [id, src] of list) { const im = new Image(); im.src = src; await im.decode(); const cv = document.createElement("canvas"); cv.width = cv.height = 96; const cx = cv.getContext("2d"); cx.drawImage(im, 0, 0, 96, 96);
    const d = cx.getImageData(0, 0, 96, 96).data; let x0 = 96, y0 = 96, x1 = 0, y1 = 0, ink = 0;
    for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) { const a = d[(y * 96 + x) * 4 + 3]; if (a > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } ink += a / 255; }
    res.push([id, [x0 / 4, y0 / 4, (x1 + 1) / 4, (y1 + 1) / 4], Math.round(ink / 92.16)]); }
  return res; }, TREATS.flatMap(t => CODES.map(c => [`${t.key} ${c}`, uri(svg(c, t.key, "dark"))])));
for (const [id, b, ink] of rows) console.log(id.padEnd(5), b.map(x => String(x).padStart(5)).join(" "), String(ink).padStart(3) + "%", b[0] < 0.5 || b[1] < 0.5 || b[2] > 23.5 || b[3] > 23.5 ? "  << at the edge" : "");
await browser.close();
