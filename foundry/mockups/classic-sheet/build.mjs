// Builds the Classic mockup: css/classic.css, 2x pictures of the real sheet (Today and Classic, dark and light), of one real chat card (Smite after its
// roll, the card gallery's page) and of the HUD (hud3's as-built page), the contrast of every text on the pixels behind it, index.html and compare.jpg.
//   node build.mjs [--page]      (about 15 s; --page: only index.html and compare.jpg from what is already there). Mockup only.
import fs from "node:fs";
import { createRequire } from "node:module";
import { serve, HERE } from "./serve.mjs";
import { SHEET, CHAT, HUD } from "./classic.mjs";
import { STATS, STAT_ORDER, svgOf } from "./icons.mjs";
import { sizes, diff } from "./hudsize.mjs";
import { STAT_SYM } from "../../twod12/module/statsyms.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const pageOnly = process.argv.includes("--page");
for (const d of ["css", "shots"]) fs.mkdirSync(`${HERE}/${d}`, { recursive: true });
fs.writeFileSync(`${HERE}/css/classic.css`, SHEET); fs.writeFileSync(`${HERE}/css/classic-chat.css`, CHAT); fs.writeFileSync(`${HERE}/css/classic-hud.css`, HUD);
const LOOKS = ["today", "classic"], THEMES = ["dark", "light"], KEYS = THEMES.flatMap(t => LOOKS.map(l => `${l}-${t}`));
const STATES = ["ask", "entries", "target", "strip"];
// Modern is shown with the Solid symbols Lucas chose (../modern-symbols/css/s.css), their pictures read from that folder
const SOLID = base => fs.readFileSync(`${HERE}/../modern-symbols/css/s.css`, "utf8").replace(/\.\.\/icons\//g, `${base}/../modern-symbols/icons/`);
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
    if (op === 0) continue;
    let col = rgba(cs.color); col[3] *= op; const rects = [];
    // the HUD's pool bars write their words with a clipped gradient (hud.css .hb-bw): light ink over the liquid, the page's ink past it
    const bw = e.closest(".hb-bw"); if (bw) { const bar = bw.closest(".hb-bar"), end = bar.querySelector(":scope > i").getBoundingClientRect().right, r0 = e.getBoundingClientRect(), bs = getComputedStyle(bar); col = rgba(bs.getPropertyValue((r0.left + r0.right) / 2 < end ? "--ui-btn-ink-light" : "--ui-ink").trim()); }
    for (const n of nodes) { const r = document.createRange(); r.selectNodeContents(n); for (const b of r.getClientRects()) if (b.width > 1 && b.height > 1) rects.push([b.left + scrollX, b.top + scrollY + b.height * 0.2, b.width, b.height * 0.6]); }   // the middle 60% of the line: where the letters are
    if (rects.length) out.push({ col, rects, text: nodes.map(n => n.textContent.trim()).join(" ").slice(0, 30), el: `${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).join(".") : ""}`, off: !!e.closest(".off, :disabled, .hb-st.no"), px: parseFloat(cs.fontSize) });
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

const HIDE = root => `${root} *, ${root} *::before, ${root} *::after { color: transparent !important; text-shadow: none !important; -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; } ${root} svg, ${root} i.dti, ${root} img, ${root} .cc-die { visibility: hidden !important; } ${root} .hb-bw { background: none !important; } ${root} * { backdrop-filter: none !important; }`;
let info = {};
if (!pageOnly) {
  const { server, base } = serve(), root = base.replace("/foundry/mockups/classic-sheet", "");
  const browser = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
  const open = async (url, vw, vh, ready) => { const pg = await browser.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: 2 });
    pg.on("pageerror", e => { console.log("PAGE ERROR", url, e.message); }); pg.on("response", r => { if (r.status() >= 400 && !/favicon/.test(r.url())) console.log(r.status(), r.url()); });
    await pg.goto(url); if (ready) await pg.waitForFunction(() => document.body.dataset.ready === "1", null, { timeout: 30000 }); else await pg.waitForTimeout(2500); await pg.evaluate(() => document.fonts.ready); return pg; };
  const contrastOf = async (pg, sel, hideRoot) => { const list = await pg.evaluate(texts, sel); await pg.addStyleTag({ content: HIDE(hideRoot) });
    await pg.waitForTimeout(120); const shot = await pg.screenshot({ type: "png", fullPage: true }); const png = shot.toString("base64"); const all = (await pg.evaluate(measure, { png, list, dpr: 2 })).sort((a, b) => a.r - b.r), on = all.filter(x => !x.off);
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
      const fit = await pg.evaluate(() => { const l = document.querySelector(".ps2-stats .ps2-l.grid"), kids = [...l.children].map(e => e.getBoundingClientRect()); return { rows: new Set(kids.map(r => Math.round(r.top))).size, w: Math.round(l.getBoundingClientRect().width), used: Math.round(Math.max(...kids.map(r => r.right)) - Math.min(...kids.map(r => r.left))), text: l.textContent.replace(/\s+/g, " ").trim() }; });
      const blank = await pg.evaluate(() => ({ fa: [...new Set([...document.querySelectorAll(".mk-win i[class*='fa-']:not(.fa-x)")].filter(e => e.getClientRects().length).map(e => [...e.classList].filter(c => c.startsWith("fa-") && !/^fa-(solid|regular)$/.test(c)).join(".")))], img: [...document.querySelectorAll(".mk-win img")].filter(e => e.getClientRects().length && (e.naturalWidth < 2 || /^data:image\/svg\+xml,%3Csvg xmlns=%22http/.test(e.src))).map(e => e.className || e.parentElement.className) }));
      info[key] = { fit, blank, ...(await contrastOf(pg, ".mk-win .application *", ".mk-win")), size: [w.width, w.height], h: { content, hdr: hdr[2], plate: plate[2], stats: stats[2], tiles: tiles[2], combat: combat[2], tabs: tabs[2], list: scroll[2] } }; await pg.close(); })(),
    (async () => { const pg = await open(`${root}/foundry/gallery/gallery.html?theme=${theme}&wrap=chat&face=result&from=${SMITE}&to=${SMITE + 1}`, 520, 500, true);
      if (look === "classic") await pg.addStyleTag({ content: CHAT }); else await pg.addStyleTag({ content: SOLID(base) });
      await pg.addStyleTag({ content: ".gal-name { display: none; } #chat-log { list-style: none; } #chat-log li { list-style: none; }" });
      const c = await rectOf(pg, "#chat-log", 10); await jpg(pg, `chat-${key}`, c);
      info[`chat-${key}`] = { ...(await contrastOf(pg, "#chat-log *", "#chat-log")), size: [c.width, c.height] }; await pg.close(); })(),
    ...STATES.map(st => (async () => { const pg = await open(`${base}/hud.html?v=${look}&theme=${theme}&s=${st}`, 1504, 330, true);
      if (st === "ask") await pg.hover(".hb-col:nth-child(2) .hb-ln");   // a hovered line shows its cost buttons (hud.css: the stamps show on a hover)
      const c = await rectOf(pg, ".twod12-hud", 6), k = `hud-${st}-${key}`;
      await jpg(pg, k, c);
      if (st !== "strip") { await jpg(pg, `hudL-${st}-${key}`, { ...c, width: 560 }); await jpg(pg, `hudR-${st}-${key}`, { ...c, x: c.x + c.width - 392, width: 392 }); }
      if (st === "ask") await jpg(pg, `marks-${key}`, await rectOf(pg, "#twod12-carousel .tp-list", 4));
      const sz = await sizes(pg);
      info[k] = { ...(await contrastOf(pg, ".twod12-hud *", ".twod12-hud")), size: [c.width, c.height], sz }; await pg.close(); })())
  ]; })));
  // the HUD's boxes, Modern against Classic: what moved or changed size, and any text cut
  info.hudSize = Object.fromEntries(THEMES.flatMap(t => STATES.map(st => { const d = diff(info[`hud-${st}-today-${t}`].sz, info[`hud-${st}-classic-${t}`].sz); return [`${st}-${t}`, d]; })));
  for (const k of Object.keys(info)) delete info[k].sz;
  for (const [k, d] of Object.entries(info.hudSize)) console.log("HUD boxes", k, "moved or resized:", d.moved.length, "| cut in Classic:", d.cut.join("; ") || "none", "| cut today:", d.cutToday.join("; ") || "none");
  // the ten stat symbols: the live line drawings and the painted ones, large and at 16 px, on the dark and the light ground
  { const pg = await browser.newPage({ viewport: { width: 760, height: 500 }, deviceScaleFactor: 2 });
    const im = (k, px) => `<img src='data:image/svg+xml,${encodeURIComponent(svgOf(k, STATS))}' width="${px}" height="${px}">`;
    const live = (k, px, col) => `<svg width="${px}" height="${px}" viewBox="0 0 24 24" style="fill:none;stroke:${col};stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round">${STAT_SYM[k].replace(/class="f"/g, `style="fill:${col};stroke:none"`)}</svg>`;
    const line = (bg, cells, gap) => `<div style="background:${bg};padding:8px 12px;display:flex;gap:${gap}px;align-items:center">${cells.join("")}</div>`;
    const block = (bg, col) => line(bg, STAT_ORDER.map(k => live(k, 44, col)), 22) + line(bg, STAT_ORDER.map(k => im(k, 44)), 22) + line(bg, [...STAT_ORDER.map(k => live(k, 14, col)), "<span style='width:30px'></span>", ...STAT_ORDER.map(k => im(k, 16))], 12);
    await pg.setContent(`<body style="margin:0"><div id="b" style="display:inline-block">${block("#1f1813", "#efe6d5")}${block("#efe6d5", "#2a1c10")}</div></body>`);
    await pg.screenshot({ path: `${HERE}/shots/stats.png`, clip: await rectOf(pg, "#b") }); await pg.close(); }
  await browser.close(); server.close();
  info = Object.fromEntries(Object.keys(info).sort().map(k => [k, info[k]]));
  fs.writeFileSync(`${HERE}/contrast.json`, JSON.stringify(info, null, 1));
  for (const k of Object.keys(info)) if (info[k].lowest) console.log(k, info[k].texts, "lowest", info[k].lowest.r, JSON.stringify(info[k].lowest.text), info[k].lowest.el, "| under 4.5:", info[k].under.map(x => `${x.r} ${x.text}`).slice(0, 8).join("; ") || "none", "| unavailable:", info[k].lowestOff?.r);
  for (const t of THEMES) console.log(t, "stat row", JSON.stringify(info[`today-${t}`].fit), JSON.stringify(info[`classic-${t}`].fit), "blank", JSON.stringify(info[`classic-${t}`].blank));
  for (const t of THEMES) console.log(t, "heights", JSON.stringify(info[`today-${t}`].h), JSON.stringify(info[`classic-${t}`].h));
} else info = JSON.parse(fs.readFileSync(`${HERE}/contrast.json`, "utf8"));

