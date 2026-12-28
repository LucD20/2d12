// Run with: node tools/tests/run.mjs t763 (build the packs first)
// v0.1.21 (the rulebook audit, R1-014; Chapter 2, Initiative): a creature that falls Unconscious while Down moves to just before the turn in which it
// happened, so a whole round passes before its Check, and keeps that place, back up or not (v0.1.22). Durations keep their slot.
import { orderTable } from "./_order-table.mjs";
const { K, C, PL, table, order, now, down, up, until, item, put, say, done, names, pause } = await orderTable();
const four = { A: ["pc", 20], x: ["foe", 18], B: ["pc", 15], y: ["foe", 10] };   // places 4 3 2 1
const place = x => [PL.placeOf(x), !!x.getFlag("twod12", "fell")];
const one = (n = 1) => item("Lab Round", { ends: { duration: { until: "rounds", rounds: n } } });
const at = async (who, turn) => { const t = await table(who); if (t.c.combatant.name !== turn) await until(t.c, turn); return t; };

console.log("--- before and after its turn, and on it");
{
  const t = await at(four, "x"); await down(t.B);
  say("B, still to act, falls in x's turn: just before x, whose turn goes on", [order(t.c), now(t.c), place(t.B)], ["A B x y", "1:x", [3.5, true]]);
  await t.c.nextTurn(); say("no turn for it this round", now(t.c), "1:y");
  await until(t.c, "B"); say("its Check comes a round after it fell", now(t.c), "2:B");
  await t.c.nextTurn(); await up(t.B); say("back up: it keeps the new place", [order(t.c), now(t.c), place(t.B)], ["A B x y", "2:x", [3.5, false]]);
  await until(t.c, "y"); await down(t.B); say("it falls again, in y's turn: it moves again", [order(t.c), now(t.c), place(t.B)], ["A x B y", "2:y", [1.5, true]]);
}
{
  const t = await at(four, "y"); await down(t.A);
  say("A, who acted, falls in y's turn: just before y", [order(t.c), now(t.c), place(t.A)], ["x B A y", "1:y", [1.5, true]]);
  await t.c.nextTurn(); say("the next round begins with x", now(t.c), "2:x");
  await up(t.A); await until(t.c, "A"); say("back up before that turn: it is played there", [order(t.c), now(t.c)], ["x B A y", "2:A"]);
}
{
  const t = await at(four, "B"); await down(t.B);
  say("B falls on its own turn: where it is", [order(t.c), now(t.c), place(t.B)], ["A x B y", "1:B", [2, true]]);
  await until(t.c, "B"); await up(t.B); await t.c.nextTurn(); say("and stays there", [order(t.c), place(t.B)], ["A x B y", [2, false]]);
}
{
  const t = await at(four, "x"); await down(t.B); await down(t.y);
  say("two fall in one turn: in the order they fell, both before x", [order(t.c), now(t.c)], ["A B y x", "1:x"]);
  await up(t.y); await up(t.B); say("both keep it", order(t.c), "A B y x");
}
console.log("--- who keeps its place");
{
  const t = await at(four, "x"); await t.B.actor.update({ "system.damage.bodyLethal": t.B.actor.system.pool }); await t.B.actor.toggleStatusEffect("dying", { active: true }); await pause(30); await C.placesSettled();
  say("Down and still fighting", [t.B.actor.system.atZero, order(t.c), place(t.B)], [true, "A x B y", [2, false]]);
  await t.A.actor.toggleStatusEffect("unconscious", { active: true }); await pause(30); await C.placesSettled(); say("asleep, not Down", place(t.A), [4, false]);
}
console.log("--- a swap (v0.1.22: never with an Unconscious ally)");
{
  const t = await at({ A: ["pc", 20], B: ["pc", 15], D: ["pc", 5], x: ["foe", 18], y: ["foe", 9] }, "x"); await down(t.D);
  await until(t.c, "A"); say("A's allies to swap with: not the fallen D, whose turn is still to come", [order(t.c), C.swapCandidates(t.c, t.A).map(c => c.name)], ["A D x B y", ["B"]]);
  await C.performSwap(t.c, t.A.id, t.D.id); say("refused", [order(t.c), now(t.c)], ["A D x B y", "2:A"]);
  await up(t.D); say("back up, D is one of them", C.swapCandidates(t.c, t.A).map(c => c.name), ["D", "B"]);
  await C.performSwap(t.c, t.A.id, t.D.id); say("and the two trade places", [order(t.c), now(t.c)], ["D A x B y", "2:D"]);
}
console.log("--- a squad's member");
const sq = { A: ["pc", 20], x: ["foe", 18, 0, "x"], y: ["foe", 18, 0, "x"], B: ["pc", 10] };
{
  const t = await at(sq, "B"), m = t.c.turns[2].name, f = t.c.turns[1].name; await down(t[m]);
  say("one falls, the other stands", [order(t.c), PL.placeOf(t[f]), place(t[m])], [`A ${f} ${m} B`, 3, [2.5, true]]);
  await up(t[m]); say("back up, it acts alone at its new place", [order(t.c), place(t[m]), C.squadRun(t.c.turns, 1).length], [`A ${f} ${m} B`, [2.5, false], 1]);
}
{
  const t = await at(sq, "x"); await down(t.y); say("it falls in the squad's own slot: before the squad", [order(t.c), now(t.c)], ["A y x B", "1:x"]);
}
{
  const t = await at(sq, "y"), was = PL.turnAt(t.c); await down(t.x); say("the first falls in the second's turn: still the same turn", [now(t.c), PL.turnAt(t.c) === was], ["1:y", true]);
}
console.log("--- durations");
{
  const t = await at(four, "B"); await put(t.y.actor, one(), { origin: t.B.actor }); await t.c.nextTurn(); await down(t.B);
  say("B gave a round in its slot, then falls: its old slot still counts it", [order(t.c), names(t.y.actor)], ["A x B y", ["Lab Round"]]);
  await until(t.c, "x"); say("there in x's next turn", names(t.y.actor), ["Lab Round"]);
  await t.c.nextTurn(); say("over once the empty slot passes, before B's own new turn ends", [now(t.c), names(t.y.actor)], ["2:B", []]);
}
{
  const t = await at(four, "x"), eot = item("Lab Turn", { ends: { duration: { until: "endOfTurn" } } }); await put(t.B.actor, eot, { origin: t.x.actor }); await down(t.B);
  const has = () => names(t.B.actor).includes("Lab Turn");
  await until(t.c, "B"); say("an end-of-turn effect of the one that moved: there in its new turn", [now(t.c), has()], ["2:B", true]);
  await t.c.nextTurn(); say("over at its end", has(), false);
}
console.log("--- a Turn Action used, a Reset, a newcomer");
{
  const t = await at(four, "x"), key = C.squadKeyOf && PL.turnAt(t.c); await down(t.B); say("x's turn is still the same turn, its index moved", PL.turnAt(t.c), key);
}
{
  const t = await at(four, "x"); const hp = t.B.actor.system.hpLeft; await down(t.B);
  K.scene.updateEmbeddedDocuments ??= async () => {}; await C.resetTurn(t.c, { confirm: async () => true }); await pause(30); await C.placesSettled();
  say("Reset Turn puts it back", [order(t.c), now(t.c), place(t.B), t.B.actor.system.hpLeft === hp], ["A x B y", "1:x", [2, false], true]);
}
{
  const t = await at(four, "x"), a = K.actor("Orc Warrior", { name: "N" }); K.place(a, 20, 0); const n = t.c.add(a); Object.assign(n, { name: "N", initiative: null }); n.flags.twod12 = {};
  t.c.setupTurns(); Hooks.callAll("createCombatant", n, {}, "gm"); await pause(20); await t.c.updateEmbeddedDocuments("Combatant", [{ _id: n.id, initiative: 12 }]); await C.placesSettled();
  say("an orc that joins and rolls 12: before the orc with 10", [order(t.c), now(t.c)], ["A x B N y", "1:x"]);
  await t.c.updateEmbeddedDocuments("Combatant", [{ _id: n.id, initiative: 30 }]); await C.placesSettled(); say("the GM types 30: before the orc with 18, and x keeps its turn", [order(t.c), now(t.c)], ["A N x B y", "1:x"]);
}
{
  const t = await at(four, "x"), roll = (n, initiative) => t.c.updateEmbeddedDocuments("Combatant", [{ _id: t[n].id, initiative }]);
  await t.c.updateEmbeddedDocuments("Combatant", ["A", "x", "B", "y"].map(n => ({ _id: t[n].id, initiative: null }))); await C.placesSettled();
  const none = ["A", "x", "B", "y"].map(n => PL.placeOf(t[n])); await roll("y", 25); await roll("B", 22); await roll("A", 3); await roll("x", 2); await C.placesSettled();
  say("every Initiative reset, then rolled again: new places by the new rolls", [none, order(t.c), PL.placeOf(t.y)], [[null, null, null, null], "y B x A", 4]);
}
done();
