// Run with: node tools/tests/run.mjs (or node tools/tests/t497.mjs)
// v0.0.740 (the Effects engine, Stage 4): facts and one predicate. A gate is compiled to tests over the bearer's facts (fxrules.mjs gateTerms /
// predTest; rulequery.mjs factsOf). Parity: t497-frozen.json holds what gateWhyNot, hasGate, gateSummary and gateClause gave before the change, for
// every rule of t497-corpus.mjs against every context there; each must give the same, from the old context and from its facts. Then the predicate's
// truth table, `gate.when` (words, sparse storage), factsOf (the moveState flag: movedSinceStrike and stayedThisTurn open; a target's Conditions).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const deep = () => new Proxy(function () {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()), construct: () => deep(), apply: () => deep() });
globalThis.foundry = deep();
Object.assign(globalThis.foundry, { utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)), escapeHTML: s => String(s), mergeObject: (a, b) => ({ ...a, ...b }) } });
for (const n of ["Combat", "Combatant", "Actor", "Item", "ChatMessage", "TokenDocument", "Token", "Roll", "ActiveEffect", "Region", "JournalEntry", "Scene", "Application", "TextEditor"]) globalThis[n] ??= class { static create() {} };
globalThis.Hooks = { on() {}, once() {} };
globalThis.CONFIG = { Canvas: {}, TextEditor: { enrichers: [] }, statusEffects: [{ id: "prone", name: "Prone" }, { id: "half-blinded", name: "Half-Blinded" }], specialStatusEffects: { BLIND: "blind" } };
globalThis.game = { settings: { get: () => false }, user: { isGM: true, isActiveGM: true, id: "u", targets: new Set() }, items: [], packs: new Map(), actors: [], combat: null, socket: { emit() {}, on() {} } };
globalThis.ui = { notifications: { info() {}, warn() {}, error() {} } };
globalThis.fromUuidSync = () => null;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
// v0.0.750 (the Effect redesign, stage 5): the gate and its compiler are gone, and with them this test's frozen parity (t497-frozen.json,
// t497-corpus.mjs: the gate before facts). What stays: rulesOfType over the bearer's facts (the moveState flag: movedSinceStrike and the left
// square; a target's Conditions; a term that can't be read closes its rule, with the reason) and the editor's read-only `when` sentence.
let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 400)}` : ""}`); };

console.log("--- 1. rulesOfType (the moveState flag)");
const mkAE = (id, name, rules) => ({ id, name, disabled: false, statuses: new Set(), flags: { twod12: { rules: rules.map(r => FR.normRule(r)) } }, getFlag(s, k) { return s === "twod12" ? this.flags.twod12[k] : undefined; } });
const archer = JSON.parse(fs.readFileSync(ROOT + "../../book/cards/stage0/archer.json", "utf8"));
const aim = archer.cards.find(c => c.name === "Shifting Aim").foundry;
const flags = { twod12: {} };
const actor = {
  id: "sylwen", uuid: "Actor.sylwen", name: "Sylwen", type: "character", isOwner: true, system: { escalation: 1, bloodied: false, strained: true },
  statuses: new Set(["prone"]), flags, getFlag: (s, k) => flags[s]?.[k],
  effects: [
    mkAE("e1", "Shifting Aim", aim.rules),
    mkAE("e2", "Hold Ground", [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: [{ not: "self:left-square" }] }]),
    mkAE("e3", "Pounce", [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["target:condition:prone"] }]),
    mkAE("e4", "Low", [{ ruleType: "coreBehavior", behavior: "lowPosture" }]),
    // v0.0.747 (the redesign, stage 3): self:core:* isn't in the fact dictionary, so Grounded's gate can't be read and its rule is off, with the
    // reason (final-spec 2.6, 4.6 row 10: a term that can't be read closes its rule)
    mkAE("e5", "Grounded", [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: [{ not: "self:condition:dazed" }, { invalid: "self:core:lowPosture", why: "the dictionary has no fact for \"self:core:lowPosture\"" }] }])
  ],
  items: [], itemTypes: {}
};
const goblin = { name: "Goblin Sneak", system: { bloodied: true }, statuses: new Set(["prone"]) }, ogre = { name: "Ogre Chieftain", system: {}, statuses: new Set() };
const open = (opts = {}) => RQ.rulesOfType(actor, "rolls", { classes: ["now", "target"], ...opts }).map(x => x.effect.name).join(", ") || "none";
console.log("no combat:", open(), "| vs a Prone Goblin Sneak:", open({ target: goblin }), "| vs an Ogre Chieftain:", open({ target: ogre }));
globalThis.game.combat = { started: true, id: "C", round: 2, turn: 1 };
console.log("its turn, no move yet:", open());
flags.twod12.moveState = { key: "C:2:1", moved: true, left: true };
console.log("after moving:", open());
flags.twod12.moveState = { key: "C:2:1", moved: false, left: true };
console.log("after a Strike since:", open());
flags.twod12.moveState = { key: "C:2:0", moved: true, left: true };
console.log("moved on an earlier turn:", open());
console.log("asked as before (movedSinceStrike: true):", open({ movedSinceStrike: true }));
console.log("a reason:", RQ.rulesOfType(actor, "rolls", { classes: ["now", "target"], withInactive: true, target: ogre }).filter(x => x.inactive).map(x => `${x.effect.name}: ${x.why}`).join(" | "));
globalThis.game.combat = null;

console.log("--- 2. the editor: the `when` as one read-only sentence (stage 6 edits it)");
{
  const V = await import(ROOTURL + "module/fxsheet.mjs");
  const html = V.fxTabHtml({ name: "Pounce", host: "effect", rules: [{ id: "r1", ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["target:condition:prone", { not: "self:condition:half-blinded" }, { atLeast: ["self:escalation", 2] }] }] });
  const said = [...V.fxTabHtml({ name: "Pounce", host: "effect", sel: "r1", rules: [{ id: "r1", ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["target:condition:prone", { not: "self:condition:half-blinded" }, { atLeast: ["self:escalation", 2] }] }] }).matchAll(/data-ln="w:[^"]*"[^>]*><span class="fl-kw">([^<]*)<\/span><span class="fl-wd">([^<]*)</g)].map(x => `${x[1] || "·"} ${x[2]}`).join(" / ");   // v0.0.752: its lines
  console.log("its When:", said);
  check("no gate rows, no add or remove buttons", !html.includes('data-fr="addWhen"') && !html.includes('data-f="gate.when"') && !html.includes("When it works"));
}
console.log(fails ? `${fails} FAILED` : "all ok");
