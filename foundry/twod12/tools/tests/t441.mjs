// Run with: node tools/tests/run.mjs (or node tools/tests/t441.mjs)
// v0.0.669 (the sheets pass's follow-ups: Senses and sleeping; book, Chapter 3, "Rules Every Sense Follows"; Chapter 4, Unconscious): Tremorsense
// only on your ground (the same floor, not flying, climbing or swimming: senses.mjs onSameGround); an Unconscious creature perceives nothing, by
// Sight or Hearing; a sense never ends Hide (only Sight: hide.mjs seesBySight); the Lesser Tremorsense chip (the Dwarf's Stone-Sense).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL), src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {} }; globalThis.CONFIG = { statusEffects: [] }; globalThis.Combat = class {}; globalThis.game = { settings: { get: () => false } };
const SN = await import(ROOTURL + "module/senses.mjs"), SM = await import(ROOTURL + "module/sheetmodel.mjs");

console.log("--- your ground");
const g = (elevation, movement = "walk") => ({ elevation, movement });
console.log("both walking on the floor:", SN.onSameGround(g(0), g(0)), "| crawling:", SN.onSameGround(g(0), g(0, "crawl")), "| a floor above:", SN.onSameGround(g(0), g(10)));
console.log("flying:", SN.onSameGround(g(0), g(0, "fly")), "| climbing:", SN.onSameGround(g(0), g(0, "climb")), "| swimming:", SN.onSameGround(g(0, "swim"), g(0)));
console.log("perceive reads it:", (src("module/senseneeds.mjs").includes("c.sameGround() && !c.thickWall()") && src("module/senses.mjs").includes("sameGround: () => onSameGround(groundOf(observer), groundOf(target))")));

console.log("--- Unconscious and Hide");
const tok = (statuses = []) => ({ actor: { statuses: new Set(statuses), system: { senses: {} } }, document: { id: "o" } });
console.log("Unconscious perceives nothing:", JSON.stringify(SN.perceive(tok(["unconscious"]), tok()).level));
console.log("nor hears (the Hearing ripple):", src("module/senses.mjs").includes('if (visionSource?.object?.actor?.statuses?.has?.("unconscious")) return false;'));
console.log("only Sight ends Hide:", /\^Sight\//.test(src("module/hide.mjs")));

console.log("--- the chips");
for (const n of ["Tremorsense", "Lesser Tremorsense"]) console.log(JSON.stringify(SM.senseChips({ list: [{ name: n, range: n.startsWith("Lesser") ? 4 : 6 }] }).at(-1)));
