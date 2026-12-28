import { rulerStep } from "./rulertrace.mjs"; import { creatureWay, evadeCanCross } from "./roundrules.mjs";   // the Bestiary's rebuild: Drifting; v0.0.582: an Evade crosses only an ally's space
import { homePos, leanOf } from "./lean.mjs";
import { trace } from "./trace.mjs";
import { tokenDistance, lightAt, seenLight, sightSenses, regionHasPoint } from "./light.mjs";
import { turnStamp } from "./places.mjs"; export { turnStamp };   // v0.1.21: the turn, whatever its index in the order now
// Movement. v0.0.835 (the reorganization, step 10; foundry/move-audit.md): the pure rules, the pickers and Forced Movement have their own
// files; this one holds what is wired to a combat's state and to Foundry's hooks, in this order:
//   1. a creature's Movement limits (read once, kept 200 ms for the ruler); what blocks a forced move; Break Free's DC
//   2. paying for a movement: the creature's queue (queueMove), payMovement (its squares, its AP, the Encounter Log, the banner, the undo entry)
//   3. Difficult Terrain inside Foundry's own movement cost (hardStep, moverOf, squaresFor; installDarknessCost puts it in the ruler)
//   4. the creatures in the way (dead, Down, an ally, an enemy, Drifting), movement outside a combat, the Action a movement comes from
//   5. granting free movement (@Move[advance|evade|charge]: grantFreeMove), its bar, the movement banner, ending a movement
//   6. handleMove (every @Move chip), whose movement a drag is, the creatures on a dragged path, the Charge's line
//   7. the drag's area and Ctrl+Z (the undo list, on the combatant), then registerMovement: every hook (the drag's pipeline is its second preMoveToken)
//   8. the movement area drawn (moveRulesFor: the rules the area and pathfind.mjs share; showRange)
// The other files: movestate.mjs (the combatant's flags), movepay.mjs (what a move costs, pure), moveplan.mjs (a drag's checks, pure),
// moverules.mjs (what a square costs, pure), movearea.mjs (the reach searches, pure), moveops.mjs (the kind of a move), forcedgeo.mjs and
// forcedmove.mjs (Forced Movement), chargepick.mjs (the Charge and straight-line pickers), distance.mjs, unthreatened.mjs. This file still
// exports their names (the tests and older importers find them here).
import { esc } from "./roll.mjs";
import { sysCard, sysLine, apText } from "./sysmsg.mjs";
import { logMove, voidLastAction, patchLine, logBlocked, tokenSquare } from "./enclog.mjs";   // v0.0.223: the Encounter Log
import { tokenCells, fillCells, cellCenter, cellAt } from "./template.mjs";
import * as MK from "./mapmark.mjs";   // v0.0.461 (the map notes' redesign)
import { TWOD12 } from "./config.mjs";
import { getAP, setAP, combatantOf, apMax } from "./combat.mjs";
import { expireOnUse, endArmed, endedByUse } from "./bonus.mjs";
import { evalExpr } from "./refs.mjs";
import { speedFor, basicSpeed } from "./speedmods.mjs";   // v0.0.772 (P2, C5): the Speed for one use
import { stepCorners, cornerOf, solidCorner, creatureIn, creaturesIn, straightCells } from "./corners.mjs";
import { lineSteps } from "./linearea.mjs";
import { newMoveAction } from "./moveseq.mjs";   // v0.0.274
import { unset, wentTo } from "./util.mjs";   // v0.0.277: removing a key without the legacy "-=" syntax
import { moveLimitBreaks, hasEventTerms } from "./fxrules.mjs";
import { areaDifficult } from "./areafx.mjs";
import { ignoredBy } from "./automation.mjs";
import { rulesOfType, effectRules, hasCore, useFactsOf, basicActionOf, ruleHolds } from "./rulequery.mjs";
import { actionSlugOf } from "./facts.mjs";
import { tollFor, chargeLineFor } from "./hooks.mjs";   // v0.0.876 (E9, Crooked Step); v0.0.877 (E11, Battering Charge)
import { askHtml, freeMoveText, swapState } from "./sitframe.mjs";   // v0.0.529 (the sit-fixed mockup, rule A)
/** The Movement limits of a creature that work now, each with its origin's token: [{ dir, name, token }] (Frightened: can't move closer to its source). */
// v0.0.361 (PACK PERF, D34): a drag measures many steps in a row, each asking for the mover's limits (8 of its 8.4 µs a step went to allEffects):
// they are read once and kept 200 ms. The source's token is kept, not its square, so a source that moves is still measured where it stands.
const limitCache = new Map();   // token id -> { t, out }
export function moveLimitsOf(doc) {
  const id = doc?.id ?? "", now = Date.now(), hit = id ? limitCache.get(id) : null;
  if (hit && now - hit.t < 200 && hit.actor === doc?.actor) return hit.out;
  const out = readMoveLimits(doc);
  if (id) { if (limitCache.size > 50) limitCache.clear(); limitCache.set(id, { t: now, actor: doc?.actor, out }); }
  return out;
}
function readMoveLimits(doc) {
  const actor = doc?.actor, out = [];
  if (!actor) return out;
  const ignDaunted = ignoredBy(actor, "daunted", new Set()).length > 0;
  for (const { rule: r, effect: e, origin: o } of rulesOfType(actor, "limits")) {
    if (!r.movement) continue;
    if (ignDaunted && (e.statuses?.has?.("daunted") || /^daunted\b/i.test(String(e.name ?? "")))) continue;
    const tok = (canvas?.tokens?.placeables ?? []).find(t => t.document?.uuid === o || (t.actor && t.actor.uuid === o));
    if (tok && tok.document?.id !== doc.id) out.push({ dir: r.movement.direction, how: r.movement.is === "difficultTerrain" ? "difficult" : "cant", name: String(e.name ?? "").replace(/\s*\(.*\)\s*$/, ""), token: tok });
  }
  return out;
}
const F = "twod12";
export const warn = m => ui.notifications.warn(m);
const refuse = m => { warn(m); return false; };   // a refusal that says no
// v0.0.221 (Lucas: every chat message in the system's design): the movement messages are system lines (sysmsg.mjs), not plain text.
export const post = html => ChatMessage.create({ content: sysLine("fa-shoe-prints", html, "movemsg") });
// v0.0.220 (Lucas: every new chat message follows the system's design): the Charge's messages are system cards (sysmsg.mjs).
export const postCard = (title, lead, text = "", cls = "") => ChatMessage.create({ content: sysCard({ title, lead, text, cls }) });
const endBtn = c => `<button type="button" class="endmove" data-twod12="endMove" data-combatant="${c.id}"><i class="fa-solid fa-flag-checkered"></i> End movement</button>`;
const num = v => Number(v) || 0;

/* ------------------------------------------------------------------ */
/* Forced Movement's geometry: forcedgeo.mjs (v0.0.827); what a Forced  */
/* Movement meets and Break Free's Check stay here                     */
/* ------------------------------------------------------------------ */
export * from "./forcedgeo.mjs";   // the facade: move.mjs's importers and the tests find every name here, as before
// v0.0.828: the pure rules of what a movement costs (movepay.mjs) and the distances between creatures (distance.mjs), exported again the same way
import { spendState, oneSquareApart, wholeCost, clumsyIn, movedLeg, extraCostOf, diagonalsOn, diagonalStep, legSquares } from "./movepay.mjs";
import { moveState, isAdvance, terrainOf, terrainFree, terrainFirst, endUpdate, endMoveState, grantUpdate, setTerrainFlag, currentUndo, undoWith, moveBefore } from "./movestate.mjs";   // v0.0.831: the combatant's movement state
import { squareHard, stepCostOf, enterCostOf, freeSquare } from "./moverules.mjs";   // v0.0.833: what a square costs a mover, written once
import { moveKind, moveOpts, repositionOpts, revertRecorded } from "./moveops.mjs";   // v0.0.834: the kind of a move, in one option
import { draggedBy, dragOfPiece, barredAreas, dragStarts, afterDragPiece, moveHeld } from "./held.mjs";   // v0.1.1: Dragging a held creature
import { planMove } from "./moveplan.mjs";   // v0.0.830: the drag's checks and price
export { planMove };
export * from "./movepay.mjs";
export * from "./distance.mjs";
import { reachableSpace, rangeStops, oneStepSpaces } from "./movearea.mjs";   // v0.0.835: the pure searches of the movement area
export * from "./movearea.mjs";
import { openChargePicker, pickStraightLine, chargePickOpen } from "./chargepick.mjs";   // v0.0.835: the Charge picker and the straight-line Advance picker
export { chargePath, openChargePicker, pickStraightLine } from "./chargepick.mjs";
import { moveThrough, pushFlow, forcedDrag, clearDragPreview, drawDragPreview, dragPreviewShown } from "./forcedmove.mjs";   // v0.0.835: Forced Movement's flow, the GM's Alt-drag
export { pushNodeForCell, pathWaypoints, moveThrough, reducedValue, steadyValue, asksSteadiness, pushCandidates, forcedDragPath } from "./forcedmove.mjs";
export { stillThreatens } from "./unthreatened.mjs";   // v0.0.829: the Effects that end when their origin stops threatening

/**
 * v0.0.532 (book, Chapter 3, Collision: "A Prone, an Unconscious or a dead creature never causes a Collision"): how a creature meets a Forced Movement
 * or a Reposition (pure): "none", a dead one (passed through and ended in: Creatures in your way); "pass", a Prone or Unconscious one (passed
 * through, never ended in); "block", any other (a Collision; a Reposition stops). The origin of a Pulled aimed at its own square is always "block".
 */
export const collisionWay = t => (deadTok(t) ? "none" : (downTok(t) || hasCore(t?.actor, "lowPosture")) ? "pass" : "block");
/**
 * v0.0.533 (Lucas, 2026-11-27; book, Chapter 3, Forced Movement: "A creature the Action just killed is still moved"): the creatures a Forced
 * Movement can meet, with their way (collisionWay: "block", "pass" or "none"). The moved creature is never among them, whatever its state: a dead or
 * Down creature being moved is the thing moved (it collides as anyone does), never an obstacle; only the others are asked collisionWay. The origin
 * (a Pulled into its own square, a Reposition) always blocks; originIn: false leaves it out (a Pushed moves away from it). Pure.
 */
export function forcedWays(tokens, movedId, { originId = null, originIn = true } = {}) {
  return (tokens ?? []).filter(t => t && t.id !== movedId && (originIn || t.id !== originId)).map(t => ({ t, way: originId && t.id === originId ? "block" : collisionWay(t) }));
}


/**
 * Immobilized (book, Conditions): an Action that doesn't roll can't move an Immobilized creature; one that rolls needs a result of at least the
 * Action DC of what holds it (Chapter 1, Action DC; pack TALENTS-PT: was the Immobilized DC); a Save Action has the origin roll 2d12 + its Modifier once (saveTotal). Returns { moved, why }.
 */
export function heldMoveOutcome({ rolls = false, total = null, save = false, saveTotal = null, dc = 13 } = {}) {
  if (save) return Number.isFinite(saveTotal) && saveTotal >= dc ? { moved: true, why: `the origin's roll ${saveTotal} beats the Action DC ${dc}` } : { moved: false, why: `the origin's roll ${saveTotal ?? "?"} is below the Action DC ${dc}` };
  if (!rolls || !Number.isFinite(total)) return { moved: false, why: "it is Immobilized, and this movement doesn't come from a roll" };
  return total >= dc ? { moved: true, why: `the roll ${total} beats the Action DC ${dc}` } : { moved: false, why: `the roll ${total} is below the Action DC ${dc}` };
}

/**
 * The Action DC of what holds a creature (book, Chapter 1, Action DC: 11 + the Modifier the Action used; 13 with no Action behind it): the highest
 * stored on its Immobilized conditions. pack TALENTS-PT: the flag is actionDc (an Immobilized of an older version stored immobileDc: still read).
 */
export function heldDc(actor) {
  const read = e => e.getFlag?.(F, "actionDc") ?? e.flags?.[F]?.actionDc ?? e.getFlag?.(F, "immobileDc") ?? e.flags?.[F]?.immobileDc;
  const dcs = (actor?.effects ?? []).filter(e => !e.disabled && effectRules(e).some(r => r.ruleType === "coreBehavior" && r.behavior === "forcedMoveLock")).map(e => Number(read(e))).filter(Number.isFinite);
  return dcs.length ? Math.max(...dcs) : TWOD12.baseDC;
}
/**
 * Pure (pack TALENTS-PT; book, Break Free): the Check Break Free rolls: Body or Instinct, the higher (Body on a tie), against the Action DC of what
 * holds the creature. v0.0.999 (book, Break Free on an ally): `held` is the creature freed, the user when it isn't given. Returns { attr, mod, dc }.
 */
export function breakFreeCheck(actor, held = actor) {
  const at = actor?.system?.attributes ?? {}, b = Number(at.body) || 0, i = Number(at.instinct) || 0;
  return i > b ? { attr: "instinct", mod: i, dc: heldDc(held) } : { attr: "body", mod: b, dc: heldDc(held) };
}

/* ------------------------------------------------------------------ */
/* Movement tracking                                                   */
/* ------------------------------------------------------------------ */
/** v0.0.418 (playtest 5): while a Setup's movement is made, the Action it belongs to (the Encounter Log writes it inside that Action). */
let setupLogName = "";
export const setSetupLog = name => { setupLogName = String(name ?? ""); };
/* v0.0.832 (the movement reorganization, step 7; foundry/move-audit.md T2): one creature's payments run one after another. A drag's payment was
   started and not waited for, so two pieces of one movement both read the squares as they were before the first was written. Every payment, and
   an undo, goes through the creature's queue; `state` is the movement state as it will be once every queued payment is written (the drag's hook
   reads it for the next piece); it goes when the queue is empty, when a payment fails or when an undo runs. */
const moveQueue = new Map();   // a combatant's id -> { tail, n, state }
function queueMove(c, job, state = undefined) {
  const id = c?.id ?? "";
  const q = moveQueue.get(id) ?? { tail: Promise.resolve(), n: 0, state: null };
  moveQueue.set(id, q); q.n++;
  if (state !== undefined) q.state = state;
  const run = q.n === 1 ? (async () => job())() : q.tail.then(job);   // nothing before it: it starts now, as it did before the queue
  q.tail = run.catch(() => { q.state = null; }).then(() => { if (--q.n <= 0 && moveQueue.get(id) === q) moveQueue.delete(id); });
  return run;
}
/** The flags planMove reads (and what a payment changes), as they will be once the creature's queued payments are written. */
const PLAN_FLAGS = ["ignoreTerrain", "passEnemies", "evadeMove", "freeMove", "moveLeft", "diagPar", "noFarther", "lineTo", "charge", "dragging"];
const latestMoveState = c => moveQueue.get(c?.id ?? "")?.state ?? moveState(c, PLAN_FLAGS);
const stepIsOneSquare = (f, t) => { try { return !!f && !!t && !!globalThis.canvas?.grid?.isSquare && oneSquareApart(canvas.grid.getOffset(f), canvas.grid.getOffset(t)); } catch (e) { return false; } };
const advanceSpeed = c => num(c?.actor ? basicSpeed(c.actor, "advance") : 0);   // v0.0.781: a dragged move is an Advance (its Speed rules count)
/** v0.0.942 (Lucas, n876: Crooked Step's Tier 3 "didnt go away after i moved first"): the Speed of an Advance about to start: an Effect that lasted
 *  through the last Move Action ends as it starts, so it no longer counts (it did, in a dragged Advance and in the outline). */
const newAdvanceSpeed = c => num(c?.actor ? basicSpeed(c.actor, "advance", { newAction: true }) : 0);
/** v0.0.943 (Lucas: "fix the crooked step tier 3 drag"): the Speeds that pay one move (movepay.mjs payMove): the Advance in progress (whole), the
 *  next one (walk), and each one after it in the same drag (later: without the Effects that first one ends). */
const dragUse = (actor, paid = 1) => ({ item: basicActionOf(actor, "advance"), paid, reaction: false, released: false, moved: true, weapon: null });   // v0.1.3 (H10): what a dragged Advance is, for an Effect's ending
const advanceSpeeds = c => ({ walk: newAdvanceSpeed(c), whole: advanceSpeed(c), later: num(c?.actor ? basicSpeed(c.actor, "advance", { newAction: true, without: endedByUse(c.actor, new Set(["move"]), dragUse(c.actor)) }) : 0) });

/** Charge a move of `cost` squares: free movement first, then Walk allotments (1 AP each: a drag that pays AP is an Advance Action, v0.0.414).
 *  v0.0.832: in the creature's queue (queueMove), after the payments started before it. */
