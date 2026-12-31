// Run with: node tools/tests/run.mjs (or node tools/tests/t532.mjs)
// v0.0.779 (the new Stacking, second half; book, Chapter 2, Stacking: "each one keeps its own duration"; archive/foundry-plans/stacking-plan.md C10 to C16):
// effects.mjs covers and createEffect (a covered instance is never made, a covered old one goes, the others keep their own clocks), Krysta's
// Resistances, Vulnerable twice, a source's condition, a Lingering, two allies' same aura (each its own instance, one counts: the old flip is gone),
// a linked condition, the instance that applies (rulequery.mjs appliesOf, shadowed), a next-roll rule spent on every instance, Stand and Prone.
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const hooks = {};
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, statusEffects: [{ id: "vulnerable" }, { id: "daunted" }, { id: "prone" }, { id: "hindered" }] };
globalThis.Hooks = { on: (h, f) => (hooks[h] ??= []).push(f), once() {} };
const fire = (h, ...args) => (hooks[h] ?? []).forEach(f => f(...args));
globalThis.ChatMessage = { create: async () => {}, getSpeaker: () => ({}) };
globalThis.ui = { notifications: { info() {}, error() {}, warn() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async h => h } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
const mkItem = (name, system = {}) => ({ uuid: `Item.${name}`, name, type: "effect", img: "i", system: { description: "", appliedToUser: false, rules: [], ends: {}, ...system }, toObject() { return { system: { name } }; } });
const items = [];
globalThis.game = { settings: { get: () => true, register() {} }, time: { worldTime: 0 }, user: { isActiveGM: true, isGM: true, id: "u1" }, items, packs: new Map(), combat: null, socket: { emit() {}, on() {} }, actors: [] };
let actor = null;
globalThis.fromUuid = async u => items.find(i => i.uuid === u) ?? (u === actor?.uuid ? actor : null);
globalThis.fromUuidSync = () => null;
let nextId = 1;
const mkActor = () => {
  const a = { uuid: "Actor.krysta", name: "Krysta", documentName: "Actor", type: "npc", isOwner: true, system: {}, statuses: new Set(), getFlag() {}, getActiveTokens: () => [],
    async createEmbeddedDocuments(t, docs) { const out = []; for (const d of docs) { const e = { ...d, id: "fx" + nextId++, parent: a, disabled: false, statuses: new Set(d.statuses), getFlag: (s, k) => d.flags?.[s]?.[k], setFlag: async (s, k, v) => { (d.flags[s] ??= {})[k] = v; }, delete: async () => a.deleteEmbeddedDocuments("ActiveEffect", [e.id]), update: async u => { for (const [k, v] of Object.entries(u)) { if (k === "name") e.name = v; else if (k.startsWith("flags.twod12.")) (d.flags.twod12 ??= {})[k.slice(13)] = v; } } }; a.effects.push(e); out.push(e); } return out; },
    async deleteEmbeddedDocuments(t, ids) { for (const id of ids) { const e = a.effects.find(x => x.id === id); if (!e) continue; a.effects.splice(a.effects.indexOf(e), 1); fire("deleteActiveEffect", e, {}, "u1"); } } };
  a.effects = []; a.effects.get = id => a.effects.find(e => e.id === id);
  return a;
};
const E = await import(ROOTURL + "module/effects.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const DF = await import(ROOTURL + "module/defense.mjs");
const AU = await import(ROOTURL + "module/automation.mjs");
E.registerEffectHooks();
let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 400)}` : ""}`); };
const fl = (e, k) => e.flags.twod12[k];
const inst = () => actor.effects.map(e => `${e.name} (${fl(e, "duration").until || "none"}${fl(e, "duration").until === "rounds" ? ` ${fl(e, "remaining")}` : ""})`).join(", ") || "none";
const rounds = n => ({ duration: { until: "rounds", rounds: n } });
const me = { actorUuid: "Actor.krysta" };

console.log("--- covers (pure)");
const c = (a, b) => E.covers(a, b);
console.log("2 for 3 rounds over 1 for 1:", c({ value: 2, until: "rounds", rounds: 3 }, { value: 1, until: "rounds", rounds: 1 }), "| 2 for 1 over 1 for 10:", c({ value: 2, until: "rounds", rounds: 1 }, { value: 1, until: "rounds", rounds: 10 }),
  "| equal:", c({ value: 1, until: "rounds", rounds: 2 }, { value: 1, until: "rounds", rounds: 2 }), "| the encounter over 5 rounds:", c({ value: 1, until: "endOfEncounter" }, { value: 1, until: "rounds", rounds: 5 }), "| the end of a turn over 1 round:", c({ value: 1, until: "endOfTurn" }, { value: 1, until: "rounds", rounds: 1 }));
