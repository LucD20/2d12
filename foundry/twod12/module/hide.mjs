// v0.0.513 (the Hide package; Lucas, 2026-11-24, applied 2026-11-25; book, Chapter 3, Hiding; Chapter 6, Hide, Sneak, Seek, Point Out):
// Hidden or Unsensed FROM HIDE is kept for each creature on its own: the hider's actor flag twod12.hide = { <observer token id>: "hidden" | "unsensed" }.
// senses.mjs perceive() uses whichever is worse for the observer: what Hide gave, or what its senses give. Hide ends against a creature when it gains
// Sight of you without High Cover (Unsensed with High Cover: Hidden instead), when it finds you (Seek, Point Out), or after you use an Action that
// isn't [Subtle] (against every creature). Sneak keeps it during its movement (the flag twod12.sneaking).
import { turnEnder } from "./turnend.mjs";   // v0.0.984: whose turn ended
import { sysLine, sysCard, sysRows, sceneShort } from "./sysmsg.mjs";
import { esc } from "./util.mjs";
import { tokenDistance } from "./light.mjs";
import { trace } from "./trace.mjs";
import { sneakPiece } from "./movestate.mjs";   // v0.0.832: is this move a piece of a Sneak?
import { moveKind, notOwnMove } from "./moveops.mjs";   // v0.0.834: the kind of a move
import { turnAt } from "./places.mjs";   // v0.1.21: the turn, whatever its index in the order now
const F = "twod12";

/* ------------------------------------------------------------------ pure */
// v0.0.848 (Lucas, checklist on v0.0.835: "it should just be a general Hidden to all and Seek can change it to singular target"; book, Chapter 3,
// Hiding, "Hidden to every creature"): the key "*" (ALL) is the state against every observer without an entry of its own; "found" (FOUND) is an
// observer that found it (Seek, Point Out, removed by hand) while "*" holds: its own senses again. The Hidden status applied by hand writes "*".
export const ALL = "*", FOUND = "found";
const isHideState = v => v === "unsensed" || v === "hidden";
/** The Hide state of a hider against one observer: "unsensed", "hidden" or "" (none). map: the hider's flag. The observer's own entry, else "*". */
export const hideStateOf = (map, observerId) => {
  if (!map) return "";
  const v = observerId != null && Object.hasOwn(map, observerId) ? map[observerId] : map[ALL];
  return isHideState(v) ? v : "";
};
/** Pure: does the hider hide from any creature (an entry of its own or "*")? */
export const hidesFromAny = map => Object.values(map ?? {}).some(isHideState);
/**
 * Pure (v0.0.848): the map as it is stored. "*" is kept while it is Hidden or Unsensed; an observer's "" or "found" is kept as "found" while "*"
 * holds (it found the hider: its own senses, not "*"), dropped otherwise; an observer with no key follows "*".
 */
export function cleanHideMap(map = {}) {
  const all = isHideState(map?.[ALL]) ? map[ALL] : "", out = {};
  for (const [k, v] of Object.entries(map ?? {})) {
    if (k === ALL) { if (all) out[k] = all; continue; }
    if (isHideState(v)) out[k] = v;
    else if (all && (v === "" || v === FOUND)) out[k] = FOUND;
  }
  return out;
}
/** One step better for the observer (Seek, Point Out): Unsensed to Hidden, Hidden to nothing (its own senses again). */
export const stepBetter = state => (state === "unsensed" ? "hidden" : "");
const RANK = { unsensed: 0, hidden: 1, obscured: 2, clear: 3 };
/**
 * v0.0.525 (the cleanup audit, B2-030; book, Point Out: "perceives the target 1 step better: Unsensed becomes Hidden, whatever the reason; Hidden from
 * Hide goes back to what its own senses give. Never better than you perceive it"). Pure: hide, the ally's Hide state against the target; senses,
 * how its own senses perceive it (without Hide); mine, how you perceive it. Returns { hide (its new Hide state), floor (it perceives the target
 * as Hidden at least: Unsensed for another reason), changed }.
 */
