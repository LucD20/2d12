// Forced Movement's geometry, in squares (pure: no Foundry document is read or written). Split out of move.mjs in v0.0.818 (the movement
// reorganization, step 2; foundry/move-audit.md); move.mjs exports every name here again, so its importers and the tests read them as before.
// A "shift" is where the moved creature's top-left square ends, counted from where it stands: { di, dj } (rows, columns).
//   - Pushed: awayDirs, pushShifts (every square it can end on, each step farther from the origin, inside the cone)
//   - Pulled: pullShifts, pullIntoOrigin; Reposition: repositionShifts
//   - the origin's square a movement is measured from: nearestOriginCell, nearestMovedCells
//   - straight paths and their tie side: sideShifts, lineShifts, pathLines, pathTo, pathChoice, onLineToward
//   - what a path meets: analyzePath (walls, creatures, corners, Line of Effect), pathStepProblem (the path tool of Slid and Reposition)
import { TWOD12 } from "./config.mjs";
import { lineSteps } from "./linearea.mjs";

/** The eight steps from a square, as [rows, columns] (the order the searches try them in). */
export const DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];

export const shiftKey = s => `${s.di},${s.dj}`;

const centerOfCells = cells => ({ y: cells.reduce((a, c) => a + c.i + 0.5, 0) / cells.length, x: cells.reduce((a, c) => a + c.j + 0.5, 0) / cells.length });

/** Steps (di, dj) that lead away from the origin: within coneDeg of the bearing origin -> target (at least the closest one). */
export function awayDirs(cells, originCells, coneDeg) {
  const o = centerOfCells(originCells), t = centerOfCells(cells);
  const vx = t.x - o.x, vy = t.y - o.y;
  if (Math.hypot(vx, vy) < 1e-6) return DIRS;
  const bearing = Math.atan2(vy, vx);
  const diff = ([a, b]) => { let d = Math.atan2(a, b) - bearing; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return Math.abs(d); };
  const lim = (coneDeg * Math.PI) / 180 + 1e-6;
  const ok = DIRS.filter(d => diff(d) <= lim);
  return ok.length ? ok : [DIRS.reduce((a, b) => (diff(b) < diff(a) ? b : a))];
}

/**
 * Pure (v0.0.470, Lucas, 2026-11-20; book, Chapter 3, Forced Movement: "A creature as the origin is measured from its square nearest the creature it
 * moves"): the origin's square a push or a pull is measured from: the nearest to the moved creature's squares; a tie, the one whose center is
 * nearest the creature's center. A one-square origin is itself.
 */
export function nearestOriginCell(originCells, cells) {
  if ((originCells ?? []).length <= 1) return originCells ?? [];
  const t = centerOfCells(cells), cheb = q => Math.min(...cells.map(c => Math.max(Math.abs(c.i - q.i), Math.abs(c.j - q.j))));
  const best = [...originCells].sort((a, b) => cheb(a) - cheb(b) || Math.hypot(a.j + 0.5 - t.x, a.i + 0.5 - t.y) - Math.hypot(b.j + 0.5 - t.x, b.i + 0.5 - t.y))[0];
  return [best];
}

/**
 * Pure (v0.0.501, Lucas, 2026-11-25: "Pushing a large creature I think should allow to push to the sides of the cone"; book, Chapter 3, Forced
 * Movement: "A larger creature being moved is measured from its squares nearest the origin"): the moved creature's squares nearest the origin
 * (center to center); a one-square creature is itself. Each gives its own straight line and cone; "farther" and "closer" are the distance of
 * the creature's nearest square (movedDist).
 */
export function nearestMovedCells(cells, originCells) {
  if ((cells ?? []).length <= 1) return cells ?? [];
  const o = centerOfCells(originCells), d = c => Math.hypot(c.j + 0.5 - o.x, c.i + 0.5 - o.y), m = Math.min(...cells.map(d));
  return cells.filter(c => d(c) <= m + 1e-9);
}

/** Pure (v0.0.501): the distance from the origin's square to the moved creature's nearest square, after a shift s. */
const movedDist = (cells, o) => s => Math.min(...cells.map(c => Math.hypot(c.j + 0.5 + s.dj - o.x, c.i + 0.5 + s.di - o.y)));

