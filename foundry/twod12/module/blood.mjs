// v0.0.604 (magic's playtest kit; the book, Sorcerer: Fire Bloodline, a trial): a bloodline's stacks (Fireblood), released by an Action (Stoke).
// v0.0.612 (Sorcerer S31, on the Effects line's rules[] model; docs/EFFECTS-PROTOCOL.md): the stacks are a valued Effect on the creature
// ("Fireblood 2"), given at the start of an encounter (a `moment` rule, "encStart") and raised by a `moment` rule with the trigger "afterAction"
// (its Action filter, its least AP, once a turn, +1, at most 3, not when a release went into the Action: its rule's `when` (rulequery.mjs ruleHolds) and
// grantedValue, automation.mjs applyAfterActionMoments). The Effect's own Ends end them: the encounter, and its origin (the creature itself) going Down.
// This module keeps what the two Action fields do, reading that Effect:
//   system.bloodRelease (Stoke): its use readies the release; the creature's next Action that the stacks' rule answers (its filter) this turn takes
//     1d8! more for each stack (v0.0.613, Sorcerer S22: was 1dE) (to one target: the first) on every Tier that deals damage, and the Effect is gone; unused by the end of the turn,
//     1 stack is lost.
//   a Version's diceRule "heat" (Heartfire): 1d6! for each stack (v0.0.613, S22: was 1d8!) held (not those released into it) on its Tiers 2 and 3.
// v0.0.616 (Lucas, 2026-12-03: "After using Stoke, there is no indication that it is currently active" → "Stoked Effect pill"): the release readied
// is an Effect on the creature, the one the releasing Action's Version gives (Stoke: "Stoked", its `fx.all`; card data, no name in the code); the
// turn it was readied in is the Effect's own appliedRound / appliedTurn. It replaces the actor flag flags.twod12.blood (v0.0.604 to v0.0.615).
import { turnEnder } from "./turnend.mjs";   // v0.0.984: whose turn ended
import { rulesOfType, flagOf, useFacts, ruleHolds } from "./rulequery.mjs";
import { slugLabel, actionSlugOf } from "./facts.mjs";
import { turnAt, turnAtPrior } from "./places.mjs";   // v0.1.21: the turn, whatever its index in the order now
/** v0.0.750: does the stacks' rule answer this Action (the Action terms of its `when`; its AP and release terms are the gain's own)? */
const answers = (actor, sr, item) => ruleHolds({ ...sr.rule, when: (sr.rule.when ?? []).filter(t => typeof t === "string" && t.startsWith("action:")) }, useFacts(actor, new Set(item?.system?.traits ?? []), { basicKey: item?.getFlag?.("twod12", "basic") ?? item?.flags?.twod12?.basic ?? "", name: actionSlugOf(item), ranks: item?.system?.ranks ?? "" }), sr.effect, ["roll"]);
/** v0.0.750: "[Fire, Spell] Action": the paths, schools and traits a rule's `when` names. */
const traitsWords = r => {
  const t = (r?.when ?? []).filter(x => typeof x === "string").flatMap(x =>
    x.startsWith("action:path:") ? [slugLabel("path", x.slice(12))] :
    x.startsWith("action:school:") ? [slugLabel("school", x.slice(14))] :
    x.startsWith("action:trait:") ? [slugLabel("trait", x.slice(13))] : []);
  return t.length ? `[${t.join(", ")}] Action` : "Action";
};

/** The key of a turn ("" outside a combat that has started). */
export const turnKeyOf = (combat, round = combat?.round, turn = turnAt(combat)) => (combat?.started && combat?.id ? `${combat.id}:${round}:${turn ?? 0}` : "");

/* ------------------------------------------------------------------ pure */
/**
 * An Action used: n stacks held, { stoked (the turn's key the release was readied in), turnKey, matches (the stacks' rule answers the Action's traits) }.
 * Returns { release (stacks released into it), heat (stacks held, for the heat dice) }: only a matching Action releases or reads.
 */
