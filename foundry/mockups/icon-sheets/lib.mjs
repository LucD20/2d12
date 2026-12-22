// Mockup only (icon-sheets): what build.mjs, shoot.mjs and the scratch tools share: every icon's art, its fit, the measuring page.
import fs from "node:fs";
import { MATS, ART as REF, iconSvg } from "../../twod12/tools/icon-art.mjs";
import { MATS_ADD } from "./shapes.mjs";
import * as S0 from "./art-0.mjs";
import * as S1 from "./art-1.mjs";
import * as S2 from "./art-2.mjs";
import * as S3 from "./art-3.mjs";
Object.assign(MATS, MATS_ADD);   // the new materials, so iconSvg() writes their gradients
export { REF, S0, S1, S2, S3, iconSvg };
const read = f => { try { return JSON.parse(fs.readFileSync(new URL(f, import.meta.url), "utf8")); } catch { return {}; } };
export const BEFORE = read("./before.json");   // the art Lucas saw in round 1
export const FIT = read("./fit.json");         // fit.mjs: name -> [dx, dy, scale], the move that centres a subject that stays inside the frame
/** The art as it is drawn: the entry's subject, moved and scaled by its fit. */
export const fitted = (name, [a, b, art]) => { const f = FIT[name]; return [a, b, f ? `<g transform="translate(${f[0]} ${f[1]}) scale(${f[2]})">${art}</g>` : art]; };
/** The subject alone (no ground, no glow, no frame) on a 40 x 40 box around the tile, to measure it. */
export const subjectSvg = art => iconSvg(["#000", "#000", art], { size: 160 }).replace('viewBox="0 0 32 32"', 'viewBox="-4 -4 40 40"')
  .replace(/<rect width="32" height="32" fill="url\(#[gl]\)"\/>/g, "").replace(/<rect x="\.5"[^>]*\/><rect x="1\.5"[^>]*\/>/, "").replace(/<[a-z]+ [^<>]*filter="url\(#bl\)"[^<>]*\/>/g, "");
/** In a Playwright page: each subject's box and centre of mass, in the tile's units. list: [[name, art]] -> { name: { x0, y0, x1, y1, cx, cy } } */
export async function measure(pg, list) {
  return pg.evaluate(async items => {
    const out = {}, cv = document.createElement("canvas"); cv.width = cv.height = 160; const cx = cv.getContext("2d", { willReadFrequently: true });
    for (const [name, svg] of items) {
      const im = new Image(); im.src = "data:image/svg+xml;base64," + btoa(svg); await im.decode();
      cx.clearRect(0, 0, 160, 160); cx.drawImage(im, 0, 0, 160, 160);
      const d = cx.getImageData(0, 0, 160, 160).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, sx = 0, sy = 0, sw = 0, vx0 = 1e9, vx1 = -1, vy0 = 1e9, vy1 = -1;
      for (let y = 0; y < 160; y++) for (let x = 0; x < 160; x++) { const a = d[(y * 160 + x) * 4 + 3]; if (a < 48) continue; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (y >= 16 && y < 144) { if (x < vx0) vx0 = x; if (x > vx1) vx1 = x; } if (x >= 16 && x < 144) { if (y < vy0) vy0 = y; if (y > vy1) vy1 = y; } sx += x * a; sy += y * a; sw += a; }
      const u = v => +(v / 4 - 4).toFixed(2);
      out[name] = { x0: u(x0), y0: u(y0), x1: u(x1 + 1), y1: u(y1 + 1), cx: u(sx / sw + 0.5), cy: u(sy / sw + 0.5), vx0: u(vx0), vx1: u(vx1 + 1), vy0: u(vy0), vy1: u(vy1 + 1) };   // v*: the extent beside the tile (what shows at each side)
    }
    return out;
  }, list.map(([n, art]) => [n, subjectSvg(art)]));
}
/** Every icon of the sheets, in order: { id, name, sheet, art (as written), ref (one of the first 23) } */
export function all() {
  const out = []; let n = 0;
  for (const [s, S] of [[1, S1], [2, S2], [3, S3]]) for (const [, names] of S.GROUPS) for (const name of names) out.push({ id: String(++n), name, sheet: s, art: S.ART[name] });
  Object.keys(REF).forEach((name, i) => out.push({ id: `${i + 1}b`, name, sheet: 0, art: S0.ART[name] ?? REF[name], ref: true, redrawn: name in S0.ART }));
  return out;
}