export function chargeMovement(c, cost, dest = null, opts = {}) { return queueMove(c, () => payMovement(c, cost, dest, opts)); }
async function payMovement(c, cost, dest = null, { par = null, logMode = "", undoCtx = null, logVs = "", at = null } = {}) {
  // v0.0.631 (playtest 25, B1: a Grave Wisp's strip read "Move 5.74 sq", and its next drag paid an AP with squares left): on a square grid a
  // movement costs whole squares (Foundry's measure can carry a fraction: a flying creature's elevation, a token off the grid)
  cost = wholeCost(cost, !globalThis.canvas?.grid?.isGridless);
  const snap = undoCtx ? snapshotMoveUndo(c, undoCtx, cost) : null;
  const speeds = advanceSpeeds(c), walk = speeds.walk;
  // v0.0.182: an Evade goes on square by square (its area stays shown) until the creature uses another Action or ends the movement:
  // it can't be split around other Actions (spendAP in combat.mjs clears what is left), but one Evade can take several drags.
  // v0.0.792 (book, Chapter 3): a whole Advance always moves 1 square (payMove). v0.0.832: the sums are spendState's (movepay.mjs)
  const paid = spendState(moveState(c, PLAN_FLAGS), { cost, ...speeds, oneSquare: stepIsOneSquare(undoCtx?.from, undoCtx?.to), par });
  const { useEvade, useFree, spent, evadeEnded, crawlEnded } = paid, evade = paid.next.evadeMove, free = paid.next.freeMove, left = paid.next.moveLeft;
  let enclogId = "";
  if (paid.short) warn(`${c.name} has no Speed.`);
  // v0.0.223: the Encounter Log; v0.0.631 (playtest 25, B6: "Advance 10" with Speed 5): with the AP the drag spent
  // v0.0.712: the squares it moved from and to (an undone movement's line is struck, its squares with it)
  const sqs = at ?? (undoCtx?.doc ? { from: tokenSquare(undoCtx.doc, undoCtx.from), to: tokenSquare(undoCtx.doc, undoCtx.to) } : null);
  try { enclogId = logMove(c.token?.object ?? c.actor, logMode || (useEvade ? "Evade" : "Advance"), cost, setupLogName, logVs, useEvade ? 0 : spent, sqs) || ""; } catch (e) { /* no log */ }
  // v0.0.736: a new Advance is a new Action: the Effects that lasted through the last one end (bonus.mjs endArmed), started before any await so
  // the deletion goes out ahead of the move's Reactions (moment.mjs moveMoment)
  if (spent && !useEvade) { newMoveAction(c.id); endArmed(c.actor).catch(() => {}); }   // v0.0.274: a drag that spends AP is a new Advance (a new Move Action for the Reactions); before any await
  // v0.0.532 (playtest 11, the Advance's area): a Crawl's "ignores Difficult Terrain" (the flag "dt") ends with its free squares (crawlEnded); it
  // stayed for the rest of the turn, so a later Advance's area and cost ignored Difficult Terrain (an ally's space too)
  // v0.0.832: the undo entry goes in the same update, on the combatant (Lucas: the list is shared and survives a reload); a Sneak's piece
  // leaves the square it ends on (movestate.mjs sneakPiece)
  if (snap) { snap.enclogId = enclogId; snap.spentAp = spent; snap.openedBanner = !snap.bannerBefore && spent > 0 && !useEvade && walk > 0; }
  const sneakAt = c.getFlag(F, "sneaking") && useFree > 0 && dest ? { [`flags.${F}.sneakAt`]: { x: dest.x, y: dest.y } } : (c.getFlag(F, "sneakAt") ? unset(`flags.${F}.sneakAt`) : {});
  await c.update({ ...(crawlEnded ? endUpdate("crawlSpent") : {}), [`flags.${F}.evadeMove`]: evade, [`flags.${F}.freeMove`]: free, [`flags.${F}.moveLeft`]: left, ...(spent && !useEvade ? { [`flags.${F}.advOwn`]: true, [`flags.${F}.advInteract`]: false } : {}), ...(evadeEnded ? endUpdate("evadeSpent") : {}), ...(par !== null && par !== undefined ? { [`flags.${F}.diagPar`]: num(par) % 2 } : {}), ...sneakAt, ...(snap?.tokenId ? { [`flags.${F}.moveUndo`]: undoWith(undoList(c), snap) } : {}) });   // v0.0.532 (playtest 11): the diagonals' count of every drag, not only an Evade's
  if (evadeEnded) promptStowAfter(c).catch(e => console.warn("twod12 | stow after Evade", e));
  if (evadeEnded) runThenMove(c).catch(e => console.warn("twod12 | the next movement", e));   // v0.0.512: Slip Away's Advance 2 after its Evade 1
  clearRange();
  // "Until it uses a Move Action": the effect lasts through this move and ends once it is resolved (an Evade is not a Move Action).
  if (!useEvade) await expireOnUse(c.actor, new Set(["move"]), new Set(), { use: true, ...dragUse(c.actor, spent ? 1 : 0) }).catch(() => {});
  const rem = free + evade + left;
  if (rem <= 0 && !useEvade && c.getFlag(F, "tollFall")) await tollFall(c);   // v0.0.876 (E9): a refused toll's squares are moved: it falls
  if (rem > 0 && dest) showRange(c, rem, dest, num(par) % 2);   // v0.0.532: the next diagonal's cost carries over
  const ap = getAP(c);
  const sq = Math.round(cost * 100) / 100;
  const what = useEvade ? `Evade ${sq} sq, no reactions` : `Advance ${sq} sq`;
  if (spent) await setAP(c, Math.max(0, ap - spent), what, { quiet: !useEvade && walk > 0 });   // v0.0.197: the movement's own line says it
  // v0.0.196 (Lucas): while the movement banner is up it says what is left, so the drags post nothing; a drag that spends AP (moving the
  // token without using Advance first) is an Advance: it opens the banner, and its Speed left counts there.
  if (spent && !useEvade && walk > 0) { if (bannerOn(c) && moveBar && !moveBar.logged()) moveBar.add(paid.bought, spent); else moveBanner(c, "walk", paid.bought, "Advance", { drag: true, ap: spent }); }
  if (snap) refreshUndoButton();
  // v0.0.418 (Lucas, playtest 5, C6): no chat line for a drag of free movement ("Advance 2 sq. 4 sq left"): the movement bar and the strip say it
  if (spent && ap < spent) warn(`${c.name} did not have enough AP for that movement.`);
}

/** The distance of a @Move button: a number, or an expression such as walk/2 (rounded up). */
export function moveDistance(cfg, actor) {
  // v0.0.772 (P2, C5): the Speed is the one for the chip's Action (its stamp: cfg.action, cfg.actionOf), so a rule or a switch that names it counts
  const sp = cfg.action ? speedFor(actor, useFactsOf(actor, [...(actor?.items ?? [])].find(i => i.type === "action" && actionSlugOf(i) === cfg.action) ?? null, { traits: cfg.actionOf ?? [], name: cfg.action })) : null, vars = sp === null ? null : { speed: sp, walk: sp, move: sp };
  const raw = cfg.distanceExpr ? evalExpr(cfg.distanceExpr, actor, vars) : (num(cfg.distance) || 1);
  // When you move with an Action you can't move more than your current Speed, unless an ability says otherwise (a tag with |uncapped:yes). Forced Movement doesn't use your Speed.
  if (cfg.uncapped || !raw || !["advance", "evade", "charge"].includes(cfg.kind)) return raw;
  const speed = evalExpr("speed", actor, vars);
  return Number.isFinite(speed) ? Math.min(raw, Math.max(0, speed)) : raw;
}

/**
 * Who moves when a free Advance, Evade or Charge button is clicked:
 *  - an Action on its user (Distance: Self) or a button with |who:self: the selected token, otherwise the creature that used the Action;
 *  - any other Action: the target of the Action (a selected token that is a target comes first), otherwise the selected token.
 */
export function moverToken(ctx, cfg = {}) {
  const f = ctx?.message?.getFlag("twod12", "action");
  const targets = (f?.targets ?? []).map(t => { try { return fromUuidSync(t.uuid)?.object; } catch (e) { return null; } }).filter(Boolean);
  const selected = canvas.tokens.controlled.filter(t => t.actor?.isOwner);
  // v0.0.582 (the Self trait removed): the button of an Action on its user (Distance: Self, the card's flag) moves its user, or one written |who:self
  const self = cfg.who === "self" || !!f?.self;
  // Self: the creature that used the Action (the selected token). Otherwise: the target of the Action (the ally of a Lay On Hands).
  if (self) return ctx?.token ?? (selected.length === 1 ? selected[0] : tokenOf(contextActor(ctx)));
  // v0.0.226 (Lucas: Rolling Shot's Evade moved the targeted ally): an Evade and a Charge are always made by the creature that used the Action.
  if (["evade", "charge"].includes(cfg.kind)) return ctx?.token ?? tokenOf(contextActor(ctx)) ?? (selected.length === 1 ? selected[0] : null);
  // Advance, Evade and Charge are made willingly: an enemy target never moves because of an Action used on it (that is Forced Movement), so the creature that used the Action moves, or an ally that is a target (a buff).
  if (["advance", "evade", "charge"].includes(cfg.kind)) {
    const user = ctx?.token ?? tokenOf(contextActor(ctx)) ?? (selected.length === 1 ? selected[0] : null);   // the creature that used the Action
    const allies = targets.filter(t => user && t.id !== user.id && t.document?.disposition === user.document?.disposition && t.document?.disposition !== 0);
    return allies.find(t => selected.some(x => x.id === t.id)) ?? (allies.length === 1 ? allies[0] : user);
  }
  const pickedTarget = selected.find(s => targets.some(t => t.id === s.id));
  if (pickedTarget) return pickedTarget;
  if (targets.length === 1) return targets[0];
  if (selected.length === 1) return selected[0];
  return tokenOf(contextActor(ctx));
}

/* ------------------------------------------------------------------ Difficult Terrain in Foundry's own movement cost (the ruler shows 2 for it) */
/** True when Foundry's own movement cost counts what this system adds (Darkness, unwilling creatures' squares): then the ruler and the measured cost already include it. */
export let rulerCountsDifficult = false;

/** The squares to add to what Foundry measured. foundryCounted: its cost is more than the distance (regions of Difficult Terrain). If its cost function is ours, it has counted everything. */
export function extraCost(way, foundryCounted, countsAll = rulerCountsDifficult) { return extraCostOf(way, foundryCounted, countsAll); }

const squareOf = o => ({ i: Math.round(o?.i ?? 0), j: Math.round(o?.j ?? 0) });
/** v0.0.345: how many squares a grid square (its top left {i, j}) is from a token's square, as the Movement limits measure (top left to top left). */
const limitSquares = (cell, tok) => { const sq = squareOf(cell), p = canvas.grid.getTopLeftPoint({ i: sq.i, j: sq.j }); return measureSquares(p, { x: tok.document.x, y: tok.document.y }); };

/** v0.0.791: the token's current movement mode (Foundry's movement action) is one it is clumsy in. */
const clumsyMove = doc => { try { return clumsyIn(doc?.movementAction ?? "walk", rulesOfType(doc?.actor, "limits").map(x => x.rule.movementMode).filter(Boolean)); } catch (e) { return false; } };
/** Pure (v0.0.938; book, Chapter 3, Climbing): are a climbing creature's Actions Doomed? mode: its movement mode; rows: its movementMode limits. */
export const climbDooms = (mode, rows = []) => mode === "climb" && !(rows ?? []).some(r => r?.mode === "climb" && r.is === "native");
/** v0.0.938: this creature climbs now (its token's movement mode, as Solid Ground reads it) and isn't native to it. */
export function climbDoom(actor) {
  const td = actor?.token ?? actor?.getActiveTokens?.()[0]?.document ?? null;
  if (td?.movementAction !== "climb") return false;
  return climbDooms("climb", rulesOfType(actor, "limits").map(x => x.rule.movementMode).filter(Boolean));
}
/** v0.0.599: this system's measure of a piece of movement (top-left points): { distance, cost } in the grid's units, every step priced by hardStep (v0.1.1: without what a dragged creature costs, which planMove adds). */
export function ownLeg(doc, pts) {
  try {
    const r = canvas.grid.measurePath(pts.map(p => ({ x: p.x, y: p.y })), { cost: (from, to, distance) => hardStep(doc, to, distance, distance, from, null, false) });
    return { distance: num(r?.distance), cost: num(r?.cost) };
  } catch (e) { return { distance: 0, cost: 0 }; }
}
/**
 * v0.1.25 (Lucas: Move back gives back what the squares cost): the squares a path (top-left points) costs an Advance, as planMove prices one: its
 * length, its Difficult Terrain (not with `ignoring`: a Crawl), the creatures dragged, the turn's diagonal count before it (par). 0: not measured.
 */
export function pathCost(doc, pts, { par = 0, ignoring = false } = {}) {
  if (!(pts?.length > 1)) return 0;
  const own = ownLeg(doc, pts), base = legSquares({ ownDist: own.distance, ownCost: own.cost, unit: gridUnit(), ignoring }).squares;
  if (!(base > 0)) return 0;
  let drag = 0; try { drag = moverOf(doc).drag * (pts.length - 1); } catch (e) { drag = 0; }
  return Math.round((base + drag + diagonalStep(par, diagonalsOn(pts)).extra) * 100) / 100;
}
/** v0.0.599: the Foundry regions that are Difficult Terrain (the movement area reads the same ones, showRange). */
const dtRegions = () => { try { return (canvas.regions?.placeables ?? []).filter(r => r.document.behaviors?.some(x => ["difficultTerrain", "modifyMovementCost"].includes(x.type) && !x.disabled)); } catch (e) { return []; } };
const bigMode = new Map();   // v0.0.468: a token id -> how Foundry gives a big token's steps ("tl" or "center"), read from a drag's first step
/**
 * A step into a square that is Difficult Terrain for the token (Darkness its Sight can't see in, an ally's or a Down creature's square, a Zone's, a
 * "closer to the source" Movement limit) costs 1 more than it would (v0.0.533, Lucas, 2026-11-27; book, Chapter 3: "Each square of Difficult Terrain
 * counts 1 more than it would normally count: 2 for a square, 3 for a second diagonal"; it was double). Once a step, however many things make the
 * square Difficult Terrain; v0.0.885: Foundry's own multiplied price (a second diagonal at 4) gives way to it. Pure: hardStepCost.
 */
function hardStep(doc, to, step, cost, from = null, shown = null, withDrag = true) {
  try {
    if (!doc?.actor || !to) return cost;
    const m = moverOf(doc);
    if (!withDrag) m.drag = 0;
    if (m.ignoring && !m.drag) return Number.isFinite(step) && step > 0 ? step : cost;   // (Cut Through, a Crawl) nothing costs extra; Cuir Bouilli's Evade pays (its first square is taken off by planMove, v0.0.831)
    // v0.0.453 assumed Foundry gives the square of the token's CENTER; v0.0.468 (Lucas, checklist v0.0.467: a Large token still paid nothing on the
    // ruler) reads it from the drag itself: its first step starts where the token stands, at its top-left square or at its center square, and that
    // tells how every step of this drag is given (remembered for the token; until then, the center)
    const w = Math.max(1, Math.round(doc.width ?? 1)), h = Math.max(1, Math.round(doc.height ?? 1)), c0 = squareOf(to);
    let mode = "center";
    if (w > 1 || h > 1) {
      const tl0 = cellAt({ x: (doc.x ?? 0) + 2, y: (doc.y ?? 0) + 2 }), ce0 = { i: tl0.i + Math.floor(h / 2), j: tl0.j + Math.floor(w / 2) }, f = from ? squareOf(from) : null;
      if (f && f.i === tl0.i && f.j === tl0.j) bigMode.set(doc.id, "tl");
      else if (f && f.i === ce0.i && f.j === ce0.j) bigMode.set(doc.id, "center");
      mode = bigMode.get(doc.id) ?? "center";
    }
    const shift = sq => (mode === "tl" ? { i: sq.i, j: sq.j } : { i: sq.i - Math.floor(h / 2), j: sq.j - Math.floor(w / 2) });
    const at = shift(c0);
    const cells = []; for (let di = 0; di < h; di++) for (let dj = 0; dj < w; dj++) cells.push({ i: at.i + di, j: at.j + dj });
    // v0.0.833: the rule is moverules.mjs's (squareHard, stepCostOf), the facts squaresFor's: Darkness its Sight can't see in (v0.0.459: Blinded
    // too), an ally's or a Down creature's square (batch 4; v0.0.589: an Evade pays nothing for an ally's; v0.0.709: a Tumble nothing for a
    // Bloodied enemy's), a step that breaks a "Difficult Terrain" Movement limit (v0.0.345, Frightened), a Zone's or an Aura's Difficult
    // Terrain (v0.0.327), a Difficult Terrain region (v0.0.599: where Foundry's own cost priced it, its price is kept, no stacking)
    const f0 = from ? squareOf(from) : null, was = f0 ? shift(f0) : null, sq = squaresFor(m, cells, { from: was, at, limits: moveLimitsOf(doc) });
    // v0.0.950 (Lucas, n831): Foundry's ruler shows Cuir Bouilli's first square free. Only what is shown (`shown`: this measurement's memory, new
    // when a path starts at the token): ownLeg prices it in full, and planMove takes the free square off once
    if (shown && m.firstFree) {
      const home = cellAt({ x: (doc.x ?? 0) + 2, y: (doc.y ?? 0) + 2 }), key = JSON.stringify([was, at]);
      if (was && was.i === home.i && was.j === home.j) shown.free = null;
      if (freeSquare(m, sq) && (shown.free ??= key) === key) return Number.isFinite(step) && step > 0 ? step : cost;
    }
    // v0.1.6 (Lucas, fight 2: the Ogre's 4 squares read 5): a big token takes only a refusal from Foundry's price; the regions are read here
    const big = (w > 1 || h > 1) && Number.isFinite(cost) && Number.isFinite(step) && step > 0;
    const out = stepCostOf(m, sq, step, big ? step : cost, globalThis.canvas?.grid?.distance || globalThis.canvas?.scene?.grid?.distance || 1);   // 1 square in the grid's units
    return rulerStep(out, () => ({ who: doc.name, ruler: !!shown, from: f0, to: c0, at, mode, step, foundry: cost, out, dark: sq.dark, zone: sq.zone, region: sq.region, limit: sq.limit, creatures: sq.creatures.length }));
  } catch (e) { return cost; }
}

/* v0.0.833 (the movement reorganization, step 8; foundry/move-audit.md T3): the facts moverules.mjs asks for, gathered in one place for the
   ruler's step (hardStep), the movement area and pathfinding (moveRulesFor) and the Charge's line (chargePath). */
/** The mover. c: its combatant (undefined: the one that holds the token in a started combat; null: none, its flags don't count). */
export function moverOf(doc, c = undefined) {
  if (c === undefined) { try { c = game.combat?.started ? (game.combat.combatants.find(x => x.tokenId === doc?.id) ?? null) : null; } catch (e) { c = null; } }
  const actor = doc?.actor, tm = terrainOf(c), ignoring = terrainFree(tm), advancing = c?.kind !== "evade" && isAdvance(moveState(c)), ignoreDt = ignoring || ignoresDtAlways(actor) || (advancing && advanceFree(actor)), tumbling = !!c?.getFlag?.(F, "passEnemies");
  let allDiff = false;
  try { allDiff = !ignoreDt && (rulesOfType(actor, "limits").some(x => x.rule.allTerrainDifficult) || clumsyMove(doc)); } catch (e) { allDiff = false; }   // v0.0.791: a clumsy mode
  const m = { doc, tm, ignoring, ignoreDt, allDiff, evading: num(c?.getFlag?.(F, "evadeMove")) > 0 || c?.kind === "evade", tumbling, passing: tm === "all" || tumbling,
    first: terrainFirst(tm), firstFree: tm === "firstFree", senses: sightSenses(actor), regions: dtRegions(), elevation: doc?.elevation ?? 0, others: null };
  m.dragged = c?.getFlag?.(F, "dragging") ? draggedBy(c) : []; m.drag = m.dragged.length;   // v0.1.1
  // the creatures whose space is Difficult Terrain or blocks, with their squares (read once a mover)
  m.creatures = () => (m.others ??= (canvas.tokens?.placeables ?? []).filter(t => t.document?.id !== doc?.id && t.actor && !t.document?.hidden).map(t => ({ t, way: wayKind(t, doc) })).filter(o => o.way === "dt")
    .map(o => ({ way: "dt", unwilling: unwillingTo(o.t, doc), down: downTok(o.t), bloodied: !!o.t.actor?.system?.bloodied, at: new Set(tokenCells(o.t).map(x => `${x.i},${x.j}`)) })));
  return m;
}
/**
 * The squares a step enters, as moverules.mjs reads them; each fact is read only when the rule asks for it. cells: the squares; from, at: the
 * top-left squares the step leaves and reaches (a Movement limit is judged by the step); limits: the mover's Movement limits; noCreatures: the
 * squares are its own (a creature's space is never its own Difficult Terrain).
 */
