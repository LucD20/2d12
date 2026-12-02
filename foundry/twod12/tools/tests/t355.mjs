// Run with: node tools/tests/run.mjs (or node tools/tests/t355.mjs)
// v0.0.605 (Effects Unification Pack 1): canonical 10-kind rule model, shared "When it works" gate & ruleActive(),
// upgradeRule(), unified Ends & Lifecycle, repeatable carries[] + Guard on Aura & Zone, Details tab rendering across
// all 10 kinds and 8 host modes, and DataModel schema additions in data.mjs.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {} };
const R = await import(ROOTURL + "module/fxrules.mjs");
const V = await import(ROOTURL + "module/fxsheet.mjs");
const D = R.defaultRule;
const say = (r, ctx = {}) => R.plainText(R.sentence(r, { originName: "Aveline", ...ctx }));

console.log("--- 1. Canonical 10-kind taxonomy & 4 menu groups");
const canonical = R.ADD_MENU.flatMap(([, ks]) => ks);
console.log("groups:", R.ADD_MENU.map(([g, ks]) => `${g} (${ks.join(",")})`).join(" | "));
console.log("canonical count:", canonical.length, "| all non-legacy:", canonical.every(k => R.RULE_KINDS[k] && !R.RULE_KINDS[k].legacy));
console.log("core behaviors:", Object.keys(R.CORE_BEHAVIORS).join(", "));

console.log("--- 2. Shared 'When it works' gate & ruleActive()");
const gRule = D("act", { bb: { on: true, boons: 1 }, gate: { minEsc: 2, selfState: "bloodied", targetState: "strained", turnMove: "movedSinceStrike", hasCond: "Hindered", lacksCond: "Prone" } });
console.log("hasGate:", R.hasGate(gRule.gate), "| default hasGate:", R.hasGate({}), "| summary:", R.gateSummary(gRule.gate));
const okCtx = { escalation: 2, seesOrigin: true, selfBloodied: true, targetStrained: true, movedSinceStrike: true, statuses: new Set(["hindered"]), effectNames: new Set() };
console.log("all pass:", R.ruleActive(gRule, okCtx),
  "| low esc:", R.ruleActive(gRule, { ...okCtx, escalation: 1 }),
  "| not bloodied:", R.ruleActive(gRule, { ...okCtx, selfBloodied: false }),
  "| target not strained:", R.ruleActive(gRule, { ...okCtx, targetStrained: false }),
  "| no move:", R.ruleActive(gRule, { ...okCtx, movedSinceStrike: false }),
  "| missing cond:", R.ruleActive(gRule, { ...okCtx, statuses: new Set() }),
  "| forbidden cond:", R.ruleActive(gRule, { ...okCtx, effectNames: new Set(["Prone"]) }));
console.log("sees gate:", R.ruleActive(D("act", { gate: { sees: true } }), { seesOrigin: true }), R.ruleActive(D("act", { gate: { sees: true } }), { seesOrigin: false }));
console.log("stayed/alternated:", R.ruleActive(D("act", { gate: { turnMove: "stayedThisTurn" } }), { stayedThisTurn: true }),
  R.ruleActive(D("act", { gate: { turnMove: "alternatedStrike" } }), { alternatedStrike: true }));

console.log("--- 3. upgradeRule() legacy -> canonical");
for (const leg of [
  D("weap", { mode: "prop", weapon: "fists", prop: "nonthreatening" }),
  D("weap", { mode: "mastery", mprop: "projectile", mval: 3 }),
  D("esc", { trig: "allyState", n: 5 }),
  D("uses", { which: "encounter" }),
  D("light", { bright: 2, dim: 3 }),
  D("move", { dirm: "closer", how: "difficult", sees: true }),
  D("bleed", { setting: { dmg: "1d6", dmgPool: "B", dmgSub: "Fi" } }),
  D("builtin", { which: "noReactions" }),
  D("builtin", { which: "loseAp" })
]) {
  const up = R.upgradeRule(leg);
  console.log(`${leg.kind} -> ${up.kind}: ${R.ruleLabel(up)} | ${say(up)}`);
}

