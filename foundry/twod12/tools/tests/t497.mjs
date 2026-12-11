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
const { RULES, ctxs } = await import("./t497-corpus.mjs");
const frozen = JSON.parse(fs.readFileSync(new URL("./t497-frozen.json", import.meta.url), "utf8"));
let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 400)}` : ""}`); };

console.log("--- 1. parity with the gate before facts (frozen)");
const C = ctxs();
const why = RULES.map(r => C.map(c => FR.gateWhyNot(r, c)));
const viaFacts = RULES.map(r => C.map(c => FR.gateWhyNot(r, { ...FR.factsFromCtx(c), seesOrigin: c.seesOrigin, originName: c.originName, targetAsLine: c.targetAsLine })));
const sum = RULES.map(r => { const g = FR.normRule(r).gate; return [FR.hasGate(g), FR.gateSummary(g), FR.gateClause(g)]; });
const diff = (a, b) => a.flatMap((row, i) => row.map((v, j) => (JSON.stringify(v) === JSON.stringify(b[i][j]) ? null : [i, j, v, b[i][j]])).filter(Boolean));
console.log(`rules: ${RULES.length} | contexts: ${C.length} | answers: ${why.flat().length} | distinct reasons: ${new Set(why.flat()).size}`);
check("gateWhyNot from the old context: the same answer each time", !diff(why, frozen.why).length, diff(why, frozen.why).slice(0, 3));
check("gateWhyNot from the facts: the same answer each time", !diff(viaFacts, frozen.why).length, diff(viaFacts, frozen.why).slice(0, 3));
check("hasGate, gateSummary, gateClause: the same", !diff(sum, frozen.sum).length, diff(sum, frozen.sum).slice(0, 3));
check("ruleActive is still its negation", RULES.every((r, i) => C.every((c, j) => FR.ruleActive(r, c) === !why[i][j])));

console.log("--- 2. the predicate");
const facts = { has: new Set(["self:cond:prone", "target:state:bloodied", "action:trait:strike"]), num: new Map([["esc", 2]]) };
const TABLE = [
  ["self:cond:prone", true], ["self:cond:dazed", false], [{ not: "self:cond:dazed" }, true], [{ not: "self:cond:prone" }, false],
  [{ any: ["self:cond:dazed", "target:state:bloodied"] }, true], [{ any: ["self:cond:dazed", "target:state:strained"] }, false],
  [{ all: ["self:cond:prone", "action:trait:strike"] }, true], [{ all: ["self:cond:prone", "action:trait:spell"] }, false],
  [{ gte: ["esc", 2] }, true], [{ gte: ["esc", 3] }, false], [{ lte: ["esc", 2] }, true], [{ lte: ["esc", 1] }, false], [{ eq: ["esc", 2] }, true], [{ eq: ["zzz", 0] }, true],
  [{ not: { any: ["self:cond:dazed", { gte: ["esc", 3] }] } }, true], [["self:cond:prone", { gte: ["esc", 1] }], true], [{ banana: 1 }, false], [null, false]
];
for (const [t, want] of TABLE) check(`${JSON.stringify(t)} -> ${want}`, FR.predTest(t, facts) === want);
console.log("normWhen:", JSON.stringify(FR.normWhen([" self:cond:prone ", "Prone", "", 3, { not: "target:cond:dazed" }, { any: [] }, { gte: ["ESC", "2"] }, { eq: ["esc", "x"] }, { all: ["bad term", "self:turn:stayed"] }])));

console.log("--- 3. gate.when: words, storage, editor sentence");
const WHEN = [["self:cond:prone"], [{ not: "self:cond:half-blinded" }], ["target:cond:prone"], [{ not: "target:cond:prone" }], [{ gte: ["esc", 3] }],
  ["self:turn:stayed"], [{ any: ["target:state:bloodied", "target:state:strained"] }], ["action:trait:strike"], ["action:basic:shove"], ["self:core:lowPosture"], ["zzz:qq"]];
for (const w of WHEN) {
  const r = FR.normRule({ kind: "act", dir: "by", bb: { on: true, boons: 1 }, gate: { when: w } });
  console.log(`${JSON.stringify(w)} | why: ${FR.gateWhyNot(r, { escalation: 1 })} | sum: ${FR.gateSummary(r.gate)} | clause: "${FR.gateClause(r.gate)}"`);
}
{
  const r = FR.normRule({ id: "rw", kind: "act", dir: "by", bb: { on: true, boons: 1 }, gate: { minEsc: 1, when: ["target:cond:prone"] } });
  const sp = FR.sparseRule(r);
  console.log("sparse:", JSON.stringify(sp), "| reads back the same:", FR.sameData(FR.normRule(sp), r), "| a gate without when stores none:", JSON.stringify(FR.sparseRule({ id: "x", kind: "act", gate: { minEsc: 2 } }).gate));
  check("hasGate with only a when term", FR.hasGate({ when: ["self:cond:prone"] }) && !FR.hasGate({ when: ["bad"] }));
  check("the typed fields are tested first, then when", FR.gateWhyNot(r, { escalation: 0 }) === "your Escalation is 0 (it works at 1 or more)" && FR.gateWhyNot(r, { escalation: 1 }) === "the target doesn't have Prone");
}

