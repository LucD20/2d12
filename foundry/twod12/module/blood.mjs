// v0.0.604 (magic's playtest kit; the book, Sorcerer: Fire Bloodline, a trial): a bloodline's stacks (Fireblood), released by an Action (Stoke).
// The Feature carries the rule as a hook (hooks.mjs): { kind: "bloodStacks", name, traits, minAp, start, max, sub }:
//   you start an encounter with `start` stacks; once a turn, when you use an Action with all of `traits` that costs `minAp` AP or more, you gain 1
//   after it resolves (not when a release went into it); at most `max`; they end at the encounter's end and when you go Down.
// The releasing Action has system.bloodRelease (Stoke): its use readies the release; the next Action with the hook's traits this turn takes 1dE more
// for each stack (to one target: the first) on every Tier that deals damage, and the stacks are gone; unused by the end of the turn: 1 stack is lost.
// A Version with diceRule "heat" (Heartfire) adds 1d8! for each stack held (not those released into it) on its Tiers 2 and 3.
// The stacks live on the actor (flags.twod12.blood = { combat, n, gained, stoked, released }), read lazily: another combat's state is the start.
import { activeHooks, hasTraits } from "./hooks.mjs";
import { escalationDie } from "./roundrules.mjs";
const F = "twod12";

/** The key of a turn ("" outside a combat that has started). */
export const turnKeyOf = (combat, round = combat?.round, turn = combat?.turn) => (combat?.started && combat?.id ? `${combat.id}:${round}:${turn ?? 0}` : "");

/* ------------------------------------------------------------------ pure */
/** The state as it is in this combat: another combat's (or none) starts at `start`; outside a combat, 0. */
export function bloodState(flag, combatId, start = 1) {
  if (!combatId) return { combat: "", n: 0, gained: "", stoked: "", released: "" };
  if (!flag || flag.combat !== combatId) return { combat: combatId, n: Math.max(0, Number(start) || 0), gained: "", stoked: "", released: "" };
  return { combat: combatId, n: Math.max(0, Math.trunc(Number(flag.n)) || 0), gained: flag.gained ?? "", stoked: flag.stoked ?? "", released: flag.released ?? "" };
}
/** Stoke: the release readied this turn (needs a stack). Returns the new state, or null when there is nothing to release. */
export function bloodStoke(st, turnKey) {
  if (!turnKey || !(st.n > 0)) return null;
  return { ...st, stoked: turnKey };
}
/**
 * An Action used: { traits, ap }. Returns { state, release (stacks released into it), heat (stacks held for heat dice), gained }.
 * Only an Action with the hook's traits releases, reads or gains; a gain needs `minAp`, once a turn, and none on a release.
 */
export function bloodUse(st, { traits = [], ap = 0, turnKey = "", hook = {} } = {}) {
  const out = { state: st, release: 0, heat: 0, gained: false };
  if (!turnKey || !hasTraits(traits, hook.traits ?? [])) return out;
  let s = { ...st };
  if (s.stoked === turnKey && s.n > 0) { out.release = s.n; s = { ...s, n: 0, stoked: "", released: turnKey }; }
  else out.heat = s.n;
  const max = Math.max(0, Number(hook.max) || 3);
  if (!out.release && Number(ap) >= (Number(hook.minAp) || 0) && s.gained !== turnKey && s.n < max) { s = { ...s, n: s.n + 1, gained: turnKey }; out.gained = true; }
  else if (!out.release && Number(ap) >= (Number(hook.minAp) || 0) && s.gained !== turnKey) s = { ...s, gained: turnKey };   // at the most: the gain is spent all the same
  out.state = s;
  return out;
}
/** The end of the creature's turn: a release readied and not used loses 1 stack. Returns { state, lost }. */
export function bloodTurnEnd(st, turnKey) {
  if (!turnKey || st.stoked !== turnKey) return { state: st, lost: 0 };
  const lost = st.n > 0 ? 1 : 0;
  return { state: { ...st, n: st.n - lost, stoked: "" }, lost };
}
/** The released stacks as a damage instance (1dE each, the hook's subtype), for one target. */
export const releaseDice = (n, escalation, sub = "", source = "") => (n > 0 ? [{ pool: "B", useW: false, wCount: 1, useD: false, dCount: 1, dice: `${n}d${escalationDie(escalation)}`, useAt: false, subtype: sub, source: source || `${n}dE` }] : []);
/** The heat dice (1d8! a stack held) on a Tier 2 or 3 of a "heat" Version. */
export const heatDice = (n, tier, sub = "", source = "Heat dice") => (n > 0 && tier >= 2 ? [{ pool: "B", useW: false, wCount: 1, useD: false, dCount: 1, dice: `${n}d8!`, useAt: false, subtype: sub, source }] : []);
/** Pure: is a creature immune to this damage as its own (Unburnt: an "ownImmune" hook whose traits the source Action has, and the damage is its own)? */
export const ownImmune = (hooks, { self = false, traits = [] } = {}) => !!self && (hooks ?? []).some(h => h?.kind === "ownImmune" && hasTraits(traits, h.traits ?? []));

