// What a movement costs and who pays it: the pure rules (no Foundry document is written; a rule list or a movement is read as given). Split out
// of move.mjs in v0.0.828 (the movement reorganization, step 3; foundry/move-audit.md); move.mjs exports every name here again.
//   - paying: payMove (free squares, then the Advance's squares left, then a new Advance at 1 AP; a whole Advance always moves 1 square),
//     wholeCost (whole squares on a grid), oneSquareApart
//   - one piece of a movement: movedLeg (the part of Foundry's movement this update moves), legSquares (its length plus its Difficult Terrain)
//   - a step: hardStepCost (Difficult Terrain: 1 more, once), clumsyIn (a movement mode that costs 2 a square)
//   - the turn's diagonals: diagonalsOn, diagonalStep (every second diagonal 2, the count carried through the turn)
//   - who can't start a move: advanceBlockedBy, dragBlockedBy (the limit rules that block the Advance, or a drag)
import { CLUMSY_BY_DEFAULT } from "./fxrules.mjs";
import { useFactsOf, basicActionOf, ruleHolds } from "./rulequery.mjs";
import { terrainMode } from "./movestate.mjs";

const num = v => Number(v) || 0;

/**
 * v0.0.792 (pure; book, Chapter 3, Movement Modes: "As long as your Speed is at least 1, you can always spend your entire Advance to move 1 square,
 * even into Difficult Terrain or while climbing"): how a move is paid. need: its cost; free: granted squares (an Advance's, a Crawl's); left: the
 * dragged Advance's squares left; walk: a new Advance's Speed; whole: the Speed of the one in progress (v0.0.942: an Effect may end with it); later: the Speed of each
 * Advance after the new one in this same move (v0.0.943: an Effect "on its next [Move] Action" counts for the first alone); oneSquare: the move went to an adjacent square; evading: an Evade pays it (no floor).
 * A one-square move that an untouched Advance can't pay takes that whole Advance: the granted squares if they are a whole Advance (free >= walk),
 * else one new Advance (1 AP). Returns { free, left, spent, useFree, floor }.
 */
export function payMove({ need = 0, free = 0, left = 0, walk = 0, whole = walk, later = walk, oneSquare = false, evading = false } = {}) {
  const floorOk = oneSquare && !evading && walk >= 1;
  if (floorOk && free >= whole && need > free) return { free: 0, left, spent: 0, useFree: free, floor: true };
  const useFree = Math.min(free, need); free -= useFree; need -= useFree;
  if (need <= 0 || walk <= 0) return { free, left, spent: 0, useFree, floor: false, short: need > 0 };
  if (floorOk && !useFree && need > left + walk) return { free, left: 0, spent: 1, useFree, floor: true, bought: walk };
  const next = later > 0 ? later : walk;
  let spent = 0, bought = 0; while (need > left + 1e-9) { const n = spent ? next : walk; left += n; bought += n; spent++; } left -= need;
  return { free, left, spent, useFree, floor: false, bought };
}

/**
 * v0.0.832 (pure; the movement reorganization, step 7): what a move of `cost` squares does to a combatant's movement state. st: its flags
 * (evadeMove, freeMove, moveLeft, diagPar, ignoreTerrain, passEnemies, noFarther; the others are carried). An Evade's squares pay first (v0.0.182:
 * square by square, over several drags), then payMove. An Evade that ends drops its terrain flag, passEnemies and noFarther; a Crawl's flag ("dt")
 * ends with its free squares (v0.0.532). chargeMovement writes `next`; the drag's hook reads it for the piece that follows before the write is
 * back (two pieces of one movement read the same squares: foundry/move-audit.md T2).
 * Returns { next, useEvade, useFree, spent, bought (the squares that AP gave), short, evadeEnded, crawlEnded }.
 */
