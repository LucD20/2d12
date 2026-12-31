// Line of Effect and Cover. From the center of the attacker's square, draw a line to each of the four corners of the target's space:
// the number of blocked corners is the cover (1 Low, 2 Medium, 3 High: that many banes), and 4 means no Line of Effect.
// A creature on the line to the target's center gives Low cover. A Large attacker uses its best square; a Large target uses its outer corners.

import { homePos, leanOf, pickPeek, CORNERS, CORNER_LABEL } from "./lean.mjs";
import { hasCore, coverGivenBy } from "./rulequery.mjs";
import { tokenNameShown } from "./sitnames.mjs";
import { sameLevel } from "./levels.mjs";

export const COVER_LABELS = ["No cover", "Low cover", "Medium cover", "High cover", "Total cover"];
// v0.0.616 (Lucas: "a wall problem, for non-grid aware walls"): the corners are taken this far inside the square (the world setting wallTolerance,
// % of a square; was 0.04 fixed): a corner pulled toward the center crosses a wall drawn a few pixels inside the edge, so that wall stops blocking
// the line to it, while a wall between the two (on the edge or past it) still does
const INSET_DEFAULT = 0.15;   // v0.0.621 (Lucas: "set default as 15")
export const cornerInset = (pct = null) => { const n = Number(pct ?? (() => { try { return globalThis.game?.settings?.get?.("twod12", "wallTolerance"); } catch (e) { return null; } })()); return Number.isFinite(n) && n > 0 ? Math.min(20, Math.max(4, n)) / 100 : INSET_DEFAULT; };
const WAY_INSET = 0.03;   // v0.0.350: a creature in the way: its square less a sliver, so a line that only touches it (an edge, a corner) doesn't count (book, Chapter 3; v0.0.477 counted a touch, v0.0.478 reverses it: Lucas, 2026-11-22)   // corners are pulled slightly inward, so a wall running along the target's edge doesn't block its own corner

/** Where the line from p (inside r) to q leaves r; q itself when it doesn't. */
const leaves = (p, q, r) => {
  const dx = q.x - p.x, dy = q.y - p.y, k = Math.min(dx > 0 ? (r.x + r.w - p.x) / dx : dx < 0 ? (r.x - p.x) / dx : Infinity, dy > 0 ? (r.y + r.h - p.y) / dy : dy < 0 ? (r.y - p.y) / dy : Infinity, 1);
  return { x: p.x + dx * k, y: p.y + dy * k };
};
/** Does a closed wall that isn't this placed object's own cross the line? (the short part of it on the object's edge). Any sight or movement wall counts, whatever its direction. */
const otherWallHits = (p, q, id) => (canvas?.walls?.placeables ?? []).some(w => {
  const d = w?.document, [x1, y1, x2, y2] = d?.c ?? [];
  if (!d?.c || d.flags?.twod12?.solidOf === id || !(d.sight || d.move) || (d.door && d.ds === 1)) return false;
  const side = (o, u, v) => (u.x - o.x) * (v.y - o.y) - (u.y - o.y) * (v.x - o.x), A = { x: x1, y: y1 }, B = { x: x2, y: y2 };
  return side(p, q, A) * side(p, q, B) < 0 && side(A, B, p) * side(A, B, q) < 0;
});
/** Do walls that block sight or movement lie between two points? A line that only touches the end of a wall isn't blocked. */
export function wallBlocks(a, b) {
  // v0.0.476 (Lucas, checklist v0.0.475: "the pillar cant be targeted since it is surrounded by walls"): a placed solid object (the Ice Pillar,
  // objects.mjs) has walls for movement only; it blocks Line of Effect here, as its square: a line through it is blocked, a line that ends in it
  // (to the object itself, or from it) is not
  try {
    for (const t of canvas?.tokens?.placeables ?? []) {
      if (!solidPlaced(t)) continue;
      const r = inset(rectOf(t), 0.01);
      const inA = inRect(a, r), inB = inRect(b, r);
      if (inA || inB) {   // v0.1.36: its own four walls stop movement, not this line: it is tested from just outside its square, and a wall drawn there is still seen
        if (inA && inB) continue;
        const out = leaves(inA ? a : b, inA ? b : a, inset(rectOf(t), -0.02)), near = inA ? a : b;
        if (otherWallHits(near, out, t.document.id)) return true;
        if (inA) a = out; else b = out;
        continue;
      }
      if (segmentHitsRect(a, b, r)) return true;
    }
  } catch (e) { /* no map */ }
  for (const type of ["sight", "move"]) {
    try {
      const back = CONFIG.Canvas?.polygonBackends?.[type];
      if (back?.testCollision && back.testCollision(a, b, { type, mode: "any" })) return true;
    } catch (e) { /* try the next type */ }
  }
  return false;
}

