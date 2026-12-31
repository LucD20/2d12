// Grid areas: Emanation (squares within N by the 1-2-1 diagonal rule, from the creature's squares),
// Burst (squares whose centers are within N of a square center or a grid corner) and, v0.0.214, Line (linearea.mjs: from your square, aimed).
const COLOR = 0xa88540;
const MOVES = { walk: "Walk", fly: "Fly", swim: "Swim", climb: "Climb", crawl: "Crawl", burrow: "Burrow" };
const key = c => `${c.i},${c.j}`;
const size = () => canvas.grid.size;
import { HT_PATTERNS, parsePatterns, patternText, deadForArea } from "./areafx.mjs";
import { insideWithOrigin } from "./fxrules.mjs";   // v0.0.789: "You too" covers the placed Zone
import { homePos } from "./lean.mjs";
import { tokenDistance, verticalSquares, withHeight } from "./light.mjs";
import { coverFromPoint, coverBetween, pointInLoE, wallBlocks } from "./cover.mjs";
import { spellMarks } from "./rollsource.mjs";
import { lineFromSpace, lineFromPoint, halfWithin, cutLine, inLineHeight, areaWords, areaShape } from "./linearea.mjs";
import { solidTile } from "./corners.mjs";
import { shapesForCells } from "./regionshape.mjs";
import * as MK from "./mapmark.mjs";
import { offMap, areaBarModel, areaBarHtml, setAreaBar, nextOver } from "./sitframe.mjs";   // v0.0.529 (the sit-fixed mockup, rule A); v0.0.593 (G4): the area bar
import { levelOf } from "./levels.mjs";
import * as AP from "./areaplace.mjs";   // v0.0.931: height while an area is placed
import { coneFrom, coneSquares } from "./areageom.mjs";
import { pingLink, cardLink, tokenNameShown } from "./sitnames.mjs";   // v0.0.593 (R8): the names in the area bar
import { esc, holdTokenClicks } from "./util.mjs";   // v0.0.617: the tokens unclickable while a pick is open, counted
import { turnAt, slotOf } from "./places.mjs";   // v0.1.21: the turn, whatever its index in the order now

/** The center of a token's whole space. */
const spaceCenter = tk => { const s = canvas.grid.size, d = tk.document, h = homePos(d); return { x: h.x + (d.width ?? 1) * s / 2, y: h.y + (d.height ?? 1) * s / 2 }; };

/**
 * How far the Point of Origin is from the creature using the Action, in squares (the book's count): the target creature of an Emanation, a square, or a grid corner
 * (the squares that touch it: the nearest counts).
 */
export function placementDistance(user, placed) {
  if (!user || !placed) return 0;
  if (placed.origin) return tokenDistance(user, placed.origin);
  const p = placed.point;
  if (!p) return 0;
  const cells = new Map();
  for (const dx of [-1, 1]) for (const dy of [-1, 1]) { const c = cellAt({ x: p.x + dx, y: p.y + dy }); cells.set(`${c.i},${c.j}`, c); }
  return Math.min(...[...cells.values()].map(c => { const tl = canvas.grid.getTopLeftPoint({ i: c.i, j: c.j }); return tokenDistance(user, { document: { x: tl.x, y: tl.y, width: 1, height: 1, elevation: AP.elevationOf(placed.z ?? 0) } }); }));   // v0.0.931: the Point of Origin's height (placed.z)
}

/**
 * The creatures an area really affects: Line of Effect is checked from the Point of Origin to each creature in it (from the center of the space when the origin is a creature's space).
 * Returns { affected, blocked (no Line of Effect), cover: { tokenId: cover from the Point of Origin } }.
 */
export function areaReach(placed, tokens, { blockedFn } = {}) {
  const affected = [], blocked = [], cover = {};
  // v0.0.214: creatures in a Line don't give cover to other creatures in it (placed.noCover: their ids and the user's); walls still do. v0.0.419: every area.
  const opts = { ...(blockedFn ? { blockedFn } : {}), exclude: [placed?.origin?.id, ...(placed?.noCover ?? [])].filter(Boolean) };
  for (const t of tokens) {
    const cov = placed?.point ? coverFromPoint(placed.point, t, opts) : null;
    if (cov) cover[t.id] = cov;
    (cov?.noLoE ? blocked : affected).push(t);
  }
  return { affected, blocked, cover };
}

export const cellAt = p => { const o = canvas.grid.getOffset(p); return { i: o.i, j: o.j }; };
const cTL = (i, j) => canvas.grid.getTopLeftPoint({ i, j });
const cost = (di, dj) => { const a = Math.max(Math.abs(di), Math.abs(dj)), b = Math.min(Math.abs(di), Math.abs(dj)); return a + Math.floor(b / 2); };

/** v0.0.864 (E4): an [HT]'s damage written as the book does ("[V] 2 Fi", "[R] 1d6! Co") as a Hazardous Terrain row's damage list ([] if it isn't one). Pure. */
export function htDamageOf(text) {
  const m = String(text ?? "").trim().match(/^\[(V|R)\]\s*([^\s]+)(?:\s+([A-Za-z]{2}))?\.?$/);
  return m ? [{ dice: m[2], pool: m[1] === "R" ? "M" : "B", subtype: m[3] ? m[3][0].toUpperCase() + m[3][1].toLowerCase() : "" }] : [];
}
/** v0.0.864 (E4): of a creature's squares, the one nearest to these squares (the user's); with none, the first. Pure. */
export function nearestCells(base, from) {
  if (!base.length) return [];
  if (!from?.length) return [base[0]];
  const d = c => Math.min(...from.map(o => cost(c.i - o.i, c.j - o.j)));
  return [base.reduce((b, c) => (d(c) < d(b) ? c : b))];
}
/** v0.0.864 (E4): the token an at:target area is on: the card's first target (its chain's, its Action card's or its damage card's), else the one you target. */
function targetTokenOf(ctx) {
  const list = ctx?.targets ?? ctx?.message?.getFlag?.("twod12", "action")?.targets ?? ctx?.message?.getFlag?.("twod12", "dmgCard")?.targets ?? [];
  for (const t of list) { try { const o = fromUuidSync(t.uuid)?.object; if (o) return o; } catch (e) { /* gone */ } }
  return [...(game.user?.targets ?? [])][0] ?? null;
}
export function tokenCells(token) {
  const doc = token.document ?? token;
  const home = homePos(doc), tl = cellAt({ x: home.x + 2, y: home.y + 2 });   // a nudged (Leaning) token is in its own square
  const out = [];
  for (let a = 0; a < Math.max(1, Math.round(doc.height)); a++) for (let b = 0; b < Math.max(1, Math.round(doc.width)); b++) out.push({ i: tl.i + a, j: tl.j + b });
  return out;
}

export function emanationCells(origin, n) {
  const out = new Map();
  const is = origin.map(c => c.i), js = origin.map(c => c.j);
  for (let i = Math.min(...is) - n; i <= Math.max(...is) + n; i++) {
    for (let j = Math.min(...js) - n; j <= Math.max(...js) + n; j++) {
      if (Math.min(...origin.map(o => cost(i - o.i, j - o.j))) <= n) out.set(key({ i, j }), { i, j });
    }
  }
  return [...out.values()];
}

export function burstCells(center, r) {
  const s = size(), c0 = cellAt(center), out = [];
  const reach = Math.ceil(r) + 1;
  for (let i = c0.i - reach; i <= c0.i + reach; i++) {
    for (let j = c0.j - reach; j <= c0.j + reach; j++) {
      const tl = cTL(i, j);
      if (Math.hypot(tl.x + s / 2 - center.x, tl.y + s / 2 - center.y) <= r * s + 0.01) out.push({ i, j });
    }
  }
  return out;
}

function rect(g, x, y, w, h, color, alpha) {
  if (typeof g.beginFill === "function") { g.beginFill(color, alpha); g.drawRect(x, y, w, h); g.endFill(); }
  else { g.rect(x, y, w, h); g.fill({ color, alpha }); }
}

function line(g, a, b, color, width, alpha = 1) {
  if (typeof g.lineStyle === "function") { g.lineStyle(width, color, alpha); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); }
  else { g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke({ width, color, alpha }); }
}
export const cellCenter = (i, j) => canvas.grid.getCenterPoint({ i, j });
export function fillCells(g, cells, color, alpha) {
  const s = size();
  for (const c of cells) { const tl = cTL(c.i, c.j); rect(g, tl.x, tl.y, s, s, color, alpha); }
}
/** An edge around the whole area (not around every square): a dark line under a bright one. */
export function outlineCells(g, cells, { color = 0xffffff, width = 3, under = 0x000000, alpha = 1 } = {}) {   // v0.0.461: alpha (the Charge's faint limit)
  const s = size(), set = new Set(cells.map(key)), segs = [];
  for (const c of cells) {
    const tl = cTL(c.i, c.j);
    if (!set.has(key({ i: c.i - 1, j: c.j }))) segs.push([{ x: tl.x, y: tl.y }, { x: tl.x + s, y: tl.y }]);
    if (!set.has(key({ i: c.i + 1, j: c.j }))) segs.push([{ x: tl.x, y: tl.y + s }, { x: tl.x + s, y: tl.y + s }]);
    if (!set.has(key({ i: c.i, j: c.j - 1 }))) segs.push([{ x: tl.x, y: tl.y }, { x: tl.x, y: tl.y + s }]);
    if (!set.has(key({ i: c.i, j: c.j + 1 }))) segs.push([{ x: tl.x + s, y: tl.y }, { x: tl.x + s, y: tl.y + s }]);
  }
  for (const [w, col, al] of [[width + 3, under, 0.6], [width, color, 1]]) for (const [a, b] of segs) line(g, a, b, col, w, al * alpha);
}