/**
 * Every shift (in squares) the pushed creature can end on: at most N steps (diagonals count 1), every step leading
 * away from the origin (inside the cone) and ending farther from it than the one before.
 * Returns Map key -> { di, dj, steps, parent }.
 */
export function pushShifts(cells, originCells, N, coneDeg = TWOD12.pushCone) {
  originCells = nearestOriginCell(originCells, cells);   // v0.0.470: measured from the origin's nearest square
  const o = centerOfCells(originCells);
  const dist = movedDist(cells, o);   // v0.0.501: from the creature's nearest square (a one-square creature: as before)
  const seen = new Set(), dirs = [];   // v0.0.501: every cone through the creature's nearest squares
  for (const n of nearestMovedCells(cells, originCells)) for (const d of awayDirs([n], originCells, coneDeg)) { const k = d.join(","); if (!seen.has(k)) { seen.add(k); dirs.push(d); } }
  const out = new Map([["0,0", { di: 0, dj: 0, steps: 0, parent: null }]]);
  let layer = [out.get("0,0")];
  for (let step = 1; step <= N; step++) {
    const next = [];
    for (const cur of layer) {
      for (const [a, b] of dirs) {
        const s = { di: cur.di + a, dj: cur.dj + b }, k = shiftKey(s);
        if (out.has(k) || dist(s) <= dist(cur) + 1e-9) continue;
        const node = { ...s, steps: step, parent: shiftKey(cur) };
        out.set(k, node); next.push(node);
      }
    }
    layer = next;
  }
  out.dist = dist;
  return out;
}

/**
 * Pulled (v0.0.170, the book's figures): every shift the pulled creature can end on. The cone has its apex on the creature and points at the origin:
 * a square is inside it when the direction from the creature's starting square to it is LESS than 45 degrees from the line to the origin (the edge is out).
 * Each step (diagonals count 1) ends closer to the origin than the one before, never in the origin's space, and a creature next to the origin
 * stops there (it is not pulled any closer). Returns Map key -> { di, dj, steps, parent }, like pushShifts.
 */
export function pullShifts(cells, originCells, N) {
  const oc = nearestOriginCell(originCells, cells), o = centerOfCells(oc);   // v0.0.470: measured from the origin's nearest square
  const dist = movedDist(cells, o);   // v0.0.501: from the creature's nearest square (a one-square creature: as before)
  // v0.0.501: a cone through each of the creature's nearest squares (book, Chapter 3); a square is in when it is inside one of them
  const bearings = nearestMovedCells(cells, oc).map(n => Math.atan2(o.y - (n.i + 0.5), o.x - (n.j + 0.5))), lim = Math.PI / 4 - 1e-9;
  const inCone = s => bearings.some(bearing => { let d = Math.atan2(s.di, s.dj) - bearing; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return Math.abs(d) < lim; });
  const oset = new Set(originCells.map(c => `${c.i},${c.j}`));
  const intoOrigin = s => cells.some(c => oset.has(`${c.i + s.di},${c.j + s.dj}`));
  const nextTo = s => cells.some(c => originCells.some(q => Math.max(Math.abs(c.i + s.di - q.i), Math.abs(c.j + s.dj - q.j)) <= 1));
  const out = new Map([["0,0", { di: 0, dj: 0, steps: 0, parent: null }]]);
  let layer = [out.get("0,0")];
  for (let step = 1; step <= N; step++) {
    const next = [];
    for (const cur of layer) {
      if (nextTo(cur)) continue;   // next to the origin: it can't be pulled any closer
      for (const [a, b] of DIRS) {
        const s = { di: cur.di + a, dj: cur.dj + b }, k = shiftKey(s);
        if (out.has(k) || intoOrigin(s) || !inCone(s) || dist(s) >= dist(cur) - 1e-9) continue;
        const node = { ...s, steps: step, parent: shiftKey(cur) };
        out.set(k, node); next.push(node);
      }
    }
    layer = next;
  }
  out.dist = s => -dist(s);   // pathTo checks that every step "goes on": for a pull, closer
  return out;
}

