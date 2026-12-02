// Run with: node tools/tests/t368.mjs
// Explosion die bonus damage tracking (explodedOf) and exportAnalysis impact summary in enclog.mjs.
globalThis.foundry = { applications: { api: { ApplicationV2: class {} } } };
const ROOTURL = new URL("../../", import.meta.url).href;
const EL = await import(ROOTURL + "module/enclog.mjs");

console.log("--- 1. explodedOf: no explosion, single, chained double, multi-die, roll-1");
console.log("plain 1d8 (no ex):", EL.explodedOf([{ dice: [{ faces: 8, results: [5], ex: [false] }] }]));
console.log("single 1d8! (8->5, +4):", EL.explodedOf([{ dice: [{ faces: 8, results: [8, 5], ex: [true, false] }] }]));
console.log("chain 1d6! (6->6->4, +8):", EL.explodedOf([{ dice: [{ faces: 6, results: [6, 6, 4], ex: [true, true, false] }] }]));
console.log("2d6! mixed (6->4, 3; +3):", EL.explodedOf([{ dice: [{ faces: 6, results: [6, 4, 3], ex: [true, false, false] }] }]));
console.log("1d6! rolling 1 (6->1, +0):", EL.explodedOf([{ dice: [{ faces: 6, results: [6, 1], ex: [true, false] }] }]));

console.log("--- 2. lineText & exportAnalysis explosion summary");
const creatures = [
  { id: "pc1", fullName: "Aveline", abbr: "Av", side: "pc", maxHp: 50, startHp: 50, rallyHeal: 17 },
  { id: "npc1", fullName: "Orc Warrior", abbr: "OW", side: "npc", maxHp: 50, startHp: 50, rallyHeal: 0 }
];
const log = [
  { r: 1, k: "dmg", who: { id: "npc1", name: "Orc Warrior" }, d: { origin: { id: "pc1", name: "Aveline" }, target: { id: "npc1", name: "Orc Warrior" }, n: 12, v: 12, r: 0, raw: 12, text: "12 Vigor", ex: 1, exDmg: 4, diceN: 2, exN: 1, exDmgN: 4, exFaces: { d8: { dice: 2, exploded: 1, exDmg: 4 } } } }
];
console.log("lineText:", EL.lineText(log[0]));
const md = EL.exportAnalysis(log, creatures, { title: "Test Fight" });
const exLine = md.split("\n").find(l => l.startsWith("**Exploding dice:**")) ?? "";
console.log("exportAnalysis line:", exLine);
