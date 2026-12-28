// v0.0.835 (the movement reorganization, step 10; foundry/move-audit.md): the squares a movement can reach, as pure searches.
// Everything here takes its rules as functions (blocked(a, b): the step can't be made; enterCost(cell, from): the squares more it costs, or
// Infinity) and knows nothing of Foundry: move.mjs gives the rules (moveRulesFor) and draws the result (showRange); pathfind.mjs searches a
// route by the same rules.
//   - a creature's reach: reachableCells (one square), reachableSpace (a space of several squares), oneStepSpaces (the whole-Advance square)
//   - spaceSplit (a large space can't straddle a wall), rangeStops (the squares of the area it can't end in)
//   - a straight line: chargeAims (the squares a Charge can aim at), straightLineCosts (its running cost, the turn's diagonals carried)
import { DIRS } from "./forcedgeo.mjs";

/** v0.0.692: a space of several squares can't straddle a wall: true if a step between two of its own side-by-side squares is blocked. */
export function spaceSplit(foot, blocked, goal) {
  const at = new Set(foot.map(c => `${c.i},${c.j}`));
  return foot.some(c => (at.has(`${c.i},${c.j + 1}`) && blocked(c, { i: c.i, j: c.j + 1 }, goal)) || (at.has(`${c.i + 1},${c.j}`) && blocked(c, { i: c.i + 1, j: c.j }, goal)));
}

/**
 * v0.0.692 (Lucas, the Ogre Chieftain's fight: "only one square was difficult terrain but there was another on the side there wasnt, but since the
 * token was large, it said it could go all the way down [...] even though it couldnt since its large"): a creature bigger than one square moves as
 * its whole space. cells: its space (h rows x w columns). Each step of the space is blocked if any of its squares' steps is, and costs once the
 * most any square it enters costs (Difficult Terrain under any part of it), as the route a drag takes (pathfind.mjs). Returns the squares of every
 * space it can reach; one square: reachableCells as before.
 */
export function reachableSpace(cells, n, blocked = () => false, par0 = 0, enterCost = () => 0, freeOnce = null) {
  const is = cells.map(c => c.i), js = cells.map(c => c.j);
  const i0 = Math.min(...is), j0 = Math.min(...js), h = Math.max(...is) - i0 + 1, w = Math.max(...js) - j0 + 1;
  if (w * h <= 1 || cells.length !== w * h) return reachableCells(cells, n, blocked, par0, enterCost, freeOnce);
  const foot = (i, j) => { const o = []; for (let a = 0; a < h; a++) for (let b = 0; b < w; b++) o.push({ i: i + a, j: j + b }); return o; };
  const seen = new Map(), queue = [{ i: i0, j: j0, cost: 0, par: par0 ? 1 : 0, used: 0 }];
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift(), k = `${cur.i},${cur.j}|${cur.par}${cur.used}`;
    if (seen.has(k) && seen.get(k) <= cur.cost) continue;
    seen.set(k, cur.cost);
    const mine = new Set(foot(cur.i, cur.j).map(c => `${c.i},${c.j}`));
    for (const [a, b] of DIRS) {
      const diag = a !== 0 && b !== 0, nc = cur.cost + (diag ? (cur.par === 0 ? 1 : 2) : 1);
      if (nc > n) continue;
      const ni = cur.i + a, nj = cur.j + b, next = foot(ni, nj);
      if (next.some(c => blocked({ i: c.i - a, j: c.j - b }, c)) || spaceSplit(next, blocked)) continue;
      let more = 0, used = cur.used; for (const c of next) if (!mine.has(`${c.i},${c.j}`)) { const p = { i: c.i - a, j: c.j - b }, free = !!freeOnce?.(c, p); if (free) used = 1; more = Math.max(more, enterCost(c, p) + (free ? cur.used : 0)); }
      const tc = nc + (Number.isFinite(more) ? more : Infinity);
      if (tc > n) continue;
      const par = diag ? 1 - cur.par : cur.par, nk = `${ni},${nj}|${par}${used}`;
      if (seen.has(nk) && seen.get(nk) <= tc) continue;
      queue.push({ i: ni, j: nj, cost: tc, par, used });
    }
  }
  const out = new Map();
  for (const k of seen.keys()) { const [i, j] = k.split("|")[0].split(",").map(Number); for (const c of foot(i, j)) out.set(`${c.i},${c.j}`, c); }
  return [...out.values()];
}

/** Squares within N of the token (every second diagonal costs 2), not through walls. freeOnce(cell, from) (v0.1.24, Cuir Bouilli's Evade): a square whose
 *  1 more is forgiven by enterCost, and only the first of them on a way: every later one costs it. */
