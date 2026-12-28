// v0.0.999 (Lucas, 2026-12-25: "add your recommendations"; book, Chapter 6): the Actions that help an ally out of a condition: Break Free on an
// Immobilized ally within Reach, Stand on a Prone one (v0.1.0; it was Interact), and a roll that eases a condition (Rouse; v0.1.0).
import { TWOD12 } from "./config.mjs";
import { squaresBetween } from "./distance.mjs";
import { setValued } from "./effects.mjs";
import { effectRules, hasCore } from "./rulequery.mjs";
import { deleteEffects } from "./util.mjs";

/** The Basic Actions that help an ally within Reach, by their key: what the ally must have. */
export const HELPS = { breakFree: a => hasCore(a, "forcedMoveLock"), stand: a => hasCore(a, "lowPosture") && !a.statuses?.has?.("unconscious") };

/**
 * v0.0.999 (book, Break Free and Stand): the one targeted ally within the user's Reach that the Action helps, or null (then it is the user's own).
 * needs(actor): what the ally must have (Immobilized, Prone). A targeted enemy, or an ally out of Reach, is never the one helped.
 */
export function helpedAlly(selfToken, targets, needs) {
  const list = [...(targets ?? [])], t = list.length === 1 ? list[0] : null;
  if (!t?.actor || !selfToken?.document || t === selfToken || t.actor === selfToken.actor) return null;
  if (t.document?.disposition !== selfToken.document.disposition || !needs(t.actor)) return null;
  return squaresBetween(selfToken, t) <= Math.max(1, Number(selfToken.actor?.system?.reach) || 1) ? t : null;
}
/** v0.0.999: whether any ally on the map within `actor`'s Reach has what an Action helps with (the sheet and the HUD light Break Free then). */
export function allyToHelp(actor, needs) {
  const me = actor?.token?.object ?? actor?.getActiveTokens?.()[0] ?? null;
  return !!me && (globalThis.canvas?.tokens?.placeables ?? []).some(t => helpedAlly(me, [t], needs));
}
/** v0.0.999: ends every condition of `actor` with this core behavior (its Immobilized, its Prone); one its user doesn't own goes through the GM. */
export async function endCore(actor, behavior) {
  const ids = [...(actor?.effects ?? [])].filter(e => effectRules(e).some(r => r.ruleType === "coreBehavior" && r.behavior === behavior)).map(e => e.id);
  if (!ids.length) return;
  if (actor.isOwner) await deleteEffects(actor, ids);
  else for (const effectId of ids) game.socket?.emit("system.twod12", { type: "deleteEffect", actorUuid: actor.uuid, effectId });
}

/* ---- v0.1.0: @Check[appeal|roll:action|eases:vulnerable] (Rouse; Lucas: "Automate Rouse's roll against daunted and vulnerable") ---- */
const F = "twod12", flag = (e, k) => e.getFlag?.(F, k) ?? e.flags?.[F]?.[k];
/** The Effects of `actor` that are this condition and stand on their own: one that another brings (a Grabbed's Vulnerable: linkedTo) can't be eased. */
export const easable = (actor, cond) => [...(actor?.effects ?? [])].filter(e => !e.disabled && flag(e, "slug") === cond && !flag(e, "linkedTo"));
/** The DC to ease them: the highest Action DC of what gave them, 13 with none (book, Chapter 1, Action DC). Pure. */
export const easeDc = list => { const dcs = list.map(e => Number(flag(e, "actionDc"))).filter(n => Number.isFinite(n) && n > 0); return dcs.length ? Math.max(...dcs) : TWOD12.baseDC; };
/** What a Tier leaves of one: null unchanged, 0 ended, else its new value. One with a value: Tier 2, 1 lower; Tier 3, ended. One without: ended at Tier 2 or 3. Pure. */
export const easedTo = (value, tier) => (tier < 2 ? null : tier >= 3 || !(Number(value) > 0) ? 0 : Number(value) - 1);
/** Writes it on every one, here (by who owns the creature) or through the GM. */
export async function easeAll(actor, cond, tier) {
  if (!actor.isOwner) { game.socket?.emit("system.twod12", { type: "easeCondition", actorUuid: actor.uuid, cond, tier }); return; }
  const ended = [];
  for (const e of easable(actor, cond)) { const v = easedTo(flag(e, "value"), tier); if (v === 0) ended.push(e.id); else if (v) await setValued(e, v); }
  if (ended.length) await deleteEffects(actor, ended);
}
const actorsOf = async list => { const out = []; for (const t of list ?? []) { const d = t?.actor ?? (await fromUuid(t?.uuid ?? "").catch(() => null)), a = d?.documentName === "Actor" ? d : d?.actor; if (a && !out.includes(a)) out.push(a); } return out; };
/** The chip: the card's target (else the one targeted now) that has the condition; the roll window with its Action DC; then its Tier. */
export async function handleEase(cfg, ctx = {}) {
  const { doCheck, originActor } = await import("./inline.mjs"), word = cfg.eases.charAt(0).toUpperCase() + cfg.eases.slice(1), user = originActor(ctx);
  const all = [...await actorsOf(ctx.targets ?? ctx.message?.getFlag?.(F, "action")?.targets), ...await actorsOf([...(game.user?.targets ?? [])])], who = all.find(a => easable(a, cfg.eases).length);
  if (!user) return ui.notifications.warn("Select the creature that makes this roll first.");
  if (!who) return ui.notifications.warn(all.length ? `${all[0].name} has no ${word} this can change.` : `Target the ${word} ally first.`);
  const tier = await doCheck("Check", { ...cfg, eases: "", dc: easeDc(easable(who, cfg.eases)) }, { ...ctx, roller: user, against: who === user ? null : who, about: `${who.name}: ${word} ${easable(who, cfg.eases).reduce((n, e) => Math.max(n, Number(flag(e, "value")) || 0), 0) || ""}`.trim() });
  if (tier >= 2) await easeAll(who, cfg.eases, tier);
  return tier;
}
/** After an Action with such chips: for each condition its target has, the roll, with the user's higher of the Attributes the card offers. */
export async function easeAfterUse(actor, text, targets, { message = null, item = null } = {}) {
  const found = [...String(text ?? "").matchAll(/@Check\[([^\]]*\|eases:[^\]]*)\]/g)].map(m => m[1]);
  if (!found.length) return;
  const { parseInline, stampChip } = await import("./inline.mjs"), chips = found.map(c => stampChip("Check", parseInline("Check", c), item)), list = await actorsOf(targets), at = c => Number(actor.system?.attributes?.[c.attr]) || 0;
  for (const cond of new Set(chips.map(c => c.eases))) {
    if (!list.some(a => easable(a, cond).length)) continue;
    const best = chips.filter(c => c.eases === cond).reduce((x, c) => (at(c) > at(x) ? c : x));
    await handleEase(best, { actor, targets: list.map(a => ({ uuid: a.uuid, name: a.name })), message });
  }
}