export function spendState(st = {}, { cost = 0, walk = 0, whole = walk, later = walk, oneSquare = false, par = null } = {}) {
  let evade = num(st.evadeMove), need = num(cost);
  const useEvade = Math.min(evade, need); need -= useEvade; evade -= useEvade;
  const paid = payMove({ need, free: num(st.freeMove), left: num(st.moveLeft), walk, whole, later, oneSquare, evading: useEvade > 0 });
  const evadeEnded = useEvade > 0 && evade <= 0;
  const crawlEnded = !evadeEnded && paid.useFree > 0 && paid.free <= 0 && terrainMode(st.ignoreTerrain) === "dt";
  const next = { ...st, evadeMove: evade, freeMove: paid.free, moveLeft: Math.round(paid.left * 100) / 100 };
  if (par !== null && par !== undefined) next.diagPar = num(par) % 2;
  if (evadeEnded) { next.ignoreTerrain = undefined; next.passEnemies = undefined; next.noFarther = undefined; }
  if (crawlEnded) next.ignoreTerrain = undefined;
  return { next, useEvade, useFree: paid.useFree, spent: paid.spent, bought: paid.bought ?? 0, short: !!paid.short, evadeEnded, crawlEnded };
}

/** v0.0.792 (pure): two grid offsets one square apart (a king's step). */
export const oneSquareApart = (a, b) => !!a && !!b && Math.max(Math.abs(a.i - b.i), Math.abs(a.j - b.j)) === 1;

/** Pure (v0.0.631): a movement's cost on a square grid, in whole squares (the nearest, at least 1); gridless, as measured. */
export const wholeCost = (cost, grid = true) => { const n = Number(cost) || 0; return grid && n > 0 ? Math.max(1, Math.round(n)) : n; };

/**
 * v0.0.791 (pure; book, Chapter 3, Movement Modes; Lucas: "Yes"): is a creature clumsy in this movement mode (each square 2, as Difficult Terrain)?
 * Climbing, swimming and burrowing are, unless a movementMode limit makes the mode native (the Climb Feature); a clumsy row makes any mode so (a hawk
 * on land). Native wins over clumsy. rows: the movementMode parts of its limits rules that hold.
 */
export function clumsyIn(mode, rows = []) {
  const m = String(mode || "walk"), mine = (rows ?? []).filter(r => r?.mode === m);
  if (mine.some(r => r.is === "native")) return false;
  return mine.some(r => r.is === "clumsy") || CLUMSY_BY_DEFAULT.includes(m);
}

/** v0.0.533 (pure; book, Chapter 3): what a step costs. step: its normal cost (1 square, a second diagonal 2), in the grid's units; cost: what
 *  Foundry priced it (its own terrain in it); hard: the square is Difficult Terrain for the mover; unit: one square in the grid's units (5 on a
 *  5-foot grid). Difficult: 1 square more than the step, once (v0.0.885: Foundry's own multiplied price is replaced, never kept or added to). */
export function hardStepCost(step, cost, hard, unit = 1) {
  const u = Number(unit) > 0 ? Number(unit) : 1, known = Number.isFinite(step) && step > 0;
  if (!known) return hard ? (Number(cost) || 0) + u : cost;
  if (Number(cost) === Infinity) return cost;   // a wall or a closed square stays closed
  // v0.0.885 (Lucas, Ash Cult playtest: a Wolf's ruler read 6 for 5): Foundry's Difficult Terrain region multiplies (x2), so a second diagonal
  // came to 4 and two regions on one square to x4; the book says 1 more, once: the step plus 1, whatever Foundry priced it
  if (hard) return step + u;
  return Number(cost) > step + u ? step + u : cost;   // a region this system didn't read still counts once
}

/**
 * v0.0.989 (pure; Lucas, fight 1 with Kaela: Tobin's drag of 5 charged 7, an orc's diagonal refused through Kaela's space): the points of a
 * movement its mover chose. Where a move enters or leaves a region with a movement cost (a pew), Foundry adds its own points at the region's edge
 * (`intermediate`), halfway between two squares: read as a square, one made a diagonal go around a corner. They are dropped; so is a point
 * without the mark that sits between two squares on a move whose ends are both on the squares. size: a square in pixels.
 */
