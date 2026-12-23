// The mockup's pictures: every design in every state, both looks (Modern, Classic), both themes (dark, light), at 2x; one overview per design
// (its states stacked, Modern dark at the left, Classic dark at the right); the screen with the top strip gone beside today's.
//   node shoot.mjs   (from this folder; about 40 s)   -> shots/<design>-<state>-<look>-<theme>.jpg, shots/overview-<design>.jpg, shots/overview-screen.jpg
// Adapted from foundry/gallery/looks/shoot.mjs: it prints every text under 4.5:1, every label cut in the pane, two hairlines in a row, and a block
// of the pane that overflows its box. Needs Playwright and its Chromium.
import fs from "node:fs";
import { createRequire } from "node:module";
import { serve, HERE } from "./serve.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const LOOKS = ["modern", "classic"], THEMES = ["dark", "light"];
const only = process.argv[2];   // "A" | "B" | "C" | "screen": draw one group only
fs.mkdirSync(`${HERE}/shots`, { recursive: true });
// every visible text: its color (with its ancestors' opacity) and the boxes its words fill (gallery/looks/shoot.mjs)
const texts = sel => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
  const rgba = c => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const out = [];
  for (const e of document.querySelectorAll(sel)) {
    const nodes = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()); if (!nodes.length || !e.getClientRects().length) continue;
    const cs = getComputedStyle(e); if (cs.visibility === "hidden") continue;
    { const r0 = e.getBoundingClientRect(), top = document.elementFromPoint(r0.left + r0.width / 2, r0.top + r0.height / 2); if (r0.width < 2 || r0.height < 2 || (top && !top.contains(e) && !e.contains(top) && r0.top >= 0 && r0.bottom <= innerHeight)) continue; }
    { const r0 = e.getBoundingClientRect(); let cut = false; for (let x = e.parentElement; x && x !== document.body && !cut; x = x.parentElement) { const s = getComputedStyle(x); if (s.overflow !== "visible" || s.clipPath !== "none") { const q = x.getBoundingClientRect(); if (r0.bottom <= q.top + 1 || r0.top >= q.bottom - 1 || r0.right <= q.left + 1 || r0.left >= q.right - 1 || q.height < 2) cut = true; } if (Number(s.opacity) === 0) cut = true; } if (cut) continue; }
    let op = 1; for (let x = e; x && x !== document.body; x = x.parentElement) op *= Number(getComputedStyle(x).opacity);
    if (op === 0) continue;
    let col = rgba(cs.color); col[3] *= op; const rects = [];
    const bw = e.closest(".hb-bw"); if (bw) { const bar = bw.closest(".hb-bar"), end = bar.querySelector(":scope > i").getBoundingClientRect().right, r0 = e.getBoundingClientRect(), bs = getComputedStyle(bar); col = rgba(bs.getPropertyValue((r0.left + r0.right) / 2 < end ? "--ui-btn-ink-light" : "--ui-ink").trim()); }
    for (const n of nodes) { const r = document.createRange(); r.selectNodeContents(n); for (const b of r.getClientRects()) if (b.width > 1 && b.height > 1) rects.push([b.left + scrollX, b.top + scrollY + b.height * 0.2, b.width, b.height * 0.6]); }
    if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).textOverflow === "ellipsis") continue;
    if (rects.length) out.push({ col, rects, text: nodes.map(n => n.textContent.trim()).join(" ").slice(0, 30), el: `${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).join(".") : ""}`, off: !!e.closest(".off, :disabled, .hb-st.no, .defeated"), px: parseFloat(cs.fontSize) });
  }
  return out;
};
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
// the pane's own checks: a label cut (an ellipsis or a clipped word), two hairlines in a row, a block taller than its box
const paneChecks = () => {
  const out = [], pane = document.querySelector(".h3-init"); if (!pane) return out;
  const vis = c => c && c !== "rgba(0, 0, 0, 0)" && c !== "transparent";
  for (const e of pane.querySelectorAll("*")) {
    const cs = getComputedStyle(e); if (cs.display === "none") continue;
    if (e.scrollWidth > e.clientWidth + 1 && cs.overflowX !== "visible" && cs.overflowX !== "auto") out.push(`cut: ${e.className} "${e.textContent.trim().slice(0, 24)}"`);
    if (e.scrollHeight > e.clientHeight + 1 && cs.overflowY !== "auto" && cs.overflowY !== "scroll" && cs.overflowY !== "visible") out.push(`overflows: ${e.className} ${e.scrollHeight}>${e.clientHeight}`);
    const p = e.previousElementSibling, blk = /^(block|flex|grid)$/.test(cs.display) && cs.position !== "absolute" && e.tagName !== "BUTTON" && e.tagName !== "I" && !e.closest(".tp-marks");
    if (blk && p && parseFloat(cs.borderTopWidth) > 0 && vis(cs.borderTopColor) && parseFloat(getComputedStyle(p).borderBottomWidth) > 0 && vis(getComputedStyle(p).borderBottomColor)) out.push(`double line: ${p.className} / ${e.className}`);
  }
  const head = pane.querySelector(".it-head"), tabs = document.querySelector(".h3-side .h3-rtabs");
  if (head && tabs && parseFloat(getComputedStyle(head).borderTopWidth) > 0) out.push("double line: tab bar / header");
  return out;
};
const HIDE = root => `${root} *, ${root} *::before, ${root} *::after { color: transparent !important; text-shadow: none !important; -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; } ${root} svg, ${root} img { visibility: hidden !important; } ${root} .hb-bw { background: none !important; } ${root} * { backdrop-filter: none !important; }`;