/* ------------------------------------------------------------------ the actor */
export const bloodHook = actor => activeHooks(actor, "bloodStacks")[0] ?? null;
/** The stacks a creature has now (0 without the hook). */
export function bloodStacks(actor, combat = globalThis.game?.combat) {
  const h = bloodHook(actor);
  if (!h) return 0;
  return bloodState(actor.getFlag?.(F, "blood"), combat?.started ? combat.id : "", h.hook.start ?? 1).n;
}
async function writeState(actor, st) { if (actor?.isOwner) await actor.setFlag(F, "blood", st); }
async function line(actor, text) {
  try { const { sysLine } = await import("./sysmsg.mjs"); await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-fire", text, "fxm") }); } catch (e) { console.warn("twod12 | blood line", e); }
}
/**
 * An Action used (actions.mjs useAction, before its card): Stoke readies the release; an Action with the hook's traits releases, reads the heat and
 * gains. Returns { release, heat, escalation, sub, name } for its damage (rollDamage), or null.
 */
export async function bloodOnUse(actor, item, ap = 0, combat = globalThis.game?.combat) {
  const h = bloodHook(actor);
  if (!h || !combat?.started) return null;
  const { esc } = await import("./util.mjs");
  const tk = turnKeyOf(combat), st = bloodState(actor.getFlag(F, "blood"), combat.id, h.hook.start ?? 1), name = h.hook.name || h.item?.name || "Stacks";
  if (item?.system?.bloodRelease) {
    const s = bloodStoke(st, tk);
    if (!s) { ui.notifications?.warn?.(`${actor.name} has no ${name} stack to release.`); return null; }
    await writeState(actor, s);
    await line(actor, `<b>${esc(item.name)}</b>: the next ${esc((h.hook.traits ?? []).map(t => `[${t[0].toUpperCase()}${t.slice(1)}]`).join(" "))} Action of <b>${esc(actor.name)}</b> this turn deals <b>${s.n}dE</b> more (${s.n} ${esc(name)} stack${s.n === 1 ? "" : "s"}). Unused by the end of the turn, 1 stack is lost.`);
    return null;
  }
  const traits = [...(item?.system?.traits ?? [])];
  const r = bloodUse(st, { traits, ap, turnKey: tk, hook: h.hook });
  if (r.state !== st) await writeState(actor, { ...r.state, combat: combat.id });
  if (r.gained) await line(actor, `<b>${esc(name)}</b>: <b>${esc(actor.name)}</b> has <b>${r.state.n}</b> stack${r.state.n === 1 ? "" : "s"} (after ${esc(item.name)}).`);
  if (!r.release && !r.heat) return null;
  return { release: r.release, heat: r.heat, escalation: Number(actor.system?.escalation) || 1, sub: h.hook.sub ?? "", name };
}
/** The creature goes Down: its stacks end (states.mjs onStateChange). */
export async function bloodDown(actor, combat = globalThis.game?.combat) {
  const h = bloodHook(actor);
  if (!h || !combat?.started) return;
  await writeState(actor, { ...bloodState(actor.getFlag(F, "blood"), combat.id, h.hook.start ?? 1), n: 0, stoked: "" });
}
export function registerBloodHooks() {
  // the end of a turn: a release readied and not used loses 1 stack (the owner of the creature, or the GM when none is online)
  Hooks.on("combatTurnChange", async (combat, prior) => {
    try {
      const c = combat.combatants.get(prior?.combatantId), actor = c?.actor;
      if (!actor || !bloodHook(actor)) return;
      const owner = game.users?.find?.(u => u.active && !u.isGM && actor.testUserPermission?.(u, "OWNER"));
      if (owner ? owner.id !== game.user.id : !game.user.isActiveGM) return;
      const h = bloodHook(actor), st = bloodState(actor.getFlag(F, "blood"), combat.id, h.hook.start ?? 1);
      const r = bloodTurnEnd(st, turnKeyOf(combat, prior.round, prior.turn));
      if (!r.lost && r.state === st) return;
      await writeState(actor, r.state);
      if (r.lost) { const { esc } = await import("./util.mjs"); await line(actor, `<b>${esc(h.hook.name || h.item?.name || "Stacks")}</b>: the release went unused; <b>${esc(actor.name)}</b> loses 1 stack (<b>${r.state.n}</b> left).`); }
    } catch (e) { console.warn("twod12 | blood stacks at the end of the turn", e); }
  });
}
