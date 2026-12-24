// foundry/tested-by-code.md, n984-turn-end (v0.0.984): a turn ends once (Lucas, 2026-12-24: "Lingering triggered at the start and end of turn").
import { table, fight, pause, check, done } from "./_b-table.mjs";
const K = await table(), C = await K.mod("combat"), D = await K.mod("conditions"), T = await K.mod("turnend");
const syl = K.actor("Sylwen (level 1)"), orc = K.actor("Orc Warrior"), dur = K.actor("Durgan (level 1)");
[syl, orc, dur].forEach((a, i) => K.place(a, 2 + 3 * i, 2));
if (!Hooks.count("combatTurnChange")) { C.registerCombatHooks(); (await K.mod("effects")).registerEffectHooks(); D.registerConditionRules(); }
const c = await fight(K, [syl, orc, dur], { hooks: true });
await K.give(syl, "Lingering"); await K.give(dur, "Lingering");
const ticks = who => K.messages.filter(m => /cc-dmg/.test(m.content ?? "") && /Lingering \[/.test(m.content) && JSON.stringify([m.flags, m.content]).includes(who.name)).length;   // its damage cards
const id = a => c.combatants.find(x => x.actor === a || x.actor?.uuid === a.uuid);
/** Foundry's turn change; wrong: its prior state already shows the creature whose turn begins. */
const next = async (wrong = false) => {
  const prior = { round: c.round, turn: c.turn, combatantId: c.combatant.id, tokenId: c.combatant.tokenId };
  c.turn += 1; if (c.turn >= c.turns.length) { c.turn = 0; c.round += 1; }
  if (wrong) Object.assign(prior, { combatantId: c.combatant.id, tokenId: c.combatant.tokenId });
  Hooks.callAll("combatTurnChange", c, prior, {}); await pause(80);
};
const both = () => `${ticks(syl)} ${ticks(dur)}`;
check("before any turn ends: nothing", both() === "0 0", both());
await next(); check("Sylwen's turn ends: hers once", both() === "1 0", both());
await next(true); check("the orc's turn ends and Foundry names Durgan, whose turn begins: Durgan takes nothing at his start", both() === "1 0", both());
await next(true); check("Durgan's turn ends and Foundry names Sylwen: his once, and nothing at her start", both() === "1 1", both());
await next(true); check("Sylwen's second turn ends, the orc named: hers once more", both() === "2 1", both());
await next(); await next(); check("Durgan's second turn ends", both() === "2 2" && c.combatant.id === id(syl).id, both());
// a swap: Sylwen (round 3) gives her place to Durgan
const dataUpdate = c.updateEmbeddedDocuments; let froze = null;
c.updateEmbeddedDocuments = async (n, list) => { froze ??= list.some(u => u["flags.twod12.frozen"] === true); for (const u of list) { const x = c.combatants.get(u._id); if ("initiative" in u) x.initiative = u.initiative; const { _id, initiative, ...rest } = u; if (Object.keys(rest).length) await x.update(rest); } c.turns.sort((a, b) => b.initiative - a.initiative); };
const prior = { round: c.round, turn: c.turn, combatantId: id(syl).id, tokenId: id(syl).tokenId };
await C.performSwap(c, id(syl).id, id(dur).id); Hooks.callAll("combatTurnChange", c, prior, {}); await pause(80);
c.updateEmbeddedDocuments = dataUpdate;
check("the swap: Durgan's turn now, and no Lingering for anyone", c.combatant.id === id(dur).id && both() === "2 2", [c.combatant.name, both()]);
check("she waits, frozen in the same write that changed the order", froze === true && id(syl).getFlag("twod12", "frozen") === true);
check("no turn ended: no rule of a turn's end runs for her", T.turnEnder(c, { ...prior }) === null);
await next(); check("Durgan's turn ends: his once", both() === "2 3", both());
await next(); await next(); check("the orc's, then hers: once, at her own turn's end", both() === "3 3", both());
// one creature alone
const solo = { round: 2, turn: 0, combatants: Object.assign([], { get: () => one }) }, one = { id: "x", getFlag: (s, k) => ({ apTurn: "1:x", apRegained: "" })[k] };
solo.combatants.push(one); solo.combatant = one; solo.turns = [one];
check("alone in the fight, its own turn ends when the round changes (hand-made data)", T.turnEnder(solo, { round: 1, turn: 0, combatantId: "x" }) === one);
done();
