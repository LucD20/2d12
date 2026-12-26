// Run with: node tools/tests/run.mjs t698 (build the packs first)
// v0.1.FX (Effects review R5): a duration in rounds counts down at the end of its slot though nobody acts in it any more. The book, Chapter 2, Rounds and
// Durations: "Each place in the turn order, empty or not, is an initiative slot. Round-duration effects count down at the end of the initiative slot they
// were applied in, not of a creature". Its example: 2 rounds given on the first turn of round 1 end "at the end of Victor's turn on the third round".
import { lab } from "./fxlab.mjs";
const { K, E, item, put, next, say, done, fight } = await lab();
const F = "twod12", kit = { orc: "Orc Warrior", wolf: "Wolf", gob: "Goblin Sneak", hero: "Durgan (level 1)" };
const cb = (c, a) => c.combatants.contents.find(x => x.actor === a);
/** A fight with these Initiatives ({ hero: 30, orc: 20 }), in order, whatever happens to them. */
async function table(inits) {
  const a = Object.fromEntries(Object.keys(inits).map(k => [k, K.actor(kit[k])])), c = await fight(Object.values(a));
  Object.defineProperty(c, "turns", { get() { return [...this.combatants.contents].sort((x, y) => y.initiative - x.initiative); } });
  for (const [k, v] of Object.entries(inits)) Object.assign(cb(c, a[k]), { initiative: v, name: k });
  return { c, ...a };
}
const two = (over = {}) => item("Lab Slow", { ends: { duration: { until: "rounds", rounds: 2 } }, ...over });
const now = c => `round ${c.round}, ${c.combatant.name}'s turn`;
/** Plays turns; says at which turn's start each count shows, until the Effect is gone. */
async function counts(c, left, max = 12) {
  const out = []; let was = left();
  for (let i = 0; i < max && was !== null; i++) { await next(c); const l = left(); if (l !== was) out.push(`${l === null ? "ends" : `${l} left`} at ${now(c)}`); was = l; }
  return out;
}
const leftOf = (a, e) => () => (a.effects.has(e.id) ? Number(e.getFlag(F, "remaining") ?? e.getFlag(F, "duration").rounds) : null);

console.log("--- 1. the orc gives 2 rounds on its turn in round 1; the slot ends between Durgan's turn and the goblin's");
{
  const { c, hero, orc } = await table({ hero: 30, orc: 20, gob: 10 }); await next(c);
  const e = await put(hero, two(), { origin: orc });
  say("the orc lives", await counts(c, leftOf(hero, e)), ["1 left at round 2, gob's turn", "ends at round 3, gob's turn"]);
}
{
  const { c, hero, orc } = await table({ hero: 30, orc: 20, gob: 10 }); await next(c);
  const e = await put(hero, two(), { origin: orc }); await next(c);
  cb(c, orc).defeated = true;
  say("the orc is Defeated on the goblin's turn: the same", await counts(c, leftOf(hero, e)), ["1 left at round 2, gob's turn", "ends at round 3, gob's turn"]);
}
{
  const { c, hero, orc } = await table({ hero: 30, orc: 20, gob: 10 }); await next(c);
  const e = await put(hero, two(), { origin: orc }), own = await put(orc, two(), { origin: orc }); await next(c);
  c.combatants.delete(cb(c, orc).id); c.turn = 1;   // its place left the order: Foundry keeps the goblin's turn
  say("its combatant is removed: the same", [now(c), await counts(c, leftOf(hero, e))], ["round 1, gob's turn", ["1 left at round 2, gob's turn", "ends at round 3, gob's turn"]]);
  say("'An effect on a creature that dies continues, for its duration as written': ended too", orc.effects.has(own.id), false);
}
{
  const { c, hero, orc } = await table({ hero: 30, orc: 20, gob: 10 }); await next(c);
  const e = await put(hero, two(), { origin: orc }); await next(c); await next(c); await next(c);   // round 2, the orc's turn
  const prior = { round: 2, turn: 1, combatantId: cb(c, orc).id, tokenId: orc.token.id };
  c.combatants.delete(prior.combatantId);   // removed on its own turn: the goblin's turn begins, nobody's turn ended
  Hooks.callAll("combatTurnChange", c, prior, {}); await new Promise(r => setTimeout(r, 40));
  say("removed in its own turn of round 2: that turn counts", [now(c), e.getFlag(F, "remaining")], ["round 2, gob's turn", 1]);
  say("and it ends in round 3", await counts(c, leftOf(hero, e)), ["ends at round 3, gob's turn"]);
}

console.log("--- 2. the empty slot is the first or the last of the round");
{
  const { c, hero, orc } = await table({ orc: 30, hero: 20, gob: 10 });
  const e = await put(hero, two(), { origin: orc }); await next(c); cb(c, orc).defeated = true;
  say("the first: over as the next round begins", await counts(c, leftOf(hero, e)), ["1 left at round 2, hero's turn", "ends at round 3, hero's turn"]);
}
{
  const { c, hero, orc } = await table({ hero: 30, gob: 20, orc: 10 }); await next(c); await next(c);
  const e = await put(hero, two(), { origin: orc }); await next(c); cb(c, orc).defeated = true;
  say("the last: over when the last creature that acts is done", await counts(c, leftOf(hero, e)), ["1 left at round 3, hero's turn", "ends at round 4, hero's turn"]);
}
{
  const { c, hero, orc } = await table({ hero: 30, orc: 20 }); await next(c);
  const e = await put(hero, two(), { origin: orc }); await next(c); cb(c, orc).defeated = true;
  say("Durgan alone is left", await counts(c, leftOf(hero, e)), ["1 left at round 3, hero's turn", "ends at round 4, hero's turn"]);
}

