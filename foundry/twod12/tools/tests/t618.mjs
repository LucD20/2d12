// Run with: node tools/tests/run.mjs (or node tools/tests/t618.mjs)
// v0.0.926 (Lucas: "Is there a way for we to make sure both are affect on future changes of layout?", then "Build it this way"): Modern and Classic
// share one layout. styles/look-classic.css only paints; a size a look changes is a --look-* token; every picture exists in both looks.
import fs from "node:fs";
import { TWOD12 } from "../../module/config.mjs";
import { STAT_SYM, TAB_SYM, statSym, tabSym } from "../../module/statsyms.mjs";
import { LOOKS, applyLook } from "../../module/theme.mjs";
import { lookFiles } from "../gen-look-icons.mjs";
import { TABS } from "../look/classic-icons.mjs";
const url = p => new URL(`../../${p}`, import.meta.url), src = p => fs.readFileSync(url(p), "utf8"), bare = s => s.replace(/\/\*[\s\S]*?\*\//g, "");
/** A selector list in its parts (commas inside :is(...) and :not(...) stay). */
const parts = s => { let d = 0, cur = ""; const out = []; for (const c of s) { if (c === "(") d++; if (c === ")") d--; if (c === "," && !d) { out.push(cur); cur = ""; } else cur += c; } return [...out, cur].map(x => x.trim()); };
let bad = 0; const say = (t, wrong) => { if (wrong.length) bad++; console.log(`${t}: ${wrong.length ? `NO: ${wrong.slice(0, 8).join("; ")}` : "yes"}`); };
// v0.0.934: the manner of motion is paint too (held pictures, never a glide): keyframes of its own, read apart, that only move, scale, break up or hide
const KEYS = /@keyframes\s+(\w+)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g, sheet = bare(src("styles/look-classic.css")), keys = [...sheet.matchAll(KEYS)];
const paint = sheet.replace(KEYS, ""), mine = bare(src("styles/look-classic-tokens.css")), tok = bare(src("styles/tokens.css"));
const styles = JSON.parse(src("system.json")).styles, layout = styles.filter(s => !/tokens|look-classic/.test(s)).map(s => bare(src(s))).join("\n");
const defs = s => new Set([...s.matchAll(/(--[a-z0-9-]+)\s*:/g)].map(m => m[1])), uses = s => new Set([...s.matchAll(/var\((--[a-z0-9-]+)/g)].map(m => m[1]));

console.log("--- 1. Classic only paints");
const PAINT = /^(color|background(-(color|image|position|size|repeat|clip|origin))?|border(-(top|right|bottom|left))?-(color|style)|border-radius|border-image|box-shadow|text-shadow|filter|opacity|visibility|outline|scrollbar-color|stroke(-width|-linejoin)?|-webkit-text-stroke-color|paint-order|--c|--pool-icon|animation(-timing-function)?|transition(-timing-function)?|(-webkit-)?backdrop-filter|stroke-linecap)$/;
const OVERLAY = /^(content|position|inset|z-index|pointer-events|display|border)$/;   // only on ::before / ::after, laid over a box
/** Pure: what in this sheet is not paint. */
export const notPaint = css => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, sel, body]) => {
  const laid = parts(sel).every(s => /::(before|after)\s*$/.test(s));
  return body.split(/;(?![^(]*\))/).map(d => d.trim()).filter(Boolean).filter(d => { const [p, v] = [d.slice(0, d.indexOf(":")).trim(), d.slice(d.indexOf(":") + 1).trim()];
    if (PAINT.test(p)) return false;
    if (!laid || !OVERLAY.test(p)) return true;
    return (p === "position" && v !== "absolute") || (p === "display" && v !== "none"); }).map(d => `${sel.trim().slice(-50)} { ${d.slice(0, 50)} }`); });