export function bloodUse(n, { stoked = "", turnKey = "", matches = false } = {}) {
  const have = Math.max(0, Math.trunc(Number(n)) || 0);
  if (!turnKey || !matches) return { release: 0, heat: 0 };
  return stoked === turnKey && have > 0 ? { release: have, heat: 0 } : { release: 0, heat: have };
}
/** The end of the creature's turn: a release readied this turn and not used loses 1 stack. Returns { lost, left, lapsed (the release was still readied) }. */
export function bloodTurnEnd(n, stoked, turnKey) {
  const have = Math.max(0, Math.trunc(Number(n)) || 0);
  if (!turnKey || stoked !== turnKey) return { lost: 0, left: have, lapsed: false };
  const lost = have > 0 ? 1 : 0;
  return { lost, left: have - lost, lapsed: true };
}
/** The released stacks as a damage instance (1d8! each; v0.0.613, S22), for one target. sub: the subtype of the Tier they are added to. */
export const releaseDice = (n, escalation, sub = "", source = "") => (n > 0 ? [{ pool: "B", useW: false, wCount: 1, useD: false, dCount: 1, dice: `${n}d8!`, useAt: false, subtype: sub, source: source || `${n}d8!` }] : []);
/** The heat dice (1d6! a stack held; v0.0.613, S22) on a Tier 2 or 3 of a "heat" Version. */
export const heatDice = (n, tier, sub = "", source = "Heat dice") => (n > 0 && tier >= 2 ? [{ pool: "B", useW: false, wCount: 1, useD: false, dCount: 1, dice: `${n}d6!`, useAt: false, subtype: sub, source }] : []);
/** The subtype the stacks' dice take: the first one the Tier's own damage has ("" when it has none). */
export const tierSubtype = insts => (insts ?? []).find(i => i?.subtype)?.subtype ?? "";
/** Playtest 24 (heartfire-heat): a "heat" Version's heat dice by Tier ({ 2: [instance], 3: [instance] }), for the Tier lines shown before the damage
 *  is rolled (the roll dialog, the chat card's damage line); the same instances rollDamage adds. Pure. */
export const heatTiers = (n, version) => (version?.diceRule === "heat" ? Object.fromEntries([2, 3].map(t => [t, heatDice(n, t, tierSubtype(version[`t${t}`]), "Heat dice")])) : {});
/** v0.0.616 (Lucas, checklist v0.0.615 stoke-release, images 2 to 4: "Stoked still not showing in the roll dialog nor on the chat card before
 *  rolling damage"): the released dice on every Tier that deals damage ({ 1: [instance], ... }), the same instance rollDamage adds. Pure. */
export const releaseTiers = (n, version, name = "") => (n > 0 ? Object.fromEntries([1, 2, 3].filter(t => (version?.[`t${t}`] ?? []).length).map(t => [t, releaseDice(n, 0, tierSubtype(version[`t${t}`]), `${name || "Release"} (${n}d8!)`)])) : {});
/** v0.0.616: what bloodPreview found as the Tiers' extra dice (the heat dice and the release together), for the roll dialog and the card. Pure. */
export function bloodTiers(pv, version) {
  const h = heatTiers(Number(pv?.heat) || 0, version), r = releaseTiers(Number(pv?.release) || 0, version, pv?.name ?? "");
  const out = {};
  for (const t of [1, 2, 3]) { const l = [...(h[t] ?? []), ...(r[t] ?? [])]; if (l.length) out[t] = l; }
  return out;
}

