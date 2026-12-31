// Round 6 (Lucas, 2026-12-31: the bars are not readable; symbols, words, Grit's color): builds ../round6.html, one file with no network. The drawing is
// round6-shape.js, the page round6.js and round6.css; round6-live.mjs takes the pictures of the game's own sheet, HUD and Turn order. The game's files are only read.
//   node foundry/mockups/health-shapes/src/build6.mjs && node foundry/mockups/health-shapes/src/shoot6.mjs
import fs from "node:fs";
import path from "node:path";
import { HERE, SYS, chromium, symbols, gallery, setBars, rowSymbols } from "./round6-live.mjs";
const rd = f => fs.readFileSync(path.join(HERE, f), "utf8"), uri = (b, t) => `data:${t};base64,${b.toString("base64")}`, shape = rd("round6-shape.js"); (0, eval)(shape);
const browser = await chromium.launch(), art = await symbols(browser, globalThis.H6.GRIT), G = gallery(browser, shape, art), PIC = {}, PICS = {};
const tool = await browser.newPage();   // makes the webp files
const webp = (buf, type, { w = 0, h = 0, crop = null, q = 0.9 } = {}) => tool.evaluate(async ([u, w, h, crop, q]) => { const i = new Image(); i.src = u; await i.decode(); const [x, y, cw, ch] = crop ?? [0, 0, i.width, i.height], c = document.createElement("canvas"); c.width = w || cw; c.height = h || ch; const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(i, x, y, cw, ch, 0, 0, c.width, c.height); return c.toDataURL("image/webp", q); }, [uri(buf, type), w, h, crop, q]);
const keep = async (key, buf) => { PIC[key] = { src: await webp(buf, "image/png"), w: Math.round(buf.readUInt32BE(16) / 2), h: Math.round(buf.readUInt32BE(20) / 2) }; };
const clip = (p, first, last, pad = 0) => p.evaluate(([a, b, d]) => { const r = document.querySelector(a).getBoundingClientRect(), s = b ? [...document.querySelectorAll(b[0])][b[1]].getBoundingClientRect() : r; const x = Math.min(r.left, s.left) - d, y = Math.min(r.top, s.top) - d; return { x, y, width: Math.max(r.right, s.right) + d - x, height: Math.max(r.bottom, s.bottom) + d - y }; }, [first, last, pad]);
const HURT = "14 22 16 16 12 12 0", ZERO = "0 22 9 16 7 12 5", jobs = [], S = "sheet.html?who=aveline";
for (const look of ["classic", "modern"]) {
  jobs.push(async () => { const p = await G.open(S, "", { look }); for (const [n, h] of [["hurt", HURT], ["zero", ZERO]]) { await setBars(p, [h]); await p.waitForTimeout(150); const r = await clip(p, "twod12-health", null); await keep(`today-${n}-${look}`, await p.screenshot({ clip: { x: r.x - 2, y: r.y - 2, width: r.width + 4, height: r.height + 4 } })); } await p.close(); });
  for (const o of ["", "A", "B", "C"]) {
    for (const theme of ["dark", "light"]) jobs.push(async () => { const p = await G.open(S, o, { look, theme }); await setBars(p, [theme === "dark" ? HURT : ZERO]); await p.waitForTimeout(200); const r = await p.evaluate(n => { const a = document.querySelector(".ps2-plate").getBoundingClientRect(), b = document.querySelectorAll(".ps2-stats > *")[n].getBoundingClientRect(); return { x: a.left, y: a.top, width: a.width, height: Math.floor(b.top) - 1 - a.top }; }, theme === "dark" ? 3 : 2); await keep(`sheet-${o}-${look}-${theme}`, await p.screenshot({ clip: r })); await p.close(); });
    jobs.push(async () => { const p = await G.open("hud.html?s=ask", o, { look }); await setBars(p, [ZERO]); await p.waitForTimeout(200); await keep(`hud-${o}-${look}`, await p.screenshot({ clip: await clip(p, ".h3-id", null, 1) })); await p.close(); });
    jobs.push(async () => { const p = await G.open("hud.html?s=strip", o, { look }); await setBars(p, ["120 120 120 120 120 120 0", "14 22 16 16 0 12 16"]); await p.waitForTimeout(200); await keep(`strip-${o}-${look}`, await p.screenshot({ clip: await clip(p, ".hb-pc", [".hb-pc", 1], 3) })); await p.close(); });
    jobs.push(async () => { const p = await G.open("tracker.html?s=gm", o, { look }); if (o === "A" || o === "C") await rowSymbols(p, look, "dark", "G2"); await p.waitForTimeout(200); const r = await clip(p, ".it-row", [".it-row", 2]); await keep(`track-${o}-${look}`, await p.screenshot({ clip: { ...r, width: Math.min(r.width, 292) } })); await p.close(); });
  }
}
const T = { ".png": "image/png", ".webp": "image/webp" };
jobs.push(async () => { for (const [k, f] of [["aveline", "pcs/aveline.png"], ["durgan", "pcs/durgan.png"], ["kaela", "pcs/kaela.webp"], ["sylwen", "pcs/sylwen.webp"], ["orc", "npcs/orc-warrior.png"], ["ogre", "npcs/ogre-chieftain.png"]]) PICS[k] = await webp(fs.readFileSync(path.join(SYS, "art", f)), T[path.extname(f)], { w: 256, h: 256 }); });
let grass; jobs.push(async () => { grass = await webp(fs.readFileSync(path.join(SYS, "art/scenes/pyre-on-the-hill.webp")), "image/webp", { crop: [120, 640, 640, 420], q: 0.8 }); });
await Promise.all(jobs.map(j => j()));
G.close();
// today's token picture, from the game's own file
let mod = fs.readFileSync(path.join(SYS, "module/healthshape.mjs"), "utf8"); mod = mod.slice(0, mod.indexOf("/* ------------------------------------------------------------------ The element */")).replace(/^const ICONS = .*$/m, 'const ICONS = "";').replace(/^export /gm, "");
const font = (n, f) => `@font-face { font-family: "${n}"; src: url("${uri(fs.readFileSync(path.join(SYS, "fonts", f)), "font/woff2")}") format("woff2"); font-weight: 200 900; }`;
const html = ZOOM => `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Health bars, round 6</title>\n<style>\n${font("Source Sans 3", "source-sans-3.woff2")}\n${font("Source Serif 4", "source-serif-4.woff2")}\n:root { --grass: url("${grass}"); }\n${rd("round6.css")}</style>\n</head>\n<body>\n<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="deutan"><feColorMatrix values=".367322 .860646 -.227968 0 0 .280085 .672501 .047413 0 0 -.01182 .04294 .968881 0 0 0 0 0 1 0"/></filter></svg>\n<div class="pg"></div>\n<script type="module">\n${`globalThis.ART6 = ${JSON.stringify(art)};\n${shape}\nconst TODAY = (() => { ${mod}\nreturn { mapSvg }; })();\nconst PIC = ${JSON.stringify(PIC)}, PICS = ${JSON.stringify(PICS)}, ZOOM = ${JSON.stringify(ZOOM)};\n${rd("round6.js")}`.replace(/<\/script/g, "<\\/script")}\n</script>\n</body>\n</html>\n`;
// tokens at one pixel each, as his screen shows them; then the page with them in it
const out = path.join(HERE, "../round6.html"), ZOOM = {}; fs.writeFileSync(out, html({}));
const p = await browser.newPage({ viewport: { width: 400, height: 300 }, deviceScaleFactor: 1 }); p.on("pageerror", e => { console.log("PAGE ERROR", e.message, e.stack?.slice(0,300)); process.exitCode = 1; });
await p.goto(`file://${out}`); await p.waitForFunction(() => document.body.dataset.ready === "1");
const shots = ["classic", "modern"].flatMap(k => [...["", "A", "B", "C"].map(o => [o, k, ""]), ...["A", "B", "C"].map(o => [o, k, "1"])]).concat(["A", "B", "C"].map(o => [o, "classic", "50"]));
for (const [o, k, n] of shots) { const s = n === "50" ? 50 : 64; await p.evaluate(([o, k, n, s]) => { document.body.innerHTML = `<div style="width:${s + 8}px;height:${s + 20}px;padding:5px 4px;background:#8e8e8e">${R6.tokenOf(o, k, n)}</div>`; }, [o, k, n, s]); await p.waitForTimeout(60); ZOOM[`${o}|${k}|${n}`] = uri(await p.screenshot({ clip: { x: 0, y: 0, width: s + 8, height: s + 20 } }), "image/png"); }
fs.writeFileSync(out, html(ZOOM)); await browser.close();
console.log("round6.html", Math.round(fs.statSync(out).size / 1024), "KB");
