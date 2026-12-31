// v0.0.689 (Lucas, playtest 26: "It shows as 11 squares, but [...] it can be 7 squares if you go straight left then diagonal then down"; then "It
// just shows the best direction the token can take to where you are about to drop it. In Lucd20-automations, there is already a pathfinding feature,
// like the Wayfinder module"): while a token is dragged, Foundry's ruler shows the cheapest route to the square instead of the straight line. A port
// of lucd20-automations' Pathfinding (scripts/features/pathfinding.js): one wrap of V14's Token#findMovementPath (its { result, promise, cancel }
// contract), an A* on a square grid; your own waypoints are kept and each leg is routed. Priced by this system's own rules, the ones the movement
// area draws (move.mjs moveRulesFor): Chapter 3's every second diagonal 2 (the count carried through the turn, diagPar), Difficult Terrain 1 more
// (Darkness, a region, a Zone, an ally's space), walls and closed doors, an unwilling creature's space and two enemies corner to corner closed, a
// "can't" Movement limit. The move strip, the Encounter Log and the AP measure the path the token takes, so they follow the route by themselves.
// Off: the client setting "Pathfinding", a gridless or hex scene, Foundry asking to ignore walls, the Alt drag (Forced Movement), and while the
// lucd20-automations module's own Pathfinding is on (it routes instead).

import { moveRulesFor } from "./move.mjs";
import { spaceSplit } from "./movearea.mjs";
import { combatantOf } from "./combat.mjs";
import { moveAuto } from "./autolevel.mjs";   // v0.1.50: movement kept by hand: Foundry's own route

const F = "twod12";
const MAX_NODES = 200000;
const AVOID_DT = 0.01;   // of two routes of the same cost, the one with fewer Difficult Terrain squares (lucd20-automations: 0.25 on its multipliers)

/* ------------------------------------------------------------------ the search (pure) */

class Heap {
  constructor() { this.a = []; }
  get size() { return this.a.length; }
  push(x) { const a = this.a; a.push(x); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (a[p].f <= a[i].f) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last; let i = 0;
      for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < a.length && a[l].f < a[m].f) m = l; if (r < a.length && a[r].f < a[m].f) m = r; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; }
    }
    return top;
  }
}

/**
 * Pure: the cheapest route of a w x h creature from square `from` to square `to` (top-left squares, Foundry's offsets: i the row, j the column),
 * or null. bounds { minI, minJ, maxI, maxJ } (top-left squares allowed); par0 1: the next diagonal is a second one (it costs 2).
 * blocked(a, b): a one-square step from a to b can't be made (checked for every square of the creature's space); enterCost(cell): what entering a
 * square costs more (1 for Difficult Terrain, Infinity: can't), counted once a step (the highest of the squares the space enters).
 * The last square is never refused for a creature in it (the move itself says why it can't end there). Returns [{ i, j }] including both ends.
 */
export function findRoute({ from, to, w = 1, h = 1, bounds, par0 = 0, blocked = () => false, enterCost = () => 0, maxNodes = MAX_NODES }) {
  const { minI, minJ, maxI, maxJ } = bounds;
  const inside = (i, j) => i >= minI && j >= minJ && i <= maxI && j <= maxJ;
  if (!inside(from.i, from.j) || !inside(to.i, to.j)) return null;
  if (from.i === to.i && from.j === to.j) return [{ ...from }];
  const cols = maxJ - minJ + 1, rows = maxI - minI + 1, n = cols * rows;
  const idx = (i, j) => (i - minI) * cols + (j - minJ);
  const foot = (i, j) => { const out = []; for (let a = 0; a < h; a++) for (let b = 0; b < w; b++) out.push({ i: i + a, j: j + b }); return out; };
  const g = new Float64Array(n * 2).fill(Infinity), parent = new Int32Array(n * 2).fill(-1);
  const H = (i, j) => Math.max(Math.abs(i - to.i), Math.abs(j - to.j));
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const start = idx(from.i, from.j) * 2 + (par0 ? 1 : 0);
  g[start] = 0;
  const open = new Heap();
  open.push({ s: start, f: H(from.i, from.j) });
  let expanded = 0;
  while (open.size) {
    const { s, f } = open.pop();
    const cell = s >> 1, par = s & 1, ci = Math.floor(cell / cols) + minI, cj = (cell % cols) + minJ;
    if (f - H(ci, cj) > g[s] + 1e-9) continue;   // stale
    if (ci === to.i && cj === to.j) {
      const out = [];
      for (let k = s; k !== -1; k = parent[k]) { const c = k >> 1; out.push({ i: Math.floor(c / cols) + minI, j: (c % cols) + minJ }); }
      return out.reverse();
    }
    if (++expanded > maxNodes) return null;
    const mine = new Set(foot(ci, cj).map(c => `${c.i},${c.j}`));
    for (const [di, dj] of DIRS) {
      const i = ci + di, j = cj + dj;
      if (!inside(i, j)) continue;
      const goal = i === to.i && j === to.j;
      const next = foot(i, j);
      if (next.some(c => blocked({ i: c.i - di, j: c.j - dj }, c, goal)) || (w * h > 1 && spaceSplit(next, blocked, goal))) continue;   // v0.0.692: not astride a wall
      let more = 0;
      for (const c of next) more = Math.max(more, enterCost(c, { i: c.i - di, j: c.j - dj }) || 0);
      if (!Number.isFinite(more)) continue;
      const diag = di !== 0 && dj !== 0, step = (diag ? (par ? 2 : 1) : 1) + more + (more > 0 ? AVOID_DT : 0);
      const ns = idx(i, j) * 2 + (diag ? 1 - par : par), ng = g[s] + step;
      if (ng >= g[ns]) continue;
      g[ns] = ng; parent[ns] = s;
      open.push({ s: ns, f: ng + H(i, j) });
    }
  }
  return null;
}

