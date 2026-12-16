// v0.0.701 (Release A): trace/debugSnapshot, checklist snapshot reporting, afterResist halving order,
// Imperiled Slowed 1 stacking, skillEditLock unspent points, checkwindow rollDialogStats, and heightcover Doomed label.
import assert from "node:assert/strict";
import { trace, recentTraces, clearTraces, debugSnapshot } from "../../module/trace.mjs";
import { reportText } from "../../module/checklist.mjs";
import { afterResist } from "../../module/chatcards.mjs";
import { skillEditLock } from "../../module/skillstab.mjs";

const deep = () => new Proxy(function () {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()), construct: () => deep(), apply: () => deep() });
globalThis.foundry = deep();
Object.assign(globalThis.foundry, { utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)) } });
for (const n of ["Combat", "Combatant", "Actor", "Item", "ChatMessage", "TokenDocument", "Token", "Roll", "ActiveEffect", "Region", "JournalEntry", "Scene", "Application", "TextEditor"]) globalThis[n] ??= class { static create() {} };
globalThis.Hooks = { on() {}, once() {} };
globalThis.CONFIG = { Canvas: {} };
globalThis.game = { system: { version: "0.0.701" }, version: "14", settings: { get: (_ns, k) => k === "rollDialogStats" }, user: { isGM: true, name: "GM" } };

const { slowedOf } = await import("../../module/combat.mjs");
const { showOddsEnabled } = await import("../../module/checkwindow.mjs");
const { heightLabel } = await import("../../module/heightcover.mjs");

// 1. Trace ring buffer & checklist snapshot attachment
clearTraces();
trace("turn", { op: "start", who: "Kaela", round: 1, ap: 4 });
assert.equal(recentTraces(5).length, 1);
const snap = debugSnapshot({ limit: 10 });
assert.ok(snap.includes("twod12 v0.0.701") && snap.includes("who=Kaela"));
const rep = reportText({ groups: [{ name: "G", items: [{ id: "x1", v: "v0.0.701", title: "Test", do: "Do", expect: "Ex", rev: 1 }] }] }, { x1: { r: "fail", rev: 1, note: "broke", ver: "0.0.701", snapshot: snap } }, { version: "0.0.701", date: "2026-12-06" });
assert.ok(rep.includes("snapshot:") && rep.includes("who=Kaela"));

// 2. afterResist applies Resistance BEFORE halving (Ch. 4): 10 Fi vs Resist 4 halved = ceil((10-4)/2) = 3
const halved = afterResist([{ pool: "B", sub: "Fi", total: 10 }], { resist: { Fi: 4 } }, { factor: 0.5 });
assert.deepEqual({ B: halved.B, M: halved.M }, { B: 3, M: 0 });   // v0.0.797: afterResist also returns subs

// 3. v0.0.725: Imperiled no longer adds Slowed 1 (it ends when its creature leaves the Deadly Hazard): only the Slowed 1 itself counts
const impActor = { statuses: new Set(["imperiled"]), effects: [{ disabled: false, statuses: new Set(["slowed"]), flags: { twod12: { value: 1, rules: [{ ruleType: "actionPoints", how: "regainsLess", amount: 1, timesValue: true }] } }, getFlag: (_ns, k) => (k === "value" ? 1 : undefined) }] };
const impComb = { id: "c1", combat: { round: 2 }, getFlag: () => undefined };
assert.equal(slowedOf(impActor, impComb), 1);

// 4. skillEditLock allows spending unspent points on level-up
assert.equal(skillEditLock({ gm: false, hasClass: true, stage: 0, rested: false, unspent: true }), "");
assert.equal(skillEditLock({ gm: false, hasClass: true, stage: 1, rested: false, unspent: true }), "");
assert.notEqual(skillEditLock({ gm: false, hasClass: true, stage: 0, rested: false, unspent: false }), "");

// 5. checkwindow showOddsEnabled reads rollDialogStats
assert.equal(showOddsEnabled(), true);

// 6. heightcover High Cover (level 3) says Doomed, not 3 Banes
const hc = heightLabel({ noLoE: false, label: "High cover", blocked: 3, level: 3, exposed: false });
assert.ok(hc.includes("Doomed") && !hc.includes("3 Banes"));

console.log("trace/snapshot: ok | afterResist(10 Fi, Resist 4, half):", halved.B, "| Imperiled+Slowed1:", slowedOf(impActor, impComb), "| showOdds:", showOddsEnabled(), "| heightcover:", hc);
