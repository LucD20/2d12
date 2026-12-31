// Round 6: the symbols cropped to their ink, and pictures of the game's own sheet, HUD and Turn order (foundry/gallery/looks) with an option's bars in them. The
// game's files are only read: healthshape.mjs is changed on its way to the browser.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { serve, REPO } from "../../../gallery/looks/serve.mjs";
const require = createRequire(import.meta.url); let pw; try { pw = require("playwright"); } catch { pw = require("/opt/node22/lib/node_modules/playwright"); }
export const HERE = path.dirname(fileURLToPath(import.meta.url)), SYS = path.join(REPO, "foundry/twod12"), chromium = pw.chromium;
const b64 = s => `data:image/svg+xml;base64,${Buffer.from(s).toString("base64")}`;

/** The symbols: each cropped to a square round its ink, so its middle is the picture's middle; Grit's anvil in each of its colors. */
export async function symbols(browser, GRIT) {
  const p = await browser.newPage(), rd = f => fs.readFileSync(path.join(SYS, "icons", f), "utf8");
  const crop = async svg => {
    const inner = svg.replace(/<svg([^>]*)>/, (m, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 36 36" width="720" height="720">`);
    const [x0, y0, x1, y1] = await p.evaluate(async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement("canvas"); c.width = c.height = 720; const g = c.getContext("2d"); g.drawImage(i, 0, 0, 720, 720); const d = g.getImageData(0, 0, 720, 720).data; let a = [720, 720, 0, 0]; for (let y = 0; y < 720; y++) for (let x = 0; x < 720; x++) if (d[(y * 720 + x) * 4 + 3] > 60) a = [Math.min(a[0], x), Math.min(a[1], y), Math.max(a[2], x + 1), Math.max(a[3], y + 1)]; return a.map(v => v / 20 - 6); }, b64(inner));
    const s = Math.max(x1 - x0, y1 - y0), r = n => Math.round(n * 100) / 100;
    return b64(svg.replace(/<svg([^>]*)>/, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${r((x0 + x1 - s) / 2)} ${r((y0 + y1 - s) / 2)} ${r(s)} ${r(s)}" width="96" height="96">`));
  };
  const out = { classic: { v: await crop(rd("damage/v.svg")), r: await crop(rd("damage/r.svg")), g: {} }, dark: { v: await crop(rd("modern/dark/v.svg")), r: await crop(rd("modern/dark/r.svg")), g: {} }, light: { v: await crop(rd("modern/light/v.svg")), r: await crop(rd("modern/light/r.svg")), g: {} } };
  for (const [k, { ic }] of Object.entries(GRIT)) {
    out.classic.g[k] = await crop(rd("health/grit-classic.svg").replaceAll("#b3a88f", ic.mid).replaceAll("#71664f", ic.lo).replaceAll("#f1e8d2", ic.hi));
    out.dark.g[k] = await crop(rd("health/grit-dark.svg").replaceAll("#d8ccae", ic.dark)); out.light.g[k] = await crop(rd("health/grit-light.svg").replaceAll("#6b5c3c", ic.light));
  }
  await p.close(); return out;
}

/** A page of the gallery with an option's bars: opt "" is today's. */
export function gallery(browser, H6js, art) {
  const { server, base } = serve(), file = fs.readFileSync(path.join(SYS, "module/healthshape.mjs"), "utf8"), mark = "      const h = this.health, m = LAST.get(";
  if (file.split(mark).length !== 2) throw new Error("healthshape.mjs changed: the element's draw()");
  const mod = file.replace(mark, () => `      if (globalThis.OPT6) { const e = globalThis.H6.draw(globalThis.OPT6, this.dataset.size, W, this.health, { classic: this.ownerDocument.documentElement.classList.contains("look-classic"), light: !!this.closest(".theme-light"), grit: globalThis.GRIT6 }); this.innerHTML = e.svg; this.style.height = e.H + "px"; return; }\n${mark}`);
  const open = async (url, opt, { look = "classic", theme = "dark", grit = "G2", width = 1300, height = 900 } = {}) => {
    const p = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
    p.on("pageerror", e => { console.log("PAGE ERROR", url, e.message); process.exitCode = 1; });
    await p.addInitScript(`globalThis.ART6 = ${JSON.stringify(art)}; ${H6js}; globalThis.OPT6 = ${JSON.stringify(opt)}; globalThis.GRIT6 = "${grit}";`);
    await p.route("**/module/healthshape.mjs", r => r.fulfill({ contentType: "text/javascript", body: mod }));
    await p.goto(`${base}/${url}&look=${look}&theme=${theme}`); await p.waitForFunction(() => document.querySelector("twod12-health svg")); await p.waitForFunction(() => document.fonts.status === "loaded");
    return p;
  };
  return { open, close: () => server.close() };
}
/** Sets a creature's Health on a page: the n-th bar. "v vm g gm r rm nl" */
export const setBars = (p, list) => p.evaluate(list => { document.querySelectorAll("twod12-health").forEach((e, i) => { if (list[i]) { e.removeAttribute("data-key"); e.dataset.h = list[i]; } }); const b = document.querySelector(".ps2-stats b.big"); if (b) { const h = list[0].split(" ").map(Number); b.textContent = h[0] + h[2] + h[4]; b.nextSibling.textContent = ` / ${h[1] + h[3] + h[5]} `; } }, list);
/** The Turn order: the symbols in the place of the letters V, G and R (A and C, whose bars have none there). */
export const rowSymbols = (p, look, theme, grit) => p.evaluate(([look, theme, grit]) => { const a = globalThis.ART6[look === "classic" ? "classic" : theme]; for (const e of document.querySelectorAll(".ct-res")) { const k = ["v", "g", "r"].find(c => e.classList.contains(c)), b = e.querySelector("b"), i = document.createElement("img"); i.src = k === "g" ? a.g[grit] : a[k]; i.style.cssText = "width:12px;height:12px;vertical-align:-2px;margin-right:3px"; e.replaceChildren(i, b); } }, [look, theme, grit]);
