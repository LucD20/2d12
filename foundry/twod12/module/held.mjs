// v0.1.1 (Lucas, 2026-12-25: "create the automation for Grabbed"; book, Chapter 8, Grabbed): what the core behavior `heldInReach` does on the map.
//   - the holder's own Forced Movement or Reposition ignores the held creature's Immobilized (holds; forcedmove.mjs checkImmobilizedPush);
//   - it ends when the two are no longer within the holder's Reach (checkHeld, the active GM);
//   - Dragging: the holder's Advance takes the creatures it says along, 1 extra square of movement a square for each, never into Hazardous Terrain.
// The drag is one flag on the holder's combatant: `dragging` = { ids (the held tokens', the first goes behind on a tie), moved (the Advance has
// started), last (by token: where it stood before the last square, and the squares the holder left if it is the one behind) }. The price and the squares
// barred go into the movement's own rules (move.mjs moverOf, moverules.mjs, moveplan.mjs); the creatures follow after each piece of the movement and
// step by step (v0.1.2, Lucas): the closest one into the square the holder just left, the others up to 1 square, within Reach (followSteps).
import { grabbedBy, TWOD12 } from "./config.mjs";
import { squaresBetween } from "./distance.mjs";
import { tokenCells, cellAt } from "./template.mjs";
import { areasNow, isIn } from "./areafx.mjs";
import { basicSpeed } from "./speedmods.mjs";
import { effectRules, effectOriginActor } from "./rulequery.mjs";
import { onceUsed, onceNow, writeOnce } from "./once.mjs";
import { terrainMode } from "./movestate.mjs";
import { moveKind, moveOpts } from "./moveops.mjs";
import { cellLine, wallBetween, spaceInWall, deadTok, endMoveFor, clearRange, showRange, diagParOf } from "./move.mjs";
import { sysLine } from "./sysmsg.mjs";
import { esc, unset } from "./util.mjs";

const F = "twod12", num = v => Number(v) || 0;
export const isHeldRule = e => !e.disabled && effectRules(e).some(r => r.ruleType === "coreBehavior" && r.behavior === "heldInReach");
/** Does `holder` hold `held` (a Grabbed whose origin it is)? */
export const holds = (holder, held) => !!holder?.uuid && [...(held?.effects ?? [])].some(e => isHeldRule(e) && String(e.origin ?? "") === holder.uuid);
/* ---- Pulling (v0.1.55; book, Chapter 8, Several holders) ---- */
/** The Action DCs `holder` pulls `held` against: one for each other holder that isn't willing (on another side of the fight, or unknown). [{ name, dc }] */
export function pullAgainst(holder, held) {
  const side = a => a?.getActiveTokens?.()[0]?.document?.disposition, mine = side(holder);
  return [...(held?.effects ?? [])].filter(e => isHeldRule(e) && String(e.origin ?? "") !== holder?.uuid).map(e => ({ a: effectOriginActor(e), dc: num(e.getFlag?.(F, "actionDc") ?? e.flags?.[F]?.actionDc) || TWOD12.baseDC }))
    .filter(x => !x.a || side(x.a) === undefined || side(x.a) !== mine).map(x => ({ name: x.a?.name ?? "Another holder", dc: x.dc }));
}
export const pullDc = list => Math.max(...list.map(x => x.dc));
/** May `holder` move or drag this creature it holds, with no roll of the movement's own? Free if the other holders are willing; else a Body or Appeal roll, once a turn. */
export async function pullFree(holder, heldTok) {
  const held = heldTok?.actor, list = pullAgainst(holder, held);
  if (!list.length) return true;
  const key = `pull~${String(held.uuid).replace(/\./g, "_")}`, had = onceUsed(holder, key, "turn"), dc = pullDc(list), who = list.map(x => x.name).join(" and ");
  if (had) { if (!had.won) ui.notifications.warn(`${holder.name} already failed to pull ${heldTok.name} this turn.`); return !!had.won; }
  const { pickBar } = await import("./pickbar.mjs"), sg = n => (n < 0 ? `\u2212${-n}` : `+${n}`), at = k => num(holder.system?.attributes?.[k]);
  const pick = await pickBar({ icon: "fa-hand", text: `<b>Pull</b>: ${esc(heldTok.name)} is also held by ${esc(who)}. Roll against DC ${dc}?`,
    options: [...["body", "appeal"].sort((a, b) => at(b) - at(a)).map(k => ({ id: k, label: `${TWOD12.attributes[k]} ${sg(at(k))}` })), { id: "willing", label: "They are willing" }] });
  if (!pick || pick === "done") return false;
  if (pick === "willing") return true;
  const { doCheck, parseInline } = await import("./inline.mjs");
  const tier = await doCheck("Check", parseInline("Check", `${pick}|roll:action|dc:${dc}`), { roller: holder, about: `pulling ${heldTok.name}` });
  if (!tier) return false;   // the roll window was closed: nothing was rolled
  const won = tier >= 2, now = onceNow("turn", game.combat);
  if (now) await writeOnce(holder, { [key]: { at: now, won } });
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: holder }), content: sysLine("fa-hand", won ? `<b>${esc(holder.name)}</b> pulls <b>${esc(heldTok.name)}</b> from ${esc(who)}: they can move or drag them this turn.` : `<b>${esc(holder.name)}</b> can't pull <b>${esc(heldTok.name)}</b> from ${esc(who)} this turn.`, "fxm") });
  return won;
}
const ck = c => `${c.i},${c.j}`, corner = cells => ({ i: Math.min(...cells.map(c => c.i)), j: Math.min(...cells.map(c => c.j)) });
const sizeOf = d => [Math.max(1, Math.round(d.width ?? 1)), Math.max(1, Math.round(d.height ?? 1))];
const foot = (c, w, h) => { const out = []; for (let a = 0; a < h; a++) for (let b = 0; b < w; b++) out.push({ i: c.i + a, j: c.j + b }); return out; };
const reachOf = actor => Math.max(1, num(actor?.system?.reach) || 1);