/** The name of an area: "Line 10", "Cone 5" (the value after the word, like Aura, as the book writes it); "Burst 2", "Emanation 1" as before. */
export const areaName = (shape, n) => (shape === "line" || shape === "cone" ? areaWords(shape, n) : `${shape === "burst" ? "Burst" : "Emanation"} ${n}`);   // the old names of the other two kept (region and chat names)

/** A square a Line can't enter: a solid Tile (marked solid by the GM) over its center. */
function solidCell(c) {
  const p = cellCenter(c.i, c.j);
  return (canvas.tiles?.placeables ?? []).some(t => { const d = t.document; return solidTile(d) && p.x >= d.x && p.x <= d.x + d.width && p.y >= d.y && p.y <= d.y + d.height; });
}

/**
 * A Line from the user's space toward a square (book: Areas > Line). Its squares are cut at the first square it can't enter (a wall between it and the
 * previous square, or a solid Tile). Returns { cells, passed (tie squares not taken, among the kept ones), hasTie, origin: null, point, line, user }.
 */
export function lineCompute(user, n, pos, side = "left", from = null) {
  if (!user) return null;
  const s = size(), aimC = cellAt(pos), tl = cTL(aimC.i, aimC.j);
  const space = tokenCells(user).map(c => ({ x: c.j, y: c.i })), aim = { x: aimC.j, y: aimC.i };
  const point = { x: aim.x + (pos.x - tl.x) / s, y: aim.y + (pos.y - tl.y) / s };
  const { start, cells, starts } = lineFromSpace(space, aim, n, side, point, from);
  if (!start) return null;
  const toIJ = c => ({ i: c.y, j: c.x });
  const kept = cutLine(cells, start, (a, b) => wallBlocks(cellCenter(a.y, a.x), cellCenter(b.y, b.x)) || solidCell(toIJ(b)));
  return {
    cells: kept.map(toIJ), passed: kept.filter(c => c.other).map(c => toIJ(c.other)), hasTie: cells.some(c => c.tie), cut: kept.length < cells.length,
    origin: null, point: cellCenter(start.y, start.x), line: { origin: start, target: aim, value: n, side }, starts, user
  };
}

/**
 * v0.0.878 (E5, book Chapter 3, Line: With a Distance): a Line from a Point of Origin square (start: { i, j }) toward a square; the start is its first
 * square. The same walls cut it. Returns lineCompute's shape (line.atPoint: true).
 */
export function lineComputeAt(start, n, pos, side = "left", user = null) {
  if (!start) return null;
  const s = size(), aimC = cellAt(pos), tl = cTL(aimC.i, aimC.j), st = { x: start.j, y: start.i }, aim = { x: aimC.j, y: aimC.i };
  const cells = lineFromPoint(st, aim, n, side);
  if (!cells.length) return null;
  const toIJ = c => ({ i: c.y, j: c.x });
  const kept = [cells[0], ...cutLine(cells.slice(1), st, (a, b) => wallBlocks(cellCenter(a.y, a.x), cellCenter(b.y, b.x)) || solidCell(toIJ(b)))];
  return {
    cells: kept.map(toIJ), passed: kept.filter(c => c.other).map(c => toIJ(c.other)), hasTie: cells.some(c => c.tie), cut: kept.length < cells.length,
    origin: null, point: cellCenter(st.y, st.x), line: { origin: st, target: aim, value: n, side, atPoint: true }, user, aimPoint: { x: aim.x + (pos.x - tl.x) / s, y: aim.y + (pos.y - tl.y) / s }
  };
}

/** v0.0.953: a Cone from the user's space toward a point (areageom.mjs), straight or on a corner, the nearer; no squares while the point is in the user's space. */
export function coneCompute(user, n, pos) {
  if (!user) return null;
  const s = size(), c = cellAt(pos), tl = cTL(c.i, c.j);
  const from = coneFrom(tokenCells(user).map(q => ({ x: q.j, y: q.i })), { x: c.j + (pos.x - tl.x) / s, y: c.i + (pos.y - tl.y) / s });
  if (!from) return { cells: [], origin: null, point: null, user };
  const { start, dir } = from;
  return { cells: coneSquares(start, dir, n).map(q => ({ i: q.y, j: q.x })), origin: null, point: cellCenter(start.y, start.x), baseCells: [{ i: start.y, j: start.x }], cone: { dir }, user };
}

/** The squares of a placed Line, rebuilt from what its region keeps ({ origin, target, value, side }; the same walls cut it). */
export function lineCellsFromFlag(flag, user) {
  if (!flag?.origin || !flag?.target) return [];
  if (flag.atPoint) { const tl = cTL(flag.target.y, flag.target.x), s = size(); return lineComputeAt({ i: flag.origin.y, j: flag.origin.x }, flag.value, { x: tl.x + s / 2, y: tl.y + s / 2 }, flag.side)?.cells ?? []; }   // v0.0.878 (E5)
  const tl = cTL(flag.target.y, flag.target.x), s = size();
  const tk = user ?? { document: { x: cTL(flag.origin.y, flag.origin.x).x, y: cTL(flag.origin.y, flag.origin.x).y, width: 1, height: 1 } };
  return lineCompute(tk, flag.value, { x: tl.x + s / 2, y: tl.y + s / 2 }, flag.side, flag.origin)?.cells ?? [];
}

/**
 * v0.0.931 (book, Chapter 3, Areas: an Emanation, a Burst "extends in all directions in 3D"): the area for the geometry (areaplace.mjs areaState), at its
 * Point of Origin's height: around a creature, that creature's; a Line or a Cone, its user's; else z. null for a Trail (squares only).
 */
export function heightState(shape, n, placed, { z = 0, user = null, height = 1, over = 0 } = {}) {
  if (!placed?.point) return null;
  if (over) return { ...heightState(shape, n, placed, { z, user, height }), over };   // v0.0.961: over heads (1), under feet (-1)
  if (shape === "line") return AP.areaState({ shape, n, z: AP.zOf(user), cells: placed.cells, height });
  if (shape === "cone") return AP.areaState({ shape, n, z: AP.zOf(user), base: placed.baseCells, dir: placed.cone.dir, tall: AP.creatureOf(user, tokenCells(user)).size });
  if (placed.origin) return AP.areaState({ shape: "emanation", n, z: AP.zOf(placed.origin), base: placed.baseCells ?? tokenCells(placed.origin) });
  return shape === "burst" ? AP.areaState({ shape, n, z, corner: cellAt({ x: placed.point.x + 1, y: placed.point.y + 1 }) }) : AP.areaState({ shape, n, z, base: placed.baseCells });
}
/** v0.0.931: a creature in the area's squares: "hit", or "above" / "below" (its height misses it). */
export const inHeight = (t, st) => (st ? AP.heightVerdict(AP.creatureOf(t, tokenCells(t)), st) : "hit");
/** May this user know a creature is there: the GM always; a player when the map shows it to them (never a hint of an unseen one). */
export const knownTo = t => !!game.user?.isGM || (!t.document?.hidden && t.visible !== false);
/** Its name in the side view: "?" for a creature only heard (Hidden), or whose name this user may not see. */
async function sideNamer(user) {
  let P = null;
  try { P = await import("./senses.mjs"); } catch (e) { /* no senses */ }
  const seen = new Map();
  return t => {
    if (!seen.has(t.id)) {
      let nm = String(t.name ?? "?").replace(/\s*\(.*\)\s*$/, "").trim() || "?";
      if (!game.user?.isGM && !t.isOwner) {
        if (!tokenNameShown(t)) nm = "?";
        else if (user && P) { try { if (["hidden", "unsensed"].includes(P.perceive(user, t, { loe: !coverBetween(user, t)?.noLoE }).level)) nm = "?"; } catch (e) { /* its name */ } }
      }
      seen.set(t.id, nm);
    }
    return seen.get(t.id);
  };
}
/** Is a Burst's or an Emanation's Point of Origin out of the user's Line of Effect (book, Chapter 3, Areas)? */
export function originBlocked(user, placed) {
  if (!user || !placed || placed.line || placed.cone || placed.origin?.id === user.id) return false;
  return placed.origin ? !!coverBetween(user, placed.origin)?.noLoE : !!placed.point && !pointInLoE(user, placed.point);
}
/**
 * v0.0.961 (book, Chapter 3, In empty air): does something solid touch this Point of Origin (heightState): a wall that blocks (an open door doesn't), at any
 * height (Foundry's walls have none), or a solid Tile. seen(x, y): only what has a square in sight counts (the Area height window: never a hint).
 */
