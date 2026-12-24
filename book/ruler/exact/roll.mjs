// The exact chance of each Tier. The rules are Foundry's own (calc.mjs): a rule of the roll is never written twice.
import { critProb, saveTurned, tierProbs } from "../../../foundry/twod12/module/calc.mjs";

const num = (v, name) => { const n = Number(v ?? NaN); if (!Number.isInteger(n)) throw new Error(`${name} must be a whole number: ${v}`); return n; };
const stateOf = (favored, doomed) => (favored && doomed ? "" : favored ? "favored" : doomed ? "doomed" : "");

/** A roll: { t1, t2, t3, crit }. mod and dc must be given: a missing number is an error, never a guess. t3 counts the Criticals too. boons and banes: after the limits of their names. */
export function rollOdds({ mod, dc, boons = 0, banes = 0, favored = false, doomed = false }) {
  const a = [num(mod, "mod"), num(dc, "dc"), num(boons, "boons"), num(banes, "banes"), stateOf(favored, doomed)];
  const [t1, t2, t3] = tierProbs(...a);
  return { t1, t2, t3, crit: critProb(...a), save: false };
}

/**
 * A [Save] Action (Chapter 1, Save Actions): the Tiers are the target's result, so its Tier 1 is the card's Tier 1 line, the worst for it.
 * mod: the user's Modifier (DC 11 + mod). save: the target's Attribute.
 * own: what would change the user's own roll (its Boons and Favored only cancel; a Bane left is a Boon on the Save, Doomed makes it Favored).
 * against: effects on rolls against the target, turned around. target: effects on its Saves, as they are.
 */
export function saveOdds({ mod, save, own = {}, against = {}, target = {} }) {
  const t = saveTurned(own.boons ?? 0, own.banes ?? 0, own.favored, own.doomed);
  const o = rollOdds({
    mod: save, dc: 11 + num(mod, "mod"),
    boons: t.boons + (target.boons ?? 0) + (against.banes ?? 0),
    banes: (target.banes ?? 0) + (against.boons ?? 0),
    favored: !!(t.favored || target.favored || against.doomed),
    doomed: !!(target.doomed || against.favored)
  });
  return { ...o, save: true };
}
