// Both looks side by side, dark and light, from the live code (v0.0.926): the PC sheet, an NPC sheet, one chat card, the HUD's four states.
//   node ../gallery/looks/shoot.mjs   (from foundry/twod12; about 20 s)
// Run it for every change of layout, of a sheet, the HUD or a chat card, and LOOK at shots/*.jpg (Modern at the left, Classic at the right) before a
// release. It prints every text under 4.5:1 and every HUD box that is not the same size in both looks. Needs Playwright and its Chromium.
import fs from "node:fs";
import { createRequire } from "node:module";
import { serve, HERE } from "./serve.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const LOOKS = ["modern", "classic"], THEMES = ["dark", "light"], STATES = ["ask", "held", "entries", "target", "strip", "order", "glance", "orderparty", "area", "areaself", "areacone"];
fs.mkdirSync(`${HERE}/shots`, { recursive: true });
const DATA = `${HERE}/../data.json`, SMITE = fs.existsSync(DATA) ? JSON.parse(fs.readFileSync(DATA, "utf8")).cards.findIndex(c => c.name === "Smite") : -1;
if (SMITE < 0) console.log("no gallery/data.json: the chat card is skipped (node tools/gallery/data.mjs)");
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
    if (rects.length && !e.closest(".autodia")) out.push({ col, rects, text: nodes.map(n => n.textContent.trim()).join(" ").slice(0, 30), el: `${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).join(".") : ""}`, off: !!e.closest(".off, :disabled, .hb-st.no"), px: parseFloat(cs.fontSize) });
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
const { server, base } = serve(), browser = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
const jobs = [["pc", "sheet.html?who=aveline", 610, 1500, ".mk-win", ".mk-win .application *"], ["npc", "sheet.html?who=orc", 610, 1500, ".mk-win", ".mk-win .application *"],
  ...STATES.map(s => [`hud-${s}`, `hud.html?s=${s}`, 1504, 330, "body", ".twod12-hud *"]),
  ...["gm", "prep"].map(s => [`tracker-${s}`, `tracker.html?s=${s}`, 780, 700, "#board", ".twod12-ctw *"]),   // v0.0.963: the Combat tab, docked and popped out
  ...(SMITE >= 0 ? [["chat", `../gallery.html?wrap=chat&face=result&from=${SMITE}&to=${SMITE + 1}`, 520, 500, "#chat-log", "#chat-log *"]] : [])];
const got = {}, low = [];
await Promise.all(jobs.flatMap(([name, url, w, h, box, sel]) => THEMES.flatMap(theme => LOOKS.map(async look => {
  const pg = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 }), key = `${name}-${theme}-${look}`;
  pg.on("pageerror", e => console.log("PAGE ERROR", key, e.message)); pg.on("response", r => { if (r.status() >= 400 && !/favicon/.test(r.url())) console.log(r.status(), r.url()); });
  await pg.goto(`${base}/${url}&look=${look}&theme=${theme}`); await pg.waitForFunction(() => document.body.dataset.ready === "1", null, { timeout: 30000 });
  if (name === "chat") { await pg.evaluate(l => document.documentElement.classList.toggle("look-classic", l === "classic"), look); await pg.addStyleTag({ content: ".gal-name { display: none; } #chat-log, #chat-log li { list-style: none; }" }); }
  await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(250);
  if (await pg.$(".mk-err")) console.log(key, "DID NOT DRAW:", (await pg.textContent(".mk-err")).slice(0, 400));
  if (name === "hud-ask") await pg.hover(".hb-col:nth-child(2) .hb-ln");
  const clip = await pg.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(), p = s === "body" ? 0 : 12; return { x: Math.max(0, r.left + scrollX - p), y: Math.max(0, r.top + scrollY - p), width: r.width + 2 * p, height: r.height + 2 * p }; }, box);
  const boxes = name.startsWith("hud") ? await pg.evaluate(() => [...document.querySelectorAll(".twod12-hud button, .twod12-hud .hb-bar, .twod12-hud .h3-mc, .twod12-hud .hb-col, .twod12-hud .h3-side, .twod12-hud .hb-pc, .twod12-hud .hb-por")].map(e => { const r = e.getBoundingClientRect(); return [e.className, Math.round(r.width), Math.round(r.height), e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible"]; })) : null;
  got[key] = { png: (await pg.screenshot({ clip, fullPage: true })).toString("base64"), boxes };
  const list = await pg.evaluate(texts, sel); await pg.addStyleTag({ content: HIDE(sel.split(" ")[0]) }); await pg.waitForTimeout(120);
  const png = (await pg.screenshot({ fullPage: true })).toString("base64");
  for (const t of (await pg.evaluate(measure, { png, list, dpr: 2 })).filter(t => !t.off && t.r < 4.5)) low.push(`${key} ${t.r} "${t.text}" ${t.el}`);
  await pg.close();
}))));
for (const [name] of jobs) { const tall = name.startsWith("hud");
  const pg = await browser.newPage({ viewport: { width: 1504, height: 400 }, deviceScaleFactor: 1 });
  await pg.setContent(`<body style="margin:0;background:#444"><div id="b" style="display:inline-grid;gap:8px;grid-template-columns:repeat(${tall ? 1 : 4},auto)">${THEMES.flatMap(t => LOOKS.map(l => `<img style="width:${tall ? 1504 : 600}px" src="data:image/png;base64,${got[`${name}-${t}-${l}`].png}">`)).join("")}</div>`);
  await pg.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
  await (await pg.$("#b")).screenshot({ path: `${HERE}/shots/${name}.jpg`, type: "jpeg", quality: 88 }); await pg.close();
  if (tall) for (const t of THEMES) { const [a, b] = LOOKS.map(l => got[`${name}-${t}-${l}`].boxes); const d = b.filter((x, i) => !a[i] || x[1] !== a[i][1] || x[2] !== a[i][2]), cut = b.filter((x, i) => x[3] && !a[i]?.[3]);
    console.log(name, t, "| boxes of another size in Classic:", d.map(x => `${x[0]} ${x[1]}x${x[2]}`).join("; ") || "none", "| cut only in Classic:", cut.map(x => x[0]).join("; ") || "none"); } }
console.log("under 4.5:1 in Classic:\n  " + (low.filter(x => /-classic /.test(x)).sort().join("\n  ") || "none"));
console.log("under 4.5:1 in Modern:\n  " + (low.filter(x => /-modern /.test(x)).sort().join("\n  ") || "none"));
await browser.close(); server.close();
