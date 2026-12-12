// Run with: node tools/tests/run.mjs (or node tools/tests/t355.mjs)
// v0.0.605 (Effects Unification Pack 1): the canonical rule model, the Details tab across every type and host.
// v0.0.750 (the Effect redesign, stage 5): rewritten to the new shapes (final-spec 2.1-2.10): the ten types, a `when` instead of the gate,
// Ends and ifAppliedAgain by their new names, an area's rows; the editor's paths; saveUpdate writes Ends, ifAppliedAgain and the Zone whole.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {} };
const R = await import(ROOTURL + "module/fxrules.mjs");
const F = await import(ROOTURL + "module/facts.mjs");
const V = await import(ROOTURL + "module/fxsheet.mjs");
const D = R.defaultRule;
const say = (r, ctx = {}) => R.plainText(R.sentence(r, { originName: "Aveline", ...ctx }));

console.log("--- 1. The ten types & 4 menu groups");
const canonical = R.ADD_MENU.flatMap(([, ks]) => ks);
console.log("groups:", R.ADD_MENU.map(([g, ks]) => `${g} (${ks.join(",")})`).join(" | "));
console.log("canonical count:", canonical.length, "| all typed:", canonical.every(k => R.RULE_TYPES[k] && R.TYPES[k]));
console.log("core behaviors:", Object.keys(R.CORE_BEHAVIORS).join(", "));

console.log("--- 2. A rule's `when` (the gate's replacement)");
const gRule = D("rolls", { boonsAndBanes: { boons: 1 }, when: [{ atLeast: ["self:escalation", 2] }, "self:bloodied", "self:condition:hindered", { not: "self:condition:prone" }] });
const facts = ({ conds = ["hindered"], ...o } = {}) => new F.FactSet("R1", { self: { uuid: "A", escalation: 2, bloodied: true, condition: k => conds.includes(k), ...o } });
const ans = o => F.testWhen(gRule.when, facts(o)).answer;
console.log("all pass:", ans({}), "| low esc:", ans({ escalation: 1 }), "| not bloodied:", ans({ bloodied: false }), "| missing cond:", ans({ conds: [] }), "| forbidden cond:", ans({ conds: ["hindered", "prone"] }));
console.log("in words:", gRule.when.map(t => F.termWords(t)).join(", "));

console.log("--- 4. Sentences & labels across the ten types");
const names = { FX1: "Blessed", FX2: "Consecrated", FX3: "Hindered", ACT1: "Weapon Attack" };
const samples = [
  D("rolls", { when: ["action:trait:strike", "action:name:weapon-attack", "self:bloodied"], boonsAndBanes: { favored: true }, ignores: { conditions: ["daunted", "frightened"] } }),
  D("stats", { stat: "defense", defense: "steadiness", amount: 2, countsAs: "increase", when: ["target:tag:giant"] }),
  D("stats", { stat: "speed", amount: -1, timesValue: true, minimum: 1, countsAs: "increase" }),
  D("stats", { stat: "frequencyUses", frequency: "round" }),
  D("actionPoints", { how: "moreAtTurnStart", amount: 1, timesValue: true }),
  D("actionPoints", { how: "regainsLess", amount: 1, timesValue: true, endsAtTurnEnd: true }),
  D("actionPoints", { how: "losesNow", amount: 1, timesValue: true, restFromNextRegain: true }),
  D("atMoment", { moment: "turnEnd", does: "damage", dice: "1d6", pool: "B", subtype: "Fi" }),
  D("atMoment", { moment: "allyBloodiedOrDown", does: "raisesEscalation", when: [{ atMost: ["target:distance", 5] }] }),
  D("atMoment", { moment: "dealsDamage", does: "givesEffect", effect: { uuid: "FX3" }, when: ["damage:pool:vigor", "damage:subtype:holy", "target:tag:undead"] }),
  D("atMoment", { moment: "markedGoesDown", does: "postsMessage", message: { to: "ownersAndGm", text: "Mark fell!" } }),
  D("grants", { action: { uuid: "ACT1" }, actionAs: "uses", useCount: 1, apCost: 0, askOnHud: true }),
  D("changesAction", { what: "basicActionLine", cardLine: "strained", extraDice: 1, extraDiceTier: 3, when: ["action:name:weapon-attack"] }),
  D("changesAction", { what: "apCost", toAp: 0, when: ["action:name:mark"] }),
  D("changesAction", { what: "evadeSquares", squares: 2 }),
  D("changesAction", { what: "actionText", criticalText: "Push 1", when: ["action:trait:strike", { not: "self:own-turn" }] }),
  D("limits", { cantReactToOrigin: true, cantWillinglyMove: true, movement: { direction: "closerToOrigin", is: "difficultTerrain" }, cantUseConsumables: true, when: ["self:sees:origin"] }),
  D("limits", { blocksActions: true, when: ["action:trait:move", { not: "action:name:stand" }] }),
  D("limits", { passesThroughCreatures: true }),
  D("senses", { sight: "obscured", perceivedShift: 1, perceivedBy: "enemies", exceptOrigin: true, light: { bright: 2, dim: 4 } }),
  D("aura", { size: "2", inside: [{ row: "givesEffect", affects: "allies", alsoOrigin: true, effect: { uuid: "FX1" } }, { row: "givesEffect", affects: "enemies", effect: { uuid: "FX2" } }, { row: "givesEffect", affects: "everyone", effect: { uuid: "FX3" } }, { row: "gainsGuard", affects: "allies", alsoOrigin: true, amount: "@origin.pow" }] }),
  D("coreBehavior", { behavior: "forcedMoveLock" })
];
for (const r of samples) console.log(`[${r.ruleType}] ${R.ruleLabel(r, { names })} => ${say(r, { names })}`);
console.log("isEmptyRule (empty limits/senses/atMoment givesEffect):", R.isEmptyRule(D("limits")), R.isEmptyRule(D("senses")), R.isEmptyRule(D("atMoment", { does: "givesEffect" })));
console.log("split this rule:", R.ruleIssues({ ruleType: "limits", blocksActions: true, passesThroughCreatures: true, when: ["action:trait:move"] }).join("; "));
console.log("issues of the samples:", samples.flatMap(r => R.ruleIssues(R.sparseRule(r)).map(x => `${r.ruleType}: ${x}`)).join("; ") || "none");