/** Pulled aimed at the origin's own space (the book allows it: Collision with the origin). The shift that puts the creature's space on the hovered square of the origin, when it is within N steps. */
export function pullIntoOrigin(cells, originCells, hovered, N) {
  if (!originCells.some(c => c.i === hovered.i && c.j === hovered.j)) return null;
  const tl = { i: Math.min(...cells.map(c => c.i)), j: Math.min(...cells.map(c => c.j)) };
  const di = hovered.i - tl.i, dj = hovered.j - tl.j, steps = Math.max(Math.abs(di), Math.abs(dj));
  return steps && steps <= N ? { di, dj, steps, parent: null, intoOrigin: true } : null;
}

/** Every shift a Reposition N can use: any square inside an N Emanation of the creature that is also within the origin's Reach (and not the origin's own square). */
export function repositionShifts(cells, originCells, N, reach = 1) {
  const out = new Map([["0,0", { di: 0, dj: 0, steps: 0, parent: null }]]);
  for (let di = -N; di <= N; di++) for (let dj = -N; dj <= N; dj++) {
    if (!di && !dj) continue;
    if (cells.some(c => originCells.some(o => o.i === c.i + di && o.j === c.j + dj))) continue;
    const near = originCells.some(o => cells.some(c => Math.max(Math.abs(c.i + di - o.i), Math.abs(c.j + dj - o.j)) <= reach));
    if (near) out.set(`${di},${dj}`, { di, dj, steps: Math.max(Math.abs(di), Math.abs(dj)), parent: null });
  }
  return out;
}

/**
 * v0.0.588 (Lay On Hands). Pure: is the square at `to` (top-left pixels) on the straight line from `from` toward `target` (either tie side), or
 * `from` itself? Grid squares from the scene's grid size.
 */
export function onLineToward(from, target, to, size = canvas?.grid?.size ?? 100) {
  const cell = p => ({ x: Math.round(p.x / size), y: Math.round(p.y / size) });
  const a = cell(from), t = cell(target), d = cell(to);
  if (d.x === a.x && d.y === a.y) return true;
  return ["left", "right"].some(side => lineSteps(a, t, side).some(c => c.x === d.x && c.y === d.y));
}

/** v0.0.214 (book: Straight Line): the squares of a straight line from the creature's square to the shift, one tie side for the whole line. */
export const sideShifts = (di, dj, side = "left") => [{ di: 0, dj: 0 }, ...lineSteps({ x: 0, y: 0 }, { x: dj, y: di }, side).map(c => ({ di: c.y, dj: c.x }))];

/** The straight line (one square per step) from the creature's square to the shift. Reposition moves along this line. */
export function lineShifts(node) {
  const n = node.steps || 1, line = sideShifts(node.di, node.dj);
  if (line.length === n + 1) return line;
  return Array.from({ length: n + 1 }, (_, k) => ({ di: Math.round((node.di * k) / n) || 0, dj: Math.round((node.dj * k) / n) || 0 }));   // a node whose steps are not its straight length
}

/**
 * v0.0.593 (the Situational tab, G3 / L3 B; PLAYTEST 12, "Push: Tab to change the path"). Pure: the two straight lines to a shift (its two tie
 * sides), the one the origin prefers first: "straight" (the first step straight, then the diagonal: "straight back, then diagonally") or
 * "diagonal" (the first step diagonal). tie: the two lines differ (else one line, nothing to flip).
 */
export function pathLines(di, dj, pref = "straight") {
  const a = sideShifts(di, dj, "left"), b = sideShifts(di, dj, "right");
  const same = a.length === b.length && a.every((s, k) => s.di === b[k].di && s.dj === b[k].dj);
  if (same) return { tie: false, lines: [a] };
  const firstStraight = l => { const s = l[1]; return !s || s.di === 0 || s.dj === 0; };
  const straight = firstStraight(a) ? a : b, diagonal = straight === a ? b : a;
  return { tie: true, lines: pref === "diagonal" ? [diagonal, straight] : [straight, diagonal] };
}

/** The straight line to the square when it is a valid push path, otherwise the first shortest path found. pref (v0.0.593): the tie side the origin
 *  chose (pathLines: "straight" or "diagonal"). */