const rectOf = t => { const s = canvas.grid.size, d = t.document, h = homePos(d); return { x: h.x, y: h.y, w: d.width * s, h: d.height * s }; };   // a Leaning token is nudged: its own square counts (lean.mjs)
const centerOf = r => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
/** The core rework D5 (book, Chapter 3): a Prone or dead creature gives no cover (it lies too low to be in the way). */
export const liesLow = t => { const st = t?.actor?.statuses; return !!(hasCore(t?.actor, "lowPosture") || st?.has?.("prone") || st?.has?.("dead") || t?.document?.hasStatusEffect?.("dead")); };
const inset = (r, f) => { const e = f * canvas.grid.size; return { x: r.x + e, y: r.y + e, w: Math.max(1, r.w - 2 * e), h: Math.max(1, r.h - 2 * e) }; };
/** v0.0.869 (E15): the cover the creatures in the way give: Low, or the most one of them gives (rulequery.mjs coverGivenBy: Heat Haze's Medium). */
export const givenBy = (blockers, of = coverGivenBy) => Math.max(1, ...blockers.map(t => of(t?.actor)));
const cornersOf = r => [{ x: r.x, y: r.y }, { x: r.x + r.w, y: r.y }, { x: r.x + r.w, y: r.y + r.h }, { x: r.x, y: r.y + r.h }];

/** The centers of the squares a token occupies (the possible starting squares of a Large attacker). */
export function squareCenters(r) {
  const s = canvas.grid.size, out = [];
  for (let j = 0; j < Math.max(1, Math.round(r.h / s)); j++) for (let i = 0; i < Math.max(1, Math.round(r.w / s)); i++) out.push({ x: r.x + i * s + s / 2, y: r.y + j * s + s / 2 });
  return out;
}

/** v0.0.494 (Playtest 8 Pass 1; book, Chapter 3 Line of Effect): the 1×1 square rectangles a token occupies (1 for Medium/Small, 4 for 2×2 Large, etc.). */
export function squareRects(r) {
  const s = canvas.grid.size, out = [];
  const cols = Math.max(1, Math.round(r.w / s)), rows = Math.max(1, Math.round(r.h / s));
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) out.push({ x: r.x + i * s, y: r.y + j * s, w: s, h: s });
  return out;
}

/** Does the segment a-b cross the rectangle? (Liang-Barsky) */
export function segmentHitsRect(a, b, r) {
  let t0 = 0, t1 = 1;
  const dx = b.x - a.x, dy = b.y - a.y;
  const p = [-dx, dx, -dy, dy], q = [a.x - r.x, r.x + r.w - a.x, a.y - r.y, r.y + r.h - a.y];
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) { if (q[i] < 0) return false; continue; }
    const t = q[i] / p[i];
    if (p[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
  }
  return t1 >= t0;
}

/**
 * Cover of `target` against `attacker` (tokens). Returns { blocked, level, banes, noLoE, inWay, label } or null on a grid that isn't square.
 * `blockedFn(a, b)` can replace the wall test (used by the tests).
 */
