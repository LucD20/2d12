// Builds the painted-sheet mockup: css/<key>.css from variations.mjs, 2x pictures of the real sheet for each variation (shots/), the contrast of
// every text on the pixels actually behind it (contrast.json), index.html (one file, the pictures inlined) and compare.jpg. Mockup only.
//   node build.mjs [--page]      (--page: only index.html and compare.jpg, from the shots and contrast.json already there; about 15 s in full)
import fs from "node:fs";
import { createRequire } from "node:module";
import { serve, HERE } from "./serve.mjs";
import { VARIATIONS } from "./variations.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const pageOnly = process.argv.includes("--page");
for (const d of ["css", "shots"]) fs.mkdirSync(`${HERE}/${d}`, { recursive: true });
for (const v of VARIATIONS) if (v.css) fs.writeFileSync(`${HERE}/css/${v.key}.css`, `/* Mockup only: ${v.name}. Written by build.mjs from variations.mjs. */\n${v.css}\n`);

// every visible text of the sheet: its color (with its ancestors' opacity) and the boxes its words fill
const texts = () => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
  const rgba = c => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const out = [];
  for (const e of document.querySelectorAll(".mk-win .application *")) {
    const nodes = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()); if (!nodes.length || !e.getClientRects().length) continue;
    const cs = getComputedStyle(e); if (cs.visibility === "hidden") continue;
    let op = 1; for (let x = e; x && !x.classList.contains("mk-win"); x = x.parentElement) op *= Number(getComputedStyle(x).opacity);
    const col = rgba(cs.color); col[3] *= op; const rects = [];
    for (const n of nodes) { const r = document.createRange(); r.selectNodeContents(n); for (const b of r.getClientRects()) if (b.width > 1 && b.height > 1) rects.push([b.left + scrollX, b.top + scrollY + b.height * 0.2, b.width, b.height * 0.6]); }   // the middle 60% of the line: where the letters are
    if (rects.length) out.push({ col, rects, text: nodes.map(n => n.textContent.trim()).join(" ").slice(0, 30), el: `${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).join(".") : ""}`, off: !!e.closest(".off"), px: parseFloat(cs.fontSize) });
  }
  return out;
};
// in the page: the WCAG contrast of each text against each pixel under it (the same page drawn with its text hidden); the 5th percentile is kept
const measure = async ({ png, list, dpr }) => {
  const im = new Image(); im.src = "data:image/png;base64," + png; await im.decode();
  const cv = document.createElement("canvas"); cv.width = im.width; cv.height = im.height; const cx = cv.getContext("2d", { willReadFrequently: true }); cx.drawImage(im, 0, 0);
  const lin = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }, lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  return list.map(t => { const rs = [];
    for (const [x, y, w, h] of t.rects) { const X = Math.max(0, Math.round(x * dpr)), Y = Math.max(0, Math.round(y * dpr)), W = Math.min(cv.width - X, Math.round(w * dpr)), H = Math.min(cv.height - Y, Math.round(h * dpr)); if (W < 1 || H < 1) continue;
      const d = cx.getImageData(X, Y, W, H).data, a = t.col[3];
      for (let i = 0; i < d.length; i += 4) { const g = lum(d[i], d[i + 1], d[i + 2]), f = lum(t.col[0] * a + d[i] * (1 - a), t.col[1] * a + d[i + 1] * (1 - a), t.col[2] * a + d[i + 2] * (1 - a)); rs.push((Math.max(f, g) + 0.05) / (Math.min(f, g) + 0.05)); } }
    rs.sort((p, q) => p - q); return { r: Math.round((rs[Math.floor(rs.length * 0.05)] ?? 99) * 100) / 100, text: t.text, el: t.el.slice(0, 60), off: t.off, px: t.px }; });
};