export function squaresFor(m, cells, { from = null, at = null, limits = [], noCreatures = false } = {}) {
  const center = c => canvas.grid.getCenterPoint(c);
  return {
    get dark() { try { return cells.some(c => seenLight(lightAt(center(c), m.elevation), m.senses) === "dark"); } catch (e) { return false; } },
    get zone() { return areaDifficult(m.doc, cells); },
    get region() { return m.regions.length > 0 && cells.some(c => { const p = center(c); return m.regions.some(r => regionHasPoint(r.document, p, m.elevation)); }); },
    get limit() { return !!from && !!at && limits.some(l => l.how === "difficult" && moveLimitBreaks(l.dir, limitSquares(from, l.token), limitSquares(at, l.token))); },
    get creatures() { return noCreatures ? [] : m.creatures().filter(o => cells.some(c => o.at.has(`${c.i},${c.j}`))); }
  };
}

/**
 * A cost function of Foundry takes one of two shapes: (from, to, distance, segment) for a path, or (baseCost, from, to, distance, segment) for a movement action,
 * where baseCost is what the terrain already cost. Either way this adds this system's Difficult Terrain to what it returns.
 */
const hardCost = (base, doc, shown = {}) => (...a) => {
  const action = typeof a[0] === "number", from = a[action ? 1 : 0], to = a[action ? 2 : 1], step = a[action ? 3 : 2];
  const cost = typeof base === "function" ? base(...a) : (action ? a[0] : step);
  return hardStep(doc, to, step, cost, from, shown);
};
const HINTS = /cost|terrain|difficult|measure|waypoint|label|ruler/i;
const protoNames = (start, re) => {
  const out = new Set();
  for (let p = start; p && p !== Object.prototype; p = Object.getPrototypeOf(p))
    for (const n of Object.getOwnPropertyNames(p)) if (re.test(n) && typeof Object.getOwnPropertyDescriptor(p, n)?.value === "function") out.add(n);
  return [...out];
};

/**
 * Put a cost function on a movement action. Two ways, in order: plain assignment, then defining the property (an older Foundry of Lucas's held
 * it read-only). v0.0.841: three more went (a copy of the action, of the actions, of the movement settings in their place): Lucas's `rulerInfo`
 * line on Foundry 14.368 shows every action holding ours. That line read "already", so which of the two took is not known yet: rulerInfo now
 * names it (firstHow), and the one not used can go. Returns "assigned", "defined", or "" when the action is locked (rulerInfo then says so).
 */
const firstHow = new Map();   // an action's label -> how its cost function was put there
function adoptCostFunction(name, wrapped) {
  const cfg = CONFIG.Token?.movement?.actions?.[name], took = () => CONFIG.Token?.movement?.actions?.[name]?.getCostFunction === wrapped;
  try { cfg.getCostFunction = wrapped; if (took()) return "assigned"; } catch (e) { /* read-only */ }
  try { Object.defineProperty(cfg, "getCostFunction", { value: wrapped, writable: true, configurable: true, enumerable: true }); if (took()) return "defined"; } catch (e) { /* locked */ }
  return "";
}

/**
 * Make Difficult Terrain of this system part of the movement cost that Foundry measures, so its ruler shows 2 for a dark square or an enemy's square.
 * One place (v0.0.841): the cost function of each movement action (CONFIG.Token.movement.actions.*.getCostFunction), which is the one V14's ruler
 * and its measured path call. Before, a Token or TokenDocument method whose name ends in "CostFunction" was wrapped too: on 14.368 that was
 * Token#_getMovementCostFunction, which builds its cost from the actions' (so V13's source reads; 14.368's was not read from here): a step
 * was then priced twice, and the second time changed nothing. If a ruler ever stops counting Difficult Terrain, `game.twod12.rulerInfo()`.
 * If an action is locked, nothing changes for it (the cost is added when the move is made). Returns { installed, how, failed, candidates, hints }.
 */
const OWN_PRICED = ["climb", "swim", "burrow"];   // v0.0.880: the movement actions our rules price (fxrules.mjs MOVE_MODES, without walk and fly)
export function installDarknessCost() {
  const installed = [], how = {}, failed = {}, candidates = [], hints = {};
  try {
    const actions = CONFIG?.Token?.movement?.actions ?? {};
    for (const name of Object.keys(actions)) {
      try {
        const cfg = CONFIG.Token.movement.actions[name];
        if (!cfg || typeof cfg !== "object" || cfg.teleport) continue;   // a teleport has no path to be hard
        const label = `actions.${name}.getCostFunction`, had = typeof cfg.getCostFunction === "function";
        if (had) candidates.push(label);
        if (cfg.getCostFunction?.twod12Hard) { installed.push(label); how[label] = firstHow.get(label) ?? "already"; continue; }   // v0.0.841: rulerInfo names the way it took at the start
        // v0.0.880 (Lucas, rules-climb-cost: "the foundry drag ruler calculation still showed as if it was difficult terrain"): Foundry's own price
        // of climbing, swimming and burrowing is left out; our rule prices them (a mode the creature is clumsy in: every square is Difficult Terrain)
        const orig = had && !OWN_PRICED.includes(name) ? cfg.getCostFunction : null;
        const wrapped = function (token, options) {   // an action without a cost function gets one that only adds the Difficult Terrain
          const base = orig ? orig.call(this ?? cfg, token, options) : null;
          return hardCost(typeof base === "function" ? base : null, token?.document ?? token);
        };
        wrapped.twod12Hard = true;
        const result = adoptCostFunction(name, wrapped);
        if (result) { installed.push(label); how[label] = result; firstHow.set(label, result); } else failed[label] = "the action is locked (assigning and defining both failed)";
      } catch (e) { failed[`actions.${name}`] = String(e?.message ?? e); }
    }
  } catch (e) { console.warn("twod12 | Difficult Terrain cost", e); }
  // v0.0.896 (Lucas's rulerInfo, 2026-12-21: every movement action frozen on his Foundry, so the ruler counted no Difficult Terrain): when an
  // action is locked, the Token's own cost function (Token#_getMovementCostFunction, the one its ruler and measured path ask for) adds this
  // system's Difficult Terrain instead. Only then: where the actions took it, wrapping the Token too would price a step twice (v0.0.841).
  let tokenWrap = "";
  if (Object.keys(failed).length) {
    try {
      const T = CONFIG?.Token?.objectClass?.prototype, label = "Token#_getMovementCostFunction";
      if (T?._getMovementCostFunction?.twod12Hard) tokenWrap = "already";
      else if (typeof T?._getMovementCostFunction === "function") {
        const orig = T._getMovementCostFunction;
        const wrapped = function (...args) { const base = orig.apply(this, args); return hardCost(typeof base === "function" ? base : null, this?.document); };
        wrapped.twod12Hard = true;
        T._getMovementCostFunction = wrapped;
        if (T._getMovementCostFunction === wrapped) tokenWrap = "wrapped";
      }
      if (tokenWrap) { installed.push(label); how[label] = tokenWrap; }
    } catch (e) { failed["Token#_getMovementCostFunction"] = String(e?.message ?? e); }
  }
  if (!installed.length) {   // what is there to look at, for the developer
    try {
      hints.movementKeys = Object.keys(CONFIG?.Token?.movement ?? {});
      hints.actionKeys = Object.keys(CONFIG?.Token?.movement?.actions?.walk ?? {});
      hints.walkFrozen = Object.isFrozen(CONFIG?.Token?.movement?.actions?.walk ?? {});
      hints.actionsFrozen = Object.isFrozen(CONFIG?.Token?.movement?.actions ?? {});
      hints.movementFrozen = Object.isFrozen(CONFIG?.Token?.movement ?? {});
      hints.TokenDocument = protoNames(CONFIG?.Token?.documentClass?.prototype, HINTS);
      hints.Token = protoNames(CONFIG?.Token?.objectClass?.prototype, HINTS);
      hints.TokenRuler = protoNames(CONFIG?.Token?.rulerClass?.prototype, HINTS);
      hints.rulerClass = CONFIG?.Token?.rulerClass?.name ?? null;
    } catch (e) { hints.error = String(e?.message ?? e); }
  }
  // v0.0.841: counted only when every action took it. One locked action would leave its steps unpriced on the ruler while the payment trusted it.
  // v0.0.896: or the Token's cost function took it for all of them
  rulerCountsDifficult = (installed.length > 0 && !Object.keys(failed).length) || !!tokenWrap;
  return { installed, how, failed, candidates, hints };
}

/** What the Difficult Terrain cost found in this Foundry (for the console). */
export function rulerInfo() {
  const info = { countsDifficult: rulerCountsDifficult, ...installDarknessCost() };
  console.log("twod12 | ruler " + JSON.stringify(info));
  const locked = Object.keys(info.failed);
  ui.notifications.info(
    info.countsDifficult
      ? `Difficult Terrain is part of Foundry's movement cost (${info.installed.map(n => `${n}: ${info.how[n]}`).join("; ")}): the ruler counts it.`
      : locked.length && !info.countsDifficult
        ? `Foundry locked the cost of ${locked.join(", ")}, so the ruler is not trusted for Difficult Terrain (the cost is added when the move is made). Copy the console line that starts with "twod12 | ruler" and send it to the developer.`
        : "Foundry's movement cost function was not found, so the ruler does not count Darkness or enemies' squares (the cost is added when the move is made). Copy the console line that starts with \"twod12 | ruler\" and send it to the developer."
  );
  return info;
}


/**
 * Solid corners for a creature's own movement (Advance, Evade, Charge) are a world setting, off by default (v0.0.171): Foundry's own movement already
 * refuses those diagonals, so the check only matters with Unrestricted movement. Forced Movement and Reposition always check them (Foundry doesn't).
 */
export const ownCorners = () => { try { return !!game.settings.get(F, "ownMoveCorners"); } catch (e) { return false; } };
const ownSolid = () => (ownCorners() ? solidCorner : () => false);

/**
 * The core rework batch 4 (Lucas, 2026-11-25; book, Chapter 3, Creatures in your way): an unwilling creature's space blocks your own movement; an ally's
 * (a willing creature's) space and a Down or dead creature's are Difficult Terrain. Pure on a token: "block" or "dt".
 */
// v0.0.520 (the cleanup audit, B1-063; book, Chapter 3, Creatures in your way): only an Unconscious or a dead creature is Difficult Terrain; one that
// is Down and still fighting (Desperate, Dying or Shattered and awake) holds its space like any other. An NPC at 0 is out of the fight (dead or
// Unconscious by Chapter 4's NPCs Going Down, which the GM decides).
// v0.0.525 (book, Chapter 3: an Unconscious creature is Difficult Terrain, a dead one doesn't affect movement): deadTok, a creature with the Dead status,
// or an NPC at 0 with no Unconscious status (Lucas: an NPC at 0 that isn't Unconscious counts as dead); downTok, an Unconscious one that isn't dead.
export const deadTok = t => { const a = t?.actor; return !!(t?.combatant?.defeated || a?.statuses?.has?.("dead") || (a?.type === "npc" && a?.system?.atZero && !a?.statuses?.has?.("unconscious"))); };
export const downTok = t => !deadTok(t) && !!t?.actor?.statuses?.has?.("unconscious");
/** v0.0.793 (Cuir Bouilli): "ignores Difficult Terrain" for every movement: not a rule that names an Action (read when that Action moves:
 *  grantFreeMove) nor the first-square option. */
export const ignoresDtAlways = actor => { try { return rulesOfType(actor, "limits").some(x => x.rule.ignoresDifficultTerrain && !x.rule.firstSquareOnly && !hasEventTerms(x.rule)); } catch (e) { return false; } };
/** v0.0.793 (the armor pass, P4; Milanese Harness): no enemy moves through this creature's space, even while it is Bloodied. */
export const blocksEnemies = actor => { try { return !!actor && rulesOfType(actor, "limits").some(x => x.rule.spaceBlocksEnemies); } catch (e) { return false; } };
/**
 * The Bestiary's rebuild (2026-11-25; the Grave Wisp's Drifting: "its own movement can pass through creatures' spaces (it can't end in one), and a
 * creature's space is never Difficult Terrain for it"): a Feature hook on the creature, { kind: "drift" } (a setting anyone can remove).
 */
export const canPassCreatures = actor => { try { return rulesOfType(actor, "limits").some(x => x.rule.passesThroughCreatures); } catch (e) { return false; } };
export const ignoresCreatureDt = actor => { try { return rulesOfType(actor, "limits").some(x => x.rule.creaturesNotDifficultTerrain); } catch (e) { return false; } };
export const isDrifting = actor => canPassCreatures(actor) || ignoresCreatureDt(actor);
const unwillingTo = (t, doc) => (t?.document?.disposition ?? 0) !== (doc?.disposition ?? 0);   // v0.0.582: the same test wayKind makes
export const wayKind = (t, doc) => creatureWay({ passCreatures: canPassCreatures(doc?.actor), noCreatureDt: ignoresCreatureDt(doc?.actor), unwilling: (t?.document?.disposition ?? 0) !== (doc?.disposition ?? 0), down: downTok(t), dead: deadTok(t), bloodied: !!t?.actor?.system?.bloodied && !blocksEnemies(t?.actor) });   // v0.0.535: a Bloodied creature's space
/** A creature whose space this mover can't pass through, for the diagonal between two of them (book, Chapter 3: a Bloodied enemy's space can be passed, so it
 *  doesn't block; the audit, R2-013); none for a mover that can pass creatures. The same test as the space itself (wayKind), as the map's area makes it. */
const blockerIn = (cell, doc) => { const t = creatureIn(cell, [doc.id]); return t && wayKind(t, doc) === "block" ? t : null; };

/** The system setting that lets the movement buttons work when there is no combat. */
export const movesOutsideCombat = () => { try { return !!game.settings.get(F, "moveOutsideCombat"); } catch (e) { return false; } };

let looseId = null;   // the token whose movement area (outside combat) is on the canvas
/** Outside combat: show the area the token can reach. Nothing is tracked or charged; the area goes away when the token moves, or with the Clear button. */
async function looseMove(token, n, kind, cfg) {
  const sq = `${n} square${n === 1 ? "" : "s"}`;
  const what = kind === "evade" ? `Evade up to ${sq}: no reactions, and not into or through Difficult Terrain`
    : kind === "charge" ? `Charge in a straight line, at least ${cfg.min || 3} and up to ${sq}, not through Difficult Terrain` : `Advance up to ${sq}`;
  showRange({ token: { object: token }, kind }, n);   // v0.0.224: kind, for the Evade area (no Difficult Terrain)
  looseId = token.document?.id ?? token.id;
  await post(`<b>${esc(token.name)}</b> can ${what}. Outside combat the movement is not tracked. <button type="button" class="endmove" data-twod12="clearMove"><i class="fa-solid fa-eraser"></i> Clear</button>`);
}

/** Take the movement area off the canvas. */
export function clearLooseMove() { clearRange(); looseId = null; }

/** v0.1.3: the Action a card's button or a movement belongs to (its chat card's Action), or null when unknown: actionUuidOf and actionNameOf read it. */
export function actionItemOf(ctx, actor = null) {
  if (ctx?.item?.uuid || ctx?.item?.name) return ctx.item;
  const f = ctx?.message?.getFlag?.(F, "action");
  if (!f?.itemId) return null;
  try { const a = (f.actorUuid ? fromUuidSync(f.actorUuid) : null) ?? actor; return (a?.actor ?? a)?.items?.get?.(f.itemId) ?? null; } catch (e) { return null; }
}
/** v0.0.592 (R8): the uuid of the Action a card's button belongs to (its name opens its card); "" when unknown. */
export const actionUuidOf = (ctx, actor = null) => String(actionItemOf(ctx, actor)?.uuid ?? "");
/** v0.0.591 (the Situational tab, R1 / P29 A): the name of the Action a movement comes from (its chat card's Action), "" when none is known. */
export const actionNameOf = (ctx, actor = null) => String(actionItemOf(ctx, actor)?.name ?? "");

/**
 * v0.0.602 (playtest 22: "stow after Evade Error: The Actor ... does not exist in actors"): the actor a stow prompt is for, or null when it is gone.
 * An unlinked token's own (synthetic) actor first, while the token is still on its scene; else the world actor, only while game.actors still has it.
 */
export function stowActorOf(c, actors = globalThis.game?.actors) {
  const tok = c?.token ?? null;
  if (tok && !tok.actorLink) {
    const scene = tok.parent ?? null;
    const onScene = !scene?.tokens?.has || scene.tokens.has(tok.id);
    return onScene ? (tok.actor ?? null) : null;
  }
  const id = tok?.actorId ?? c?.actorId ?? c?.actor?.id ?? null;
  if (!id) return null;
  if (actors?.has) return actors.has(id) ? (actors.get(id) ?? null) : null;
  return c?.actor ?? null;
}
const goneDoc = e => /does not exist/i.test(String(e?.message ?? e));
/** Offer to stow the weapon drawn by the Action's Setup once its Evade finishes (or End movement is clicked). */
async function promptStowAfter(c) {
  const stow = c?.getFlag?.(F, "stowAfter");
  if (!stow?.weaponId) return;
  try { await c.unsetFlag(F, "stowAfter"); } catch (e) { /* already gone */ }
  let actor = null;
  try { actor = stowActorOf(c); } catch (e) { actor = null; }
  if (!actor) return;   // the token or the actor is gone: nothing to stow, quietly
  try { await stowPrompt(actor, stow); } catch (e) { if (!goneDoc(e)) throw e; }
}
async function stowPrompt(actor, stow) {
  const w = actor.items?.get?.(stow.weaponId);
  if (!w || !w.system?.wielded) return;
  const { pickBar } = await import("./pickbar.mjs");
  // v0.0.591 (the Situational tab, R1 / P29 A, R11 / P7 C): the Action's name the title; no way-out button ("Keep in hand" is the no)
  const pick = await pickBar({ icon: "fa-hand", text: `${stow.source ? `<b>${esc(stow.source)}</b>: ` : ""}Stow ${esc(w.name)} (drawn with Setup)?`, options: [{ id: "stow", label: `Stow ${w.name}` }, { id: "keep", label: "Keep in hand" }], cancel: false });
  if (pick !== "stow") return;
  const { weaponMove } = await import("./loadout.mjs");
  await w.update(weaponMove("worn"));
  // v0.0.732 (Lucas: "Keep 'Skips' only"): no narration line
}

