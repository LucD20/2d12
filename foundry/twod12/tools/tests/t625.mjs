// v0.0.935: the roll's sounds are a choice (riffs.mjs): steel by default, or a recorded set with a version for heroes and one for enemies; v0.1.56: five sets, one choice for the players' rolls and one for the enemies'
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { SIDES, RIFFS, SOUND_SETS, SOUND_KEYS, setOf, recordedFor, quietDice, sideOf, sideOfAnim, riffFor, rungOut, rollVoice, registerRiffs } from "../../module/riffs.mjs";
import { SETTINGS_GROUPS } from "../../module/settingsui.mjs";
import { buildDamageAnim } from "../../module/rollanim.mjs";
const read = p => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");

assert.deepEqual(Object.values(SOUND_SETS), ["Steel and leather", "Guitar", "Classic", "Town drums", "Arcade"]);
for (const set of Object.keys(SOUND_SETS).filter(k => k !== "steel")) for (const s of SIDES) for (const r of RIFFS) assert.ok(existsSync(new URL(`../../sounds/riffs/${set}/${s}/${r}.ogg`, import.meta.url)), `${set}/${s}/${r}.ogg is in the system`);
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

// the settings: each player's own, one a side, steel by default, in the settings window
const reg = {}, value = { heroSounds: "steel", enemySounds: "steel" };
globalThis.Hooks = { once() {} };
globalThis.game = { settings: { register: (ns, k, d) => { reg[k] = d; }, get: (ns, k) => value[k] }, actors: { get: id => ({ a: npc(-1), pc: { type: "character" } })[id] } };
registerRiffs();
assert.deepEqual(Object.keys(reg), SIDES.map(s => SOUND_KEYS[s]));
for (const d of Object.values(reg)) assert.deepEqual([d.scope, d.default, d.choices], ["client", "steel", SOUND_SETS]);
assert.ok(SETTINGS_GROUPS.some(g => g.who === "client" && ["heroSounds", "enemySounds", "combatSfx"].every(k => g.keys.includes(k))));
const orc = { speaker: { actor: "a" } }, pc = { speaker: { actor: "pc" } };
assert.equal(rollVoice({}, pc).side, undefined, "steel: the old cues, no side");
Object.assign(value, { heroSounds: "guitar", enemySounds: "town" });
assert.deepEqual([rollVoice({}, pc), rollVoice({}, orc)].map(v => `${v.set}/${v.side}`), ["guitar/heroes", "town/enemies"], "each side its own set");
Object.assign(value, { heroSounds: "steel", enemySounds: "classic" });
assert.deepEqual([recordedFor({}, pc), recordedFor({}, orc)], [null, "classic"], "one side can stay on steel");
globalThis.CONFIG = { sounds: { dice: "dice.wav" } };
const heard = m => { const x = { sound: "dice.wav", flags: { twod12: { rollAnim: {} } }, ...m, updateSource(o) { this.sound = o.sound; } }; quietDice(x); return x.sound; };
assert.deepEqual([heard(pc), heard(orc)], ["dice.wav", null], "Foundry's dice sound goes only under a recorded set");
value.enemySounds = "gone";
assert.equal(setOf("enemies"), null, "a value that is no set: steel");
assert.equal(rollVoice(null, null, { set: "arcade", side: "enemies" }).set, "arcade", "a sample plays whatever is saved");
value.heroSounds = "guitar";
globalThis.fromUuidSync = u => (u === "Actor.pc" ? { type: "character", uuid: u } : null);
assert.equal(sideOfAnim({ actorUuid: "Actor.pc" }, { speaker: { actor: "a" } }), "heroes", "the creature the roll names wins over the speaker");
assert.doesNotThrow(() => { const v = rollVoice({}); v.cue("detach"); v.result({ tier: 2 }); }, "no audio in Node: silent");

assert.equal(buildDamageAnim([{ pool: "V", sub: "slashing", total: 5, dice: [5] }], { actorUuid: "Actor.a" }).actorUuid, "Actor.a", "a damage roll says whose it is");
console.log("t625 ok");