/** Pure (v0.0.691): the squares of a straight drag from a to b (8-connected, as Foundry steps a line on a square grid). */
export function straightCells(a, b) {
  const out = []; let x = a.j, y = a.i;
  const dx = Math.abs(b.j - x), dy = -Math.abs(b.i - y), sx = x < b.j ? 1 : -1, sy = y < b.i ? 1 : -1;
  let err = dx + dy;
  for (let guard = 0; guard < 2000; guard++) {
    out.push({ i: y, j: x });
    if (x === b.j && y === b.i) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x += sx; }
    if (e2 <= dx) { err += dx; y += sy; }
  }
  return out;
}

/**
 * Pure (v0.1.11, Lucas: an orc's 5 squares drawn as 6 over a pew): a line that passes exactly between two squares has two sides, and Foundry walks
 * the one it likes. [side, other side]; both the same when no step is a tie.
 */
export const lineSides = (a, b) => [straightCells(a, b), straightCells(b, a).reverse()];

/**
 * Pure (v0.1.11): the squares a leg takes: your straight line when it costs no more than the route. free: true when Foundry may draw it as it
 * likes (both sides of the line cost the same); else its turns are given as waypoints.
 */
export function legCells(a, b, routed, opts) {
  const [one, two] = lineSides(a, b), c1 = pathCost(one, opts), c2 = pathCost(two, opts), line = c2 < c1 ? two : one;
  if (Math.min(c1, c2) > pathCost(routed, opts) + 1e-9) return { cells: routed, free: false };
  return { cells: line, free: c1 === c2 };
}

/**
 * Pure (v0.0.691): what a path of squares costs by the same rules as findRoute (every second diagonal 2 from par0, a square's enterCost once a
 * step), Infinity when a step is blocked. The goal square is the last one.
 */
export function pathCost(cells, { w = 1, h = 1, par0 = 0, blocked = () => false, enterCost = () => 0, avoidDt = false } = {}) {
  let cost = 0, par = par0 ? 1 : 0;
  const foot = (i, j) => { const o = []; for (let a = 0; a < h; a++) for (let b = 0; b < w; b++) o.push({ i: i + a, j: j + b }); return o; };
  for (let k = 1; k < (cells?.length ?? 0); k++) {
    const p = cells[k - 1], q = cells[k], di = q.i - p.i, dj = q.j - p.j, goal = k === cells.length - 1;
    const next = foot(q.i, q.j);
    if (next.some(c => blocked({ i: c.i - di, j: c.j - dj }, c, goal)) || (w * h > 1 && spaceSplit(next, blocked, goal))) return Infinity;
    let more = 0; for (const c of next) more = Math.max(more, enterCost(c, { i: c.i - di, j: c.j - dj }) || 0);
    if (!Number.isFinite(more)) return Infinity;
    const diag = di !== 0 && dj !== 0; cost += (diag ? (par ? 2 : 1) : 1) + more + (avoidDt && more > 0 ? AVOID_DT : 0); if (diag) par = 1 - par;
  }
  return cost;
}

/** Pure: only the squares where the direction changes (both ends kept). */
export function simplifyRoute(path) {
  if ((path?.length ?? 0) <= 2) return path ?? [];
  const out = [path[0]];
  for (let k = 1; k < path.length - 1; k++) {
    const a = path[k - 1], b = path[k], c = path[k + 1];
    if (b.i - a.i !== c.i - b.i || b.j - a.j !== c.j - b.j) out.push(b);
  }
  out.push(path.at(-1));
  return out;
}