export function solidBy(st, seen = () => true) {
  const s = size(), b = AP.originBox(st), at = (x, y) => seen(Math.floor(x), Math.floor(y));
  for (const w of canvas.walls?.placeables ?? []) {
    const c = w.document?.c ?? w.c;
    if (!c) continue;
    const [x1, y1, x2, y2] = c.map(v => v / s), len = Math.hypot(x2 - x1, y2 - y1);
    if (!(len > 0) || !AP.wallTouches(b, { x1, y1, x2, y2 })) continue;
    // its point nearest to the origin, a little in from its ends, and a step across it
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len, end = Math.min(0.1, len / 2);
    const k = Math.max(end, Math.min(len - end, ((b.x0 + b.x1) / 2 - x1) * ux + ((b.y0 + b.y1) / 2 - y1) * uy)), x = x1 + ux * k, y = y1 + uy * k;
    const side = d => ({ x: (x - uy * d) * s, y: (y + ux * d) * s });
    if ((at(x - uy * 0.3, y + ux * 0.3) || at(x + uy * 0.3, y - ux * 0.3)) && wallBlocks(side(0.05), side(-0.05))) return true;
  }
  return (canvas.tiles?.placeables ?? []).some(t => { const d = t.document;
    return solidTile(d) && d.x / s <= b.x1 + 0.01 && b.x0 <= (d.x + d.width) / s + 0.01 && d.y / s <= b.y1 + 0.01 && b.y0 <= (d.y + d.height) / s + 0.01
      && at(Math.max(d.x / s, Math.min((d.x + d.width) / s - 0.01, b.x0)), Math.max(d.y / s, Math.min((d.y + d.height) / s - 0.01, b.y0))); });
}
/** The creatures this user may aim by, for the geometry: those it perceives (Hidden is enough; not an Unsensed one), itself too. */
async function perceivedBy(user) {
  let P = null;
  try { P = await import("./senses.mjs"); } catch (e) { /* no senses */ }
  const ok = t => { if (!user || !P || t.id === user.id) return true; try { return P.perceive(user, t, { loe: !coverBetween(user, t)?.noLoE }).level !== "unsensed"; } catch (e) { return true; } };
  return (canvas.tokens?.placeables ?? []).filter(t => t.actor && knownTo(t) && ok(t)).map(t => AP.creatureOf(t, tokenCells(t)));
}
/** The edge of a group of squares, dashed (v0.0.931: an area's widest reach, at any height). */
function dashedOutline(g, cells, color) {
  const s = size(), d = s / 8, set = new Set(cells.map(key));
  for (const c of cells) {
    const tl = cTL(c.i, c.j);
    for (const [di, dj, x, y, ux, uy] of [[-1, 0, 0, 0, 1, 0], [1, 0, 0, s, 1, 0], [0, -1, 0, 0, 0, 1], [0, 1, s, 0, 0, 1]]) {
      if (set.has(`${c.i + di},${c.j + dj}`)) continue;
      for (let k = 0; k < s; k += 2 * d) line(g, { x: tl.x + x + ux * k, y: tl.y + y + uy * k }, { x: tl.x + x + ux * (k + d), y: tl.y + y + uy * (k + d) }, color, 2.5, 0.9);
    }
  }
}

/** The creatures a Line reaches in height: 1 square high from the user's elevation unless the card says otherwise (a creature flying above it is not in it). */
function lineHeightOk(user, t, height = 1) {
  const unit = Number(canvas.scene?.grid?.distance) || 5, e = d => (Number(d?.elevation) || 0) / unit;
  return inLineHeight(e(user?.document), e(t.document), Number(t.document?.width) || 1, height);
}

/** Dashed square edges (PIXI has no dashed lines): the tie squares a Line passed over. */
function dashedCells(g, cells, color = 0xe6c67c) {
  const s = size(), dash = s / 8;
  for (const c of cells) {
    const tl = cTL(c.i, c.j), pts = [[tl.x, tl.y, 1, 0], [tl.x + s, tl.y, 0, 1], [tl.x + s, tl.y + s, -1, 0], [tl.x, tl.y + s, 0, -1]];
    for (const [x, y, ux, uy] of pts) for (let d = 0; d < s; d += 2 * dash) line(g, { x: x + ux * d, y: y + uy * d }, { x: x + ux * Math.min(s, d + dash), y: y + uy * Math.min(s, d + dash) }, color, 2, 0.9);
  }
}

/** v0.0.418: a token out of the fight: its combatant is marked Defeated, or the creature is Dead. v0.0.613 (playtest 24, R1): areafx.mjs deadForArea,
 *  so an NPC at 0 that isn't Unconscious (it counts as dead) isn't one of an area's creatures either. */
export const outOfFight = t => deadForArea(t);
const tokensAt = c => canvas.tokens.placeables.filter(t => tokenCells(t).some(x => x.i === c.i && x.j === c.j));
const tokensIn = cells => { const set = new Set(cells.map(key)); return canvas.tokens.placeables.filter(t => tokenCells(t).some(c => set.has(key(c)))); };
/**
 * v0.0.246 (cards 1, Smite): the creatures in an N Emanation around these tokens (the book's 1-2-1 shape from every square of their spaces: the squares
 * a light of size N reaches), the tokens themselves left out. Hidden tokens and tokens with no creature are left out too.
 */
export function tokensInEmanation(tokens, n) {
  const list = (tokens ?? []).filter(Boolean);
  if (!list.length || !(Number(n) > 0)) return [];
  const cells = new Map();
  for (const t of list) for (const c of emanationCells(tokenCells(t), Number(n))) cells.set(key(c), c);
  const ids = new Set(list.map(t => t.id));
  return tokensIn([...cells.values()]).filter(t => !ids.has(t.id) && t.actor && !t.document?.hidden);
}

/** The area at a spot (map pixels). known: the creatures it may snap to (the Area height window: those its viewer sees). */
export function compute(shape, n, pos, { user = null, side = "left", from = null, known = knownTo } = {}) {
  if (shape === "line") return lineCompute(user, n, pos, side, from);
  if (shape === "cone") return coneCompute(user, n, pos);
  if (shape === "emanation") {
    const c = cellAt(pos), tk = tokensAt(c).filter(known)[0] ?? null;   // v0.0.931: an unseen creature isn't snapped to (a hint)
    const baseCells = tk ? tokenCells(tk) : [c];
    return { cells: emanationCells(baseCells, n), origin: tk, baseCells, point: tk ? spaceCenter(tk) : cellCenter(c.i, c.j) };
  }
  const o = cellAt(pos), tl = cTL(o.i, o.j), s = size();
  // v0.0.176 (book, Burst): a Burst is centered on a corner, never on the center of a square: it snaps to the nearest grid corner.
  const pts = [{ x: tl.x, y: tl.y }, { x: tl.x + s, y: tl.y }, { x: tl.x, y: tl.y + s }, { x: tl.x + s, y: tl.y + s }];
  const c = pts.reduce((a, b) => (Math.hypot(b.x - pos.x, b.y - pos.y) < Math.hypot(a.x - pos.x, a.y - pos.y) ? b : a));
  return { cells: burstCells(c, n), origin: null, point: c };
}

const localPos = ev => (ev.getLocalPosition ? ev.getLocalPosition(canvas.stage) : ev.data.getLocalPosition(canvas.stage));

/** A letter alone, not while typing. */
const plainKey = (ev, k) => String(ev.key ?? "").toLowerCase() === k && !ev.shiftKey && !ev.ctrlKey && !ev.altKey && !ev.metaKey && !/^(input|textarea|select)$/i.test(ev.target?.tagName ?? "") && !ev.target?.isContentEditable;
/** Interactive placement: move to preview, left-click to place, Escape to cancel (a right-drag pans the map, v0.0.403). */
/** Minimize every open window (character sheets, item sheets, dialogs) while an area is placed on the map; returns what brings them back. */
export async function stepAside() {
  const done = [];
  try {
    for (const a of foundry.applications?.instances?.values?.() ?? []) if (a.rendered && a.hasFrame && !a.minimized && a.options?.window?.minimizable !== false) { await a.minimize?.(); done.push(a); }
    for (const a of Object.values(ui.windows ?? {})) if (a.rendered && !a._minimized && a.popOut) { await a.minimize?.(); done.push(a); }
  } catch (e) { console.warn("twod12 | minimizing windows", e); }
  return async () => { for (const a of done) { try { await a.maximize?.(); } catch (e) { /* closed meanwhile */ } } };
}