// pack TALENTS-PT: a placed solid object (objects.mjs)
const solidPlaced = t => !!(t?.document?.flags?.twod12?.placed && t?.actor?.getFlag?.("twod12", "object")?.solid);
const inRect = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
// v0.0.843 (the Lean redesign's preview): `from` counts the cover as if the attacker leaned from that corner ("tl", "tr", "br", "bl") or stood
// in its square's center ("center"), whatever it does now; leave it out for the attacker as it is
export function coverBetween(attacker, target, { blockedFn: bf = wallBlocks, others = null, from = null } = {}) {
  if (!attacker || !target || !canvas?.grid?.isSquare) return null;
  const ar = rectOf(attacker), tr = rectOf(target);
  const blockedFn = bf;
  // v0.0.494 (Playtest 8 Pass 1; book, Chapter 3): a creature larger than 1 square checks each square it occupies and uses the one with the least cover.
  const targetSquares = squareRects(tr);
  // Leaning: you calculate cover from your corner instead of the center of your square. v0.0.166: from the SAME point vision uses (lean.mjs pickPeek:
  // just past the corner, or nudged inside the square when walls don't allow it), so a wall that ends at the corner doesn't block every line.
  const asIf = from === "center" ? "center" : CORNERS[from] ? from : null;
  const leaning = asIf ? asIf !== "center" : hasCore(attacker.actor, "cornerPeek");
  const chosen = asIf ? (leaning ? asIf : "") : leaning ? (leanOf(attacker.document)?.corner ?? "") : "";   // the corner picked on the map, if any
  const peek = k => { const p = pickPeek(ar, k, canvas.grid.size, blockedFn); return { x: p.x + ar.w / 2, y: p.y + ar.h / 2 }; };
  const origins = leaning ? (chosen ? [peek(chosen)] : Object.keys(CORNERS).map(peek)) : squareCenters(ar);
  const crowd = others ?? (canvas.tokens?.placeables ?? []).filter(t => t.id !== attacker.id && t.id !== target.id && !t.document.hidden && !liesLow(t) && sameLevel(t, target));
  let best = null;
  for (const origin of origins) {
    for (const sq of targetSquares) {
      const sqCorners = cornersOf(inset(sq, cornerInset()));
      const blocked = sqCorners.filter(c => blockedFn(origin, c)).length;
      const tc = centerOf(sq);
      // v0.0.350: a creature whose square the center line crosses is in the way; a line along an edge or through a corner point doesn't count
      const blockers = blocked < 4 ? crowd.filter(t => segmentHitsRect(origin, tc, inset(rectOf(t), WAY_INSET))) : [];
      const inWay = blockers.length > 0;
      const rawLevel = Math.min(4, Math.max(blocked, inWay ? givenBy(blockers) : 0));
      if (!best || rawLevel < best.rawLevel || (rawLevel === best.rawLevel && blocked < best.blocked)) {
        best = { rawLevel, blocked, origin, sqCorners, tc, blockers, inWay };
      }
    }
  }
  let level = best.rawLevel;
  // A target that is Leaning is exposed: its cover is reduced by 1 level (Total -> High -> Medium -> Low -> none).
  const exposed = hasCore(target.actor, "cornerPeek") && level >= 1;   // Total cover becomes High: a creature Leaning out of it can be targeted
  if (exposed) level -= 1;
  // origin and corners: the lines the cover was counted with (the Line of Effect button draws them, v0.0.165).
  const corners = best.sqCorners.map(c => ({ x: c.x, y: c.y, blocked: !!blockedFn(best.origin, c) }));
  return { blocked: best.blocked, level, banes: level >= 4 ? 0 : level, noLoE: level >= 4, inWay: best.inWay, leaning, leanCorner: chosen, exposed, label: COVER_LABELS[level], origin: best.origin, corners, center: best.tc, blockers: best.blockers.map(t => ({ id: t.id, name: t.name, shown: tokenNameShown(t) })) };
}

/**
 * v0.0.931 (book, Chapter 3, Areas: "You need Line of Effect to the Point of Origin to place the area"): has this creature Line of Effect to a point (a
 * grid corner, a square's center)? From the center of any of its squares, or its corner while it is Leaning. The point is taken a little toward the
 * creature, so a wall that ends or runs at the corner blocks only from its far side.
 */
export function pointInLoE(user, point, { blockedFn = wallBlocks } = {}) {
  if (!user || !point || !canvas?.grid?.isSquare) return true;
  const r = rectOf(user), s = canvas.grid.size, corner = leanOf(user.document)?.corner;
  const peek = k => { const p = pickPeek(r, k, s, blockedFn); return { x: p.x + r.w / 2, y: p.y + r.h / 2 }; };
  const from = hasCore(user.actor, "cornerPeek") ? (corner ? [peek(corner)] : Object.keys(CORNERS).map(peek)) : squareCenters(r);
  return from.some(o => {
    const dx = o.x - point.x, dy = o.y - point.y, len = Math.hypot(dx, dy) || 1, k = Math.min(1, (0.04 * s) / len);
    return !blockedFn(o, { x: point.x + dx * k, y: point.y + dy * k });
  });
}

