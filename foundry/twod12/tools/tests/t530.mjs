// Run with: node tools/tests/run.mjs (or node tools/tests/t530.mjs)
// The new Stacking (archive/foundry-plans/stacking-plan.md step 1; book, Chapter 2, Stacking): the numbers frozen on v0.0.777 before any change. (a) Each pregen's
// and the four NPCs' Speed, Armor Defense, Ward Defense, Body DC and Steadiness, as the data model and the readers compute them (they must not move).
// (b) Hand-made cases: Bulky and a -1 Speed Effect, two unnamed +1 AD, Support 1 twice, five +1 AD, two copies of one Gear, Vulnerable 1 and 2,
// Hindered twice and two halvings, Steadiness from two cards. v0.0.778 changes only the lines the new rule names (the sums, the same effect once).
import * as K from "./t501-corpus.mjs";
K.stubs();
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const E = await import(ROOTURL + "module/effects.mjs");
const SM = await import(ROOTURL + "module/speedmods.mjs");
const DF = await import(ROOTURL + "module/defense.mjs");
const D = await import(ROOTURL + "module/data.mjs");
const C = await import("../content.mjs");

const getFlag = function (s, k) { return this.flags?.[s]?.[k]; };
// (a) the pregens and the NPCs, through the data model (as t227)
console.log("--- (a) the pregens and the NPCs");
const derive = (a, npc) => {
  const items = (a.items ?? []).map(i => ({ ...i, id: i._id ?? i.name, uuid: `Item.${i._id ?? i.name}`, system: { ...i.system, traits: new Set(i.system?.traits ?? []) }, flags: i.flags ?? {}, getFlag }));
  const actor = { name: a.name, uuid: `Actor.${a.name}`, items, itemTypes: Object.groupBy(items, i => i.type), effects: [], appliedEffects: [], flags: a.flags ?? {}, getFlag, type: npc ? "npc" : "character", statuses: new Set() };
  const sys = { ...structuredClone(a.system), parent: actor, rallyUsed: 0, bodyWounds: 0, mindWounds: 0, exhausted: 0, bodyDamage: 0, mindDamage: 0, damage: {}, guard: 0 };
  (npc ? D.NpcData : D.CharacterData).prototype.prepareDerivedData.call(sys);
  actor.system = sys;
  return actor;
};
const defs = a => {
  const ad = DF.defenseBonus(a, "armor", new Set()), wd = DF.defenseBonus(a, "ward", new Set()), bd = DF.defenseBonus(a, "body", new Set());
  return `Speed ${a.system.moveSpeed} | AD ${a.system.armorDC + ad.total} | WD ${a.system.wardDC + wd.total} | Body DC ${11 + (Number(a.system.attributes?.body) || 0) + bd.total} | Steadiness ${DF.steadinessOf(a).total}`;
};
for (const p of C.pcs) console.log(`${p.name}: ${defs(derive(p, false))}`);
for (const n of ["Orc Warrior", "Goblin Sneak", "Grave Wisp", "Ogre Chieftain"]) console.log(`${n}: ${defs(derive(C.actors.find(a => a.name === n), true))}`);

// (b) hand-made cases
console.log("--- (b) hand-made cases");
const docOf = n => C.docs.find(d => d.name === n);
let seq = 0;
/** An applied Effect: rules, a value, its card (slug and effectUuid), as createEffect writes it. */
const fx = (name, rules, { value, card = name, origin = "" } = {}) => {
  const fl = { rules: rules.map(r => FR.normRule(r)), effectUuid: `Item.${card}`, slug: card.toLowerCase().replace(/\W+/g, "-"), duration: { until: "", rounds: 1 }, ...(value ? { value, baseName: name } : {}) };
  return { id: `fx${++seq}`, name: value ? `${name} ${value}` : name, origin, disabled: false, statuses: new Set(), flags: { twod12: fl }, getFlag };
};
const gear = (id, name, rules) => ({ id, uuid: `Item.${id}`, name, type: "gear", system: { use: "worn", inUse: true, quantity: 1, rules }, flags: { twod12: {} }, getFlag });
const armorItem = name => { const d = C.docs.find(x => x.type === "armor" && x.name === name); return { id: "arm", uuid: "Item.arm", name, type: "armor", system: { ...structuredClone(d.system), worn: true }, flags: { twod12: {} }, getFlag }; };
const pc = (name, effects = [], items = []) => ({ id: name, name, uuid: `Actor.${name}`, type: "character", effects, items, itemTypes: Object.groupBy(items, i => i.type), statuses: new Set(), system: { escalation: 0, steadiness: 1, attributes: { body: 2, mind: 1, appeal: 0, instinct: 1 } }, flags: { twod12: {} }, getFlag, getActiveTokens: () => [] });
const npc = (name, effects = []) => ({ ...pc(name, effects), type: "npc" });
const adOf = a => { const b = DF.defenseBonus(a, "armor", new Set()); return `${b.total >= 0 ? "+" : ""}${b.total} [${b.parts.map(p => `${p.name} ${p.bonus}`).join(", ")}]`; };
const defRule = (amount, named = "") => ({ id: "r1", ruleType: "stats", stat: "defense", defense: "armor", amount, countsAs: "bonus", ...(named ? { named } : {}) });
const speedRule = (amount, countsAs = "bonus") => ({ id: "r1", ruleType: "stats", stat: "speed", amount, countsAs });