export function reachableCells(cells, n, blocked = () => false, par0 = 0, enterCost = () => 0, freeOnce = null) {
  const best = new Map(), key = (i, j) => `${i},${j}`;
  const queue = [];
  for (const c of cells) { best.set(`${key(c.i, c.j)}|${par0}`, 0); queue.push({ i: c.i, j: c.j, cost: 0, par: par0 ? 1 : 0, used: 0 }); }   // par0 1: the next diagonal costs 2 (v0.0.183)
  const seen = new Map();
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    const k = `${key(cur.i, cur.j)}|${cur.par}${cur.used}`;
    if (seen.has(k) && seen.get(k) <= cur.cost) continue;
    seen.set(k, cur.cost);
    for (const [a, b] of DIRS) {
      const diag = a !== 0 && b !== 0, step = diag ? (cur.par === 0 ? 1 : 2) : 1;
      const nc = cur.cost + step;
      if (nc > n) continue;
      const ni = cur.i + a, nj = cur.j + b;
      if (blocked({ i: cur.i, j: cur.j }, { i: ni, j: nj })) continue;
      // v0.0.224 (Lucas: the area ignored Darkness): entering a square can cost more (Difficult Terrain: +1) or be impossible (Infinity: an Evade).
      const free = !!freeOnce?.({ i: ni, j: nj }, { i: cur.i, j: cur.j }), used = free ? 1 : cur.used, more = enterCost({ i: ni, j: nj }, { i: cur.i, j: cur.j }) + (free ? cur.used : 0), tc = nc + (Number.isFinite(more) ? more : Infinity);
      if (tc > n) continue;
      const nk = `${key(ni, nj)}|${diag ? 1 - cur.par : cur.par}${used}`;
      if (seen.has(nk) && seen.get(nk) <= tc) continue;
      queue.push({ i: ni, j: nj, cost: tc, par: diag ? 1 - cur.par : cur.par, used });
    }
  }
  const out = new Map();
  for (const k of seen.keys()) { const [ij] = k.split("|"); const [i, j] = ij.split(",").map(Number); out.set(ij, { i, j }); }
  return [...out.values()];
}

/**
 * v0.0.532 (pure; book, Chapter 3, Creatures in your way: an ally's or an Unconscious creature's space is Difficult Terrain you can pass through,
 * never end in): the squares of a movement area split into where the creature can stop (stops) and the creatures' spaces it only crosses
 * (through). kindAt(cell): wayKind of the creature there ("dt", "block", "none") or ""; own: the mover's own squares ("i,j").
 */
export function rangeStops(area, kindAt, own = new Set()) {
  const stops = [], through = [];
  for (const x of area ?? []) (!own.has(`${x.i},${x.j}`) && kindAt(x) === "dt" ? through : stops).push(x);
  return { stops, through };
}

/**
 * v0.0.792 (pure; book, Chapter 3: a whole Advance always moves 1 square): the spaces one step from the creature's that the movement area adds for an
 * untouched Advance: not blocked, not split by a wall, and enterable at all (an Evade's Infinity stays out). cells: its space now.
 */
export function oneStepSpaces(cells, blocked = () => false, enterCost = () => 0) {
  const own = new Set(cells.map(c => `${c.i},${c.j}`)), out = [];
  for (const [a, b] of DIRS) {
    const next = cells.map(c => ({ i: c.i + a, j: c.j + b }));
    if (next.some(c => blocked({ i: c.i - a, j: c.j - b }, c)) || spaceSplit(next, blocked)) continue;
    if (next.some(c => !own.has(`${c.i},${c.j}`) && !Number.isFinite(enterCost(c)))) continue;
    out.push(...next);
  }
  return out;
}

/**
 * v0.0.693 (Lucas on the Ogre Chieftain's Charge at Kaela: "It should simply be a straight right to left right? It is stopping at Tobin"): where a
 * Charge's line may aim the top-left square of a w x h creature at a. The line starts at a square of its space and goes to a square of the
 * target's space, so the top-left aims at that square less the same offset. v0.0.694 (Lucas: "not necessarily nearest, but the nearest legal
 * square"): every pair, nearest first (between pairs equally near, the straightest line, the least sideways); the Charge takes the first whose
 * line reaches the target (openChargePicker). One square at one square: one aim, as before.
 */
export function chargeAims(a, w, h, targetCells) {
  const all = [], seen = new Set();
  for (let di = 0; di < h; di++) for (let dj = 0; dj < w; dj++) for (const t of targetCells) {
    const ri = t.i - (a.i + di), rj = t.j - (a.j + dj);
    all.push({ d: Math.max(Math.abs(ri), Math.abs(rj)), side: Math.min(Math.abs(ri), Math.abs(rj)), i: t.i - di, j: t.j - dj });
  }
  all.sort((x, y) => x.d - y.d || x.side - y.side);
  return all.filter(x => { const k = `${x.i},${x.j}`; if (seen.has(k)) return false; seen.add(k); return true; }).map(x => ({ i: x.i, j: x.j }));
}

/** Pure (v0.0.714, A2): cumulative movement cost along a straight line of cells (1-2-1 diagonals from par0, +1 for Difficult Terrain). */
export function straightLineCosts(cells, { par0 = 0, dtAt = () => false } = {}) {
  const sqs = [0];
  let par = par0 ? 1 : 0;
  for (let n = 1; n < (cells?.length ?? 0); n++) {
    const prev = cells[n - 1], cur = cells[n];
    const diag = cur.i !== prev.i && cur.j !== prev.j;
    const base = diag ? (par ? 2 : 1) : 1;
    if (diag) par = 1 - par;
    sqs.push(sqs[n - 1] + base + (dtAt(cur, prev) ? 1 : 0));
  }
  return sqs;
}