/** Pure: the diagonal steps of a route of squares (to carry Chapter 3's count from one leg to the next). */
export const routeDiagonals = path => (path ?? []).reduce((d, c, k, a) => d + (k && c.i !== a[k - 1].i && c.j !== a[k - 1].j ? 1 : 0), 0);

/* ------------------------------------------------------------------ Foundry */

const squareGrid = () => { const g = globalThis.canvas?.grid; return !!g && !g.isGridless && (g.isSquare ?? g.type === CONST.GRID_TYPES?.SQUARE); };
const on = () => { try { return game.settings.get(F, "pathfinding") !== false; } catch (e) { return true; } };
/** lucd20-automations' own Pathfinding is on: it routes instead (never two wraps fighting over one drag). */
function moduleRoutes() {
  try {
    if (!game.modules.get("lucd20-automations")?.active) return false;
    const keys = [...game.settings.settings.keys()].filter(k => k.startsWith("lucd20-automations.") && /pathfinding/i.test(k) && /enabled$/i.test(k));
    return keys.some(k => game.settings.get("lucd20-automations", k.slice("lucd20-automations.".length)) === true);
  } catch (e) { return false; }
}
/**
 * v0.0.690 (Lucas, v0.0.689: "it technically allows to see through walls if you move the token into dark areas [...] Needs to not allow movement in
 * non discovered areas, except caused by the blinded condition, darkness, and any other system-specific thing that removes vision"): while the view
 * is limited (token vision on the scene, and a player, or the GM looking through a token), a route goes only through squares explored (the fog's
 * record) or seen now: a Blinded creature or one in Darkness still routes through what was discovered; nothing undiscovered is drawn. A square
 * whose state can't be read counts as undiscovered. Read once a moment (Foundry asks for the path on every move of the mouse).
 */
const view = { key: "", time: 0, test: null };
function limitedView(token) {
  const tv = canvas.scene?.tokenVision ?? canvas.visibility?.tokenVision ?? true;
  if (!tv) return false;
  if (!game.user.isGM) return true;
  // v0.0.691: the GM, only for a token a player owns (a PC the players watch); an NPC the GM drags routes anywhere (the GM's own fog is empty)
  return !!(token?.document?.hasPlayerOwner ?? token?.actor?.hasPlayerOwner);
}
function exploredTest() {
  const fog = canvas.fog;
  if (typeof fog?.isPointExplored === "function") return p => { try { return !!fog.isPointExplored(p); } catch (e) { return false; } };
  // the explored texture, read once (lucd20-automations, after Wayfinder)
  try {
    const sprite = fog?.sprite, renderer = canvas.app.renderer;
    if (!sprite || !renderer) return () => false;
    const Cv = foundry.canvas?.Canvas;
    const rt = Cv?.getRenderTexture ? Cv.getRenderTexture({ clearColor: [0, 0, 0, 1], textureConfiguration: fog.textureConfiguration }) : PIXI.RenderTexture.create({ width: sprite.width, height: sprite.height });
    renderer.render(sprite, { renderTexture: rt, transform: new PIXI.Matrix(1, 0, 0, 1, -sprite.x, -sprite.y) });
    const px = renderer.extract.pixels(rt), w = rt.realWidth ?? Math.round(rt.width * rt.resolution), h = rt.realHeight ?? Math.round(rt.height * rt.resolution);
    rt.destroy(true);
    const rect = canvas.dimensions.sceneRect, res = w / rect.width;
    return p => {
      const x = Math.floor((p.x - rect.x) * res), y = Math.floor((p.y - rect.y) * res);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h && px[(yy * w + xx) * 4] > 0) return true; }
      return false;
    };
  } catch (e) { console.warn("twod12 | Pathfinding: the explored areas can't be read; only what is seen now is routed through", e); return () => false; }
}
function seenTester(token) {
  if (!limitedView(token)) return () => true;
  const key = `${canvas.scene?.id}|${game.user.id}`, now = Date.now();
  if (view.key !== key || now - view.time > 1000 || !view.test) { view.key = key; view.time = now; view.test = exploredTest(); }
  const explored = view.test;
  const visible = p => { try { return !!canvas.visibility?.testVisibility?.(p, { tolerance: 2 }); } catch (e) { return false; } };
  return p => explored(p) || visible(p);
}

function fullWaypoints(doc, waypoints) {
  let prev = { x: doc.x, y: doc.y, elevation: doc.elevation, width: doc.width, height: doc.height, shape: doc.shape, action: doc.movementAction ?? "walk", snapped: false, explicit: false, checkpoint: false };
  if (doc.level !== undefined) prev.level = doc.level;
  return waypoints.map(w => (prev = { ...prev, ...w }));
}