/* ------------------------------------------------------------------ the actor */
/** The creature's stacks rule: its active `moment` rule "after it uses an Action" that raises a valued Effect ({ rule, effect: its source } or null). */
export function stackRule(actor) {
  try { return rulesOfType(actor, "atMoment").find(x => x.rule.moment === "actionUse" && x.rule.does === "givesEffect" && x.rule.effectValue?.how === "raiseBy" && x.rule.effect?.uuid) ?? null; } catch (e) { return null; }
}
/** The Effect on the creature that holds the stacks (null: none). */
export function stackEffect(actor, sr = stackRule(actor)) {
  if (!sr) return null;
  return [...(actor?.effects ?? [])].find(e => !e.disabled && flagOf(e, "effectUuid") === sr.rule.effect.uuid) ?? null;
}
const valueOf = fx => (fx ? Math.max(0, Math.trunc(Number(flagOf(fx, "value"))) || 0) : 0);
/** v0.0.616: the Effects a releasing Action of the creature gives (its Versions' `fx.all`): Map(effect uuid -> the Action's name). */
export function releaseFxOf(actor) {
  const out = new Map();
  for (const it of actor?.itemTypes?.action ?? [...(actor?.items ?? [])].filter(i => i?.type === "action")) {
    if (!it?.system?.bloodRelease) continue;
    for (const v of it.system.versions ?? []) for (const x of v?.fx?.all ?? []) if (x?.uuid) out.set(x.uuid, it.name);
  }
  return out;
}
/** v0.0.616: the release readied: its Effect on the creature ("Stoked"), or null. */
export function stokedEffect(actor, rel = releaseFxOf(actor)) {
  if (!rel.size) return null;
  return [...(actor?.effects ?? [])].find(e => !e.disabled && rel.has(flagOf(e, "effectUuid"))) ?? null;
}
/** v0.0.616: { stoked: the turn's key it was readied in ("" none), name: the releasing Action's, fx: the Effect }. */
export function stokedState(actor, combat = globalThis.game?.combat) {
  const rel = releaseFxOf(actor), fx = stokedEffect(actor, rel);
  if (!fx) return { stoked: "", name: "", fx: null };
  const r = flagOf(fx, "appliedRound"), t = flagOf(fx, "appliedTurn");
  return { stoked: r === null || r === undefined ? "" : turnKeyOf(combat, r, t ?? 0), name: rel.get(flagOf(fx, "effectUuid")) ?? "", fx };
}
/** The stacks a creature has now (0 without the rule or the Effect). */
export const bloodStacks = actor => valueOf(stackEffect(actor));
/**
 * Playtest 24 (heartfire-heat): what bloodOnUse will give this Action, read without changing anything ({ release, heat }), for the roll dialog and
 * the card drawn before the Action is used (bloodOnUse runs after the card is built, and the stack it gains comes after that).
 */
