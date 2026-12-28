// v0.0.834 (the movement reorganization, step 9; foundry/move-audit.md T6): what kind of move a token's update is, in one option.
// A move this system makes carries `twod12Move` in its update's options; a creature's own drag carries nothing.
//   "forced"  Forced Movement (Pushed, Pulled, Slid, a Reposition, the GM's Alt-drag, a scene's reset): not the creature's movement. No
//             payment, no movement Reaction, Hide holds.
//   "own"     the creature's own movement, made by the system along a line (a Charge, a straight-line Advance): paid by its caller, and a
//             Move Action like any other, so movement Reactions are offered and Hide ends (Lucas, 2026-12-17: "Yes").
//   "undo"    a move taken back (Ctrl+Z, Move back): no payment, no Reaction, Hide holds, and a Trail gives its squares back.
//   "lean"    Leaning's nudge toward a corner: the creature stays in its square.
// Before, four flags said this (twod12Forced, twod12Willing, twod12Undo, twod12Lean), and a Charge moved as "forced and willing": the Reaction
// windows read "forced" and offered nothing.
export const MOVE_KINDS = ["forced", "own", "undo", "lean"];

/** The kind of a move, from any of the shapes Foundry hands its options in (the options, { options }, { operation }); "" for a creature's own drag. */
export function moveKind(...args) {
  for (const a of args) { const k = a?.twod12Move ?? a?.options?.twod12Move ?? a?.operation?.twod12Move; if (k) return String(k); }
  return "";
}
/** The options of a move of this kind (with the others it needs: animate, animation). */
export const moveOpts = (kind, more = {}) => ({ twod12Move: kind, ...more });
/** The options of a Reposition's move: a "forced" one that triggers no pattern of the Hazardous Terrain the creature is in (book, Chapter 3; areafx.mjs). */
export const repositionOpts = (more = {}) => moveOpts("forced", { twod12Reposition: true, ...more });
export const isReposition = (...args) => args.some(a => !!(a?.twod12Reposition ?? a?.options?.twod12Reposition ?? a?.operation?.twod12Reposition));
/** An "own" move that is a Charge's, not an Advance's (the audit, F2-006). */
export const isChargeMove = (...args) => args.some(a => !!(a?.twod12Charge ?? a?.options?.twod12Charge ?? a?.operation?.twod12Charge));
/** A move that is not the creature's movement: Forced Movement, or a move taken back. */
export const notOwnMove = (...args) => { const k = moveKind(...args); return k === "forced" || k === "undo"; };

/**
 * Foundry's recorded movement of a token taken back (TokenDocument#revertRecordedMovement), when its history holds more than it did before
 * that movement. The id is passed so only that movement is undone (v0.0.497: with no id Foundry takes back the whole turn's history).
 * Returns Foundry's answer, or undefined when it was not tried or it threw. Ctrl+Z (move.mjs) and Move back (moment.mjs) both use it.
 */
export async function revertRecorded(doc, movementId = "", histLen = 0) {
  const hist = Array.isArray(doc?.movementHistory) ? doc.movementHistory : [], id = String(movementId ?? ""), n = Number(histLen) || 0;
  if (typeof doc?.revertRecordedMovement !== "function" || hist.length <= n || !(id || n === 0)) return undefined;
  try { return await doc.revertRecordedMovement(id || undefined); } catch (e) { console.warn("twod12 | revertRecordedMovement", e); return undefined; }
}
