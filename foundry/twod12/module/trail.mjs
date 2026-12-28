// v0.0.613 (Sorcerer S28 to S33, Cinder Stride; book, Chapter 3, Trail): a Trail is the squares a creature leaves during one movement: the square it
// started in and every square it passed through, the square it ends in excluded; however many squares it has, it is one area, with no Point of
// Origin (Line of Effect and Cover don't apply). A movement button written @Move[advance|...|trail:<an Effect placed on the map>] arms it: the
// movement's pieces (each drag's path) are recorded on the combatant (flags.twod12.trail), an undo (Move back, Ctrl+Z) takes the steps it undoes
// back, and once the movement ends (its free squares used up, End movement, or the turn changes) that Effect's Zone is placed on the Trail's
// squares, keeping the Action's traits (Unburnt). A setting of the button, never a card's name.
const F = "twod12";
const key = c => `${c.i},${c.j}`;

/** Pure: the squares (the top-left square of the token, { i, j }) a token stands on along a path of top-left points (pixels), one step a square, read
 *  at that square's center (v0.1.24: read near its corner, two of the four diagonals took the squares beside them); consecutive repeats removed. cellOf: a point -> { i, j }; gs: the grid's size in pixels. */
export function pathSteps(points, cellOf, gs = 100) {
  const out = [], pts = (points ?? []).filter(p => p && Number.isFinite(p.x) && Number.isFinite(p.y));
  const at = (x, y) => cellOf({ x: x + gs / 2, y: y + gs / 2 });
  const push = c => { if (!out.length || key(out.at(-1)) !== key(c)) out.push({ i: c.i, j: c.j }); };
  if (pts.length) push(at(pts[0].x, pts[0].y));
  for (let n = 1; n < pts.length; n++) {
    const a = pts[n - 1], b = pts[n], steps = Math.max(1, Math.ceil(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) / gs - 0.05));
    for (let s = 1; s <= steps; s++) push(at(a.x + (b.x - a.x) * s / steps, a.y + (b.y - a.y) * s / steps));
  }
  return out;
}
/** Pure: the steps of a movement with a new piece added (its first step is where the last one ended). */
export const addSteps = (steps, more) => { const out = [...(steps ?? [])]; for (const c of more ?? []) if (!out.length || key(out.at(-1)) !== key(c)) out.push({ i: c.i, j: c.j }); return out; };
/** Pure: an undo back to the square `to`: the steps up to its last visit; a square not on the way leaves them as they are. */
export function undoSteps(steps, to) {
  const list = steps ?? [], k = list.map(key).lastIndexOf(key(to));
  return k >= 0 ? list.slice(0, k + 1) : list;
}
/** Pure (book, Chapter 3, Trail): the Trail's squares: every square the token covered at each step but the last, the squares of its space at the end
 *  excluded (a Large creature: its whole end space). w, h: the token's size in squares. Each square once. */
export function trailCells(steps, { w = 1, h = 1 } = {}) {
  const list = steps ?? [];
  if (list.length < 2) return [];
  const span = c => { const o = []; for (let a = 0; a < Math.max(1, Math.round(h)); a++) for (let b = 0; b < Math.max(1, Math.round(w)); b++) o.push({ i: c.i + a, j: c.j + b }); return o; };
  const end = new Set(span(list.at(-1)).map(key)), seen = new Map();
  for (const s of list.slice(0, -1)) for (const c of span(s)) if (!end.has(key(c))) seen.set(key(c), c);
  return [...seen.values()];
}

const cellOf = p => { const o = canvas.grid.getOffset(p); return { i: o.i, j: o.j }; };
const gridSize = () => globalThis.canvas?.grid?.size ?? 100;
const finishing = new Set();

/** A movement granted with |trail: (move.mjs grantFreeMove): the Trail starts at the token's square. An earlier Trail still open ends first. */
export async function armTrail(c, token, { fx, name = "", actUuid = "", echo = 0, safe = false } = {}) {
  if (!c || !token || !fx) return;
  if (c.getFlag?.(F, "trail")) await finishTrail(c);
  const doc = token.document ?? token;
  await c.setFlag(F, "trail", { fx, name, actUuid, ...(echo ? { echo } : {}), ...(safe ? { safe } : {}), tokenId: doc.id, w: Number(doc.width) || 1, h: Number(doc.height) || 1, steps: [cellOf({ x: doc.x + 2, y: doc.y + 2 })] });
}
/** A piece of the movement (preMoveToken, accepted): its path of top-left points is added to the Trail. */
export async function trailPiece(c, path) {
  const t = c?.getFlag?.(F, "trail");
  if (!t) return;
  await c.setFlag(F, "trail", { ...t, steps: addSteps(t.steps, pathSteps(path, cellOf, gridSize())) });
}
/** An undo of the token's movement (Move back, Ctrl+Z, Foundry's undo) back to `to` (a top-left point): the Trail loses the steps it undoes. */
export async function trailUndo(doc, to) {
  if (!doc || !to || !Number.isFinite(to.x)) return;
  const c = game.combat?.combatants?.find?.(x => x.tokenId === doc.id), t = c?.getFlag?.(F, "trail");
  if (!t || !c.isOwner || (game.user.isGM && (c.players ?? []).some(u => u.active))) return;   // one writer: its player when one is here
  await c.setFlag(F, "trail", { ...t, steps: undoSteps(t.steps, cellOf({ x: to.x + 2, y: to.y + 2 })) });
}
/** The movement ended: the Trail's Zone is placed on its squares (nothing when it didn't move). */
export async function finishTrail(c) {
  const t = c?.getFlag?.(F, "trail");
  if (!t || !c.isOwner || finishing.has(c.id)) return;
  finishing.add(c.id);
  try {
    await c.unsetFlag(F, "trail");
    const cells = trailCells(t.steps, { w: t.w, h: t.h });
    if (!cells.length) return;
    let item = null; try { item = await fromUuid(t.fx); } catch (e) { item = null; }
    if (item?.system?.where !== "onMap") return console.warn(`twod12 | Trail: ${t.fx} is not an Effect placed on the map`);
    const { zoneFromItem, withOvercast } = await import("./zone.mjs");
    const zone = withOvercast(zoneFromItem(item), t), time = zone.ends?.duration, rounds = time?.until === "rounds" ? (Number(time.rounds) || 0) + (Number(t.echo) || 0) : 0;   // R4-003: Echo lengthens the Trail too
    const token = c.token?.object ?? canvas.tokens?.get?.(t.tokenId) ?? null;
    const { startTemplate } = await import("./template.mjs");
    await startTemplate({ at: "cells", cells, shape: "trail", quick: true, auto: true, places: true, rounds, targets: "all", zone, source: t.name || item.name }, { token, actUuid: t.actUuid || "" });
  } catch (e) { console.warn("twod12 | Trail", e); }
  finally { finishing.delete(c.id); }
}
/** After a piece is paid for: its free squares used up, the movement ended. */
export async function trailAfterPiece(c) {
  if (c?.getFlag?.(F, "trail") && !(Number(c.getFlag(F, "freeMove")) > 0)) await finishTrail(c);
}
/** The turn changed: an open Trail ends (the active GM places it, or its owner when no GM is here). */
export function registerTrailHooks() {
  Hooks.on("combatTurnChange", async combat => {
    for (const c of combat?.combatants ?? []) {
      if (!c.getFlag?.(F, "trail")) continue;
      if (game.user.isActiveGM || (!game.users?.activeGM && c.isOwner)) await finishTrail(c);
    }
  });
}
