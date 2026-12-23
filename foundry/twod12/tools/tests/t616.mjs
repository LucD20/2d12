// Run with: node tools/tests/run.mjs (or node tools/tests/t616.mjs)
// v0.0.922 (Lucas's pick, foundry/mockups/light-colors, B): the light sheet's page, headings and washes are tokens in both themes, its own rules stay
// in a scope that ends at a dark sheet, and its texts keep 4.5:1.
import fs from "node:fs";
import { TWOD12 } from "../../module/config.mjs";
const src = p => fs.readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
const tok = src("styles/tokens.css"), css = src("styles/actor-sheets.css"), cut = tok.indexOf("\n.theme-light {"), T = { dark: tok.slice(0, cut), light: tok.slice(cut) };
const val = (t, k) => { const v = T[t].match(new RegExp(`  ${k}: ([^;]+);`))?.[1]; const r = v?.match(/^var\((--[a-z0-9-]+)\)$/); return r ? val(t, r[1]) : v; };
for (const t of ["dark", "light"]) console.log(`${t}:`, ["--ui-sheet-bg", "--ui-head", "--ui-wash-sheet", "--ui-wash-sheet-end"].map(k => val(t, k)).join(" "));
console.log("dark's page and heading words are the ones it had:", val("dark", "--ui-sheet-bg") === val("dark", "--ui-bg") && val("dark", "--ui-head") === val("dark", "--ui-gold"));
const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const page = val("light", "--ui-sheet-bg"), box = val("light", "--ui-panel-2");
console.log("light, on the page, at least 4.5:", ["--ui-head", "--ui-mute", "--ui-faint", "--ui-gold"].every(k => ratio(val("light", k), page) >= 4.5));
console.log("damage types under 4.5 on an open card:", Object.entries(TWOD12.subtypeInk).filter(([, c]) => ratio(c, box) < 4.5).map(([k]) => k).join(", ") || "none");
const at = css.indexOf("@scope (.theme-light) to (.theme-dark) {"), scope = css.slice(at);
console.log("the light rules are scoped, and start at the sheet:", at > 0 && !/\.twod12-type|\.twod12-actor/.test(scope));
if (Object.values(TWOD12.subtypeInk).some(c => ratio(c, box) < 4.5)) process.exit(1);