/**
 * v0.0.525 (B2-014): the normal Range a Charge stops at, and the weapon (or NPC Basic attack) it is for: { normal, label, use }. v0.0.532 (playtest
 * 11): Melee ways only; the pick bar only when two Melee ways differ in Range (Cancel or Escape: the first way); use: the weapon (or the NPC's Basic
 * attack) the granted Basic Attack (1A) is made with (chargeUseWeapon), so it is not asked again. The creature's Reach when nothing is read.
 */
async function chargeStopRange(actor) {
  const reach = Math.max(1, num(actor?.system?.reach) || 1);
  try {
    const { chargeAttacks, chargeNeedsPick, chargeNpcAttacks, chargeUseWeapon } = await import("./weaponrange.mjs"), { weaponsFor } = await import("./fists.mjs");
    const ba = { getFlag: (s, k) => (k === "basic" ? "basicWeaponAttack" : undefined), system: {} };
    const list = chargeAttacks({ weapons: weaponsFor(actor, ba), npcAttacks: chargeNpcAttacks(actor), reach });   // v0.0.530: an NPC's Basic attacks only
    if (!list.length) return { normal: reach, label: "", use: {} };
    let pick = list[0];
    if (chargeNeedsPick(list)) {
      const { pickBar } = await import("./pickbar.mjs");
      const id = await pickBar({ icon: "fa-person-running-fast", text: `<b>Charge</b>: Which Melee weapon do you attack with? The Charge stops where the target is within its Range, and its Basic Attack (1A) is made with it.`, options: list.map(x => ({ id: x.key, label: `${x.label} (Range ${x.normal})` })) });
      pick = list.find(x => x.key === id) ?? list[0];
    }
    return { ...pick, use: chargeUseWeapon(list, pick) };
  } catch (e) { console.warn("twod12 | the Charge's weapon", e); return { normal: reach, label: "", use: {} }; }
}

/**
 * v0.0.793 (the armor pass; Cuir Bouilli: "your Evade Action can enter Difficult Terrain [...] the first square of it costs no extra movement. Other
 * Evades can't"): the terrain flag of a movement an Action starts, from its user's `limits` ignoresDifficultTerrain rules that name an Action (their
 * `when` tested with that Action's use, U1): "dt" (Difficult Terrain costs nothing extra), "dt1" (the first square only; then "dt0": it can still
 * enter Difficult Terrain at its cost), "" none. A rule with no Action term is read standing (ignoresDtAlways).
 */
export function actionTerrain(actor, name, item = null) {   // item (v0.1.3): the Action, for a rule about its traits, its Path... (none: only its name is known)
  if (!actor || !name) return "";
  let f = null, out = "";
  try {
    for (const { rule: r, effect: e } of rulesOfType(actor, "limits")) {
      if (!r.ignoresDifficultTerrain || !hasEventTerms(r)) continue;
      if (!ruleHolds(r, f ??= useFactsOf(actor, item, { name }), e)) continue;
      if (!r.firstSquareOnly) return "dt";
      out = "dt1";
    }
  } catch (e) { return ""; }
  return out;
}
/** The audit, F2-006 (Light Step): its Advances ignore Difficult Terrain, also one inside another Action. Read as it moves, never held on the movement. */
const advanceFree = actor => actionTerrain(actor, "advance") === "dt";
/** v0.0.876 (E9, Crooked Step; Lucas, 2026-12-19: "The first Move action on their turn, they must use 1 extra AP or they fall prone after the first
 *  square and their Action ends"): a `changesAction` toll this Move Action's movement owes (hooks.mjs tollFor) is asked on the bottom bar: pay its AP,
 *  or move its squares and then gain its Effect (the combatant's flag tollFall, read by payMovement). Without the AP, no question. Stamped once asked.
 *  Returns { cap } (null: paid or no toll; a number: the squares it may move) or null when the bar is cancelled. */
async function tollAsk(c, actor, a) {
  const t = c ? tollFor(actor, a) : null;
  if (!t) return { cap: null };
  const need = t.rule.ap ?? 1, sq = t.rule.orSquares ?? 1, fx = t.rule.orEffect?.name || "an Effect", ap = getAP(c);
  let pay = false;
  if (ap >= need) {
    const { pickBar } = await import("./pickbar.mjs");
    const k = await pickBar({ icon: "fa-person-falling", text: `<b>${esc(t.name)}</b>: ${esc(actor.name)} pays ${need} more AP, or moves ${sq} square${sq === 1 ? "" : "s"}, then gains ${esc(fx)} and the Action ends.`,
      options: [{ id: "pay", label: `Pay ${need} AP` }, { id: "fall", label: `Move ${sq}, then ${fx}` }] });
    if (!k) return null;
    pay = k === "pay";
  }
  if (t.key) await (await import("./once.mjs")).writeOnce(actor, { [t.key]: { at: t.now } });
  if (pay) { await setAP(c, Math.max(0, ap - need), `${t.name}: ${need} more AP`); return { cap: null }; }
  await c.update({ [`flags.${F}.tollFall`]: { effect: t.rule.orEffect ?? null, name: t.name } });
  return { cap: sq };
}
/** v0.0.876 (E9): a refused toll's end: the movement ends (the Action with it) and the creature gains the toll's Effect. */
async function tollFall(c) {
  const tf = c?.getFlag?.(F, "tollFall");
  if (!tf) return;
  await endMoveState(c, "ended");
  if (tf.effect?.uuid && c.actor) { try { const { applyEffects } = await import("./effects.mjs"); await applyEffects([tf.effect.uuid], [c.actor.uuid], null); } catch (e) { console.warn("twod12 | toll", e); } }
}
/** v0.0.876 (E9): a drag the toll refuses (pure): one that starts a Move Action (it spends AP) while a toll is due (asked through Advance, not a drag),
 *  or one that goes beyond the squares of a refused toll. */
export const tollRefusesDrag = ({ spent, useEvade, due, falling }) => (!!spent && !useEvade && (due || falling));
async function grantFreeMove(cfg, ctx, kind = "walk") {
  const token = moverToken(ctx, cfg);
  const actor = token?.actor ?? contextActor(ctx), combat = game.combat;
  const c = token ? (combat?.combatants.find(x => x.tokenId === token.id) ?? combatantOf(actor, combat)) : combatantOf(actor, combat);
  const inCombat = !!c && !!combat?.started;
  if (!inCombat && !movesOutsideCombat()) return refuse(`${token?.name ?? actor?.name ?? "That creature"} is not in a combat that has started, so their free movement can't be tracked. (The GM can allow it outside combat in the system settings.)`);
  if (!inCombat && !token) return refuse("Select a token to show where they can move.");
  if (hasCore(actor, "forcedMoveLock") || rulesOfType(actor, "limits").some(x => x.rule.cantWillinglyMove)) return refuse(`${actor.name} is Immobilized and can't move.`);
  if (kind === "evade" && hasCore(actor, "lowPosture")) return refuse(`${actor.name} is Prone and can't Evade.`);
  // v0.0.411 (pack F3, Fleet: hooks.mjs evadeMore): each Evade of the creature moves it 1 more square (beyond its Speed: the ability says so)
  let fleet = 0;
  if (kind === "evade") { try { const { evadeBonus } = await import("./hooks.mjs"); fleet = evadeBonus(actor); } catch (e) { fleet = 0; } }
  let n = moveDistance(cfg, actor) + (fleet && moveDistance(cfg, actor) > 0 ? fleet : 0);
  if (!n && moveDistance({ ...cfg, uncapped: true }, actor) > 0) return refuse(`${actor.name} has Speed 0 and can't move.`);   // the distance is fine, but the cap (your Speed) leaves nothing
  if (!n) return refuse(`Could not work out the distance "${cfg.distanceExpr}".`);
  if (!inCombat) { await looseMove(token, n, kind, cfg); return true; }
  const key = kind === "evade" ? "evadeMove" : "freeMove";
  // v0.0.876 (E9): a toll on this Move Action's movement (Crooked Step): paid, or the movement is cut to its squares and the creature falls after them
  if (kind !== "evade" && n > 0) {
    const tl = await tollAsk(c, actor, { traits: ["move"], basicKey: cfg.kind === "charge" ? "charge" : "advance" });
    if (!tl) return false;
    if (tl.cap !== null) n = Math.min(n, tl.cap);
    if (!n) { await tollFall(c); return true; }
  }
  if (kind !== "evade") newMoveAction(c.id);   // v0.0.274: a Move Action's movement (Advance, Charge, Crawl): a new one for the Reactions
  const fAct = ctx?.message?.getFlag?.(F, "action");
  // v0.0.591 (the Situational tab, R1 / P29 A): the Action's name, the free movement's title (and the stow question's)
  const actName = actionNameOf(ctx, actor);
  let noFar = null, lineTo = "", noFarFlag = null, lineFlag = null, lineTok = null;
  if (cfg.noFarther === "target" && token) {
    const tRef = (ctx?.targets ?? fAct?.targets ?? [])[0];
    let tgtTok = null;
    try { const d = tRef?.uuid ? fromUuidSync(tRef.uuid) : null; tgtTok = d?.object ?? d?.getActiveTokens?.()[0] ?? null; } catch (e) { tgtTok = null; }
    tgtTok ??= [...(game.user.targets ?? [])].find(t => t.id !== token.id) ?? null;
    if (tgtTok) {
      const maxDist = Math.round(tokenDistance(token, tgtTok));
      noFarFlag = { targetId: tgtTok.id, targetName: tgtTok.name, maxDist };
      noFar = { name: tgtTok.name, dist: maxDist };
    }
  }
  // v0.0.588 (Lay On Hands): @Move[...|line:target]: the movement goes in a straight line from where it starts toward its target
  if (cfg.line && token) {
    // v0.0.727 (Lucas, shove-follow: "It isnt triggering the straight line"): a token id names the target (Shove's Follow); an empty list of
    // targets on the chip no longer hides the card's own (?? kept [])
    const tRef = [ctx?.targets, fAct?.targets].find(l => l?.length)?.[0];
    let tgtTok = cfg.line !== "target" ? (canvas.tokens?.get?.(cfg.line) ?? null) : null;
    if (!tgtTok && cfg.line === "target") { try { const d = tRef?.uuid ? fromUuidSync(tRef.uuid) : null; tgtTok = d?.object ?? d?.getActiveTokens?.()[0] ?? null; } catch (e) { tgtTok = null; } }
    if (cfg.line === "target") tgtTok ??= [...(game.user.targets ?? [])].find(t => t.id !== token.id) ?? null;
    trace("move", { op: "lineTo", who: token.name, line: cfg.line, target: tgtTok?.name ?? "" });
    if (tgtTok) { lineFlag = { targetId: tgtTok.id, targetName: tgtTok.name, x: token.document.x, y: token.document.y }; lineTo = tgtTok.name; lineTok = tgtTok; }
  }
  // v0.0.831 (movestate.mjs grantUpdate): all a granted movement sets, in one update (it was up to eight writes, each one a round trip the next
  // drag could fall between). Its squares (an Evade's or free ones); off its turn (a Reaction, v0.0.421: tracked during this turn only) its diagonals
  // start from 0 (v0.0.532; book, Chapter 3); the terrain flag (true: Cut Through; v0.0.528 "dt": a Crawl; v0.0.793 Cuir Bouilli's, from its rules);
  // Tumble's passEnemies; Sneak (v0.0.513: Hide holds during this movement, hide.mjs; v0.0.726: another movement after a Sneak is not one); the
  // weapon to stow after; the "no farther" target; the straight line's target
  const offTurn = combat?.combatant?.id !== c.id;
  await c.update(grantUpdate({ kind, had: c.getFlag(F, key), n, offTurn, stamp: offTurn ? turnStamp(combat) : null,
    terrain: cfg.ignoreTerrain ? (cfg.ignoreTerrain === "dt" ? "dt" : true) : kind === "walk" && advanceFree(actor) ? "" : actionTerrain(actor, actName, actionItemOf(ctx, actor)),   // "dt" on the movement says Crawl
    passEnemies: !!cfg.passEnemies, sneak: !!cfg.sneak, wasSneaking: !!c.getFlag(F, "sneaking"),
    stowAfter: cfg.stow && fAct?.drawnWeaponId ? { weaponId: fAct.drawnWeaponId, source: actName } : null, noFarther: noFarFlag, lineTo: lineFlag }));
  // v0.0.613 (book, Chapter 3, Trail; Cinder Stride): @Move[advance|...|trail:<Effect>]: the squares this movement leaves become that Effect's Zone
  if (cfg.trail && token && kind !== "evade" && kind !== "charge") { try { await (await import("./trail.mjs")).armTrail(c, token, { fx: cfg.trail, name: actName, actUuid: actionUuidOf(ctx, actor), echo: ctx?.message?.getFlag?.(F, "action")?.echo, safe: ctx?.message?.getFlag?.(F, "action")?.safe }); } catch (e) { console.warn("twod12 | Trail", e); } }
  // v0.0.727 (Lucas, shove-follow): a chip's straight line uses the straight-line picker (as Lay On Hands' Setup, v0.0.714), not a free drag;
  // the free squares it doesn't use end with it
  if (lineTok && kind === "walk" && globalThis.canvas?.ready) {
    const ok = await pickStraightLine(actor, token, { max: n, target: lineTok, title: actName || "Advance" });
    await endMoveFor(c.id);
    return ok !== false;
  }
  if (kind === "charge") {
    // v0.0.219 (Lucas): giving up a Charge before it moves refunds the AP its Action cost (from its card).
    const f = fAct;
    // v0.0.224 (Lucas, playtest 3): a Charge targets a creature (the card's target, else the one targeted now): its line goes toward it.
    const tUuid = f?.targets?.[0]?.uuid ?? "", targetId = String(tUuid).split(".").pop() || ([...game.user.targets].find(t => t.id !== token?.id)?.id ?? "");
    // v0.0.525 (the cleanup audit, B2-014; book, Charge): it stops where the target is within the normal Range of the weapon it attacks with; the
    // pick bar asks which when its ways differ (a sword and a bow, a Thrown weapon in hand or thrown, an NPC's two Basic attacks)
    const stop = await chargeStopRange(actor);
    // v0.0.877 (E11, Battering Charge): its chargeLine rules (the fewest squares; through Difficult Terrain at its usual cost)
    const cl = chargeLineFor(actor, f?.itemId ? actor?.items?.get?.(f.itemId) : null);
    await c.setFlag(F, "charge", { min: Math.min(cfg.min || 3, cl.min ?? Infinity), allowDt: cl.allowDt, max: n, refund: Math.max(0, num(f?.apPaid ?? f?.ap)), itemId: f?.itemId ?? "", actorUuid: f?.actorUuid ?? "", targetId, messageId: ctx?.message?.id ?? "", stopRange: stop.normal, stopWith: stop.label, use: stop.use ?? {} });   // v0.0.532: use, the granted Basic Attack's weapon   // v0.0.343: its card (deleted when given up)
  }
  const sq = `${n} square${n === 1 ? "" : "s"}`;
  if (cfg.quiet && kind !== "charge") { showRange(c, n, null, diagParOf(c)); return true; }   // v0.0.224: a Setup's movement (its bar says it), no chat line
  // v0.0.195 (Lucas): from a movement-only Action, the banner instead of a chat line; one short line is posted when the movement ends.
  if (cfg.banner && kind !== "charge") { showRange(c, n, null, diagParOf(c), { minOne: kind === "walk" }); moveBanner(c, kind, n, cfg.banner, { ap: cfg.bannerAp ?? 0, note: cfg.bannerNote ?? "", crawl: kind === "walk" && cfg.ignoreTerrain === "dt" }); return true; }
  if (kind === "charge") {
    // v0.0.218 (Lucas): aimed like a Line (the Charge picker), not dragged. v0.0.219: no chat line (the picker's bar says it all).
    if (!openChargePicker(c, token)) { await post(`<b>${esc(c.name)}</b> can Charge: in a straight line, at least ${cfg.min || 3} and up to ${sq}. ${endBtn(c)}`); showRange(c, n, null, diagParOf(c)); }
    return true;
  }
  // v0.0.225 (Lucas: "End movement" and "Advance instead" were still chat buttons): a bottom bar, as a Setup's movement (Cut Through).
  // v0.0.591 (the Situational tab, G1, Lucas's batch 3): the sentence without its rule clause or "Drag your token."; the title, the Action's name
  const what = freeMoveText({ kind, n, free: true, noFarther: noFar, lineTo, crawl: kind === "walk" && cfg.ignoreTerrain === "dt" });
  freeMoveBar(c, kind, what, { title: actName || c.name });
  showRange(c, n, null, diagParOf(c));
  return true;   // granted: the area is on the map
}

/** v0.0.225: the bar of free movement granted by a card (an Evade or an Advance inside an Action): End movement, and Advance instead for an Evade.
 *  It goes away when the squares are used up or dropped, or the turn changes. */
