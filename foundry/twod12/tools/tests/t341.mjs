// Run with: node tools/tests/run.mjs (or node tools/tests/t341.mjs)
// v0.0.582 (Lucas's answers, 2026-11-29): a Reload Shot adds 1[D] (not Empowered); a thrown weapon leaves the hand and lands in the target's space;
// a Sleep removes all Nonlethal damage and the Breather is deleted (magic decisions 55 and 56); Wounding Shot's Lingering is Piercing.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.Combat = class {}; globalThis.CONFIG = {}; globalThis.Hooks = { on() {} }; globalThis.game = { settings: { get: () => true } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
const A = await import(ROOTURL + "module/actions.mjs");

console.log("--- (1) the Reload Shot");
console.log("its damage: ", JSON.stringify(A.reloadExtraD(true)), "| off:", JSON.stringify(A.reloadExtraD(false)));
const a = src("module/actions.mjs");
console.log("no Empowered step from it:", a.includes("const damageStep = (Math.trunc(Number(data.empowered)) || 0) > 0 ? 1 : 0;"), "| the book:", src("../../book/rules-src/15-gear.md").includes("and its damage adds **1[D]**"), "| the chip:", src("module/rollinput.mjs").includes("Favored, and its damage adds 1[D]"));

console.log("--- (2) a thrown weapon");
console.log("dropped after a thrown use, with a line:", /if \(wUse\?\.thrown\) \{[\s\S]{0,200}await w\.update\(weaponMove\("dropped"\)\)/.test(a) && !a.includes("is thrown and lands"),   // v0.0.732: no line (Lucas: "Keep 'Skips' only")
  "| the book:", src("../../book/rules-src/15-gear.md").includes("**A thrown weapon leaves your hand** and lands in the target's space"));

console.log("--- (3) Sleep and the Breather");
const sl = src("module/sleep.mjs");
console.log("a Sleep removes Nonlethal:", sl.includes('if (nlGone) await actor.update({ "system.damage.bodyNonlethal": 0, "system.damage.mindNonlethal": 0 });'), "| no Breather left:", ["module/rest.mjs", "module/hud.mjs", "module/actor-sheets.mjs", "module/pcsheet.mjs"].map(f => `${f.split("/")[1]} ${!/takeBreather|k: "breather"/.test(src(f))}`).join(", "),
  "| the book:", !src("../../book/rules-src/04-health.md").includes("### Take a Breather") && src("../../book/rules-src/04-health.md").includes("Completing a Sleep **removes all of your Nonlethal damage**"));

console.log("--- (4) Wounding Shot");
const C = await import(ROOTURL + "tools/content.mjs");
const all = JSON.stringify(C);
console.log("its Lingering is Piercing:", /bleed\|dmg:1\|sub:Pi\|attrs:bo\/in/.test(all) && /bleed\|dmg:2\|sub:Pi\|attrs:bo\/in/.test(all));
