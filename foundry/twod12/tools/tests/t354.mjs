// Run with: node tools/tests/run.mjs (or node tools/tests/t354.mjs)
// v0.0.604 (Pack 0 — Effects Unification Parity + Standalone Audit Bug Fixes):
//   1. saveRollAll resolves matched effect modifiers + extraMods (Vulnerable, Cover, Nonlethal) using x.match
//   2. Disabled Empowered and disabled Vulnerable no longer apply or suppress active lower Vulnerable
//   3. useOnceModifiers marks both oncePerRound and spend in a single pass
//   4. pushPicker runs checkImmobilizedPush before pushOne
//   5. registerHide runs only on game.user.isActiveGM (no multi-client duplicates)
//   6. canSeeByRules blocks sight when observer is unconscious or has Foundry BLIND
//   7. sheet-common durationText shows "EoE" for encounter duration
//   8. HUD effect pill click routes to openEffectSheet (AppliedEffectSheet)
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
globalThis.game = { settings: { get: () => false }, user: { isGM: true, isActiveGM: true, id: "u", targets: new Set() }, items: [], packs: [], actors: [], combat: null };
globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.fromUuidSync = () => null;

const FX = await import(ROOTURL + "module/effects.mjs");
const SG = await import(ROOTURL + "module/sightgate.mjs");
const SC = await import(ROOTURL + "module/sheet-common.mjs");
const IN = await import(ROOTURL + "module/inline.mjs");

const mkFx = (id, name, flags, { disabled = false, statuses = [] } = {}) => ({
  id, name, disabled, statuses: new Set(statuses), flags: { twod12: flags },
  getFlag(s, k) { return s === "twod12" ? this.flags.twod12[k] : undefined; },
  async setFlag(s, k, v) { if (s === "twod12") this.flags.twod12[k] = v; },
  async delete() { this._deleted = true; }
});
const mkActor = (name, effects = []) => {
  const list = [...effects]; list.get = id => list.find(e => e.id === id);
  const statuses = new Set(); for (const e of list) if (!e.disabled) for (const s of e.statuses) statuses.add(s);
  const flags = { twod12: {} };
  return {
    id: name, uuid: `Actor.${name}`, name, isOwner: true, effects: list, statuses, items: [], itemTypes: { feature: [], talent: [], action: [], weapon: [], armor: [] },
    system: { exhausted: 0, escalation: 1, senses: {} }, flags,
    getFlag(s, k) { return s === "twod12" ? flags.twod12[k] : undefined; },
    async setFlag(s, k, v) { if (s === "twod12") flags.twod12[k] = v; }
  };
};

console.log("--- 1. saveRollAll resolves fxList + extraMods via x.match");
{
  const inSrc = src("module/inline.mjs");
  console.log("no x.applies:", !inSrc.includes("x.applies"), "| uses [...fxList, ...extraMods].filter(x => x.match):", inSrc.includes("[...fxList, ...extraMods].filter(x => x.match)"));
  const sickFx = mkFx("s1", "Sickened 2", { value: 2, baseName: "Sickened", rules: [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1, timesValue: true }, when: ["roll:save", { or: ["roll:attribute:body", "roll:attribute:instinct"] }] }] });
  const a = mkActor("Orc", [sickFx]);
  const extra = IN.saveExtraMods({}, { bane: 2, why: "Vulnerable 2" });
  const fxList = FX.modifierList(a, new Set(["body", "__save"]));
  const fxm = FX.resolveModifiers(a, [...fxList, ...extra].filter(x => x.match).map(x => x.id), extra);
  console.log("saveRollAll combined banes (Sickened 2 + Vulnerable 2):", fxm.banes, "| sources:", fxm.sources.map(s => s.name).join(", "));
}

