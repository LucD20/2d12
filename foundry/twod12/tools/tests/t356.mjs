// Run with: node tools/tests/run.mjs (or node tools/tests/t356.mjs)
// v0.0.606 (Pack 2 — Effects Unification Runtime Cutover & Conditions Unification):
//   1. rulequery.mjs: rulesOfKind across all 8 hosts (incl. host gating: wielded weapon, worn armor, worn or held gear, owned folk),
//      hasCore, effectPolarity, enforceExclusivity, ruleActive gate filtering, spendableIds, grantsFromRules
//   2. All 20 canonical Conditions in tools/content.mjs (rulesOn: true, canonical rules[], zero legacy settings)
//   3. "called-out" removed from CONFIG.statusEffects & statuspal.mjs; 3 Spotter effects moved to DEPRECATED
//   4. General sense.perceiveShift rule (-1 better, +1 worse, shiftExcludeOrigin) in senses.mjs
//   5. Strict Condition item enforcement in wrapConditions & applyCondition (no bare-status fallback for real Conditions)
//   6. appliedflags.mjs deleted, TWOD12.effectSettings removed, zero runtime imports of appliedflags.mjs
//   7. Dynamic ActiveEffect creators emit canonical rules[] + ends (applyBoonEffect, applyFeintEffect (v0.0.683: an Effect item), applyFeintNoReactions (v0.0.686: an Effect item), createEffect)
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const ROOTURL = new URL("../../", import.meta.url).href;
const ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
const deep = () => new Proxy(function () {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()), construct: () => deep(), apply: () => deep() });
globalThis.foundry = deep();
Object.assign(globalThis.foundry, { utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)), escapeHTML: s => String(s), mergeObject: (a, b) => ({ ...a, ...b }) } });
for (const n of ["Combat", "Combatant", "Actor", "Item", "ChatMessage", "TokenDocument", "Token", "Roll", "ActiveEffect", "Region", "JournalEntry", "Scene", "Application", "TextEditor"]) globalThis[n] ??= class { static create() {} };
globalThis.Hooks = { on() {}, once() {} };
globalThis.CONFIG = { Canvas: {}, TextEditor: { enrichers: [] }, statusEffects: [], specialStatusEffects: { BLIND: "blind" } };
globalThis.game = { settings: { get: () => false }, user: { isGM: true, isActiveGM: true, id: "u", targets: new Set() }, items: [], packs: new Map(), actors: [], combat: null, socket: { emit() {}, on() {} } };
globalThis.ui = { notifications: { info() {}, warn() {}, error() {} } };
globalThis.fromUuidSync = () => null;
globalThis.fromUuid = async () => null;

const CFG = await import(ROOTURL + "module/config.mjs");
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const FX = await import(ROOTURL + "module/effects.mjs");
const SN = await import(ROOTURL + "module/senses.mjs");
const SP = await import(ROOTURL + "module/statuspal.mjs");
const CN = await import(ROOTURL + "tools/content.mjs");

// Re-install clean game mock after content.mjs loads
globalThis.game = { settings: { get: () => false }, user: { isGM: true, isActiveGM: true, id: "u", targets: new Set() }, items: [], packs: new Map(), actors: [], combat: null, socket: { emit() {}, on() {} } };

