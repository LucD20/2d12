// Run with: node tools/tests/run.mjs t767 (build the packs first)
// v0.1.21 (the pack's review): a slow end of a turn (a Dying Check whose player waits) doesn't hold the next creature's start, and Reset Turn's saved state
// takes what that end gave; a turn change's steps are its own, even when Foundry names every one with the same object; the start of the encounter when someone falls in the first turn.
import { orderTable } from "./_order-table.mjs";
const { K, C, PL, table, order, now, down, until, say, done, pause } = await orderTable();
const TE = await K.mod("turnend"), S = await K.mod("encstart");
const four = { A: ["pc", 20], x: ["foe", 18], B: ["pc", 15], y: ["foe", 10] };

console.log("--- a slow Check");
{
  const t = await table(four); let answer; const waits = new Promise(r => { answer = r; });
  Hooks.on("combatTurnChange", (c, prior) => { if (prior.combatantId === t.A.id && prior.round === 1) TE.atTurnEnd(prior, "check", () => waits); });
  t.A.flags.twod12.ap = 1; t.x.flags.twod12.acted = true;
  await t.c.nextTurn(); await pause(400);
  say("x's turn has begun; A's AP wait for the Check", [now(t.c), t.x.getFlag("twod12", "acted"), t.x.getFlag("twod12", "apTurn") === `1:${t.x.id}`, C.getAP(t.A)], ["1:x", false, true, 1]);
  answer(); await pause(60);
  const saved = C.turnSnapshot(t.c).combatants.find(c => c.id === t.A.id).flags.ap;
  say("the Check over: A's AP are back, and in the saved state of x's turn", [C.getAP(t.A), saved], [4, 4]);
}
{
  const t = await table({ A: ["pc", 20], x: ["foe", 18] }); let answer; const waits = new Promise(r => { answer = r; });
  Hooks.on("combatTurnChange", (c, prior) => { if (c === t.c && prior.combatantId === t.A.id && prior.round === 1) TE.atTurnEnd(prior, "check", () => waits); });
  await t.c.nextTurn(); await pause(300); await t.c.nextTurn(); await pause(300); await C.setAP(t.A, 1, "spent"); answer(); await pause(60);
  say("A Check that ends in its creature's next turn gives no AP in it", [now(t.c), C.getAP(t.A)], ["2:A", 1]);
}
console.log("--- one object for every turn change");
{
  const prior = {}, ran = []; let free; const first = new Promise(r => { free = r; });
  TE.atTurnEnd(prior, "check", () => first); TE.atTurnEnd(prior, "ap", () => ran.push("first")); await pause(10);
  TE.atTurnEnd(prior, "ap", () => ran.push("second")); await pause(10); say("a Check still open holds its own turn's end only", ran, ["second"]);
  free(); await pause(10); say("then its own goes on", ran, ["second", "first"]);
}
console.log("--- the start of the encounter");
{
  const t = await table(four); say("the first turn", S.startOpen(t.c), true);
  await down(t.y); say("y falls in it and waits before A: still the start", [order(t.c), now(t.c), S.startOpen(t.c)], ["y A x B", "1:A", true]);
  await t.c.nextTurn(); say("over with A's turn", S.startOpen(t.c), false);
}
{
  const t = await table(four); await down(t.A); await t.c.nextTurn(); say("the first creature itself falls: over with its turn", [now(t.c), S.startOpen(t.c)], ["1:x", false]);
}
done();