async function place(shape, n, { within = 0, user = null, act = "", you: you0 = false, height = 1, needLoE = false, bane } = {}) {
  const nameOf = await sideNamer(user), refs = bane === undefined ? [] : await perceivedBy(user);
  return new Promise(resolve => {
    const gfx = new PIXI.Graphics();
    MK.addOnTop(gfx, MK.Z.AREA);
    const marks = new PIXI.Container();
    marks.eventMode = "none";
    MK.addOnTop(marks, MK.Z.ACTIVE);
    const prevInteractive = holdTokenClicks();   // v0.0.617: counted (util.mjs)
    let current = null, side = "left", lastPos = null, you = !!you0;
    const isLine = shape === "line", isEm = shape === "emanation", isCone = shape === "cone", fromUser = isLine || isCone;   // v0.0.964: a Cone starts at its user and turns with the mouse
    // v0.0.878 (E5, book Chapter 3, Line: With a Distance): two clicks: the Point of Origin (a square within the Distance you have Line of Effect to),
    // then the aim from it; at least half of the Line's squares (rounded up) must be within the Distance. Esc goes back to the first click.
    const atPoint = isLine && within > 0 && !!user;
    let start = null, hover = null, from = null;   // from (v0.1.6): the square of a larger creature its Line starts at, once chosen
    const wide = isLine && !atPoint && !!user && tokenCells(user).length > 1;
    // v0.0.931 (Lucas: the live placement, side view A): the Point of Origin's height in squares; Q and E, or the bar's buttons. It starts on the
    // ground; around a creature it is that creature's height, a Line or a Cone is at its user's: neither changes.
    const ground = AP.groundLevel(levelOf(user) ?? null);
    let z = ground;
    const known = (canvas.tokens?.placeables ?? []).filter(t => t.actor && knownTo(t) && !outOfFight(t));
    const lim = AP.heightLimits(ground, known.map(t => AP.creatureOf(t, tokenCells(t))));
    const locked = () => fromUser || !!current?.origin;
    // v0.0.961 (book, Chapter 3, Over heads and under feet; bane: an Action's own area: does it have a roll or a Save to take the Bane, else undefined):
    // R or the bar's three buttons; its Point of Origin in empty air costs the same Bane, unless the user says something solid is there
    let over = 0, said = false;
    const spot = !fromUser || atPoint;   // a Point of Origin put on the map, not a Line or a Cone from the user
    const stateNow = () => (current?.cells?.length ? heightState(shape, n, current, { z, user, height, over }) : null);
    const airNow = () => { if (bane === undefined || !spot || !current || current.origin) return false; const st = stateNow(); return !!st && AP.inEmptyAir(st, { ground, creatures: refs, solid: solidBy(st) }); };
    const noAir = () => bane === false && !said && airNow();
    const comp = pos => { const c = atPoint ? (start ? lineComputeAt(start, n, pos, side, user) : null) : compute(shape, n, pos, { user, side, from }); return !c || (isCone && !c.cells.length) ? null : { ...c, z: isCone ? AP.zOf(user) : z }; };
    const bar = document.createElement("div");
    bar.className = "twod12-linebar twod12-areabar";
    // v0.0.593 (the Situational tab's build, step 6; decisions.md G4 / P20, P12 C; sitframe.mjs areaBarModel): the title (the Action, its shape at the
    // right), the count or Too far on the sentence's line, a Line's Ties as one button that flips, an Emanation's "You too" toggle (around a
    // creature: the book's "the origin decides whether that creature is affected too"; off by default), Place (a click on the map still places it)
    // and Cancel. No apply window after it.
    const startAt = () => (current?.starts ?? []).findIndex(c => c.x === current.line?.origin?.x && c.y === current.line?.origin?.y);
    const model = (hits = null, far = false) => {
      const od = user?.document?.disposition ?? 1, aff = hits?.affected ?? [];
      const en = aff.filter(t => t.document?.disposition !== 0 && t.document?.disposition !== od).length, al = aff.filter(t => t.document?.disposition === od).length;
      const parts = [en ? `${en} enem${en === 1 ? "y" : "ies"}` : "", al ? `${al} all${al === 1 ? "y" : "ies"}` : "", hits?.blocked?.length ? `${hits.blocked.length} blocked (No LoE)` : "", ...AP.missWords(hits?.above?.length, hits?.below?.length)].filter(Boolean);
      const count = current ? (parts.length ? parts.join(", ") : over ? "No creature" : !isLine && hits?.ground ? AP.groundWords(hits.ground.length) : `${current.cells.length} square${current.cells.length === 1 ? "" : "s"}`) : "";
      const lock = locked(), zNow = fromUser ? AP.zOf(user) : current?.origin ? AP.zOf(current.origin) : z, whose = fromUser ? user : current?.origin;
      const around = isEm && !!current?.origin && !over;   // over heads, under feet: never the creature it is around
      return areaBarModel({ shape, n, within, act, placed: !!current, far, noOrg: !!hits?.noOrg, dist: current ? placementDistance(user, current) : 0, count, cut: !!current?.cut,
        tie: isLine && !!current?.hasTie, ...(wide ? { starts: current?.starts?.length ?? 0, startAt: startAt() } : {}), side, around, self: !current?.origin || current.origin.id === user?.id, on: !!current?.origin, you, ...(bane ? { over } : {}), ...(bane !== undefined && spot ? { air: { is: !far && !hits?.noOrg && airNow(), said } } : {}), pays: bane, atPoint, started: !!start,
        inside: atPoint && current ? current.cells.filter(inReach).length : 0, total: current?.cells?.length ?? 0,
        ht: { text: AP.heightWord(zNow, ground), down: !lock && z > lim.min, up: !lock && z < lim.max, ...(atPoint && bane !== undefined ? { fixed: true } : {}), who: lock && whose ? `${esc(nameOf(whose))}'s` : "" } });
    };
    bar.innerHTML = areaBarHtml(model(), isLine ? "fa-arrow-right-long" : isCone ? "fa-angle-left" : "fa-burst");   // a Cone: Foundry's own Cone tool
    const hud = globalThis.__twod12Hud ?? null, slot = hud?.hudAskSlot?.() ?? null, inSide = !!slot?.classList?.contains("hb-ask");
    if (slot) { bar.classList.add("in-hud"); bar.classList.toggle("in-side", inSide); slot.append(bar); hud.hudAsking(true, inSide); } else document.body.append(bar);
    const sideView = AP.sideViewEl(bar);
    const raise = d => { const to = Math.max(lim.min, Math.min(lim.max, z + d)); if (locked() || to === z) return; z = to; reLimit(); if (lastPos) current = comp(lastPos); draw(); };
    const flip = () => { side = side === "left" ? "right" : "left"; if (lastPos) current = comp(lastPos); draw(); };
    const nextStart = (d = 1) => { const S = current?.starts ?? []; if (S.length < 2) return; from = S[(startAt() + d + S.length) % S.length]; if (lastPos) current = comp(lastPos); draw(); };
    const setOver = v => { if (!bane || v === over) return; over = v; draw(); };
    const toggleYou = () => { if (!isEm || !current?.origin || over) return; you = !you; draw(); };
    const stop = ev => { ev.preventDefault(); ev.stopPropagation(); };
    bar.querySelector(".lb-tie")?.addEventListener("click", ev => { stop(ev); if (current?.hasTie) flip(); });
    bar.querySelector(".lb-start")?.addEventListener("click", ev => { stop(ev); nextStart(); });
    bar.querySelector(".lb-you:not(.lb-air)")?.addEventListener("click", ev => { stop(ev); toggleYou(); });
    for (const b of bar.querySelectorAll(".lb-ov")) b.addEventListener("click", ev => { stop(ev); setOver(Number(b.dataset.over)); });
    bar.querySelector(".lb-air")?.addEventListener("click", ev => { stop(ev); said = !said; draw(); });
    bar.querySelector(".lb-dn")?.addEventListener("click", ev => { stop(ev); raise(-1); });
    bar.querySelector(".lb-up")?.addEventListener("click", ev => { stop(ev); raise(1); });
    bar.querySelector(".lb-give").addEventListener("click", ev => { stop(ev); done(null); });
    // "Within N sq.": the Point of Origin can be at most that far from the creature using the Action (a spot that is too far is shown in red).
    const limit = within && user ? emanationCells(tokenCells(user), within) : [];   // v0.0.249 (Lucas): the reach of the placement, outlined in gold like a Charge's
    const limitKeys = new Set(limit.map(key)), inReach = c => limitKeys.has(key(c));
    // v0.0.931: the Distance counts height too, so the outline shrinks as the Point of Origin goes up
    let shownLimit = limit;
    const reLimit = () => {
      if (!limit.length || isLine) return;
      const up = verticalSquares(user, { document: { width: 1, elevation: AP.elevationOf(z) } }), own = tokenCells(user);
      shownLimit = up ? limit.filter(c => withHeight(Math.min(...own.map(o => cost(c.i - o.i, c.j - o.j))), up) <= within) : limit;
    };
    reLimit();
    const startOk = c => !!c && inReach(c) && !wallBlocks(spaceCenter(user), cellCenter(c.i, c.j)) && !tokenCells(user).some(u => u.i === c.i && u.j === c.j);   // v0.0.878 (E5)
    const tooFar = c => !!(within && user && c && (atPoint ? !halfWithin(c.cells ?? [], inReach) : placementDistance(user, c) > within));
    const noOrigin = c => !!(needLoE && c && !tooFar(c) && originBlocked(user, c));   // v0.0.931 (book, Chapter 3, Areas)
    bar.querySelector(".lb-main").addEventListener("click", ev => { stop(ev);
      if (atPoint && !start) { if (startOk(hover)) { start = hover; current = null; draw(); } return; }   // v0.0.878 (E5): the Point of Origin first
      if (current && !tooFar(current) && !noOrigin(current) && !noAir() && (!isLine || current.cells?.length)) done(current); });   // the spot last aimed at
    const previewHits = () => {
      const none = { affected: [], blocked: [], above: [], below: [], st: null, ground: [] };
      if (!current?.cells?.length) return none;
      const st = stateNow(), low = AP.cellsAtLevel(st, current.cells, ground);
      // v0.0.593 (G4): around a creature, that creature counts only with "You too" on
      const cand = tokensIn(current.cells).filter(t => !outOfFight(t) && knownTo(t) && (!fromUser || t.id !== user?.id) && (!isEm || (you && !over) || t.id !== current.origin?.id));
      if (!cand.length) return { ...none, st, ground: low };
      const placed = { ...current, noCover: [user?.id, ...cand.map(t => t.id)].filter(Boolean) };
      const by = { hit: [], above: [], below: [], out: [] };
      for (const t of cand) by[isLine && !over ? (lineHeightOk(user, t, height) ? "hit" : AP.zOf(t) > AP.zOf(user) ? "above" : "below") : inHeight(t, st)].push(t);   // v0.0.931: each at its own height
      const clear = l => (l.length ? areaReach(placed, l).affected : []);
      return { ...areaReach(placed, by.hit), above: clear(by.above), below: clear(by.below), st, ground: low };
    };
    const drawSide = (hits, bad, far) => {
      const st = stateNow();
      if (!st) return sideView.set("");
      const list = bad ? [] : [["hit", hits.affected], ["above", hits.above], ["below", hits.below]].flatMap(([status, l]) => l.map(t => ({ ...AP.creatureOf(t, tokenCells(t)), name: nameOf(t), status })));
      const aroundZ = current.origin ? AP.zOf(current.origin) : isCone ? AP.zOf(user) : null;
      if (!AP.sideOpens({ z, ground, locked: locked(), list, aroundZ, over })) return sideView.set("");
      let dist = null;
      if (within && user && !isLine && current.origin?.id !== user.id) {
        const up = verticalSquares(user, current.origin ?? { document: { width: 1, elevation: AP.elevationOf(z) } });
        const level = d => ({ document: { x: d.x, y: d.y, width: d.width, height: d.height, elevation: 0 } });
        const flat = placementDistance(level(user.document), current.origin ? { origin: level(current.origin.document) } : { ...current, z: 0 });
        dist = { total: placementDistance(user, current), flat, up, down: (current.origin ? AP.zOf(current.origin) : z) < AP.zOf(user), max: within, far };
      }
      sideView.set(AP.sideViewHtml({ st, ground, list, bad, dist }));
    };
    const draw = () => {
      gfx.clear();
      for (const k of marks.removeChildren()) k.destroy?.({ children: true });
      if (shownLimit.length) outlineCells(gfx, shownLimit, { color: MK.GOLD, width: 2 });
      const far = tooFar(current), noOrg = noOrigin(current), bad = far || noOrg, hits = current && !bad ? previewHits() : { affected: [], blocked: [], noOrg };
      setAreaBar(bar, model(hits, far));   // v0.0.593: only the sentence, the toggles and Place change; nothing moves
      drawSide(hits, bad, far);
      try { canvas.app.view.style.cursor = bad ? "not-allowed" : "crosshair"; } catch (e) { /* no view */ }
      if (atPoint && !start && hover) { const ok = startOk(hover); fillCells(gfx, [hover], ok ? COLOR : MK.RED, ok ? 0.45 : 0.35); outlineCells(gfx, [hover], { color: ok ? 0xe6c67c : MK.RED }); }   // v0.0.878 (E5)
      if (atPoint && start && !current) outlineCells(gfx, [start], { color: 0xe6c67c });
      if (!current) return;
      // v0.0.931: filled, the squares it covers on the ground at this height; dashed, its widest reach at any height
      const low = hits.ground ?? AP.cellsAtLevel(stateNow(), current.cells, ground), edge = bad ? MK.RED : 0xe6c67c;
      if (low.length) { fillCells(gfx, low, bad ? MK.RED : COLOR, bad ? 0.35 : 0.45); outlineCells(gfx, low, { color: edge }); }
      if (low.length < current.cells.length) dashedOutline(gfx, current.cells, edge);
      if (current.passed?.length) dashedCells(gfx, current.passed);
      if (isLine && current.line) { const t = current.line.target; line(gfx, current.point, cellCenter(t.y, t.x), 0xffffff, 1.5, 0.7); }
      if (!bad) {
        const gs = size(), fs = Math.max(12, Math.round(gs * 0.16));
        for (const t of hits.affected) {
          const c = spaceCenter(t), r = Math.max(t.w ?? gs, t.h ?? gs) * 0.56;
          const rg = new PIXI.Graphics(); rg.lineStyle(3, MK.GOLD, 0.95).drawCircle(c.x, c.y, r); marks.addChild(rg);
        }
        for (const t of hits.blocked) {
          const c = spaceCenter(t), pl = MK.plate(["No Line of Effect"], { fs, warn: true });
          pl.position.set(c.x, (t.y ?? c.y) - 4); marks.addChild(pl);
        }
      }
    };
    const move = ev => { if (offMap(ev, canvas.app?.view)) return; lastPos = localPos(ev);   // v0.0.530: not while the mouse is on the HUD (sf-area)
      if (atPoint && !start) hover = cellAt(lastPos); else current = comp(lastPos);
      draw(); };
    const done = result => {
      const air = !!result && airNow();
      bar.remove(); sideView.remove();
      try { (globalThis.__twod12Hud ?? hud)?.hudAsking?.(false); } catch (e) { /* gone */ }
      try { canvas.app.view.style.cursor = ""; } catch (e) { /* no view */ }
      canvas.stage.off("pointermove", move); canvas.stage.off("pointerdown", down);
      window.removeEventListener("keydown", key_, true);
      prevInteractive();
      gfx.destroy(); marks.destroy({ children: true });
      resolve(result ? { ...result, over, air: air && !said, ...(isEm && result.origin ? { you: you && !over } : {}) } : null);
    };
    const down = ev => {
      // v0.0.403 (Lucas: "Right click is still canceling area placement, it shouldn't, since we need to move the screen"): a right-drag pans the
      // map; Esc (or the bar's Cancel) cancels
      if (ev.button !== 0) return;
      lastPos = localPos(ev);
      if (atPoint && !start) {   // v0.0.878 (E5): the Point of Origin
        const c = cellAt(lastPos);
        if (!startOk(c)) { ui.notifications.warn(`The Point of Origin must be a square within ${within} squares, outside your space, that you have Line of Effect to.`); return; }
        start = c; hover = null; current = null; draw(); return;
      }
      current = comp(lastPos);
      if (isLine && !current?.cells?.length) { ui.notifications.warn(atPoint ? "Aim the Line at another square." : "Aim the Line at a square outside your space."); return; }
      if (isCone && !current) { ui.notifications.warn("Aim the Cone at a square outside your space."); return; }
      if (tooFar(current)) { ui.notifications.warn(atPoint ? `Too far: at least half of the Line's squares must be within ${within} squares.` : `Too far: the Point of Origin is ${placementDistance(user, current)} squares away, and the Action says within ${within}.`); draw(); return; }
      if (noOrigin(current)) { ui.notifications.warn("You need Line of Effect to the Point of Origin."); draw(); return; }
      if (noAir()) { ui.notifications.warn("In empty air costs 1 Bane, and an Action with no roll and no Save can't take it."); draw(); return; }
      done(current);
    };
    // v0.0.593 (G4): Tab flips a Line's Ties, toggles "You too" on an Emanation around a creature (a Line never holds its user: one job each time)
    const key_ = ev => {
      if (ev.key === "Escape") { ev.preventDefault(); ev.stopImmediatePropagation(); if (atPoint && start) { start = null; current = null; if (lastPos) hover = cellAt(lastPos); draw(); } else done(null); }   // v0.0.878 (E5): back to the Point of Origin
      if ((isLine || isEm) && ev.key === "Tab") { ev.preventDefault(); ev.stopImmediatePropagation(); if (isLine) { if (current?.hasTie) flip(); } else toggleYou(); }   // before Foundry's own Tab
      // v0.0.931: Q lowers and E raises the Point of Origin (not while typing, nor with Shift: End turn and Evade)
      const el = ev.target, k = String(ev.key ?? "").toLowerCase();
      if ((k === "q" || k === "e") && !ev.shiftKey && !ev.ctrlKey && !ev.altKey && !ev.metaKey && !/^(input|textarea|select)$/i.test(el?.tagName ?? "") && !el?.isContentEditable) { ev.preventDefault(); ev.stopImmediatePropagation(); if (wide) nextStart(k === "e" ? 1 : -1); else raise(k === "e" ? 1 : -1); }   // v0.1.6: a larger creature's Line has no height to raise: its start
      if (bane && plainKey(ev, "r")) { ev.preventDefault(); ev.stopImmediatePropagation(); setOver(nextOver(over)); }
    };
    canvas.stage.on("pointermove", move);
    canvas.stage.on("pointerdown", down);
    window.addEventListener("keydown", key_, true);
    draw();
  });
}

