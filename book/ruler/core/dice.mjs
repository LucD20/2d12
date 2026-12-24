// Deterministic 2d12 dice, exploding-die EV, and Tier-weighted damage math.
// Imports directly from Foundry's pure calc.mjs and roundrules.mjs so odds never drift.

import * as CALC from "../../../foundry/twod12/module/calc.mjs";
import * as RR from "../../../foundry/twod12/module/roundrules.mjs";
import { saveOdds } from "../exact/roll.mjs";

export const { tierProbs, critProb, netStep } = CALC;
export const { escalationDie, withEscalationDie, atWillRepeat, explodingDie } = RR;

/**
 * Closed-form expected value of a single die dN or exploding dN!
 * Under 2d12's explodingDie rule (`t += sides - 1` on max face N, then roll again):
 *   E[dN]  = (N + 1) / 2
 *   E[dN!] = (N + 2) / 2   (adds exactly +0.5 damage per exploding die)
 *   Expected explosions per die = 1 / (N - 1)
 */
export function dieStats(sides, exploding = false) {
  const n = Math.max(1, Math.trunc(Number(sides) || 0));
  const base = (n + 1) / 2;
  if (!exploding || n <= 1) {
    return { sides: n, exploding: false, mean: base, base, explosionBonus: 0, expectedExplosions: 0 };
  }
  const mean = (n + 2) / 2;
  return {
    sides: n,
    exploding: true,
    mean,
    base,
    explosionBonus: mean - base,
    expectedExplosions: 1 / (n - 1)
  };
}

/**
 * Evaluate a 2d12 damage formula string (e.g. "2 + 1d10!", "1d8! + 1dE", "3 + 2d6", "[W] + 1d6!")
 * into exact expected damage, base (non-exploding) damage, explosion bonus, and expected explosions.
 */
export function formulaStats(expr, { esc = 1, weaponDie = "", weaponTier = null, mod = 0, step = 0 } = {}) {
  let s = String(expr ?? "").trim();
  if (!s) return { total: 0, base: 0, explosionBonus: 0, explosionShare: 0, expectedExplosions: 0, diceCount: 0 };

  // N[W] is N times the weapon's damage on that Tier and N[D] N times that Tier's die (Chapter 15, Weapon Damage).
  // weaponTier: { w: "6 + 1d4!", d: "1d4!" } from core/weapons.mjs; weaponDie: a bare die used for both (a rough stand-in).
  const W = weaponTier ? String(weaponTier.w || "0") : weaponDie;
  const Dd = weaponTier ? String(weaponTier.d || "0") : weaponDie;
  const times = (n, v) => Array.from({ length: Math.max(1, Number(n) || 1) }, () => v).join(" + ");
  if (W) s = s.replace(/(\d*)\s*\[W\]/gi, (m, n) => times(n, W));
  if (Dd) s = s.replace(/(\d*)\s*\[D\]/gi, (m, n) => times(n, Dd));
  s = withEscalationDie(s, esc);
  s = s.replace(/\[Mod\]|\b(Arms|Power|Signature|Mod|PMod|WMod)\b/gi, String(Number(mod) || 0));

  // Normalize unicode minus and strip damage type / pool labels (e.g. "V", "R", "Fi", "Sl", "[V]", "(Bl)")
  s = s.replace(/\u2212/g, "-").replace(/\[[^\]]+\]/g, "").replace(/\([^)]*\)/g, "");

  let total = 0;
  let base = 0;
  let explosionBonus = 0;
  let expectedExplosions = 0;
  let diceCount = 0;

  const tokenRe = /([+-]?)\s*(?:(\d*)d(\d+)(!?)|(\d+(?:\.\d+)?))/gi;
  for (const m of s.matchAll(tokenRe)) {
    const sign = m[1] === "-" ? -1 : 1;
    if (m[3]) {
      const count = m[2] ? Number(m[2]) : 1;
      const sides = Number(m[3]);
      const ex = m[4] === "!";
      const ds = dieStats(sides, ex);
      const stepDelta = Number(step) || 0;
      const effMean = Math.max(0, ds.mean + stepDelta);
      const effBase = Math.max(0, ds.base + stepDelta);
      total += sign * count * effMean;
      base += sign * count * effBase;
      explosionBonus += sign * count * ds.explosionBonus;
      expectedExplosions += count * ds.expectedExplosions;
      diceCount += count;
    } else if (m[5]) {
      const flat = Number(m[5]);
      total += sign * flat;
      base += sign * flat;
    }
  }

  const safeTotal = Math.max(0, total);
  return {
    total: safeTotal,
    base: Math.max(0, base),
    explosionBonus: Math.max(0, explosionBonus),
    explosionShare: safeTotal > 0 ? Math.max(0, explosionBonus) / safeTotal : 0,
    expectedExplosions,
    diceCount
  };
}

