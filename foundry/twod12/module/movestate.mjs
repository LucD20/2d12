// v0.0.831 (the movement reorganization, step 6; foundry/move-audit.md): the combatant's movement state, in one place.
// A creature's movement in a combat is held on its combatant, in flags (flags.twod12.*). This file names them, reads them, and builds every
// update that grants a movement or ends one, so the resets can't drift apart again (seven places each kept its own list).
//   - reading: MOVE_FLAGS, moveState (every flag at once), terrainMode / terrainOf (how the movement treats Difficult Terrain)
//   - ending: endUpdate (pure: the update of each way a movement ends), endMoveState (writes it)
//   - granting: grantUpdate (pure: one update for all a granted movement sets), setTerrainFlag (Cuir Bouilli's first square, once used)
// Pure but for endMoveState and setTerrainFlag (one write each); the tests load it without Foundry.
import { unset } from "./util.mjs";

const F = "twod12";
const num = v => Number(v) || 0;
const key = name => `flags.${F}.${name}`;

/** Every movement flag a combatant holds. */
export const MOVE_FLAGS = ["evadeMove", "freeMove", "moveLeft", "diagPar", "ignoreTerrain", "passEnemies", "noFarther", "lineTo", "charge", "sneaking", "offTurnAt",
  "advOwn", "advInteract", "thenMove", "trail", "stowAfter", "chargeUse", "sneakAt", "moveUndo", "tollFall", "dragging", "stops"];   // v0.0.876: tollFall (E9, a toll refused)

/** How many times a movement of this combatant was disrupted (a count: who waits for a movement compares it before and after; setup.mjs). */
export const stopsOf = c => num(c?.getFlag?.(F, "stops"));

/** The combatant's movement flags, as one plain object (what planMove's `mover` gets). */
export const moveState = (c, names = MOVE_FLAGS) => Object.fromEntries(names.map(n => [n, c?.getFlag?.(F, n)]));

/**
 * How a movement treats Difficult Terrain, from its `ignoreTerrain` flag:
 *   "all"        (the flag true; Cut Through): terrain costs nothing extra and the movement passes through creatures
 *   "dt"         (a Crawl): Difficult Terrain costs nothing extra; creatures are in the way as for any movement
 *   "firstFree"  ("dt1"; Cuir Bouilli's Evade): it may enter Difficult Terrain, and its first square of it costs nothing extra
 *   "firstUsed"  ("dt0"): the same Evade after that square: it enters Difficult Terrain at its cost
 *   null         none of these
 * v0.0.831: every reader asks this. The ruler's step cost read any value as "ignores all terrain", so Cuir Bouilli's Evade paid nothing in
 * Darkness, a Zone's Difficult Terrain or a Movement limit's.
 */
export function terrainMode(flag) {
  return flag === true ? "all" : flag === "dt" ? "dt" : flag === "dt1" ? "firstFree" : flag === "dt0" ? "firstUsed" : null;
}
/** The modes whose Difficult Terrain costs nothing extra at all. */
export const terrainFree = mode => mode === "all" || mode === "dt";
/** The modes of Cuir Bouilli's Evade (it enters Difficult Terrain; one square of it is free). */
export const terrainFirst = mode => mode === "firstFree" || mode === "firstUsed";
export const terrainOf = c => terrainMode(c?.getFlag?.(F, "ignoreTerrain"));

/** The audit, F2-006 (book, Chapter 3): is the movement these flags hold (or the next drag, with none) an Advance, the Action's own or one inside
 *  another Action? An Evade, a Charge and a Crawl ("dt" squares) are not. Pure. */
export const isAdvance = f => !(num(f?.evadeMove) > 0) && !f?.charge && !(terrainMode(f?.ignoreTerrain) === "dt" && num(f?.freeMove) > 0);

// How a movement ends: what goes to 0 and what is removed. Each list is what its place cleared before v0.0.831 (kept as it was).
const ENDS = {
  evadeSpent: { drop: ["ignoreTerrain", "passEnemies", "noFarther"] },                                  // an Evade's last square was moved
  crawlSpent: { drop: ["ignoreTerrain"] },                                                               // a Crawl's last free square was moved
  advanceInstead: { zero: ["evadeMove"], drop: ["ignoreTerrain", "passEnemies"] },                       // an Evade used as an Advance
  banner: { zero: ["freeMove", "evadeMove"], drop: ["ignoreTerrain", "passEnemies"] },                   // the movement banner's End
  bannerDrag: { zero: ["freeMove", "evadeMove", "moveLeft"], drop: ["ignoreTerrain", "passEnemies"] },   // the same, of a dragged Advance
  ended: { zero: ["freeMove", "evadeMove", "moveLeft"], drop: ["ignoreTerrain", "passEnemies", "noFarther", "lineTo", "tollFall"] },   // End movement (endMoveFor)
  givenUp: { zero: ["freeMove", "evadeMove"], drop: ["charge", "ignoreTerrain", "passEnemies", "noFarther", "lineTo", "tollFall"] },   // End movement of a card's button, a Charge given up (endMovement)
  action: { zero: ["evadeMove"], drop: ["ignoreTerrain", "thenMove", "tollFall"] },                                  // another Action is used (combat.mjs spendAP)
  turn: { zero: ["diagPar", "moveLeft", "freeMove", "evadeMove"], drop: ["ignoreTerrain", "thenMove", "chargeUse", "sneakAt", "moveUndo", "tollFall"] },   // the creature's turn starts
};
export const END_WAYS = Object.keys(ENDS);