/** v0.0.931: the side view of an Emanation around its user, while it is confirmed ("" when everything is on the ground). */
async function confirmSide(st, hits, reach, placed, od, who, user) {
  if (!st) return "";
  const side = t => who === "all" || (who === "allies" ? t.document.disposition === od : t.document.disposition !== 0 && t.document.disposition !== od);
  const gone = new Set([placed.origin?.id, ...reach.blocked.map(t => t.id), ...hits.map(t => t.id)]), ground = AP.groundLevel(levelOf(user) ?? null);
  const near = tokensIn(placed.cells).filter(t => t.actor && !outOfFight(t) && knownTo(t) && side(t) && !gone.has(t.id));
  const missed = near.map(t => ({ t, status: inHeight(t, st) })).filter(x => (x.status === "above" || x.status === "below") && areaReach(placed, [x.t]).affected.length);
  const nameOf = await sideNamer(user);
  const list = [...hits.filter(t => knownTo(t) && t.id !== placed.origin?.id).map(t => ({ t, status: "hit" })), ...missed].map(({ t, status }) => ({ ...AP.creatureOf(t, tokenCells(t)), name: nameOf(t), status }));
  return AP.sideOpens({ z: ground, ground, locked: true, list, aroundZ: st.cz, over: st.over }) ? AP.sideViewHtml({ st, ground, list }) : "";
}

/**
 * v0.0.593 (the Situational tab's build, step 6; G4 / P20): an Emanation around its user (War Howl, Word of Radiance, Consecrated Ground, Reckoning,
 * Dying Flare) is shown on the map and confirmed in the same bar as a placed area, in place of the old apply window ("Apply, not X / Apply, X too"):
 * the targets, the creatures out of Line of Effect, the "You too" toggle (Tab), Apply (Enter) and Cancel (Esc). Resolves { you } or null.
 * o = { act (HTML), n, names (the targets but the user, HTML each), user (its name, HTML), around (the user can be affected: in the area and of
 * the Action's targets), you (the toggle's default), noLoE (HTML), over (0: Level, Over heads and Under feet offered; undefined: not), at (async over:
 * { names, around, noLoE, side } placed that way) }. Resolves { you, over }.
 */