check("covers: a value at least as high that ends no sooner", c({ value: 2, until: "rounds", rounds: 3 }, { value: 1, until: "rounds", rounds: 1 }) && !c({ value: 2, until: "rounds", rounds: 1 }, { value: 1, until: "rounds", rounds: 10 }) && c({ value: 1, until: "rounds", rounds: 2 }, { value: 1, until: "rounds", rounds: 2 }) && !c({ value: 1, until: "endOfTurn" }, { value: 1, until: "rounds", rounds: 1 }));

console.log("--- Krysta: Resistance Slash 1 for 10 rounds, then 2 for 1 round (the book's example)");
const stone = mkItem("Stone Skin", { hasValue: true, rules: [{ id: "r1", ruleType: "stats", stat: "resistance", subtype: "Sl", amount: "@value", timesValue: false }] });
items.push(stone);
actor = mkActor();
await E.createEffect(actor, stone, me, { value: 1, ...rounds(10) });
await E.createEffect(actor, stone, me, { value: 2, ...rounds(1) });
const res = () => RQ.resistRulesFor(actor).map(x => `${x.effect.name}: ${RQ.numberOf(x.rule.amount, { actor, effect: x.effect })}`).join(", ") || "none";
console.log("instances:", inst(), "| counts:", res(), "| off:", JSON.stringify([...RQ.shadowed(actor)]));
check("two instances, the 2 applies, the 1 shows off", actor.effects.length === 2 && res() === "Stone Skin 2: 2" && [...RQ.shadowed(actor).values()].join() === "Stone Skin 2 applies");
actor.effects[0].flags.twod12.remaining = 9; await actor.deleteEmbeddedDocuments("ActiveEffect", [actor.effects[1].id]);
console.log("a round later (the 2 ended):", inst(), "| counts:", res());
check("the 1 applies, with 9 rounds left", res() === "Stone Skin 1: 1" && fl(actor.effects[0], "remaining") === 9);

console.log("--- Vulnerable");
const vul = mkItem("Vulnerable", { hasValue: true, isCondition: true, rules: [{ id: "r1", ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { boons: 1, timesValue: true } }] });
items.push(vul);
actor = mkActor();
await E.createEffect(actor, vul, { actorUuid: "Actor.kaela" }, { value: 1, duration: { until: "endOfTurn" } });
await E.createEffect(actor, vul, { actorUuid: "Actor.tobin" }, { value: 1, duration: { until: "endOfTurn" } });
console.log("Vulnerable 1 twice, until the end of the same turn:", inst());
// v0.1.41 (Lucas, 2026-12-31: "foundry shouldn't delete old conditions, but keep them in there by faded"): one for each giver, the second drawn faint
check("one for each creature that gave it, one of them faint", actor.effects.length === 2 && RQ.shadowed(actor).size === 1 && actor.effects.map(e => e.origin).join() === "Actor.kaela,Actor.tobin");
await E.createEffect(actor, vul, { actorUuid: "Actor.tobin" }, { value: 1, duration: { until: "endOfEncounter" } });
await E.createEffect(actor, vul, { actorUuid: "Actor.kaela" }, { value: 2, ...rounds(1) });
console.log("then Vulnerable 1 for the encounter (it covers the end-of-turn one) and Vulnerable 2 for 1 round:", inst(), "| off:", JSON.stringify([...RQ.shadowed(actor)].map(([, w]) => w)), "| applies:", RQ.appliesOf(actor.effects).name);
check("Vulnerable 1 (encounter) and 2 (1 round); 2 applies", actor.effects.length === 2 && RQ.appliesOf(actor.effects).name === "Vulnerable 2");
const v2 = () => actor.effects.find(e => e.name === "Vulnerable 2");
const v2id = v2().id; v2().flags.twod12.remaining = 1;
await E.createEffect(actor, vul, { actorUuid: "Actor.kaela" }, { value: 2, ...rounds(2) });
await E.createEffect(actor, vul, { actorUuid: "Actor.kaela" }, { value: 2, ...rounds(2) });
console.log("Vulnerable 2 for 2 rounds, twice (v0.0.781: a tie renews):", inst(), "| remaining", fl(v2(), "remaining"));
check("the same instance again renews it (a new one, its duration fresh), still one Vulnerable 2", actor.effects.length === 2 && v2().id !== v2id && fl(v2(), "remaining") === 2);
console.log("covers is no tie-breaker: 2 for 2 over 2 for 2 both ways:", c({ value: 2, until: "rounds", rounds: 2 }, { value: 2, until: "rounds", rounds: 2 }));
const mantle = mkItem("Cinder Mantle", { rules: [{ id: "r1", ruleType: "stats", stat: "guard", amount: "5" }] });
items.push(mantle);
actor = mkActor(); actor.update = async () => {};
await E.createEffect(actor, mantle, me, rounds(3));
actor.effects[0].flags.twod12.guardLeft = 2;
await E.createEffect(actor, mantle, me, rounds(3));
console.log("Kaela's Cinder Mantle at 2 of 5 Guard, cast again:", inst(), "| guardLeft", actor.effects.map(e => fl(e, "guardLeft")).join());
check("a recast renews its Guard", actor.effects.length === 1 && fl(actor.effects[0], "guardLeft") === 5);