console.log("--- 3. two on one Initiative: the slot ends with the last one that acts");
{
  const { c, hero, orc, wolf } = await table({ orc: 30, wolf: 30, hero: 10 });
  const e = await put(hero, two(), { origin: orc }); await next(c); await next(c); cb(c, wolf).defeated = true;   // the wolf acted in round 1, then died
  say("the last of them is Defeated: counts after the orc", await counts(c, leftOf(hero, e)), ["1 left at round 2, hero's turn", "ends at round 3, hero's turn"]);
}

console.log("--- 4. Fading, and a Zone");
{
  const { c, hero, orc } = await table({ hero: 30, orc: 20, gob: 10 }); await next(c);
  const weak = item("Lab Weak", { hasValue: true, ends: { duration: { until: "fading" } } }), e = await put(hero, weak, { origin: orc, over: { value: 2 } });
  const o = E.originInfo(orc.uuid), z = { id: "z", name: "Lab Zone", flags: { [F]: { duration: { type: "rounds", rounds: 2 }, remaining: 2, originCombatantId: o.combatantId, anchorCombatantId: o.anchorCombatantId, anchorSlot: o.anchorSlot, appliedRound: o.round, appliedTurn: o.turn } },
    getFlag(s, k) { return this.flags[s]?.[k]; }, async update(ch) { for (const [k, v] of Object.entries(ch)) foundry.utils.setProperty(this, k, v); }, async delete() { K.scene.regions.delete("z"); } };
  K.scene.regions.set("z", z); await next(c); cb(c, orc).defeated = true;
  const both = () => `${hero.effects.has(e.id) ? e.name : "gone"}, zone ${K.scene.regions.has("z") ? z.getFlag(F, "remaining") : "gone"}`, seen = [both()];
  for (let i = 0; i < 4; i++) { await next(c); if (both() !== seen.at(-1)) seen.push(both()); }
  say("each round takes 1 from both", seen, ["Lab Weak 2, zone 2", "Lab Weak 1, zone 1", "gone, zone gone"]);
}

console.log("--- 5. nothing counts twice, or early");
{
  const { c, hero, orc, gob } = await table({ hero: 30, orc: 20, wolf: 15, gob: 10 }); await next(c);
  const e = await put(hero, item("Lab Slow 5", { ends: { duration: { until: "rounds", rounds: 5 } } }), { origin: orc }); await next(c); cb(c, orc).defeated = true;
  const seen = []; for (let i = 0; i < 9; i++) { await next(c); seen.push(`${c.round} ${c.combatant.name}: ${e.getFlag(F, "remaining")}`); }
  say("one count a round", seen, ["1 gob: 5", "2 hero: 5", "2 wolf: 4", "2 gob: 4", "3 hero: 4", "3 wolf: 3", "3 gob: 3", "4 hero: 3", "4 wolf: 2"]);
  const prior = { round: 4, turn: 2, combatantId: c.combatant.id, tokenId: c.combatant.tokenId };
  c.round = 3; c.turn = 3; Hooks.callAll("combatTurnChange", c, prior, {}); await new Promise(r => setTimeout(r, 40));
  say("the GM goes back a round: no count", e.getFlag(F, "remaining"), 2);
  c.round = 4; c.turn = 0;
  // the Turn Breakdown, on Durgan's turn of round 4, before it ends: the orc's slot was counted; a fresh one of 1 round given by the goblin isn't due
  const at = { round: 4, turn: 0, combatantId: cb(c, hero).id };
  say("the Turn Breakdown says what the turn's end will do: nothing (counted already)", E.pendingSteps(c, cb(c, hero), at).map(x => x.name), []);
  c.round = 5;
  say("in round 5: the count of the slot after it", E.pendingSteps(c, cb(c, hero), { ...at, round: 5 }).map(x => [x.name, x.step, x.rem]), [["Lab Slow 5", "tick", 1]]);
}
{
  const turn = (id, initiative, defeated = false) => ({ id, initiative, defeated }), turns = [turn("a", 30, true), turn("b", 20), turn("d", 12), turn("e", 5, true)];
  const over = (from, to, r0, r1) => { const f = E.emptySlotsOver({ turns, combatant: turns[to], turn: to, round: r1 }, { round: r0, turn: from, combatantId: turns[from].id }); return [30, 20, 12, 5, null].map(f); };
  say("slots 30, 20, 12, 5, none (30 and 5 are empty): from 20 to 12", over(1, 2, 1, 1), [1, null, null, null, null]);
  say("from 12 to 20, a new round", over(2, 1, 1, 2), [2, null, null, 1, null]);
  say("on 12's turn, before it ends: the same", over(2, 2, 1, 1), [2, null, null, 1, null]);
  say("back from 20 to 12 of the round before", over(1, 2, 2, 1), [null, null, null, null, null]);
}
done();
