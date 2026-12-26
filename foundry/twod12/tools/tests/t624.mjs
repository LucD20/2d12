// Run with: node tools/tests/run.mjs t624
// v0.0.934 (Lucas, 2026-12-24: "B"): Classic on the map: the painted strike and numbers (classicfx.mjs), the roll tally and the trigger callouts.
import fs from "node:fs";
import * as C from "../../module/classicfx.mjs";
import { calloutFrame, timing } from "../../module/floattext.mjs";
const src = f => fs.readFileSync(new URL(`../../${f}`, import.meta.url), "utf8");
console.log("--- 1. The strike");
const steps = [0, 59, 60, 130, 200, 260, 310, 370, 419, 420].map(t => C.strikeFrame(t));
console.log("pictures:", C.strikePictures("body").length, "| at 0, 59, 60 ... 420 ms:", steps.join(), "| a Critical ends at 490:", C.strikeFrame(489, true), C.strikeFrame(490, true));
const cols = k => new Set(C.strikePictures(k).flat().map(g => g.c)).size;
console.log("few colors: Vigor", cols("body"), "Resolve", cols("mind"), "Critical", cols("crit"), "| every point near the token:", C.strikePictures("crit").flat().every(g => g.p.every(([x, y]) => Math.hypot(x, y) < 2.1)));
console.log("--- 2. The number: Modern's marks, held");
const at = t => C.heldFrame(t, timing.dur);
console.log("scales:", [0, 60, 200].map(t => at(t).scale).join(), "| places:", [...new Set(Array.from({ length: 98 }, (_, i) => at(i * 10).out))].join(), "| breaks:", [...new Set(Array.from({ length: 98 }, (_, i) => at(i * 10).part))].join());
console.log("never a fade:", Array.from({ length: 98 }, (_, i) => at(i * 10).alpha).every(a => a === 1), "| ends with Modern's:", at(980).done, calloutFrame(980).done, "| rises as far:", at(979).out, -calloutFrame(980).dy);
console.log("colors:", [{ kind: "damage", pool: "body" }, { kind: "damage", pool: "mind" }, { kind: "damage", crit: true }, { kind: "heal", pool: "body" }, { kind: "guard" }, { kind: "fx" }].map(C.inkKey).join());
console.log("icons:", [{ kind: "damage", pool: "body" }, { kind: "heal", pool: "mind" }, { kind: "guard" }, { kind: "fx", img: "x.svg" }].map(C.iconSrc).join(), "| the files are there:", [{ pool: "body" }, { pool: "mind" }, { kind: "guard" }].every(t => fs.existsSync(new URL(`../../${C.iconSrc(t).replace("systems/twod12/", "")}`, import.meta.url))));
console.log("--- 3. Wired");
const fx = src("module/impactfx.mjs"), dmg = src("module/damage.mjs"), cc = src("module/ccdamage.mjs"), ra = src("module/rollanim.mjs"), ov = src("styles/overlays.css"), lc = src("styles/look-classic.css");
console.log("the look picks the strike:", fx.includes("if (classicOn()) return paintedStrike("), "| a Critical reaches the token:", cc.includes("crit: !!r.crit, gate: wait, landed: all });") && dmg.includes("twod12Crit: true"));
console.log("the flying number is held in Classic:", ra.includes("classicOn() && p0 < 1 ? Math.floor(p0 * 4) / 4"), "| the damage tile has the light theme's ink:", ra.includes('"--dc-l", TWOD12.subtypeInk[c.sub]') && ov.includes(".twod12-rollanim-layer.theme-light .ra-dmg-tile { --dc: var(--dc-l"));
const part = lc.slice(lc.indexOf(" 36. ")), used = [...part.matchAll(/animation: (cl\w+)/g)].map(m => m[1]), kf = [...part.matchAll(/@keyframes (\w+)/g)].map(m => m[1]);
console.log("Classic's motion never glides:", [...part.matchAll(/animation: cl[^;]+/g)].every(m => m[0].includes("step-end")), "| each is drawn:", used.every(k => kf.includes(k)) && kf.every(k => used.includes(k)), "| reduced motion stops it:", /reduced-motion[\s\S]{0,300}animation: none !important/.test(ov));