export function pointOutStep({ hide = "", senses = "unsensed", mine = "clear" } = {}) {
  if (hide === "unsensed") return { hide: "hidden", floor: senses === "unsensed", changed: true };
  if (senses === "unsensed") return { hide, floor: true, changed: true };
  // Hidden from Hide: its own senses again, never better than you perceive it (you perceive it as Hidden: it stays Hidden)
  if (hide === "hidden" && (RANK[mine] ?? 3) > RANK.hidden) return { hide: "", floor: false, changed: true };
  return { hide, floor: false, changed: false };
}
/** Hide's result against one creature on a Tier: "unsensed" (it can't see you), "hidden" (your High Cover against it), "" (Tier 1, or neither). */
export function hideResult(tier, { seesYou = true, highCover = false } = {}) {
  if (!(Number(tier) >= 2)) return "";
  if (!seesYou) return "unsensed";
  return highCover ? "hidden" : "";
}
/**
 * What becomes of one Hide state when the observer's view changes (Chapter 3, Hiding, rule 1; Sneak). sees: the observer has Sight of you;
 * highCover: you have High Cover against it; sneaking: during Sneak's movement; turnEnd: the end of your turn (Sneak's last check).
 * Returns the new state ("" ends it against that creature).
 */
export function afterView(state, { sees = false, highCover = false, sneaking = false, turnEnd = false } = {}) {
  if (!state || !sees) return state;
  if (sneaking && !turnEnd) return "hidden";   // Sneak: an Unsensed creature that sees you makes you Hidden; a Hidden one keeps you Hidden during the movement
  if (state === "unsensed") return highCover ? "hidden" : "";
  return highCover ? "hidden" : "";
}
/** Without [Subtle], an Action ends Hide against every creature once it is resolved. */
export const endsHide = traits => !(traits?.has?.("subtle") || (Array.isArray(traits) && traits.includes("subtle")));

/* ------------------------------------------------------------------ Foundry */
const tokenOf = a => a?.token?.object ?? a?.getActiveTokens?.()[0] ?? null;
export const hideMap = actor => foundry.utils.deepClone(actor?.getFlag?.(F, "hide") ?? {});
/** Does the observer see the hider (Sight, not another sense)? senses.mjs perceive without the Hide state. */
export async function seesBySight(observerTok, hiderTok) {
  const { perceive } = await import("./senses.mjs"), { coverBetween } = await import("./cover.mjs");
  const pv = perceive(observerTok, hiderTok, { loe: !coverBetween(observerTok, hiderTok)?.noLoE, noHide: true });
  return /^Sight/.test(String(pv.why ?? "")) && (pv.level === "clear" || pv.level === "obscured");
}
export async function highCoverAgainst(observerTok, hiderTok) {
  const { coverBetween } = await import("./cover.mjs");
  const c = coverBetween(observerTok, hiderTok);
  return (c?.level ?? 0) + (c?.exposed ? 1 : 0) >= 3;   // the audit, C2-011 (book, Chapter 3): Leaning doesn't lower your Cover for this
}
/**
 * v0.0.728 (Lucas: "for creatures that are Hidden/Unsensed, show a canvas overlay when they use Sneak [...] light subtle squares mark where moving
 * would take the creature from Unsensed to Hidden"): of these squares (top-left of the hider's space), those where a creature the hider is
 * Unsensed to would see it by Sight without High Cover (afterView: Sneak makes it Hidden to that creature there). The hider is stood in each square (a stand-in
 * token: its document's x and y moved, nothing written).
 */
