// Run with: node tools/tests/run.mjs (or node tools/tests/t617.mjs)
// v0.0.924 (Lucas's pick, foundry/mockups/damage-icons, round 4): the 12 damage types, the heart and the brain are painted pictures; each has its
// class, its CSS line and its file, the files are the ones the art writes, and no surface still draws a pool with Font Awesome.
import fs from "node:fs";
import { TWOD12, poolIcon, dtypeIcon, prettyDamage } from "../../module/config.mjs";
import { poolIc } from "../../module/chatcards.mjs";
import { DAMAGE_ART, damageSvg } from "../damage-icon-art.mjs";
const url = p => new URL(`../../${p}`, import.meta.url), src = p => fs.readFileSync(url(p), "utf8");
const css = src("styles/primitives.css"), keys = Object.keys(DAMAGE_ART), low = keys.map(k => k.toLowerCase());
let bad = 0; const say = (t, ok) => { if (!ok) bad++; console.log(`${t}: ${ok}`); };
console.log("icons:", keys.join(" "));
say("every damage type has its class", Object.keys(TWOD12.subtypes).filter(Boolean).every(k => TWOD12.subtypeIcons[k] === `dti dti-${k.toLowerCase()}` && DAMAGE_ART[k]));
say("each class has its picture in the CSS", low.every(k => css.includes(`i.dti.dti.dti-${k} { background-image: url("../icons/damage/${k}.svg"); }`)));
say("the files are what the art writes", keys.every(k => src(`icons/damage/${k.toLowerCase()}.svg`) === damageSvg(k)) && fs.readdirSync(url("icons/damage/")).length === keys.length);
say("every reference in a file is in that file", keys.every(k => { const s = damageSvg(k), ids = [...s.matchAll(/ id="([^"]+)"/g)].map(m => m[1]); return new Set(ids).size === ids.length && [...s.matchAll(/(?:href="#|url\(#)([^")]+)/g)].every(m => ids.includes(m[1])); }));
say("the base rule doesn't clear the picture", !/\bbackground:/.test(css.match(/i\.dti\.dti\.dti \{[^}]*\}/)?.[0] ?? "background:"));
say("the icon has a text baseline", /i\.dti\.dti\.dti::before \{ content: "\\200b"/.test(css));
say("18px at least", /width: max\(18px, 1\.35em\);\s+height: max\(18px, 1\.35em\);/.test(css));
const old = fs.readdirSync(url("module/")).filter(f => f.endsWith(".mjs") && /fa-heart (?:dt-|cc-p|rd-p)|fa-brain (?:dt-|cc-p|rd-p)/.test(src(`module/${f}`)));
say("no pool left on Font Awesome", !old.length);
console.log(poolIcon("B"), poolIcon("M"), poolIc("C"), dtypeIcon("Fo"));
console.log(prettyDamage("[V] 1d8 Fi"));
if (bad) process.exit(1);