export function pathTo(map, key, pref = "straight") { return pathChoice(map, key, pref).path; }

/** v0.0.593: pathTo's path and whether the origin has a choice there (tie: both straight lines are valid push paths: the Path button is on). */
export function pathChoice(map, key, pref = "straight") {
  const node = map.get(key);
  if (!node) return { path: [], tie: false };
  const n = node.steps;
  // v0.0.214 (book: Straight Line): the straight line's squares, one tie side for the whole movement (the origin chooses; v0.0.593: the Path button)
  const okLine = line => line.length === n + 1 && line.every((s, k) => map.has(shiftKey(s)) && (k === 0 || (map.dist ? map.dist(s) > map.dist(line[k - 1]) : true)));
  const pl = pathLines(node.di, node.dj, pref), ok = pl.lines.filter(okLine);
  if (ok.length) return { path: ok[0].map(s => map.get(shiftKey(s))), tie: pl.tie && ok.length === 2 };
  const path = [];
  for (let k = key; k; k = map.get(k)?.parent) path.unshift(map.get(k));
  return { path, tie: false };
}

/**
 * Walk the path: stops before the first wall, solid corner or creature. Returns { done, block, final, unused }.
 * cornerAt(a, b) (optional): { kind: "" | "solid" | "creatures", creatures } for a diagonal step; a solid corner is an object (a wall),
 * a diagonal between two creatures is a Collision with a creature (unless throughCreatures: kept for abilities that let a movement pass creatures;
 * since v0.0.173 Reposition doesn't, it stops there without damage).
 * loeAt(shift) (optional, Slid and Reposition, v0.0.174): false when the origin would lose Line of Effect to the creature there: the movement ends
 * before that square, and that is not a Collision (no damage). damageless: a Reposition never deals Collision damage.
 */
export function analyzePath(path, N, { wallBetween, creatureAt, cornerAt = null, throughCreatures = false, loeAt = null, damageless = false, passAt = null }) {
  // v0.0.532 (Lucas, playtest 11: "Prone, unconscious and dead should not cause collision"; book, Chapter 3, Collision): passAt(shift) is true where a
  // Prone or Unconscious creature lies (creatureAt leaves them and the dead out): the movement passes through, but never ends there; it stops in the
  // last square free of them (lastFree), and aimed into one, with no damage (passEnd)
  let done = 0, block = null, lastFree = 0;
  for (let n = 1; n < path.length; n++) {
    const a = path[n - 1], b = path[n];
    if (wallBetween(a, b)) { block = { type: "wall" }; break; }
    const corner = cornerAt ? cornerAt(a, b) : null;
    if (corner?.kind === "solid") { block = { type: "wall", corner: true }; break; }
    if (corner?.kind === "creatures" && !throughCreatures) { block = { type: "creature", token: corner.creatures[0], corner: true }; break; }
    const t = creatureAt(b);
    if (t) { block = { type: "creature", token: t }; break; }
    if (loeAt && !loeAt(b)) { block = { type: "loe" }; break; }
    done = n;
    if (!passAt || !passAt(b)) lastFree = n;
  }
  const passEnd = !block && done !== lastFree;
  done = lastFree;
  const unused = block ? N - done : 0;
  const k = TWOD12.collision;
  const damage = !block || damageless || block.type === "loe" ? { self: 0, other: 0 } : (block.type === "wall" ? { self: unused * k.wall, other: 0 } : { self: unused * k.creature, other: unused * k.creature });
  return { done, block, final: path[done], unused, damage, passEnd };
}

/**
 * The path tool (Slid and Reposition, v0.0.174): can the next square (a shift) be added to the path? It must be next to the last square
 * (diagonals count 1), not a square the path already has, and within the value. Returns "" or why not.
 */
export function pathStepProblem(path, next, N) {
  const last = path[path.length - 1];
  if (Math.max(Math.abs(next.di - last.di), Math.abs(next.dj - last.dj)) !== 1) return "each square must be next to the previous one";
  if (path.some(s => s.di === next.di && s.dj === next.dj)) return "the path already passes there";
  if (path.length - 1 >= N) return `the value is ${N}: the path is full`;
  return "";
}