export async function sneakRevealCells(hiderTok, cells = []) {
  const map = hideMap(hiderTok?.actor), ids = Object.keys(map).filter(id => map[id] === "unsensed");
  const observers = ids.map(id => canvas.tokens?.get?.(id)).filter(Boolean);
  if (!observers.length || !cells.length) return [];
  const out = [];
  for (const cell of cells) {
    const p = canvas.grid.getTopLeftPoint({ i: cell.i, j: cell.j });
    const doc = new Proxy(hiderTok.document, { get: (t, k) => (k === "x" ? p.x : k === "y" ? p.y : Reflect.get(t, k)) });
    const w = (Number(hiderTok.document.width) || 1) * canvas.grid.size, h = (Number(hiderTok.document.height) || 1) * canvas.grid.size;
    const stand = new Proxy(hiderTok, { get: (t, k) => (k === "document" ? doc : k === "x" ? p.x : k === "y" ? p.y : k === "center" ? { x: p.x + w / 2, y: p.y + h / 2 } : Reflect.get(t, k)) });
    for (const obs of observers) {
      try { if (await seesBySight(obs, stand) && !(await highCoverAgainst(obs, stand))) { out.push(cell); break; } } catch (e) { /* this square unknown: not marked */ }
    }
  }
  return out;
}
async function setHide(actor, map) {
  const clean = cleanHideMap(map), had = !!actor.getFlag?.(F, "hide")?.[ALL];
  await actor.unsetFlag(F, "hide").catch(() => {});
  if (Object.keys(clean).length) await actor.setFlag(F, "hide", clean);
  // v0.0.848: "*" gone (moved without Sneak, an Action not [Subtle], removed by hand): the Hidden status that wrote it goes too
  if (had && !clean[ALL] && actor.statuses?.has?.("hidden")) {
    trace("hide", { op: "allEnded", who: actor.name });
    await actor.toggleStatusEffect?.("hidden", { active: false }).catch(e => console.warn("twod12 | Hide: the Hidden status", e));
  }
}
/**
 * v0.0.848: the Hidden status and "*" go together. Applied (the token HUD, the effects tray, a chip, an Effect): "*" is written (Hidden to every
 * creature without an entry of its own). Removed: "*" and the "found" entries go (Hide's own entries stay). Run by the user who changed it.
 */
export async function syncHiddenStatus(actor) {
  if (!actor?.isOwner || !actor.getFlag) return;
  const map = hideMap(actor), on = !!actor.statuses?.has?.("hidden");
  if (on && !map[ALL]) { map[ALL] = "hidden"; trace("hide", { op: "allFromStatus", who: actor.name }); await setHide(actor, map); }
  else if (!on && map[ALL]) { delete map[ALL]; trace("hide", { op: "allStatusRemoved", who: actor.name }); await setHide(actor, map); }
}
const nameOfToken = id => canvas.tokens?.get?.(id)?.name ?? "a creature";