let freeBar = null, moveAskSeq = 0;
function freeMoveBar(c, kind, text) {
  if (typeof document === "undefined") return;   // the tests
  const barOpts = arguments[3] ?? {};
  freeBar?.remove();
  const bar = document.createElement("div");
  bar.className = "twod12-linebar twod12-setupbar twod12-freebar";
  // v0.0.616 (Lucas, checklist v0.0.615 hud-range: "with an Advance already triggered, dont change back to the situational tab if you are in the
  // target tab; just go back to it if you start a new advance"): the movement's key, the same while its squares count down (the HUD's
  // Situational tab pulls only on a new key: hud.mjs syncSide); a new Advance (a new bar, or a drag that pays another AP: moveBar.add) a new one
  bar.dataset.askKey = `move-${++moveAskSeq}`;
  // v0.0.529 (the sit-fixed mockup, rule A): the frame: the name, the sentence, the squares left (a line of its own), the keys, then Advance instead
  // (its two wordings one slot), Undo move (off before a move, never hidden) and End movement at the right end
  // v0.0.591 (the Situational tab, R1 / P29 A, G1 / P24 B): the title is the Action's name (the creature's when there is none); a Crawl's, a
  // Tumble's or a Sneak's Special a muted second line
  bar.innerHTML = askHtml({ icon: kind === "evade" ? "fa-wind" : "fa-person-running", head: esc(barOpts.title || c.name), text: esc(text), note: barOpts.note ? esc(barOpts.note) : "", lines: 2, stat: "", statCls: "cnt lb-count",
    keys: "<kbd>Ctrl+Z</kbd> Undo \u00b7 <kbd>Esc</kbd> End movement",
    // v0.0.593 (G1 / P25 A and Lucas's notes): End move filled, the swap and Undo outlined; the swap goes both ways and is off once the creature
    // has moved (on again after an Undo brings the movement back to its start: sitframe.mjs swapState)
    left: `${kind === "evade" ? '<button type="button" class="lb-adv"><i class="fa-solid fa-person-running"></i> Advance</button>' : ""}<button type="button" class="lb-undo" disabled><i class="fa-solid fa-rotate-left"></i> Undo</button>`,
    give: '<button type="button" class="lb-give lb-end fill">End move</button>' });
  // v0.0.441 (D7): End movement asks in the HUD's Situational section too (the floating bar only with no HUD)
  const hud = globalThis.__twod12Hud ?? null, slot = hud?.hudAskSlot?.() ?? null, side = !!slot?.classList?.contains("hb-ask");
  if (slot) { bar.classList.add("in-hud", "in-side"); slot.append(bar); hud.hudAsking(true, side); } else document.body.append(bar);
  // v0.0.461 (the map notes' redesign, b / c / h): the squares left, big, kept up to date; Escape ends the movement (it did nothing)
  const leftOf = cb => num(cb?.getFlag(F, "freeMove")) + num(cb?.getFlag(F, "evadeMove")) + (barOpts.drag ? num(cb?.getFlag(F, "moveLeft")) : 0);
  const total = leftOf(game.combat?.combatants.get(c.id));   // v0.0.593: the movement's squares when it was granted (the swap's rule)
  const refreshSwap = left => { const b = bar.querySelector(".lb-adv"); if (!b) return; const sw = swapState({ mode: bar.dataset.mode || "evade", left, total }); b.disabled = !sw.on; b.innerHTML = `<i class="fa-solid ${sw.icon}"></i> ${sw.label}`; };
  const refreshUndo = () => { const ub = bar.querySelector(".lb-undo"); if (ub) ub.disabled = !canUndoMove(c.tokenId); };   // v0.0.529: off, in its place
  const count = () => { const cb = game.combat?.combatants.get(c.id), left = leftOf(cb), el = bar.querySelector(".lb-count"); if (el) el.innerHTML = `<b>${left}</b> square${left === 1 ? "" : "s"} left`; refreshUndo(); refreshSwap(left); };
  count();
  const turn = turnStamp(game.combat);
  const close = () => { bar.remove(); try { (globalThis.__twod12Hud ?? hud)?.hudAsking?.(false); } catch (e) { /* gone */ } if (freeBar === bar) freeBar = null; Hooks.off("updateCombatant", watch); Hooks.off("updateCombat", watchTurn); window.removeEventListener("keydown", esc_, true); };
  const doEnd = () => { close(); (barOpts.onEnd ? barOpts.onEnd() : endMovement(c.id)).catch?.(() => {}); };
  const watch = cb => { if (cb.id !== c.id) return; if (leftOf(cb) <= 0) close(); else count(); };
  const esc_ = ev => { if (ev.key !== "Escape" || !bar.isConnected || /input|textarea|select/i.test(ev.target?.tagName ?? "")) return; ev.preventDefault(); ev.stopImmediatePropagation(); doEnd(); };
  window.addEventListener("keydown", esc_, true);
  const watchTurn = cb => { if (turnStamp(cb) !== turn) close(); };
  Hooks.on("updateCombatant", watch); Hooks.on("updateCombat", watchTurn);
  bar.querySelector(".lb-end").addEventListener("click", ev => { ev.preventDefault(); doEnd(); });
  bar.querySelector(".lb-undo")?.addEventListener("click", ev => { ev.preventDefault(); undoLastMove(c.tokenId).catch?.(e => console.warn("twod12 | undo move", e)); });
  // v0.0.226 (Lucas): after Advance instead, Evade instead turns it back (only for a movement that was an Evade).
  const swap = toAdvance => {
    const t = bar.querySelector(".lb-text");
    if (toAdvance) {
      bar.dataset.evadeN = String(num(game.combat?.combatants.get(c.id)?.getFlag(F, "evadeMove")));
      (barOpts.onSwap ? barOpts.onSwap(true) : evadeAsAdvance(c.id)).catch?.(() => {});
      if (t) t.innerHTML = esc(freeMoveText({ kind: "walk", n: num(bar.dataset.evadeN) }));   // v0.0.591 (Lucas, batch 3: no "triggers reactions")
    } else {
      const n = num(bar.dataset.evadeN);
      (barOpts.onSwap ? barOpts.onSwap(false, n) : advanceAsEvade(c.id, n)).catch?.(() => {});
      if (t) t.innerHTML = esc(text);
    }
    bar.dataset.mode = toAdvance ? "advance" : "evade";
    refreshSwap(leftOf(game.combat?.combatants.get(c.id)));   // its word now names the way back (v0.0.593)
  };
  bar.querySelector(".lb-adv")?.addEventListener("click", ev => { ev.preventDefault(); if (ev.currentTarget.disabled) return; swap(bar.dataset.mode !== "advance"); });
  bar._closeFreeBar = close;
  bar._refreshUndo = refreshUndo;
  freeBar = bar;
  return close;
}

/** The Evade becomes an Advance: it can then be used on a move that does trigger reactions (or by a creature that can not Evade). */
export async function evadeAsAdvance(combatantId, { quiet = false } = {}) {
  const c = game.combat?.combatants.get(combatantId);
  if (!c?.isOwner) return warn("Only the owner can change this movement.");
  const n = num(c.getFlag(F, "evadeMove"));
  if (!n) return warn("There is no Evade movement left.");
  await endMoveState(c, "advanceInstead", { [`flags.${F}.freeMove`]: num(c.getFlag(F, "freeMove")) + n });
  if (!quiet) await post(`<b>${esc(c.name)}</b> uses the movement as an Advance of up to ${n} square${n === 1 ? "" : "s"} instead of an Evade.`);
  showRange(c, n, null, diagParOf(c));
}

/** v0.0.226: an Evade turned into an Advance goes back to an Evade (the free squares left, up to what the Evade was). */
export async function advanceAsEvade(combatantId, max = 0) {
  const c = game.combat?.combatants.get(combatantId);
  if (!c?.isOwner) return warn("Only the owner can change this movement.");
  const free = num(c.getFlag(F, "freeMove")), n = max > 0 ? Math.min(free, max) : free;
  if (!n) return warn("There is no movement left to Evade with.");
  await c.update({ [`flags.${F}.evadeMove`]: num(c.getFlag(F, "evadeMove")) + n, [`flags.${F}.freeMove`]: free - n });   // v0.0.532: the diagonals' count carries on
  showRange(c, n, null, diagParOf(c));
}

/* ------------------------------------------------------------------ v0.0.197-v0.0.198: a movement's line and its squares left (on the strip) */
let moveBar = null, lastBar = { id: "", until: 0 };
/** Is a movement tag up for this combatant (or did one just close: its last drag's update comes after)? */
const bannerOn = c => !!c?.id && ((!!moveBar && moveBar.c?.id === c.id) || (lastBar.id === c.id && Date.now() < lastBar.until));

/**
 * The movement banner (v0.0.198): a movement-only Action (Advance, Evade, Crawl) or a drag that pays an Advance. The squares left show on the
 * combat strip under the creature's AP dots (carousel.mjs) and in the free-move bar (End move, Advance instead, Undo); nothing covers the map
 * and no chat line is posted (v0.0.418). It writes the movement's line to the Turn Log once, when the movement ends (used up, End, another
 * Action, or the turn changes), and drops the squares left then. One at a time, on the client of whoever moved (moveBar).
 */
export function moveBanner(c, kind, granted, name, { drag = false, ap = 0, skipLive = false, note = "", crawl = false } = {}) {
  moveBar?.finish(false);
  // drag: started by moving the token (an Advance paid by the drag): the Speed left of that Advance (moveLeft) counts too.
  const left = () => num(c.getFlag(F, "freeMove")) + num(c.getFlag(F, "evadeMove")) + (drag ? num(c.getFlag(F, "moveLeft")) : 0);
  let after = getAP(c), logged = false, closeSit = null;
  // v0.0.200 (Lucas): the movement's line goes to the Turn Log ONCE, when it ends (or when another Action comes first): its name and cost.
  const writeLine = async () => {
    if (logged) return;
    logged = true;
    // v0.0.362 (Lucas: Advance didn't show until the whole movement was used): its live line becomes the finished one, with the squares moved
    const { logMoveDone, makeLine } = await import("./ticker.mjs");
    await logMoveDone(c, { ...makeLine("move", name, after + ap, after, Math.max(apMax(c), after + ap)), sq: Math.round(Math.max(0, granted - left()) * 100) / 100 });
  };
  const hooks = [];
  const on = (h, fn) => hooks.push([h, Hooks.on(h, fn)]);
  const teardown = () => {
    if (!moveBar || moveBar.c !== c) return false;
    moveBar = null;
    for (const [h, id] of hooks) Hooks.off(h, id);
    try { closeSit?.(); } catch (e) { /* gone */ }
    closeSit = null;
    return true;
  };
  const finish = async (drop = true) => {
    if (!teardown()) return;
    lastBar = { id: c.id, until: Date.now() + 2500 };
    const l = left();
    if (drop && l > 0 && c.isOwner && game.combat?.combatants?.has?.(c.id)) await endMoveState(c, drag ? "bannerDrag" : "banner");
    clearRange();
    await writeLine();
    if (drop) runThenMove(c).catch(e => console.warn("twod12 | the next movement", e));   // v0.0.512: End movement on a chained movement starts the next one
  };
  const cancel = () => { if (!teardown()) return; lastBar = { id: "", until: 0 }; clearRange(); };
  moveBar = {
    c, finish, cancel, writeLine, logged: () => logged,
    toAdvance: () => { name = name === "Evade" ? "Advance" : name; },
    add: (n, moreAp = 0) => { granted += n; ap += moreAp; after = getAP(c); if (moreAp > 0 && freeBar?.dataset) freeBar.dataset.askKey = `move-${++moveAskSeq}`; },
    info: () => ({ kind, granted, name, drag, ap, after, note, crawl }),
    restore: st => { if (!st) return; granted = st.granted; ap = st.ap; name = st.name; after = st.after; }
  };
  // v0.0.495 (Lucas): Basic Actions Advance / Evade / Crawl also surface "End movement" (and "Advance instead") in the HUD Situational tab
  // v0.0.591 (the Situational tab, G1, Lucas's batch 3): "Evade up to 3 squares." (no rule clause), "Crawl 1 square." (not an Advance), the
  // Action's name the title, its Special (Crawl, Tumble, Sneak) a muted second line; no "Drag your token."
  if (left() > 0) {
    const what = freeMoveText({ kind, n: granted, crawl });
    closeSit = freeMoveBar(c, kind, what, { title: name, note, drag, onEnd: () => finish(true), onSwap: (toAdv, n) => (toAdv ? evadeToAdvance(c.id) : advanceAsEvade(c.id, n)) }) ?? null;
  }
  on("updateCombatant", cb => { if (cb.id !== c.id || moveBar?.c !== c) return; if (left() <= 0) finish(false); });
  // v0.0.362: the movement shows in the Turn Breakdown as soon as it starts (live: the dock counts its squares)
  if (!skipLive) import("./ticker.mjs").then(T => T.logLive(c, T.makeLine("move", name, after + ap, after, Math.max(apMax(c), after + ap)), granted)).catch(() => {});
  on("combatTurnChange", () => finish(false));
  on("deleteCombat", () => finish(false));
}

/** v0.0.200: another Action is about to be used: a movement under way writes its Turn Log line first (it goes on tracking its squares). */
export async function closeMoveLine(c) {
  if (c?.tokenId) await clearMoveUndo(c.tokenId);
  if (moveBar?.c?.id === c?.id) await moveBar.writeLine();
}

/** v0.0.198: the strip's End button: the movement this client tracks ends (its line is completed), or the free squares are dropped. */
export async function endMoveFor(combatantId) {
  const c = game.combat?.combatants.get(combatantId);
  if (!c) return;
  if (moveBar?.c?.id === combatantId) return moveBar.finish(true);
  if (c.getFlag(F, "charge")) return endMovement(combatantId);
  if (!c.isOwner) return warn("Only the owner can end this movement.");
  const hadStow = !!c.getFlag(F, "stowAfter");
  if (c.getFlag(F, "trail")) await (await import("./trail.mjs")).finishTrail(c);   // v0.0.613: the Trail ends with its movement
  await endMoveState(c, "ended");
  clearRange();
  if (hadStow) promptStowAfter(c).catch(e => console.warn("twod12 | stow after Evade", e));
  runThenMove(c).catch(e => console.warn("twod12 | the next movement", e));   // v0.0.512: ending a chained movement starts the next one
}
/** v0.0.512 (playtest 7, Slip Away): the movements left of a Reaction's chain (actions.mjs autoMoveChain): the next one starts when this one ends. */
async function runThenMove(c) {
  const rest = c?.getFlag?.(F, "thenMove");
  if (!Array.isArray(rest) || !rest.length || !c.isOwner) return;
  await c.setFlag(F, "thenMove", rest.slice(1));
  await new Promise(r => setTimeout(r, 400));   // the ending movement's bar closes first
  const token = c.token?.object ?? c.actor?.getActiveTokens?.()[0] ?? null;
  if (!token) return;
  const { parseInline } = await import("./inline.mjs");
  const cfg = parseInline("Move", rest[0]); cfg.who = "self";   // v0.0.582: the user moves (was the Self trait)
  await handleMove(cfg, { actor: c.actor, token });
}
/** v0.0.198: the strip's Advance instead (an Evade becomes an Advance; the movement's line says Advanced). */
export async function evadeToAdvance(combatantId) {
  if (moveBar?.c?.id === combatantId) moveBar.toAdvance();
  return evadeAsAdvance(combatantId, { quiet: true });
}
/** Pure: what the strip shows under a creature's AP dots: { n, evade } (n 0: nothing). */
export const stripMove = c => { const ev = num(c?.getFlag?.(F, "evadeMove")), n = ev + num(c?.getFlag?.(F, "freeMove")) + num(c?.getFlag?.(F, "moveLeft")); return { n: Math.round(n * 100) / 100, evade: ev > 0 }; };

/** The creature is done moving: the free squares it did not use are dropped. */
export async function endMovement(combatantId) {
  const c = game.combat?.combatants.get(combatantId);
  if (!c) return warn("That combatant is no longer in the combat.");
  if (!c.isOwner) return warn("Only the owner can end this movement.");
  const charging = c.getFlag(F, "charge"), hadStow = !!c.getFlag(F, "stowAfter");
  if (c.getFlag(F, "trail")) await (await import("./trail.mjs")).finishTrail(c);   // v0.0.613: the Trail ends with its movement
  await endMoveState(c, "givenUp");
  clearRange();
  if (hadStow) promptStowAfter(c).catch(e => console.warn("twod12 | stow after Evade", e));
  // v0.0.219 (Lucas): giving up a Charge before it moves takes it back: its AP are refunded.
  if (charging) {
    const back = num(charging.refund);
    if (back > 0) await setAP(c, getAP(c) + back, "Charge given up", { quiet: true });
    // v0.0.221 (Lucas: still greyed): the use is taken back on the actor it was used from (an NPC's sheet opened from the sidebar is not its token's
    // actor) and on the combatant's actor.
    try {
      const { unmarkUsed } = await import("./usage.mjs");
      let from = null; try { from = charging.actorUuid ? await fromUuid(charging.actorUuid) : null; } catch (e) { /* gone */ }
      for (const a of new Set([from, c.actor].filter(Boolean))) { const it = charging.itemId ? a.items?.get(charging.itemId) : null; if (it) await unmarkUsed(a, it); }
    } catch (e) { console.warn("twod12 | Charge given up: its use", e); }
    try { voidLastAction(c.token?.object ?? c.actor, c.actor?.items?.get(charging.itemId)?.name ?? "Charge", "Charge given up"); } catch (e) { /* no log */ }   // v0.0.223
    // v0.0.343 (Lucas, playtest 4): the Charge's card is deleted for everyone (through the GM when it isn't yours) and one short line says it
    if (charging.messageId) {
      const m = game.messages?.get(charging.messageId);
      try { if (m?.canUserModify?.(game.user, "delete") ?? m?.isOwner) await m.delete(); else if (m) game.socket.emit("system.twod12", { type: "deleteMessage", messageId: m.id }); } catch (e) { console.warn("twod12 | Charge card", e); }
    }
    return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: c.actor }), content: sysLine("fa-person-running-fast", `<b>${esc(c.name)}</b> gives up Charge.${back > 0 ? ` ${apText(back)} back.` : ""}`, "chargemsg") });
  }
  // v0.0.418 (Lucas, playtest 5, C6): no "ends the movement. N free squares unused." line
}

/* ------------------------------------------------------------------ */
/* Pushed                                                              */
/* ------------------------------------------------------------------ */
export function contextActor(ctx) {
  if (ctx?.actor) return ctx.actor;   // the creature that is using an Action (its Setup)
  const f = ctx?.message?.getFlag(F, "action");
  try { const a = f?.actorUuid ? fromUuidSync(f.actorUuid) : null; if (a) return a; } catch (e) { /* not loaded */ }
  return canvas.tokens.controlled[0]?.actor ?? game.user.character ?? null;
}
export const tokenOf = actor => actor?.token?.object ?? actor?.getActiveTokens?.()[0] ?? null;

export function targetTokens(ctx) {
  const f = ctx?.message?.getFlag(F, "action");
  if (!ctx?.targets) {   // v0.0.252 (Lucas): a chip clicked by hand goes to the selected tokens, else the targeted, else the card's
    const sel = (canvas.tokens?.controlled ?? []).filter(t => t.actor);
    if (sel.length) return sel;
    if (game.user.targets.size) return [...game.user.targets];
  }
  const list = ctx?.targets ?? f?.targets ?? [];   // v0.0.246: the after-damage chain names the targets itself
  const fromCard = list.map(t => { try { return fromUuidSync(t.uuid)?.object; } catch (e) { return null; } }).filter(Boolean);
  return fromCard.length ? fromCard : [...game.user.targets];
}

