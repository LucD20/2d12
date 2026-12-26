// Run with: node tools/tests/run.mjs (or node tools/tests/t498.mjs; `--freeze` rewrites t498-frozen.json, only before a change)
// v0.0.741 (the Effects engine, Stage 5): name checks replaced by rule queries. A runtime reader asks what a Condition does (its rules: hasCore,
// rulesOfType, the ap and doomed rules), never which status it is. 1. Parity: t498-frozen.json holds what the readers that lost a name check gave
// before, for a creature with each shipped Condition (and some pairs); each must give the same. 2. Proof: every status check dropped is answered by
// the shipped Condition's rule. 3. The ratchet: a status check of a Condition that has rules is allowed only in the list below (each with why).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const deep = () => new Proxy(function () {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()), construct: () => deep(), apply: () => deep() });
globalThis.foundry = deep();
Object.assign(globalThis.foundry, { utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)), escapeHTML: s => String(s), mergeObject: (a, b) => ({ ...a, ...b }) } });
for (const n of ["Combat", "Combatant", "Actor", "Item", "ChatMessage", "TokenDocument", "Token", "Roll", "ActiveEffect", "Region", "JournalEntry", "Scene", "Application", "TextEditor"]) globalThis[n] ??= class { static create() {} };
globalThis.Hooks = { on() {}, once() {} };
globalThis.CONFIG = { Canvas: {}, TextEditor: { enrichers: [] }, statusEffects: [], specialStatusEffects: { BLIND: "blind" } };
globalThis.game = { settings: { get: () => false }, user: { isGM: true, isActiveGM: true, id: "u", targets: new Set() }, items: [], packs: [], actors: [], combat: null };
globalThis.ui = { notifications: { info() {}, warn() {}, error() {} } };
globalThis.canvas = { ready: false, tokens: { placeables: [] } };
globalThis.fromUuidSync = () => null;

const { docs } = await import(ROOTURL + "tools/content.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const FR = await import(ROOTURL + "module/fxrules.mjs");
const FX = await import(ROOTURL + "module/effects.mjs");
const CB = await import(ROOTURL + "module/combat.mjs");
const CF = await import(ROOTURL + "module/config.mjs");
const LT = await import(ROOTURL + "module/light.mjs");
const MV = await import(ROOTURL + "module/move.mjs");
const LC = await import(ROOTURL + "module/leadcheck.mjs");

const freeze = process.argv.includes("--freeze");
const FROZEN = new URL("./t498-frozen.json", import.meta.url);
let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 400)}` : ""}`); };

// An applied Condition as Foundry holds it: its status id, its full rules in flags.twod12.rules (effects.mjs createEffect), its value.
const CONDS = docs.filter(d => d.pack === "conditions").sort((a, b) => a.name.localeCompare(b.name));
const idOf = d => d.name.toLowerCase().replace(/\s+/g, "-");
let seq = 0;
const makeEffect = (doc, value = null) => {
  const rules = RQ.itemRules(doc.system ?? {}, "effect"), ends = RQ.itemEnds(doc.system ?? {});
  const fl = { rules, ends, ifAppliedAgain: FR.normIfAppliedAgain(doc.system?.ifAppliedAgain ?? {}), ...(value !== null ? { value, baseName: doc.name } : {}), ...(idOf(doc) === "immobilized" ? { actionDc: 15 } : {}) };
  return { id: `fx${++seq}`, name: value !== null ? `${doc.name} ${value}` : doc.name, origin: null, disabled: false, statuses: new Set([idOf(doc)]),
    flags: { twod12: fl }, getFlag(s, k) { return s === "twod12" ? this.flags.twod12[k] : undefined; } };
};
const bare = id => ({ id: `fx${++seq}`, name: id, origin: null, disabled: false, statuses: new Set([id]), flags: { twod12: {} }, getFlag() { return undefined; } });
const makeActor = (name, effects) => {
  const fx = [...effects]; fx.get = id => fx.find(e => e.id === id);
  const statuses = new Set(); for (const e of fx) for (const s of e.statuses) statuses.add(s);
  return { id: name, uuid: `Actor.${name}`, name, type: "character", effects: fx, statuses, items: [], itemTypes: { feature: [], talent: [], action: [], weapon: [], armor: [], gear: [] },
    system: { escalation: 1, apPerTurn: 4, senses: {}, speed: 5, attributes: { body: 2, mind: 1, appeal: 2, instinct: 1 }, skills: {} }, flags: { twod12: {} },
    getFlag(s, k) { return s === "twod12" ? this.flags.twod12[k] : undefined; } };
};
const cond = n => CONDS.find(d => d.name === n);
const valued = d => !!d.system?.hasValue;
const SETS = [["(none)", []], ...CONDS.map(d => [d.name, [makeEffect(d, valued(d) ? 2 : null)]]),
  ["Imperiled + Unconscious", [makeEffect(cond("Imperiled")), bare("unconscious")]], ["Squeezing + Unconscious", [makeEffect(cond("Squeezing")), bare("unconscious")]],
  ["Imperiled + Squeezing", [makeEffect(cond("Imperiled")), makeEffect(cond("Squeezing"))]], ["Squeezing + Imperiled", [makeEffect(cond("Squeezing")), makeEffect(cond("Imperiled"))]], ["Slowed 1 + Quickened 2", [makeEffect(cond("Slowed"), 1), makeEffect(cond("Quickened"), 2)]],
  ["Slowed 3 + Slowed 1", [makeEffect(cond("Slowed"), 3), makeEffect(cond("Slowed"), 1)]], ["Unconscious + Dying", [bare("unconscious"), bare("dying")]],
  ["Grabbed + Immobilized", [makeEffect(cond("Grabbed")), makeEffect(cond("Immobilized"))]], ["Prone + Leaning", [makeEffect(cond("Prone")), makeEffect(cond("Leaning"))]]];