/** Hide's results (actions.mjs): rows [{ uuid, name, tier }] against each targeted creature. */
export async function applyHide(actor, rows) {
  const me = tokenOf(actor); if (!me) return;
  // v0.0.526: using Hide again ends what Point Out gave. v0.0.530: on the actor, where pointOut keeps it and perceive reads it (it was looked for on
  // the token document, so it was never cleared: Hide's own Unsensed hid it)
  if (actor.getFlag?.(F, "pointedOut")) await actor.unsetFlag(F, "pointedOut").catch(() => {});
  const map = hideMap(actor), out = { unsensed: [], hidden: [], none: [], bane: [] };
  for (const r of rows) {
    let tok = null; try { const d = await fromUuid(r.uuid); tok = d?.object ?? null; } catch (e) { tok = null; }
    if (!tok || tok.id === me.id) continue;   // v0.0.621: never hidden from itself
    const res = hideResult(r.tier, { seesYou: await seesBySight(tok, me), highCover: await highCoverAgainst(tok, me) });
    if (res) { map[tok.id] = res; out[res === "unsensed" ? "unsensed" : "hidden"].push(tok.name); if (r.tier >= 3) out.bane.push(tok.name); }
    else out.none.push(tok.name);
  }
  await setHide(actor, map);
  const card = hideCardText(out);
  if (card) await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysCard({ title: "Hide", lead: esc(actor.name), text: sceneShort(card), cls: "rowsmsg" }) });
}
/** Pure (v0.0.621, Lucas: "names written in a single line is hard to track"): Hide's card, one row per result. out: { unsensed, hidden, none, bane } (names). */
export function hideCardText(out = {}) {
  return sysRows([["Unsensed to", out.unsensed ?? []], ["Hidden to", out.hidden ?? []], ["No effect on", out.none ?? []], ["1 Bane, 1 round", out.bane ?? [], "on their Seek and Point Out against it"]]);
}
/** Pure (v0.0.621): Seek's and Point Out's results, one row per observer. lines: [[observer, hider, how]]. */
export function perceiveText(lines = []) {
  return lines.map(([o, h, how]) => `<div class="sm-row"><span class="k">${esc(o)}</span><span class="v">perceives <b>${esc(h)}</b> ${esc(how)}</span></div>`).join("");
}
/** Pure (v0.0.621): Hide reviewed after a move or a turn's end, as rows. */
export function hideReviewText(ended = [], dropped = []) {
  return sysRows([["Ends against", ended, "(sees it without High Cover)"], ["Now Hidden to", dropped, "(no longer Unsensed)"]]);
}
/** The creatures Hidden or Unsensed to the seeker from Hide within N squares (Seek's targets). */
export function seekCandidates(seekerTok, squares) {
  return (canvas.tokens?.placeables ?? []).filter(t => t.actor && t.id !== seekerTok?.id && hideStateOf(t.actor.getFlag?.(F, "hide"), seekerTok?.id)
    && tokenDistance(seekerTok, t) <= squares);
}
/** v0.0.880: the token ids of the combat started on this scene, or null (no combat: every token counts). */
export function fightTokenIds(combat = game.combat, sceneId = canvas.scene?.id) {
  if (!combat?.started || (combat.scene?.id ?? combat.sceneId ?? sceneId) !== sceneId) return null;
  return new Set([...(combat.combatants ?? [])].map(c => c.tokenId).filter(Boolean));
}
/** v0.0.514: Hide's targets: each creature (not the hider, not Down) that can't see the hider, or against which the hider has High Cover (no Line of Effect needed). */
export async function hideCandidates(hiderTok) {
  const out = [], inFight = fightTokenIds();
  for (const t of canvas.tokens?.placeables ?? []) {
    if (!t.actor || t.id === hiderTok?.id || t.document?.hidden || t.actor.statuses?.has?.("dead")) continue;
    if (inFight && !inFight.has(t.id)) continue;   // v0.0.880 (Lucas, 2026-12-19: "Hide is also considering tokens out of combat, should be in combat only")
    if (!(await seesBySight(t, hiderTok)) || await highCoverAgainst(t, hiderTok)) out.push(t);
  }
  return out;
}
/** Seek's and Point Out's results: each observer perceives each hider 1 step better. pairs: [{ hiderUuid, observerId }]. */
export async function improve(pairs, why) {
  const lines = [];
  for (const p of pairs) {
    let hider = null; try { const d = await fromUuid(p.hiderUuid); hider = d?.actor ?? d ?? null; } catch (e) { hider = null; }
    if (!hider?.getFlag) continue;
    const map = hideMap(hider), was = hideStateOf(map, p.observerId);
    if (!was) continue;
    map[p.observerId] = stepBetter(was);
    await setHide(hider, map);
    lines.push([nameOfToken(p.observerId), hider.name, map[p.observerId] ? "as Hidden (was Unsensed)" : "with its own senses again"]);
  }
  if (lines.length) await ChatMessage.create({ content: sysCard({ title: esc(why), text: sceneShort(perceiveText(lines)), cls: "rowsmsg" }) });
  return lines.length;
}
/**
 * v0.0.525 (B2-030): Point Out's result: each ally (observer) perceives the target 1 step better, whatever made it Unsensed (Hide, Darkness, a wall),
 * never better than the creature that pointed it out perceives it (pointOutStep). An Unsensed for another reason is kept on the target as
 * twod12.pointedOut = { <observer token id>: { x, y, fx } } (senses.mjs perceive: Hidden at least until the target leaves its square, uses Hide,
 * or becomes Unsensed to that ally through a newer effect: v0.0.666).
 */
