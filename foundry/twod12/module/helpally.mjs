// v0.0.999 (Lucas, 2026-12-25: "add your recommendations"; book, Chapter 6): the Actions that help an ally out of a condition: Break Free on an
// Immobilized ally within Reach, Interact on a Prone one. Which creature is helped, and how its condition ends.
import { squaresBetween } from "./distance.mjs";
import { effectRules } from "./rulequery.mjs";
import { deleteEffects } from "./util.mjs";

/**
 * v0.0.999 (book, Break Free and Interact): the one targeted ally within the user's Reach that the Action helps, or null (then it is the user's own).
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