function solve(token, waypoints) {
  const doc = token.document;
  const rect = canvas.dimensions.sceneRect;
  const w = Math.max(1, Math.round(doc.width)), h = Math.max(1, Math.round(doc.height));
  const off = p => canvas.grid.getOffset({ x: p.x + 1, y: p.y + 1 });   // the top-left square of a top-left point
  const tl = canvas.grid.getOffset({ x: rect.x + 1, y: rect.y + 1 }), br = canvas.grid.getOffset({ x: rect.x + rect.width - 1, y: rect.y + rect.height - 1 });
  const bounds = { minI: tl.i, minJ: tl.j, maxI: br.i - h + 1, maxJ: br.j - w + 1 };
  let comb = null; try { comb = game.combat?.started ? combatantOf(doc.actor ?? token.actor) : null; } catch (e) { comb = null; }
  let par = comb && game.combat?.combatant?.id === comb.id ? (Number(comb.getFlag?.(F, "diagPar")) || 0) % 2 : 0;
  const seen = seenTester(token), center = c => canvas.grid.getCenterPoint(c);
  const full = fullWaypoints(doc, waypoints), out = [{ ...full[0], ...waypoints[0] }];
  for (let k = 1; k < full.length; k++) {
    const a = full[k - 1], b = full[k];
    if (a.level !== b.level || a.width !== b.width || a.height !== b.height) return null;
    const rules = moveRulesFor(token, comb, off(a)), memo = new Map(), who = new Map();
    const whoAt = q => { const k = `${q.i},${q.j}`; if (!who.has(k)) who.set(k, rules.whoAt(q)); return who.get(k); };
    // each step's answer kept for this search (Foundry asks for the path on every move of the mouse)
    const blocked = (p, q, goal) => {
      const k = `${p.i},${p.j}>${q.i},${q.j}|${goal ? 1 : 0}`;
      if (!memo.has(k)) memo.set(k, (rules.own.has(`${q.i},${q.j}`) ? false : goal && whoAt(q) && whoAt(q) !== "none" ? false : rules.blocked(p, q)) || !seen(center(q)));
      return memo.get(k);
    };
    const enterCost = (q, p) => rules.enterCost(q, p);   // v0.0.833: moveRulesFor keeps each answer itself (a Movement limit is judged by the step)
    const routed = findRoute({ from: off(a), to: off(b), w, h, bounds, par0: par, blocked, enterCost });
    if (!routed) return null;
    // v0.0.691 (Lucas, v0.0.690: "Cinder Stride too, i went diagonally down"): the line you drag is kept when it is legal and costs no more than
    // the route (a route only where the straight line is blocked or dearer); a tie keeps your line
    const { cells, free } = legCells(off(a), off(b), routed, { w, h, par0: par, blocked, enterCost, avoidDt: true });   // v0.1.11: both sides of a tie
    if (!free) for (const c of simplifyRoute(cells).slice(1, -1)) { const p = canvas.grid.getTopLeftPoint(c); out.push({ ...a, x: p.x, y: p.y, snapped: true, explicit: false, checkpoint: true }); }
    out.push({ ...b, ...waypoints[k] });
    par = (par + routeDiagonals(cells)) % 2;
  }
  return out;
}

/** At init: the client setting; at ready: the wrap (the Token class is final then). */
export function registerPathfinding() {
  game.settings.register(F, "pathfinding", { name: "Pathfinding", hint: "The drag ruler takes the cheapest route around walls, enemies and Difficult Terrain. Off: a straight line.", scope: "client", config: true, type: Boolean, default: true });
  Hooks.once("ready", () => {
    const T = CONFIG.Token?.objectClass?.prototype;
    if (typeof T?.findMovementPath !== "function") { console.warn("twod12 | Pathfinding: Token#findMovementPath not found"); return; }
    const original = T.findMovementPath;
    T.findMovementPath = function (waypoints, options) {
      const plain = () => original.call(this, waypoints, options);
      try {
        const c = options?.constrainOptions;
        if (!on() || !moveAuto() || !squareGrid() || c?.ignoreWalls || !Array.isArray(waypoints) || waypoints.length < 2 || moduleRoutes()) return plain();
        if (game.user?.isGM && game.keyboard?.isModifierActive?.("Alt")) return plain();   // the Alt drag: Forced Movement goes straight (v0.0.350)
      } catch (e) { return plain(); }
      // V14's contract: { result, promise, cancel }, the route computed at once (lucd20-automations v0.28.3: a promise alone kept Foundry's line)
      let path = null;
      try { path = solve(this, waypoints); } catch (e) { console.warn("twod12 | Pathfinding", e); }
      if (!path) return plain();   // no route: Foundry's own
      return { result: path, promise: Promise.resolve(path), cancel: () => {} };
    };
  });
}