/**
 * Exact 2d12 roll Tier probabilities + Critical share for a given Modifier vs. Defense/DC.
 * Returns { p1, p2, p3, pCrit, pNonCritT3, probs }.
 */
export function rollOdds({ mod = 2, dc = 13, boons = 0, banes = 0, state = "" } = {}) {
  const probs = tierProbs(mod, dc, boons, banes, state);
  const p1 = probs[0] ?? 0;
  const p2 = probs[1] ?? 0;
  const p3 = probs[2] ?? 0;
  const pCrit = critProb(mod, dc, boons, banes, state);
  return {
    p1,
    p2,
    p3,
    pCrit,
    pNonCritT3: Math.max(0, p3 - pCrit),
    probs
  };
}

/**
 * Compute Tier-weighted expected damage (and explosion contribution) for an Action/Spell Version.
 * tiers: { t1: string|number, t2: string|number, t3: string|number, crit?: string|number }
 * A Critical is the Tier 3 result plus the Action's Critical row, if it has one (Chapter 1, Critical); with no row it is a Tier 3.
 * opts.weapon: a weapon from core/weapons.mjs, so [W] and [D] take that weapon's value on each Tier.
 */
export function expectedVersionDamage(tiers, opts = {}) {
  const { mod = 2, dc = 13, boons = 0, banes = 0, state = "", save = false, targets = 1, weapon = null, ...fOpts } = opts;
  const wt = idx => (weapon ? { w: weapon.tiers[idx] ?? "0", d: weapon.dice[idx] ?? "" } : null);
  const evalTier = (v, idx) => (typeof v === "number"
    ? { total: v, base: v, explosionBonus: 0, explosionShare: 0, expectedExplosions: 0, diceCount: 0 }
    : formulaStats(v, { mod, weaponTier: wt(idx), ...fOpts }));

  const d1 = evalTier(tiers?.t1 ?? "", 0);
  const d2 = evalTier(tiers?.t2 ?? "", 1);
  const d3 = evalTier(tiers?.t3 ?? "", 2);
  const row = tiers?.crit !== undefined && tiers.crit !== "" ? evalTier(tiers.crit, 2) : null;
  const dCrit = row
    ? {
      total: d3.total + row.total,
      base: d3.base + row.base,
      explosionBonus: d3.explosionBonus + row.explosionBonus,
      expectedExplosions: d3.expectedExplosions + row.expectedExplosions
    }
    : d3;

  // A Save Action (Chapter 1): the target rolls, and its Tier 1, the worst for it, is the card's Tier 1 line (fixed 2026-12-24: it was turned over).
  let p1, p2, p3, pCrit, pNonCritT3;
  if (save) {
    const o = saveOdds({ mod, save: opts.targetSaveMod ?? 2, own: { boons, banes, favored: state === "favored", doomed: state === "doomed" } });
    ({ t1: p1, t2: p2, t3: p3 } = o);
    pCrit = 0;
    pNonCritT3 = p3;
  } else {
    const o = rollOdds({ mod, dc, boons, banes, state });
    ({ p1, p2, p3, pCrit, pNonCritT3 } = o);
  }

  const perTargetTotal = p1 * d1.total + p2 * d2.total + pNonCritT3 * d3.total + pCrit * dCrit.total;
  const perTargetBase = p1 * d1.base + p2 * d2.base + pNonCritT3 * d3.base + pCrit * dCrit.base;
  const perTargetExBonus = p1 * d1.explosionBonus + p2 * d2.explosionBonus + pNonCritT3 * d3.explosionBonus + pCrit * dCrit.explosionBonus;
  const perTargetExCount = p1 * d1.expectedExplosions + p2 * d2.expectedExplosions + p3 * d3.expectedExplosions;

  const mult = Math.max(1, Number(targets) || 1);
  return {
    odds: { p1, p2, p3, pCrit },
    tiers: { t1: d1.total, t2: d2.total, t3: d3.total, crit: dCrit.total },
    perTarget: perTargetTotal,
    total: perTargetTotal * mult,
    base: perTargetBase * mult,
    explosionBonus: perTargetExBonus * mult,
    explosionShare: perTargetTotal > 0 ? perTargetExBonus / perTargetTotal : 0,
    expectedExplosions: perTargetExCount * mult
  };
}

/** Convenience: compare 1st At-will [Strike] (Normal) vs. 2nd/3rd repeat (Doomed). */
export function strikeRepeatComparison(tiers, opts = {}) {
  const first = expectedVersionDamage(tiers, { ...opts, state: "" });
  const repeat = expectedVersionDamage(tiers, { ...opts, state: "doomed" });
  return {
    first,
    repeat,
    dropRatio: first.total > 0 ? repeat.total / first.total : 0
  };
}
