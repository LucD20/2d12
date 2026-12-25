// v0.1.1 (Lucas, 2026-12-25: "create the automation for Grabbed"; book, Chapter 8, Grabbed): what the core behavior `heldInReach` does on the map.
//   - the holder's own Forced Movement or Reposition ignores the held creature's Immobilized (holds; forcedmove.mjs checkImmobilizedPush);
//   - it ends when the two are no longer within the holder's Reach (checkHeld, the active GM);
//   - Dragging: the holder's Advance takes the creatures it says along, 1 extra square of movement a square for each, never into Hazardous Terrain.
// The drag is one flag on the holder's combatant: `dragging` = { ids (the held tokens'), moved (the Advance has started) }. The price and the squares
// barred go into the movement's own rules (move.mjs moverOf, moverules.mjs, moveplan.mjs); the creatures follow after each piece of the movement and
// are placed when the Advance ends.
import { grabbedBy } from "./config.mjs";
import { squaresBetween } from "./distance.mjs";
import { tokenCells, cellAt } from "./template.mjs";
import { areasNow, isIn } from "./areafx.mjs";
import { basicSpeed } from "./speedmods.mjs";
import { effectRules } from "./rulequery.mjs";
import { terrainMode } from "./movestate.mjs";
import { moveKind, moveOpts } from "./moveops.mjs";
import { cellLine, wallBetween, spaceInWall, deadTok, endMoveFor, clearRange, showRange, diagParOf } from "./move.mjs";
import { sysLine } from "./sysmsg.mjs";
import { esc, unset } from "./util.mjs";

const F = "twod12", num = v => Number(v) || 0;
const isHeldRule = e => !e.disabled && effectRules(e).some(r => r.ruleType === "coreBehavior" && r.behavior === "heldInReach");
/** Does `holder` hold `held` (a Grabbed whose origin it is)? */
export const holds = (holder, held) => !!holder?.uuid && [...(held?.effects ?? [])].some(e => isHeldRule(e) && String(e.origin ?? "") === holder.uuid);
const reachOf = actor => Math.max(1, num(actor?.system?.reach) || 1);

/* ---- Dragging: what the movement reads ---- */
/** Pure: do these movement flags belong to an Advance (the only movement that drags)? Not an Evade, a Charge or a Crawl. */
export const dragsNow = f => !!f?.dragging?.ids?.length && !(num(f.evadeMove) > 0) && !f.charge && terrainMode(f.ignoreTerrain) !== "dt";
/** The tokens a combatant drags now: the ones it said, that it still holds. flags: its movement state (default: as written). */
export function draggedBy(c, flags = null) {
  const f = flags ?? Object.fromEntries(["dragging", "evadeMove", "charge", "ignoreTerrain"].map(n => [n, c?.getFlag?.(F, n)]));
  return dragsNow(f) ? grabbedBy(c.actor).map(g => g.token).filter(t => f.dragging.ids.includes(t.id)) : [];
}
/** The [HT] areas these squares would drag a creature into: every one that covers a square and that a dragged creature isn't already inside. */
export const barredAreas = (cells, dragged) => areasNow().filter(a => a.ht && isIn(a, cells) && dragged.some(t => !isIn(a, tokenCells(t))));
/** What a path of positions crosses: { steps, cells (the squares it enters, not those it starts in) }. */
export function pathCrossed(doc, path) {
  const w = Math.max(1, Math.round(doc.width ?? 1)), h = Math.max(1, Math.round(doc.height ?? 1)), cells = new Map(), at = p => cellAt({ x: p.x + 2, y: p.y + 2 }), foot = c => { const o = []; for (let a = 0; a < h; a++) for (let b = 0; b < w; b++) o.push({ i: c.i + a, j: c.j + b }); return o; };
  let steps = 0;
  for (let k = 1; k < path.length; k++) for (const c of cellLine(at(path[k - 1]), at(path[k])).slice(1)) { steps++; for (const x of foot(c)) cells.set(`${x.i},${x.j}`, x); }
  for (const x of foot(at(path[0]))) cells.delete(`${x.i},${x.j}`);
  return { steps, cells: [...cells.values()] };
}
/** The drag of a piece of the holder's movement, as planMove reads it, or null. */
export function dragOfPiece(c, flags, doc, path, speed) {
  const list = draggedBy(c, flags);
  if (!list.length) return null;
  const { steps, cells } = pathCrossed(doc, path);
  return { count: list.length, names: list.map(t => t.name).join(" and "), steps, area: barredAreas(cells, list)[0]?.name ?? "", speed };
}