let contrast = {};
if (!pageOnly) {
  const { server, base } = serve();
  const browser = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
  await Promise.all(VARIATIONS.map(async v => {
    const pg = await browser.newPage({ viewport: { width: 640, height: 1500 }, deviceScaleFactor: 2 });
    pg.on("pageerror", e => { console.log("PAGE ERROR", v.key, e.message); process.exitCode = 1; });
    pg.on("response", r => { if (r.status() >= 400) console.log(r.status(), r.url()); });
    await pg.goto(`${base}/sheet.html?v=${v.key}&theme=${v.theme}`);
    await pg.waitForFunction(() => document.body.dataset.ready === "1", null, { timeout: 30000 });
    if (await pg.$(".mk-err")) throw new Error(`${v.key}: the sheet did not draw`);
    const box = async sel => pg.evaluate(s => { const [a, b] = s.split("|").map(q => document.querySelector(q).getBoundingClientRect()), z = b ?? a; return { x: 0, y: a.top + scrollY, w: 0, h: z.bottom - a.top }; }, sel);
    const w = await pg.evaluate(() => { const r = document.querySelector(".mk-win").getBoundingClientRect(); return { x: r.left - 10, y: r.top - 10, width: r.width + 24, height: r.height + 24 }; });
    const shot = (name, clip) => pg.screenshot({ path: `${HERE}/shots/${v.key}${name}.jpg`, type: "jpeg", quality: 86, clip, fullPage: true });
    await shot("", w);
    const head = await box(".mk-win|.ps2-combat"), card = await box(".ar.open");
    await shot("-head", { x: w.x, y: w.y, width: w.width, height: head.h + 16 });
    await shot("-card", { x: w.x, y: card.y - 34, width: w.width, height: card.h + 44 });
    const list = await pg.evaluate(texts);
    await pg.addStyleTag({ content: ".mk-win *, .mk-win *::before, .mk-win *::after { color: transparent !important; text-shadow: none !important; -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; } .mk-win svg, .mk-win i.dti, .mk-win img { visibility: hidden !important; }" });
    const png = (await pg.screenshot({ type: "png", fullPage: true })).toString("base64");
    const all = (await pg.evaluate(measure, { png, list, dpr: 2 })).sort((a, b) => a.r - b.r), on = all.filter(x => !x.off);
    contrast[v.key] = { lowest: on[0], under: on.filter(x => x.r < 4.5), lowestOff: all.find(x => x.off) ?? null, texts: all.length, size: [w.width, w.height] };
    console.log(v.key, "lowest", on[0].r, JSON.stringify(on[0].text), on[0].el, "| under 4.5:", on.filter(x => x.r < 4.5).map(x => `${x.r} ${x.text}`).slice(0, 8).join("; ") || "none", "| unavailable rows:", contrast[v.key].lowestOff?.r);
    await pg.close();
  }));
  await browser.close(); server.close();
  contrast = Object.fromEntries(VARIATIONS.map(v => [v.key, contrast[v.key]]));
  fs.writeFileSync(`${HERE}/contrast.json`, JSON.stringify(contrast, null, 1));
} else contrast = JSON.parse(fs.readFileSync(`${HERE}/contrast.json`, "utf8"));

const { pageHtml, compareHtml } = await import("./page.mjs");
const img = name => `data:image/jpeg;base64,${fs.readFileSync(`${HERE}/shots/${name}.jpg`).toString("base64")}`;
const html = pageHtml({ VARIATIONS, contrast, img });
if (/<iframe|srcdoc|@import|url\((?!["']?data:)/.test(html)) throw new Error("index.html has an outside reference");
fs.writeFileSync(`${HERE}/index.html`, html);
console.log("index.html", (html.length / 1048576).toFixed(2), "MB");
{ const browser = await chromium.launch(), pg = await browser.newPage({ viewport: { width: 2420, height: 1000 }, deviceScaleFactor: 1 });
  await pg.setContent(compareHtml({ VARIATIONS, img }));
  await pg.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth));
  await pg.screenshot({ path: `${HERE}/compare.jpg`, type: "jpeg", quality: 85, fullPage: true });
  const p2 = await browser.newPage({ viewport: { width: 390, height: 800 } }); await p2.setContent(html); const wide = await p2.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  await browser.close(); console.log("compare.jpg", Math.round(fs.statSync(`${HERE}/compare.jpg`).size / 1024), "KB; scrolls sideways at 390 px:", wide); }