/* ---- Dragging: what the movement reads ---- */
/** Pure: do these movement flags belong to an Advance (the only movement that drags)? Not an Evade, a Charge or a Crawl. */
export const dragsNow = f => !!f?.dragging?.ids?.length && !(num(f.evadeMove) > 0) && !f.charge && terrainMode(f.ignoreTerrain) !== "dt";
/** The tokens a combatant drags now: the ones it said, that it still holds. flags: its movement state (default: as written). */
export function draggedBy(c, flags = null) {
  const f = flags ?? Object.fromEntries(["dragging", "evadeMove", "charge", "ignoreTerrain"].map(n => [n, c?.getFlag?.(F, n)]));
  const ids = f.dragging?.ids ?? [];
  return dragsNow(f) ? grabbedBy(c.actor).map(g => g.token).filter(t => ids.includes(t.id)).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)) : [];
}
/** The [HT] areas these squares would drag a creature into: every one that covers a square and that a dragged creature isn't already inside. */
export const barredAreas = (cells, dragged) => areasNow().filter(a => a.ht && isIn(a, cells) && dragged.some(t => !isIn(a, tokenCells(t))));
/** What a path of positions crosses: { steps, cells (the squares it enters, not those it starts in) }. */
export function pathCrossed(doc, path) {
  const [w, h] = sizeOf(doc), cells = new Map(), at = p => cellAt({ x: p.x + 2, y: p.y + 2 });
  let steps = 0;
  for (let k = 1; k < path.length; k++) for (const c of cellLine(at(path[k - 1]), at(path[k])).slice(1)) { steps++; for (const x of foot(c, w, h)) cells.set(`${x.i},${x.j}`, x); }
  for (const x of foot(at(path[0]), w, h)) cells.delete(`${x.i},${x.j}`);
  return { steps, cells: [...cells.values()] };
}
/** The drag of a piece of the holder's movement, as planMove reads it, or null. */
export function dragOfPiece(c, flags, doc, path, speed) {
  const list = draggedBy(c, flags);
  if (!list.length) return null;
  const { steps, cells } = pathCrossed(doc, path), way = doc.object ? followSteps(doc.object, list, path) : null;
  return { count: list.length, names: list.map(t => t.name).join(" and "), steps, area: barredAreas(cells, list)[0]?.name || way?.area || "", stuck: way?.stuck ?? "", speed };
}

