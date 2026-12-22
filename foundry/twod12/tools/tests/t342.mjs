// Run with: node tools/tests/run.mjs (or node tools/tests/t342.mjs)
// v0.0.584 (Lucas's report on v0.0.582 and v0.0.583): Foundry's prior state can already show the new turn, so the creature whose turn ended is the
// one turn still open (endedFromOpen); an Area Action takes no Field Bane for a target Engaged with another (book, Chapter 3); the Reactions
// message's rewrite with no message left.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.Combat = class {}; globalThis.CONFIG = {}; globalThis.Hooks = { on() {} }; globalThis.game = { settings: { get: () => true }, user: { isActiveGM: true } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
const CB = await import(ROOTURL + "module/combat.mjs");

console.log("--- (1) the ended creature when the prior state shows the new turn");
const e = (id, apTurn, apRegained, frozen = false) => ({ id, apTurn, apRegained, frozen });
console.log("the Orc Warrior, last in round 1, its turn open; round 2 starts with Aveline:", CB.endedFromOpen([e("aveline", "1:aveline", "1:aveline"), e("orc", "1:orc", "")], "aveline"));
console.log("the Goblin Sneak mid-round:", CB.endedFromOpen([e("kaela", "2:kaela", ""), e("gob", "2:gob", ""), e("orc", "1:orc", "1:orc")], "kaela"));
console.log("none open:", CB.endedFromOpen([e("a", "1:a", "1:a")], "b"), "| two open (left to the safety net):", CB.endedFromOpen([e("a", "1:a", ""), e("b", "1:b", "")], "c"), "| a swapped-away creature waits:", CB.endedFromOpen([e("a", "1:a", "", true)], "b"));
const cb = src("module/combat.mjs");
console.log("wired: used only when the prior state names the creature whose turn begins:", /if \(ended && ended\.id === combat\.combatant\?\.id\) \{[\s\S]{0,400}endedFromOpen\(/.test(cb));

console.log("--- (2) an Area Action and a target Engaged with another");
const ac = src("module/actions.mjs");
console.log("each target's row (Area Actions):", ac.includes('useTraits.has("ranged") && !isAreaAction && !noEngagedTarget.length && engagedWithOther(tk, selfToken)'));
console.log("one target:", ac.includes("rollsAtOthers && targetToken && !isAreaAction && ![...ignoredBy(actor, \"engagedTarget\", tr)].length && engagedWithOther(targetToken, selfToken)"));
console.log("the book says it:", fs.readFileSync(ROOT + "../../book/rules-src/03-movement.md", "utf8").includes("An Action with an Area doesn't take this Bane"));

console.log("--- (3) the Reactions message with no message left");
console.log("rewrite returns at once:", src("module/moment.mjs").includes("async function rewrite(F2) { if (!F2?.msg) return;"));