/* ---- Where a held creature can be placed ---- */
/** The spaces (their top-left squares) within the holder's Reach a held creature can be placed in, the nearest to where it stands first. at: the holder's position. */
export function placesFor(holderTok, tok, at = null) {
  const d = tok.document, h = holderTok.document;
  const me = { document: { x: at?.x ?? h.x, y: at?.y ?? h.y, width: h.width, height: h.height, elevation: at?.elevation ?? h.elevation ?? 0 } }, reach = reachOf(holderTok.actor);
  const w = Math.max(1, Math.round(d.width ?? 1)), hh = Math.max(1, Math.round(d.height ?? 1)), mine = tokenCells(me), now = tokenCells(tok), from = { i: Math.min(...now.map(c => c.i)), j: Math.min(...now.map(c => c.j)) };
  const taken = new Set([...mine, ...(canvas.tokens?.placeables ?? []).filter(t => t !== tok && t.id !== tok.id && t.id !== holderTok.id && t.actor && !deadTok(t)).flatMap(t => tokenCells(t))].map(c => `${c.i},${c.j}`));
  const center = c => canvas.grid.getCenterPoint(c), out = [], is = mine.map(c => c.i), js = mine.map(c => c.j), rect = canvas.dimensions?.sceneRect ?? null;
  for (let i = Math.min(...is) - reach - hh + 1; i <= Math.max(...is) + reach; i++) for (let j = Math.min(...js) - reach - w + 1; j <= Math.max(...js) + reach; j++) {
    const cells = []; for (let a = 0; a < hh; a++) for (let b = 0; b < w; b++) cells.push({ i: i + a, j: j + b });
    if (cells.some(c => taken.has(`${c.i},${c.j}`))) continue;
    const p = canvas.grid.getTopLeftPoint({ i, j }), there = { document: { x: p.x, y: p.y, width: d.width, height: d.height, elevation: d.elevation ?? 0 } };
    if (rect && cells.some(c => { const q = center(c); return q.x < rect.x || q.y < rect.y || q.x > rect.x + rect.width || q.y > rect.y + rect.height; })) continue;
    if (squaresBetween(me, there) > reach || barredAreas(cells, [tok]).length || spaceInWall({ i, j }, w, hh)) continue;
    if (!mine.some(m => cells.some(c => !wallBetween(center(m), center(c))))) continue;
    out.push({ i, j, x: p.x, y: p.y, far: Math.hypot(i - from.i, j - from.j) });
  }
  return out.sort((a, b) => a.far - b.far);
}
/** Moves a held creature's token (its owner, or through the GM). kind: "forced", or "undo" (a movement taken back). */
export async function moveHeld(doc, to, kind = "forced") {
  if (Math.abs(doc.x - to.x) < 1 && Math.abs(doc.y - to.y) < 1) return;
  if (doc.isOwner) await doc.update({ x: to.x, y: to.y }, moveOpts(kind, { twod12Held: true, animate: true }));
  else game.socket?.emit("system.twod12", { type: "heldMove", tokenUuid: doc.uuid, x: to.x, y: to.y, kind });
}