function confirmArea(o) {
  if (typeof document === "undefined") return Promise.resolve({ you: !!o.you && !!o.around, over: o.over === undefined ? 0 : globalThis.__twod12AreaOver ?? 0 });   // no DOM (the tests): the default
  return new Promise(resolve => {
    let you = !!o.you && !!o.around, over = o.over, turn = 0;
    const model = () => areaBarModel({ shape: "emanation", n: o.n, act: o.act, confirm: true, around: !!o.around, self: true, you: you && !!o.around, over,
      targets: [...o.names, ...(you && o.around ? [o.user] : [])].join(", "), noLoE: o.noLoE });
    const bar = document.createElement("div");
    bar.className = "twod12-linebar twod12-areabar";
    bar.innerHTML = areaBarHtml(model(), "fa-vector-square");
    const hud = globalThis.__twod12Hud ?? null, slot = hud?.hudAskSlot?.() ?? null, inSide = !!slot?.classList?.contains("hb-ask");
    if (slot) { bar.classList.add("in-hud"); bar.classList.toggle("in-side", inSide); slot.append(bar); hud.hudAsking(true, inSide); } else document.body.append(bar);
    const sideView = AP.sideViewEl(bar); sideView.set(o.side ?? "");
    const setOver = async v => {
      if (over === undefined || v === over) return;
      const mine = ++turn, next = await o.at(v);
      if (mine !== turn || !bar.isConnected) return;   // changed again, or closed, meanwhile
      over = v; o = { ...o, ...next };
      setAreaBar(bar, model()); sideView.set(o.side ?? "");
    };
    const toggle = () => { if (!o.around) return; you = !you; setAreaBar(bar, model()); };
    const done = r => {
      bar.remove(); sideView.remove(); window.removeEventListener("keydown", key_, true);
      try { (globalThis.__twod12Hud ?? hud)?.hudAsking?.(false); } catch (e) { /* gone */ }
      resolve(r);
    };
    const apply = () => done({ you: you && !!o.around, over: over ?? 0 });
    const stop = ev => { ev.preventDefault(); ev.stopPropagation(); };
    bar.querySelector(".lb-you")?.addEventListener("click", ev => { stop(ev); toggle(); });
    for (const b of bar.querySelectorAll(".lb-ov")) b.addEventListener("click", ev => { stop(ev); setOver(Number(b.dataset.over)); });
    bar.querySelector(".lb-main").addEventListener("click", ev => { stop(ev); apply(); });
    bar.querySelector(".lb-give").addEventListener("click", ev => { stop(ev); done(null); });
    const key_ = ev => {
      if (/input|textarea|select/i.test(ev.target?.tagName ?? "")) return;
      if (ev.key === "Escape") { ev.preventDefault(); ev.stopImmediatePropagation(); done(null); }
      else if (ev.key === "Enter") { ev.preventDefault(); ev.stopImmediatePropagation(); apply(); }
      else if (ev.key === "Tab") { ev.preventDefault(); ev.stopImmediatePropagation(); toggle(); }
      else if (over !== undefined && plainKey(ev, "r")) { ev.preventDefault(); ev.stopImmediatePropagation(); setOver(nextOver(over)); }
    };
    window.addEventListener("keydown", key_, true);
  });
}

/** The token of the creature that used the Action on this card (or null). */
function cardToken(ctx) {
  if (ctx?.token) return ctx.token;                       // placed by an Action before its roll
  try { const a = fromUuidSync(ctx?.message?.getFlag?.("twod12", "action")?.actorUuid); return a?.token?.object ?? a?.getActiveTokens?.()[0] ?? null; } catch (e) { return null; }
}