console.log("--- 4. factsOf and rulesOfKind (the moveState flag)");
const mkAE = (id, name, rules) => ({ id, name, disabled: false, statuses: new Set(), flags: { twod12: { rules: rules.map(r => FR.normRule(r)) } }, getFlag(s, k) { return s === "twod12" ? this.flags.twod12[k] : undefined; } });
const archer = JSON.parse(fs.readFileSync(ROOT + "../../book/cards/stage0/archer.json", "utf8"));
const aim = archer.cards.find(c => c.name === "Shifting Aim").foundry;
const flags = { twod12: {} };
const actor = {
  id: "sylwen", uuid: "Actor.sylwen", name: "Sylwen", type: "character", isOwner: true, system: { escalation: 1, bloodied: false, strained: true },
  statuses: new Set(["prone"]), flags, getFlag: (s, k) => flags[s]?.[k],
  effects: [
    mkAE("e1", "Shifting Aim", aim.rules),
    mkAE("e2", "Hold Ground", [{ kind: "act", dir: "by", bb: { on: true, boons: 1 }, gate: { turnMove: "stayedThisTurn" } }]),
    mkAE("e3", "Pounce", [{ kind: "act", dir: "by", bb: { on: true, boons: 1 }, gate: { when: ["target:cond:prone"] } }]),
    mkAE("e4", "Low", [{ kind: "core", behavior: "lowPosture" }]),
    // v0.0.747 (the redesign, stage 3): self:core:* isn't in the fact dictionary, so Grounded's gate can't be read and its rule is off, with the
    // reason (final-spec 2.6, 4.6 row 10: a term that can't be read closes its rule)
    mkAE("e5", "Grounded", [{ kind: "act", dir: "by", bb: { on: true, boons: 1 }, gate: { when: ["self:core:lowPosture", { not: "self:cond:dazed" }] } }])
  ],
  items: [], itemTypes: {}
};
const goblin = { name: "Goblin Sneak", system: { bloodied: true }, statuses: new Set(["prone"]) }, ogre = { name: "Ogre Chieftain", system: {}, statuses: new Set() };
const open = (opts = {}) => RQ.rulesOfKind(actor, "act", opts).map(x => x.effect.name).join(", ") || "none";
const f0 = RQ.factsOf(actor, { target: goblin, traits: new Set(["strike", "ranged"]), basic: "weaponAttack" });
console.log("facts:", [...f0.has].sort().join(" "), "| esc:", f0.num.get("esc"));
console.log("old keys:", JSON.stringify({ escalation: f0.escalation, seesOrigin: f0.seesOrigin, selfStrained: f0.selfStrained, targetBloodied: f0.targetBloodied, movedSinceStrike: f0.movedSinceStrike, stayedThisTurn: f0.stayedThisTurn, statuses: [...f0.statuses], effectNames: [...f0.effectNames] }));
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
console.log("a reason:", RQ.rulesOfKind(actor, "act", { withInactive: true, target: ogre }).filter(x => x.inactive).map(x => `${x.effect.name}: ${x.why}`).join(" | "));
globalThis.game.combat = null;

console.log("--- 5. the editor: one row a `when` term (Who · has / doesn't have · Condition), another shape as its words");
{
  const V = await import(ROOTURL + "module/fxsheet.mjs");
  const html = V.fxTabHtml({ name: "Pounce", host: "effect", rules: [{ id: "r1", kind: "act", dir: "by", bb: { on: true, boons: 1 }, gate: { when: ["target:cond:prone", { not: "self:cond:half-blinded" }, { gte: ["esc", 2] }] } }] });
  const also = html.slice(html.indexOf(">Also<"), html.indexOf("+ A condition") + 13);
  const rows = [...also.matchAll(/<div class="fr-dent">(.*?)<\/div>/g)].map(m => [...m[1].matchAll(/data-part="(\w+)"[^>]*>.*?<option value="([^"]*)" selected|class="fr-psum">([^<]*)</g)].map(x => x[3] ?? `${x[1]}=${x[2]}`).join(" "));
  rows.forEach((r, i) => console.log(`row ${i}: ${r}`));
  console.log("summary:", /fr-psum">([^<]*)</.exec(html.slice(html.indexOf("When it works")))?.[1], "| add button:", also.includes('data-fr="addWhen"'), "| remove buttons:", (also.match(/data-fr="splice" data-f="gate.when"/g) ?? []).length);
}
console.log(fails ? `${fails} FAILED` : "all ok");
