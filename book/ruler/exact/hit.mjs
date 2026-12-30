// One Action's damage on one creature, exact: from the odds and the card's Tiers to the damage that reaches Health.
import { ticksRemoved } from "../../../foundry/twod12/module/roundrules.mjs";
import { add, chance, dice, mapped, mean, mixed, point } from "./dist.mjs";

/** One subtype's whole amount after Immunity, Resistance, Weakness and halving (Chapter 4, Guard: The order). As Foundry, a Weakness still adds to an amount a Resistance took to 0. */
function afterSubtype(x, sub, { resist = {}, weak = {}, immune = [], half = false }) {
  if (!x || immune.includes(sub)) return 0;
  const y = Math.max(0, x - (resist[sub] ?? 0)) + (weak[sub] ?? 0);
  return half ? Math.ceil(y / 2) : y;
}

/** One Tier's damages [{ pool, sub, dice }] on the target: { raw, dealt } distributions. */
const worked = new Map();   // the same dice on the same target come back many times in a report on every card
function tierDamage(list, target, opts) {
  const key = JSON.stringify([list, target, opts]);
  if (!worked.has(key)) worked.set(key, workOut(list, target, opts));
  return worked.get(key);
}
function workOut(list, target, opts) {
  const bySub = new Map();
  for (const { pool, sub, dice: expr } of list) {
    if (pool !== "V" && pool !== "R") throw new Error(`a damage needs its pool, V or R: ${pool}`);
    bySub.set(sub, add(bySub.get(sub) ?? point(0), dice(expr, opts)));
  }
  let raw = point(0), dealt = point(0);
  for (const [sub, d] of bySub) { raw = add(raw, d); dealt = add(dealt, mapped(d, x => afterSubtype(x, sub, target))); }
  const guard = Math.max(0, (target.guard ?? 0) - (target.ignoreGuard ?? 0));
  return { raw, dealt: mapped(dealt, x => Math.max(0, x - (target.less ?? 0) - guard)) };   // reductions, then Guard
}

/**
 * odds: rollOdds() or saveOdds(). tiers: { t1, t2, t3, crit }: each a list of damages; crit is the Critical row, on top of Tier 3 (none for a Save).
 * target: { guard, ignoreGuard, resist: { Fi: 2 }, weak, immune: ["Co"], half, less }.
 * Returns { raw, mean, pZero, ticks: [p0..p3] (a Minion's), byTier: { t1, t2, t3, crit: { p, raw, mean } }, dist }.
 */
export function hit({ odds, tiers = {}, target = {}, esc = null }) {
  const plan = [["t1", odds.t1, 1, tiers.t1], ["t2", odds.t2, 2, tiers.t2], ["t3", odds.t3 - odds.crit, 3, tiers.t3],
    ["crit", odds.crit, 3, [...(tiers.t3 ?? []), ...(odds.save ? [] : tiers.crit ?? [])]]];
  const byTier = {}, ticks = [0, 0, 0, 0], parts = [];
  let raw = 0;
  for (const [key, p, tier, list] of plan) {
    const d = tierDamage(list ?? [], target, { esc }), hurt = chance(d.dealt, x => x > 0);
    byTier[key] = { p, raw: mean(d.raw), mean: mean(d.dealt) };
    raw += p * byTier[key].raw;
    parts.push([p, d.dealt]);
    ticks[ticksRemoved({ dealt: 1, tier, save: odds.save, cuts: target.half ? ["half"] : [] })] += p * hurt;
    ticks[0] += p * (1 - hurt);
  }
  const dist = mixed(parts);
  return { raw, mean: mean(dist), pZero: chance(dist, x => x === 0), ticks, byTier, dist };
}