/* ---- The Advance: each piece, and its end ---- */
const busy = new Map();   // a holder's combatant -> how many of its pieces and endings this client is on (two pieces of one movement overlap)
export const dragStarts = c => { busy.set(c.id, (busy.get(c.id) ?? 0) + 1); };
const dragStops = c => { const n = (busy.get(c.id) ?? 1) - 1; if (n > 0) busy.set(c.id, n); else busy.delete(c.id); };
const squaresLeft = c => num(c.getFlag(F, "freeMove")) + num(c.getFlag(F, "moveLeft"));
/** After a piece of the holder's movement is paid: the creatures follow to the nearest free square within Reach; with no square left to pay for, the Advance ends. */
export async function afterDragPiece(c, to) {
  try {
    const holderTok = c.token?.object, dragged = draggedBy(c);
    if (!holderTok || !dragged.length) return;
    await c.setFlag(F, "dragging", { ids: dragged.map(t => t.id), moved: true });
    for (const t of dragged) { const best = placesFor(holderTok, t, to)[0]; if (best) await moveHeld(t.document, best); }
    if (squaresLeft(c) >= 1 + dragged.length) return;
    if (squaresLeft(c) > 0) await endMoveFor(c.id);
    await endDrag(c, { at: to });
  } finally { dragStops(c); }
}
/** The Advance ended: the holder places each creature it dragged within its Reach (a click on the map; or it stays where it followed to), and the drag is off. */
export async function endDrag(c, { at = null, ask = true, pick = null } = {}) {
  const st = c.getFlag(F, "dragging"), holderTok = c.token?.object;
  if (!st) return;
  dragStarts(c);
  try {
    if (ask && st.moved && holderTok) for (const g of grabbedBy(c.actor).filter(x => st.ids.includes(x.token.id))) {
      const spots = placesFor(holderTok, g.token, at);
      if (spots.length < 2) continue;
      const choose = pick ?? (async list => { const { pickBar } = await import("./pickbar.mjs");
        return pickBar({ icon: "fa-hand", text: `<b>Drag</b>: Place ${esc(g.token.name)} in a free square within ${esc(c.name)}'s Reach.`, options: list.map(s => ({ id: `${s.i},${s.j}`, label: "Here", cells: [{ i: s.i, j: s.j }], mapOnly: true })), cancel: "Leave it there" }); });
      const id = await choose(spots), s = spots.find(x => `${x.i},${x.j}` === id);
      if (s && holds(c.actor, g.actor)) await moveHeld(g.token.document, s);
    }
    if (game.combat?.combatants?.has?.(c.id) ?? true) await c.update(unset(`flags.${F}.dragging`));
  } finally { dragStops(c); }
}
/** Why this combatant can't start to drag now, or "". It says so before it moves (book), on its own turn. */
export function dragOff(c, combat = game.combat) {
  if (!c || !combat?.started) return "Only in a combat";
  if (combat.combatant?.id !== c.id) return "Not its turn";
  if (num(c.getFlag(F, "evadeMove")) > 0) return "Only an Advance drags, not an Evade";
  const left = squaresLeft(c);
  return left > 0 && left < num(basicSpeed(c.actor, "advance")) ? "This Advance has already started" : "";
}
/** The Situational tab's entry of a creature that holds others: one row a creature held, with its Drag switch. */
export function heldRows(actor, combat, c) {
  if (!combat?.started || !c) return [];
  const st = c.getFlag(F, "dragging"), n = draggedBy(c).length, off = dragOff(c, combat);
  return grabbedBy(actor).map(g => {
    const on = !!st?.ids?.includes(g.token.id);
    return { lead: `Holding ${g.token.name}`, tag: "Grabbed", text: on ? `Dragging: each square of your Advance costs ${1 + Math.max(1, n)}.` : "",
      btns: [{ label: on ? (st.moved ? "End the drag" : "Don't drag") : "Drag", hud: "helddrag", data: { token: g.token.id }, off: !on && !!off, why: off }] };
  });
}
/** The Drag switch: on; off before the Advance moves; once it has moved, it ends the Advance and places the creature. */
export async function dragClick(actor, tokenId) {
  const c = game.combat?.combatants?.find?.(x => x.actor?.uuid === actor?.uuid), st = c?.getFlag(F, "dragging");
  if (!c) return;
  const on = !!st?.ids?.includes(tokenId);
  if (on && st.moved) { dragStarts(c); try { await endMoveFor(c.id); await endDrag(c); } finally { dragStops(c); } return; }
  const why = on ? "" : dragOff(c);
  if (why) return ui.notifications.warn(`${c.name} can't drag now: ${why}.`);
  const ids = on ? st.ids.filter(x => x !== tokenId) : [...(st?.ids ?? []), tokenId];
  clearRange();
  await c.update(ids.length ? { [`flags.${F}.dragging`]: { ids, moved: !!st?.moved } } : unset(`flags.${F}.dragging`));
  if (squaresLeft(c) > 0) showRange(c, squaresLeft(c), null, diagParOf(c), { minOne: true });
}

