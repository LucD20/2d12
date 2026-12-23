// Builds the light-colors mockup: css/<key>.css from variations.mjs, a 2x screenshot of the real sheet for each variation and state (shots/),
// the contrast of every text on its real ground (contrast.json), index.html (one file, the screenshots inlined) and compare.jpg.
// Mockup only: nothing here is loaded by the system.
//   node foundry/mockups/light-colors/build.mjs [--page]     (--page: only index.html and compare.jpg, from the shots and contrast.json already there)
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { serve, HERE } from "./serve.mjs";
import { VARIATIONS, cssOf } from "./variations.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const STATES = [["ap", "3 AP left, Smite open"], ["zero", "0 AP, Once per round used"]];
const pageOnly = process.argv.includes("--page");
fs.mkdirSync(`${HERE}/css`, { recursive: true }); fs.mkdirSync(`${HERE}/shots`, { recursive: true });
for (const v of VARIATIONS) if (v.tokens) fs.writeFileSync(`${HERE}/css/${v.key}.css`, cssOf(v));

// WCAG contrast of every visible text of the sheet: its color, with the opacity of its ancestors, on the ground actually behind it.
// A ground with a gradient (a wash) counts at each of its colors; the lowest is kept.
const audit = () => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
  const rgba = c => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (f, b) => [0, 1, 2].map(i => f[i] * f[3] + b[i] * (1 - f[3]));
  const lum = c => { const [r, g, b] = c.map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  // a gradient's parts: [{ c, at }] (at: 0 to 1, or null when not written)
  const stops = img => { const out = []; let depth = 0, cur = ""; const body = img.slice(img.indexOf("(") + 1, img.lastIndexOf(")"));
    for (const ch of body) { if (ch === "(") depth++; if (ch === ")") depth--; if (ch === "," && !depth) { out.push(cur); cur = ""; } else cur += ch; } out.push(cur);
    return out.map(s => s.trim()).filter(s => /^(rgb|oklab|color|#|oklch|hsl)/.test(s)).map(s => { const m = s.match(/\s+([\d.]+)%$/); return { c: rgba(m ? s.slice(0, m.index) : s), at: m ? Number(m[1]) / 100 : null }; }); };
  // the ground behind e's left edge (a wash is strongest at the left, so that is where its words have the least contrast)
  const ground = e => { const chain = []; for (let x = e; x && !x.classList.contains("mk-win"); x = x.parentElement) chain.push(x);
    const ex = e.getBoundingClientRect().left; let bg = [255, 255, 255];
    for (const x of chain.reverse()) { const cs = getComputedStyle(x), c = rgba(cs.backgroundColor); if (c[3]) bg = over(c, bg);
      if (/^linear-gradient\(90deg/.test(cs.backgroundImage)) { const st = stops(cs.backgroundImage); if (st.length === 2) { const r = x.getBoundingClientRect(), end = st[1].at ?? 1, t = Math.max(0, Math.min(1, (ex - r.left) / (r.width * end || 1)));
        const a = st[0].c, b = st[1].c, mix = [0, 1, 2, 3].map(i => a[i] + (b[i] - a[i]) * t); bg = over(mix, bg); } } }
    return bg; };
  const out = [];
  for (const e of document.querySelectorAll(".mk-win .window-content *")) {
    const text = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(" ").trim();
    if (!text || !e.getClientRects().length) continue;
    const cs = getComputedStyle(e); if (cs.visibility === "hidden") continue;
    let op = 1; for (let x = e; x && !x.classList.contains("mk-win"); x = x.parentElement) op *= Number(getComputedStyle(x).opacity);
    const col = rgba(cs.color); col[3] *= op;
    const g = ground(e), low = ratio(over(col, g), g);
    const cls = [...e.classList].join("."), row = e.closest(".ps2-oa.off, .ps2-bx.off"), band = e.closest('.ps2-band[class*="wh-"]');
    const kind = row ? "unavailable row" : band ? "heading on a wash" : e.closest(".ps2-st") ? "stamp" : "text";
    out.push({ r: Math.round(low * 100) / 100, kind, text: text.slice(0, 28), el: `${e.tagName.toLowerCase()}${cls ? "." + cls : ""}`, in: (e.parentElement.className || "").toString().slice(0, 40), op: Math.round(op * 100) / 100, px: parseFloat(cs.fontSize) });
  }
  return out;
};

let contrast = {};
if (!pageOnly) {
  const { server, base } = serve();
  const browser = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });   // the scrollbar is one of the things compared
  const pg = await browser.newPage({ viewport: { width: 600, height: 1500 }, deviceScaleFactor: 2 });
  pg.on("pageerror", e => { console.log("PAGE ERROR", e.message); process.exitCode = 1; });
  pg.on("response", r => { if (r.status() >= 400) console.log(r.status(), r.url()); });
  for (const v of VARIATIONS) {
    const all = [];
    for (const [s] of STATES) {
      await pg.goto(`${base}/sheet.html?v=${v.key}&state=${s}`);
      await pg.waitForFunction(() => document.body.dataset.ready === "1", null, { timeout: 30000 });
      if (await pg.$(".mk-err")) throw new Error(`${v.key} ${s}: the sheet did not draw`);
      await (await pg.$(".mk-win")).screenshot({ path: `${HERE}/shots/${v.key}-${s}.jpg`, type: "jpeg", quality: 82 });
      all.push(...(await pg.evaluate(audit)).map(x => ({ ...x, state: s })));
    }
    all.sort((a, b) => a.r - b.r);
    const lowOf = k => all.find(x => x.kind === k) ?? null;
    contrast[v.key] = { lowest: all[0], under: all.filter(x => x.r < 4.5), heading: lowOf("heading on a wash"), unavailable: lowOf("unavailable row"), stamp: lowOf("stamp"),
      mute: all.filter(x => x.kind === "text" && /ps2-q|ps2-fq|ps2-bgh|ps2-l1|ps-upd/.test(x.el + " " + x.in))[0] ?? null };
    console.log(v.key, "lowest", all[0].r, all[0].text, `(${all[0].el}, ${all[0].state})`, "| under 4.5:", contrast[v.key].under.length);
  }
  await browser.close(); server.close();
  fs.writeFileSync(`${HERE}/contrast.json`, JSON.stringify(contrast, null, 1));
} else contrast = JSON.parse(fs.readFileSync(`${HERE}/contrast.json`, "utf8"));

const { pageHtml, compareHtml } = await import("./page.mjs");
const img = (k, s) => `data:image/jpeg;base64,${fs.readFileSync(`${HERE}/shots/${k}-${s}.jpg`).toString("base64")}`;
const html = pageHtml({ VARIATIONS, STATES, contrast, img });
if (/<iframe|srcdoc|@import|url\((?!["']?data:)/.test(html)) throw new Error("index.html has an outside reference");
fs.writeFileSync(`${HERE}/index.html`, html);
console.log("index.html", (html.length / 1048576).toFixed(2), "MB");
// compare.jpg: every variation side by side, both states
{
  const browser = await chromium.launch();
  const pg = await browser.newPage({ viewport: { width: 6 * 560 + 40, height: 1000 }, deviceScaleFactor: 1 });
  await pg.setContent(compareHtml({ VARIATIONS, STATES, img }));
  await pg.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth));
  await pg.screenshot({ path: `${HERE}/compare.jpg`, type: "jpeg", quality: 84, fullPage: true });
  await browser.close();
  console.log("compare.jpg", Math.round(fs.statSync(`${HERE}/compare.jpg`).size / 1024), "KB");
}
