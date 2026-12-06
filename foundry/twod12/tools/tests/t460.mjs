// v0.0.700: B2 Steel & Leather audio safe no-op, sequential exploding dice Wave 1 trimming, and Playtest 26 B3 & B4 fixes.
import fs from "node:fs";
import assert from "node:assert/strict";
import { playRollCue } from "../../module/rollaudio.mjs";
import { trimRollToInitialWave } from "../../module/rollanim.mjs";

const deep = () => new Proxy(function () {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()), construct: () => deep(), apply: () => deep() });
globalThis.foundry = deep();
Object.assign(globalThis.foundry, { utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)) } });
for (const n of ["Combat", "Combatant", "Actor", "Item", "ChatMessage", "TokenDocument", "Token", "Roll", "ActiveEffect", "Region", "JournalEntry", "Scene", "Application", "TextEditor"]) globalThis[n] ??= class { static create() {} };
globalThis.Hooks = { on() {}, once() {} };
globalThis.CONFIG = { Canvas: {} };
globalThis.game = { settings: { get: () => false }, user: { isGM: true } };
const { durationStep } = await import("../../module/effects.mjs");

const ROOT = new URL("../../", import.meta.url).pathname;

// 1. B2 rollaudio safely no-ops in headless Node without AudioContext
for (const cue of ["detach", "merge", "boon", "bane", "lock", "explode", "crit", "slam", "trigger"]) {
  playRollCue(cue, { step: 2 });
}

// 2. Sequential exploding dice Wave 1 trimming
const mockRoll = {
  terms: [
    { number: 2, results: [{ result: 12, active: true }, { result: 6, active: true }] },
    { number: 1, results: [{ result: 8, active: true }] }
  ]
};
const trimmed = trimRollToInitialWave(mockRoll, [12, 8]);
assert.equal(trimmed, true, "trimmed exploding follow-up 6 from Wave 1");
assert.deepEqual(mockRoll.terms[0].results.map(r => r.result), [12]);
assert.deepEqual(mockRoll.terms[1].results.map(r => r.result), [8]);
assert.equal(mockRoll.terms[0].number, 1);

// 3. Playtest 26 B4: an effect named "Hindered (EoT)" without a duration flag still expires at end of its turn
const step = durationStep(
  { duration: null, effectName: "Hindered (EoT)" },
  { id: "c3", initiative: 12, tokenId: "tok3", actorUuid: "Actor.ow3", ref: null, shared: false, lastOfSlot: true, frozen: false },
  { round: 1, turn: 2 },
  { uuid: "Actor.ow3", tokenId: "tok3", combatantId: "c3", ref: null }
);
assert.equal(step, "end", "Hindered (EoT) without duration flag expires on its combatant's turn end");

// 4. Playtest 26 B3: ccdamage releases busy before runChain
const ccdSrc = fs.readFileSync(ROOT + "module/ccdamage.mjs", "utf8");
assert.ok(ccdSrc.includes("busy.delete(msg.id); await runChain(s, [i], msg);"), "ccApply releases busy before runChain");
assert.ok(ccdSrc.includes("busy.delete(msg.id); await runChain(s, done, msg);"), "ccApplyAll releases busy before runChain");

console.log("audio no-op: ok | trimmed Wave 1:", mockRoll.terms.map(t => t.results.map(r => r.result).join(",")).join(" + "));
console.log("B4 Hindered (EoT) inferred step:", step, "| B3 busy release before runChain: true");
