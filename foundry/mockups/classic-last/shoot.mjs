// Shoots the eight groups in both looks and both themes, pairs Modern with Classic in shots/<group>-<theme>.jpg, and writes shots/report.txt:
// text under 4.5:1 and boxes whose size differs between the looks. Adapted from gallery/looks/rest/shoot.mjs (the same reading and measuring).
//   cd foundry/twod12 && node ../mockups/classic-last/shoot.mjs [g1 g3 ...]
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
import { serve, HERE, REPO } from "./serve.mjs";
const { chromium } = createRequire(path.join(REPO, "foundry/twod12/"))("playwright");
const GROUPS = { g1: ["creation", 900, "cols"], g2: ["initiative", 1010, "cols"], g3: ["logs", 890, "cols"], g4: ["tools", 990, "cols"], g5: ["builders", 1010, "cols"], g6: ["card", 940, "cols"], g7: ["chat", 980, "cols"], g8: ["reactions", 990, "cols"] };
const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(GROUPS), SHOTS = path.join(HERE, "shots"); fs.mkdirSync(SHOTS, { recursive: true });
const HIDE = "*, *::before, *::after { color: transparent !important; text-shadow: none !important; -webkit-text-fill-color: transparent !important; } img, svg { visibility: hidden !important; }";
/** Each text node's color, box and place in the page; and each element's size by its path. */
const read = () => { const texts = [], boxes = {}, path = e => { const a = []; for (; e && e.id !== "page"; e = e.parentElement) a.unshift(`${e.tagName.toLowerCase()}${e.classList.length ? "." + [...e.classList].filter(c => !/^theme-|^themed$/.test(c)).join(".") : ""}:${[...(e.parentElement?.children ?? [])].indexOf(e)}`); return a.join(">"); };
  const w = document.createTreeWalker(document.getElementById("page"), NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) { const e = n.parentElement, t = n.textContent.trim(); if (!t || e.closest(".mk-cap, .mk-cap2, .off, :disabled, [disabled], .rd-sr, .autodia")) continue; const cs = getComputedStyle(e); if (cs.visibility === "hidden" || Number(cs.opacity) === 0) continue;
    let op = 1; for (let x = e; x; x = x.parentElement) op *= Number(getComputedStyle(x).opacity); if (op < 0.99) continue;   // a dimmed state (acted, down, passed) is dim on purpose
    const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue;
    let cut = false; for (let x = e; x && x.id !== "page" && !cut; x = x.parentElement) { if (getComputedStyle(x).overflow === "visible") continue; const o = x.getBoundingClientRect(); cut = b.left < o.left - 1 || b.right > o.right + 1 || b.top < o.top - 1 || b.bottom > o.bottom + 1; } if (cut) continue;   // cut by a scrolling box: not on screen
    const c = cs.color.match(/[\d.]+/g).map(Number); if (c.length > 3 && c[3] < 0.99) continue;
    texts.push({ t: t.slice(0, 28), c: c.slice(0, 3), x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height, at: path(e).split(">").slice(-3).join(">").slice(-90), s: e.closest(".mk-s")?.dataset.s }); }
  for (const e of document.querySelectorAll("#page .mk-box *")) { const b = e.getBoundingClientRect(); boxes[path(e)] = `${Math.round(b.width)}x${Math.round(b.height)}`; }
  return { texts, boxes }; };
