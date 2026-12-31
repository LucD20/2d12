// The Rally symbols' pictures as data addresses, and the gallery's own pages (foundry/gallery/looks) with an option's symbols in them. The game's files are only read.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { serve, REPO } from "../../../gallery/looks/serve.mjs";
const require = createRequire(import.meta.url); let pw; try { pw = require("playwright"); } catch { pw = require("/opt/node22/lib/node_modules/playwright"); }
export const chromium = pw.chromium, HERE = path.dirname(fileURLToPath(import.meta.url)), SYS = path.join(REPO, "foundry/twod12");
(0, eval)(fs.readFileSync(path.join(HERE, "symbols.js"), "utf8"));
const RP = globalThis.RP, svgUri = s => `data:image/svg+xml;base64,${Buffer.from(s).toString("base64")}`;
export const PICKS = [["R1", "banner"], ["R2", "sprout"], ["R3", "horn"], ["R4", "flame"]], DROPPED = ["sunrise", "fist", "arrow", "wing", "laurel"];
export const SIZE = 14, GAP = 1;
const BR = { dark: "#d1ad62", light: "#735016", classic: ["#a87b30", "#e8c878", "#5c4116"] };   // the sheet's symbols' own bronze (.sym-b)
export const COLORS = {
  K1: { dark: "#57b862", light: "#256d39", classic: ["#4aa356", "#b4efae", "#22592c"], b: BR },   // icons/health/grit-*.svg
  K2: { dark: "#8fd69b", light: "#234d27", classic: ["#7cc98a", "#e4fbe3", "#3b7a49"], b: BR },   // --s-good, the Rally window's green today
  K3: { dark: "#d1ad62", light: "#735016", classic: ["#b98a32", "#f3d586", "#674811"], b: { dark: "#ece3cf", light: "#2a241d", classic: ["#8a5a34", "#c08a5c", "#4b2c16"] } }
};
const OFF = { dark: { bed: "#0f0b08", line: "#7d6c52" }, light: { bed: "#e2d3b1", line: "#9b8560" }, "classic-dark": { bed: "#060504", line: "#75592a" }, "classic-light": { bed: "#d3c096", line: "#8a7040" } };
const draw = (k, look, theme, K) => { const c = COLORS[K], cl = look === "classic";
  return { on: cl ? RP.classic(k, { c: c.classic, b: c.b.classic, k: "#1a130a" }) : RP.modern(k, { c: c[theme], b: c.b[theme] }),
    off: RP.seat(k, OFF[cl ? `classic-${theme}` : theme]),
    go: cl ? RP.going(k, { bed: "#0f0b08", line: "#e8c878", c: c.classic[0], k: "#1a130a" }) : RP.going(k, { bed: theme === "dark" ? "#0f0b08" : "#f7efdc", line: theme === "dark" ? "#e8c36c" : "#7a5418", c: c[theme] }) }; };
