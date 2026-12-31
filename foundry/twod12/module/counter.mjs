// v0.1.37: Counter (book, Chapter 10): a comparison of two Circles. A Reaction's trigger asks it with one term, whatever the card:
// { atMost: ["action:circle", "@circle"] }: the Circle of the spell being cast, against the highest this Reaction can Counter. Its other half, the DC of
// the Action it answers (vs "action": "Power vs. Action DC"), is counted by who uses that Action (actions.mjs) and carried here with its Circle.
// v0.1.39: the Heighten it needs is chosen in the roll window as it opens (counterPicks); the caster's own is already in the Circle held.
import { circleOf, parseSpellRanksFull, actorMagicRanks, heightenIds, heightenedTo } from "./magic.mjs";
import { effectiveSurge } from "./hooks.mjs";
import { stretchCap } from "./roundrules.mjs";
import { inEncounter, escalationOf, hasSurge } from "./escalation.mjs";
import { overcastRanks } from "./rulequery.mjs";

/**
 * Pure: how high this spell's Circle can go for a caster. Heighten: 1 Surge raises one Path's or School's number by up to 2, never above their Affinity in
 * it, and each one bought needs 1 Affinity more above what the spell writes. ranks: the spell's; have: the caster's { paths, schools }; surge: the
 * most Heightens they can buy now. Returns { own (its Circle as written), top, need(circle): how many Heightens reach that Circle (Infinity: none does),
 * picks(circle): those Heightens, as the roll window keeps them (magic.mjs) }.
 */
export function circleReach(ranks, have = {}, surge = 0) {
  const r = parseSpellRanksFull(ranks), own = Math.max(1, circleOf(ranks)), n = Math.max(0, Math.trunc(Number(surge)) || 0);
  const lines = [...r.paths.map(x => [x.rank, Number(have.paths?.[x.key]) || 0, x.key]), ...r.schools.map(x => [x.rank, Number(have.schools?.[x.key]) || 0, x.key])];
  const at = (k, [rank, aff]) => (aff >= rank + k ? heightenedTo(rank, aff, k) : 0);   // k Heightens on this number
  const reach = k => Math.max(own, ...(k > 0 ? lines.map(l => at(k, l)) : []));
  let top = own;
  for (let k = 1; k <= n; k++) top = Math.max(top, reach(k));
  const need = c => { for (let k = 0; k <= n; k++) if (reach(k) >= c) return k; return Infinity; };
  return { own, top, need, picks: c => { const k = need(c), l = k > 0 && Number.isFinite(k) ? lines.find(x => at(k, x) >= c) : null; return l ? heightenIds(l[2], k) : []; } };
}
/** The same for a creature's own spell now: their Affinities as they count for Overcast, the Surge left after its cost, and the most a casting can spend. */
export function counterReach(actor, item) {
  const v = item?.system?.versions?.[0] ?? null, left = hasSurge(actor) ? (Number(actor.system?.surge) || 0) - effectiveSurge(actor, item, v).cost : 0;
  const cap = stretchCap({ encounter: inEncounter(actor), npc: actor?.type === "npc", escalation: escalationOf(actor) ?? 0, round: globalThis.game?.combat?.round ?? 0 });
  return circleReach(item?.printedRanks ?? item?.system?.ranks ?? "", overcastRanks(actor, item, actorMagicRanks(actor)), cap === null ? left : Math.min(cap, left));
}
/** Does this trigger compare Circles (its `when` or its `also` reads @circle)? */
export const counters = trigger => JSON.stringify(trigger ?? {}).includes("@circle");
/** The Heighten this Reaction needs to Counter a spell of this Circle, as the roll window's stretches; []: none, or it can't. */
export const counterPicks = (actor, item, circle) => (Number(circle) > 0 ? counterReach(actor, item).picks(Number(circle)) : []);
/** The roll window's warning while this casting's Circle (Heighten included) is below the spell's; "" when it is enough. */
export function counterShort(actor, item, circle) {
  const c = Number(circle) || 0;
  if (c <= Math.max(1, circleOf(item?.system?.ranks ?? ""))) return "";
  const k = counterReach(actor, item).need(c);
  return Number.isFinite(k) ? `The spell is Circle ${c}: Heighten ${item.name} to Counter it` : `The spell is Circle ${c}: ${item.name} can't Counter it now`;
}