const { server, base } = serve(), browser = await chromium.launch(), report = [];
async function one(g, theme, look) {
  const [, width] = GROUPS[g], pg = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 2 }), errs = [];
  pg.on("pageerror", e => errs.push(e.message)); pg.on("response", r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push(`${r.status()} ${r.url()}`); });
  await pg.goto(`${base}/${g}.html?look=${look}&theme=${theme}`); await pg.waitForFunction(() => document.body.dataset.ready === "1", null, { timeout: 30000 }); await pg.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; scroll-behavior: auto !important; }" }); await pg.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => (i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r; })))])); await pg.waitForTimeout(700);
  for (let i = 0; i < 2; i++) await pg.setViewportSize({ width, height: await pg.evaluate(() => document.documentElement.scrollHeight) });   // one layout for the reading and both pictures (a full-page shot resizes the window, which moves what is sized by it)
  await pg.waitForTimeout(150);
  await pg.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode().catch(() => {}))]));
  // read, picture, read again: a page that moved in between is read anew (the numbers of a moved page are false)
  let shot, bare, texts, boxes;
  for (let i = 0; i < 5; i++) {
    shot = (await pg.screenshot({ fullPage: true })).toString("base64"); ({ texts, boxes } = await pg.evaluate(read));
    const tag = await pg.addStyleTag({ content: HIDE }); bare = (await pg.screenshot({ fullPage: true })).toString("base64"); await tag.evaluate(e => e.remove());
    const again = await pg.evaluate(read), at = x => JSON.stringify(x.map(k => [Math.round(k.x), Math.round(k.y)]));
    if (at(again.texts) === at(texts)) break; await pg.waitForTimeout(200);
  }
  await pg.setViewportSize({ width: 200, height: 200 }); await pg.setContent("<body></body>");
  const low = await pg.evaluate(measure, { bare, texts }); await pg.close();
  return { shot, boxes, low, errs };
}
/** In a page: the 5th percentile of the WCAG ratio between a text's color and each pixel behind it. */
const measure = async ({ bare, texts }) => { const img = new Image(); img.src = `data:image/png;base64,${bare}`; await img.decode(); const cv = new OffscreenCanvas(img.width, img.height), cx = cv.getContext("2d", { willReadFrequently: true }); cx.drawImage(img, 0, 0);
  const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); }, low = [];
  for (const t of texts) { const x0 = Math.max(0, Math.floor(t.x * 2)), y0 = Math.max(0, Math.floor((t.y + t.h * 0.18) * 2)), w = Math.min(img.width - x0, Math.ceil(t.w * 2)), h = Math.min(img.height - y0, Math.ceil(t.h * 0.64 * 2));   // the glyphs' band of the line box, not the rule under it if (w < 1 || h < 1) continue;
    const d = cx.getImageData(x0, y0, w, h).data, rs = []; for (let i = 0; i < d.length; i += 16) rs.push(ratio(t.c, [d[i], d[i + 1], d[i + 2]]));
    rs.sort((a, b) => a - b); const r = rs[Math.floor(rs.length * 0.05)]; if (r < 4.5) low.push(`${r.toFixed(2)} "${t.t}" [${t.s}] ${t.at}`); }
  return low; };
const jobs = want.flatMap(g => ["dark", "light"].flatMap(theme => ["modern", "classic"].map(look => ({ g, theme, look }))));
const res = {}, queue = [...jobs];   // six at a time; a low contrast counts only when a second run finds it too (a page half drawn under load reads false)
await Promise.all(Array.from({ length: 6 }, async () => { for (let j; (j = queue.shift());) {
  const r = await one(j.g, j.theme, j.look); if (r.low.length) { const two = await one(j.g, j.theme, j.look); r.low = r.low.filter(l => two.low.includes(l)); if (r.low.length === 0) r.shot = two.shot; }
  res[`${j.g}-${j.theme}-${j.look}`] = r; } }));
for (const g of want) for (const theme of ["dark", "light"]) {
  const m = res[`${g}-${theme}-modern`], c = res[`${g}-${theme}-classic`], [name, width, lay] = GROUPS[g];
  const pg = await browser.newPage({ viewport: { width: lay === "rows" ? width : width * 2, height: 800 }, deviceScaleFactor: 2 }), dark = theme === "dark";
  await pg.setContent(`<body style="margin:0;background:${dark ? "#2b2f2a" : "#8d9485"};display:flex;flex-direction:${lay === "rows" ? "column" : "row"};align-items:flex-start">${[["Modern", m], ["Classic", c]].map(([t, r]) => `<div><div style="background:${dark ? "#14110c" : "#e9e2d0"};color:${dark ? "#e9dcc0" : "#2a2114"};font:700 13px/22px sans-serif;padding-left:14px">${t}</div><img style="display:block;width:${width}px" src="data:image/png;base64,${r.shot}"></div>`).join("")}</body>`);
  await pg.evaluate(() => Promise.all([...document.images].map(i => i.decode()))); await pg.screenshot({ path: path.join(SHOTS, `${name}-${theme}.jpg`), type: "jpeg", quality: 86, fullPage: true }); await pg.close();
  const diff = Object.keys(m.boxes).filter(k => c.boxes[k] !== m.boxes[k] && !/\.cc[.:>]|cc-card|\.sysmsg|\.sysline/.test(k) && !/(mk-box|mk-row|mk-chat|chat-message[^>]*|message-content|div):\d+$/.test(k))   // the chat cards of look-classic.css sections 8 and 17 have their own sizes already (--look-* tokens)
   .map(k => `${k.split(">").slice(-2).join(">").slice(-80)}: ${m.boxes[k]} -> ${c.boxes[k]}`);
  report.push(`== ${name} ${theme}: errors ${[...m.errs, ...c.errs].length}; contrast under 4.5 Modern ${m.low.length}, Classic ${c.low.length}; boxes differing ${diff.length}`, ...[...m.errs, ...c.errs].map(e => `  ERROR ${e}`), ...c.low.map(l => `  classic ${l}`), ...m.low.map(l => `  modern  ${l}`), ...(process.env.ALL ? diff : diff.slice(0, 12)).map(d => `  box ${d}`));
}
await browser.close(); server.close();
fs.writeFileSync(path.join(SHOTS, "report.txt"), report.join("\n") + "\n"); console.log(report.join("\n"));