say("only paint in look-classic.css (a size goes to a --look-* token)", notPaint(paint));
say("the check catches a size, a margin and a hidden element", ["a { width: 2px }", "a { margin: 0 }", "a { display: none }", "a, b::after { inset: 0 }"].filter(c => !notPaint(c).length));
say("every rule waits for the look's class", [...paint.matchAll(/([^{}]+)\{/g)].flatMap(m => parts(m[1])).filter(s => !s.startsWith("html.look-classic")));

say("look-classic-tokens.css only sets values", [...mine.matchAll(/[^{}]+\{([^{}]*)\}/g)].flatMap(m => m[1].split(/;(?![^(]*\))/)).map(d => d.trim()).filter(d => d && !d.startsWith("--")));
say("its keyframes only move, scale, break up or hide", keys.flatMap(([, n, b]) => (n.startsWith("cl") ? [] : [`${n}: name`]).concat([...b.matchAll(/\{([^{}]*)\}/g)].flatMap(m => m[1].split(/;(?![^(]*\))/)).map(d => d.split(":")[0].trim()).filter(k => k && !/^(transform|opacity|filter|(-webkit-)?mask|border-style|stroke-dasharray|stroke-dashoffset)$/.test(k)).map(k => `${n}: ${k}`))));
console.log("--- 2. The sizes a look may change");
const sizes = s => [...defs(s)].filter(k => k.startsWith("--look-")), read = uses(layout);
say("each is read by the shared layout", sizes(tok).filter(k => !read.has(k)));
say("Classic has a value for each, and none of its own", [...sizes(tok).filter(k => !defs(mine).has(k)), ...sizes(mine).filter(k => !defs(tok).has(k))]);
say("the layout reads none that is missing", [...read].filter(k => k.startsWith("--look-") && !defs(tok).has(k)));

console.log("--- 3. Every picture in both looks");
const dmg = [...Object.keys(TWOD12.subtypes).filter(Boolean).map(k => k.toLowerCase()), "v", "r"], files = lookFiles(), has = f => fs.existsSync(url(f));
say("damage types and pools: Modern's dark and light, Classic's", dmg.flatMap(k => [[tok, `modern/dark/${k}`], [tok, `modern/light/${k}`], [mine, `damage/${k}`]].filter(([s, f]) => !s.includes(`--art-dmg-${k}: url("../icons/${f}.svg")`) || !has(`icons/${f}.svg`)).map(x => x[1])));
const drawn = (kind, k, rule) => (mine.includes(`--art-${kind}-${k}:`) && has(`icons/classic/${kind}/${k}.svg`) && rule ? [] : [`${kind} ${k}`]);
say("the stats' symbols", Object.keys(STAT_SYM).flatMap(k => drawn("stat", k, statSym(k).includes(`sym-${k}"`) && paint.includes(`.stat-sym.sym-${k} {`))));
const tabs = [...src("module/pcsheet.mjs").match(/const fx = [\s\S]*?\.map\(\(\[k, l, n\]\)/)[0].matchAll(/\["(\w+)", "/g)].map(m => m[1]);
say("each tab has Modern's symbol, and no symbol waits for a tab", [...tabs.filter(k => !tabSym(k).includes(`sym-${k}"`)), ...Object.keys(TAB_SYM).filter(k => !tabs.includes(k))]);
say("two drawings never share a mask", [...(statSym("ad") + statSym("ad") + tabSym("items") + tabSym("spells")).matchAll(/id="([^"]+)"/g)].map(m => m[1]).filter((k, i, a) => a.indexOf(k) !== i));
say("the sheet's tabs", tabs.flatMap(k => (TABS[k] ? [] : [k]).concat(drawn("tab", k, paint.includes(`[data-tab-target="${k}"]`)))));
say("the Attributes and Modifiers", [...Object.keys(TWOD12.attributes), "weapon", "power", "signature"].flatMap(k => drawn("attr", k, paint.includes(`.ps2-tile[data-key="${k}"]`))));
say("the Weapon Groups in the HUD's hands", Object.keys(TWOD12.weaponGroups).filter(k => !["swords", "knives", "daggers", "blades"].includes(k) && !paint.includes(`.h3-hbtn[data-group="${k}"]`)));
say("each file is what the art writes", Object.keys(files).filter(f => !has(f) || src(f) !== files[f]));
say("no picture or paint used that is not defined", [...uses(paint), ...uses(mine)].filter(k => /^--(art|cl)-/.test(k) && !defs(mine).has(k)));
say("each picture's file is there", [...(mine + tok).matchAll(/url\("\.\.\/([^"]+)"\)/g)].map(m => m[1]).filter(f => !has(f)));

console.log("--- 4. The setting");
const cl = new Set(), root = { classList: { toggle: (c, on) => (on ? cl.add(c) : cl.delete(c)) } };
applyLook("classic", root); const on = [...cl].join(); applyLook("modern", root);
console.log("looks:", Object.values(LOOKS).join(" / "), "| Classic's class:", on, "| Modern's:", [...cl].join() || "none", "| loaded last:", styles.slice(-2).join(", "));
console.log("each player's own, Modern unless changed, at once:", /"look", \{[^\n]*scope: "client"[^\n]*default: "modern", onChange: v => lookChanged\(v\)/.test(src("module/twod12.mjs")), "| in 2d12 Settings:", src("module/settingsui.mjs").includes('"look",'));
// v0.1.48 (Lucas: "like it is in the PCs tab, appearing beside it"): the HUD's heart and brain stand left of the bar, never over its fill
{ const css = f => src(`styles/${f}`), px = (s, k) => Number(new RegExp(`--${k}:\\s*(-?\\d+)px`).exec(s)?.[1]);
  const cl = css("look-classic.css"), left = Number(/\.hb-bar::before \{[^}]*inset: -2px 0 -2px (-?\d+)px/.exec(cl)?.[1]), size = Number(/\.hb-bar::before \{[^}]*var\(--pool-icon\) 0 50% \/ (\d+)px/.exec(cl)?.[1]);
  console.log("HUD pools, Classic: room left of the bar", px(css("look-classic-tokens.css"), "look-hud-pool-out"), "| symbol from", left, "to", left + size, "(the cap is 7 wide) | Modern:", px(css("tokens.css"), "look-hud-pool-out")); }
if (bad) process.exit(1);
