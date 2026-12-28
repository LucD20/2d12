// Run with: node tools/tests/run.mjs t791 (build the packs first)
// v0.1.23 (book, Chapter 2, Swapping Initiative): a swap with one of the group's empty places later in the round. The creature waits there, the next one in the
// order takes its turn now, and nobody has two turns.
import { orderTable } from "./_order-table.mjs";
const { K, C, PL, table, order, now, down, until, say, done, pause } = await orderTable();
const kill = async x => { await x.actor.toggleStatusEffect("dead", { active: true }); x.defeated = true; await pause(20); };
const spots = (t, n = "A") => C.swapEmpties(t.c, t[n]).map(x => [x.place, x.after.name]);
// two pcs against four: the places are A x B y - z - w (8 to 1), the pcs' third and fourth empty (4 and 2)
const who = { A: ["pc", 20], x: ["foe", 18], B: ["pc", 15], y: ["foe", 10], z: ["foe", 8], w: ["foe", 6] };
{
  const t = await table(who); say("the order", [order(t.c), now(t.c)], ["A x B y z w", "1:A"]);
  say("two empty places, each after a creature still to act", spots(t), [[4, "y"], [2, "z"]]);
  const n = K.messages.length; await C.performSwap(t.c, t.A.id, null, null, 4); await pause(80);
  say("x acts now; A waits, frozen, 1 AP less", [order(t.c), now(t.c), t.A.getFlag("twod12", "frozen"), C.getAP(t.A)], ["x B y A z w", "1:x", true, 3]);
  console.log(K.messages.slice(n).map(m => String(m.content ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()).join(" / "));
  const seen = [now(t.c)]; for (let i = 0; i < 7; i++) { await C.setAP(t.c.combatant, 1, "spent"); await t.c.nextTurn(); await pause(20); seen.push(now(t.c)); }
  say("one turn each, and the new place in the next round too", seen.join(" "), "1:x 1:B 1:y 1:A 1:z 1:w 2:x 2:B");
  await until(t.c, "A"); say("a new turn, with its AP back", [now(t.c), C.getAP(t.A), !!t.A.getFlag("twod12", "frozen")], ["2:A", 4, false]);
  say("its old place, earlier, isn't offered; the last one is", spots(t), [[2, "z"]]);
}
console.log("--- what isn't offered");
{
  const t = await table({ A: ["pc", 20], x: ["foe", 18], y: ["foe", 10] });
  say("each side has as many places as the larger", [order(t.c), spots(t)], ["A x y", [[2, "x"]]]);
  say("not an enemy group's", (await table({ A: ["pc", 20], B: ["pc", 15], x: ["foe", 18] }).then(t2 => spots(t2))), []);
  await C.performSwap(t.c, t.A.id, null, null, 1); say("another place: refused", [order(t.c), now(t.c), C.getAP(t.A)], ["A x y", "1:A", 4]);
}
console.log("--- the dead");
{
  const t = await table({ A: ["pc", 20], x: ["foe", 18], B: ["pc", 15], y: ["foe", 10], D: ["pc", 5], z: ["foe", 4] }); await kill(t.B); await kill(t.x);
  say("a dead ally's place (4) has nobody alive before it: nothing to gain, so nothing offered", spots(t), []);
  await C.performSwap(t.c, t.A.id, null, null, 4); await pause(60); say("and refused", now(t.c), "1:A");
}
{
  const t = await table({ A: ["pc", 20], x: ["foe", 18], B: ["pc", 15], y: ["foe", 10] }); await kill(t.B); say("a dead ally's place, once somebody acts before it", spots(t), [[2, "x"]]);
  await C.performSwap(t.c, t.A.id, null, null, 2); await pause(80); say("the dead one takes the place it leaves", [now(t.c), order(t.c)], ["1:x", "B x A y"]);
}
{
  const t = await table(who); await kill(t.x); await kill(t.B);
  say("dead ones between are passed over", [spots(t)], [[[4, "y"], [2, "z"]]]);
  await C.performSwap(t.c, t.A.id, null, null, 4); await pause(80); say("y acts next, not the dead", [now(t.c), order(t.c)], ["1:y", "x B y A z w"]);
}
console.log("--- a squad goes together");
{
  const t = await table({ m: ["foe", 20], m2: ["foe", 20, 0, "m"], A: ["pc", 18], B: ["pc", 15], D: ["pc", 5] });
  say("the squad's empty places", spots(t, t.c.combatant.name), [[4, "A"], [2, "B"]]);
  await C.performSwap(t.c, t.c.combatant.id, null, null, 2); await pause(80); say("both wait", [now(t.c), order(t.c)], ["1:A", "A B m m2 D"]);
}
done();