console.log("--- a condition with a source; Rage again; a Lingering");
const daunt = mkItem("Daunted", { isCondition: true, rules: [{ id: "r1", ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: ["self:sees:origin"] }] });
const rage = mkItem("Rage", { rules: [{ id: "r1", ruleType: "rolls", whoseRolls: "theirs", empowered: { amount: 2 } }] });
const ling = mkItem("Lingering", { isCondition: true, rules: [{ id: "r1", ruleType: "atMoment", moment: "turnEnd", when: ["user:is:self"], does: "damage", dice: "1" }], ends: { save: { attribute: "betterOfBodyInstinct", dc: 13, rolled: "withShakeOff", onTier2: "halvedAndEnds" } }, ifAppliedAgain: { stacking: "onePerSubtype" } });
items.push(daunt, rage, ling);
actor = mkActor();
await E.createEffect(actor, daunt, { actorUuid: "Actor.wisp" }, rounds(3));
await E.createEffect(actor, daunt, { actorUuid: "Actor.ogre" }, rounds(1));
console.log("Daunted of the Grave Wisp (3 rounds), then of the Ogre Chieftain (1 round):", inst(), "| from", actor.effects.map(e => e.origin).join());
check("another source replaces", actor.effects.length === 1 && actor.effects[0].origin === "Actor.ogre");
await E.createEffect(actor, rage, me, rounds(3)); await E.createEffect(actor, rage, me, rounds(5));
console.log("Rage 3 rounds, then 5:", inst());
check("equal values: lasts until the last ends (one instance, 5)", actor.effects.filter(e => e.name === "Rage").length === 1 && fl(actor.effects.find(e => e.name === "Rage"), "remaining") === 5);
actor = mkActor();
await E.createEffect(actor, ling, me, { bleed: { dmg: "1d4" } }); await E.createEffect(actor, ling, me, { bleed: { dmg: "1d8" } }); await E.createEffect(actor, ling, me, { bleed: { dmg: "1d6" } });
console.log("Lingering 1d4, then 1d8, then 1d6:", actor.effects.map(e => e.name).join(", "));
check("a Lingering keeps the higher average", actor.effects.length === 1 && /1d8/.test(actor.effects[0].name));

console.log("--- two allies' same aura (aura.mjs: one Effect a source)");
const ward = mkItem("Warding Aura", { rules: [{ id: "r1", ruleType: "stats", stat: "defense", defense: "every", amount: 1, countsAs: "bonus", named: "support" }] });
items.push(ward);
actor = mkActor();
await E.createEffect(actor, ward, { actorUuid: "Actor.aveline" }, null, { auraFrom: "Actor.aveline|a|0" });
await E.createEffect(actor, ward, { actorUuid: "Actor.durgan" }, null, { auraFrom: "Actor.durgan|d|0" });
const ad = () => DF.defenseBonus(actor, "armor", new Set()).total;
console.log("Sylwen in Aveline's and Durgan's:", actor.effects.map(e => fl(e, "auraFrom")).join(", "), "| AD +", ad());
check("two instances (the second no longer deletes the first: no flip), +1 once", actor.effects.length === 2 && ad() === 1);
await E.createEffect(actor, ward, me, rounds(2));
console.log("the same Effect given directly too:", actor.effects.length, "instances | AD +", ad());
await actor.deleteEmbeddedDocuments("ActiveEffect", actor.effects.filter(e => fl(e, "auraFrom")?.startsWith("Actor.aveline")).map(e => e.id));
console.log("Aveline walks away:", actor.effects.map(e => fl(e, "auraFrom") || "direct").join(", "), "| AD +", ad());
check("the auras untouched by a direct one; leaving one keeps the other", actor.effects.length === 2 && ad() === 1);

