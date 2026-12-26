// The plan of one piece of a creature's own movement: is the drag refused, and what does it cost? Pure: it reads the facts it is given and
// writes nothing. Taken out of move.mjs's preMoveToken hook in v0.0.830 (the movement reorganization, step 5; foundry/move-audit.md): the hook
// gathers the facts (the combat, the mover's flags, the piece Foundry is about to move, the creatures on its path), asks planMove, then acts
// on the answer (the warning, the Encounter Log's line, the charge). The checks run in the order the hook ran them, and a fact that costs
// something to read is a function, called only when its check is reached, so nothing is read that the hook did not read.
//
// facts = {
//   name,                    the token's name
//   started,                 a combat has started
//   holdsToken(),            that combat holds the token
//   forcedMoveLock(),        the creature carries the core behavior forcedMoveLock (Immobilized)
//   limitRules(),            its limits rules: rulesOfType(actor, "limits") ([{ rule, effect }])
//   actor,                   the creature, handed as it is to dragBlockedBy (the rules' `when`)
//   mover(),                 the combatant that pays for this drag (currentCombatantFor), or null: { name, offTurn, flags }
//                            flags: ignoreTerrain, passEnemies, evadeMove, freeMove, diagPar, noFarther, lineTo, charge (as the combatant holds them)
//   piece(),                 the piece of movement: { origin, to, own: { distance, cost }, foundry: { distance, cost }, unit,
//                            way(cutThrough), endAfter (null, or (cutThrough) => the creature a pending path would end in), diagonals() }
//   measure(a, b),           the squares between two points, as the grid measures them (measureSquares)
//   limits(),                its Movement limits that work now: [{ how, dir, name, tokenName, at: { x, y } }]
//   distanceFrom(id, at),    the squares from the token standing at `at` to the token `id`, or null when that token is gone
//   tokenAt(id),             the position of the token `id` ({ x, y }), or null
//   drag(path),              v0.1.1: the held creatures it drags: { count, names, steps, area (the [HT] area its path would enter, or ""), speed }, or null
//   gridSize,                a square's side in pixels
//   rulerCountsDifficult     Foundry's ruler took this system's step cost (extraCostOf)
// }
// Returns one of:
//   { ok: false, why, log, openCharge, setTerrain }   refused: the warning; log: null or { what, mode } for the Encounter Log; openCharge: the
//                                                    Charge picker opens again
//   { ok: true, charge: false }                       let through, nobody pays (no combatant's movement, or no squares)
//   { ok: true, charge: true, squares, par, setTerrain }   let through at this price; par: the turn's diagonal count after it
// setTerrain ("dt0" or null): the first square of Difficult Terrain was used (Cuir Bouilli): the hook writes the flag, refused or not, as before.
import { moveLimitBreaks } from "./fxrules.mjs";
import { onLineToward } from "./forcedgeo.mjs";
import { terrainMode, terrainFree, terrainFirst } from "./movestate.mjs";
import { legSquares, diagonalStep, dragBlockedBy, extraCostOf, dragRefusal } from "./movepay.mjs";

const num = v => Number(v) || 0;
const no = (why, more = {}) => ({ ok: false, why, log: null, openCharge: false, setTerrain: null, ...more });

