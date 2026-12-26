// Run with: node tools/tests/run.mjs t697 (build the packs first)
// v0.1.FX (Effects review M10): a Zone's rounds are counted on the Effects' clock (effects.mjs durationStep). The book, Chapter 2, Rounds and Durations:
// "Round-duration effects count down at the end of the initiative slot they were applied in, not of a creature". Before, an area counted at the end of
// the turn of the creature whose turn it was, so in a squad, or after a swap, it ended on another turn than an Effect given with it.
import { lab } from "./fxlab.mjs";
const { K, E, item, put, next, say, done, names, fight } = await lab();
const F = "twod12";
let nr = 0;
/** A kept area as template.mjs writes it, placed now by a creature (its flags come from the same originInfo an Effect's do). */
function area(name, by, dur) {
  const o = E.originInfo(by.uuid), id = `area${++nr}`;
  const reg = { id, name, flags: { [F]: { duration: dur, remaining: dur.rounds ?? null, originCombatantId: o.combatantId, anchorCombatantId: o.anchorCombatantId, originSlot: o.slot, anchorSlot: o.anchorSlot, appliedRound: o.round, appliedTurn: o.turn } },
    getFlag(s, k) { return this.flags[s]?.[k]; }, async update(ch) { for (const [k, v] of Object.entries(ch)) foundry.utils.setProperty(this, k, v); return this; }, async delete() { K.scene.regions.delete(id); return this; } };
  K.scene.regions.set(id, reg);
  return reg;
}
const twoRounds = { type: "rounds", rounds: 2, expire: "" }, inOrder = c => Object.defineProperty(c, "turns", { get() { return [...this.combatants.contents].sort((a, b) => b.initiative - a.initiative); } });
/** Plays turns and says after which one each thing left: "round 3, after Goblin 3". */
async function playUntilGone(c, watch, max = 14) {
  const gone = {}, seen = {};
  for (let i = 0; i < max && Object.keys(gone).length < Object.keys(watch).length; i++) {
    const at = `round ${c.round}, after ${c.combatant.name}`;
    await next(c);
    for (const [k, f] of Object.entries(watch)) { const left = f(); if (left === null) gone[k] ??= at; else if (left !== (seen[k] ?? 2)) { seen[k] = left; gone[`${k} -1`] = at; watch[`${k} -1`] = () => null; } }
  }
  return gone;
}
const slow = item("Lab Slow", { ends: { duration: { until: "rounds", rounds: 2 } } });
const leftOf = (a, e) => () => (a.effects.has(e.id) ? Number(e.getFlag(F, "remaining") ?? 2) : null), leftReg = r => () => (K.scene.regions.has(r.id) ? Number(r.getFlag(F, "remaining")) : null);
const cb = (c, a) => c.combatants.contents.find(x => x.actor === a);

console.log("--- 1. a squad of three on Initiative 12: the first one gives an Effect and places a Zone, 2 rounds each");
{
  const squad = [1, 2, 3].map(() => K.actor("Goblin Sneak")), hero = K.actor("Durgan (level 1)");
  const c = inOrder(await fight([...squad, hero]));
  squad.forEach((a, i) => { cb(c, a).initiative = 12; cb(c, a).name = `Goblin ${i + 1}`; }); cb(c, hero).initiative = 8; cb(c, hero).name = "Durgan";
  const e = await put(hero, slow, { origin: squad[0] }), z = area("Lab Zone", squad[0], twoRounds);
  const r = await playUntilGone(c, { effect: leftOf(hero, e), zone: leftReg(z) });
  say("the Effect counts at the end of the slot (its last creature), and ends in round 3", [r["effect -1"], r.effect], ["round 2, after Goblin 3", "round 3, after Goblin 3"]);
  say("the Zone does the same", [r["zone -1"], r.zone], ["round 2, after Goblin 3", "round 3, after Goblin 3"]);
}
console.log("--- 2. the caster swaps Initiative after casting: the slot counts, not the creature");
{
  const orc = K.actor("Orc Warrior"), wolf = K.actor("Wolf"), hero = K.actor("Durgan (level 1)");
  const c = inOrder(await fight([orc, wolf, hero]));
  cb(c, orc).initiative = 12; cb(c, wolf).initiative = 8; cb(c, hero).initiative = 4;
  const e = await put(hero, slow, { origin: orc }), z = area("Lab Zone", orc, twoRounds);
  await next(c); await next(c); await next(c);   // round 1 is over
  cb(c, orc).initiative = 8; cb(c, wolf).initiative = 12;   // round 2, before anyone acts: the orc and the wolf trade places
  const r = await playUntilGone(c, { effect: leftOf(hero, e), zone: leftReg(z) });
  say("the Effect ends at the end of Initiative 12, now the wolf's", [r["effect -1"], r.effect], ["round 2, after Wolf", "round 3, after Wolf"]);
  say("the Zone does the same", [r["zone -1"], r.zone], ["round 2, after Wolf", "round 3, after Wolf"]);
}
console.log("--- 3. as before: placed out of turn, and until the end of its origin's turn (EoT)");
{
  const orc = K.actor("Orc Warrior"), wolf = K.actor("Wolf"), hero = K.actor("Durgan (level 1)");
  const c = inOrder(await fight([orc, wolf, hero]));
  cb(c, orc).initiative = 12; cb(c, wolf).initiative = 12; cb(c, hero).initiative = 4;
  await next(c); await next(c);   // Durgan's turn: the orc reacts
  const react = area("Lab Reaction Zone", orc, { type: "rounds", rounds: 1, expire: "" }), e = await put(hero, item("Lab Slow 1", { ends: { duration: { until: "rounds", rounds: 1 } } }), { origin: orc });
  const eot = area("Lab EoT Zone", orc, { type: "rounds", rounds: null, expire: "eot" });
  const r = await playUntilGone(c, { effect: () => (hero.effects.has(e.id) ? 2 : null), zone: () => (K.scene.regions.has(react.id) ? 2 : null), eot: () => (K.scene.regions.has(eot.id) ? 2 : null) });
  say("1 round, given as a Reaction in Durgan's slot: at the end of his next turn", [r.effect, r.zone], ["round 2, after Durgan (level 1)", "round 2, after Durgan (level 1)"]);
  say("EoT: at the end of its origin's own turn, not of the wolf's on the same Initiative", r.eot, "round 2, after Orc Warrior");
}
done();
