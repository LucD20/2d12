// v0.0.613 (playtest 24, I5; the mockup foundry/mockups/pt24/situational, option A; the book, Chapter 2, "The Start of the Encounter"): an Action
// that marks a creature and can be used at the start of an encounter (Judge's 0 AP use) is no longer a row of the start-of-the-encounter card: its
// creature's answerer is asked in the HUD's Situational tab (the pick bar): its title (the card's link), the tag "Start of the encounter · 0 AP",
// "Which creature?", the enemies as pictures (one it can't mark listed off with the reason: "Too far", "Not seen"), Skip at the right. One click
// places the mark; behind another question it waits as "Next: ...".
// The start of the encounter lasts until the first creature uses an Action or ends its turn, whichever comes first (the book's rule, the lead's
// wording); a question not answered by then goes, and the 0 AP use is lost (the Action then costs its normal AP).
import { esc } from "./util.mjs";
import { placeOf, homeOf } from "./places.mjs";
const F = "twod12";
export const START_TAG = "Start of the encounter · 0 AP";
/** v0.0.631 (playtest 25, I3: "Re-judge should also be in the situational tab"): the same question when the creature it marked goes Down (Judge's 0R). */
export const DOWN_TAG = "Mark fell · 0R";

/* ---------------------------------------------------------------- pure */

/** One that fell in the first turn waits before it (places.mjs): it had no turn. */
const waits = x => homeOf(x) !== null && homeOf(x) !== placeOf(x);
/** Is the start of the encounter still on? Not after the first creature used an Action (the flag) or ended its turn (a later turn or round). */
export function startOpen(c) {
  if (!c) return false;
  const over = c.flags?.[F]?.startOver ?? c.getFlag?.(F, "startOver");
  return !over && (Number(c.round) || 0) <= 1 && [...(c.turns ?? [])].slice(0, Number(c.turn) || 0).every(waits) && (!!c.turns || !(Number(c.turn) > 0));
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
    const why = within && Number(t.dist) > within ? "Too far" : t.loe === false ? "No Line of Effect" : t.seen === false ? "Not seen" : "";
    return { id: t.id, label: t.name, token: t.token, off: !!why, why };
  });
}
/** The question's text (its lead the card's link, then the tag, then the sentence). Pure. */
export const startPickText = (link, tag = START_TAG) => `<b>${link}</b> <span class="lb-tag">${tag}</span>: Which creature?`;

/* ---------------------------------------------------------------- Foundry */

const asks = new Map();   // actorUuid -> { close(v) } of the questions open on this client
/** Is this item asked in the tab at the start (an Action that marks a creature)? */
export const askedAtStart = item => item?.type === "action" && !!item.system?.marksTarget;

/** v0.0.633 (I4 slice 2, Lucas's steps 5 and 6): the tag of a question at a moment: "<moment> · <cost>". Pure. */
export function askTag(when, ap = 0, asR = false, why = "") {   // why (v0.1.8): what happened ("Orc Warrior is Bloodied")
  const cost = `${Number(ap) || 0}${asR ? "R" : " AP"}`;
  if (when === "down") return `Mark fell · ${cost}`;
  if (when === "state") return `${why} · ${cost}`;
  if (when === "turn") return `Start of your turn · ${cost}`;
  return `Start of the encounter · ${cost}`;
}
/** v0.0.633: the question's text when the Action marks no creature: "Use it?". Pure. */
export const usePickText = (link, tag) => `<b>${link}</b> <span class="lb-tag">${tag}</span>: Use it?`;

const queue = new Map();   // actorUuid -> the promise of its last question (v0.0.633: one question at a time per creature, the next waits)
/** On the answerer's client: the question in the Situational tab, then the Action used with the creature picked (or Skip: one line). An Action
 *  that marks a creature asks "Which creature?" (the enemies as pictures); any other asks "Use it?". when: "start" (the start of the encounter),
 *  "turn" (the start of its turn), "down" (the creature it marked went Down: a Reaction). ap / asR: the use's cost (the grant's Uses fields).
 *  v0.0.633: a creature's questions wait in a queue: one at a time, each opened when the one before it closes. */