const STATES = { A: ["own", "gm", "prep", "tabs", "strip"], B: ["own", "gm", "prep", "tabs"], C: ["own", "gm", "prep", "tabs"] };
const jobs = [];
for (const d of ["A", "B", "C"]) if (!only || only === d) for (const s of STATES[d]) jobs.push({ name: `${d}-${s}`, url: `index.html?design=${d}&s=${s}`, w: 1504, h: 330, group: d });
if (!only || only === "screen") { jobs.push({ name: "screen-today", url: "index.html?design=A&s=own&strip=1", w: 1504, h: 620, group: "screen" }); jobs.push({ name: "screen-tab", url: "index.html?design=A&s=own", w: 1504, h: 620, group: "screen" }); }
const { server, base } = serve(), browser = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
const got = {}, low = [], notes = [];
for (const j of jobs) await Promise.all(THEMES.flatMap(theme => LOOKS.map(async look => {
  const pg = await browser.newPage({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: 2 }), key = `${j.name}-${look}-${theme}`;
  pg.on("pageerror", e => console.log("PAGE ERROR", key, e.message)); pg.on("response", r => { if (r.status() >= 400 && !/favicon/.test(r.url())) console.log(r.status(), r.url()); });
  await pg.goto(`${base}/${j.url}&look=${look}&theme=${theme}`); await pg.waitForFunction(() => document.body.dataset.ready === "1", null, { timeout: 30000 });
  await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(250);
  const png = await pg.screenshot({ fullPage: false });
  got[key] = png.toString("base64");
  await pg.screenshot({ path: `${HERE}/shots/${key}.jpg`, type: "jpeg", quality: 90, fullPage: false });
  for (const n of await pg.evaluate(paneChecks)) notes.push(`${key}: ${n}`);
  const list = await pg.evaluate(texts, ".twod12-hud *"); await pg.addStyleTag({ content: HIDE(".twod12-hud") });
  await pg.waitForFunction(() => getComputedStyle(document.querySelector(".twod12-hud .h3-rt-init, .twod12-hud .hb-tab")).color === "rgba(0, 0, 0, 0)"); await pg.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); await pg.waitForTimeout(150);
  const bare = (await pg.screenshot({ fullPage: false })).toString("base64");
  for (const t of (await pg.evaluate(measure, { png: bare, list, dpr: 2 })).filter(t => !t.off && t.r < 4.5)) low.push(`${key} ${t.r} "${t.text}" ${t.el}`);
  await pg.close();
})));
// the overviews: one per design, its states stacked; each row Modern dark then Classic dark, cropped to the HUD's right half (the pane in context)
for (const g of ["A", "B", "C", "screen"]) {
  const mine = jobs.filter(j => j.group === g); if (!mine.length) continue;
  const full = g === "screen", cw = full ? 1504 : 760, left = full ? 0 : 744;
  const pg = await browser.newPage({ viewport: { width: cw * 2 + 8, height: 400 }, deviceScaleFactor: 1 });
  const cell = (key, h) => `<div style="width:${cw}px;height:${h}px;overflow:hidden;position:relative"><img style="position:absolute;left:-${left}px;top:0;width:1504px" src="data:image/png;base64,${got[key]}"></div>`;
  await pg.setContent(`<body style="margin:0;background:#444;font:600 13px sans-serif;color:#eee"><div id="b" style="display:inline-grid;gap:8px;grid-template-columns:repeat(2,auto)">${mine.flatMap(j => [`<div style="grid-column:1/3;padding:2px 4px">${j.name}: Modern dark, Classic dark</div>`, cell(`${j.name}-modern-dark`, j.h), cell(`${j.name}-classic-dark`, j.h)]).join("")}</div>`);
  await pg.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
  await (await pg.$("#b")).screenshot({ path: `${HERE}/shots/overview-${g}.jpg`, type: "jpeg", quality: 86 }); await pg.close();
}
console.log("pane checks:\n  " + (notes.sort().join("\n  ") || "none"));
console.log("under 4.5:1 in Classic:\n  " + (low.filter(x => /-classic-/.test(x)).sort().join("\n  ") || "none"));
console.log("under 4.5:1 in Modern:\n  " + (low.filter(x => /-modern-/.test(x)).sort().join("\n  ") || "none"));
await browser.close(); server.close();
