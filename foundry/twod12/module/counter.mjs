// v0.1.37: Counter (book, Chapter 10): a comparison of two Circles. A Reaction's trigger asks it with one term, whatever the card:
// { atMost: ["action:circle", "@circle"] }: the Circle of the spell being cast, against the highest this Reaction can Counter. Its other half, the DC of
// the Action it answers (vs "action": "Power vs. Action DC"), is counted by who uses that Action (actions.mjs) and carried here with its Circle.
// Heighten isn't in Foundry yet: what a Counter needs of it is said in the roll window, and its Surge is paid by hand; so is the Heighten of the spell cast.
import { circleOf, parseSpellRanksFull, actorMagicRanks } from "./magic.mjs";
import { effectiveSurge } from "./hooks.mjs";
import { stretchCap } from "./roundrules.mjs";
import { inEncounter, escalationOf, hasSurge } from "./escalation.mjs";
import { overcastRanks } from "./rulequery.mjs";

/**
 * Pure: how high this spell's Circle can go for a caster. Heighten: 1 Surge raises one Path's or School's number by up to 2, never above their Affinity in
 * it, and each one bought needs 1 Affinity more above what the spell writes. ranks: the spell's; have: the caster's { paths, schools }; surge: the
 * most Heightens they can buy now. Returns { own (its Circle as written), top, need(circle): how many Heightens reach that Circle (Infinity: none does) }.
 */
export function circleReach(ranks, have = {}, surge = 0) {
  const r = parseSpellRanksFull(ranks), own = Math.max(1, circleOf(ranks)), n = Math.max(0, Math.trunc(Number(surge)) || 0);
  const lines = [...r.paths.map(x => [x.rank, Number(have.paths?.[x.key]) || 0]), ...r.schools.map(x => [x.rank, Number(have.schools?.[x.key]) || 0])];
  const at = (k, [rank, aff]) => (aff >= rank + k ? Math.min(aff, rank + 2 * k) : 0);   // k Heightens on this number
  const reach = k => Math.max(own, ...(k > 0 ? lines.map(l => at(k, l)) : []));
  let top = own;
  for (let k = 1; k <= n; k++) top = Math.max(top, reach(k));
  return { own, top, need: c => { for (let k = 0; k <= n; k++) if (reach(k) >= c) return k; return Infinity; } };
}
/** The same for a creature's own spell now: their Affinities as they count for Overcast, the Surge left after its cost, and the most a casting can spend. */
export function counterReach(actor, item) {
  const v = item?.system?.versions?.[0] ?? null, left = hasSurge(actor) ? (Number(actor.system?.surge) || 0) - effectiveSurge(actor, item, v).cost : 0;
  const cap = stretchCap({ encounter: inEncounter(actor), npc: actor?.type === "npc", escalation: escalationOf(actor) ?? 0, round: globalThis.game?.combat?.round ?? 0 });
  return circleReach(item?.system?.ranks ?? "", overcastRanks(actor, item, actorMagicRanks(actor)), cap === null ? left : Math.min(cap, left));
}
/** Does this trigger compare Circles (its `when` or its `also` reads @circle)? */
export const counters = trigger => JSON.stringify(trigger ?? {}).includes("@circle");
/** What to say in the roll window of a Reaction that Counters a spell of this Circle: the Heighten it needs; "" when it needs none. */
export function heightenWords(actor, item, circle) {
  const c = Number(circle) || 0, r = c > 0 ? counterReach(actor, item) : null, k = r?.need(c) ?? 0;
  return !k ? "" : Number.isFinite(k) ? `The spell is Circle ${c}: Heighten ${item.name} to Counter it (${k} Surge, paid by hand)` : `The spell is Circle ${c}: ${item.name} can't Counter it now`;
}