// What each reader that lost a name check answers. Each answer is a short string, so a difference reads plainly.
const answers = (name, effects) => {
  const a = makeActor(name.replace(/\W+/g, ""), effects);
  const bb = a.effects.flatMap(e => RQ.effectRules(e).filter(r => r.ruleType === "rolls" && r.boonsAndBanes).map(r => FX.bbOf(r, e) || "-")).join(",");
  return [
    `slowed ${CB.slowedOf(a)} quickened ${CB.quickenedOf(a)}`,
    `doom "${CF.doomStatus(a)}" bodyCheck ${CF.unconsciousDoom(a, "body", "Check")} mindSave ${CF.unconsciousDoom(a, "mind", "Save")} lead ${LC.pickLeadPc([a], "general", "body").rows[0].doomed}`,
    `blind ${LT.sightSenses(a).blind} collide ${MV.collisionWay({ actor: a })} heldDc ${MV.heldDc(a)}`,
    `bb [${bb}]`
  ].join(" | ");
};
const now = Object.fromEntries(SETS.map(([n, fx]) => [n, answers(n, fx)]));
if (freeze) { fs.writeFileSync(FROZEN, JSON.stringify(now, null, 1) + "\n"); console.log("frozen", Object.keys(now).length); process.exit(0); }
const frozen = JSON.parse(fs.readFileSync(FROZEN, "utf8"));

console.log("--- 1. parity with the readers before (frozen)");
// The one difference meant: doomStatus names the first Effect whose rules Doom every Roll; it named Imperiled before Squeezing by name.
const MEANT = { "Squeezing + Imperiled": s => s.replace('doom "Squeezing"', 'doom "Imperiled"'),
  // v0.0.815: Blinded Dooms every Roll but Saves and [Unsighted] Actions (one rolls rule, read by the rule engine, not by doomStatus)
  "Blinded": s => s.replace("bb [-]", "bb []") };
for (const [n, want] of Object.entries(frozen)) check(`${n}: ${now[n]}`, (MEANT[n] ? MEANT[n](now[n] ?? "") : now[n]) === want, want);
const NEW = ["Deafened"];   // v0.1.4: a Condition made after the freeze: it never had an old reader
check("the same creatures as frozen, and the Conditions made since", Object.keys(now).filter(n => !NEW.includes(n)).length === Object.keys(frozen).length && NEW.every(n => n in now && !(n in frozen)));