export async function startTemplate(cfg, ctx = {}) {
  if (!canvas.ready || !canvas.grid?.isSquare) return ui.notifications.warn("Templates need a scene with a square grid.");
  const shape = areaShape(cfg.shape);
  // v0.0.864 (Lucas, 2026-12-19, "Build E4 and E6"; E4): distance:0 on a creature (at:self or at:target) is its own squares (Living Stone's "your
  // square", Stonebind Grit's "the square the target occupies"); with one:yes, one of them, the nearest to the user (Elemental Blast's "one square
  // the target occupies")
  const onCreature = cfg.at === "self" || cfg.at === "target";
  const n = cfg.distance === 0 && !cfg.distanceExpr && onCreature ? 0 : Number(cfg.distance) || 1;
  const user = cardToken(ctx) ?? canvas.tokens.controlled[0] ?? game.user.character?.getActiveTokens()[0] ?? null;
  // at:self: an Emanation centered on the user (a Self Action), no placing needed.
  let placed, preview = null;
  // v0.0.593 (G4): the Action's name, the area bar's title (its card opens from it): the caller's (an Action placing before its roll), else its card's
  const actInfo = (() => { try { const f = ctx?.message?.getFlag?.("twod12", "action"), it = f ? fromUuidSync(f.actorUuid)?.items?.get?.(f.itemId) : null; return { name: ctx?.act ?? it?.name ?? cfg.source ?? "", uuid: ctx?.actUuid ?? it?.uuid ?? "" }; } catch (e) { return { name: ctx?.act ?? cfg.source ?? "", uuid: ctx?.actUuid ?? "" }; } })();
  const actHtml = actInfo.name ? cardLink(actInfo.name, actInfo.uuid) : "";
  // over heads or under feet (v0.0.961): filled, the squares it covers on the ground; dashed, its widest reach, as while an area is placed
  const drawPreview = st => {
    const low = st?.over ? AP.cellsAtLevel(st, placed.cells, AP.groundLevel(levelOf(user) ?? null)) : placed.cells;
    preview.clear();
    if (low.length) { fillCells(preview, low, COLOR, 0.5); outlineCells(preview, low, { color: 0xe6c67c }); }
    if (low.length < placed.cells.length) dashedOutline(preview, placed.cells, 0xe6c67c);
  };
  const dropPreview = () => { try { preview?.destroy(); } catch (e) { /* gone */ } preview = null; };
  let back0 = async () => {};
  if (cfg.at === "cells") {
    // v0.0.613 (book, Chapter 3, Trail): squares given by the caller (a Trail: the squares a creature left, trail.mjs): no placing, no preview, no
    // Point of Origin (Line of Effect and Cover don't apply to it)
    const cells = (cfg.cells ?? []).map(c => (typeof c === "string" ? (([i, j]) => ({ i, j }))(c.split(",").map(Number)) : { i: Number(c.i), j: Number(c.j) })).filter(c => Number.isFinite(c.i) && Number.isFinite(c.j));
    if (!cells.length) return;
    placed = { cells, origin: null, point: null };
  } else if (onCreature) {
    // v0.0.864 (E4): at:target, around the Action's target (the card's first target, else the one you target): its squares are fixed, so nothing is
    // shown to confirm and the targets are kept
    const who = cfg.at === "target" ? targetTokenOf(ctx) : user;
    if (!who) return ui.notifications.warn(cfg.at === "target" ? "Target a creature first." : "Select your token first.");
    const fixed = cfg.at === "target" || n === 0 || !!ctx?.byItself;   // v0.0.864: a creature's own squares or another's: nothing to show first; v0.1.24: nor an Action that goes off by itself (Dying Flare)
    if (!cfg.auto && !fixed) back0 = await stepAside();   // v0.0.251 (Lucas): the windows step aside while the area is shown, as when one is placed
    const base = tokenCells(who), all = emanationCells(base, n), baseKeys = new Set(base.map(key));
    const cells = n === 0 && cfg.one ? nearestCells(base, user ? tokenCells(user) : []) : cfg.ring ? all.filter(c => !baseKeys.has(key(c))) : all;
    placed = { cells, origin: who, baseCells: base, point: spaceCenter(who) };
    // Show it on the map before applying, so everyone sees what it covers.
    if (!cfg.auto && !fixed) {
      preview = new PIXI.Graphics();
      preview.eventMode = "none"; MK.addOnTop(preview, MK.Z.AREA);   // v0.0.613 (B2)
      drawPreview();
    }
  } else {
    const back = await stepAside();   // the sheets and dialogs get out of the way of the map, and come back after
    if ((shape === "line" || shape === "cone") && !user) { await back(); return ui.notifications.warn(`Select your token first: a ${shape === "cone" ? "Cone" : "Line"} starts from your square.`); }
    try { placed = await place(shape, n, { within: shape === "cone" ? 0 : Number(cfg.within) || 0, user, act: actHtml, you: !!cfg.self, height: Number(cfg.height) || 1, needLoE: !!cardToken(ctx) || Number(cfg.within) > 0, bane: ctx?.bane }); } finally { await back(); }   // v0.0.878 (E5): a Line with a Distance too
  }
  if (!placed) return;
  // v0.0.593 (G4): an Emanation placed around a creature: the bar's toggle decided whether that creature is affected (the Action's setting its default)
  if (typeof placed.you === "boolean") cfg = { ...cfg, self: placed.you };
  // The target of an Emanation: the creature it is placed around (null for a square or a Burst).
  const center = placed.origin ?? null;
  const escT = x => String(x ?? "").replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  const targetsDef = ["all", "allies", "enemies"].includes(cfg.targets) ? cfg.targets : "all";
  // Hazardous Terrain: what the area does, by default the Effects row of the Action that placed it (the GM can change it here).
  const htText = (() => { try { const f = ctx?.message?.getFlag?.("twod12", "action"), it = fromUuidSync(f?.actorUuid)?.items?.get?.(f?.itemId); return it?.system?.versions?.find(v => v.ap === f.ap)?.effects ?? ""; } catch (e) { return ""; } })();
  const htDef = cfg.ht ? parsePatterns(cfg.ht) : [];
  // quick:yes: the Action already says how the area works (its Area settings), so there is no dialog.
  const data = cfg.quick
    ? {
        targets: cfg.targets ?? "all",
        self: !!cfg.self,
        keep: !!cfg.places || (cfg.rounds ?? 0) > 0 || cfg.expire === "eoe",
        rounds: cfg.rounds ?? 0,
        expire: cfg.expire ?? "",
        difficult: (cfg.difficult ?? []).length > 0,   // v0.0.864 (E4): a quick area's own Difficult Terrain (difficult:yes)
        dfor: ["allies", "enemies"].includes(cfg.dfor) ? cfg.dfor : "all",
        dtypes: cfg.difficult ?? [],
        ht: htDef, httext: htText
      }
    : await areaOptions({ shape, n, center, cfg, targetsDef, htDef, htText });   // v0.0.415 (pack CL): the pick window (was a DialogV2)
  if (!data) { dropPreview(); await back0(); return; }

  // The origin is the creature using the Action: allies and enemies are judged from its side.
  const origin = user ?? placed.origin ?? null;
  const od = origin?.document.disposition ?? 1;
  // v0.0.418 (Lucas, playtest 5): a creature out of the fight (its combatant marked Defeated, or Dead) isn't one of the area's creatures
  let tokens = tokensIn(placed.cells).filter(t => !outOfFight(t));
  if (data.targets === "allies") tokens = tokens.filter(t => t.document.disposition === od);
  if (data.targets === "enemies") tokens = tokens.filter(t => t.document.disposition !== 0 && t.document.disposition !== od);
  // v0.0.891 (Censer Smoke: "all creatures in the Area that have no Fire Resistance or Fire Immunity"): the Action's areaCfg.when, read for each creature
  { const w = (() => { try { return actInfo.uuid ? fromUuidSync(actInfo.uuid)?.system?.areaCfg?.when : null; } catch (e) { return null; } })();
    if (Array.isArray(w) && w.length) { const { areaTargetFits } = await import("./rulequery.mjs"); tokens = tokens.filter(t => areaTargetFits(w, t.actor, null, origin?.actor?.uuid ?? "")); } }
  const centerTok = center && tokens.find(t => t.id === center.id);   // v0.0.215: the creature it is around, if it could be affected (asked below)
  if (!data.self && center) tokens = tokens.filter(t => t.id !== center.id);
  // v0.0.931: a Burst or an Emanation takes only the creatures its height reaches (book: it extends in 3D from its Point of Origin); an Area ignores
  // Senses, so an unseen creature in it is still affected
  // v0.0.214: a Line is 1 square high (a creature flying above its squares is not in it), and its creatures give no cover to each other.
  // v0.0.961 (book, Chapter 3, Over heads and under feet): over: 1 over heads, -1 under feet, a Line too
  const flat = shape === "line" ? tokens.filter(t => t.id !== origin?.id) : tokens;
  const stateAt = over => (cfg.at === "cells" || (shape === "line" && !over) ? null : heightState(shape, n, placed, { z: placed.z ?? 0, user, height: Number(cfg.height) || 1, over }));
  // v0.0.419 (book, Chapter 3, Cover against an area; Lucas, playtest 5, G7: Ground Slam gave every creature Cover): the creatures inside any area
  // never give Cover against it (they did only in a Line); walls and objects still do
  placed.noCover = [origin?.id, ...tokensIn(placed.cells).map(t => t.id)].filter(Boolean);
  // Line of Effect from the Point of Origin to each creature: one it can't reach isn't affected. Its cover (from the Point of Origin) goes to the roll.
  const areaAt = over => {
    const st = stateAt(over), reach = areaReach(placed, flat.filter(t => (st ? inHeight(t, st) === "hit" : shape !== "line" || lineHeightOk(origin, t, Number(cfg.height) || 1))));
    return { st, reach };
  };
  let over = placed.over ?? 0, { st: hst, reach } = areaAt(over);
  tokens = reach.affected;
  if (preview) {
    // v0.0.215 (Lucas, playtest 2: Ground Slam): an Emanation around its user is only shown, then confirmed. v0.0.593 (the Situational tab, step 6;
    // G4 / P20): no apply window ("Apply, not X / Apply, X too"): the area bar confirms it, its "You too" toggle (off unless the Action's Area
    // setting "Affect the creature it is around" says so; Tab) decides whether the user is affected (book, Chapter 3, Emanation)
    const link = t => pingLink(t.name, t.document?.uuid ?? t.id);
    const shown = async at => ({ names: at.reach.affected.filter(t => t.id !== centerTok?.id && knownTo(t)).map(link), around: !!centerTok && !at.st?.over,
      noLoE: at.reach.blocked.filter(knownTo).map(link).join(", "), side: await confirmSide(at.st, at.reach.affected, at.reach, placed, od, data.targets, user) });
    const res = await confirmArea({ act: actHtml || escT(cfg.name || "The area"), n, user: centerTok ? link(centerTok) : "", you: !!data.self,
      ...(ctx?.bane ? { over: 0 } : {}), at: v => { const at = areaAt(v); drawPreview(at.st); return shown(at); }, ...await shown({ st: hst, reach }) });
    dropPreview();
    await back0();
    if (res == null) return;
    if (res.over) { over = res.over; ({ st: hst, reach } = areaAt(over)); tokens = reach.affected; }
    if (centerTok) tokens = res.you ? [...new Set([...tokens, centerTok])] : tokens.filter(t => t.id !== centerTok.id);
  }
  const noLoE = reach.blocked.filter(knownTo).map(t => t.name);   // v0.0.931: never the name of a creature this user can't see
  if (ctx?.outcome) Object.assign(ctx.outcome, { cover: reach.cover, blocked: noLoE, point: placed.point ?? null, bane: AP.baneName(over, !!placed.air) });   // v0.0.961: its 1 Bane, for the roll
  // v0.0.789 (Lucas, 2026-12-15, "Yes, zone too"; book, Chapter 3, Emanation): an Emanation around the origin itself, with "You too" on (the
  // origin among its creatures), puts the origin in the Zone it places too (fxrules.mjs insideWithOrigin); off, the rows keep their own alsoOrigin
  const youToo = !!(centerTok && origin && centerTok.id === origin.id && tokens.some(t => t.id === centerTok.id));
  // Restart the targeting: release every current target, then target the tokens in the area (unless cfg.auto places a fixed self-zone silently).
  const keepTargets = cfg.at === "target" || (onCreature && n === 0);   // v0.0.864 (E4): a square under a creature leaves the targets as they are
  if (!cfg.auto && !keepTargets) {
    for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false, groupSelection: true });
    for (const t of tokens) t.setTarget(true, { releaseOthers: false, groupSelection: true });
  }
  if (ctx?.outcome) { ctx.outcome.ok = true; ctx.outcome.took = !cfg.auto && !keepTargets; ctx.outcome.count = tokens.length; ctx.outcome.point = placed.point ?? null;
    // v0.1.42: would it still be placed there with this Distance (a spell that lost its Carry)? As place() asks it (tooFar)
    ctx.outcome.inDistance = within => { if (!user) return true; if (shape !== "line") return placementDistance(user, placed) <= within; const near = new Set(emanationCells(tokenCells(user), within).map(key)); return halfWithin(placed.cells ?? [], c => near.has(key(c))); }; }   // the caller knows it was placed and applied
  // The Action's card lists the creatures in the area as its targets.
  if (tokens.length && !keepTargets && ctx?.message?.getFlag?.("twod12", "action")) { try { const { retargetAction } = await import("./actions.mjs"); await retargetAction(ctx.message); } catch (e) { console.warn("twod12 | card targets", e); } }
  // v0.0.931: an area placed in the air that stays on the map covers the ground squares it reaches there (none: nothing stays)
  const inAir = !!hst && (!!over || (!placed.origin && (placed.z ?? 0) !== AP.groundLevel(levelOf(user) ?? null)));   // v0.0.961: over heads and under feet too
  if (inAir) placed.cells = AP.cellsAtLevel(hst, placed.cells, AP.groundLevel(levelOf(user) ?? null));
  const timed = data.expire === "eot" || data.rounds > 0;
  const difficult = data.difficult && data.dtypes.length;
  const hazard = (data.ht ?? []).length > 0;
  const zone = cfg.zone ?? null;   // v0.0.261 (Consecrated Ground): the area is a Zone: its rules on the region, the creatures inside get them (zone.mjs)
  const stays = data.keep || timed || difficult || hazard || zone;
  if (stays && !placed.cells.length) ui.notifications.info(`${areaName(shape, n)}: covers no ground, so nothing stays on the map.`);
  if (stays && placed.cells.length) {
    const comb = game.combat?.combatants.find(c => c.tokenId === origin?.id);
    const cur = game.combat?.combatant;
    const flags = { twod12: { template: true, ...(placed.line ? { line: placed.line } : {}), ...(data.expire === "eoe" ? { eoe: true } : {}) } };   // v0.0.864 (E4): expire:eoe, it ends with the encounter (areafx.mjs endEncounterZones)   // a Line keeps { origin, target, value, side }: lineCellsFromFlag rebuilds it
    // v0.0.604: the placing Action's traits (Unburnt: its origin immune to its own [Fire, Spell] area) and its name (a recast ends the earlier one)
    const srcItem = (() => { try { return actInfo?.uuid ? fromUuidSync(actInfo.uuid) : null; } catch (e) { return null; } })();
    // v0.0.742 (the Effects engine, Stage 6): the placing Action's context, for the Effects the Zone gives (effects.mjs contextFrom; no Tier);
    // v0.0.744: its AP from the caller (an Action's area is placed before its card) or the card; a row's `when` reads it (fxrules.mjs insideFor)
    const zcause = { originUuid: origin?.actor?.uuid ?? "", actionName: srcItem?.name ?? cfg.source ?? "", ap: ctx?.ap ?? ctx?.message?.getFlag?.("twod12", "action")?.ap ?? null, traits: ctx?.traits ? [...ctx.traits] : [...(srcItem?.system?.traits ?? []), ...spellMarks(ctx?.ranks ?? srcItem?.system?.ranks)] };   // v0.1.41: the use's own (Lay a Hex's [Witch])
    if (zone) flags.twod12.zone = { ...zone, ...(Array.isArray(zone.inside) ? { inside: insideWithOrigin(zone.inside, youToo) } : {}), ...(data.rounds > 0 && zone.ends ? { ends: { ...zone.ends, duration: { until: "rounds", rounds: data.rounds } } } : {}), cells: placed.cells.map(key), originUuid: origin?.actor?.uuid ?? "", originDisposition: Number(origin?.document?.disposition ?? 1), cause: zcause, srcName: srcItem?.name ?? cfg.source ?? "",
      ...(ctx?.actUuid && !cfg.auto ? { waitCard: true } : {}) };   // v0.0.613: an area placed by itself later (a Trail) comes after its card   // v0.0.613 (playtest 24, I8): its [HT] on the creatures inside waits for the Action's card (areafx.mjs)
    else if (hazard) {
      const actName = (() => { try { const f = ctx?.message?.getFlag?.("twod12", "action"); return fromUuidSync(f?.actorUuid)?.items?.get?.(f?.itemId)?.name ?? ""; } catch (e) { return ""; } })();
      const nm = actName || cfg.source || "";
      const pats = new Set(data.ht ?? []);
      flags.twod12.zone = {
        name: nm || `${areaName(shape, n)}`,
        adHoc: true,
        cells: placed.cells.map(key),
        originUuid: origin?.actor?.uuid ?? "",
        originDisposition: Number(origin?.document?.disposition ?? 1),
        cause: zcause,
        inside: [{ row: "hazardousTerrain", affects: "everyone", alsoOrigin: true, patterns: ["entering", "turn", "movement"].filter(k => pats.has(k)), damage: htDamageOf(cfg.htDamage), note: data.httext ?? "", ...(cfg.htSave ? { appearHandled: true } : {}) }]
      };
    }
    // v0.0.604 (Burning Ground's Special): a Zone whose Ends say "a recast ends the earlier one": the origin's earlier Zone of the same name goes
    // v0.0.613 (Burning Ground's 2 and 3 AP Versions place two different Zones): the earlier one is the same placing Action's (its srcName), else the same Zone's
    if (zone?.ends?.originPlacesAgain && origin?.actor?.uuid) { try { const nowSrc = flags.twod12.zone?.srcName ?? ""; const old = (canvas?.scene?.regions ?? []).filter(r => { const z = r.getFlag?.("twod12", "zone"); return z?.originUuid === origin.actor.uuid && (nowSrc && z?.srcName ? z.srcName === nowSrc : z?.name === zone.name); }); if (ctx?.outcome) ctx.outcome.earlier = old.map(r => r.toObject?.()).filter(Boolean);   // v0.1.43: a disrupted casting gives it back (areafx.mjs putZonesBack)
      if (old.length) await canvas.scene.deleteEmbeddedDocuments("Region", old.map(r => r.id)); } catch (e) { console.warn("twod12 | the earlier Zone", e); } }
    // The area starts when it is placed (reactions included); see registerEffectHooks for the countdown.
    if (timed) Object.assign(flags.twod12, {
      duration: { type: data.expire === "eot" ? "eot" : "rounds", rounds: data.rounds, expire: data.expire === "eot" ? "eot" : "" },
      remaining: data.rounds, originCombatantId: comb?.id ?? "", anchorCombatantId: (game.combat?.started && cur?.id) || comb?.id || "",
      originSlot: game.combat?.started ? slotOf(comb) : null, anchorSlot: game.combat?.started ? slotOf(cur ?? comb) : null,   // v0.1.21: the slot is its place (places.mjs); none before the first round, when the places aren't set
      appliedRound: game.combat?.round ?? null, appliedTurn: turnAt(game.combat) ?? null, appliedTime: Number(game.time?.worldTime) || 0   // v0.1.5: its rounds outside an encounter
    });
    const difficulties = Object.fromEntries(data.dtypes.map(a => [a, 2]));
    const ownerUser = origin ? game.users?.find?.(u => !u.isGM && origin.testUserPermission?.(u, "OWNER")) : null;
    const rawColor = (ownerUser ?? game.user)?.color;
    const userColor = String(rawColor?.css ?? rawColor ?? "").trim() || "#4b86b4";
    const htName = flags.twod12.zone?.adHoc ? flags.twod12.zone.name : "";
    const base = {
      name: zone ? `${zone.name}${timed && data.rounds ? ` (${data.rounds} round${data.rounds === 1 ? "" : "s"})` : ""}` : hazard && htName ? `${htName} [HT: ${patternText(data.ht)}]` : `${hazard ? "[HT] " : ""}${difficult ? "Difficult " : ""}${areaName(shape, n)}`,
      color: zone?.outlineColor || zone?.fillColor || userColor,
      visibility: zone?.drawn === false ? (CONST.REGION_VISIBILITY?.LAYER ?? 0) : (CONST.REGION_VISIBILITY?.ALWAYS ?? 2), flags
    };
    const core = { type: "modifyMovementCost", name: "Difficult Terrain", system: { difficulties } };
    const custom = { type: "difficultTerrain", name: "Difficult Terrain", system: { difficulties, targets: data.dfor, originDisposition: od } };
    const behaviorSets = !difficult ? [[]] : data.dfor === "all" ? [[core]] : [[custom], [core]];
    const tryCreate = async shapes => {
      let last;
      for (const [k, behaviors] of behaviorSets.entries()) {
        try {
          const [r] = await canvas.scene.createEmbeddedDocuments("Region", [{ ...base, shapes, behaviors }], { twod12Area: true });
          if (k > 0) ui.notifications.warn("The Allies/Enemies filter is not available: the terrain is difficult for everyone.");
          return r;
        } catch (e) { last = e; console.warn("twod12 | region creation failed", e); }
      }
      throw last;
    };
    try {
      // The area is made of grid squares, as the rules say (areas are drawn on the grid as squares): the cells that were placed.
      const made = await tryCreate(shapesForCells(placed.cells, cTL, size()));   // v0.0.178: one outline (a polygon), not a rectangle per row
      if (ctx?.outcome) ctx.outcome.region = made;
    } catch (e) { console.warn("twod12 | could not create the region", e); ui.notifications.warn("Could not keep the area on the map (permissions?)."); }
  }
  // v0.0.284 (Lucas: "it's sending 'targeting x, y, z' as plain text"): no chat line any more (the Action's card lists its targets); only what the map can't show is a notification
  if (noLoE.length) ui.notifications.info(`${areaName(shape, n)}: no Line of Effect to ${noLoE.join(", ")}.`);
  if (placed.cut) ui.notifications.info(`${areaName(shape, n)}: the Line is stopped by a wall (${placed.cells.length} square${placed.cells.length === 1 ? "" : "s"}).`);
}

