// Run with: node tools/tests/run.mjs (or node tools/tests/t365.mjs)
// v0.0.604 (Lucas, 2026-12-01: "on damage, does the encounter report keep track of explosions? [...] apply explosion tracking to the log"): each
// damage line notes its exploded dice, and the analysis export counts them for each creature, each roll once (enclog.mjs explodedOf, ccdamage.mjs).
// With it, a spell's ranks on its card's bar (cardmodel.mjs ranks; the book's `ranks`), and the Overcast line after the Tiers (linesAfter).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), randomID: () => "x" } };
globalThis.Hooks = { on() {}, once() {}, callAll() {} }; globalThis.CONFIG = { statusEffects: [], time: {} }; globalThis.Combat = class {};
globalThis.game = { settings: { get: () => false }, combat: null, user: { getFlag: () => undefined } };
globalThis.ui = { notifications: { warn() {}, info() {} } };
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const L = await import(ROOTURL + "module/enclog.mjs");
const comps = [{ dice: [{ faces: 8, results: [8, 3, 5, 8, 2], ex: [true, false, false, true, false] }] }, { dice: [{ faces: 6, results: [4], ex: [false] }] }, { kind: "A", total: 2, dice: [] }];
console.log("explodedOf (3d8! with two explosions, 1d6, a Modifier):", JSON.stringify(L.explodedOf(comps)), "| none:", JSON.stringify(L.explodedOf([])));
const nm = r => r?.name ?? "?";
console.log("a line:", L.lineText({ k: "dmg", who: { name: "Orc" }, d: { text: "14 Vigor", target: { name: "Orc" }, ex: 2 } }, nm), "| none:", L.lineText({ k: "dmg", who: { name: "Orc" }, d: { text: "5 Vigor", target: { name: "Orc" } } }, nm));
const log = [
  { k: "dmg", r: 1, t: 0, who: { id: "o", name: "Orc" }, d: { n: 14, v: 14, r: 0, text: "14 Vigor", target: { id: "o", name: "Orc" }, origin: { id: "k", name: "Kaela" }, ex: 2, diceN: 4, exN: 2, raw: 14 } },
  { k: "dmg", r: 1, t: 0, who: { id: "o2", name: "Orc 2" }, d: { n: 14, v: 14, r: 0, text: "14 Vigor", target: { id: "o2", name: "Orc 2" }, origin: { id: "k", name: "Kaela" }, ex: 2, raw: 14 } },   // the same roll on a second creature: noted, not counted again
  { k: "dmg", r: 1, t: 1, who: { id: "k", name: "Kaela" }, d: { n: 6, v: 6, r: 0, text: "6 Vigor", target: { id: "k", name: "Kaela" }, origin: { id: "o", name: "Orc" }, diceN: 1, exN: 0, raw: 6 } }];
const rep = L.exportAnalysis(log, [{ id: "k", name: "Kaela", fullName: "Kaela", type: "character" }, { id: "o", name: "Orc", fullName: "Orc", type: "npc" }, { id: "o2", name: "Orc 2", fullName: "Orc 2", type: "npc" }]);
console.log("the report:", rep.split("\n").find(l => l.startsWith("**Exploding dice:**")));
const cc = fs.readFileSync(ROOT + "module/ccdamage.mjs", "utf8");
console.log("Apply logs them, once a roll:", cc.includes("explodedOf(g.comps), countDice: s.rows.findIndex(x => x.g === r.g) === i"));
const C = await import(ROOTURL + "tools/content.mjs");
globalThis.foundry.applications.ux = { TextEditor: { implementation: { enrichHTML: async t => t } } };   // content.mjs set its own stub
const CM = await import(ROOTURL + "module/cardmodel.mjs"), AC = await import(ROOTURL + "module/actioncard.mjs");
const asItem = d => ({ id: d.name, name: d.name, type: d.type, getFlag: () => undefined, system: { ...d.system, traits: new Set(d.system.traits ?? []), versions: d.system.versions ?? [] } });
for (const n of ["Heartfire", "Fire Bolt", "Burning Ground"]) {
  const it = asItem(C.docs.find(d => d.type === "action" && d.name === n)), m = CM.cardModel(it), solo = await AC.buildSoloCard(it);
  console.log(`${n}: ranks "${m.ranks}" | labels ${CM.modelLabels(m).join(" | ")} | the bar says the ranks: ${solo.includes("Fire 1 • Evocation 1 · ")} | Overcast drawn: ${solo.includes("<b>Overcast</b>")}`);
}