export async function pointOut(hiderUuid, observers, pointerTok, why) {
  let hider = null, hiderTok = null; try { const d = await fromUuid(hiderUuid); hider = d?.actor ?? d ?? null; hiderTok = d?.object ?? tokenOf(hider); } catch (e) { hider = null; }
  if (!hider?.getFlag || !hiderTok) return 0;
  const { perceive, unsensingFx } = await import("./senses.mjs"), { coverBetween } = await import("./cover.mjs");
  const loe = (a, b) => !coverBetween(a, b)?.noLoE;
  const mine = pointerTok ? perceive(pointerTok, hiderTok, { loe: loe(pointerTok, hiderTok) }).level : "clear";
  const map = hideMap(hider), floors = foundry.utils.deepClone(hider.getFlag(F, "pointedOut") ?? {}), lines = [];
  for (const o of observers) {
    const r = pointOutStep({ hide: hideStateOf(map, o.id), senses: perceive(o, hiderTok, { loe: loe(o, hiderTok), noHide: true }).level, mine });
    if (!r.changed) continue;
    map[o.id] = r.hide;
    // v0.0.666: kept with the square and the Unsensed effects there are now (senses.mjs pointedOutHolds: a newer one ends it)
    if (r.floor) floors[o.id] = { x: hiderTok.document?.x, y: hiderTok.document?.y, fx: unsensingFx(o.actor, hider) };
    lines.push([o.name, hider.name, r.floor || r.hide ? "as Hidden (was Unsensed)" : "with its own senses again"]);
  }
  if (!lines.length) return 0;
  await setHide(hider, map);
  await hider.setFlag(F, "pointedOut", floors);
  await ChatMessage.create({ content: sysCard({ title: esc(why), text: sceneShort(perceiveText(lines)), cls: "rowsmsg" }) });
  return lines.length;
}
/** After an Action that isn't [Subtle]: Hide ends against every creature. */
export async function endHideAfterAction(actor, item) {
  if (!actor?.getFlag?.(F, "hide") || !endsHide(item?.system?.traits)) return;
  await setHide(actor, {});   // v0.0.848: through setHide, so "*"'s Hidden status ends too
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-user-secret", `<b>${esc(actor.name)}</b>'s Hide ends: <b>${esc(item?.name ?? "an Action")}</b> isn't [Subtle].`, "fxm") });
}
/** Rule 1 (and Sneak): after a movement or at the end of the hider's turn, each observer that sees the hider ends or lowers its Hide state. */
export async function reviewHide(hiderActor, { turnEnd = false } = {}) {
  const map0 = hiderActor?.getFlag?.(F, "hide"); if (!map0 || !hiderActor.isOwner) return;
  const me = tokenOf(hiderActor); if (!me) return;
  const sneaking = !!game.combat?.combatants?.find?.(c => c.actor === hiderActor)?.getFlag?.(F, "sneaking");
  const map = hideMap(hiderActor), ended = [], dropped = [];
  for (const [id, state] of Object.entries(map)) {
    if (id === ALL || !isHideState(state)) continue;   // v0.0.848: "*" and "found" are not reviewed (the GM ends "*")
    const obs = canvas.tokens?.get?.(id); if (!obs) continue;
    const next = afterView(state, { sees: await seesBySight(obs, me), highCover: await highCoverAgainst(obs, me), sneaking, turnEnd });
    if (next === state) continue;
    map[id] = next; (next ? dropped : ended).push(obs.name);
  }
  if (!ended.length && !dropped.length) return;
  await setHide(hiderActor, map);
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: hiderActor }), content: sysCard({ title: "Hide", lead: esc(hiderActor.name), text: sceneShort(hideReviewText(ended, dropped)), cls: "rowsmsg" }) });
}
/** The hooks: a token's move reviews every hider (the observer or the hider moved); the end of a turn reviews its creature (Sneak's last check). */
export function registerHide() {
  let pending = null;
  const reviewAll = () => {
    if (!game.user?.isActiveGM) return;
    clearTimeout(pending);
    pending = setTimeout(() => { for (const t of canvas.tokens?.placeables ?? []) if (t.actor?.getFlag?.(F, "hide")) reviewHide(t.actor).catch(e => console.warn("twod12 | Hide", e)); }, 300);
  };
  Hooks.on("updateToken", (doc, ch, opts) => {
    if (!("x" in (ch ?? {}) || "y" in (ch ?? {}) || "elevation" in (ch ?? {}))) return;
    const a = doc?.actor;
    // v0.0.726 (Lucas, checklist hide-drag: "it didnt remove hidden when moving without sneak"): the "sneaking" mark lasted until the hider's own
    // turn ended, so after a Sneak off its turn every later drag kept Hide. A move is a Sneak only while the Sneak's free squares are left; the
    // creature's own move made by the system (Charge, a line move: "own") ends Hide too; Forced Movement and a move taken back don't (moveops.mjs).
    // v0.0.832 (foundry/move-audit.md 2.4): the mover's client pays the squares when the drag starts, so on the Sneak's last square the payment
    // (no free squares left) arrived before the move and Hide ended. The payment now leaves the square that piece ends on (sneakPiece).
    if (game.user?.isActiveGM && a?.getFlag?.(F, "hide") && !notOwnMove(opts)) {
      const cb = game.combat?.started ? game.combat.combatants.find(c => c.tokenId === doc.id) : null;
      const sneakMove = sneakPiece(cb, { x: doc.x, y: doc.y });
      trace("hide", { op: "moved", who: a.name, sneaking: !!cb?.getFlag?.(F, "sneaking"), freeMove: Number(cb?.getFlag?.(F, "freeMove")) || 0, kind: moveKind(opts), ends: !sneakMove });
      if (!sneakMove) {
        setHide(a, {}).then(() => ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: a }), content: sysCard({ title: "Hide", lead: esc(a.name), text: "Moved without Sneak: no longer Hidden.", cls: "rowsmsg" }) })).catch(e => console.warn("twod12 | Hide", e));
      }
    }
    reviewAll();
    // v0.0.666 (book, Chapter 3: Point Out's Hidden lasts "until the target leaves its square"): what Point Out gave against it ends when it moves
    if (game.user?.isActiveGM && a?.getFlag?.(F, "pointedOut")) a.unsetFlag(F, "pointedOut").catch(() => {});
  });
  Hooks.on("combatTurnChange", (combat, prior) => {
    if (!game.user?.isActiveGM) return;
    const was = turnEnder(combat, prior);
    if (!was?.actor) return;
    was.unsetFlag?.(F, "sneaking").catch(() => {});
    reviewHide(was.actor, { turnEnd: true }).catch(e => console.warn("twod12 | Hide", e));
  });
  Hooks.on("deleteCombat", combat => {
    if (!game.user?.isActiveGM) return;
    // v0.0.848: what Hide gave each creature ends with the combat; "*" (the Hidden status, the GM's) stays, its exceptions go
    for (const c of combat?.combatants ?? []) { const m = c.actor?.getFlag?.(F, "hide"); if (m) setHide(c.actor, m[ALL] ? { [ALL]: m[ALL] } : {}).catch(() => {}); }
  });
  // v0.0.848: the Hidden status applied or removed by hand (or by an Effect) writes or clears "*"
  const statusChanged = (ef, userId) => {
    if (userId !== game.user?.id || !ef?.statuses?.has?.("hidden")) return;
    const actor = ef.parent?.documentName === "Actor" ? ef.parent : ef.parent?.actor;
    if (actor) syncHiddenStatus(actor).catch(e => console.warn("twod12 | Hide: the Hidden status", e));
  };
  Hooks.on("createActiveEffect", (ef, _o, userId) => statusChanged(ef, userId));
  Hooks.on("deleteActiveEffect", (ef, _o, userId) => statusChanged(ef, userId));
}