export function bloodPreview(actor, item, combat = globalThis.game?.combat) {
  const sr = stackRule(actor);
  if (!sr || !combat?.started || item?.system?.bloodRelease) return { release: 0, heat: 0 };
  const st = stokedState(actor, combat);
  return { ...bloodUse(valueOf(stackEffect(actor, sr)), { stoked: st.stoked ?? "", turnKey: turnKeyOf(combat), matches: answers(actor, sr, item) }), name: st.name ?? "" };
}
async function line(actor, text) {
  try { const { sysLine } = await import("./sysmsg.mjs"); await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-fire", text, "fxm") }); } catch (e) { console.warn("twod12 | blood line", e); }
}
/**
 * An Action used (actions.mjs useAction, before its card): a releasing Action (Stoke) readies the release; an Action the stacks' rule answers takes
 * the release, or reads the stacks held for its heat dice. The gain is the rule's own (automation.mjs applyAfterActionMoments, called after this
 * with what was released). Returns { release, heat, escalation, name, source } for its damage (rollDamage), or null.
 */
export async function bloodOnUse(actor, item, ap = 0, combat = globalThis.game?.combat) {
  const sr = stackRule(actor);
  if (!sr || !combat?.started) return null;
  const { esc } = await import("./util.mjs");
  const tk = turnKeyOf(combat), fx = stackEffect(actor, sr), n = valueOf(fx), st = stokedState(actor, combat);
  const name = (fx ? flagOf(fx, "baseName") : "") || sr.rule.effect?.name || sr.effect?.name || "Stacks";
  if (item?.system?.bloodRelease) {
    if (!(n > 0)) { ui.notifications?.warn?.(`${actor.name} has no ${name} stack to release.`); return null; }   // its Effect, if given, is taken off (createActiveEffect below)
    const what = traitsWords(sr.rule);
    await line(actor, `<b>${esc(item.name)}</b>: the next ${esc(what)} of <b>${esc(actor.name)}</b> this turn deals <b>${n}d8!</b> more (${n} ${esc(name)} stack${n === 1 ? "" : "s"}). Unused by the end of the turn, 1 stack is lost.`);
    return null;
  }
  const r = bloodUse(n, { stoked: st.stoked ?? "", turnKey: tk, matches: answers(actor, sr, item) });
  if (r.release) {   // the stacks go into this Action: the release is spent now, the stacks once it resolves (v0.0.938: bloodSpend)
    try { const { deleteEffects } = await import("./util.mjs"); await deleteEffects(actor, [st.fx?.id].filter(Boolean)); } catch (e) { console.warn("twod12 | blood release", e); }
  }
  if (!r.release && !r.heat) return null;
  return { release: r.release, heat: r.heat, escalation: Number(actor.system?.escalation) || 1, name, source: r.release ? (st.name || "") : "", ...(r.release ? { spend: fx.id } : {}) };
}
/** v0.0.938 (book, Stoke: "Once that Action resolves, you lose all your stacks"): the stacks released end, when useAction is done with the Action. */
export async function bloodSpend(actor, blood) {
  if (blood?.spend && actor?.effects?.get?.(blood.spend)) { const { deleteEffects } = await import("./util.mjs"); await deleteEffects(actor, [blood.spend]); }
}
export function registerBloodHooks() {
  // v0.0.616: a release readied with no stack to release (Stoke used at 0) gives no Stoked Effect: it is taken off at once
  Hooks.on("createActiveEffect", async (effect, opts, userId) => {
    try {
      const actor = effect?.parent;
      if (userId !== game.user.id || actor?.documentName !== "Actor" || !releaseFxOf(actor).has(flagOf(effect, "effectUuid"))) return;
      if (bloodStacks(actor) > 0) return;
      const { deleteEffects } = await import("./util.mjs"); await deleteEffects(actor, [effect.id]);
    } catch (e) { console.warn("twod12 | release readied", e); }
  });
  // the end of a turn: a release readied and not used loses 1 stack (the owner of the creature, or the GM when none is online)
  Hooks.on("combatTurnChange", async (combat, prior) => {
    try {
      const c = turnEnder(combat, prior), actor = c?.actor;
      const st = actor ? stokedState(actor, combat) : null;
      if (!actor || !st?.fx) return;
      const owner = game.users?.find?.(u => u.active && !u.isGM && actor.testUserPermission?.(u, "OWNER"));
      if (owner ? owner.id !== game.user.id : !game.user.isActiveGM) return;
      const sr = stackRule(actor), fx = stackEffect(actor, sr);
      const r = bloodTurnEnd(valueOf(fx), st.stoked, turnKeyOf(combat, prior.round, turnAtPrior(combat, prior)));
      { const { deleteEffects } = await import("./util.mjs"); await deleteEffects(actor, [st.fx.id]); }   // the Stoked Effect ends (a release readied in an earlier turn too)
      if (!r.lost || !fx) return;
      const name = flagOf(fx, "baseName") || sr?.rule.effect?.name || "Stacks";
      const { bumpValued } = await import("./effects.mjs");
      await bumpValued(fx, -1);
      const { esc } = await import("./util.mjs");
      await line(actor, `<b>${esc(name)}</b>: the release went unused; <b>${esc(actor.name)}</b> loses 1 stack (<b>${r.left}</b> left).`);
    } catch (e) { console.warn("twod12 | blood stacks at the end of the turn", e); }
  });
}