/** The update that ends a movement the way `why` names (ENDS); `extra` (other keys of the same update) goes last. Pure. */
export function endUpdate(why, extra = {}) {
  const e = ENDS[why];
  if (!e) throw new Error(`twod12 | no such end of a movement: ${why}`);
  const out = {};
  for (const n of e.zero ?? []) out[key(n)] = 0;
  for (const n of e.drop ?? []) Object.assign(out, unset(key(n)));
  return { ...out, ...extra };
}
export const endMoveState = (c, why, extra = {}) => c.update(endUpdate(why, extra));

/**
 * The one update of a granted movement (grantFreeMove wrote each flag by itself, up to eight writes). Pure.
 * g: { kind ("evade" counts in evadeMove, the others in freeMove), had (the squares it had), n (the squares granted), offTurn (granted off its
 * turn), stamp (the turn it is granted in), terrain (true / "dt" / "dt1" / ""), passEnemies, sneak, wasSneaking, stowAfter, noFarther, lineTo }.
 */
export function grantUpdate(g) {
  const out = { [key(g.kind === "evade" ? "evadeMove" : "freeMove")]: num(g.had) + num(g.n) };
  if (g.offTurn) { out[key("offTurnAt")] = g.stamp; out[key("diagPar")] = 0; }
  if (g.terrain) out[key("ignoreTerrain")] = g.terrain;
  if (g.passEnemies) out[key("passEnemies")] = true;
  if (g.sneak) out[key("sneaking")] = true;
  else if (g.wasSneaking) Object.assign(out, unset(key("sneaking")));
  if (g.stowAfter) out[key("stowAfter")] = g.stowAfter;
  if (g.noFarther) out[key("noFarther")] = g.noFarther;
  if (g.lineTo) out[key("lineTo")] = g.lineTo;
  return out;
}
/** Cuir Bouilli's first free square of Difficult Terrain was used ("dt0"). */
export const setTerrainFlag = (c, value) => c.setFlag(F, "ignoreTerrain", value);

/**
 * v0.0.832 (Sneak; foundry/move-audit.md 2.4): the square a Sneak's piece ends on, written with the piece's payment. The payment reaches the
 * other clients before the token's move does, so on a Sneak's last square hide.mjs read "no free squares left" and ended Hide. A move is a
 * Sneak's while the creature is sneaking and either free squares are left or the token arrives on that square.
 */
export function sneakPiece(c, at) {
  if (!c?.getFlag?.(F, "sneaking")) return false;
  if (num(c.getFlag(F, "freeMove")) > 0) return true;
  const s = c.getFlag(F, "sneakAt");
  return !!s && !!at && Math.hypot(num(at.x) - num(s.x), num(at.y) - num(s.y)) <= 2;
}

/* The undo list (v0.0.832, Lucas: the list is shared and survives a reload): flags.twod12.moveUndo on the combatant, the newest entry last. */
export const UNDO_MAX = 10;
/** Pure: the entries of a list that belong to this turn of this combat. */
export const currentUndo = (list, combatId, turnKey) => (Array.isArray(list) ? list.filter(e => !!e && e.combatId === combatId && e.turnKey === turnKey) : []);
/** Pure: the list with one more entry (the oldest dropped past UNDO_MAX). */
export const undoWith = (list, entry) => [...list, entry].slice(-UNDO_MAX);

/** v0.0.834: the movement a creature has before a move, as numbers (Move back's snapshot in moment.mjs and the undo entry both hold it). */
export const moveBefore = c => ({ freeMove: num(c?.getFlag?.(F, "freeMove")), evadeMove: num(c?.getFlag?.(F, "evadeMove")), moveLeft: num(c?.getFlag?.(F, "moveLeft")), ap: num(c?.getFlag?.(F, "ap")), diagPar: num(c?.getFlag?.(F, "diagPar")) });   // v0.0.969: the turn's diagonals too (a Move back left them counted: the next first diagonal cost 2)