export function wallBetween(a, b) {
  try {
    const back = CONFIG.Canvas?.polygonBackends?.move;
    if (back?.testCollision) return !!back.testCollision(a, b, { type: "move", mode: "any" });
  } catch (e) { /* fall through */ }
  try { return !!canvas.walls.checkCollision(new foundry.canvas.geometry.Ray(a, b), { type: "move", mode: "any" }); } catch (e) { return false; }
}

/** The points of a square a space's walls are tested to: its center and its corners, 15% in from its sides. */
function squareProbes(i, j, size) {
  const t = canvas.grid.getTopLeftPoint({ i, j }), k = 0.15 * size, f = size - k;
  return [canvas.grid.getCenterPoint({ i, j }), { x: t.x + k, y: t.y + k }, { x: t.x + f, y: t.y + k }, { x: t.x + k, y: t.y + f }, { x: t.x + f, y: t.y + f }];
}
/**
 * v0.0.500 (Lucas on v0.0.479: "Foundry allows part of the token to go inside of the walls"): Foundry tests a drag's walls along the token's
 * center only, so a Large token could end with a column of its squares behind a wall. A space (its top-left square c, w x h squares) is in a
 * wall when a wall stands between the space's center and the center of one of its squares. v0.0.502 (Lucas on v0.0.501: "I dont think this is
 * necessary. The alt-drag correction is enough"): only the GM's Alt-drag uses it (a willing drag is no longer checked).
 */
export function spaceInWall(c, w = 1, h = 1) {
  if (w <= 1 && h <= 1) return false;
  try {
    const size = canvas.grid.size, t = canvas.grid.getTopLeftPoint({ i: c.i, j: c.j }), mid = { x: t.x + (w * size) / 2, y: t.y + (h * size) / 2 };
    // v0.0.501 (Lucas on v0.0.500: "Still ends inside it"): a wall can cut a square without passing between the space's center and the square's
    // center (a rock over the outer part of a column), so each square's inset corners are tested too (15% in from its sides: a wall on the
    // space's edge still lets it stand flush against it)
    for (let di = 0; di < h; di++) for (let dj = 0; dj < w; dj++) for (const p of squareProbes(c.i + di, c.j + dj, size)) if (wallBetween(mid, p)) return true;
  } catch (e) { return false; }
  return false;
}


/** Entry point of the @Move button. */
export async function handleMove(cfg, ctx = {}) {
  // the Bestiary's rebuild (2026-11-25; book, Bestiary, Ticks): a Forced Movement clicked from an Action's card is that Action's: its Collision
  // removes no second tick from a Minion the Action already ticked (damage.mjs tickScope)
  const msgId = ctx?.message?.id ?? "";
  if (msgId && ["pushed", "pulled", "slid", "reposition"].includes(cfg.kind)) { const D = await import("./damage.mjs"); return D.withTickScope(msgId, () => handleMoveIn(cfg, ctx)); }
  return handleMoveIn(cfg, ctx);
}
async function handleMoveIn(cfg, ctx = {}) {
  if (cfg.kind === "pushed") return pushFlow(cfg, ctx);
  if (cfg.kind === "pulled") return pushFlow(cfg, ctx, "pull");
  if (cfg.kind === "slid") return pushFlow(cfg, ctx, "slid");
  if (cfg.kind === "reposition") return pushFlow(cfg, ctx, "reposition");
  const mover = ctx?.went ? (moverToken(ctx, cfg) ?? contextActor(ctx)) : null, ok = await grantFreeMove(cfg, ctx, cfg.kind === "evade" ? "evade" : (cfg.kind === "charge" ? "charge" : "walk"));
  if (ok && mover) wentTo(ctx, mover);
  return ok;
}

/* Movement tracking: a token's move makes the creature whose movement it is pay for it (chargeMovement). One route since v0.0.832
   (registerMovement, the second preMoveToken): it refuses an illegal move, prices the piece and queues its payment. The fallback that charged,
   300 ms later and by a simpler price, a move this route had not marked is gone with its marks (Lucas, 2026-12-17): a move whose check throws
   is refused instead. */
/** The combatant whose movement a drag of this token is: the one whose turn it is, or (v0.0.418, playtest 5, G6: Slip Away's Evade 1 wasn't
 *  counted) a creature off its turn that a Reaction gave free squares (an Evade, an Advance). */
export function currentCombatantFor(doc) {
  if (!game.combat?.started) return null;
  const c = game.combat.combatant;
  if (c && c.tokenId === doc.id) return c;
  const off = game.combat.combatants?.find?.(x => x.tokenId === doc.id);
  // v0.0.421 (the audit): only squares a Reaction gave during this very turn (stamped by grantFreeMove); what is left from the creature's own turn
  // doesn't let it move on someone else's
  return off && offTurnFree(off) > 0 && off.getFlag?.(F, "offTurnAt") === turnStamp(game.combat) ? off : null;
}
/** Pure (v0.0.421): the key of the combat's current turn ("round:turn"). */
/** Pure: the free squares a combatant has off its turn (a Reaction's Evade or Advance); it has no Walk of its own then. */
export const offTurnFree = c => num(c?.getFlag?.(F, "evadeMove")) + num(c?.getFlag?.(F, "freeMove"));
const gridUnit = () => canvas.grid?.distance || canvas.scene?.grid?.distance || 1;

/** Creatures on another side within a creature's Reach (by its token), for the Weapon Attack (1A) after a Charge. */
export function creaturesInReach(token, reach = 1) {
  const doc = token?.document ?? token;
  return (canvas.tokens?.placeables ?? []).filter(t => t.document?.id !== doc?.id && t.actor && !t.document?.hidden
    && (t.document.disposition ?? 0) !== (doc?.disposition ?? 0) && tokenDistance(token, t) <= reach);
}

/** After a Charge's movement: if no creature is within Reach, its required Weapon Attack (1A) can't be made, so the Charge is disrupted. */
export function chargeFollowUp(c, doc, reach, to = null, messageId = "", use = {}) {
  const token = doc.object ?? canvas.tokens?.get?.(doc.id);
  if (!token) return;
  // v0.0.215 (Lucas, playtest 2: "disrupted" when it wasn't): measured from the Charge's end square, not from where the token is drawn
  // 600 ms later (a long Charge was still moving, so nobody seemed to be within Reach).
  const at = to ? { id: doc.id, document: { id: doc.id, x: to.x, y: to.y, width: doc.width, height: doc.height, elevation: doc.elevation, disposition: doc.disposition } } : token;
  // v0.0.512 (playtest 7: "Charge's Weapon Attack isn't in the HUD's Situational tab"): its Basic Attack (1A) waits there, from the Charge's card
  if (creaturesInReach(at, reach).length) { if (messageId && c.isOwner) c.setFlag(F, "chargeUse", { messageId, ...use }).catch(() => {}); return; }   // v0.0.532: and its weapon
  postCard("Charge", `${esc(c.name)}'s Charge is disrupted`, "No creature within Reach for its Basic Attack. The AP stay spent.", "chargemsg").catch(() => {});
}

/** Squares of a path between two cells (Bresenham). The rules' straight line (Charge) is straightCells in corners.mjs, with its ties. */
export function cellLine(a, b) {
  const out = [];
  let x = a.j, y = a.i;
  const dx = Math.abs(b.j - x), dy = -Math.abs(b.i - y), sx = x < b.j ? 1 : -1, sy = y < b.i ? 1 : -1;
  let err = dx + dy;
  for (let guard = 0; guard < 1000; guard++) {
    out.push({ i: y, j: x });
    if (x === b.j && y === b.i) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x += sx; }
    if (e2 <= dx) { err += dx; y += sy; }
  }
  return out;
}

/**
 * Creatures in the way of a move along token positions (top-left x, y), following the rules for movement:
 * squares of an unwilling creature (any creature on another side) are Difficult Terrain, and no move can end
 * inside another creature's space. Returns { through: [names], endIn: name, extra: squares of extra cost }.
 * Corners (v0.0.170): solidCorner is true when a diagonal step cuts a solid corner (the move is refused), and cornerDT counts the diagonal steps
 * between two creatures (Difficult Terrain: 1 extra square each).
 */
export function creaturesOnPath(doc, points, { ignoring = false } = {}) {
  // batch 4: through = the enemies whose spaces it passes (blocked), allies = the allies' and Down creatures' (Difficult Terrain), allyExtra = the steps
  // those cost more, cornerBlock / cornerBy = the diagonals between two enemies (blocked); cornerDT stays 0 (no Difficult Terrain from creatures' corners)
  const out = { through: [], allies: [], unwillingDt: [], endIn: "", extra: 0, allyExtra: 0, dark: 0, solidCorner: false, cornerDT: 0, cornerBlock: 0, cornerBy: [] };   // v0.0.582: unwillingDt
  try {
    const pts = points.filter(p => p && Number.isFinite(p.x) && Number.isFinite(p.y));
    if (pts.length < 2) return out;
    const w = Math.max(1, Math.round(doc.width ?? 1)), h = Math.max(1, Math.round(doc.height ?? 1));
    const foot = c => { const s = []; for (let di = 0; di < h; di++) for (let dj = 0; dj < w; dj++) s.push(`${c.i + di},${c.j + dj}`); return s; };
    const cellOf = p => cellAt({ x: p.x + 2, y: p.y + 2 });
    const start = new Set(foot(cellOf(pts[0]))), end = new Set(foot(cellOf(pts.at(-1))));
    const passed = new Set(), steps = [];   // v0.0.460: steps, each step's footprint after it (a Large token's every step counts, not each square once)
    for (let k = 0; k < pts.length - 1; k++) {
      const line = cellLine(cellOf(pts[k]), cellOf(pts[k + 1]));
      for (const c of line) for (const key of foot(c)) if (!start.has(key) && !end.has(key)) passed.add(key);
      for (let n = 1; n < line.length; n++) steps.push(foot(line[n]));
      for (let n = 1; n < line.length; n++) {
        const st = stepCorners(line[n - 1], line[n], { w, h, solidAt: ownSolid(), creatureAt: c => blockerIn(c, doc) });
        if (st.kind === "solid") out.solidCorner = true;
        else if (st.kind === "creatures" && !ignoring) { out.cornerBlock++; for (const t of st.creatures ?? []) if (!out.cornerBy.includes(t.name)) out.cornerBy.push(t.name); }   // batch 4: blocked
      }
    }
    // v0.0.525: a dead creature's space is no creature's space for movement (pass through it, end in it)
    const others = (canvas.tokens?.placeables ?? []).filter(t => t.document?.id !== doc.id && t.actor && !t.document?.hidden && wayKind(t, doc) !== "none");
    const occ = others.map(t => ({ t, cells: new Set(tokenCells(t).map(c => `${c.i},${c.j}`)) }));
    const endT = occ.find(o => [...end].some(k => o.cells.has(k)));
    if (endT) out.endIn = endT.t.name;
    for (const o of occ) {
      let hit = false;
      for (const k of passed) if (o.cells.has(k)) { hit = true; break; }
      if (hit) out[wayKind(o.t, doc) === "block" ? "through" : "allies"].push(o.t.name);   // batch 4: an enemy blocks, an ally or a Down creature is Difficult Terrain
      // v0.0.582: a Bloodied or Unconscious enemy's space is Difficult Terrain an Evade can't cross (only an ally's is)
      if (hit && wayKind(o.t, doc) === "dt" && !evadeCanCross({ way: "dt", unwilling: unwillingTo(o.t, doc) })) out.unwillingDt.push(o.t.name);
    }
    // Darkness: the squares it enters (the one it ends in too) that its Sight sees as Darkness are Difficult Terrain for it (Dark Sight sees them as Bright).
    const senses = sightSenses(doc.actor), darkCells = new Set();   // v0.0.459: Blinded too
    try {
      for (const key of new Set([...passed, ...[...end].filter(k => !start.has(k))])) {   // the squares it enters: not the ones it starts in
        const [i, j] = key.split(",").map(Number);
        if (seenLight(lightAt(canvas.grid.getCenterPoint({ i, j })), senses) === "dark") darkCells.add(key);
      }
    } catch (e) { darkCells.clear(); console.warn("twod12 | darkness on the path", e); }
    // v0.0.460 (Lucas, checklist v0.0.459, large-difficult: "a 2x2 token moving through a 1x1 token ... should take two movements to completely
    // move around them and this would be 4 squares ... Instead of 2"): a step costs 1 more when the squares the token covers after it hold an
    // unwilling creature's square or Darkness it can't see in (not one it started in): two steps alongside the creature cost 2 more, not 1
    const enemyAll = new Set(); for (const o of occ) if (wayKind(o.t, doc) === "dt") for (const k of o.cells) if (!start.has(k)) enemyAll.add(k);   // batch 4: the Difficult Terrain creatures (allies, Down); an enemy's space blocks
    const isDark = k => darkCells.has(k);
    try { for (const st of steps) for (const k of st) if (!start.has(k) && !darkCells.has(k)) { const [i, j] = k.split(",").map(Number); if (seenLight(lightAt(canvas.grid.getCenterPoint({ i, j })), senses) === "dark") darkCells.add(k); } } catch (e) { /* no light on the path */ }
    const hardSteps = steps.filter(st => st.some(k => !start.has(k) && ((enemyAll.has(k) && !end.has(k)) || isDark(k))));   // ending on a creature is endIn, not a cost (as before)
    out.dark = steps.filter(st => st.some(k => !start.has(k) && isDark(k))).length;
    out.extra = hardSteps.length;   // (Cut Through: the caller ignores it, as before)
    out.allyExtra = steps.filter(st => st.some(k => !start.has(k) && enemyAll.has(k) && !end.has(k)) && !st.some(k => !start.has(k) && isDark(k))).length;   // batch 4: the steps only an ally made cost more
  } catch (e) { console.warn("twod12 | creatures on the path", e); }
  return out;
}

/**
 * The straight line of a Charge: from the center of the start square to the center of the end square.
 * The squares of a Charge's straight line (book: "Straight Line"): from the center of the start square to the center of the end square, one square a step.
 * v0.0.214: at a tie (the line passes exactly between two squares) the creature that moves chooses ONE side for the whole line: the side that goes
 * farther before a square that isn't legal; equal, the side its own drag passed through more (via); equal, left. Returns { cells, ties, side }.
 */
export function chargeLine(doc, from, to, via = []) {
  const cellOf = p => cellAt({ x: p.x + 2, y: p.y + 2 });
  const w = Math.max(1, Math.round(doc.width ?? 1)), h = Math.max(1, Math.round(doc.height ?? 1));
  const a = cellOf(from), b = cellOf(to);
  const raw = straightCells(a, b);
  const prefer = new Set();
  for (let k = 0; k < via.length + 1; k++) { const p = k ? via[k - 1] : from, q = via[k] ?? to; for (const c of cellLine(cellOf(p), cellOf(q))) prefer.add(`${c.i},${c.j}`); }
  const legal = (prev, c) => !chargeSquareProblem(doc, prev, c, w, h);
  const sides = ["left", "right"].map(side => {
    const cells = [{ i: a.i, j: a.j }, ...lineSteps({ x: a.j, y: a.i }, { x: b.j, y: b.i }, side).map(c => ({ i: c.y, j: c.x }))];
    let reach = 1; while (reach < cells.length && legal(cells[reach - 1], cells[reach])) reach++;
    return { side, cells, reach, liked: cells.filter(c => prefer.has(`${c.i},${c.j}`)).length };
  });
  const best = sides.reduce((x, y) => (y.reach > x.reach || (y.reach === x.reach && y.liked > x.liked) ? y : x));
  return { cells: best.cells, ties: raw.filter(c => c.alt).length, side: best.side };
}

/** Why the Charge (or straight-line Advance, allowDt: true) can't go from square a into square b (the top-left squares of its space): "" when it can. */
export function chargeSquareProblem(doc, a, b, w = 1, h = 1, { allowDt = false, mover = null } = {}) {
  const foot = []; for (let di = 0; di < h; di++) for (let dj = 0; dj < w; dj++) foot.push({ i: b.i + di, j: b.j + dj });
  // the core rework batch 4 (book, Chapter 3): an enemy's space blocks; an ally's or a Down creature's is Difficult Terrain (blocked for Charge, +1 sq for Advance)
  const other = allowDt
    ? foot.map(c => creatureIn(c, [doc.id])).find(t => t && wayKind(t, doc) === "block")
    : foot.map(c => creatureIn(c, [doc.id])).find(t => t && wayKind(t, doc) !== "none");   // v0.0.525: a dead creature isn't in the way
  if (other) return wayKind(other, doc) === "block" ? `the straight line passes through ${other.name} (an unwilling creature's space blocks movement)` : `the straight line passes through ${other.name} (an ally's or an Unconscious creature's space is Difficult Terrain)`;
  const corner = a ? stepCorners(a, b, { w, h, solidAt: ownSolid(), creatureAt: c => blockerIn(c, doc) }) : { kind: "" };
  if (corner.kind === "solid") return "the straight line cuts a solid corner";
  if (corner.kind === "creatures") return `the straight line passes diagonally between ${corner.creatures.map(t => t.name).join(" and ")} (two enemies corner to corner block it)`;
  if (!allowDt) {
    // v0.0.833: the ruler's facts and rule (a creature that ignores Difficult Terrain crosses Darkness; the rest of the terrain: chargePath)
    try { const m = mover ?? moverOf(doc); if (!m.ignoreDt && squaresFor(m, foot).dark) return "the straight line crosses Darkness, which is Difficult Terrain for a creature that can't see in it"; } catch (e) { /* no light to read */ }
  }
  return "";
}


/** Squares of movement between two points (grid units divided by the scene's distance per square). */
export function measureSquares(from, to) {
  try {
    const r = canvas.grid.measurePath([{ x: from.x, y: from.y }, { x: to.x, y: to.y }]);
    return num(r.cost || r.distance) / gridUnit();
  } catch (e) { return 0; }
}


/* ------------------------------------------------------------------ */
/* v0.0.496 (Lucas): Drag-to-Advance range preview & Undo Movement (Ctrl+Z) */
/* ------------------------------------------------------------------ */
let dragRangeId = "";
const clearDragRange = () => { if (!dragRangeId) return; dragRangeId = ""; clearRange(); };