/* ---- Where a held creature can be placed ---- */
/** The spaces (their top-left squares) within the holder's Reach a held creature can be placed in, the nearest to where it stands first. at: the holder's position. */
/** now: the square it stands in (its token's by default); free: tokens whose squares don't count (they move too); taken: squares that do; fire: false leaves the [HT] areas in, marked with their name. */
export function placesFor(holderTok, tok, at = null, { now = null, free = [], taken: more = [], fire = true } = {}) {
  const d = tok.document, h = holderTok.document;
  const me = { document: { x: at?.x ?? h.x, y: at?.y ?? h.y, width: h.width, height: h.height, elevation: at?.elevation ?? h.elevation ?? 0 } }, reach = reachOf(holderTok.actor);
  const mine = tokenCells(me), from = now ?? corner(tokenCells(tok));
  const taken = new Set([...mine, ...more, ...(canvas.tokens?.placeables ?? []).filter(t => t.id !== tok.id && t.id !== holderTok.id && !free.includes(t.id) && t.actor && !deadTok(t)).flatMap(t => tokenCells(t))].map(ck));
  const [w, hh] = sizeOf(d), center = c => canvas.grid.getCenterPoint(c), out = [], is = mine.map(c => c.i), js = mine.map(c => c.j), rect = canvas.dimensions?.sceneRect ?? null;
  for (let i = Math.min(...is) - reach - hh + 1; i <= Math.max(...is) + reach; i++) for (let j = Math.min(...js) - reach - w + 1; j <= Math.max(...js) + reach; j++) {
    const cells = foot({ i, j }, w, hh);
    if (cells.some(c => taken.has(ck(c)))) continue;
    const p = canvas.grid.getTopLeftPoint({ i, j }), there = { document: { x: p.x, y: p.y, width: d.width, height: d.height, elevation: d.elevation ?? 0 } };
    if (rect && cells.some(c => { const q = center(c); return q.x < rect.x || q.y < rect.y || q.x > rect.x + rect.width || q.y > rect.y + rect.height; })) continue;
    const area = barredAreas(cells, [tok])[0]?.name ?? "";
    if (squaresBetween(me, there) > reach || (fire && area) || spaceInWall({ i, j }, w, hh)) continue;
    if (!mine.some(m => cells.some(c => !wallBetween(center(m), center(c))))) continue;
    out.push({ i, j, x: p.x, y: p.y, cells, area, far: Math.hypot(i - from.i, j - from.j) });
  }
  return out.sort((a, b) => a.far - b.far);
}
/** Where a dragged creature can go for one square of the holder's. left: the squares the holder just left, for the one behind it (its space covers one of them); without it, up to 1 square from `now`. */
const spotsOf = (holderTok, tok, at, now, left, more) => placesFor(holderTok, tok, at, { ...more, now }).filter(s => (left ? s.cells.some(c => left.includes(ck(c))) : Math.max(Math.abs(s.i - now.i), Math.abs(s.j - now.j)) <= 1));
/**
 * The dragged creatures' way along a path of the holder's (book, Grabbed, Dragging), square by square: the closest to the square the holder just left
 * moves into it (a tie: the first in `list`); each of the others stays, or moves 1 square when it must to stay within Reach.
 * { ways: Map(token id -> its squares), last (see the flag), lost (ids out of Reach: their Grab ends), area / stuck (why the holder can't go there) }.
 */
