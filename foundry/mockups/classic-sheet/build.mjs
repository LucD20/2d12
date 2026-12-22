// Builds the Classic mockup: css/classic.css, 2x pictures of the real sheet (Today and Classic, dark and light), of one real chat card (Smite after its
// roll, the card gallery's page) and of the HUD (hud3's as-built page), the contrast of every text on the pixels behind it, index.html and compare.jpg.
//   node build.mjs [--page]      (about 15 s; --page: only index.html and compare.jpg from what is already there). Mockup only.
import fs from "node:fs";
import { createRequire } from "node:module";
import { serve, HERE } from "./serve.mjs";
import { SHEET, CHAT, HUD } from "./classic.mjs";
import { BODY, BODY_PICK, svgOf } from "./icons.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const pageOnly = process.argv.includes("--page");
for (const d of ["css", "shots"]) fs.mkdirSync(`${HERE}/${d}`, { recursive: true });
fs.writeFileSync(`${HERE}/css/classic.css`, SHEET); fs.writeFileSync(`${HERE}/css/classic-chat.css`, CHAT); fs.writeFileSync(`${HERE}/css/classic-hud.css`, HUD);
const LOOKS = ["today", "classic"], THEMES = ["dark", "light"], KEYS = THEMES.flatMap(t => LOOKS.map(l => `${l}-${t}`));
const SMITE = JSON.parse(fs.readFileSync(`${HERE}/../../gallery/data.json`, "utf8")).cards.findIndex(c => c.name === "Smite");

// every visible text of the sheet: its color (with its ancestors' opacity) and the boxes its words fill
const texts = sel => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
  const rgba = c => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const out = [];
  for (const e of document.querySelectorAll(sel)) {
    const nodes = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()); if (!nodes.length || !e.getClientRects().length) continue;
    const cs = getComputedStyle(e); if (cs.visibility === "hidden") continue;
    { const r0 = e.getBoundingClientRect(), top = document.elementFromPoint(r0.left + r0.width / 2, r0.top + r0.height / 2); if (r0.width < 2 || r0.height < 2 || (top && !top.contains(e) && !e.contains(top) && r0.top >= 0 && r0.bottom <= innerHeight)) continue; }   // clipped away or covered (a folded breakdown, a screen reader's word)
    { const r0 = e.getBoundingClientRect(); let cut = false; for (let x = e.parentElement; x && x !== document.body && !cut; x = x.parentElement) { const s = getComputedStyle(x); if (s.overflow !== "visible" || s.clipPath !== "none") { const q = x.getBoundingClientRect(); if (r0.bottom <= q.top + 1 || r0.top >= q.bottom - 1 || r0.right <= q.left + 1 || r0.left >= q.right - 1 || q.height < 2) cut = true; } if (Number(s.opacity) === 0) cut = true; } if (cut) continue; }
    let op = 1; for (let x = e; x && x !== document.body; x = x.parentElement) op *= Number(getComputedStyle(x).opacity);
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