const { pageHtml, compareHtml } = await import("./page.mjs");
const img = name => { const png = fs.existsSync(`${HERE}/shots/${name}.png`); return `data:image/${png ? "png" : "jpeg"};base64,${fs.readFileSync(`${HERE}/shots/${name}.${png ? "png" : "jpg"}`).toString("base64")}`; };
const html = pageHtml({ info, img, STATES });
if (/<iframe|srcdoc|@import|url\((?!["']?data:)/.test(html)) throw new Error("index.html has an outside reference");
fs.writeFileSync(`${HERE}/index.html`, html);
console.log("index.html", (html.length / 1048576).toFixed(2), "MB");
{ const browser = await chromium.launch(), pg = await browser.newPage({ viewport: { width: 2400, height: 1000 }, deviceScaleFactor: 1 });
  await pg.setContent(compareHtml({ info, img, KEYS }));
  await pg.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth));
  await pg.screenshot({ path: `${HERE}/compare.jpg`, type: "jpeg", quality: 85, fullPage: true });
  const p2 = await browser.newPage({ viewport: { width: 390, height: 800 } }); await p2.setContent(html); const wide = await p2.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  await browser.close(); console.log("compare.jpg", Math.round(fs.statSync(`${HERE}/compare.jpg`).size / 1024), "KB; scrolls sideways at 390 px:", wide); }