export function followSteps(holderTok, list, path) {
  const h = holderTok.document, [w, hh] = sizeOf(h), at = p => cellAt({ x: p.x + 2, y: p.y + 2 }), squares = [at(path[0])];
  for (let k = 1; k < path.length; k++) squares.push(...cellLine(at(path[k - 1]), at(path[k])).slice(1));
  const now = new Map(list.map(t => [t.id, corner(tokenCells(t))])), ways = new Map(list.map(t => [t.id, [now.get(t.id)]])), lost = [];
  let last = {}, going = [...list];
  const cellsOf = t => foot(now.get(t.id), ...sizeOf(t.document)), go = (t, s) => { const c = { i: s.i, j: s.j }, way = ways.get(t.id); if (c.i !== way.at(-1).i || c.j !== way.at(-1).j) way.push(c); now.set(t.id, c); };
  for (let k = 1; k < squares.length && going.length; k++) {
    const here = new Set(foot(squares[k], w, hh).map(ck)), left = foot(squares[k - 1], w, hh).filter(c => !here.has(ck(c))), keys = left.map(ck);
    const pos = { ...canvas.grid.getTopLeftPoint(squares[k]), elevation: path.at(-1).elevation ?? h.elevation ?? 0 }, free = list.map(t => t.id);
    const gap = t => Math.min(...cellsOf(t).flatMap(a => left.map(b => { const x = Math.abs(a.i - b.i), y = Math.abs(a.j - b.j); return Math.max(x, y) + Math.floor(Math.min(x, y) / 2); })));
    const behind = going.reduce((a, b) => (gap(b) < gap(a) ? b : a)), all = spotsOf(holderTok, behind, pos, now.get(behind.id), keys, { free, fire: false }), spot = all.find(s => !s.area);
    if (!spot) return { ways, last, lost, area: all[0]?.area ?? "", stuck: all.length ? "" : behind.name };
    last = { [behind.id]: { from: now.get(behind.id), left: keys } }; go(behind, spot);
    for (const t of going.filter(x => x !== behind)) {
      const was = now.get(t.id), next = spotsOf(holderTok, t, pos, was, null, { free, taken: going.filter(x => x !== t && (x === behind || last[x.id])).flatMap(cellsOf) })[0];
      if (!next) { lost.push(t.id); continue; }
      last[t.id] = { from: was, left: null }; go(t, next);
    }
    going = going.filter(t => !lost.includes(t.id));
  }
  return { ways, last, lost, area: "", stuck: "" };
}
/** Pure: a way of squares without the ones in the middle of a straight stretch, and without the first. */
export const turnsOf = way => way.filter((c, k) => k && (k === way.length - 1 || way[k + 1].i - c.i !== c.i - way[k - 1].i || way[k + 1].j - c.j !== c.j - way[k - 1].j));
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
/** A piece of the Advance was paid: each creature follows square by square, and one that can't stay within Reach is left behind (its Grab ends). path: the holder's positions. */
export async function afterDragPiece(c, path) {
  try {
    const holderTok = c.token?.object, dragged = draggedBy(c), to = path.at(-1);
    if (!holderTok || !dragged.length) return;
    const way = followSteps(holderTok, dragged, path), ids = dragged.map(t => t.id).filter(id => !way.lost.includes(id));
    for (const t of dragged) for (const q of turnsOf(way.ways.get(t.id))) await moveHeld(t.document, canvas.grid.getTopLeftPoint(q));
    await c.update({ [`flags.${F}.dragging`]: { ids, moved: true, last: way.last } });
    if (ids.length && squaresLeft(c) >= 1 + ids.length) return;
    if (squaresLeft(c) > 0 && ids.length) await endMoveFor(c.id);
    await endDrag(c, { at: to });
  } finally { dragStops(c); }
}
/** The Advance ended: a creature that had a choice at the last square (one beside the holder, or a Large one behind it) is asked for, then the drag is off. */
export async function endDrag(c, { at = null, ask = true, pick = null } = {}) {
  const st = c.getFlag(F, "dragging"), holderTok = c.token?.object;
  if (!st) return;
  dragStarts(c);
  try {
    if (ask && st.moved && holderTok) for (const g of grabbedBy(c.actor).filter(x => st.ids.includes(x.token.id))) {
      const step = st.last?.[g.token.id];
      const spots = step ? spotsOf(holderTok, g.token, at, step.from, step.left ?? null) : [];
      if (spots.length < 2) continue;
      const choose = pick ?? (async list => { const { pickBar } = await import("./pickbar.mjs");
        return pickBar({ icon: "fa-hand", text: `<b>Drag</b>: Choose ${esc(g.token.name)}'s last square.`, options: list.map(s => ({ id: ck(s), label: "Here", cells: s.cells, mapOnly: true })), cancel: "Leave it there" }); });
      const id = await choose(spots), s = spots.find(x => ck(x) === id);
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
    return { lead: `Holding ${g.token.name}`, tag: "Grabbed", text: on ? `Dragging: each square of your Advance costs ${1 + Math.max(1, n)}.${n > 1 && st.ids[0] === g.token.id ? " They go behind you." : ""}` : "",
      btns: [{ label: on ? (st.moved ? "End the drag" : "Don't drag") : "Drag", hud: "helddrag", data: { token: g.token.id }, off: !on && !!off, why: off },
        ...(on && n > 1 && st.ids[0] !== g.token.id ? [{ label: "Behind you", hud: "helddrag", data: { token: g.token.id, first: "1" }, ol: true, why: "" }] : [])] };
  });
}
/** The Drag switch: on; off before the Advance moves; once it has moved, it ends the Advance and places the creature. */
export async function dragClick(actor, tokenId, { first = false } = {}) {
  const c = game.combat?.combatants?.find?.(x => x.actor?.uuid === actor?.uuid);
  let st = c?.getFlag(F, "dragging");
  if (!c) return;
  const on = !!st?.ids?.includes(tokenId);
  if (first) { if (on) await c.update({ [`flags.${F}.dragging.ids`]: [tokenId, ...st.ids.filter(x => x !== tokenId)] }); return; }   // which one goes behind, when both are as close
  if (on && st.moved) { dragStarts(c); try { await endMoveFor(c.id); await endDrag(c); } finally { dragStops(c); } return; }
  const why = on ? "" : dragOff(c);
  if (why) return ui.notifications.warn(`${c.name} can't drag now: ${why}.`);
  if (!on) {   // v0.1.55: pulled from its other holders first
    if (!(await pullFree(actor, grabbedBy(actor).find(g => g.token.id === tokenId)?.token))) return;
    if (dragOff(c)) return;
    st = c.getFlag(F, "dragging");
  }
  const ids = on ? st.ids.filter(x => x !== tokenId) : [...(st?.ids ?? []), tokenId];
  clearRange();
  await c.update(ids.length ? { [`flags.${F}.dragging`]: { ids, moved: !!st?.moved } } : unset(`flags.${F}.dragging`));
  if (squaresLeft(c) > 0) showRange(c, squaresLeft(c), null, diagParOf(c), { minOne: true });
}