const HIDE = root => `${root} *, ${root} *::before, ${root} *::after { color: transparent !important; text-shadow: none !important; -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; } ${root} svg, ${root} i.dti, ${root} img, ${root} .cc-die { visibility: hidden !important; }`;
let info = {};
if (!pageOnly) {
  const { server, base } = serve(), root = base.replace("/foundry/mockups/classic-sheet", "");
  const browser = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
  const open = async (url, vw, vh, ready) => { const pg = await browser.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: 2 });
    pg.on("pageerror", e => { console.log("PAGE ERROR", url, e.message); }); pg.on("response", r => { if (r.status() >= 400 && !/favicon/.test(r.url())) console.log(r.status(), r.url()); });
    await pg.goto(url); if (ready) await pg.waitForFunction(() => document.body.dataset.ready === "1", null, { timeout: 30000 }); else await pg.waitForTimeout(2500); await pg.evaluate(() => document.fonts.ready); return pg; };
  const contrastOf = async (pg, sel, hideRoot) => { const list = await pg.evaluate(texts, sel); await pg.addStyleTag({ content: HIDE(hideRoot) });
    const png = (await pg.screenshot({ type: "png", fullPage: true })).toString("base64"); const all = (await pg.evaluate(measure, { png, list, dpr: 2 })).sort((a, b) => a.r - b.r), on = all.filter(x => !x.off);
    return { lowest: on[0], under: on.filter(x => x.r < 4.5), lowestOff: all.find(x => x.off) ?? null, texts: all.length }; };
  const rectOf = (pg, sel, pad = 0) => pg.evaluate(([s, p]) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + scrollX - p, y: r.top + scrollY - p, width: r.width + 2 * p, height: r.height + 2 * p }; }, [sel, pad]);
  const jpg = (pg, name, clip) => pg.screenshot({ path: `${HERE}/shots/${name}.jpg`, type: "jpeg", quality: 86, clip, fullPage: true });
  await Promise.all(THEMES.flatMap(theme => LOOKS.flatMap(look => { const key = `${look}-${theme}`; return [
    (async () => { const pg = await open(`${base}/sheet.html?v=${look}&theme=${theme}`, 640, 1500, true);
      if (await pg.$(".mk-err")) throw new Error(`${key}: the sheet did not draw`);
      const w = await rectOf(pg, ".mk-win", 12), box = async s => pg.evaluate(q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY, r.height]; }, s);
      await jpg(pg, key, w);
      const combat = await box(".ps2-combat"), card = await box(".ar.open"), tiles = await box(".ps2-tiles"), stats = await box(".ps2-stats"), plate = await box(".ps2-plate"), tabs = await box(".ps-tabs"), scroll = await box(".ps-scroll > .tab.active"), hdr = await box("header.window-header"), content = await pg.evaluate(() => document.querySelector(".window-content").scrollHeight);
      await jpg(pg, `${key}-head`, { x: w.x, y: w.y, width: w.width, height: combat[1] - w.y + 8 });
      await jpg(pg, `${key}-card`, { x: w.x, y: card[0] - 34, width: w.width, height: card[2] + 44 });
      info[key] = { ...(await contrastOf(pg, ".mk-win .application *", ".mk-win")), size: [w.width, w.height], h: { content, hdr: hdr[2], plate: plate[2], stats: stats[2], tiles: tiles[2], combat: combat[2], tabs: tabs[2], list: scroll[2] } }; await pg.close(); })(),
    (async () => { const pg = await open(`${root}/foundry/gallery/gallery.html?theme=${theme}&wrap=chat&face=result&from=${SMITE}&to=${SMITE + 1}`, 520, 500, true);
      if (look === "classic") await pg.addStyleTag({ content: CHAT });
      await pg.addStyleTag({ content: ".gal-name { display: none; } #chat-log { list-style: none; } #chat-log li { list-style: none; }" });
      const c = await rectOf(pg, "#chat-log", 10); await jpg(pg, `chat-${key}`, c);
      info[`chat-${key}`] = { ...(await contrastOf(pg, "#chat-log *", "#chat-log")), size: [c.width, c.height] }; await pg.close(); })(),
    (async () => { const pg = await open(`${base}/hud.html?theme=${theme}&state=a-sylwen`, 1560, 500, false);
      if (look === "classic") await pg.addStyleTag({ content: HUD });
      const c = await rectOf(pg, ".twod12-hud .hud-main", 8); c.width = Math.min(c.width, 1180); await jpg(pg, `hud-${key}`, c); info[`hud-${key}`] = { size: [c.width, c.height] }; await pg.close(); })()
  ]; })));
  // the three candidates for Body: at 28 px and large, on the dark and the light ground
  { const pg = await browser.newPage({ viewport: { width: 900, height: 500 }, deviceScaleFactor: 2 });
    const row = (px, bg, n) => `<div style="background:${bg};padding:10px 14px;display:flex;gap:${px > 40 ? 26 : 14}px;align-items:center">${Object.keys(BODY).map(k => `<span style="width:${px}px;height:${px}px;display:block;flex:none">${svgOf(k, BODY).replace(/P-/g, `P${n}-`)}</span>`).join("")}</div>`;
    await pg.setContent(`<body style="margin:0;background:#16110e"><div id="b" style="display:inline-flex;flex-direction:column;gap:8px">${[["#1b1917", "d"], ["#efe6d5", "l"]].map(([bg, n]) => `<div style="display:flex;gap:8px;align-items:stretch">${row(28, bg, n + "s")}${row(112, bg, n + "b")}</div>`).join("")}</div></body>`);
    await pg.screenshot({ path: `${HERE}/shots/body.png`, clip: await rectOf(pg, "#b") }); await pg.close(); }
  await browser.close(); server.close();
  info = Object.fromEntries(Object.keys(info).sort().map(k => [k, info[k]]));
  fs.writeFileSync(`${HERE}/contrast.json`, JSON.stringify(info, null, 1));
  for (const k of Object.keys(info)) if (info[k].lowest) console.log(k, "lowest", info[k].lowest.r, JSON.stringify(info[k].lowest.text), info[k].lowest.el, "| under 4.5:", info[k].under.map(x => `${x.r} ${x.text}`).slice(0, 8).join("; ") || "none", "| unavailable:", info[k].lowestOff?.r);
  for (const t of THEMES) console.log(t, "heights", JSON.stringify(info[`today-${t}`].h), JSON.stringify(info[`classic-${t}`].h));
} else info = JSON.parse(fs.readFileSync(`${HERE}/contrast.json`, "utf8"));

const { pageHtml, compareHtml } = await import("./page.mjs");
const img = name => { const png = fs.existsSync(`${HERE}/shots/${name}.png`); return `data:image/${png ? "png" : "jpeg"};base64,${fs.readFileSync(`${HERE}/shots/${name}.${png ? "png" : "jpg"}`).toString("base64")}`; };
const html = pageHtml({ info, img, BODY_PICK });
if (/<iframe|srcdoc|@import|url\((?!["']?data:)/.test(html)) throw new Error("index.html has an outside reference");
fs.writeFileSync(`${HERE}/index.html`, html);
console.log("index.html", (html.length / 1048576).toFixed(2), "MB");
{ const browser = await chromium.launch(), pg = await browser.newPage({ viewport: { width: 2400, height: 1000 }, deviceScaleFactor: 1 });
  await pg.setContent(compareHtml({ info, img, KEYS }));
  await pg.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth));
  await pg.screenshot({ path: `${HERE}/compare.jpg`, type: "jpeg", quality: 85, fullPage: true });
  const p2 = await browser.newPage({ viewport: { width: 390, height: 800 } }); await p2.setContent(html); const wide = await p2.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  await browser.close(); console.log("compare.jpg", Math.round(fs.statSync(`${HERE}/compare.jpg`).size / 1024), "KB; scrolls sideways at 390 px:", wide); }
