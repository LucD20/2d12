// v0.0.613 (playtest 24, I5; the mockup foundry/mockups/pt24/situational, option A; the book, Chapter 2, "The Start of the Encounter"): an Action
// that marks a creature and can be used at the start of an encounter (Judge's 0 AP use) is no longer a row of the start-of-the-encounter card: its
// creature's answerer is asked in the HUD's Situational tab (the pick bar): its title (the card's link), the tag "Start of the encounter · 0 AP",
// "Which creature?", the enemies as pictures (one it can't mark listed off with the reason: "Too far", "Not seen"), Skip at the right. One click
// places the mark; behind another question it waits as "Next: ...".
// The start of the encounter lasts until the first creature uses an Action or ends its turn, whichever comes first (the book's rule, the lead's
// wording); a question not answered by then goes, and the 0 AP use is lost (the Action then costs its normal AP).
import { esc } from "./util.mjs";
const F = "twod12";
export const START_TAG = "Start of the encounter · 0 AP";
/** v0.0.631 (playtest 25, I3: "Re-judge should also be in the situational tab"): the same question when the creature it marked goes Down (Judge's 0R). */
export const DOWN_TAG = "Mark fell · 0R";

/* ---------------------------------------------------------------- pure */

/** Is the start of the encounter still on? Not after the first creature used an Action (the flag) or ended its turn (a later turn or round). */
export function startOpen(c) {
  if (!c) return false;
  const over = c.flags?.[F]?.startOver ?? c.getFlag?.(F, "startOver");
  return !over && (Number(c.round) || 0) <= 1 && (Number(c.turn) || 0) === 0;
}
/** Does this change of the combat end the start? A turn past the first, a second round, or the flag. (Starting the combat sets round 1, turn 0.) */
export const endsStart = (ch = {}) => Number(ch.turn) > 0 || Number(ch.round) > 1 || !!ch.flags?.[F]?.startOver;

/**
 * The pick's options: the creatures hostile to the user's token (disposition of the other side), each { id, label, token, off, why }: off with its
 * reason when it can't be marked ("Too far" past the Action's Distance, "Not seen"). toks: [{ id, name, disp, dist, seen, token }]; me: { disp };
 * within: the Distance in squares (0: none). Pure.
 */
export function startPickOptions(me, toks, within = 0) {
  const mine = Math.sign(Number(me?.disp) || 0) || 1;
  return (toks ?? []).filter(t => Math.sign(Number(t.disp) || 0) === -mine).map(t => {
    const why = within && Number(t.dist) > within ? "Too far" : t.seen === false ? "Not seen" : "";
    return { id: t.id, label: t.name, token: t.token, off: !!why, why };
  });
}
/** The question's text (its lead the card's link, then the tag, then the sentence). Pure. */
export const startPickText = (link, tag = START_TAG) => `<b>${link}</b> <span class="lb-tag">${tag}</span>: Which creature?`;

/* ---------------------------------------------------------------- Foundry */

const asks = new Map();   // actorUuid -> { close(v) } of the questions open on this client
/** Is this item asked in the tab at the start (an Action that marks a creature)? */
export const askedAtStart = item => item?.type === "action" && !!item.system?.marksTarget;

/** On the answerer's client: the question in the Situational tab, then the Action used free with the creature picked (or Skip: one line).
 *  v0.0.631: when "down", the 0R use when the creature it marked goes Down (a Reaction; not tied to the start of the encounter). */