console.log("--- 1. rulequery.mjs across all 8 hosts & host gating");
{
  const mkItem = (id, type, name, rules, extra = {}) => ({ id, type, name, uuid: `Item.${id}`, system: { rulesOn: true, rules: rules.map(r => FR.normRule(r)), ...extra }, getFlag: () => undefined });
  const mkAE = (id, name, rules, extra = {}) => ({
    id, name, disabled: false, statuses: new Set(), flags: { twod12: { rules: rules.map(r => FR.normRule(r)), ...(extra.flags ?? {}) } },
    getFlag(s, k) { return s === "twod12" ? this.flags.twod12[k] : undefined; }, ...extra
  });
  const actRule = (boons, when = null) => ({ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons }, ...(when ? { when } : {}) });
  const items = [
    mkItem("f1", "feature", "Feat", [actRule(1)]),
    mkItem("t1", "talent", "Tal", [actRule(1)]),
    mkItem("a1", "action", "Act", [actRule(1)]),
    mkItem("w1", "weapon", "Wielded Sword", [actRule(1)], { wielded: true }),
    mkItem("w2", "weapon", "Sheathed Dagger", [actRule(1)], { wielded: false }),
    mkItem("ar1", "armor", "Worn Plate", [actRule(1)], { worn: true }),
    mkItem("ar2", "armor", "Packed Mail", [actRule(1)], { worn: false }),
    mkItem("g1", "gear", "Worn Charm", [actRule(1)], { use: "worn", inUse: true }),
    mkItem("g2", "gear", "Stashed Charm", [actRule(1)], { use: "worn", inUse: false }),
    mkItem("sp1", "folk", "Elf", [{ ruleType: "coreBehavior", behavior: "cornerPeek" }])
  ];
  const byType = t => items.filter(i => i.type === t);
  const actor = {
    id: "hero", uuid: "Actor.hero", name: "Hero", type: "character", isOwner: true,
    system: { escalation: 2, bloodied: true, strained: false },
    statuses: new Set(["bloodied"]),
    effects: [
      mkAE("e1", "Blessing", [actRule(1, [{ atLeast: ["self:escalation", 2] }, "self:bloodied"])]),
      mkAE("e2", "Gated High", [actRule(1, [{ atLeast: ["self:escalation", 4] }])]),
      mkAE("e3", "Low Posture", [{ ruleType: "coreBehavior", behavior: "lowPosture" }])
    ],
    items,
    itemTypes: {
      feature: byType("feature"), talent: byType("talent"), action: byType("action"),
      weapon: byType("weapon"), armor: byType("armor"), gear: byType("gear"), folk: byType("folk")
    }
  };
  const actNames = RQ.rulesOfType(actor, "rolls").map(x => x.effect.name).sort();
  console.log("active act hosts (7 expected, excluding unwielded/unworn/uncarried/minEsc4):", actNames.join(", "));
  console.log("hasCore cornerPeek (from Folk):", RQ.hasCore(actor, "cornerPeek"), "| lowPosture (from AE):", RQ.hasCore(actor, "lowPosture"), "| heldInReach:", RQ.hasCore(actor, "heldInReach"));
  console.log("effectPolarity buff/debuff/neutral:",
    RQ.effectPolarity(mkAE("p1", "Buff", [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 } }])),
    RQ.effectPolarity(mkAE("p2", "Debuff", [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 } }])),
    RQ.effectPolarity(mkAE("p3", "Note", [{ ruleType: "rolls", whoseRolls: "theirs", showsNote: { title: "Info", text: "x" } }])));
  console.log("spendableIds:", JSON.stringify(RQ.spendableIds([FR.normRule({ id: "s1", ruleType: "rolls", whoseRolls: "theirs", nextRollOnly: true, boonsAndBanes: { boons: 1 } }), FR.normRule({ id: "s2", ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 } })])));
  console.log("grantsFromRules:", JSON.stringify(RQ.grantsFromRules([FR.normRule({ ruleType: "grants", action: { name: "Weapon Attack" }, actionAs: "uses", useCount: 2, apCost: 1, boonsAndBanes: { boons: 1 }, distinctTargets: true })]).map(g => ({ spec: g.spec, count: g.count, ap: g.ap, boons: g.boons, distinct: g.distinct }))));
}

console.log("--- 2. enforceExclusivity (group cap + oldest removal)");
{
  const deleted = [];
  const mkG = (id, name, group, seq, max = 1) => ({ id, name, origin: "Actor.src", disabled: false, flags: { twod12: { appliedAt: 1000 + seq, appliedSeq: seq, ifAppliedAgain: { exclusiveGroup: group, exclusiveGroupMax: max } } }, getFlag(s, k) { return s === "twod12" ? this.flags.twod12[k] : undefined; } });
  const a = { effects: [mkG("a1", "Stance A", "stance", 1, 1), mkG("a2", "Stance B", "stance", 2, 1), mkG("x1", "Other", "aura", 3, 1)], deleteEmbeddedDocuments: async (t, ids) => deleted.push(...ids) };
  await RQ.enforceExclusivity(a, "Actor.src", { exclusiveGroup: "stance", exclusiveGroupMax: 1 }, { actors: [a], excludeIds: new Set(["a2"]) });
  console.log("dropped oldest in group:", JSON.stringify(deleted));
}

console.log("--- 3. All 20 canonical Conditions + called-out removal + Spotter deprecated");
{
  const conds = CN.docs.filter(d => d.pack === "conditions");
  const allCanonical = conds.every(d => !("rulesOn" in d.system) && Array.isArray(d.system.rules) && d.system.rules.length > 0 && !d.system.settings?.length);
  console.log("condition count:", conds.length, "| all canonical (rules[], no rulesOn, no settings):", allCanonical);
  const tw = src("module/twod12.mjs");
  const stBlock = tw.slice(tw.indexOf("CONFIG.statusEffects = ["), tw.indexOf("].map(([id, img])"));
  console.log("called-out gone from twod12.mjs:", !stBlock.includes('"called-out"'), "| gone from statuspal.mjs:", !SP.STATUS_GROUPS.some(g => g.ids.includes("called-out")));
  const spotter = ["Called-Out", "Find the Gap", "Keep Low"];
  console.log("Spotter 3 in REMOVED_B5:", spotter.every(n => CN.REMOVED_B5.includes(n)), "| not in active docs:", spotter.every(n => !CN.docs.some(d => d.name === n)));
  const co = CN.deprecatedDocs.find(d => d.name === "Called-Out");
  console.log("deprecated Called-Out uses canonical senses.perceivedShift -1:", co?.system?.rules?.[0]?.ruleType === "senses" && co?.system?.rules?.[0]?.perceivedShift === -1);
}