console.log("--- 2. each status check dropped is answered by the Condition's rule");
const limit = (a, k) => RQ.rulesOfType(a, "limits").some(x => x.rule[k]);
const sight = (a, v) => RQ.rulesOfType(a, "senses").some(x => x.rule.sight === v);
const PROOF = [
  ["blinded", "limit allTerrainDifficult, sense sight cantSee", a => limit(a, "allTerrainDifficult") && sight(a, "cantSee")],
  ["squeezing", "limit allTerrainDifficult, Doomed on every Roll", a => limit(a, "allTerrainDifficult") && CF.doomStatus(a) === "Squeezing"],
  ["imperiled", "Doomed on every Roll", a => CF.doomStatus(a) === "Imperiled" && CF.unconsciousDoom(a, "body", "Save")],
  ["half-blinded", "sense sight obscured", a => sight(a, "obscured")],
  ["immobilized", "core forcedMoveLock, limit cantWillinglyMove", a => RQ.hasCore(a, "forcedMoveLock") && limit(a, "cantWillinglyMove")],
  ["grabbed", "core heldInReach", a => RQ.hasCore(a, "heldInReach")],
  ["prone", "core lowPosture, every b/b named Field", a => RQ.hasCore(a, "lowPosture") && RQ.rulesOfType(a, "rolls").every(x => x.rule.boonsAndBanes?.named === "field")],
  ["leaning", "core cornerPeek", a => RQ.hasCore(a, "cornerPeek")],
  ["slowed", "actionPoints regainsLess, endsAtTurnEnd", a => RQ.rulesOfType(a, "actionPoints").some(x => x.rule.how === "regainsLess" && x.rule.endsAtTurnEnd) && CB.slowedOf(a) === 2],
  ["quickened", "actionPoints moreAtTurnStart", a => RQ.rulesOfType(a, "actionPoints").some(x => x.rule.how === "moreAtTurnStart") && CB.quickenedOf(a) === 2]
];
for (const [id, what, ok] of PROOF) { const d = CONDS.find(c => idOf(c) === id); check(`${d?.name}: ${what}`, !!d && ok(makeActor(id, [makeEffect(d, valued(d) ? 2 : null)]))); }

console.log("--- 3. the ratchet: status checks of a Condition that has rules");
const RULED = new Set(CONDS.filter(d => RQ.itemRules(d.system ?? {}, "effect").length).map(idOf));
// file:id -> why it stays. A new one fails here: ask the Condition's rule instead (hasCore, rulesOfType, effectRules).
const ALLOW = {
  "actionrows.mjs:empowered": "an Empowered status with no rules (a bare token status), read only when the effect has none",
  "effects.mjs:empowered": "the same, in modifierList",
  "down.mjs:slowed": "the Down rider's Slowed (health states stay: the plan's Leave list)",
  "down.mjs:prone": "falling Prone when Unconscious: is it Prone already (health states stay)",
  "moment.mjs:immobilized": "the plan's Leave list (a moment's own test)",
  "moment.mjs:grabbed": "the plan's Leave list",
  "pcsheet.mjs:slowed": "the sheet's Slowed row merges valued Slowed effects (the plan's Leave list)",
  "hud.mjs:grabbed": "the Break Free line's lead word when no rule names it (a label, no behaviour)",
  "move.mjs:daunted": "an Action that ignores Daunted skips Daunted's own moveDir",
  "senses.mjs:blinded": "the GM's senses diagnostic prints the status",
  "rulequery.mjs:exhausted": "v0.0.881: endsWithEncounter keeps a bare Exhausted status (the Sleep counter); a card's, with its value, ends",
  "sleep.mjs:exhausted": "v0.0.881: a PC's Sleep counter from a bare token status (no value flag), told apart from the Exhausted Condition"
};
const DIR = ROOT + "module/";
const found = [];
for (const f of fs.readdirSync(DIR).filter(f => f.endsWith(".mjs")).sort()) {
  const src = fs.readFileSync(DIR + f, "utf8");
  for (const m of src.matchAll(/statuses[?.]*has[?.]*\(\s*"([a-z-]+)"\s*\)/g)) if (RULED.has(m[1])) found.push(`${f}:${m[1]}`);
}
const keys = [...new Set(found)];
const extra = keys.filter(k => !ALLOW[k]), stale = Object.keys(ALLOW).filter(k => !keys.includes(k));
check("no status check of a ruled Condition outside the list", !extra.length, extra);
check("every listed one still exists (drop it from the list when it goes)", !stale.length, stale);
console.log(`remaining status checks of ruled Conditions: ${found.length} in ${keys.length} places (${Object.keys(ALLOW).length} allowed)`);
console.log(fails ? `${fails} failed` : "all ok");
if (fails) process.exit(1);