console.log("--- a linked condition: each parent its own");
const hind = mkItem("Hindered", { isCondition: true, rules: [{ id: "r1", ruleType: "stats", stat: "speed", amount: "floor(speed/2)", countsAs: "setTo" }] });
const prone = mkItem("Prone", { isCondition: true, rules: [{ id: "r1", ruleType: "coreBehavior", behavior: "lowPosture" }, { id: "r2", ruleType: "grants", effect: { name: "Hindered" } }] });
const trip = mkItem("Tripwire", { rules: [{ id: "r1", ruleType: "coreBehavior", behavior: "lowPosture" }, { id: "r2", ruleType: "grants", effect: { name: "Hindered" } }] });
items.push(hind, prone, trip);
actor = mkActor();
await E.createEffect(actor, prone, me, rounds(1)); await E.createEffect(actor, trip, me, rounds(3));
console.log("Prone (1 round) and Tripwire (3 rounds), each bringing Hindered:", actor.effects.map(e => `${e.name}${fl(e, "linkedTo") ? ` (with ${actor.effects.find(p => p.id === fl(e, "linkedTo"))?.name})` : ""}`).join(", "));
await actor.deleteEmbeddedDocuments("ActiveEffect", [actor.effects.find(e => e.name === "Prone").id]);
console.log("Prone ends:", actor.effects.map(e => e.name).join(", "));
check("each parent brings its own; the second keeps its Hindered", actor.effects.some(e => e.name === "Hindered" && actor.effects.find(p => p.id === fl(e, "linkedTo"))?.name === "Tripwire"));

console.log("--- a next-roll rule spent on every instance; once a round by the effect");
actor = mkActor();
const nx = { id: "r1", ruleType: "rolls", whoseRolls: "theirs", nextRollOnly: true, boonsAndBanes: { boons: 1 } };
const feint = mkItem("Feint Edge", { rules: [nx] });
items.push(feint);
await E.createEffect(actor, feint, me, null, { auraFrom: "k1" }); await E.createEffect(actor, feint, me, null, { auraFrom: "k2" });
const boons = () => E.modifierList(actor, new Set(["strike"]), []).filter(m => m.boons).length;
console.log("two instances:", actor.effects.length, "| Boon lines:", boons());
await AU.markSpent(actor, [`${actor.effects[0].id}|r1`]);
console.log("the first spent: instances left", actor.effects.length, "| Boon lines:", boons());
check("one Boon line; spending it spends both", actor.effects.length === 0);
const a2 = mkActor(); await E.createEffect(a2, feint, me, null, { auraFrom: "k1" }); await E.createEffect(a2, feint, me, null, { auraFrom: "k2" });
console.log("onceKey of the two:", AU.onceKey(a2.effects[0], "m", 0), "/", AU.onceKey(a2.effects[1], "m", 0));
check("once a round: one key for the effect", AU.onceKey(a2.effects[0], "m", 0) === AU.onceKey(a2.effects[1], "m", 0));

console.log("--- the readers of one condition");
const src = f => fs.readFileSync(new URL(`module/${f}`, ROOTURL), "utf8");
console.log("Stand ends every Prone (every lowPosture Effect):", src("actions.mjs").includes('await endCore(freed ?? actor, "lowPosture")') && src("helpally.mjs").includes('.filter(e => effectRules(e).some(r => r.ruleType === "coreBehavior" && r.behavior === behavior)).map(e => e.id)'));
console.log("the end-of-turn Save skips an instance that doesn't apply:", src("conditions.mjs").includes("!off.has(x.id)"), "| the token draws one icon:", src("tokenfx.mjs").includes("shadowed(actor)"), "| the dock and the sheet draw it off:", src("effects.mjs").includes('" fx-off"') && src("pcsheet.mjs").includes("offFx.has"));
console.log("the HUD's +1 and the rider's raise act on the instance that applies:", (src("effects.mjs").match(/appliesOf\(/g) ?? []).length === 2);
console.log("the editor's default:", src("fxsheet.mjs").includes("Each keeps its own time; the highest applies"));
console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exit(1);
