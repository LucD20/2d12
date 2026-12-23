// v0.0.935: the roll's sounds are the GM's choice (riffs.mjs): steel by default, or guitar with a set for heroes and one for enemies
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { SIDES, RIFFS, sideOf, sideOfAnim, riffFor, rungOut, rollVoice, registerRiffs, guitarOn } from "../../module/riffs.mjs";
import { SETTINGS_GROUPS } from "../../module/settingsui.mjs";
import { buildDamageAnim } from "../../module/rollanim.mjs";
const read = p => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");

for (const s of SIDES) for (const r of RIFFS) assert.ok(existsSync(new URL(`../../sounds/riffs/${s}/${r}.ogg`, import.meta.url)), `${s}/${r}.ogg is in the system`);
assert.ok(read("sounds/riffs/README.md").includes("MIT license"), "the notes' license is named");

const npc = d => ({ type: "npc", prototypeToken: { disposition: d } });
assert.equal(sideOf(null), "heroes");
assert.equal(sideOf({ type: "character" }), "heroes");
assert.equal(sideOf(npc(-1)), "enemies");
assert.equal(sideOf(npc(0)), "enemies");
assert.equal(sideOf(npc(1)), "heroes", "a friendly NPC is on the heroes' side");
assert.equal(sideOf(npc(-1), { disposition: 1 }), "heroes", "the token on the map wins over the prototype");

assert.deepEqual([1, 3, 6, 9].map(n => riffFor("boon", { n })), ["step1", "step3", "step6", "step6"]);
assert.deepEqual([riffFor("bane"), riffFor("explode"), riffFor("dmgTotal")], ["bane", "explode", "damage"]);
assert.deepEqual([1, 2, 3, 0].map(tier => riffFor("result", { tier })), ["tier1", "tier2", "tier3", "damage"]);
assert.deepEqual([false, true].map(second => riffFor("result", { tier: 3, crit: true, second })), ["crit", "crit2"]);
assert.equal(rungOut([...Array(2000).fill(1), ...Array(3000).fill(0.05)], 1000), 2);

// the setting: each player's own since v0.0.959, steel by default, in the settings window
let reg = null, value = "steel";
globalThis.Hooks = { once() {} };
globalThis.game = { settings: { register: (ns, k, d) => { reg = { k, ...d }; }, get: () => value }, actors: { get: id => ({ a: npc(-1), pc: { type: "character" } })[id] } };
registerRiffs();
assert.deepEqual([reg.k, reg.scope, reg.default, Object.keys(reg.choices)], ["rollSounds", "client", "steel", ["steel", "guitar"]]);
assert.ok(SETTINGS_GROUPS.some(g => g.who === "client" && g.keys.includes("rollSounds") && g.keys.includes("combatSfx")));
assert.equal(guitarOn(), false);
assert.equal(rollVoice({}).side, undefined, "steel: the old cues, no side");
value = "guitar";
assert.equal(rollVoice({}, { speaker: { actor: "a" } }).side, "enemies");
globalThis.fromUuidSync = u => (u === "Actor.pc" ? { type: "character", uuid: u } : null);
assert.equal(sideOfAnim({ actorUuid: "Actor.pc" }, { speaker: { actor: "a" } }), "heroes", "the creature the roll names wins over the speaker");
assert.doesNotThrow(() => { const v = rollVoice({}); v.cue("detach"); v.result({ tier: 2 }); }, "no audio in Node: silent");

assert.equal(buildDamageAnim([{ pool: "V", sub: "slashing", total: 5, dice: [5] }], { actorUuid: "Actor.a" }).actorUuid, "Actor.a", "a damage roll says whose it is");
console.log("t625 ok");
