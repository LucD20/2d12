// Run with: node tools/tests/run.mjs (or node tools/tests/t386.mjs)
// Playtest 24 (heartfire-heat, a failed checklist test): Heartfire's heat dice show before Damage is clicked: on the roll dialog's Tier lines and the
// chat card's damage line (blood.mjs bloodPreview reads what bloodOnUse will give, without changing anything; heatTiers gives the same instances
// rollDamage adds; actions.mjs attackModelParts' extraTiers puts them on Tiers 2 and 3). The setup is t364's (Kaela, her Fireblood Feature).
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
const turnHooks = [];
globalThis.Hooks = { on(name, fn) { if (name === "combatTurnChange") turnHooks.push(fn); }, once() {}, callAll() {} }; globalThis.CONFIG = { statusEffects: [] }; globalThis.Combat = class {};
globalThis.game = { settings: { get: () => false }, user: { id: "u", isActiveGM: true, isGM: true }, users: [], combat: null, items: [], packs: new Map(), actors: [], socket: { emit() {} } };
const warns = [];
globalThis.ui = { notifications: { warn: t => warns.push(t), info() {} } };
const chat = [];
globalThis.ChatMessage = { create: async d => { chat.push(String(d.content ?? "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()); return {}; }, getSpeaker: () => ({}) };
const ROOTURL = new URL("../../", import.meta.url).href;
const B = await import(ROOTURL + "module/blood.mjs");
const R = await import(ROOTURL + "module/roundrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const AU = await import(ROOTURL + "module/automation.mjs");
const CCD = await import(ROOTURL + "module/ccdamage.mjs");
const C = await import(ROOTURL + "tools/content.mjs");
const doc = (t, n) => C.docs.find(d => d.type === t && d.name === n);
Object.assign(globalThis.game, { user: { id: "u", isActiveGM: true, isGM: true }, users: [], socket: { emit() {} }, settings: { get: () => false } });   // content.mjs sets its own game
const FS = ["power", "ranged", "strike", "fire", "spell", "evocation"];

// Kaela as the system sees her: her Features carry their rules; the compendium's Fireblood Effect answers their uuid
const fbFeature = doc("feature", "Fireblood"), ubFeature = doc("feature", "Unburnt"), fbEffect = doc("effect", "Fireblood");
const fbUuid = fbFeature.system.rules.find(r => r.ruleType === "atMoment" && r.moment === "actionUse").effect.uuid;
const fbItem = { uuid: fbUuid, name: fbEffect.name, img: fbEffect.img, type: "effect", system: fbEffect.system };
globalThis.fromUuid = async u => (u === fbUuid ? fbItem : null);
const mkActor = (name, feats) => {
  const effs = []; let seq = 1; const flags = {};
  const wrap = d => { const e = { ...d, id: `e${seq++}`, disabled: false, getFlag: (ns, k) => e.flags?.[ns]?.[k], update: async u => { for (const [k, v] of Object.entries(u)) { if (k === "name") e.name = v; else if (k.startsWith("flags.twod12.")) e.flags.twod12[k.slice(13)] = v; } }, delete: async () => { const i = effs.indexOf(e); if (i >= 0) effs.splice(i, 1); } }; return e; };
  const items = feats.map((f, i) => ({ id: `f${i}`, uuid: `Actor.${name}.Item.f${i}`, name: f.name, type: "feature", system: f.system, getFlag: () => undefined }));
  const a = { id: name, uuid: `Actor.${name}`, name, type: "character", isOwner: true, system: { escalation: 3, powerMod: 2, attributes: {} }, statuses: new Set(), items, itemTypes: { feature: items },
    get effects() { return Object.assign(effs, { get: id => effs.find(x => x.id === id) }); },
    getFlag: (ns, k) => flags[k], setFlag: async (ns, k, v) => { flags[k] = v; },
    async createEmbeddedDocuments(type, docs) { const made = docs.map(d => wrap(JSON.parse(JSON.stringify(d)))); effs.push(...made); return made; },
    async deleteEmbeddedDocuments(type, ids) { for (const id of ids) { const i = effs.findIndex(x => x.id === id); if (i >= 0) effs.splice(i, 1); } } };
  return a;
};
const kaela = mkActor("Kaela", [fbFeature, ubFeature]);
globalThis.fromUuidSync = u => (u === kaela.uuid ? kaela : null);
const fight = { started: true, id: "c1", round: 1, turn: 0, combatant: null, combatants: Object.assign([{ id: "k", actor: kaela }], { get: id => (id === "k" ? { actor: kaela } : null) }) };
globalThis.game.combat = fight;
const spell = (name, ap, traits = FS, extra = {}) => ({ name, system: { traits: new Set(traits), ...extra }, getFlag: () => undefined });
const use = async (item, ap) => { const blood = await B.bloodOnUse(kaela, item, ap, fight); const got = await AU.applyAfterActionMoments(kaela, item, ap, { released: Number(blood?.release) > 0, combat: fight }); await B.bloodSpend(kaela, blood); return { release: blood?.release ?? 0, heat: blood?.heat ?? 0, gained: got.length > 0, source: blood?.source ?? "" }; };
const stacks = () => B.bloodStacks(kaela), names = () => kaela.effects.map(e => e.name).join(", ") || "none";
const turn = (round, t = 0) => { fight.round = round; fight.turn = t; };


const fs = await import("node:fs"), src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const heart = doc("action", "Heartfire"), hv = heart.system.versions[0];
const hItem = { name: "Heartfire", system: { ...heart.system, traits: new Set(heart.system.traits) }, getFlag: () => undefined };
console.log("--- heatTiers (pure)");
console.log("2 stacks on Heartfire:", JSON.stringify(B.heatTiers(2, hv)), "| none held:", JSON.stringify(B.heatTiers(0, hv)), "| a Version with no heat rule:", JSON.stringify(B.heatTiers(2, { t2: [] })));
console.log("--- bloodPreview: what the use will give, nothing changed");
console.log("no combat:", JSON.stringify(B.bloodPreview(kaela, hItem, { started: false })));
await AU.applyEncounterStartEffects(kaela);
await B.stackEffect(kaela)?.update?.({ "flags.twod12.value": 2 });
const before = JSON.stringify(kaela.effects.map(e => [e.name, e.flags?.twod12?.value]));
console.log("2 stacks held, Heartfire:", JSON.stringify(B.bloodPreview(kaela, hItem, fight)), "| unchanged:", JSON.stringify(kaela.effects.map(e => [e.name, e.flags?.twod12?.value])) === before, "| bloodOnUse agrees:", (await B.bloodOnUse(kaela, hItem, 2, fight))?.heat);
console.log("a Weapon Strike (the filter doesn't answer):", JSON.stringify(B.bloodPreview(kaela, { name: "Dagger", system: { traits: new Set(["arms", "strike"]) } }, fight)), "| Stoke itself:", JSON.stringify(B.bloodPreview(kaela, { name: "Stoke", system: { traits: new Set(["sorcerer"]), bloodRelease: true } }, fight)));
// v0.0.616: the release readied is the Stoked Effect the releasing Action's Version gives (fx.all), applied this turn
const STOKED = "Compendium.twod12.effects.Item.stoked";
kaela.items.push({ id: "s", name: "Stoke", type: "action", system: { bloodRelease: true, versions: [{ ap: 1, fx: { all: [{ uuid: STOKED }] } }] } });
const [stokedFx] = await kaela.createEmbeddedDocuments("ActiveEffect", [{ name: "Stoked", flags: { twod12: { effectUuid: STOKED, appliedRound: fight.round, appliedTurn: fight.turn } } }]);
const pvS = B.bloodPreview(kaela, hItem, fight);
console.log("Stoked this turn: released, no heat:", JSON.stringify(pvS), "| the Tiers' dice before rolling (v0.0.616):", JSON.stringify(Object.fromEntries(Object.entries(B.bloodTiers(pvS, hv)).map(([t, l]) => [t, l.map(i => `${i.dice} ${i.subtype} (${i.source})`)]))), "| a creature without the Feature:", JSON.stringify(B.bloodPreview(mkActor("Durgan", []), hItem, fight)));
await kaela.deleteEmbeddedDocuments("ActiveEffect", [stokedFx.id]);
console.log("--- the Tier lines (actions.mjs attackModelParts, as the roll dialog and the card call it)");
globalThis.foundry.applications.ux.TextEditor.implementation = { enrichHTML: async t => String(t ?? "") };
const ACT = await import(ROOTURL + "module/actions.mjs");
const mk = await ACT.attackModelParts({ it: hItem.system, item: hItem, version: hv, weapon: null, cardCtx: { item: hItem, weapon: null, isWeapon: false, attrMode: "", attrVal: 2 }, fxn: { all: [], t1: [], t2: [], t3: [] }, fxNames: () => "", areaSize: 0, chip: "Power", extraTiers: B.heatTiers(2, hv) });
const line = n => mk.outcomes[n].parts.map(p => `${p.t}${p.sub ? ` ${p.sub}` : ""}`).join(" + ");
console.log("Tier 1:", line(1), "| Tier 2:", line(2), "| Tier 3:", line(3));
const A = src("module/actions.mjs");
console.log("the roll dialog and the card both take them:", (A.match(/extraTiers: bloodTiers\(bloodPv, (?:v|version)\)/g) ?? []).length, "| read before the card is built:", A.indexOf("bloodPv = bloodPreview(actor, item)") < A.indexOf("extraTiers: bloodTiers(bloodPv, version)") && A.indexOf("extraTiers: bloodTiers(bloodPv, version)") < A.indexOf("blood = await bloodOnUse(actor, item, apCost)"));
