// v0.0.762 (Lucas, checklist v0.0.760 slowed-squares: "No dashed diamonds"): a card's Slowed ends once it has cost its AP, so the struck
// squares come from what Slowed took at the last regain (flag apSlowed), never from the live Slowed.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const deep = () => new Proxy(function () {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()), construct: () => deep(), apply: () => deep() });
globalThis.foundry = deep();
Object.assign(globalThis.foundry, { utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)) } });
for (const n of ["Combat", "Combatant", "Actor", "Item", "ChatMessage", "TokenDocument", "Token", "Roll", "ActiveEffect", "Region", "JournalEntry", "Scene", "Application", "TextEditor"]) globalThis[n] ??= class { static create() {} };
globalThis.Hooks = { on() {}, once() {} };
globalThis.CONFIG = { Canvas: {} };
globalThis.game = { system: { version: "0.0.762" }, version: "14", settings: { get: () => false }, user: { isGM: true, name: "GM" } };

const { apSlowedTaken, apShownMax } = await import("../../module/combat.mjs");
const { apSquares } = await import("../../module/hudview.mjs");
const { apPips } = await import("../../module/sheetmodel.mjs");

const actor = { effects: [], items: [], itemTypes: { feature: [], action: [] }, system: {}, getFlag: () => undefined, statuses: new Set() };
const cbt = took => ({ actor, getFlag: (_s, k) => (k === "apSlowed" ? took : undefined) });

assert.equal(apSlowedTaken(cbt(undefined)), 0);
assert.equal(apSlowedTaken(cbt(2)), 2);
// after the regain: Slowed 2 took 2, the card's Slowed is gone: 2 filled, 2 struck, no square added
assert.equal(apShownMax(cbt(2)), 2);
assert.deepEqual(apSquares({ ap: 2, max: apShownMax(cbt(2)), slowed: 2 }), ["on", "on", "x", "x"]);
assert.deepEqual(apPips(2, 4 - 2, 2).map(p => p.k), ["on", "on", "slowed", "slowed"]);
// before the regain nothing was taken yet: 4 filled, none struck
assert.deepEqual(apSquares({ ap: 4, max: apShownMax(cbt(0)), slowed: 0 }), ["on", "on", "on", "on"]);
assert.deepEqual(apPips(4, 4, 0).map(p => p.k), ["on", "on", "on", "on"]);
// the regain writes the flag; the strip, the HUD and the sheet read it
const src = f => readFileSync(new URL(`../../module/${f}`, import.meta.url), "utf8");
assert.match(src("combat.mjs"), /\[`flags\.\$\{F\}\.apSlowed`\]: slowed/);
for (const f of ["carousel.mjs", "hud.mjs", "pcsheet.mjs"]) assert.match(src(f), /apSlowedTaken\(/, f);
console.log("t516 ok");