/** Pure (v0.0.496): how many squares a token can move on a drag right now (for the live drag movement-limit preview). */
export function dragRangeSquares(c, combat = globalThis.game?.combat) {
  if (!c || !combat?.started) return { squares: 0, par: 0, kind: "walk" };
  if (hasCore(c.actor, "forcedMoveLock") || rulesOfType(c.actor, "limits").some(x => x.rule.cantWillinglyMove)) return { squares: 0, par: 0, kind: "walk" };
  const ev = num(c.getFlag?.(F, "evadeMove"));
  const par = num(c.getFlag?.(F, "diagPar")) % 2;   // v0.0.532: the diagonals' count of the turn, for every movement
  if (ev > 0) return { squares: ev, par, kind: "evade" };
  const fr = num(c.getFlag?.(F, "freeMove")), ml = num(c.getFlag?.(F, "moveLeft"));
  const walk = num(c.actor ? basicSpeed(c.actor, "advance") : 0);   // v0.0.781: a dragged move is an Advance (its Speed rules count)
  if (fr + ml > 0) return { squares: Math.round((fr + ml) * 100) / 100, par, kind: "walk", fresh: walk >= 1 && fr >= walk };   // v0.0.792: an untouched Advance
  if (combat.combatant?.id !== c.id) return { squares: 0, par: 0, kind: "walk" };
  const next = newAdvanceSpeed(c);   // v0.0.942
  if (getAP(c) >= 1 && next > 0) return { squares: next, par, kind: "walk", fresh: next >= 1 };
  return { squares: 0, par: 0, kind: "walk" };
}

/* The undo list. v0.0.832 (Lucas, 2026-12-17: the list is shared; the GM and the creature's owner can undo its last move): it is kept on the
   combatant (flags.twod12.moveUndo, written with the move's payment), so every client reads the same list and it survives a reload. It was a
   list in the memory of the client that moved. Its entries are this turn's (the turn's start removes it). */
const undoingTokens = new Set();
const cloneVal = v => { try { return globalThis.foundry?.utils?.deepClone ? foundry.utils.deepClone(v) : JSON.parse(JSON.stringify(v ?? null)); } catch (e) { return v; } };

/** Snapshot a combatant's movement state immediately before chargeMovement mutates it. */
export function snapshotMoveUndo(c, undoCtx, cost) {
  const combat = globalThis.game?.combat;
  return {
    at: Date.now(),
    combatId: combat?.id ?? "",
    turnKey: turnStamp(combat),
    tokenId: undoCtx.doc?.id ?? c?.tokenId ?? "",
    tokenUuid: undoCtx.doc?.uuid ?? c?.token?.uuid ?? "",
    combatantId: c?.id ?? "",
    name: c?.name ?? undoCtx.doc?.name ?? "Creature",
    from: { x: Number(undoCtx.from?.x) || 0, y: Number(undoCtx.from?.y) || 0, elevation: Number.isFinite(undoCtx.from?.elevation) ? undoCtx.from.elevation : (undoCtx.doc?.elevation ?? 0) },
    to: { x: Number(undoCtx.to?.x) || 0, y: Number(undoCtx.to?.y) || 0, elevation: Number.isFinite(undoCtx.to?.elevation) ? undoCtx.to.elevation : (undoCtx.doc?.elevation ?? 0) },
    histLen: Number(undoCtx.histLen) || 0,
    movementId: String(undoCtx.movementId ?? ""),
    squares: Math.round((Number(cost) || 0) * 100) / 100,
    spentAp: 0,
    enclogId: "",
    openedBanner: false,
    bannerBefore: moveBar?.c?.id === c?.id ? moveBar.info() : null,
    ...(undoCtx.dragged ? { dragged: undoCtx.dragged, dragging: cloneVal(c?.getFlag?.(F, "dragging") ?? null) } : {}),   // v0.1.1: the creatures it dragged go back too
    flags: {
      ...moveBefore(c), ap: getAP(c),   // v0.0.834: freeMove, evadeMove, moveLeft as Move back's snapshot holds them (movestate.mjs)
      advOwn: !!c?.getFlag?.(F, "advOwn"),
      advInteract: !!c?.getFlag?.(F, "advInteract"),
      ignoreTerrain: c?.getFlag?.(F, "ignoreTerrain") ?? null,
      passEnemies: c?.getFlag?.(F, "passEnemies") ?? null,
      noFarther: cloneVal(c?.getFlag?.(F, "noFarther") ?? null)
    },
    turnLog: cloneVal(c?.getFlag?.(F, "turnLog") ?? [])
  };
}

const lastMovementId = new Map();   // a token's id -> the id of Foundry's last movement of it (an entry written before Foundry gave the id)
const everyCombatant = () => { const cs = globalThis.game?.combat?.started ? globalThis.game.combat.combatants : null; return cs?.contents ?? (cs instanceof Map ? [...cs.values()] : [...(cs ?? [])]); };
const undoCombatant = tokenId => (tokenId ? (everyCombatant().find(x => x.tokenId === tokenId) ?? null) : null);
const undoList = c => currentUndo(c?.getFlag?.(F, "moveUndo"), globalThis.game?.combat?.id ?? "", turnStamp(globalThis.game?.combat));
const refreshUndoButton = () => { try { freeBar?._refreshUndo?.(); } catch (e) { /* ignore */ } };
/** A token's undo entries are dropped (another Action was used, Move back took the move back). Written by its owner or the GM. */
export async function clearMoveUndo(tokenId = null) {
  const c = undoCombatant(tokenId);
  try { if (c?.getFlag?.(F, "moveUndo")?.length && (c.isOwner || globalThis.game?.user?.isGM)) await c.unsetFlag(F, "moveUndo"); } catch (e) { /* not ours to write */ }
  refreshUndoButton();
}
/** An entry made outside a payment goes on its creature's list (a payment writes its own, in its update). */
export async function recordMoveUndo(entry) {
  const c = undoCombatant(entry?.tokenId);
  if (c) await c.update({ [`flags.${F}.moveUndo`]: undoWith(undoList(c), entry) });
  refreshUndoButton();
}
/** v0.0.881: a token's undo entries, oldest first (Move back finds its move's log line). */
export const undoEntries = tokenId => undoList(undoCombatant(tokenId));
/** The newest undo entry of a token (no id: of any creature in the combat). */
export function peekMoveUndo(tokenId = null) {
  if (tokenId) return undoList(undoCombatant(tokenId)).at(-1) ?? null;
  let top = null;
  for (const c of everyCombatant()) { const e = undoList(c).at(-1); if (e && (!top || num(e.at) > num(top.at))) top = e; }
  return top;
}
export const canUndoMove = (tokenId = null) => !!peekMoveUndo(tokenId);

/** Pick which token's combat movement Ctrl+Z should undo (selected token, or active combatant if none selected). */
export function pickUndoTokenId() {
  if (!globalThis.game?.combat?.started) return "";
  const controlled = (globalThis.canvas?.tokens?.controlled ?? []).filter(t => t?.isOwner || globalThis.game?.user?.isGM);
  if (controlled.length === 1) return canUndoMove(controlled[0].id) ? controlled[0].id : "";
  if (controlled.length > 1) {
    const tops = controlled.map(t => peekMoveUndo(t.id)).filter(Boolean).sort((x, y) => num(y.at) - num(x.at));
    return tops[0]?.tokenId ?? "";
  }
  const active = globalThis.game.combat.combatant;
  if (active?.tokenId && (active.isOwner || globalThis.game.user?.isGM) && canUndoMove(active.tokenId)) return active.tokenId;
  return "";
}

/**
 * v0.0.496 (Lucas): Undo the last combat movement for `target` (Token, TokenDocument, tokenId, or auto-picked).
 * Reverts both 2d12 movement/AP/banner/range/logs AND Foundry V14's built-in movementHistory/ruler via revertRecordedMovement(movementId).
 */
export async function undoLastMove(target = null, { alreadyMoved = false, backTo = null } = {}) {
  const tokenId = typeof target === "string"
    ? target
    : (target?.document?.id ?? target?.id ?? pickUndoTokenId());
  if (!tokenId) return false;
  const c = undoCombatant(tokenId);
  if (!c) return false;
  // v0.0.832: after the creature's queued payments (an undo right after a drag finds that drag's entry), and in the queue itself
  return queueMove(c, () => undoNow(c, tokenId, target, { alreadyMoved, backTo }), null);
}
async function undoNow(c, tokenId, target, { alreadyMoved, backTo }) {
  const list = undoList(c), entry = list.at(-1);
  if (!entry) return false;
  // Foundry's own undo (backTo: where it puts the token) is this entry's only when it goes back to where the entry's move started
  if (backTo && Math.hypot(num(backTo.x) - entry.from.x, num(backTo.y) - entry.from.y) > 2) return false;
  const doc = (typeof target === "object" && target ? (target.document ?? (target.x !== undefined ? target : null)) : null)
    ?? globalThis.canvas?.tokens?.get?.(entry.tokenId)?.document
    ?? c?.token
    ?? null;
  if ((doc && !doc.isOwner && !globalThis.game?.user?.isGM) || (c && !c.isOwner && !globalThis.game?.user?.isGM)) return false;

  undoingTokens.add(entry.tokenId);
  try {
    clearDragRange();
    if (!alreadyMoved && doc) {
      let reverted = false;
      const hist = Array.isArray(doc.movementHistory) ? doc.movementHistory : [];
      const lastW = hist.length ? hist[hist.length - 1] : null;
      const moveId = String(lastW?.movementId || entry.movementId || lastMovementId.get(entry.tokenId) || "");
      // v0.0.497 (Lucas): pass the exact movementId to Foundry V14 revertRecordedMovement(movementId) so ONLY this drag is undone
      // directly to entry.from via displace (omitting movementId reverts the entire turn's history back to the start square!).
      // v0.0.834: moveops.mjs revertRecorded (Move back takes a movement back the same way)
      const res = await revertRecorded(doc, moveId, entry.histLen);
      if (res !== undefined) {
        const atFrom = Math.hypot((Number(doc.x) || 0) - entry.from.x, (Number(doc.y) || 0) - entry.from.y) <= 2;
        const stillAtTo = Math.hypot((Number(doc.x) || 0) - entry.to.x, (Number(doc.y) || 0) - entry.to.y) <= 2;
        reverted = atFrom || (res === true && stillAtTo);
      }
      if (!reverted) {
        const pos = { x: entry.from.x, y: entry.from.y, ...(Number.isFinite(entry.from.elevation) ? { elevation: entry.from.elevation } : {}) };
        await doc.update(pos, moveOpts("undo", { animate: false }));
        if (entry.histLen === 0 && typeof doc.clearMovementHistory === "function") {
          try { await doc.clearMovementHistory(); } catch (e) { /* ignore */ }
        }
      }
    }

    if (entry.openedBanner && moveBar?.c?.id === c?.id) moveBar.cancel();
    if (c && globalThis.game?.combat?.combatants?.has?.(c.id)) {
      const f = entry.flags;
      const patch = {
        [`flags.${F}.ap`]: f.ap,
        [`flags.${F}.evadeMove`]: f.evadeMove,
        [`flags.${F}.freeMove`]: f.freeMove,
        [`flags.${F}.moveLeft`]: f.moveLeft,
        [`flags.${F}.diagPar`]: f.diagPar,
        [`flags.${F}.advOwn`]: f.advOwn,
        [`flags.${F}.advInteract`]: f.advInteract,
        [`flags.${F}.turnLog`]: entry.turnLog,
        // v0.0.832: passEnemies too (it was kept in the entry and never put back: an undone last square of a Tumble's Evade lost it)
        ...["ignoreTerrain", "passEnemies", "noFarther"].reduce((o, k) => ({ ...o, ...(f[k] ? { [`flags.${F}.${k}`]: f[k] } : unset(`flags.${F}.${k}`)) }), {}),
        ...unset(`flags.${F}.sneakAt`),
        ...(entry.dragging ? { [`flags.${F}.dragging`]: entry.dragging } : {}),
        [`flags.${F}.moveUndo`]: list.slice(0, -1)
      };
      await c.update(patch);
      if (entry.bannerBefore) {
        if (moveBar?.c?.id === c.id) moveBar.restore(entry.bannerBefore);
        else {
          const bLeft = f.evadeMove + f.freeMove + (entry.bannerBefore.drag ? f.moveLeft : 0);
          if (bLeft > 0) moveBanner(c, entry.bannerBefore.kind, entry.bannerBefore.granted, entry.bannerBefore.name, { drag: entry.bannerBefore.drag, ap: entry.bannerBefore.ap, skipLive: true, note: entry.bannerBefore.note ?? "", crawl: !!entry.bannerBefore.crawl });
        }
      }
      const rem = f.evadeMove + f.freeMove + f.moveLeft;
      if (rem > 0) showRange(c, rem, entry.from, f.diagPar % 2);
      else clearRange();
    }
    for (const h of entry.dragged ?? []) { const d = await fromUuid(h.uuid); if (d) await moveHeld(d, h, "undo"); }
    if (entry.enclogId) { try { patchLine(entry.enclogId, { off: true, why: "Undone" }); } catch (e) { /* no log */ } }
    refreshUndoButton();
    const apNote = entry.spentAp > 0 ? `, +${entry.spentAp} AP` : "";
    globalThis.ui?.notifications?.info?.(`Undid ${entry.name}'s movement (${entry.squares} sq${apNote}).`);
    return true;
  } finally {
    undoingTokens.delete(entry.tokenId);
  }
}

/** Synchronous keybinding entry point for Ctrl+Z: returns true ONLY when a 2d12 combat move is undone (otherwise lets Foundry's default Ctrl+Z run). */
export function undoMoveShortcut() {
  const el = globalThis.document?.activeElement;
  if (el && (/^(INPUT|TEXTAREA|SELECT)$/i.test(el.tagName) || el.isContentEditable)) return false;
  if (globalThis.canvas?.activeLayer && globalThis.canvas?.tokens && canvas.activeLayer !== canvas.tokens) return false;
  const tid = pickUndoTokenId();
  if (!tid) return false;
  undoLastMove(tid).catch(e => console.warn("twod12 | undo movement", e));
  return true;
}