/** Every picture, cropped to one square per symbol and look (its three states share it, so nothing jumps when one is spent): art[k][look][theme][K] = { on, off, go } */
export async function pictures(browser) {
  const p = await browser.newPage(), art = {};
  const ink = svg => p.evaluate(async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement("canvas"); c.width = c.height = 640; const g = c.getContext("2d"); g.drawImage(i, 0, 0, 640, 640); const d = g.getImageData(0, 0, 640, 640).data; let a = [640, 640, 0, 0]; for (let y = 0; y < 640; y++) for (let x = 0; x < 640; x++) if (d[(y * 640 + x) * 4 + 3] > 60) a = [Math.min(a[0], x), Math.min(a[1], y), Math.max(a[2], x + 1), Math.max(a[3], y + 1)]; return a.map(v => v / 20 - 4); }, svgUri(svg.replace('viewBox="0 0 24 24" width="96" height="96"', 'viewBox="-4 -4 32 32" width="640" height="640"')));
  for (const k of [...PICKS.map(x => x[1]), ...DROPPED]) { art[k] = {};
    for (const look of ["modern", "classic"]) { const s = draw(k, look, "dark", "K1"), [x0, y0, x1, y1] = await ink(s.on), m = 0.8, w = Math.max(x1 - x0, y1 - y0) + 2 * m, r = n => Math.round(n * 100) / 100, box = `${r((x0 + x1 - w) / 2)} ${r((y0 + y1 - w) / 2)} ${r(w)} ${r(w)}`;
      art[k][look] = Object.fromEntries(["dark", "light"].map(t => [t, Object.fromEntries(Object.keys(COLORS).map(K => [K, Object.fromEntries(Object.entries(draw(k, look, t, K)).map(([st, v]) => [st, svgUri(v.replace('viewBox="0 0 24 24"', `viewBox="${box}"`))]))]))])); } }
  await p.close(); return art;
}
/** The style an option adds to a page of the game. */
export const cssOf = (a, { size = SIZE, gap = GAP } = {}) => a ? `.ps2-rpips{gap:${gap}px!important;vertical-align:${(5 - size / 2).toFixed(1)}px!important}.hw2-pips{gap:${gap}px!important}
.ps2-rpips i,.hw2-pips i{width:${size}px!important;height:${size}px!important;border:0!important;border-radius:0!important;background:url("${a.off}") 50% 50%/100% 100% no-repeat!important}
.ps2-rpips i.on,.hw2-pips i.on{background-image:url("${a.on}")!important}.hw2-pips i.go{background-image:url("${a.go}")!important}
.ps2-rpips:has(>i:nth-child(10)){gap:0!important}
/* the words "each heals N" leave the line when it has no room for them (the hover says them) */
.ps2-l.split:has(.ps2-rpips)>span:last-child{flex:none}.ps2-l.split:has(.ps2-rpips)>span:first-child{height:18px;line-height:18px;overflow:hidden}.ps2-l.split:has(.ps2-rpips) .ps2-q{display:inline-block}` : "";
const HEAL = `import { surface, win } from "./lib.mjs"; const H = await import("../../../twod12/module/healwin.mjs");
surface("heal", "", win("Rally: Aveline", "twod12 twod12-healwin", H.healWinHtml({ name: "Aveline", box: { v: 22, g: 16, r: 12 }, damage: { bodyLethal: 26, bodyNonlethal: 0, mindLethal: 11, mindNonlethal: 0 }, partsFor: n => [[17 * n, ""]], rally: { max: 7, left: 5, top: 2 } }, { n: 2, toVigor: null, nonlethal: null, split: false }), { w: 400 }));`;
export function gallery(browser) {
  const { server, base } = serve(), g8 = fs.readFileSync(path.join(REPO, "foundry/gallery/looks/rest/g8.html"), "utf8");
  const open = async (page, { look = "classic", theme = "dark", css = "", dpr = 2, width = 1300 } = {}) => {
    const p = await browser.newPage({ viewport: { width, height: 1000 }, deviceScaleFactor: dpr }); p.on("pageerror", e => { console.log("PAGE ERROR", page, e.message); process.exitCode = 1; });
    if (page === "heal") await p.route("**/rest/rally.html*", r => r.fulfill({ contentType: "text/html", body: g8.replace(/<script type="module" src="g8.mjs"><\/script>/, `<script type="module">${HEAL}</script>`) }));
    await p.goto(`${base}/${page === "heal" ? "rest/rally.html?" : page + "&"}look=${look}&theme=${theme}`);
    await p.waitForFunction(h => (h ? document.querySelector(".hw2-foot") : document.querySelector("twod12-health svg")), page === "heal"); if (css) await p.addStyleTag({ content: css });
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150); return p;
  };
  return { open, close: () => server.close() };
}
/** The sheet's Rally Points: left of max. */
export const setRally = (p, left, max) => p.evaluate(([left, max]) => { document.querySelector(".ps2-l:has(.ps2-rpips) .ps2-q").textContent = "\u00b7 each heals 17"; const s = document.querySelector(".ps2-rpips"); s.innerHTML = Array.from({ length: max }, (_, k) => `<i class="${k < left ? "on" : ""}"></i>`).join(""); const b = s.nextElementSibling; b.textContent = left; b.nextSibling.textContent = ` / ${max} `; }, [left, max]);
/** Symbols' middle against the number's (px, below is +), the line's height, and the room left before "Wounds". */
export const measure = p => p.evaluate(() => { const s = document.querySelector(".ps2-rpips"), b = s.nextElementSibling, m = document.createElement("span"); m.style.cssText = "display:inline-block;width:0;height:0"; b.after(m); const base = m.getBoundingClientRect().bottom; m.remove(); const cs = getComputedStyle(b), g = document.createElement("canvas").getContext("2d"); g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const h = g.measureText("7").actualBoundingBoxAscent, r = s.querySelector("i").getBoundingClientRect(), L = s.closest(".ps2-l"), [x, y] = [...L.children].map(e => e.getBoundingClientRect()), q = L.querySelector(".ps2-q").getClientRects().length;
  return { off: +((r.top + r.bottom) / 2 - (base - h / 2)).toFixed(2), pips: Math.round(s.getBoundingClientRect().width), line: +L.getBoundingClientRect().height.toFixed(1), wraps: q > 1 || x.height > 30, room: Math.round(y.left - x.right), over: L.scrollWidth - L.clientWidth }; });

/** The sheet at the width Lucas uses (its lines 458 px) or the default (504), with Aveline of his screenshot, hurt. */
export const sheetWidth = (p, line = 458) => p.evaluate(line => { const w = `${540 - 504 + line}px`; for (const e of document.querySelectorAll(".mk-win, .mk-win > .application")) e.style.width = w; const h = document.querySelector("twod12-health"); h.removeAttribute("data-key"); h.dataset.h = "15 22 9 16 12 12 0"; const b = document.querySelector(".ps2-stats b.big"); b.textContent = 36; b.nextSibling.textContent = " / 50 "; }, line);