console.log("--- 4. Sentences & labels across all 10 canonical kinds");
const names = { FX1: "Blessed", FX2: "Consecrated", FX3: "Hindered", ACT1: "Weapon Attack" };
const samples = [
  D("act", { filter: { all: ["strike"], basic: "basicWeaponAttack" }, bb: { on: true, favored: true }, ign: { on: true, ignoreCond: ["daunted", "frightened"] }, gate: { selfState: "bloodied" } }),
  D("value", { stat: "defense", which: "steadiness", val: "2", mode: "inc", tags: ["giant"] }),
  D("value", { stat: "speed", val: "-1", byValue: true, min: 1, mode: "inc" }),
  D("value", { stat: "uses", freqWhich: "round" }),
  D("ap", { mode: "turnStart", amount: "1", byValue: true, maxDelta: true }),
  D("ap", { mode: "regain", amount: "-1", byValue: true, maxDelta: true, endAfterSpend: true }),
  D("ap", { mode: "loseNow", amount: "1", byValue: true, maxDelta: false, carryToRegain: true }),
  D("moment", { trigger: "turnEnd", do: "damage", dmg: "1d6", pool: "B", sub: "Fi" }),
  D("moment", { trigger: "turnStart", do: "guard", formula: "@origin.pow" }),
  D("moment", { trigger: "allyState", range: 5, do: "escalation" }),
  D("moment", { trigger: "onDamage", dmgPool: "B", dmgSub: "Ho", dmgTag: "Undead", do: "grantEffect", fx: "FX3" }),
  D("moment", { trigger: "markDown", do: "message", msg: { to: "owners", text: "Mark fell!", action: "Move", ap: 0, asReaction: true } }),
  D("grant", { item: "ACT1", itemType: "action", amode: "uses", uses: 1, ap: 0, wait: true }),
  D("modact", { mode: "basicLine", targetBasic: "basicWeaponAttack", state: "strained", extraD: 1, extraDTier: 3 }),
  D("modact", { mode: "apCost", spec: "Mark", fromAp: 1, toAp: 0 }),
  D("modact", { mode: "evadeMore", squares: 2 }),
  D("modact", { mode: "actionText", spec: "trait:strike", whenUse: "outOfTurn", critical: "Push 1" }),
  D("limit", { noReactions: "vsOrigin", blockDrag: true, moveDir: "closer", moveHow: "difficult", noConsumables: true, gate: { sees: true } }),
  D("limit", { blockActions: { on: true, traits: ["move"], basic: [], exceptBasic: ["stand"] }, passCreatures: true }),
  D("sense", { sight: "obscured", perceiveShift: 1, shiftWho: "enemies", shiftExcludeOrigin: true, light: { on: true, bright: 2, dim: 4 } }),
  D("aura", { size: "2", inside: R.normInside({ carries: [{ who: "allies", self: true, fx: "FX1" }, { who: "enemies", self: false, fx: "FX2" }, { who: "all", self: false, fx: "FX3" }], guard: { on: true, who: "allies", self: true, formula: "@origin.pow" } }) }),
  D("core", { behavior: "forcedMoveLock" })
];
for (const r of samples) console.log(`[${r.kind}] ${R.ruleLabel(r, { names })} => ${say(r, { names })}`);
console.log("isEmptyRule (empty limit/sense/moment):", R.isEmptyRule(D("limit")), R.isEmptyRule(D("sense")), R.isEmptyRule(D("moment", { do: "grantEffect" })));

console.log("--- 5. Unified Ends & Lifecycle");
const eNew = R.normEnds({
  time: { on: true, mode: "fading", rounds: 2 },
  save: { on: true, attr: "bodyinstinct", dc: "13", when: "shakeOff", t2: "halfEnd" },
  originState: { on: true, states: ["down", "bloodied"] },
  leave: { on: true },
  unthreatened: { on: true }
});
console.log("endsSentence:", R.endsSentence(eNew, { originName: "Aveline" }));
console.log("endsSummaries:", JSON.stringify(R.endsSummaries(eNew, { originName: "Aveline" })));
console.log("compile leave -> __leave:", JSON.stringify(R.compile([], { leave: { on: true } }).expireOn));
const lc = R.normLifecycle({ stacking: "perSubtype", exclusiveGroup: "grab", exclusiveMax: 1 });
console.log("lifecycle:", JSON.stringify(lc), "| summary:", R.lifecycleSummary(lc), "| default:", R.lifecycleSummary({}));