export function chosenPoints(movement, size = globalThis.canvas?.grid?.size ?? 100) {
  const o = movement?.origin, d = movement?.destination, off = (a, b) => Math.abs(a - b - Math.round((a - b) / size) * size) > 1.5;
  const between = (p, q) => off(p.x, q.x) || off(p.y, q.y), snapped = o && d && size > 0 && !between(o, d);
  return (movement?.passed?.waypoints ?? []).filter(w => w && Number.isFinite(w.x) && Number.isFinite(w.y) && !w.intermediate && !(snapped && between(w, o)));
}

/**
 * v0.0.599 (pure; Lucas, playtest 20, the Grave Wisp through the ford: the ruler read 11 (+6), the Advance counted 4): the part of a Foundry
 * movement THIS update moves. Foundry's movement.passed is that part (origin to destination); movement.pending is what is still to come after the
 * destination (a movement Foundry splits; nothing for a plain drag), so its cost was 0 and the hook fell back to a measure without Foundry's
 * terrain. Returns { via (the passed waypoints), distance, cost } in the grid's units; nothing passed: the hook measures the path itself.
 */
export function movedLeg(movement) {
  const p = movement?.passed;
  let via = chosenPoints(movement).map(w => ({ x: w.x, y: w.y }));
  const o = movement?.origin, at = o ? via.findLastIndex(w => Math.round(w.x) === Math.round(o.x) && Math.round(w.y) === Math.round(o.y)) : -1;
  if (at >= 0) via = via.slice(at + 1);   // only the points after this update's origin
  return { via, distance: num(p?.distance), cost: num(p?.cost) };
}

/**
 * v0.0.599 (pure; book, Chapter 3): the squares one piece of movement costs before the turn's diagonal count (diagonalStep) and the creatures'
 * corners: its length (this system's own measure, every second diagonal 2, counted from the piece's start) plus its Difficult Terrain:
 * this system's own price (hardStep: Darkness, an ally's space, a Zone, a Movement limit, a Difficult Terrain region) and Foundry's
 * (its regions, only where this system's found none), never both. ignoring (Crawl, Cut Through): no terrain. ownOnly (v0.0.833: a creature that always ignores Difficult Terrain):
 * this system's price alone (it holds what still costs it, a creature's space). Returns { squares, terrain } in squares.
 */
export function legSquares({ ownDist = 0, ownCost = 0, foundryDist = 0, foundryCost = 0, unit = 1, ignoring = false, ownOnly = false } = {}) {
  const u = Number(unit) > 0 ? Number(unit) : 1, base = num(ownDist) || num(foundryDist);
  // v0.0.969: this system's own price first (it holds the regions, 1 more a square); Foundry's only where ours found no Difficult Terrain (a region
  // it doesn't read). The higher of the two charged a region's doubled second diagonal 4 for the book's 3
  const own = Math.max(0, num(ownCost) - num(ownDist)), terrain = ignoring ? 0 : own || (ownOnly ? 0 : Math.max(0, num(foundryCost) - num(foundryDist)));
  return { squares: Math.round(((base + terrain) / u) * 100) / 100, terrain: Math.round((terrain / u) * 100) / 100 };
}

/**
 * v0.0.616. Pure: the name of the Effect whose limit rule blocks the Advance ([Move] Actions, or the Advance itself, and not excepted), or "".
 * list: rulesOfType(actor, "limits") ([{ rule, effect }]). v0.0.750 (stage 5): a `blocksActions` rule whose `when` holds for a use of the Advance.
 */
export function advanceBlockedBy(list, actor = null, use = { basicKey: "advance", name: "Advance" }) {
  let f = null;
  for (const { rule: r, effect: fx } of list ?? []) {
    if (!r?.blocksActions) continue;
    if (ruleHolds(r, f ??= useFactsOf(actor, basicActionOf(actor, use.basicKey), { basicKey: use.basicKey }), fx, ["roll", "target"])) return String(fx?.name ?? "a condition").replace(/\s*\(.*\)\s*$/, "");
  }
  return "";
}