/**
 * Cover of `target` from a Point of Origin (an area effect): a straight line from the point to each corner of the target's space (for a larger creature,
 * its least-covered square), as for an attacker, but from a point: the center of a creature's space, a square's center or a grid corner.
 * `exclude`: ids of creatures that never stand in the way (the creature whose space is the origin).
 * Returns { blocked, level, banes, noLoE, inWay, exposed, label }, or null on a grid that isn't square. `blockedFn(a, b)` can replace the wall test (used by the tests).
 */
export function coverFromPoint(point, target, { blockedFn: bf = wallBlocks, others = null, exclude = [] } = {}) {
  if (!point || !target || !canvas?.grid?.isSquare) return null;
  const tr = rectOf(target);
  const blockedFn = bf;
  const crowd = others ?? (canvas.tokens?.placeables ?? []).filter(t => t.id !== target.id && !exclude.includes(t.id) && !t.document.hidden && !liesLow(t) && sameLevel(t, target));
  let best = null;
  for (const sq of squareRects(tr)) {
    const blocked = cornersOf(inset(sq, cornerInset())).filter(c => blockedFn(point, c)).length;
    const blockers = blocked < 4 ? crowd.filter(t => segmentHitsRect(point, centerOf(sq), inset(rectOf(t), WAY_INSET))) : [];   // v0.0.350
    const inWay = blockers.length > 0;
    const rawLevel = Math.min(4, Math.max(blocked, inWay ? givenBy(blockers) : 0));
    if (!best || rawLevel < best.rawLevel || (rawLevel === best.rawLevel && blocked < best.blocked)) {
      best = { rawLevel, blocked, inWay, blockers };
    }
  }
  let level = best.rawLevel;
  const exposed = hasCore(target.actor, "cornerPeek") && level >= 1;   // Total cover becomes High: a creature Leaning out of it can be targeted
  if (exposed) level -= 1;
  return { blocked: best.blocked, level, banes: level >= 4 ? 0 : level, noLoE: level >= 4, inWay: best.inWay, leaning: false, exposed, label: COVER_LABELS[level], blockers: (best.blockers ?? []).map(t => ({ id: t.id, name: t.name, shown: tokenNameShown(t) })) };
}

/**
 * v0.0.975 (Lucas, 2026-12-24: "Walls stop both"; book, Chapter 3, Engaged and Flanking): has a Line of Effect to b? What can't be measured (no square
 * grid, a token not on the map) blocks nothing.
 */
export function hasLoE(a, b) {
  const on = t => (t?.document ? t : t?.object ?? null), x = on(a), y = on(b);
  try { return !x || !y || !coverBetween(x, y, { others: [] })?.noLoE; } catch (e) { return true; }
}

/** Pure (v0.1.25, Lucas): who is in the way, by name ("Ragde is", "Ragde and Kaela are"); a creature whose name this user doesn't see: "a creature". */
export function inWayWords(blockers = []) {
  const names = [...new Set((blockers ?? []).filter(b => b?.shown !== false && b?.name).map(b => b.name))], rest = (blockers ?? []).filter(b => b?.shown === false || !b?.name).length;
  const list = [...names, ...(rest ? [rest === 1 ? "a creature" : `${rest} creatures`] : [])];
  if (!list.length) return "a creature is";
  return `${list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list.at(-1)}` : list[0]} ${list.length > 1 || rest > 1 ? "are" : "is"}`;
}
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
/** A line for the roll dialog: why the cover is what it is. */
export const coverWhy = c =>
  (c.exposed ? "The target is Leaning: cover reduced by 1. " : "") +
  (c.leaning ? `You are Leaning${c.leanCorner ? ` from your ${CORNER_LABEL[c.leanCorner]} corner` : " (from the best corner)"}. ` : "") +
  (c.blocked > 0 ? `${c.blocked} of the target's 4 corners are blocked` : `${cap1(inWayWords(c.blockers))} in the way`) +
  (c.inWay && c.blocked > 0 ? `, and ${inWayWords(c.blockers)} in the way` : "");