console.log("--- 2. Disabled Empowered and disabled Vulnerable ignored");
{
  const empOff = mkFx("e1", "Empowered", {}, { disabled: true, statuses: ["empowered"] });
  const empOn = mkFx("e2", "Empowered", {}, { disabled: false, statuses: ["empowered"] });
  console.log("Empowered disabled/active:", FX.damageSteps(mkActor("A", [empOff]), new Set(["strike"])).empowered.length, FX.damageSteps(mkActor("B", [empOn]), new Set(["strike"])).empowered.length);

  const vul3Off = mkFx("v3", "Vulnerable 3", { value: 3, baseName: "Vulnerable", rules: [{ ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { boons: 1, timesValue: true } }] }, { disabled: true, statuses: ["vulnerable"] });
  const vul1On = mkFx("v1", "Vulnerable 1", { value: 1, baseName: "Vulnerable", rules: [{ ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { boons: 1, timesValue: true } }] }, { disabled: false, statuses: ["vulnerable"] });
  const target = mkActor("T", [vul3Off, vul1On]);
  const atk = mkActor("Atk");
  const list = FX.modifierList(atk, new Set(["strike"]), [target]);
  console.log("Active Vulnerable 1 NOT blocked by disabled Vulnerable 3:", list.map(m => `${m.name}:${m.boons}B`).join(","));
}

console.log("--- 3. useOnceModifiers marks both oncePerRound and spend in one pass");
{
  const bothFx = mkFx("b1", "Test Buff", {
    spent: [],
    rules: [
      { id: "r0", ruleType: "rolls", whoseRolls: "theirs", oncePer: "round", boonsAndBanes: { boons: 1 }, when: ["action:trait:strike"] },
      { id: "r1", ruleType: "rolls", whoseRolls: "theirs", nextRollOnly: true, boonsAndBanes: { boons: 1 }, when: ["action:trait:strike"] }
    ]
  });
  const a = mkActor("A", [bothFx]);
  globalThis.game.combat = { id: "C", started: true, round: 1, turn: 0, turns: [{ actor: a }] };
  await FX.useOnceModifiers(a, new Set(["strike"]), [], null, ["b1:0", "b1:1"]);
  console.log("once recorded:", Object.keys(a.getFlag("twod12", "once") ?? {}).length === 1, "| spend deleted effect:", !!bothFx._deleted);
  globalThis.game.combat = null;
}

console.log("--- 4. pushPicker checks Immobilized & hide.mjs gates on isActiveGM & HUD opens AppliedEffectSheet");
{
  const mv = (src("module/move.mjs") + src("module/forcedmove.mjs"));
  const hd = src("module/hide.mjs");
  const hu = src("module/hud.mjs");
  console.log("pushPicker calls checkImmobilizedPush:", /async function pushPicker[\s\S]*?checkImmobilizedPush\(/.test(mv));
  console.log("registerHide gates on isActiveGM:", (hd.match(/if \(!game\.user\?\.isActiveGM\) return;/g) ?? []).length >= 3);
  console.log("HUD effect click calls openEffectSheet:", /if \(kind === "effect"\)[\s\S]*?openEffectSheet\(fx\)/.test(hu));
}

console.log("--- 5. sightgate blocks blinded & BLIND (v0.0.717 C4: unconscious stays visible with veil); sheet-common shows EoE");
{
  globalThis.canvas = { scene: { environment: { darknessLevel: 0 } }, lighting: { placeables: [] }, regions: { placeables: [] }, grid: { size: 100 } };
  const tok = (id, statuses) => ({ id, actor: { statuses: new Set(statuses), system: { senses: {} } }, document: { x: 0, y: 0, width: 1, height: 1 } });
  const tgt = tok("t", []);
  console.log("canSeeByRules blinded/unconscious/BLIND:", SG.canSeeByRules(tok("o1", ["blinded"]), tgt), SG.canSeeByRules(tok("o2", ["unconscious"]), tgt), SG.canSeeByRules(tok("o3", ["blind"]), tgt));
  const fxEoE = mkFx("x1", "Crack the Ground", { duration: { until: "endOfEncounter", rounds: 1 } });
  const fxFad = mkFx("x2", "Vulnerable 2", { duration: { until: "fading", rounds: 2 }, value: 2 });
  console.log("durationText EoE/Fading:", SC.durationText(fxEoE), "|", SC.durationText(fxFad));
}
