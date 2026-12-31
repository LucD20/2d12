// Run with: node tools/tests/run.mjs (or node tools/tests/t167.mjs)
// v0.0.207: the "Starting Mastery" setting (Sharpshooter, Bow Mastery: choose one Projectile weapon, it starts at 3 Mastery). It replaces the
// code that looked for those two Features by name; any Feature or Talent can have one (and several, each with its own choice).
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href;
globalThis.Combat = class {}; globalThis.CONFIG = {};
const stub = () => { globalThis.foundry = { applications: { api: { DialogV2: { prompt: async o => { shown.push(o.content); return pick; } }, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } }; globalThis.Hooks = { on() {} }; };
const shown = []; let pick = "";
const PICK = async o => { shown.push(`${o.text} [${o.options.map(x => x.l).join(", ")}]`); return pick; };   // v0.0.412: the pick window (was a DialogV2)
stub(); globalThis.game = { settings: { get: () => true } };
const { allDocs: docs0 , MADE_UP_MORE } = await import(ROOTURL + "tools/tests/_made-up.mjs");
const docs = [...docs0, ...MADE_UP_MORE];   // v0.0.411 (pack F3): pack R's class cards (MADE_UP_MORE) after the compendium's
stub();
const W = (name, traits) => ({ name, type: "weapon", system: { traits: new Set(traits), masteryGroup: "" } });
globalThis.game = { settings: { get: () => true }, packs: new Map([["twod12.weapons", { getDocuments: async () => [W("Longbow", ["ranged", "projectile", "twohanded"]), W("Crossbow", ["ranged", "projectile", "reload"]), W("Javelin", ["thrown", "melee"])] }]]) };
globalThis.ui = { notifications: { warn: m => shown.push(`warn: ${m}`) } };
const M = await import(ROOTURL + "module/mastery.mjs"), FX = await import(ROOTURL + "module/fxrules.mjs"), RQ = await import(ROOTURL + "module/rulequery.mjs");
const F = "twod12";
const feat = (id, name, rules) => ({ id, name, type: "feature", system: { rules } });
function character(features, { type = "character", weapons = [] } = {}) {
  const flags = {};
  const a = { type, itemTypes: { feature: features, talent: [], weapon: weapons }, flags: { [F]: flags },
    getFlag: (s, k) => flags[k], setFlag: async (s, k, v) => { flags[k] = { ...(flags[k] ?? {}), ...v }; },
    update: async u => { for (const [k, v] of Object.entries(u)) { const p = k.split("."); let o = a.flags; for (const x of p.slice(1, -1)) o = (o[x] ??= {}); o[p.at(-1)] = v; } } };
  return a;
}
const docOf = n => docs.find(d => d.name === n && (d.type === "feature" || d.system.rules?.length));
const rulesOf = n => docOf(n).system.rules ?? [];

console.log("--- the compendium");
for (const n of ["Test Card 108", "Test Card 11"]) console.log(n.padEnd(13), JSON.stringify(RQ.itemRules(docOf(n).system).filter(r => r.ruleType === "changesAction" && r.what === "startingMastery").map(r => ({ masteryProperty: r.masteryProperty, masteryValue: r.masteryValue }))));
const lana = character([feat("sh", "Test Card 108", rulesOf("Test Card 108")), feat("mq", "Test Card 75", rulesOf("Test Card 74"))]);
console.log("Lana (Test Card 108):", JSON.stringify(M.startMasteryOf(lana)));
console.log("an NPC with it: none (Mastery is for characters):", M.startMasteryOf(character([feat("sh", "Test Card 108", rulesOf("Test Card 108"))], { type: "npc" })).length, "| a character without one:", M.startMasteryOf(character([])).length);

console.log("--- choosing the weapon");
pick = "crossbow";
await M.chooseStartMastery(lana, "sh", { picker: PICK });
console.log("the window:", shown.at(-1));
console.log("chosen:", JSON.stringify(M.startMasteryOf(lana).map(x => x.chosen)), "| Mastery:", JSON.stringify(M.masteryOf(lana)));
await lana.setFlag(F, "mastery", { crossbow: { name: "Crossbow", value: 5 } });
await M.chooseStartMastery(lana, "sh", { picker: PICK });
console.log("chosen again with 5 Mastery: it stays 5:", M.masteryOf(lana).crossbow.value);

console.log("--- made from scratch: a Talent \"Javelin Thrower\" (a Thrown weapon at 2 Mastery), next to Test Card 108");
const kai = character([feat("sh", "Test Card 108", rulesOf("Test Card 108")), feat("jt", "Javelin Thrower", [{ ruleType: "changesAction", what: "startingMastery", masteryProperty: "thrown", masteryValue: 2 }])]);
pick = "javelin";
await M.chooseStartMastery(kai, "jt", { picker: PICK });
console.log("only Thrown weapons offered:", shown.at(-1));
console.log(JSON.stringify(M.startMasteryOf(kai).map(x => `${x.from}: ${x.traitName} ${x.value} -> ${x.chosen || "(to choose)"}`)), "| Mastery:", JSON.stringify(M.masteryOf(kai)));
pick = "";
await M.chooseStartMastery(kai, "sh", { picker: PICK });
console.log("closing the window changes nothing:", JSON.stringify(M.startMasteryOf(kai).map(x => x.chosen)));
const before = shown.length;
await M.chooseStartMastery(character([feat("x", "Odd", [{ type: "mastery", mstTrait: "reload", mstValue: 3 }])]), "nope");
console.log("an unknown item: nothing asked:", shown.length === before);

console.log("--- the editor's sentences");
for (const x of [rulesOf("Test Card 108").find(x => x.what === "startingMastery"), { ruleType: "changesAction", what: "startingMastery", masteryProperty: "thrown", masteryValue: 2 }]) console.log(RQ.itemRules({ rules: [x] }).map(r => FX.plainText(FX.sentence(r))).join(" ; "));
