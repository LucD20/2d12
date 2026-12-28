// Run with: node tools/tests/run.mjs t762 (build the packs first)
// v0.1.21 (the rulebook audit, F1-001, F1-004, R3-006; Chapter 2, Places, Swapping Initiative; Chapter 14, Squads): everyone keeps a place from the first
// round on, a swap trades two of them whatever the ties, a squad swaps as one, and a tie of two that are no squad is two slots.
import { orderTable } from "./_order-table.mjs";
const { K, C, PL, table, order, now, until, item, put, say, done, names } = await orderTable();
const places = t => Object.fromEntries(Object.values(t).filter(x => x.actor).map(x => [x.name, PL.placeOf(x)]));

console.log("--- the places");
{
  const t = await table({ A: ["pc", 20], B: ["pc", 15], C: ["pc", 10], x: ["foe", 18, 0, "x"], y: ["foe", 18, 0, "x"], z: ["foe", 5] });
  say("three heroes, a squad and an orc: six places, the foes' third empty", [order(t.c), places(t)], ["A x y B z C", { A: 6, B: 4, C: 2, x: 5, y: 5, z: 3 }]);
  say("place 1, held by nobody, is the foes'", PL.sideOfPlace(t.c.getFlag("twod12", "places"), 1), PL.sideOfPlace(t.c.getFlag("twod12", "places"), 5));
  say("before the first round there are none", places(await table({ A: ["pc", 20], x: ["foe", 18] }, { start: false })), { A: null, x: null });
}
console.log("--- a swap with ties");
const swap = async (t, a, b) => { const n = K.notes.length; await C.performSwap(t.c, t[a].id, t[b].id); return K.notes.slice(n).map(x => x.text); };
{
  const t = await table({ A: ["pc", 14, 3], C: ["pc", 14, 1], B: ["pc", 12, 0] });
  await swap(t, "A", "B");
  say("A 14 (+3), C 14 (+1), B 12: A and B trade", [order(t.c), now(t.c), t.A.initiative, t.B.initiative], ["B C A", "1:B", 12, 14]);
  say("A paid 1 AP and waits", [C.getAP(t.A), t.A.getFlag("twod12", "frozen")], [3, true]);
  await until(t.c, "A"); say("A carries on with the AP it had, once", [now(t.c), C.getAP(t.A), t.A.getFlag("twod12", "frozen")], ["1:A", 3, false]);
  say("and can't swap again", (await swap(t, "A", "B"))[0], "A already swapped this round and can't swap again.");
  await t.c.nextTurn(); say("the next round keeps the new places", [order(t.c), now(t.c), C.getAP(t.A)], ["B C A", "2:B", 4]);
}
{
  const t = await table({ A: ["pc", 14], C: ["pc", 12, 2], B: ["pc", 12, 0] }); await swap(t, "A", "B");
  say("A 14, C 12 (+2), B 12 (+0)", order(t.c), "B C A");
}
{
  const t = await table({ A: ["pc", 12, 2], B: ["pc", 12, 2], C: ["pc", 12, 2] }), was = order(t.c).split(" "); await swap(t, was[0], was[2]);
  say("three tied in everything: the first and the last trade", order(t.c), [was[2], was[1], was[0]].join(" "));
}
console.log("--- a squad swaps as one");
const foes = { x: ["foe", 20, 0, "x"], y: ["foe", 20, 0, "x"], A: ["pc", 18], z: ["foe", 10], B: ["pc", 5] };
{
  const t = await table(foes), first = t.c.combatant.name, mate = first === "x" ? "y" : "x";
  await swap(t, first, "z");
  say("the two of the squad trade with the orc", [order(t.c), now(t.c)], [`z A ${first} ${mate} B`, "1:z"]);
  say("one paid, both wait", [C.getAP(t[first]) + C.getAP(t[mate]), t.x.getFlag("twod12", "frozen"), t.y.getFlag("twod12", "frozen")], [7, true, true]);
  await until(t.c, first); say("the first carries on", C.getAP(t[first]), 3);
  await t.c.nextTurn(); say("the second, whose turn had not begun, takes it", [now(t.c), t[mate].getFlag("twod12", "frozen"), C.getAP(t[mate])], [`1:${mate}`, false, 4]);
}
{
  const t = await table(foes), first = t.c.combatant.name, mate = first === "x" ? "y" : "x"; await t.c.nextTurn();
  say("not once one of them has acted", [(await swap(t, mate, "z"))[0], order(t.c)], [`${first} of the squad has had its turn: a squad swaps before any of them has acted.`, `${first} ${mate} A z B`]);
}
{
  const t = await table({ z: ["foe", 20], A: ["pc", 18], x: ["foe", 10, 0, "x"], y: ["foe", 10, 0, "x"], B: ["pc", 5] }); await swap(t, "z", "y");
  say("an orc gives its place to a squad: both go, the one picked first", [order(t.c), now(t.c)], ["y x A z B", "1:y"]);
}
console.log("--- a tie is two slots, a squad one");
const one = () => item("Lab Round", { ends: { duration: { until: "rounds", rounds: 1 } } });
{
  const t = await table({ A: ["pc", 12], x: ["foe", 12], B: ["pc", 5] }); if (t.c.combatant.name !== "A") await until(t.c, "A");
  const r = t.c.round; await put(t.B.actor, one(), { origin: t.A.actor }); await until(t.c, "A");
  say("a round given by A, tied with the orc: there in A's next turn", [t.c.round - r, names(t.B.actor)], [1, ["Lab Round"]]);
  await t.c.nextTurn(); say("over at its end", names(t.B.actor), []);
}
{
  const t = await table({ x: ["foe", 20, 0, "x"], y: ["foe", 20, 0, "x"], B: ["pc", 5] }), [f, m] = t.c.turns.map(x => x.name);
  await put(t.B.actor, one(), { origin: t[f].actor }); await until(t.c, m);
  say("a round given by one of a squad: the squad's own slot doesn't count", names(t.B.actor), ["Lab Round"]);
  await until(t.c, m); say("still there after the first one's next turn", names(t.B.actor), ["Lab Round"]);
  await t.c.nextTurn(); say("over after the squad's last", names(t.B.actor), []);
}
{
  const t = await table({ A: ["pc", 20], x: ["foe", 15], B: ["pc", 5] }); await put(t.B.actor, one(), { origin: t.A.actor }); await swap(t, "A", "B");
  say("given by A before it swapped: B's turn, in that slot, is its first end", [order(t.c), names(t.B.actor)], ["B x A", ["Lab Round"]]);
  await t.c.nextTurn(); say("which doesn't count", names(t.B.actor), ["Lab Round"]);
  await until(t.c, "x"); say("it is over in the next round, in the slot it was given in", [now(t.c), names(t.B.actor)], ["2:x", []]);
}
done();