export function planMove(facts) {
  const name = facts.name;
  // the core rework I2 (Lucas, 2026-11-21: "some, not all"; playtest 7: the Immobilized Ogre Advanced): an Immobilized creature can't move by
  // itself, so its token isn't dragged during a combat, on its turn or not (v0.0.478: v0.0.477 checked only on its turn); Forced Movement and
  // the GM's Alt-drag still move it; Break Free first
  if (facts.started && (facts.forcedMoveLock() || facts.limitRules().some(x => x.rule.cantWillinglyMove)) && facts.holdsToken())
    return no(`${name} is Immobilized and can't move: Break Free (1 AP) first. (Alt-drag moves them as Forced Movement.)`);
  // v0.0.616 (Lucas, checklist v0.0.615 fx-cond-unify: Prone "still allows you to drag your token to move"): a drag with no squares left to
  // move (a Crawl's, an Evade's, an Advance's) starts an Advance; a creature whose limit rules block the Advance (Prone: only Crawl and Stand)
  // can't start one by dragging. Its Crawl's squares still move it.
  // v0.0.756: read live, in a started combat holding the token, on its turn or not (squares left from before it went Prone don't count; a
  // Crawl's do); out of combat it never refuses (dragBlockedBy)
  const c = facts.mover(), f = c?.flags ?? {};
  const inFight = !!facts.started && !!facts.holdsToken();
  const tm = terrainMode(f.ignoreTerrain);   // v0.0.831: one reading of the terrain flag (movestate.mjs)
  const crawlLeft = !!c && tm === "dt" && num(f.freeMove) > 0;
  const blockedBy = dragBlockedBy(facts.limitRules(), facts.actor, { inFight, crawlLeft });
  if (blockedBy) return no(`${name} can't move (${blockedBy}). (Alt-drag moves them as Forced Movement.)`);
  if (!c) return { ok: true, charge: false };
  // Cut Through (the flag true): through creatures, and terrain costs nothing extra; v0.0.528 ("dt", a Crawl): Difficult Terrain costs nothing
  // extra, and creatures are in the way as for any movement
  const firstSq = terrainFirst(tm);   // v0.0.793 (Cuir Bouilli): it enters Difficult Terrain at its cost
  const ignoring = terrainFree(tm), cutThrough = tm === "all";
  const passing = cutThrough || !!f.passEnemies;   // batch 4: Tumble passes enemies' spaces (its Check by hand)
  // v0.0.599 (Lucas, playtest 20: the Grave Wisp's second piece through the ford, the ruler 11 (+6), the Advance "2 squares left"): this
  // update's piece is movement.passed (the hook's piece()). Priced here, the same for every piece and every Advance of the turn: its length,
  // plus its Difficult Terrain (this system's step cost, the regions included, or Foundry's, the higher), then the turn's diagonal count below
  const pc = facts.piece(), { origin, to } = pc;
  // v0.0.833: a creature that always ignores Difficult Terrain pays this system's price only (a creature's space; not the map's regions)
  // v0.1.1 (book, Grabbed, Dragging): 1 more a square for each creature dragged. Our own price leaves it out; Foundry's ruler holds it
  const drag = facts.drag?.(pc.path) ?? null, dragSquares = drag ? drag.count * drag.steps : 0, dragCost = dragSquares * (num(pc.unit) || 1);
  const priced = legSquares({ ownDist: pc.own.distance, ownCost: pc.own.cost, foundryDist: pc.foundry.distance, foundryCost: pc.foundry.cost - dragCost, unit: pc.unit, ignoring, ownOnly: !!facts.ignoresDt?.() || !!facts.big?.() });   // v0.1.6: a big token too (move.mjs hardStep)
  let squares = priced.squares || facts.measure(origin, to);
  if (squares <= 0) return { ok: true, charge: false };
  // v0.0.323 (PACK EFFECT-SHEET): a Movement limit refuses a willing move that ends nearer to (or farther from) its origin (Forced Movement is not willing)
  for (const l of facts.limits()) {   // v0.0.361: read fresh (the cache is for the drag's measuring)
    if (l.how === "difficult") continue;   // v0.0.345: Difficult Terrain instead (hardStep)
    if (moveLimitBreaks(l.dir, facts.measure(origin, l.at), facts.measure(to, l.at))) return no(`${l.name}: ${name} can't willingly move ${l.dir === "awayFromOrigin" ? "away from" : "closer to"} ${l.tokenName}.`);
  }
  // noFarther: an Evade/move that must end no farther from its target
  const nf = f.noFarther;
  if (nf?.targetId && (num(f.evadeMove) > 0 || num(f.freeMove) > 0)) {
    const d = facts.distanceFrom(nf.targetId, to);
    if (d !== null && d !== undefined) {
      const nextD = Math.round(d);
      if (nextD > Number(nf.maxDist) + 1e-6) return no(`${name} must end no farther from ${nf.targetName} (${nf.maxDist} sq.; that square is ${nextD} sq. away).`);
    }
  }
  // v0.0.588 (Lay On Hands): a movement "in a straight line toward the target" ends on that line (either tie side), counted from where it started
  const lt = f.lineTo;
  if (lt?.targetId && num(f.freeMove) > 0) {
    const tp = facts.tokenAt(lt.targetId);
    if (tp && !onLineToward({ x: lt.x, y: lt.y }, { x: tp.x, y: tp.y }, to, facts.gridSize)) return no(`${name} moves in a straight line toward ${lt.targetName}: that square is off the line.`);
  }
  // Creatures in the way: no move ends inside another creature's space, and an unwilling creature's squares are Difficult Terrain.
  const way = pc.way(cutThrough);
  // v0.0.588 (playtest 19: a ruler waypoint on a creature's square was refused as "ending your movement" there): only the drag's last point is its
  // end. Foundry's pending waypoints may be the path still to come: when the last of them isn't this update's destination, it is the end.
  const endIn = pc.endAfter ? pc.endAfter(cutThrough) : way.endIn;
  if (endIn) return no(`You can't end your movement in ${endIn}'s space.`);
  const ch = f.charge;
  // Corners: no movement cuts a solid corner (a Charge is judged by its straight line, below).
  if (!ch && way.solidCorner) return no("You can't cut a solid corner (a wall, a pillar or an object reaches the corner point): go around it.");
  // the core rework batch 4 (book, Chapter 3, Creatures in your way): an enemy's space and the diagonal between two enemies block your movement;
  // Tumble (or Cut Through, Weave) passes them
  // v0.0.511 (core rework section R, batch 4): each refusal goes to the Encounter Log (moves refused by blocking)
  const blockMode = () => (num(f.evadeMove) > 0 ? "Evade" : ch ? "Charge" : "Advance");
  if (!passing && way.through.length) return no(`${way.through.join(", ")}'s space blocks your movement (an unwilling creature's space). Tumble to pass through, or go around.`, { log: { what: way.through.join(", "), mode: blockMode() } });
  if (!passing && way.cornerBlock) return no(`You can't slip diagonally between ${way.cornerBy.join(" and ")}: two enemies corner to corner block it. Tumble to pass, or go around.`, { log: { what: `the diagonal between ${way.cornerBy.join(" and ")}`, mode: blockMode() } });
  // Evade can't enter or pass through Difficult Terrain (the path costs more than its length, or crosses Darkness); batch 4: an ally's space is the one
  // Difficult Terrain it can cross (v0.0.589: at no extra cost)
  const evading = num(f.evadeMove) > 0;
  // v0.0.582 (book, Chapter 3: an ally's space is the one Difficult Terrain an Evade can cross): a Bloodied or Unconscious enemy's space is refused
  if (evading && !ignoring && !passing && way.unwillingDt?.length)
    return no(`Evade can't pass through ${way.unwillingDt.join(", ")}'s space: an ally's space is the one Difficult Terrain an Evade can cross. Choose another path, or use End movement to give up the Evade.`, { log: { what: way.unwillingDt.join(", "), mode: "Evade" } });
  // v0.0.793 (Cuir Bouilli): the Evade enters Difficult Terrain; its first square of it costs no extra (the flag "dt1", then "dt0")
  let setTerrain = null;
  if (firstSq && priced.terrain > 1e-6 && !way.dark) { if (tm === "firstFree") { squares = Math.max(1, squares - Math.min(1, priced.terrain)); setTerrain = "dt0"; } }
  else if (evading && !ignoring && (priced.terrain > 1e-6 || way.dark))   // v0.0.599: the piece's own terrain (an ally's space costs an Evade nothing there)
    return no(`Evade can't enter or pass through Difficult Terrain${way.dark ? " (Darkness: it can't see in it)" : ""}${way.cornerDT ? " (a diagonal between two creatures)" : ""}. Choose another path, or use End movement to give up the Evade.`);
  // v0.0.218 (Lucas): a Charge is aimed with the picker, not dragged: the drag is refused and the picker opens again.
  if (ch) return no("Charge: click the destination with the Charge picker (it is open), or give up the Charge.", { openCharge: true, setTerrain });
  // v0.0.183: an Evade over several drags counts its diagonals as one movement: after an odd number, the next diagonal costs 2
  // (Foundry measures each drag from 0). It can't go beyond the Evade's squares. v0.0.532 (Lucas, playtest 11: "after moving diagonaly and
  // dropping the token, I dont think it was counting the first square as second diagonal even though it should be"; book, Chapter 3: the count
  // continues through your whole turn): every drag of the creature's own movement carries the count (diagPar), an Advance's too
  const p = num(f.diagPar) % 2, step = diagonalStep(p, pc.diagonals());
  squares += step.extra;
  const par = step.par;
  if (evading) {
    const left = num(f.evadeMove);
    if (squares > left + 1e-6) return no(`Evade has ${left} square${left === 1 ? "" : "s"} left${step.extra ? " (this diagonal is the second one: it costs 2)" : ""}. Choose a shorter path, or use End movement.`, { setTerrain });
  }
  // An Advance through an unwilling creature's squares pays for Difficult Terrain (unless the piece's price already counted it).
  // An Evade through an ally's space pays nothing more (v0.0.589; book, Chapter 3); a Large token's steps are priced by Foundry's cost (hardStep).
  if (!ch && !evading && !ignoring) squares += extraCostOf(way, priced.terrain > 1e-6, facts.rulerCountsDifficult);
  if (drag) {
    squares += dragSquares;
    const why = dragRefusal({ name, names: drag.names, count: drag.count, steps: drag.steps, squares, left: num(f.freeMove) + num(f.moveLeft), speed: drag.speed, area: drag.area, stuck: drag.stuck });
    if (why) return no(why, { setTerrain });
  }
  // v0.0.418 (G6): off its turn a creature moves only the squares a Reaction gave it (no AP spent for more)
  const offFree = num(f.evadeMove) + num(f.freeMove);
  if (c.offTurn && squares > offFree + 1e-6) return no(`${c.name} has ${offFree} free square${offFree === 1 ? "" : "s"} left (it isn't their turn). Choose a shorter path, or use End movement.`, { setTerrain });
  return { ok: true, charge: true, squares, par, setTerrain };
}