export function registerMovement() {
  // v0.0.351: the Alt-drag preview follows the dragged token's preview; it goes when Alt is released or the drag ends
  Hooks.on("refreshToken", token => {
    try {
      if (!game.user.isGM || !canvas?.grid?.isSquare) return;
      if (token.isPreview) { if (game.keyboard?.isModifierActive?.("Alt")) drawDragPreview(token); else clearDragPreview(); }
      else if (dragPreviewShown() && !(canvas.tokens?.preview?.children ?? []).length) clearDragPreview();
    } catch (e) { clearDragPreview(); }
  });
  // v0.0.496 (Lucas): dragging a token in combat shows its movement limit on the map (just like clicking Advance), for both GM and players.
  Hooks.on("refreshToken", token => {
    try {
      if (!canvas?.grid?.isSquare || !game.combat?.started) { clearDragRange(); return; }
      if (token.isPreview) {
        if (game.user?.isGM && game.keyboard?.isModifierActive?.("Alt")) { clearDragRange(); return; }
        const orig = token._original?.document ?? canvas.tokens?.get?.(token.id)?.document ?? token.document;
        const c = orig ? currentCombatantFor(orig) : null;
        if (!c || !c.isOwner) { clearDragRange(); return; }
        if (rangeGfx && !dragRangeId) return;
        if (dragRangeId !== orig.id) {
          const info = dragRangeSquares(c, game.combat);
          if (info.squares > 0) { showRange(c, info.squares, homePos(orig), info.par, { minOne: !!info.fresh }); dragRangeId = orig.id; }
          else clearDragRange();
        }
      } else if (dragRangeId && !(canvas.tokens?.preview?.children ?? []).length) {
        clearDragRange();
      }
    } catch (e) { clearDragRange(); }
  });
  const checkDragRangeGone = () => setTimeout(() => { if (dragRangeId && !(canvas?.tokens?.preview?.children ?? []).length) clearDragRange(); }, 80);
  globalThis.window?.addEventListener?.("pointerup", checkDragRangeGone);
  globalThis.window?.addEventListener?.("keydown", ev => { if (ev.key === "Escape") checkDragRangeGone(); });
  globalThis.window?.addEventListener?.("keyup", ev => { if (ev.key === "Alt") clearDragPreview(); });
  try { installDarknessCost(); } catch (e) { console.warn("twod12 | Darkness cost", e); }   // (this runs when Foundry is ready: the Token class is final)
  // v0.0.350: the GM's Alt-drag is Forced Movement (forcedDrag); Foundry's own move is cancelled
  Hooks.on("preMoveToken", (doc, movement, operation) => {
    try {
      if (!game.user.isGM || moveKind(operation) || movement?.method === "undo") return;
      if (!game.keyboard?.isModifierActive?.("Alt") || !canvas?.grid?.isSquare || !movement?.destination) return;
      forcedDrag(doc, movement.destination).catch(e => console.warn("twod12 | Alt-drag Forced Movement", e));
      return false;
    } catch (e) { return; }
  });
  // The movement area never outlives its use: it goes when the combat ends, when the scene changes, and (outside combat) when its token moves.
  Hooks.on("combatTurnChange", () => { clearDragRange(); refreshUndoButton(); });   // v0.0.832: the undo list is the combatant's (its turn's start removes it)
  Hooks.on("deleteCombat", () => { clearLooseMove(); refreshUndoButton(); });
  Hooks.on("canvasReady", () => { clearLooseMove(); refreshUndoButton(); });
  Hooks.on("updateCombatant", (cb, ch) => { if (ch?.flags?.[F] && "moveUndo" in ch.flags[F]) refreshUndoButton(); });   // another client moved it or undid its move
  // After a move (every client): an undone movement leaves its Trail, and the undo entry takes Foundry's movement id. (The Effects that end
  // when their origin stops threatening are checked by unthreatened.mjs, once a move, since v0.0.829.)
  Hooks.on("moveToken", (doc, movement, operation) => {
    if (moveKind(operation) === "lean") return;
    // v0.0.613 (Trail): an undone movement takes its steps off an open Trail
    if ((movement?.method === "undo" || moveKind(operation) === "undo") && movement?.destination) import("./trail.mjs").then(m => m.trailUndo(doc, movement.destination)).catch(e => console.warn("twod12 | Trail undo", e));
    if (movement?.id && movement?.method !== "undo") lastMovementId.set(doc.id, String(movement.id));
  });
  Hooks.on("updateToken", (doc, changes, options) => {
    if (moveKind(options) !== "lean" && looseId && doc.id === looseId && ("x" in changes || "y" in changes)) clearLooseMove();
  });
  Hooks.on("preMoveToken", (doc, movement, operation) => {
    if (movement?.method === "undo") {
      // Foundry's own undo of a move: never charged as a new movement, and this system's state is given back too (the entry whose move started
      // where the undo ends; undoLastMove waits for the payments still queued)
      try { if (!undoingTokens.has(doc.id) && movement?.destination) undoLastMove(doc, { alreadyMoved: true, backTo: { x: movement.destination.x, y: movement.destination.y } }).catch(e => console.warn("twod12 | undo movement refund", e)); } catch (e) { console.warn("twod12 | undo movement refund", e); }
      return;
    }
    if (moveKind(operation)) return;   // a move this system makes (moveops.mjs): its caller pays for it, or no one does
    // v0.0.832 (Lucas, 2026-12-17: "Yes, recommended"): a move whose check throws is refused, the token stays. Before, it went through and a
    // fallback charged it 300 ms later by a simpler price.
    try {
      const c = currentCombatantFor(doc);
      let pc = null, st0 = null;
      const plan = planMove({
        name: doc.name, actor: doc.actor, started: game.combat?.started,
        holdsToken: () => game.combat.combatants?.some?.(x => x.tokenId === doc.id),
        forcedMoveLock: () => hasCore(doc.actor, "forcedMoveLock"),
        limitRules: () => rulesOfType(doc.actor, "limits"),
        ignoresDt: () => ignoresDtAlways(doc.actor) || (isAdvance(st0) && advanceFree(doc.actor)),
        big: () => (Number(doc.width) || 1) > 1 || (Number(doc.height) || 1) > 1,
        mover: () => (c ? { name: c.name, offTurn: game.combat?.combatant?.id !== c.id, flags: (st0 = latestMoveState(c)) } : null),
        drag: path => dragOfPiece(c, st0, doc, path, newAdvanceSpeed(c)),
        piece: () => {
          const to = movement?.destination ?? { x: doc.x, y: doc.y };
          const origin = leanOf(doc) ? homePos(doc) : (movement?.origin ?? { x: doc.x, y: doc.y });   // a Leaning token is nudged: it moves from its own square
          const leg = movedLeg(movement), path = [origin, ...leg.via, to];
          // only the drag's last point is its end: when Foundry's last pending waypoint isn't this update's destination, it is the end (v0.0.588)
          const pendW = movement?.pending?.waypoints ?? [], lastW = pendW.at(-1);
          const endPt = lastW && (Math.round(lastW.x) !== Math.round(to.x) || Math.round(lastW.y) !== Math.round(to.y)) ? { x: lastW.x, y: lastW.y } : null;
          return (pc = { origin, to, path, own: ownLeg(doc, path), foundry: { distance: leg.distance, cost: leg.cost }, unit: gridUnit(),
            way: cutThrough => creaturesOnPath(doc, path, { ignoring: cutThrough }),
            endAfter: endPt ? cutThrough => creaturesOnPath(doc, [to, endPt], { ignoring: cutThrough }).endIn : null,
            diagonals: () => diagonalsOn(path) });
        },
        measure: measureSquares,
        limits: () => readMoveLimits(doc).map(l => ({ how: l.how, dir: l.dir, name: l.name, tokenName: l.token.name, at: { x: l.token.document.x, y: l.token.document.y } })),
        distanceFrom: (id, at) => { const tgt = canvas.tokens?.get?.(id); return tgt ? tokenDistance({ document: { x: at.x, y: at.y, width: doc.width, height: doc.height, elevation: doc.elevation ?? 0 } }, tgt) : null; },
        tokenAt: id => { const tgt = canvas.tokens?.get?.(id); return tgt ? { x: tgt.document.x, y: tgt.document.y } : null; },
        get gridSize() { return canvas?.grid?.size ?? 100; }, rulerCountsDifficult
      });
      // v0.0.793 (Cuir Bouilli): its first square of Difficult Terrain is used ("dt0"); v0.0.832: written in the creature's queue
      const st1 = plan.setTerrain ? { ...st0, ignoreTerrain: plan.setTerrain } : st0;
      if (!plan.ok) {
        warn(plan.why);   // v0.1.25 (Lucas): a refused drag keeps Cuir Bouilli's free square (plan.setTerrain is a paid piece's alone)
        if (plan.log) { try { logBlocked(doc, plan.log.what, plan.log.mode); } catch (e) { /* no log */ } }
        if (plan.openCharge) { try { if (!chargePickOpen()) openChargePicker(c, doc.object); } catch (e) { /* no canvas */ } }
        return false;
      }
      if (!plan.charge) return;
      const { origin, to, path } = pc, { squares, par } = plan;
      const undoCtx = { doc, from: { x: origin.x, y: origin.y, elevation: doc.elevation ?? 0 }, to: { x: to.x, y: to.y, elevation: to.elevation ?? doc.elevation ?? 0 }, histLen: Array.isArray(doc.movementHistory) ? doc.movementHistory.length : 0, movementId: movement?.id ?? "" };
      const dragged = draggedBy(c, st0);
      if (dragged.length) { dragStarts(c); undoCtx.dragged = dragged.map(t => ({ uuid: t.document.uuid, x: t.document.x, y: t.document.y })); }
      // v0.0.613 (Trail): the piece's path goes on an open Trail; once its free squares are used up, the Trail is placed
      const trailOn = !!c.getFlag(F, "trail") && num(st1.freeMove) > 0;
      // the state once this piece is paid, for the piece that follows it (the same sums the payment makes: spendState)
      const paidNow = spendState(st1, { cost: wholeCost(squares, !globalThis.canvas?.grid?.isGridless), ...advanceSpeeds(c), oneSquare: stepIsOneSquare(undoCtx.from, undoCtx.to), par }), after = paidNow.next;
      // v0.0.876 (E9): a toll (Crooked Step) is asked through the Advance on the HUD (its bar), never by a drag that starts a Move Action
      const falling = !!c.getFlag(F, "tollFall"), due = !!paidNow.spent && !falling && !!tollFor(doc.actor, { traits: ["move"], basicKey: "advance" });
      if (tollRefusesDrag({ spent: paidNow.spent, useEvade: paidNow.useEvade, due, falling })) {
        warn(falling ? `${doc.name} moves only the squares the toll left, then falls: this drag goes farther.` : `${doc.name}'s Move Action has a price to choose first: use Advance from the HUD.`);
        return false;
      }
      queueMove(c, async () => {
        if (plan.setTerrain) await setTerrainFlag(c, plan.setTerrain);
        if (trailOn) await (await import("./trail.mjs")).trailPiece(c, path);
        await payMovement(c, squares, to, { par, undoCtx });
        if (trailOn) await (await import("./trail.mjs")).trailAfterPiece(c);
        if (dragged.length) await afterDragPiece(c, [...path.slice(0, -1), undoCtx.to]);
      }, after).catch(e => console.error("twod12 | could not charge movement", e));
    } catch (e) {
      console.error("twod12 | the move could not be checked: refused", e);
      warn(`${doc?.name ?? "That token"}'s move could not be checked, so it was refused (the error is in the console, F12). The GM's Alt-drag still moves it, as Forced Movement.`);
      return false;
    }
  });
  import("./socket.mjs").then(({ registerSocketHandler }) => {
    registerSocketHandler("pushPath", async data => { const d = await fromUuid(data.tokenUuid); if (d) await moveThrough(d, data.points ?? [], "forced", { reposition: !!data.reposition }); }, { gmOnly: true });
    registerSocketHandler("pushMove", async data => {
      const doc = await fromUuid(data.tokenUuid);
      if (doc) await doc.update({ x: data.x, y: data.y }, (data.reposition ? repositionOpts : more => moveOpts("forced", more))({ animate: true, animation: { movementSpeed: TWOD12.pushSpeed, easing: "easeOutCubic" } }));
    }, { gmOnly: true });
  }).catch(() => {});
}


/* ------------------------------------------------------------------ */
/* The area a token can still move: shown after a @Move button, gone after the move  */
/* ------------------------------------------------------------------ */
let rangeGfx = null;
export function clearRange() { dragRangeId = ""; try { rangeGfx?.destroy(); } catch (e) { /* already gone */ } rangeGfx = null; }


/**
 * v0.0.689 (pathfinding; Lucas, playtest 26): the rules of a movement area, shared by the drawn area (showRange) and the route a drag takes
 * (pathfind.mjs), so both say the same: where a step is blocked (a wall, an enemy's space, two enemies corner to corner, a "can't" Movement limit)
 * and what entering a square costs more (Difficult Terrain: Darkness, a region, a Zone, an ally's space). tok: the token; c: its combatant or null;
 * o: its top-left square. Returns { cells, own, blocked(a, b), enterCost(cell), whoAt(cell) }.
 */
export function moveRulesFor(tok, c, o) {
  const w = Math.max(1, Math.round(tok.document.width)), h = Math.max(1, Math.round(tok.document.height));
  const cells = [];
  for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) cells.push({ i: o.i + i, j: o.j + j });
  const pt = ({ i, j }) => cellCenter(i, j);
  // v0.0.224: Difficult Terrain for this creature (Darkness it can't see in, a Difficult Terrain area, an unwilling creature's space): an Advance
  // pays 1 more to enter it, an Evade can't enter it (unless it ignores terrain, Cut Through). v0.0.833: the rule and its facts are the
  // ruler's (moverules.mjs; moverOf, squaresFor)
  const m = moverOf(tok.document, c ?? null), { evading, ignoring, passing } = m, memo = new Map();
  // the core rework batch 4: a creature's square: an enemy's blocks (unless it passes), an ally's or a Down creature's is Difficult Terrain (an Evade can cross it); dead ("none") tokens occupy no square
  const whoAt = cell => {
    const ks = creaturesIn(cell, [tok.id]).map(o2 => wayKind(o2, tok.document)).filter(k => k && k !== "none");
    return ks.includes("block") ? "block" : ks.includes("dt") ? "dt" : "";
  };
  const own = new Set(cells.map(x => `${x.i},${x.j}`));
  const limits = readMoveLimits(tok.document).map(l => ({ ...l, d0: limitSquares(o, l.token) }));
  const cantLimits = limits.filter(l => l.how !== "difficult");
  const diffLimits = limits.filter(l => l.how === "difficult");
  const cantCell = cell => cantLimits.some(l => moveLimitBreaks(l.dir, l.d0, limitSquares(cell, l.token)));
  // a "Difficult Terrain" Movement limit is judged by the step (from the square it leaves; the area's start when the caller gives none), as the
  // ruler judges it (v0.0.833: it was judged from the area's start for every square)
  const facts = (cell, from) => {
    const k = `${cell.i},${cell.j}${diffLimits.length && from ? `<${from.i},${from.j}` : ""}`;
    if (!memo.has(k)) memo.set(k, squaresFor(m, [cell], { from: from ?? o, at: cell, limits: diffLimits, noCreatures: own.has(`${cell.i},${cell.j}`) }));
    return memo.get(k);
  };
  const costs = new Map();
  const difficult = (cell, from = null) => { try { return squareHard(m, facts(cell, from)).terrain; } catch (e) { return false; } };
  // v0.0.582: an Evade's area doesn't cross a Bloodied or Unconscious enemy's space (only an ally's); v0.0.589: an ally's space costs an Evade
  // nothing; v0.0.709 (book, Tumble): during a Tumble a Bloodied enemy's space counts as a normal square (moverules.mjs enterCostOf)
  const enterCost = (cell, from = null) => {
    const k = `${cell.i},${cell.j}${diffLimits.length && from ? `<${from.i},${from.j}` : ""}`;
    if (!costs.has(k)) { let v = 0; try { v = m.drag && barredAreas([cell], m.dragged).length ? Infinity : enterCostOf(m, facts(cell, from)); } catch (e) { v = 0; } costs.set(k, v); }
    return costs.get(k);
  };
  const betweenTwo = (a, b) => a.i !== b.i && a.j !== b.j && whoAt({ i: a.i, j: b.j }) === "block" && whoAt({ i: b.i, j: a.j }) === "block";   // batch 4: two enemies corner to corner
  const cornerShut = (a, b) => ownCorners() && a.i !== b.i && a.j !== b.j && solidCorner(cornerOf(a, b));   // v0.0.983: the point between the two squares
  const blocked = (a, b) => wallBetween(pt(a), pt(b)) || cornerShut(a, b) || (!own.has(`${b.i},${b.j}`) && (cantCell(b) || (!passing && (whoAt(b) === "block" || betweenTwo(a, b)))));
  const freeOnce = m.firstFree ? (cell, from = null) => { try { return freeSquare(m, facts(cell, from)); } catch (e) { return false; } } : null;   // v0.1.24: Cuir Bouilli's free square, one a way
  return { cells, own, blocked, enterCost, freeOnce, whoAt, difficult, cantCell, cantLimits, evading, ignoring };
}

/** v0.0.588 (playtest 14: "Diagonals are not counting for the whole turn except for the foundry ruler"): the turn's diagonal count, for an area drawn
 *  for a granted movement (a Setup's, an Evade's); the drag itself already priced it (diagPar). */
export const diagParOf = c => num(c?.getFlag?.(F, "diagPar")) % 2;
/** Draw the area around the combatant's token (or around a position it is about to be at). */
export function showRange(c, squares, dest = null, par = 0, { minOne = false } = {}) {
  clearRange();
  try {
    const tok = c.token?.object;
    if (!tok || !canvas.grid?.isSquare || squares <= 0) return;
    const hp = homePos(tok.document), o = canvas.grid.getOffset({ x: dest?.x ?? hp.x, y: dest?.y ?? hp.y });
    const { cells, blocked, enterCost, freeOnce, whoAt, own, difficult, cantCell, cantLimits, evading, ignoring } = moveRulesFor(tok, c, o);
    let area0 = reachableSpace(cells, squares, blocked, par, enterCost, freeOnce);   // v0.0.692: a Large creature's whole space
    if (minOne && squares >= 1) { const have = new Set(area0.map(x => `${x.i},${x.j}`)); for (const x of oneStepSpaces(cells, blocked, enterCost)) if (!have.has(`${x.i},${x.j}`)) { have.add(`${x.i},${x.j}`); area0.push(x); } }   // v0.0.792
    // v0.0.532 (Lucas, playtest 11: "The Advance area isn't clear anymore, I think its because it isnt taking into account allies being difficult
    // terrain"): an ally's (or an Unconscious creature's) space is crossed at 1 more a step (v0.0.533; it said double) but never ended in: it is left out of the area where the
    // creature can stop, and hatched as the Difficult Terrain it is (rangeStops)
    const { stops: area, through } = rangeStops(area0, whoAt, own);
    rangeGfx = new PIXI.Graphics();
    MK.addOnTop(rangeGfx, MK.Z.FLOOR);   // the movement area stays under the tokens (a large pale area; v0.0.613: the floor tier)
    // v0.0.461 (the map notes' redesign, b and c): where it can stop in pale ink (blue had no meaning); an Evade's edge dashed (only an Evade is);
    // its Difficult Terrain hatched: inside an Advance's area (it costs 1 more), and for an Evade (or Movement limit), adjacent blocked squares in red
    fillCells(rangeGfx, area, MK.INK, 0.08);
    const set = new Set(area.map(x => `${x.i},${x.j}`)), gs = canvas.grid.size, segs = [];
    for (const x of area) { const t = canvas.grid.getTopLeftPoint({ i: x.i, j: x.j });
      if (!set.has(`${x.i - 1},${x.j}`)) segs.push([t.x, t.y, t.x + gs, t.y]); if (!set.has(`${x.i + 1},${x.j}`)) segs.push([t.x, t.y + gs, t.x + gs, t.y + gs]);
      if (!set.has(`${x.i},${x.j - 1}`)) segs.push([t.x, t.y, t.x, t.y + gs]); if (!set.has(`${x.i},${x.j + 1}`)) segs.push([t.x + gs, t.y, t.x + gs, t.y + gs]); }
    for (const [x0, y0, x1, y1] of segs) { if (evading) MK.dashLine(rangeGfx, { x: x0, y: y0 }, { x: x1, y: y1 }, { color: MK.INK, alpha: 0.85, width: 2 }); else { rangeGfx.lineStyle(2, MK.INK, 0.75); rangeGfx.moveTo(x0, y0); rangeGfx.lineTo(x1, y1); } }
    const hatch = (cell, color, alpha) => { const t = canvas.grid.getTopLeftPoint({ i: cell.i, j: cell.j }), n = 4; rangeGfx.lineStyle(1.5, color, alpha); for (let k = 1; k <= n * 2 - 1; k++) { const d = (k / (n * 2)) * 2 * gs; const ax = t.x + Math.max(0, d - gs), ay = t.y + Math.min(d, gs), bx = t.x + Math.min(d, gs), by = t.y + Math.max(0, d - gs); rangeGfx.moveTo(ax, ay); rangeGfx.lineTo(bx, by); } };
    const nearBlocked = () => {
      const near = new Set();
      for (const x of area) for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { const k = `${x.i + di},${x.j + dj}`; if (!set.has(k) && !own.has(k)) near.add(k); }
      return near;
    };
    if (!ignoring) {
      if (!evading) { for (const x of area) if (!own.has(`${x.i},${x.j}`) && difficult(x)) hatch(x, MK.INK, 0.35); }
      else { for (const k of nearBlocked()) { const [i, j] = k.split(",").map(Number); if (difficult({ i, j })) hatch({ i, j }, MK.RED, 0.55); } }
    }
    for (const x of through) hatch(x, MK.INK, 0.35);   // v0.0.532: an ally's space it can cross (an Evade too), not stop in
    if (cantLimits.length) {
      for (const k of nearBlocked()) { const [i, j] = k.split(",").map(Number); if (cantCell({ i, j })) hatch({ i, j }, MK.RED, 0.55); }
    }
    // v0.0.728 (Lucas: Sneak's overlay): while it Sneaks, the squares where a creature it is Unsensed to would see it (Hidden to it there): a
    // light gold square, drawn when known (hide.mjs sneakRevealCells), on this area's own Graphics (gone with it)
    if (c?.getFlag?.(F, "sneaking")) {
      const g = rangeGfx;
      import("./hide.mjs").then(H => H.sneakRevealCells(tok, area)).then(list => {
        if (g !== rangeGfx || g.destroyed || !list.length) return;
        for (const x of list) { const t = canvas.grid.getTopLeftPoint({ i: x.i, j: x.j }); g.lineStyle(1.5, MK.GOLD, 0.55).beginFill(MK.GOLD, 0.14).drawRect(t.x + 3, t.y + 3, gs - 6, gs - 6).endFill(); }
        trace("hide", { op: "sneakOverlay", who: tok.name, squares: list.length, of: area.length });
      }).catch(e => console.warn("twod12 | Sneak's overlay", e));
    }
  } catch (e) { console.warn("twod12 | could not draw the movement area", e); }
}


/* ------------------------------------------------------------------ */
/* v0.0.218 (Lucas): the Charge picker. Charge is Straight Line movement, so it is aimed like a Line: from the creature's square to the     */
/* square clicked (the destination), with the Line's squares and one tie side; it moves the token there itself (no dragging).            */