/**
 * v0.0.415 (pack CL): the options of an area placed by hand, in the pick window (was a DialogV2 form): who it affects, kept on the map (rounds, when it
 * expires), Difficult Terrain (for whom, which movements) and Hazardous Terrain (its patterns and what it does). Resolves the data, or null.
 */
async function areaOptions({ shape, n, center, cfg, targetsDef, htDef, htText }) {
  const yn = v => (v ? "yes" : "no"), YN = [["yes", "Yes"], ["no", "No"]], WHO = [["all", "All"], ["allies", "Allies"], ["enemies", "Enemies"]];
  const st = { targets: targetsDef, self: yn(cfg.self), keep: yn((cfg.places ?? cfg.keep) || cfg.rounds || cfg.expire === "eot" || cfg.difficult?.length), expire: cfg.expire === "eot" ? "eot" : "rounds",
    difficult: yn(cfg.difficult?.length), dfor: ["all", "allies", "enemies"].includes(cfg.dfor) ? cfg.dfor : "all", dtypes: new Set(cfg.difficult?.length ? cfg.difficult : ["walk"]), ht: new Set(htDef), rounds: Number(cfg.rounds) || 0, httext: htText };
  const row = (key, label, opts, cur) => ({ key, label, opts: opts.map(([k, l]) => ({ k, l, on: cur instanceof Set ? cur.has(k) : cur === k })) });
  const { pickWith } = await import("./pickwindow.mjs"), { esc } = await import("./util.mjs");
  return pickWith({
    title: areaName(shape, n),
    model: () => ({ name: areaName(shape, n), icon: "fa-draw-polygon",
      sections: [
        { title: "Who it affects", rows: [row("targets", "Targets", WHO, st.targets), ...(center ? [row("self", `Affect ${center.name}`, YN, st.self)] : [])] },
        { title: "On the map", rows: [row("keep", "Keep the area", YN, st.keep), row("expire", "Expires", [["rounds", "After the rounds"], ["eot", "End of the origin's turn"]], st.expire)],
          html: `<div class="cw-attr pw-field"><span>Rounds (0 = until removed)</span><input type="number" min="0" data-field="rounds" value="${esc(st.rounds)}"></div>` },
        { title: "Difficult Terrain", rows: [row("difficult", "Difficult", YN, st.difficult), row("dfor", "For", WHO, st.dfor), row("dtypes", "Movement", Object.entries(MOVES), st.dtypes)] },
        { title: "Hazardous Terrain", rows: [row("ht", "When", Object.entries(HT_PATTERNS), st.ht)],
          html: `<div class="cw-attr pw-field"><span>It does</span><input type="text" data-field="httext" value="${esc(st.httext)}" placeholder="@Save[instinct|t1:1d8 Fi|t2:1d4 Fi|t3:0] or a note"></div>` }
      ], message: "", confirm: "Place" }),
    pick: (r, k) => { if (st[r] instanceof Set) { if (st[r].has(k)) st[r].delete(k); else st[r].add(k); } else st[r] = k; },
    input: (k, v) => { st[k] = v; },
    result: () => ({ targets: st.targets, self: st.self === "yes", keep: st.keep === "yes", rounds: Math.max(0, parseInt(st.rounds) || 0), expire: st.expire === "eot" ? "eot" : "",
      difficult: st.difficult === "yes", dfor: st.dfor, dtypes: [...st.dtypes], ht: [...st.ht], httext: String(st.httext ?? "") })
  });
}
