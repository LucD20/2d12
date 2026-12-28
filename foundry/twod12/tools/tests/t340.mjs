// Run with: node tools/tests/run.mjs (or node tools/tests/t340.mjs)
// v0.0.582 (the bug pass after playtest 13): the late regain (the ended creature found by its combatant, token or place; every creature whose turn
// ended without its regain regains at the next turn change; a swap freezes A before the turn moves), the double delete of Grabbed when its holder
// dies (Unconscious and Dead together), and an Evade through a Bloodied or Unconscious enemy's space (book, Chapter 3: only an ally's).
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.Combat = class {}; globalThis.CONFIG = {}; globalThis.Hooks = { on() {} }; globalThis.game = { settings: { get: () => true }, user: { isActiveGM: true } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
const CB = await import(ROOTURL + "module/combat.mjs");
const RR = await import(ROOTURL + "module/roundrules.mjs");
const CD = await import(ROOTURL + "module/conditions.mjs");

console.log("--- (1) the late regain");
const cs = [{ id: "a", tokenId: "ta" }, { id: "b", tokenId: "tb" }, { id: "ogre", tokenId: "to" }];
const combat = { combatants: Object.assign(cs.slice(), { get: id => cs.find(c => c.id === id) }), turns: cs };
console.log("the ended creature: by its combatant", CB.endedCombatant(combat, { combatantId: "b" })?.id, "| by its token", CB.endedCombatant(combat, { tokenId: "to" })?.id, "| by its place", CB.endedCombatant(combat, { turn: 2 })?.id, "| none", CB.endedCombatant(combat, {}));
const e = (id, apTurn, apRegained, frozen = false) => ({ id, apTurn, apRegained, frozen });
console.log("the ogre, last in round 1, never regained; round 2 starts with a:", JSON.stringify(CB.missedRegainIds([e("a", "1:a", "1:a"), e("b", "1:b", "1:b"), e("ogre", "1:ogre", "")], "a")));
console.log("the new turn's creature is not caught (its turn just began):", JSON.stringify(CB.missedRegainIds([e("a", "2:a", "1:a")], "a")), "| unless it is also the one that ended (alone in the fight):", JSON.stringify(CB.missedRegainIds([e("a", "1:a", "")], "a", "a")));
console.log("a swapped-away creature waits:", JSON.stringify(CB.missedRegainIds([e("b", "1:b", "", true)], "a")), "| no turn yet:", JSON.stringify(CB.missedRegainIds([e("b", "", "")], "a")), "| regained already:", JSON.stringify(CB.missedRegainIds([e("b", "1:b", "1:b")], "a")));
const cb = src("module/combat.mjs");
console.log("wired: the hook finds the ended creature with the fallbacks:", cb.includes("const ended = turnEnder(combat, prior), turn = "), "| sweeps before the next turn starts:", /await regainMissed\(combat, ended[^;]*, prior\);[^\n]*\s*\}/.test(cb) && /await atMost\(end, ended && ended === combat\.combatant \? 2000 : 250\);[\s\S]{0,400}await syncPlaces\(combat\);[\s\S]{0,300}await startTurn\(combat\);/.test(cb), "| the swap freezes A before the turn moves:", /unitA\.includes\(c\) \? \{ \[`flags\.\$\{F\}\.frozen`\]: true \}[\s\S]{0,900}updateEmbeddedDocuments\("Combatant", rows, next \? \{ combatTurn: goes \} : \{\}\);[\s\S]{0,900}const idx = combat\.turns\.findIndex/.test(cb));

console.log("--- (2) Grabbed ended once when its holder dies");
const held = new Set();
const first = CD.endingNow(["g1", "g2"], held), second = CD.endingNow(["g1", "g2"], held);
console.log("the first call ends", JSON.stringify(first), "| the second, at the same time, ends", JSON.stringify(second), "| a new one after the first is done:", (held.clear(), JSON.stringify(CD.endingNow(["g1"], held))));
const cd = src("module/conditions.mjs");
console.log("wired: endHeldBy holds its ids:", cd.includes("const ids = endingNow(fxList(a)") && cd.includes("finally { ids.forEach(id => ENDING.delete(id)); }"));

console.log("--- (3) an Evade crosses only an ally's space");
for (const [label, opt] of [["an ally", { unwilling: false }], ["an Unconscious ally", { unwilling: false, down: true }], ["a Bloodied enemy", { unwilling: true, bloodied: true }], ["an Unconscious enemy", { unwilling: true, down: true }], ["an enemy", { unwilling: true }], ["a dead enemy", { unwilling: true, dead: true }]]) {
  const way = RR.creatureWay(opt);
  console.log(`${label}: ${way}, an Evade crosses it: ${RR.evadeCanCross({ way, unwilling: opt.unwilling })}`);
}
const mv = src("module/move.mjs");
console.log("wired: the path lists them:", mv.includes("out.unwillingDt.push(o.t.name)"), "| the drag refuses an Evade (not Tumble, not Cut Through):", src("module/moveplan.mjs").includes("if (evading && !ignoring && !passing && way.unwillingDt?.length)"), "| the Evade's area leaves them out:", fs.readFileSync(new URL("../../module/moverules.mjs", import.meta.url), "utf8").includes("if (h.creature) return m.evading ? (m.passing ? 1 : Infinity) : 1;"));

console.log("--- (4) the Encounter Log (playtest 8's report)");
globalThis.game.combat = null;
const EL = await import(ROOTURL + "module/enclog.mjs");
const nm = r => r?.name ?? "?";
console.log("a card's Bloodied line:", EL.lineText({ k: "state", who: { name: "Orc Warrior" }, d: { state: "Bloodied", cardLine: "Drawing Light: You can Slide the target that distance instead of pulling it.", line: true } }, nm));
console.log("a new state:", EL.lineText({ k: "state", who: { name: "Orc Warrior" }, d: { state: "Bloodied", by: "[V]" } }, nm));
console.log("a Zone's effect:", EL.lineText({ k: "cond", who: { name: "Aveline" }, d: { name: "Crack the Ground", zone: true } }, nm), "| a condition:", EL.lineText({ k: "cond", who: { name: "Aveline" }, d: { name: "Prone" } }, nm));
const st = EL.computeEncounterStats([{ k: "state", r: 2, who: { id: "ow", name: "Orc Warrior" }, d: { state: "Bloodied", cardLine: "Drawing Light: You can Slide...", line: true } }, { k: "state", r: 1, who: { id: "ow", name: "Orc Warrior" }, d: { state: "Bloodied", by: "[V]" } }], [{ id: "ow", name: "Orc Warrior", side: "npc", maxHp: 50 }]);
console.log("the card's line is not counted as a state:", JSON.stringify(st.rows?.find?.(r => r.id === "ow")?.states ?? st.byId?.ow?.states ?? null), "| the watchlist:", JSON.stringify(st.sectionR?.states ?? null));
const cc = src("module/ccdamage.mjs");
console.log("a Minion's ticks are no reduction:", cc.includes("const redBy = minion ? 0 : Math.max(0, rawLog - netTot);") && cc.includes("ticks: took.ticks, ticksFrom:"), "| its line:", src("module/enclog.mjs").includes("`${ticks} tick${ticks === 1 ? \"\" : \"s\"}${Number(ticksFrom) > 0 ? ` (of ${ticksFrom} damage)` : \"\"}`"));
