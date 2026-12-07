// v0.0.702 (Release B): V14 Scene Levels, Rough Rest, Unconscious hourly recovery, Routine & Lead Check,
// Standalone Encounter Builder, and hotbarDrop macro command generation.
import assert from "node:assert/strict";
import { sameLevel } from "../../module/levels.mjs";
import { unconsciousHourlyHeal } from "../../module/sleep.mjs";
import { hotbarMacroCommand } from "../../module/hotbar.mjs";

const deep = () => new Proxy(function () {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()), construct: () => deep(), apply: () => deep() });
globalThis.foundry = deep();
Object.assign(globalThis.foundry, { utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)) } });
for (const n of ["Combat", "Combatant", "Actor", "Item", "ChatMessage", "TokenDocument", "Token", "Roll", "ActiveEffect", "Region", "JournalEntry", "Scene", "Application", "TextEditor"]) globalThis[n] ??= class { static create() {} };
globalThis.Hooks = { on() {}, once() {} };
globalThis.CONFIG = { Canvas: {} };
globalThis.game = { system: { version: "0.0.702" }, version: "14", settings: { get: () => false }, user: { isGM: true } };

const { roughRestRallyUsed } = await import("../../module/rest.mjs");
const { canTakeRoutine } = await import("../../module/checkwindow.mjs");
const { pickLeadPc } = await import("../../module/leadcheck.mjs");
const { buildEncounterSummary } = await import("../../module/encounterbuilder.mjs");

// 1. V14 Scene Levels
assert.equal(sameLevel({ document: { level: "floor1" } }, { document: { level: "floor1" } }), true);
assert.equal(sameLevel({ document: { level: "floor1" } }, { document: { level: "floor2" } }), false);
assert.equal(sameLevel({ document: { level: "floor1" } }, { document: {} }), true);

// 2. Rough Rest Rally Points (up to floor(max/2), never reduced if already above half)
assert.equal(roughRestRallyUsed(6, 5), 3); // 1 left -> 3 left (used 3)
assert.equal(roughRestRallyUsed(6, 1), 1); // 5 left -> stays 5 left (used 1)
assert.equal(roughRestRallyUsed(5, 5), 3); // 0 left -> 2 left (floor(5/2)=2, used 3)

// 3. Unconscious hourly recovery (ceil(pool/3) per hour, Nonlethal first, wakes when < pool)
const uh = unconsciousHourlyHeal({ pool: 45, damage: { bodyNonlethal: 20, mindNonlethal: 0, bodyLethal: 25, mindLethal: 0 } }, 3600);
assert.equal(uh.hours, 1);
assert.equal(uh.healed, 15);
assert.equal(uh.damage.bodyNonlethal, 5);
assert.equal(uh.wake, true);

// 4. Routine & Lead Check
assert.equal(canTakeRoutine({ total: 3, dc: 13, doomed: false }), true);
assert.equal(canTakeRoutine({ total: 3, dc: 13, doomed: true }), false);
assert.equal(canTakeRoutine({ total: 1, dc: 13, doomed: false }), false);
const lead = pickLeadPc([
  { id: "a", name: "Drak", type: "character", system: { attributes: { body: 2 }, skills: { athletics: 1 } } },
  { id: "b", name: "Lana", type: "character", system: { attributes: { body: 2 }, skills: { athletics: 2 } } }
], "athletics", "body", 13);
assert.equal(lead.leaders[0].name, "Lana");
assert.equal(lead.best, 4);
assert.equal(lead.canRoutine, true);

// 5. Standalone Encounter Builder
const eb = buildEncounterSummary([{ cv: 100, minion: false, qty: 3 }], 4);
assert.equal(eb.score.score, 38);
assert.equal(eb.score.band, "Normal");

// 6. Hotbar macro command
const mc = hotbarMacroCommand({ type: "Item", uuid: "Actor.1.Item.2" }, { name: "Smite", uuid: "Actor.1.Item.2", img: "icons/svg/sword.svg" });
assert.equal(mc.command, 'game.twod12.useItem("Smite");');

console.log("levels: ok | roughRest(6,5->used):", roughRestRallyUsed(6, 5), "| uncHeal:", uh.healed, "wake:", uh.wake, "| lead:", lead.leaders[0].name, "| encScore:", eb.score.score, eb.score.band, "| macro:", mc.command);
