// How long something lasts, exact: Strikes and turns to drop a creature, a Lingering under a way of shaking it off, tries to Break Free.
import { atWillRepeat } from "../../../foundry/twod12/module/roundrules.mjs";
import { add, dice, mean, point } from "./dist.mjs";
import { hit } from "./hit.mjs";
import { rollOdds, saveOdds } from "./roll.mjs";

const oddsOf = c => (c.kind === "save" ? saveOdds(c) : rollOdds(c));
/**
 * The same turn again and again until the creature is Down. turn: [{ roll, tiers }] in order (a repeat's Doomed is written in its roll).
 * health, or ticks for a Minion. Returns { hits, turns, by: [the chance it is Down by the end of turn 1 to 6] }.
 */
export function drop({ health = 0, ticks = 0, turn, target = {} }) {
  const full = ticks || health; if (!(full > 0) || !turn.length) throw new Error("it needs Health or ticks, and a turn that rolls");
  const blows = turn.map(r => { const h = hit({ odds: oddsOf(r.roll), tiers: r.tiers, target }); return ticks ? new Map(h.ticks.map((p, n) => [n, p])) : h.dist; });
  if (blows.every(b => (b.get(0) ?? 0) > 1 - 1e-12)) throw new Error("these Strikes never drop it");
  let left = point(full), alive = 1, hits = 0, turns = 0; const by = [];
  while (alive > 1e-13 || by.length < 6) {
    turns += alive;
    for (const b of blows) {
      hits += alive;
      left = new Map([...add(left, b, -1)].filter(([x]) => x > 0));
      alive = [...left.values()].reduce((n, p) => n + p, 0);
    }
    if (by.length < 6) by.push(1 - alive);
  }
  return { hits, turns, by };
}

/** The chance each try in one turn ends it (Tiers of a Save or a roll with the At-will repeat's Banes): [{ t1, t2, t3 }]. */
const triesOf = (mod, dc, n) => Array.from({ length: n }, (_, i) => rollOdds({ mod, dc, banes: atWillRepeat(i, false).banes }));
/**
 * A Lingering on a creature that acts `turns` more times and uses Shake Off up to `tries` times in each: { damage, tries, used }.
 * used: the chance of exactly 0, 1, 2... tries in a turn that starts with it, for what the AP cost.
 */
export function linger({ dice: expr, save, dc = 13, turns, tries }) {
  const x = dice(expr), whole = mean(x), half = mean(new Map([...x].reduce((m, [v, p]) => m.set(Math.ceil(v / 2), (m.get(Math.ceil(v / 2)) ?? 0) + p), new Map())));
  const used = Array(tries + 1).fill(0); let still = 1, now = 0;
  triesOf(save, dc, tries).forEach((o, i) => { used[i + 1] += still * (o.t2 + o.t3); now += still * o.t2 * half; still *= o.t1; });
  used[tries] += still;
  const kept = still, perTurn = now + kept * whole, spent = used.reduce((n, p, i) => n + p * i, 0);
  let damage = 0, all = 0, p = 1, reached = 0;
  for (let t = 0; t < turns; t++) { damage += p * perTurn; all += p * spent; reached += p; p *= kept; }
  return { damage, tries: all, used, turns: reached };
}
/** Break Free until free or out of AP: { free: [on the 1st try, the 2nd...], never }. */
export function breakFree({ mod, dc = 13, ap }) {
  let still = 1; const free = triesOf(mod, dc, ap).map(o => { const p = still * (o.t2 + o.t3); still *= o.t1; return p; });
  return { free, never: still };
}