/* ------------------------------------------------------------------ v0.0.517: by hand (Lucas, 2026-11-25: the HUD's Hiding entry, the mockup
 * foundry/mockups/hide-hud, layout A; "default to all others": shown during the turn the creature used Hide or Sneak and while it hides from someone;
 * Add sets every targeted creature at once; a change posts a short chat line) */
/** Pure: the HUD's Hiding entry. map: the hider's flag; names: id -> name; targets: [{ id, name }] (the hider's user's targets); hidThisTurn. null when
 *  nothing is shown. rows: [{ id, name, state }] (Unsensed first); add: { ids, label } for the targets not listed, or null (then hint). */
// v0.0.530 (Lucas on v0.0.529, ox-pointout: "needs a way to manually remove it, like Hiding area from the situational tab"): pointed = the creature's
// twod12.pointedOut ({ <observer token id>: { x, y } }): each observer that perceives it as Hidden by an ally's Point Out is a row of its own
// ("Pointed out", with its remove), after the Hide rows
export function hidingModel(map, { names = {}, targets = [], hidThisTurn = false, selfId = "", pointed = {} } = {}) {
  const rows = Object.entries(map ?? {}).filter(([id, s]) => id !== ALL && isHideState(s)).map(([id, state]) => ({ id, name: names[id] ?? "a creature", state }))
    .sort((a, b) => (a.state === b.state ? a.name.localeCompare(b.name) : a.state === "unsensed" ? -1 : 1));
  // v0.0.848: "*" first (state "all": Hidden to every creature, its remove ends it and the status), then each creature that found it ("found")
  if (isHideState(map?.[ALL])) {
    const found = Object.entries(map).filter(([id, s]) => id !== ALL && s === FOUND).map(([id]) => ({ id, name: names[id] ?? "a creature", state: "found" })).sort((a, b) => a.name.localeCompare(b.name));
    rows.unshift({ id: ALL, name: "Every creature", state: "all", of: map[ALL] }, ...found);
  }
  const po = Object.entries(pointed ?? {}).filter(([id, v]) => id && v).map(([id]) => ({ id, name: names[id] ?? "a creature", state: "pointed" })).sort((a, b) => a.name.localeCompare(b.name));
  rows.push(...po);
  if (!rows.length && !hidThisTurn) return null;
  const listed = new Set(rows.map(r => r.id)), fresh = (targets ?? []).filter(t => t.id && t.id !== selfId && !listed.has(t.id));
  const add = fresh.length ? { ids: fresh.map(t => t.id), label: fresh.length === 1 ? fresh[0].name : `${fresh.length} creatures` } : null;
  return { rows, add };
}
/** Pure: Hidden and Unsensed flip (the state button). */
export const flipState = s => (s === "hidden" ? "unsensed" : "hidden");
const WORDS = { hidden: "Hidden", unsensed: "Unsensed" };
/** Set (or remove, state "") the hider's Hide state against some creatures by hand, with a chat line. */
// v0.0.848: state "all" back to "*" (a creature that found it: its "found" entry goes); id "*" with "" ends Hidden to every creature
export async function setHideByHand(actor, ids = [], state = "") {
  if (!actor?.isOwner || !ids.length) return;
  const map = hideMap(actor), names = [];
  for (const id of ids) { if (state === "all") delete map[id]; else map[id] = state || ""; names.push(id === ALL ? "every creature" : nameOfToken(id)); }
  await setHide(actor, map);
  const who = `<b>${names.map(esc).join(", ")}</b>`;
  const what = state === "all" ? `${WORDS[map[ALL]] ?? "Hidden"} to ${who} again, as to every creature` : state ? `${WORDS[state]} to ${who}` : `no longer hiding from ${who}`;
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-user-secret", `<b>${esc(actor.name)}</b>: ${what} (set by hand).`, "fxm") });
}
/** v0.0.530 (ox-pointout): what an ally's Point Out gave these observers ends by hand (the Hiding entry's remove), with a chat line. */
export async function removePointedOut(actor, ids = []) {
  if (!actor?.isOwner || !ids.length) return;
  const floors = foundry.utils.deepClone(actor.getFlag(F, "pointedOut") ?? {}), names = [];
  for (const id of ids) { if (!(id in floors)) continue; delete floors[id]; names.push(nameOfToken(id)); }
  if (!names.length) return;
  await actor.unsetFlag(F, "pointedOut").catch(() => {});
  if (Object.keys(floors).length) await actor.setFlag(F, "pointedOut", floors);
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-eye", `<b>${esc(actor.name)}</b>: <b>${names.map(esc).join(", ")}</b> no longer perceive${names.length === 1 ? "s" : ""} them by Point Out (set by hand).`, "fxm") });
}
/** The turn a creature used Hide or Sneak (the entry shows during it). */
export const turnStamp = () => (game.combat?.started ? `${game.combat.id}:${game.combat.round}:${turnAt(game.combat)}` : "");
export async function markHidTurn(actor) { const s = turnStamp(); if (s && actor?.isOwner) await actor.setFlag(F, "hidTurn", s); }
