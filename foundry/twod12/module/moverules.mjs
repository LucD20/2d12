// v0.0.833 (the movement reorganization, step 8; foundry/move-audit.md T3): what a square costs a mover, written once.
// The rule was written five times (the ruler's step, the drag's price, the movement area, pathfinding, the Charge's line), each with its own
// list of what makes a square Difficult Terrain. Here it is pure: the callers gather the facts (move.mjs moverOf and squareOf: the map, the
// light, the creatures, the Zones) and ask.
//   m, the mover: { ignoring (its movement pays nothing extra at all: Cut Through, a Crawl), ignoreDt (ignoring, or a standing rule: terrain
//      is never Difficult for it), allDiff (every square is: a clumsy mode, an "all terrain" rule), evading, tumbling, passing (it passes
//      enemies' spaces), drag (v0.1.1: how many held creatures it drags: 1 more a square each), first / firstFree (Cuir Bouilli's Evade: it enters Difficult Terrain, one square of it free) }
//   sq, the squares a step enters: { dark (Darkness its Sight can't see in), zone (a Zone's or an Aura's Difficult Terrain that reaches it),
//      region (a Difficult Terrain region of the map), limit (a "Difficult Terrain" Movement limit and the step breaks it),
//      creatures: [{ way: "dt" | "block" | "pass" | "none", unwilling, down, bloodied }] (the creatures whose space it enters) }
import { hardStepCost } from "./movepay.mjs";
import { evadeCanCross, tumbleNormal } from "./roundrules.mjs";

/**
 * Is the step into these squares Difficult Terrain for this mover? Returns { terrain, creature, hard }.
 * terrain: the ground (Darkness, a Zone, a region, a Movement limit, every square for a clumsy mover); never for a mover that ignores it.
 * creature: an ally's or a Down creature's space, or a Bloodied enemy's (book, Chapter 3, Creatures in your way). An Evade pays nothing for
 * an ally's space (v0.0.589); a Tumble pays nothing for a Bloodied enemy's (v0.0.709).
 */
export function squareHard(m = {}, sq = {}) {
  const terrain = !m.ignoreDt && !!(m.allDiff || sq.dark || sq.zone || sq.region || sq.limit);
  const creature = (sq.creatures ?? []).some(c => c.way === "dt" && !(m.evading && evadeCanCross({ way: "dt", unwilling: !!c.unwilling }))
    && !tumbleNormal({ tumbling: !!m.tumbling, unwilling: !!c.unwilling, down: !!c.down, bloodied: !!c.bloodied }));
  return { terrain, creature, hard: terrain || creature };
}

/**
 * The ruler's and the drag's price of one step (Foundry's units). step: the step's length; cost: what Foundry priced it (its own terrain);
 * unit: one square. Difficult Terrain costs 1 square more, once, in place of Foundry's own price (hardStepCost). A mover whose
 * movement ignores everything pays the bare step; one that ignores terrain pays the bare step unless a creature's space makes it dearer.
 */
export function stepCostOf(m, sq, step, cost, unit = 1) {
  const bare = Number.isFinite(step) && step > 0 ? step : cost, more = (Number(m.drag) || 0) * unit;   // v0.1.1: a creature it drags costs 1 more a square, whatever it ignores
  if (m.ignoring) return bare + more;
  const h = squareHard(m, sq);
  if (m.ignoreDt && !h.creature) return bare + more;
  return hardStepCost(step, m.ignoreDt ? bare : cost, h.hard, unit) + more;
}

/**
 * The area's and pathfinding's price of entering a square, in squares more than the step: 0, 1, or Infinity (it can't be entered).
 * An Evade can't enter Difficult Terrain (Cuir Bouilli's can: free while its free square is unused, 1 after), nor an unwilling creature's
 * space unless it passes enemies.
 */
export function enterCostOf(m, sq) {
  if (m.drag) return enterCostOf({ ...m, drag: 0 }, sq) + m.drag;   // v0.1.1: Dragging (held.mjs)
  if (m.ignoring) return 0;
  const h = squareHard(m, sq);
  if (h.terrain) return m.evading ? (m.first && !sq.dark ? (m.firstFree ? 0 : 1) : Infinity) : 1;   // v0.1.24: not Darkness: the drag refuses it (moveplan.mjs)
  if (h.creature) return m.evading ? (m.passing ? 1 : Infinity) : 1;
  return 0;
}

/**
 * v0.1.25 (pure): which square of a Large token's space a call of Foundry's ruler asks about. Foundry prices a step once for each square of the
 * space, each with that square's own from and to (Token#_getMovementCostFunction), and takes the middle price. mem: one measurement's memory;
 * home: the token's top-left square (a path that starts elsewhere: its first call is taken for the top left). Returns { i, j }, counted from the
 * top left; null without a from.
 */
export function spaceOf(mem, home, w, h, from, to) {
  if (!from) return null;
  const k = c => `${c.i},${c.j}`, span = c => { const m = new Map(); for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) m.set(k({ i: c.i + i, j: c.j + j }), { i, j }); return m; };
  let o = mem.now?.get(k(from));
  if (!o || mem.done.has(k(o))) {   // every square has asked: the next step starts where this one ended
    const at = [mem.next, span(home), span(from)].find(m => m?.has(k(from)));
    Object.assign(mem, { now: at, next: new Map(), done: new Set() }); o = at.get(k(from));
  }
  mem.done.add(k(o)); mem.next.set(k(to), o);
  return o;
}

/** v0.0.950 (Lucas, n831: "the foundry ruler still showed 2sq"): is this step the kind an Evade's free square covers (Cuir Bouilli: the ground's terrain, not Darkness)? */
export const freeSquare = (m, sq) => !!m.firstFree && !sq.dark && squareHard(m, sq).terrain;

/** The Charge's line: Difficult Terrain of any kind stops it (book, Charge); the same rule, asked as yes or no. */
export const hardFor = (m, sq) => !m.ignoring && squareHard(m, sq).hard;