/* ---- Out of Reach: the Grab ends ---- */
const ending = new Set();
/** The active GM: every Grabbed whose holder no longer has its creature within Reach ends. at: a token's new position ({ id, x, y, elevation }); skip: holders left out (one that drags now). */
export async function checkHeld({ at = null, skip = () => false } = {}) {
  if (!game.user?.isActiveGM || !canvas?.tokens) return;
  const toks = canvas.tokens.placeables ?? [], here = t => (at?.id === t.id ? { document: { x: at.x, y: at.y, width: t.document.width, height: t.document.height, elevation: at.elevation ?? t.document.elevation ?? 0 } } : t);
  for (const h of toks) {
    if (!h.actor || skip(h)) continue;
    for (const g of grabbedBy(h.actor)) {
      const key = `${g.actor.uuid}|${g.effect.id}`;
      if (squaresBetween(here(h), here(g.token)) <= reachOf(h.actor) || ending.has(key)) continue;
      ending.add(key);
      try {
        await g.effect.delete();
        await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: g.actor }), content: sysLine("fa-hand", `<b>Grabbed</b> ends on <b>${esc(g.token.name)}</b>: it is out of ${esc(h.name)}'s Reach.`, "fxm") });
      } catch (e) { if (!/does not exist/i.test(String(e?.message ?? e))) console.warn("twod12 | Grabbed, out of Reach", e); } finally { ending.delete(key); }
    }
  }
}
const combatantOfToken = id => game.combat?.combatants?.find?.(c => c.tokenId === id) ?? null;
const dragging = tok => draggedBy(combatantOfToken(tok.id)).length > 0;

export function registerHeld() {
  const dragged = new Set();   // the combatants seen dragging: a removed flag is read from what was there, not from how the update spells it
  const fail = e => console.warn("twod12 | Grabbed", e);
  Hooks.on("updateToken", (doc, ch, options) => {
    const kind = moveKind(options);
    if (!("x" in ch || "y" in ch || "elevation" in ch) || kind === "lean" || kind === "undo" || options?.twod12Held) return;
    // a holder that drags leaves its creature behind for a moment: it follows, and the end of the drag is checked below
    checkHeld({ at: { id: doc.id, x: ch.x ?? doc.x, y: ch.y ?? doc.y, elevation: ch.elevation ?? doc.elevation }, skip: h => h.id === doc.id && !kind && dragging(h) }).catch(fail);
  });
  Hooks.on("updateCombatant", (c, ch, options, userId) => {
    if (!ch?.flags?.[F]) return;
    const on = !!c.getFlag(F, "dragging"), was = dragged.has(c.id);
    if (on) dragged.add(c.id); else dragged.delete(c.id);
    if (was && !on) checkHeld().catch(fail);   // the drag is over: whoever wasn't placed within Reach is free
    // the Advance ended some other way (End movement): the one who ended it places the creature
    else if (userId === game.user?.id && on && !busy.has(c.id) && c.getFlag(F, "dragging").moved && squaresLeft(c) <= 0) endDrag(c).catch(fail);
  });
  Hooks.on("combatTurnChange", combat => { if (game.user?.isActiveGM) for (const c of combat?.combatants ?? []) if (c.id !== combat.combatant?.id && c.getFlag(F, "dragging")) endDrag(c, { ask: false }).catch(fail); });
  import("./socket.mjs").then(({ registerSocketHandler }) => registerSocketHandler("heldMove", async d => { const doc = await fromUuid(d.tokenUuid); if (doc) await moveHeld(doc, d, d.kind === "undo" ? "undo" : "forced"); }, { gmOnly: true })).catch(() => {});
}