/* ---- Out of Reach: the Grab ends ---- */
const ending = new Set();
let asked = Promise.resolve();   // the active GM: the moves of held creatures asked by players, one after the other
/** The active GM: every Grabbed whose holder no longer has its creature within Reach ends. at: a token's new position ({ id, x, y, elevation }); skip(holder, held): a pair left out (one dragged now). */
export async function checkHeld({ at = null, skip = () => false } = {}) {
  if (!game.user?.isActiveGM || !canvas?.tokens) return;
  await asked;   // the moves a player's drag asked for land first
  const toks = canvas.tokens.placeables ?? [], here = t => (at?.id === t.id ? { document: { x: at.x, y: at.y, width: t.document.width, height: t.document.height, elevation: at.elevation ?? t.document.elevation ?? 0 } } : t);
  for (const h of toks) {
    if (!h.actor) continue;
    for (const g of grabbedBy(h.actor)) {
      if (skip(h, g.token)) continue;
      const key = `${g.actor.uuid}|${g.effect.id}`;
      if (squaresBetween(here(h), here(g.token)) <= reachOf(h.actor) || ending.has(key)) continue;
      ending.add(key);
      try {
        await g.effect.delete();
        await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: g.actor }), content: sysLine("fa-hand", `<b>Grabbed</b> ends on <b>${esc(g.token.name)}</b>: they are out of ${esc(h.name)}'s Reach.`, "fxm") });
      } catch (e) { if (!/does not exist/i.test(String(e?.message ?? e))) console.warn("twod12 | Grabbed, out of Reach", e); } finally { ending.delete(key); }
    }
  }
}
const combatantOfToken = id => game.combat?.combatants?.find?.(c => c.tokenId === id) ?? null;
const isDragged = (h, t) => draggedBy(combatantOfToken(h.id)).some(x => x.id === t.id);

export function registerHeld() {
  const dragged = new Map();   // the combatants seen dragging, and how many: a removed flag is read from what was there, not from how the update spells it
  const fail = e => console.warn("twod12 | Grabbed", e);
  Hooks.on("updateToken", (doc, ch, options) => {
    const kind = moveKind(options);
    if (!("x" in ch || "y" in ch || "elevation" in ch) || kind === "lean" || kind === "undo" || options?.twod12Held) return;
    // a holder that drags leaves its creature behind for a moment: it follows, and the end of the drag is checked below
    checkHeld({ at: { id: doc.id, x: ch.x ?? doc.x, y: ch.y ?? doc.y, elevation: ch.elevation ?? doc.elevation }, skip: (h, t) => h.id === doc.id && !kind && isDragged(h, t) }).catch(fail);
  });
  Hooks.on("updateCombatant", (c, ch, options, userId) => {
    if (!ch?.flags?.[F]) return;
    const on = !!c.getFlag(F, "dragging"), was = dragged.get(c.id) ?? 0, n = c.getFlag(F, "dragging")?.ids?.length ?? 0;
    if (on) dragged.set(c.id, n); else dragged.delete(c.id);
    if (was !== n) import("./hud.mjs").then(({ renderHud }) => renderHud()).catch(fail);   // v0.1.24: the HUD's Drag button and its Dragging row, when the drag ends by itself too
    if (was > n) checkHeld({ skip: isDragged }).catch(fail);   // no longer dragged: free if it is out of Reach
    // the Advance ended some other way (End movement): the one who ended it places the creature
    else if (userId === game.user?.id && on && !busy.has(c.id) && c.getFlag(F, "dragging").moved && squaresLeft(c) <= 0) endDrag(c).catch(fail);
  });
  Hooks.on("combatTurnChange", combat => { if (game.user?.isActiveGM) for (const c of combat?.combatants ?? []) if (c.id !== combat.combatant?.id && c.getFlag(F, "dragging")) endDrag(c, { ask: false }).catch(fail); });
  import("./socket.mjs").then(({ registerSocketHandler }) => registerSocketHandler("heldMove", d => (asked = asked.then(async () => { const doc = await fromUuid(d.tokenUuid); if (doc) await moveHeld(doc, d, d.kind === "undo" ? "undo" : "forced"); }).catch(fail)), { gmOnly: true })).catch(() => {});
}
