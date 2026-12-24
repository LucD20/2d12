// The Ruler's side of the checks: one case in the referee's format (book/ruler/check/referee.py), answered by the exact core.
import { dice, mean } from "./dist.mjs";
import { rollOdds, saveOdds } from "./roll.mjs";
import { hit } from "./hit.mjs";
import { breakFree, drop, linger } from "./drop.mjs";
import { bestTurn, turnOf } from "./turn.mjs";

const oddsOf = c => (c.kind === "save" ? saveOdds(c) : rollOdds(c));
const pmf = d => Object.fromEntries([...d].filter(([, p]) => p >= 1e-15).sort((a, b) => a[0] - b[0]));

export function answer(c) {
  if (c.kind === "odds" || c.kind === "save") { const { t1, t2, t3, crit } = oddsOf(c); return { t1, t2, t3, crit }; }
  if (c.kind === "dice") { const d = dice(c.expr); return { mean: mean(d), pmf: pmf(d) }; }
  if (c.kind === "hit") {
    const r = hit({ odds: oddsOf(c.roll), tiers: c.tiers, target: c.target });
    const byTier = Object.fromEntries(Object.entries(r.byTier).map(([k, v]) => [k, { raw: v.raw, mean: v.mean }]));
    return { raw: r.raw, mean: r.mean, pZero: r.pZero, ticks: r.ticks, byTier, pmf: pmf(r.dist) };
  }
  if (c.kind === "turn") { const r = turnOf(c); return r.legal ? { legal: 1, mean: r.mean, parts: r.parts } : { legal: 0, why: r.why }; }
  if (c.kind === "best") return { mean: bestTurn(c)?.mean ?? 0 };
  if (c.kind === "drop") return drop(c);
  if (c.kind === "linger") { const { damage, tries } = linger(c); return { damage, tries }; }
  if (c.kind === "free") return breakFree(c);
  throw new Error(`no such case: ${c.kind}`);
}