/**
 * v0.0.756 (Lucas, checklist v0.0.755 fx5-behavior: "kaela can move out of her turn while prone [...] It should stop BUT out of combat, it
 * shouldnt stop"; fx-save-vulnerable: "I gave Prone after advancing, it didnt stop my next movement"). Pure: the Effect that refuses a drag, or "".
 * Out of a started combat holding the token: never. In it, on its turn or not: the limit rules read now; squares left from an Advance, an Evade or
 * a Reaction don't count, only a Crawl's (its squares tested as a use of the Crawl, so a rule that blocks the Crawl too still refuses).
 */
export function dragBlockedBy(list, actor = null, { inFight = false, crawlLeft = false } = {}) {
  if (!inFight) return "";
  const blockedBy = advanceBlockedBy(list, actor);
  if (!blockedBy || !crawlLeft) return blockedBy;
  return advanceBlockedBy(list, actor, { basicKey: "crawl", name: "Crawl" });
}

/** The diagonal steps of a path of positions (token top-left points): each leg moves min(|di|, |dj|) squares diagonally (v0.0.183). */
export function diagonalsOn(points, offsetOf = p => canvas.grid.getOffset(p)) {
  let d = 0;
  for (let k = 1; k < points.length; k++) { const a = offsetOf(points[k - 1]), b = offsetOf(points[k]); d += Math.min(Math.abs(b.i - a.i), Math.abs(b.j - a.j)); }
  return d;
}

/**
 * v0.0.532 (pure; book, Chapter 3: every second diagonal costs 2, and the count continues through your whole turn): one drag of a movement with
 * `diagonals` diagonal steps, after a count that left `prevPar` (1: the next diagonal is a second one). Foundry measures each drag from 0 (its
 * first diagonal 1), so the drag costs `extra` more; `par` is the count it leaves.
 */
export function diagonalStep(prevPar, diagonals) {
  const p = (Math.trunc(Number(prevPar)) || 0) % 2, d = Math.max(0, Math.trunc(Number(diagonals)) || 0);
  return { extra: p === 1 && d % 2 === 1 ? 1 : 0, par: (p + d) % 2 };
}

/**
 * The squares to add to what a piece was priced for the creatures on its path (pure; v0.0.830: move.mjs extraCost, which hands it whether
 * Foundry's ruler took this system's step cost). way: creaturesOnPath's answer ({ extra, cornerDT }); foundryCounted: the piece's price holds
 * Difficult Terrain already; countsAll: this system's cost function is in Foundry's, so everything was counted.
 */
export function extraCostOf(way, foundryCounted, countsAll = false) {
  if (countsAll) return 0;                                    // our cost function is in Foundry's: it counted everything (the diagonals between two creatures too, v0.0.171)
  if (foundryCounted) return way.cornerDT ?? 0;               // Foundry's own regions were counted, not the diagonals between two creatures
  return (way.extra ?? 0) + (way.cornerDT ?? 0);
}

/** v0.1.1 (pure; book, Chapter 8, Grabbed, Dragging): why this piece can't drag, or "". left: the squares left of the Advance (0: a new one starts); a new one always moves 1 square. */
export function dragRefusal({ name, names, count, steps, squares, left, speed, area = "", stuck = "" }) {
  if (area) return `${name} can't drag ${names} into Hazardous Terrain (${area}). Go around it, or turn Drag off.`;
  if (stuck) return `${name} can't drag ${names} that way: ${stuck} doesn't fit in the squares ${name} leaves. Go another way, or turn Drag off.`;
  const has = left > 0 ? left : speed;
  if (squares <= has + 1e-6 || (steps === 1 && (left <= 0 || left >= speed))) return "";
  return `Dragging ${names}: each square costs ${1 + count}, and this Advance has ${has} left (that path costs ${squares}).`;
}