console.log("--- 4. General sense.perceiveShift in senses.mjs");
{
  console.log("shiftPerception -1 (Hidden -> Obscured):", SN.shiftPerception(["hidden", "Hearing"], -1, "Called-Out").join(" / "),
    "| +1 (Clear -> Obscured):", SN.shiftPerception(["clear", "Sight"], 1, "Haze").join(" / "),
    "| +1 (Obscured -> Hidden):", SN.shiftPerception(["obscured", "Sight"], 1, "Haze").join(" / "),
    "| Unsensed stays:", SN.shiftPerception(["unsensed", "None"], -1, "Called-Out")[0]);
}

console.log("--- 5. Strict Condition item enforcement (wrapConditions & applyCondition)");
{
  const bareCalls = [];
  const actor = { uuid: "Actor.t", name: "T", isOwner: true, effects: [], statuses: new Set(), toggleStatusEffect: async (id, o) => { bareCalls.push(id); return id; } };
  FX.wrapConditions(actor, { find: async () => null, apply: async () => {} });
  await actor.toggleStatusEffect("prone", { active: true });
  await actor.toggleStatusEffect("blinded", { active: true });
  await actor.toggleStatusEffect("bloodied", { active: true });
  await actor.toggleStatusEffect("hidden", { active: true });
  const applied = await FX.applyCondition("prone", [actor], null, null);
  console.log("bare toggles allowed ONLY for non-Condition statuses:", JSON.stringify(bareCalls), "| applyCondition without item:", applied);
}

console.log("--- 6. Pack 2 retirements (appliedflags.mjs & TWOD12.effectSettings gone)");
{
  const modDir = ROOT + "module";
  const importsAf = fs.readdirSync(modDir).filter(f => f.endsWith(".mjs") && /import\b[^;\n]*appliedflags\.mjs/.test(fs.readFileSync(`${modDir}/${f}`, "utf8")));
  console.log("appliedflags.mjs deleted:", !fs.existsSync(ROOT + "module/appliedflags.mjs"), "| TWOD12.effectSettings removed:", CFG.TWOD12.effectSettings === undefined, "| runtime imports:", importsAf.length);
}

console.log("--- 7. Dynamic ActiveEffect creators write canonical rules[] & ends");
{
  const created = [];
  const a = { uuid: "Actor.a", name: "Aveline", isOwner: true, effects: [], createEmbeddedDocuments: async (t, docs) => { created.push(...docs); return docs; }, deleteEmbeddedDocuments: async () => {} };
  await FX.applyBoonEffect(a, { n: 2, bb: "support", traits: ["strike"], rounds: 1 }, { actorUuid: "Actor.a" });
  { const fs = await import("node:fs"); const F0 = JSON.parse(fs.readFileSync(new URL("packs/_source/effects/feint-boon.effect.json", ROOTURL), "utf8"));   // v0.0.683: Feint's Boon an Effect item
    a.effects = { filter: () => [] }; await FX.createEffect(a, { ...F0, uuid: `Compendium.twod12.effects.Item.${F0._id}` }, { actorUuid: "Actor.a" }, { aim: "Actor.o", value: 2 }); a.effects = []; }
  { const fs = await import("node:fs"); const N0 = JSON.parse(fs.readFileSync(new URL("packs/_source/effects/feinted-critical.effect.json", ROOTURL), "utf8"));   // v0.0.686: Feint's Critical an Effect item
    a.effects = { filter: () => [] }; await FX.createEffect(a, { ...N0, uuid: `Compendium.twod12.effects.Item.${N0._id}` }, { actorUuid: "Actor.o" }, null); a.effects = []; }
  console.log("Boon AE:", created[0].flags.twod12.rules[0].ruleType, created[0].flags.twod12.rules[0].boonsAndBanes.boons, created[0].flags.twod12.rules[0].boonsAndBanes.named, "| ends.duration:", created[0].flags.twod12.ends.duration.until);
  console.log("Feint AE:", created[1].flags.twod12.rules[0].ruleType, created[1].flags.twod12.rules[0].boonsAndBanes.boons, JSON.stringify(created[1].flags.twod12.rules[0].when), "| aimUuid:", created[1].flags.twod12.aimUuid, "| ends.theyUseAction:", JSON.stringify(created[1].flags.twod12.ends.theyUseAction));
  console.log("Feint No-Reactions AE:", created[2].flags.twod12.rules[0].ruleType, JSON.stringify(created[2].flags.twod12.rules[0]), created[2].origin);   // v0.0.686: the Effect's origin (the feinter), not a rule field
}