console.log("--- 5. Ends & ifAppliedAgain");
const eNew = R.normEnds({
  duration: { until: "fading" },
  save: { attribute: "betterOfBodyInstinct", dc: 13, rolled: "withShakeOff", onTier2: "halvedAndEnds" },
  originBecomes: ["down", "bloodied"],
  theyLeaveSquare: true,
  originStopsThreatening: true
});
console.log("endsSentence:", R.endsSentence(eNew, { originName: "Aveline" }));
console.log("endsSummaries:", JSON.stringify(R.endsSummaries(eNew, { originName: "Aveline" })));
const again = R.normIfAppliedAgain({ stacking: "onePerSubtype", exclusiveGroup: "grab", exclusiveGroupMax: 1 });
console.log("ifAppliedAgain:", JSON.stringify(again), "| summary:", R.ifAppliedAgainSummary(again), "| default:", R.ifAppliedAgainSummary({}));

console.log("--- 6. An area's rows (Aura & Zone)");
const ins3 = R.normInside([{ row: "givesEffect", affects: "allies", effect: { uuid: "FX1" } }, { row: "givesEffect", affects: "enemies", effect: { uuid: "FX2" } }, { row: "givesEffect", affects: "everyone", effect: { uuid: "FX3" } }, { row: "gainsGuard", affects: "allies", alsoOrigin: true, amount: "@origin.pow" }]);
console.log("rows:", ins3.length, "| idempotent:", JSON.stringify(R.normInside(ins3)) === JSON.stringify(ins3));
console.log("summaries:", ins3.map(r => R.rowSummary(r, { names })).join(" | "));

console.log("--- 7. Details tab rendering (10 types, 8 hosts, Aura & Zone parity, ifAppliedAgain, data.mjs)");
const all10 = canonical.map(k => D(k));
console.log("all 10 types render pane:", all10.every(r => V.fxTabHtml({ host: "effect", name: "Test", rules: all10, sel: r.id }).includes(`data-rid="${r.id}"`)));
const hosts = ["effect", "feature", "talent", "action", "weapon", "armor", "gear", "folk"];
console.log("all 8 hosts render:", hosts.every(h => V.fxTabHtml({ host: h, name: "Item", rules: [D("stats")] }).includes(`data-host="${h}"`)));
console.log("weapon/armor/gear/folk hints:",
  V.fxTabHtml({ host: "weapon", rules: [] }).includes("while this Weapon is wielded"),
  V.fxTabHtml({ host: "armor", rules: [] }).includes("while this Armor is worn"),
  V.fxTabHtml({ host: "gear", rules: [] }).includes("while this Gear is carried"),
  V.fxTabHtml({ host: "folk", rules: [] }).includes("part of this Folk"));
const aur = { ...D("aura", { inside: ins3 }), id: "au1" }, auraHtml = V.fxTabHtml({ host: "effect", name: "A", rules: [aur], sel: "au1", line: "row:inside.3" });   // v0.0.752: the rows open under their line
const zoneHtml = V.fxTabHtml({ host: "effect", name: "Z", where: "onMap", zone: { area: "setHere", inside: ins3 }, rules: [], line: "row:zone.inside.3" });
console.log("Guard & repeated rows on BOTH Aura & Zone:",
  auraHtml.includes('data-f="inside.3.alsoOrigin"') && auraHtml.includes('data-ws="@rows:inside"') && auraHtml.includes('data-ln="row:inside.2"'),
  zoneHtml.includes('data-f="zone.inside.3.alsoOrigin"') && zoneHtml.includes('data-ws="@rows:zone.inside"') && zoneHtml.includes('data-ln="row:zone.inside.2"'));
console.log("Effect tab has If it's applied again:", auraHtml.includes("If it's applied again") && auraHtml.includes('data-fr-in="ifAppliedAgain.stacking"'));
const saved = V.saveUpdate([D("coreBehavior", { behavior: "heldInReach" })], eNew, "effect", {}, null, "onCreature", null, again);
console.log("saveUpdate writes ifAppliedAgain and Ends:", JSON.stringify(saved["system.ifAppliedAgain"]), JSON.stringify(saved["system.ends"]));
console.log("saveUpdate rules are sparse:", JSON.stringify(saved["system.rules"].map(({ id, ...r }) => r)));
const dm = src("module/data.mjs");
console.log("data.mjs has rulesFields on Folk/Weapon/Armor/Gear & ifAppliedAgain on Effect:",
  ["FolkData", "WeaponData", "ArmorData", "GearData"].every(c => {
    const i = dm.indexOf(`export class ${c}`), j = dm.indexOf("export class ", i + 1);
    return dm.slice(i, j > i ? j : undefined).includes("...rulesFields()");
  }) && dm.includes("ifAppliedAgain: new ObjectField()"));