export function askMarkAtStart(actor, item, o = {}) {
  if (!actor || !item) return Promise.resolve(false);
  const prev = queue.get(actor.uuid) ?? Promise.resolve();
  const next = prev.catch(() => {}).then(() => askOne(actor, item, o));
  queue.set(actor.uuid, next);
  next.finally(() => { if (queue.get(actor.uuid) === next) queue.delete(actor.uuid); }).catch(() => {});
  return next;
}
async function askOne(actor, item, { when = "start", ap = 0, asR = null, why = "" } = {}) {
  const combat = game.combat, down = when === "down", start = when === "start";
  const R = asR ?? down;
  if (!combat?.started || (start && !startOpen(combat))) return false;
  const marks = askedAtStart(item);
  let options = [];
  if (marks) {
    const me = actor.getActiveTokens?.()[0] ?? null;
    const { tokenDistance } = await import("./light.mjs");
    const { canSeeByRules } = await import("./sightgate.mjs");
    const { coverBetween } = await import("./cover.mjs");
    const within = Number(item.system?.distance) || 0;
    const noLoENeeded = /\(no Line of Effect needed\)/i.test(String(item.system?.targets ?? ""));
    const toks = (canvas?.tokens?.placeables ?? []).filter(t => t.actor && t.actor !== actor && !t.document?.hidden && !t.actor.system?.atZero && !t.actor.statuses?.has?.("dead")).map(   // v0.0.631: not a creature that is Down (the one that just fell)
      t => ({
      id: t.id, name: t.name, disp: t.document?.disposition ?? 0, token: t,
      dist: me ? tokenDistance(me, t) : 0,
      loe: me && !noLoENeeded ? !coverBetween(me, t)?.noLoE : true,
      seen: me ? (t.visible !== false && canSeeByRules(me, t)) : true }));
    options = startPickOptions({ disp: me?.document?.disposition ?? (actor.type === "character" ? 1 : -1) }, toks, within);
    if (!options.length) return false;
  } else options = [{ id: "use", label: `Use ${item.name}` }];
  const { pickBar } = await import("./pickbar.mjs"), { cardLink } = await import("./sitnames.mjs"), { showMarkNudge, clearMarkNudge } = await import("./mark.mjs");
  if (start && marks) { try { showMarkNudge(actor.uuid, { title: `${item.name} (${Number(ap) || 0} AP)?`, subtitle: "Start of the encounter" }); } catch (e) { /* no canvas */ } }   // down: mark.mjs drew it
  const ctl = {};
  asks.set(actor.uuid, ctl);
  const tag = askTag(when, ap, R, esc(why)), link = cardLink(item.name, item.uuid);
  let id = null;
  try { id = await pickBar({ icon: marks ? "fa-crosshairs" : "fa-bolt", text: marks ? startPickText(link, tag) : usePickText(link, tag), options, cancel: "Skip", ctl, free: true, hold: false }); }   // v0.0.631 (playtest 25, B2): the map stays free (pickbar.mjs o.free)
  finally { if (asks.get(actor.uuid) === ctl) asks.delete(actor.uuid); try { clearMarkNudge(actor.uuid); } catch (e) { /* no canvas */ } }
  const { sysLine } = await import("./sysmsg.mjs"), { srcLink, useAction } = await import("./actions.mjs");
  const slink = srcLink(item.name, item.uuid);
  const speaker = ChatMessage.getSpeaker({ actor });
  if (id === "__over" && !start) return false;   // answered elsewhere, or its moment passed
  if (id === "__over") { await ChatMessage.create({ speaker, content: sysLine("fa-hourglass-end", `<b>${esc(actor.name)}</b>'s ${slink} at the start of the encounter is lost: the first creature acted.`, "fxm") }); return false; }
  const opt = id && id !== "done" ? options.find(o => o.id === id && !o.off) : null;
  if (!opt) { await ChatMessage.create({ speaker, content: sysLine("fa-forward", `<b>${esc(actor.name)}</b> skips ${slink}.`, "fxm") }); return false; }
  const cost = Number(ap) || 0;
  if (R && cost > 0) { try { const C = await import("./combat.mjs"); if ((await C.spendAP(actor, cost, item.name, { reaction: true })) === false) return false; } catch (e) { return false; } }
  const label = when === "state" ? why : down ? "Reaction (mark fell)" : when === "turn" ? "Start of the turn" : "Start of the encounter";
  return !!(await useAction(actor, item, { free: true, ap: cost, waitPick: true, ...(R ? { asReaction: true } : {}), label, ...(start ? { encStart: true } : {}), ...(marks ? { markToken: opt.token } : {}) }));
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
  Hooks.on("updateCombat", (combat, ch) => { if (asks.size && endsStart(ch) && !startOpen(combat)) closeAll(); });   // v0.0.631: a mark-fell question too (its moment passed)
  Hooks.on("deleteCombat", () => closeAll());
}

/** The GM, when the combat starts (startstack.mjs): a new start (a combat started again), then each asked Action's answerer is asked. */
export async function askAtStart(combat, list, { when = "start", why = "" } = {}) {
  if (when === "start" && combat?.getFlag?.(F, "startOver")) { try { await combat.unsetFlag(F, "startOver"); } catch (e) { /* gone */ } }
  const { answererFor } = await import("./healwin.mjs");
  for (const { actor, item, ap = 0, asR = null } of list) {
    const who = answererFor(actor);
    if (!who || who.id === game.user.id) askMarkAtStart(actor, item, { when, ap, asR, why }).catch(e => console.warn("twod12 | a mark's question", e));
    else game.socket.emit("system.twod12", { type: "ssAsk", userId: who.id, data: { actorUuid: actor.uuid, itemId: item.id, when, ap, asR, why } });
  }
}
/** The answerer's side of askAtStart. */
export async function onAsk(data) {
  let a = null; try { a = await fromUuid(data.actorUuid); } catch (e) { a = null; }
  const actor = a?.documentName === "Actor" ? a : a?.actor ?? null;
  const item = actor?.items?.get?.(data.itemId);
  if (item) return askMarkAtStart(actor, item, { when: ["down", "turn", "state"].includes(data.when) ? data.when : "start", why: String(data.why ?? ""), ap: Number(data.ap) || 0, asR: data.asR ?? null });
}