console.log("--- 6. Repeatable carries[] & Guard on Aura and Zone");
const ins3 = R.normInside({ carries: [{ who: "allies", fx: "FX1" }, { who: "enemies", fx: "FX2" }, { who: "all", fx: "FX3" }], guard: { on: true, who: "allies", self: true, formula: "@origin.pow" } });
console.log("carries count:", ins3.carries.length, "| idempotent:", JSON.stringify(R.normInside(ins3)) === JSON.stringify(ins3));
console.log("guard summary:", R.insideSummary(ins3, "guard"), "| carries summary:", R.insideSummary(ins3, "carries", { names }));

console.log("--- 7. Details tab rendering (10 kinds, 8 hosts, Aura & Zone parity, lifecycle, data.mjs)");
const all10 = canonical.map(k => D(k));
console.log("all 10 kinds render pane:", all10.every(r => V.fxTabHtml({ host: "effect", name: "Test", rules: all10, sel: r.id }).includes(`data-rid="${r.id}"`)));
const hosts = ["effect", "feature", "talent", "action", "weapon", "armor", "gear", "species"];
console.log("all 8 hosts render:", hosts.every(h => V.fxTabHtml({ host: h, name: "Item", rules: [D("value")] }).includes(`data-host="${h}"`)));
console.log("weapon/armor/gear/species hints:",
  V.fxTabHtml({ host: "weapon", rules: [] }).includes("while this Weapon is wielded"),
  V.fxTabHtml({ host: "armor", rules: [] }).includes("while this Armor is worn"),
  V.fxTabHtml({ host: "gear", rules: [] }).includes("while this Gear is carried"),
  V.fxTabHtml({ host: "species", rules: [] }).includes("part of this Species"));
const auraHtml = V.fxTabHtml({ host: "effect", name: "A", rules: [D("aura", { inside: ins3 })] });
const zoneHtml = V.fxTabHtml({ host: "effect", name: "Z", where: "map", zone: { src: "here", inside: ins3 }, rules: [] });
console.log("Guard & repeatable Carries on BOTH Aura & Zone:",
  auraHtml.includes('data-f="inside.guard.on"') && auraHtml.includes('data-fr="addCarry"') && auraHtml.includes('data-f="inside.carries.2.who"'),
  zoneHtml.includes('data-f="zone.inside.guard.on"') && zoneHtml.includes('data-fr="addCarry"') && zoneHtml.includes('data-f="zone.inside.carries.2.who"'));
console.log("Effect tab has Stacking & Exclusivity (sustain hidden at 0):",
  auraHtml.includes("Stacking &amp; Exclusivity") && !auraHtml.includes("lifecycle.sustainAp"),
  "| shown when > 0:", V.fxTabHtml({ host: "effect", rules: [], lifecycle: { sustainAp: 1 } }).includes("lifecycle.sustainAp"));
const saveWithLc = V.saveUpdate([D("core", { behavior: "heldInReach" })], eNew, "effect", {}, null, "creature", null, lc);
console.log("saveUpdate writes lifecycle:", JSON.stringify(saveWithLc["system.lifecycle"]));
const dm = src("module/data.mjs");
console.log("data.mjs has rulesFields on Species/Weapon/Armor/Gear & lifecycle on Effect:",
  ["SpeciesData", "WeaponData", "ArmorData", "GearData"].every(c => {
    const i = dm.indexOf(`export class ${c}`), j = dm.indexOf("export class ", i + 1);
    return dm.slice(i, j > i ? j : undefined).includes("...rulesFields()");
  }) && dm.includes("lifecycle: new ObjectField()"));