export async function askMarkAtStart(actor, item, { when = "start" } = {}) {
  const combat = game.combat, down = when === "down";
  if (!actor || !item || (down ? !combat?.started : !startOpen(combat)) || asks.has(actor.uuid)) return false;
  const me = actor.getActiveTokens?.()[0] ?? null;
  const { tokenDistance } = await import("./light.mjs");
  const { canSeeByRules } = await import("./sightgate.mjs");
  const within = Number(item.system?.distance) || 0;
  const toks = (canvas?.tokens?.placeables ?? []).filter(t => t.actor && t.actor !== actor && !t.document?.hidden && !t.actor.system?.atZero && !t.actor.statuses?.has?.("dead")).map(   // v0.0.631: not a creature that is Down (the one that just fell)
    t => ({
    id: t.id, name: t.name, disp: t.document?.disposition ?? 0, token: t,
    dist: me ? tokenDistance(me, t) : 0, seen: me ? (t.visible !== false && canSeeByRules(me, t)) : true }));
  const options = startPickOptions({ disp: me?.document?.disposition ?? (actor.type === "character" ? 1 : -1) }, toks, within);
  if (!options.length) return false;
  const { pickBar } = await import("./pickbar.mjs"), { cardLink } = await import("./sitnames.mjs"), { showMarkNudge, clearMarkNudge } = await import("./mark.mjs");
  if (!down) { try { showMarkNudge(actor.uuid, { title: `${item.name} (0 AP)?`, subtitle: "Start of the encounter" }); } catch (e) { /* no canvas */ } }   // down: mark.mjs drew it
  const ctl = {};
  asks.set(actor.uuid, ctl);
  let id = null;
  try { id = await pickBar({ icon: "fa-crosshairs", text: startPickText(cardLink(item.name, item.uuid), down ? DOWN_TAG : START_TAG), options, cancel: "Skip", ctl, free: true, hold: false }); }   // v0.0.631 (playtest 25, B2): the map stays free (pickbar.mjs o.free)
  finally { asks.delete(actor.uuid); try { clearMarkNudge(actor.uuid); } catch (e) { /* no canvas */ } }
  const { sysLine } = await import("./sysmsg.mjs"), { srcLink, useAction } = await import("./actions.mjs");
  const link = srcLink(item.name, item.uuid);
  const speaker = ChatMessage.getSpeaker({ actor });
  if (id === "__over" && down) return false;   // answered elsewhere (the chat card's button)
  if (id === "__over") { await ChatMessage.create({ speaker, content: sysLine("fa-hourglass-end", `<b>${esc(actor.name)}</b>'s ${link} at the start of the encounter is lost: the first creature acted.`, "fxm") }); return false; }
  const opt = id && id !== "done" ? options.find(o => o.id === id && !o.off) : null;
  if (!opt) { await ChatMessage.create({ speaker, content: sysLine("fa-forward", `<b>${esc(actor.name)}</b> skips ${link}.`, "fxm") }); return false; }
  if (down) return !!(await useAction(actor, item, { free: true, ap: 0, asReaction: true, label: "Reaction (mark fell)", markToken: opt.token }));
  return !!(await useAction(actor, item, { free: true, ap: 0, label: "Start of the encounter", encStart: true, markToken: opt.token }));
}

/** v0.0.631: closes this client's question for one creature (it marked a creature another way: the chat card's button, the sheet). */
export function closeAsk(actorUuid) { try { asks.get(actorUuid)?.close?.("__over"); } catch (e) { /* gone */ } }
/** Closes this client's open questions (the start is over). */
function closeAll() { for (const c of [...asks.values()]) { try { c.close?.("__over"); } catch (e) { /* gone */ } } }

/** The start is over (a creature used an Action): here at once, and on every client through the combat's flag (the GM writes it). */
export async function endStart(combat = game.combat) {
  if (!combat?.started || !startOpen(combat)) return;
  closeAll();
  if (game.user.isGM) { try { await combat.setFlag(F, "startOver", true); } catch (e) { /* gone */ } return; }
  const gm = game.users?.activeGM ?? game.users?.find?.(u => u.isGM && u.active);
  if (gm) game.socket.emit("system.twod12", { type: "ssOver", userId: gm.id, combatId: combat.id });
}
/** The GM's side of a player's endStart. */
export async function onOver(data) {
  const c = game.combats?.get?.(data.combatId);
  if (c && game.user.isGM && startOpen(c)) { try { await c.setFlag(F, "startOver", true); } catch (e) { /* gone */ } }
}

export function registerEncStart() {
  // every client: a later turn, a second round or the flag closes the questions still open
  Hooks.on("updateCombat", (combat, ch) => { if (asks.size && endsStart(ch)) closeAll(); });   // v0.0.631: a mark-fell question too (its moment passed)
  Hooks.on("deleteCombat", () => closeAll());
}

/** The GM, when the combat starts (startstack.mjs): a new start (a combat started again), then each asked Action's answerer is asked. */
export async function askAtStart(combat, list, { when = "start" } = {}) {
  if (when === "start" && combat?.getFlag?.(F, "startOver")) { try { await combat.unsetFlag(F, "startOver"); } catch (e) { /* gone */ } }
  const { answererFor } = await import("./healwin.mjs");
  for (const { actor, item } of list) {
    const who = answererFor(actor);
    if (!who || who.id === game.user.id) askMarkAtStart(actor, item, { when }).catch(e => console.warn("twod12 | a mark's question", e));
    else game.socket.emit("system.twod12", { type: "ssAsk", userId: who.id, data: { actorUuid: actor.uuid, itemId: item.id, when } });
  }
}
/** The answerer's side of askAtStart. */
export async function onAsk(data) {
  let a = null; try { a = await fromUuid(data.actorUuid); } catch (e) { a = null; }
  const actor = a?.documentName === "Actor" ? a : a?.actor ?? null;
  const item = actor?.items?.get?.(data.itemId);
  if (item) return askMarkAtStart(actor, item, { when: data.when === "down" ? "down" : "start" });
}
