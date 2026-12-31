// Writes the looks' pictures (v0.0.926: Modern / Classic):   node tools/gen-look-icons.mjs
//   icons/modern/dark|light/<key>.svg   the Solid damage symbols (tools/look/modern-symbols.mjs), one color a type, a set for each ground;
//   coin-on|go|off.svg there: the Rally Points
//   icons/classic/stat|attr|tab|hand/<key>.svg   the painted icons (tools/look/classic-icons.mjs)
//   icons/classic/part/<name>.svg   the frame, the leather, the rings, the pips, the caps (tools/look/kit.mjs)
// The painted damage icons are icons/damage/ (gen-damage-icons.mjs): Classic's, and the book's.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as K from "./look/kit.mjs";
import { ICONS, BODY, STATS, TABS, HANDS, svgOf } from "./look/classic-icons.mjs";
import { CODES, svg as solid } from "./look/modern-symbols.mjs";

const size = (s, w, h = w) => (/^<svg[^>]* width=/.test(s) ? s : s.replace(/^<svg /, `<svg width="${w}" height="${h}" `));
export const ATTR_ART = ["body", "mind", "appeal", "instinct", "weapon", "power", "signature"];
const GEM = { frozen: ["#a9d4e6", "#eefaff", "#6a9fb8", "#1c3c4c"], ap: ["#3f6fd0", "#a9c8ff", "#1f3f96", "#0a163d"], gold: ["#d9a62c", "#ffe9a0", "#8a5d0c", "#2c1a02"] };

/** Pure: every file, { "icons/...": svg }. */
export function lookFiles() {
  const out = {};
  for (const g of ["dark", "light"]) for (const c of CODES) out[`icons/modern/${g}/${c}.svg`] = solid(c, "S", g, 96);
  for (const g of ["dark", "light"]) for (const s of ["on", "go", "off"]) out[`icons/modern/${g}/coin-${s}.svg`] = K.flatCoin(s, g);
  for (const k of Object.keys(STATS)) out[`icons/classic/stat/${k}.svg`] = size(svgOf(k, STATS), 96);
  for (const k of ATTR_ART) out[`icons/classic/attr/${k}.svg`] = size(svgOf(k, ICONS), 96);
  out["icons/classic/attr/fist.svg"] = size(svgOf("a", BODY), 96);
  for (const k of Object.keys(HANDS)) out[`icons/classic/hand/${k}.svg`] = size(svgOf(k, HANDS), 96);
  for (const k of Object.keys(TABS)) out[`icons/classic/tab/${k}.svg`] = size(svgOf(k, TABS), 96);
  const part = {
    frame: K.frameImage("slim", 21).svg,
    "rim-hud": K.rimImage("bronze", 9, { S: 60, t: 3.2, flat: true }).svg,
    "rim-card": K.rimImage("bronze", 4, { S: 60, t: 2.6, flat: true }).svg,
    leather: K.leather(4).svg,
    plate: K.leather(11, 300, 118, "#33210f", ["#4e351ccc", "#1c1109cc", "#5a3d20aa", "#23160bcc", "#46301acc"]).svg,
    ring: K.ring("bronze", 3, { hole: 23.4, lumpy: 0.35 }),
    "ring-hud": K.ring("bronze", 5, { hole: 22.6, lumpy: 0.3, studs: false }),
    "cap-l": K.cap("bronze", 2), "cap-r": K.cap("bronze", 5, true), "cap-hud-l": K.cap("bronze", 3), "cap-hud-r": K.cap("bronze", 7, true),
    socket: K.socket("bronze", null, 2), "gem-ap": K.socket("bronze", GEM.ap, 1), "gem-spent": K.socket("bronze", "rim", 1), "gem-frozen": K.socket("bronze", GEM.frozen, 1), "gem-struck": K.socket("bronze", null, 2, true), "gem-gold": K.socket("bronze", GEM.gold, 6),
    coin: K.coin("grit", "on", 2), "coin-2": K.coin("grit", "on", 5), "coin-go": K.coin("grit", "go", 2), "coin-light": K.coin("gritDeep", "on", 2, "light"), "coin-2-light": K.coin("gritDeep", "on", 5, "light"), "coin-go-light": K.coin("grit", "go", 2, "light"), "coin-seat": K.coin("grit", "off", 3), "coin-seat-light": K.coin("grit", "off", 3, "light")
  };
  for (const [k, s] of Object.entries(part)) out[`icons/classic/part/${k}.svg`] = s;
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const ROOT = fileURLToPath(new URL("../", import.meta.url)), files = lookFiles();
  for (const d of ["icons/modern", "icons/classic"]) rmSync(ROOT + d, { recursive: true, force: true });
  for (const [f, s] of Object.entries(files)) { mkdirSync(dirname(ROOT + f), { recursive: true }); writeFileSync(ROOT + f, s); }
  console.log(`looks: ${Object.keys(files).length} pictures, ${Math.round(Object.values(files).reduce((n, s) => n + s.length, 0) / 1024)} KB`);
}
