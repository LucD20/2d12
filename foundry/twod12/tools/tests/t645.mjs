// Run with: node tools/tests/run.mjs t645
// v0.0.959 (Lucas, 2026-12-23): Classic's effect text rises and lasts longer; a Reactions window that ended stays a moment; Sound is on the Me tab.
import assert from "node:assert/strict";
import { heldFrame } from "../../module/classicfx.mjs";
import { CLASSIC_FX, durOf, timing } from "../../module/floattext.mjs";
import * as SP from "../../module/stackpanel.mjs";
import { SETTINGS_GROUPS } from "../../module/settingsui.mjs";

// 1. the text: effects and Guard only, Classic only
assert.deepEqual(["fx", "guard", "damage", "heal"].map(kind => durOf({ kind }, true)), [CLASSIC_FX.dur, CLASSIC_FX.dur, timing.dur, timing.dur]);
assert.deepEqual(["fx", "damage"].map(kind => durOf({ kind }, false)), [timing.fxDur, timing.dur], "Modern as it was");
const outs = rise => [...new Set(Array.from({ length: 1000 }, (_, i) => heldFrame(i, 1000, rise).out))];
assert.deepEqual(outs(undefined), [0, 5, 10, 16, 21, 26], "a number's steps are the old ones");
const far = outs(CLASSIC_FX.rise);
assert.equal(far.at(-1), CLASSIC_FX.rise);
assert.ok(far.every((v, i) => !i || (v > far[i - 1] && v - far[i - 1] <= 6)), "it climbs in the same small steps");
console.log("effect text:", CLASSIC_FX, "| its steps:", far.join());

// 2. the window: a small document
const host = { dataset: {}, style: { setProperty() {}, removeProperty() {} }, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, innerHTML: "", hidden: true, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 340, height: 100 }) };
globalThis.document = { getElementById: id => (id === "twod12-stack" ? host : null), createElement: () => host, body: { appendChild() {}, classList: { contains: () => false } }, documentElement: { classList: { contains: () => false } }, querySelector: () => null, querySelectorAll: () => [] };
globalThis.window = { innerWidth: 1920, innerHeight: 1080, addEventListener() {} };
globalThis.game = { user: { id: "gm", isGM: true } };
const row = (o = {}) => ({ i: 0, state: "use", name: "Durgan", actorUuid: "Actor.d", itemName: "Rebuke", kind: "trigger", answerer: "gm", ...o });
const st = (id, o = {}) => ({ id, key: id, v: 2, base: { kind: "stand", face: { name: "Orc Warrior" } }, rows: [row()], ...o });
const shown = () => !host.hidden && host.innerHTML, wait = ms => new Promise(r => setTimeout(r, ms));
SP.syncStackPanel(st("a", { rows: [row({ state: "wait" })] }), "m1");
assert.match(shown(), /data-st-act="use"/);
SP.dropStackMoment("a", st("a", { done: true, rows: [row({ result: "ok" })] }));
assert.match(shown(), /st-note">Done<[\s\S]*Rebuke/, "it ended: still there, with its result");
assert.ok(/ ended"/.test(shown()) && !/data-st-act="(use|pass|cancel|resolve|skipAll|skipRun)"/.test(shown()), "no button to answer with");
assert.equal(SP.waitingActors().size, 0); assert.equal(SP.liveKeyed("a"), null); assert.equal(SP.runningRowOf("Actor.d"), null);
SP.syncStackPanel(st("b"), "m2");
assert.ok(!/ ended"/.test(shown()) && /data-st-id="b"/.test(shown()) && !/data-st-id="a"/.test(shown()), "a new one takes its place");
SP.syncStackPanel(st("b", { done: true }), "m2");
SP.syncStackPanel(st("b", { done: true }), "m2");
assert.ok(shown(), "drawn again: still there");
await wait(SP.STAY + 80);
assert.equal(shown(), false, "then gone");
SP.syncStackPanel(st("b", { done: true }), "m2");
assert.equal(shown(), false, "an old chat message drawn again doesn't bring it back");
SP.syncStackPanel(st("c"), "m3"); SP.syncStackPanel(st("c", { done: true, cancelled: true }), "m3");
assert.equal(shown(), false, "cancelled: at once");
SP.syncStackPanel(st("d"), "m4"); SP.dropStackMoment("d");
assert.equal(shown(), false, "its message deleted: at once");
console.log("the window stays", SP.STAY, "ms");

// 3. Sound
const of = k => SETTINGS_GROUPS.filter(g => g.keys.includes(k)).map(g => `${g.who}: ${g.label}`);
assert.deepEqual([of("heroSounds"), of("enemySounds"), of("combatSfx")], [["client: Sound"], ["client: Sound"], ["client: Sound"]]);
console.log("ok");
process.exit(0);
