// The mockup's pictures, at 2x.   node shoot.mjs [compare|A|B|C|gm]   (from this folder; about a minute for all)
//   compare.png                       today's tab, the HUD's Order tab, then A, B, C docked and popped out (the GM mid-fight; Modern, dark)
//   shots/<A|B|C>-states.png          every state of a design (Modern, dark)
//   shots/<A|B|C>-gm-<look>-<theme>.png   the GM's view, docked and popped out, in the four look and theme pairs
// It prints, per picture: a label cut short, a block taller than its box, two rules in a row, and every text under 4.5:1.
import fs from "node:fs";
import { createRequire } from "node:module";
import { serve, HERE } from "./serve.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const only = process.argv[2];
fs.mkdirSync(`${HERE}/shots`, { recursive: true });
const jobs = [];
if (!only || only === "compare") jobs.push(["compare.png", "board=compare"]);
for (const d of ["A", "B", "C"]) {
  if (!only || only === d) jobs.push([`shots/${d}-states.png`, `board=states&design=${d}`]);
  if (!only || only === d || only === "gm") for (const look of ["modern", "classic"]) for (const theme of ["dark", "light"]) jobs.push([`shots/${d}-gm-${look}-${theme}.png`, `board=gm&design=${d}&look=${look}&theme=${theme}`]);
}
// the tracker's own checks
const checks = () => {
  const out = new Set(), vis = c => c && c !== "rgba(0, 0, 0, 0)" && c !== "transparent";
  for (const ct of document.querySelectorAll(".twod12-ct")) {
    const where = `${ct.className.match(/d[ABC]/)?.[0]} ${Math.round(ct.getBoundingClientRect().width)}px`;
    for (const e of ct.querySelectorAll("*")) {
      const cs = getComputedStyle(e); if (cs.display === "none" || !e.getClientRects().length) continue;
      if (e.scrollWidth > e.clientWidth + 1 && cs.overflowX !== "visible" && cs.overflowX !== "auto") out.add(`cut (${where}): ${String(e.className).slice(0, 30)} "${e.textContent.trim().slice(0, 28)}"`);
      if (e.scrollHeight > e.clientHeight + 1 && cs.overflowY === "hidden") out.add(`overflows (${where}): ${String(e.className).slice(0, 30)} ${e.scrollHeight}>${e.clientHeight}`);
      const r = e.getBoundingClientRect(), box = ct.getBoundingClientRect();
      if (r.right > box.right + 1 && !e.closest(".ct-menu")) out.add(`past the right edge (${where}): ${String(e.className).slice(0, 30)}`);
      const p = e.previousElementSibling, blk = /^(block|flex|grid)$/.test(cs.display) && cs.position !== "absolute";
      if (blk && p && parseFloat(cs.borderTopWidth) > 0 && vis(cs.borderTopColor) && parseFloat(getComputedStyle(p).borderBottomWidth) > 0 && vis(getComputedStyle(p).borderBottomColor) && Math.abs(p.getBoundingClientRect().bottom - r.top) < 2) out.add(`double line (${where}): ${p.className} / ${e.className}`);
    }
  }
  return [...out];
};
// every visible text in a tracker with its color (ancestors' opacity counted) and its boxes; measured against the picture with the text hidden
const texts = () => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
  const rgba = c => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const out = [];
  for (const e of document.querySelectorAll(".twod12-ct *")) {
    const nodes = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()); if (!nodes.length || !e.getClientRects().length) continue;
    let clip = false; for (let x = e.parentElement; x && !x.classList.contains("twod12-ctw"); x = x.parentElement) { if (getComputedStyle(x).overflowY === "auto") { const q = x.getBoundingClientRect(), r0 = e.getBoundingClientRect(); if (r0.bottom > q.bottom || r0.top < q.top) clip = true; } }
    if (clip) continue;
    const r0 = e.getBoundingClientRect(), top = document.elementFromPoint(r0.left + r0.width / 2, r0.top + r0.height / 2); if (top && !top.contains(e) && !e.contains(top)) continue;
    let op = 1; for (let x = e; x && x !== document.body; x = x.parentElement) op *= Number(getComputedStyle(x).opacity);
    const col = rgba(getComputedStyle(e).color); col[3] *= op; const rects = [];
    for (const n of nodes) { const r = document.createRange(); r.selectNodeContents(n); for (const b of r.getClientRects()) if (b.width > 1 && b.height > 1) rects.push([b.left + scrollX, b.top + scrollY + b.height * 0.2, b.width, b.height * 0.6]); }
    if (rects.length) out.push({ col, rects, text: nodes.map(n => n.textContent.trim()).join(" ").slice(0, 26), el: String(e.className).slice(0, 26), off: !!e.closest(":disabled, .defeated, .acted, .gmhid"), w: Math.round(e.closest(".twod12-ct").getBoundingClientRect().width) });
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
      for (let i = 0; i < d.length; i += 16) { const g = lum(d[i], d[i + 1], d[i + 2]), f = lum(t.col[0] * a + d[i] * (1 - a), t.col[1] * a + d[i + 1] * (1 - a), t.col[2] * a + d[i + 2] * (1 - a)); rs.push((Math.max(f, g) + 0.05) / (Math.min(f, g) + 0.05)); } }
    rs.sort((p, q) => p - q); return { r: Math.round((rs[Math.floor(rs.length * 0.05)] ?? 99) * 100) / 100, text: t.text, el: t.el, off: t.off, w: t.w }; });
};
const HIDE = ".twod12-ct *, .twod12-ct *::before, .twod12-ct *::after { color: transparent !important; text-shadow: none !important; -webkit-text-fill-color: transparent !important; }";
const { server, base } = serve();
const browser = await chromium.launch();
const one = async ([file, query]) => {
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 });
  page.on("pageerror", e => console.log(`ERROR ${file}: ${e.message}`));
  await page.goto(`${base}/view.html?${query}`); await page.waitForSelector("body[data-ready]", { timeout: 20000 });
  const size = await page.evaluate(() => { const b = document.querySelector(".mk-board").getBoundingClientRect(); return { width: Math.ceil(b.right + 18), height: Math.ceil(b.bottom + 18) }; });
  await page.setViewportSize(size);
  await page.screenshot({ path: `${HERE}/${file}`, fullPage: true });
  const notes = await page.evaluate(checks);
  const list = await page.evaluate(texts);
  const st = await page.addStyleTag({ content: HIDE });
  const png = (await page.screenshot({ fullPage: true })).toString("base64");
  await st.evaluate(e => e.remove());
  const low = (await page.evaluate(measure, { png, list, dpr: 2 })).filter(t => t.r < 4.5 && !t.off);
  const seen = new Set(); for (const t of low) { const k = `${t.el}|${t.text}`; if (!seen.has(k)) { seen.add(k); notes.push(`contrast ${t.r} (${t.w}px): ${t.el} "${t.text}"`); } }
  console.log(`${file}  ${size.width}x${size.height}${notes.length ? "\n  " + notes.join("\n  ") : "  ok"}`);
  await page.close();
};
for (let i = 0; i < jobs.length; i += 4) await Promise.all(jobs.slice(i, i + 4).map(one));
await browser.close(); server.close();