const durgan = pc("Durgan", [fx("Leaden Limbs", [speedRule(-1)])], [armorItem("Gothic Harness")]);
console.log(`Bulky (Gothic Harness) and a -1 Speed Effect, Speed 5: ${SM.applySpeedMods(durgan, 5)} | without the Effect: ${SM.applySpeedMods(pc("Durgan", [], [armorItem("Gothic Harness")]), 5)} | the parts: ${JSON.stringify(SM.speedModParts(durgan, 5))}`);
console.log(`two different -1 Speed Effects, Speed 5: ${SM.applySpeedMods(pc("Kaela", [fx("Leaden Limbs", [speedRule(-1)]), fx("Mud", [speedRule(-1)])]), 5)}`);
console.log(`two unnamed +1 AD (different cards): ${adOf(pc("Aveline", [fx("Shield Wall", [defRule(1)]), fx("Stone Skin", [defRule(1)])]))}`);
console.log(`Support +1 AD twice (different cards): ${adOf(pc("Aveline", [fx("Rally Banner", [defRule(1, "support")]), fx("Guardian's Word", [defRule(1, "support")])]))}`);
console.log(`Support +1 three times (different cards): ${adOf(pc("Aveline", [fx("Rally Banner", [defRule(1, "support")]), fx("Guardian's Word", [defRule(1, "support")]), fx("Oath Ward", [defRule(1, "support")])]))}`);
console.log(`five +1 AD (different cards): ${adOf(pc("Tobin", ["A", "B", "C", "D", "E"].map(x => fx(`Ward ${x}`, [defRule(1)]))))}`);
console.log(`the same card twice (+1 AD): ${adOf(pc("Tobin", [fx("Shield Wall", [defRule(1)]), fx("Shield Wall", [defRule(1)])]))}`);
console.log(`two -1 AD penalties (different cards): ${adOf(pc("Tobin", [fx("Sunder", [defRule(-1)]), fx("Rust", [defRule(-1)])]))}`);
console.log(`no armor and four -1 AD (different cards): ${adOf(pc("Kaela", ["A", "B", "C", "D"].map(x => fx(`Sunder ${x}`, [defRule(-1)]))))}`);
const stealthRule = { id: "r1", ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["roll:skill:stealth"] };
const sylwen = pc("Sylwen", [], [gear("g1", "Soft Boots", [stealthRule]), gear("g2", "Soft Boots", [stealthRule])]);
const stealthT = new Set(["instinct", "__check", "__skill:stealth"]);
const lines = (list) => list.filter(m => m.boons || m.banes).map(m => `${m.name} ${m.boons ? `${m.boons} Boon` : `${m.banes} Bane`}${m.match ? "" : ` n/a (${m.naWhy})`}`).join(", ") || "none";
console.log(`two of the same Gear (1 Boon on Stealth), a Stealth Check: ${lines(E.modifierList(sylwen, stealthT, [], null, { withDropped: true }))}`);
const vul = docOf("Vulnerable").system.rules;
const goblin = npc("Goblin Sneak", [fx("Vulnerable", vul, { value: 1 }), fx("Vulnerable", vul, { value: 2 })]);
const strikeT = new Set(["weapon", "strike", "melee"]);
console.log(`Vulnerable 1 and Vulnerable 2 on the target, a Strike: ${lines(E.modifierList(pc("Kaela"), strikeT, [goblin], null, { withDropped: true }))}`);
console.log(`  its Save turned around: ${E.saveTurnAround(goblin, pc("Kaela"), ["spell"]).map(m => `${m.name} ${m.banes} Bane`).join(", ") || "none"}`);
const hind = docOf("Hindered").system.rules;
console.log(`Hindered twice (one card), Speed 6: ${SM.applySpeedMods(npc("Orc Warrior", [fx("Hindered", hind), fx("Hindered", hind)]), 6)}`);
console.log(`Hindered and another card's halving, Speed 6: ${SM.applySpeedMods(npc("Orc Warrior", [fx("Hindered", hind), fx("Mire", [speedRule("floor(speed/2)", "setTo")])]), 6)}`);
console.log(`Hindered and -1 Speed, Speed 6: ${SM.applySpeedMods(npc("Orc Warrior", [fx("Hindered", hind), fx("Leaden Limbs", [speedRule(-1)])]), 6)}`);
const stdRule = amount => ({ id: "r1", ruleType: "stats", stat: "defense", defense: "steadiness", amount, countsAs: "increase" });
console.log(`Steadiness 1 with +1 from two cards: ${DF.steadinessOf(pc("Durgan", [fx("Brace", [stdRule(1)]), fx("Root", [stdRule(1)])])).total}`);
