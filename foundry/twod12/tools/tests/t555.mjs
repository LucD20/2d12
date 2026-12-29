// Run with: node tools/tests/run.mjs (or node tools/tests/t555.mjs)
// v0.0.830 (the movement reorganization, step 5; foundry/move-audit.md): moveplan.mjs planMove, the checks and the price of one piece of a
// creature's own movement, taken out of move.mjs's preMoveToken hook. Pure: every case here is a plain object of facts, no Foundry stand-in.
// The hook's own behavior (the same answers through Foundry's order of calls) is t26, t30, t92, t349 and t557.
const ROOTURL = new URL("../../", import.meta.url).href;
const { planMove } = await import(ROOTURL + "module/moveplan.mjs");
const GS = 100, at = (col, row) => ({ x: col * GS, y: row * GS });
const squares = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) / GS;   // a measure with every diagonal 1 (the count is diagPar's)
const calls = [];
const noWay = { through: [], cornerBlock: false, cornerBy: [], unwillingDt: [], extra: 0, cornerDT: 0, endIn: "", solidCorner: false, dark: false };
// one drag of 3 squares west by the creature whose turn it is, nothing in its way; a case changes what it names
const facts = (o = {}) => {
  const origin = o.origin ?? at(9, 6), to = o.to ?? at(6, 6), len = o.len ?? squares(origin, to);
  calls.length = 0;
  return {
    name: "Aveline", actor: null, started: o.started ?? true,
    holdsToken: () => { calls.push("holdsToken"); return o.holds ?? true; },
    forcedMoveLock: () => { calls.push("forcedMoveLock"); return !!o.locked; },
    limitRules: () => { calls.push("limitRules"); return o.rules ?? []; },
    mover: () => (o.mover === null ? null : { name: "Aveline", offTurn: !!o.offTurn, flags: { evadeMove: 0, freeMove: 0, diagPar: 0, ...(o.flags ?? {}) } }),
    piece: () => { calls.push("piece"); return { origin, to, own: { distance: len, cost: len + (o.terrain ?? 0) }, foundry: { distance: len, cost: len + (o.foundryTerrain ?? 0) }, unit: 1,
      way: cut => { calls.push(`way(${!!cut})`); return { ...noWay, ...(o.way ?? {}) }; }, endAfter: o.endAfter === undefined ? null : () => o.endAfter, diagonals: () => o.diagonals ?? 0 }; },
    measure: squares,
    limits: () => { calls.push("limits"); return o.limits ?? []; },
    distanceFrom: (id, p) => (o.targets?.[id] ? squares(p, o.targets[id]) : null),
    tokenAt: id => o.targets?.[id] ?? null,
    gridSize: GS, rulerCountsDifficult: !!o.rulerCounts
  };
};
const show = r => (!r.ok ? `REFUSED (${r.why})${r.log ? ` [log: ${r.log.what}, ${r.log.mode}]` : ""}${r.openCharge ? " [the Charge picker opens]" : ""}${r.setTerrain ? ` [flag ${r.setTerrain}]` : ""}`
  : !r.charge ? "let through, nobody pays" : `${r.squares} squares, diagonals ${r.par}${r.setTerrain ? ` [flag ${r.setTerrain}]` : ""}`);
const say = (label, o) => console.log(`${label}:`, show(planMove(facts(o))));

console.log("--- who pays");
say("a plain Advance of 3 squares", {});
say("no combatant's movement (out of combat, or not its turn with no squares)", { mover: null, started: false });
say("a piece of no squares", { to: at(9, 6) });
console.log("--- can't start a move");
say("Immobilized in a combat", { locked: true });
console.log("   it read only:", calls.join(", "));
say("a limit rule that says cantWillinglyMove", { rules: [{ rule: { cantWillinglyMove: true }, effect: { name: "Rooted" } }] });
say("Immobilized, the combat not started", { locked: true, started: false, mover: null });
say("Immobilized, the token not in the combat", { locked: true, holds: false, mover: null });
console.log("--- where it may go");
const orc = at(12, 6);
say("Daunted, moving away from its source: allowed", { limits: [{ how: "cant", dir: "closerToOrigin", name: "Daunted", tokenName: "Orc Warrior", at: orc }] });
say("Daunted, moving closer to it", { to: at(11, 6), limits: [{ how: "cant", dir: "closerToOrigin", name: "Daunted", tokenName: "Orc Warrior", at: orc }] });
say("a limit that makes it Difficult Terrain only: not refused here", { to: at(11, 6), limits: [{ how: "difficult", dir: "closerToOrigin", name: "Frightened", tokenName: "Orc Warrior", at: orc }] });
say("an Evade that must end no farther (2) from its target, ending 6 away", { flags: { evadeMove: 3, noFarther: { targetId: "o", targetName: "Orc Warrior", maxDist: 2 } }, targets: { o: orc } });
say("the same, its target gone from the map", { flags: { evadeMove: 3, noFarther: { targetId: "o", targetName: "Orc Warrior", maxDist: 2 } } });
say("a straight line toward its target, ending on the line", { to: at(11, 6), flags: { freeMove: 5, lineTo: { targetId: "o", targetName: "Durgan", x: 900, y: 600 } }, targets: { o: orc } });
say("the same, ending off the line", { to: at(11, 8), flags: { freeMove: 5, lineTo: { targetId: "o", targetName: "Durgan", x: 900, y: 600 } }, targets: { o: orc } });
console.log("--- creatures and corners");
say("ending in a creature's space", { way: { endIn: "Tobin" } });
say("a waypoint on a creature's square, the drag ending past it", { way: { endIn: "Tobin" }, endAfter: "" });
say("the pending path ending in a creature's space", { endAfter: "Kaela" });
say("a solid corner", { way: { solidCorner: true } });
say("an enemy's space", { way: { through: ["Orc Warrior"] } });
say("an enemy's space, Evading", { flags: { evadeMove: 3 }, way: { through: ["Orc Warrior"] } });
say("an enemy's space, Tumbling (passEnemies)", { flags: { evadeMove: 3, passEnemies: true }, way: { through: ["Orc Warrior"] } });
say("the diagonal between two enemies", { way: { cornerBlock: true, cornerBy: ["Orc Warrior", "Goblin Sneak"] } });
say("Cut Through (the flag true): through creatures, terrain free", { flags: { evadeMove: 3, ignoreTerrain: true }, terrain: 2, way: { through: ["Orc Warrior"], dark: true } });
console.log("   the path was read as cut through:", calls.includes("way(true)"));
say("a Crawl (the flag \"dt\"): terrain free, creatures still in the way", { flags: { freeMove: 1, ignoreTerrain: "dt" }, terrain: 1, way: { through: ["Orc Warrior"] } });
console.log("--- an Evade and Difficult Terrain");
say("an Evade through a Bloodied enemy's space", { flags: { evadeMove: 3 }, way: { unwillingDt: ["Orc Warrior"] } });
say("an Evade into Difficult Terrain", { flags: { evadeMove: 4 }, terrain: 1 });
say("an Evade into Darkness", { flags: { evadeMove: 4 }, way: { dark: true } });
say("an Evade whose first square of Difficult Terrain is free (dt1), 2 squares of it", { flags: { evadeMove: 5, ignoreTerrain: "dt1" }, terrain: 2 });
say("the same after that square (dt0)", { flags: { evadeMove: 5, ignoreTerrain: "dt0" }, terrain: 2 });
say("dt1, then refused for its squares: the free square is kept (v0.1.25)", { flags: { evadeMove: 3, ignoreTerrain: "dt1" }, terrain: 2 });
console.log("--- the price");
say("an Advance through 2 squares of Difficult Terrain (this system's price)", { terrain: 2 });
say("the same, only Foundry priced it", { foundryTerrain: 2 });
say("both priced it: the higher, never both", { terrain: 2, foundryTerrain: 1 });
say("a diagonal after an odd count: the second one, 2", { to: at(8, 5), diagonals: 1, flags: { diagPar: 1 } });
say("a diagonal after an even count", { to: at(8, 5), diagonals: 1 });
say("two diagonals after an odd count (Foundry counted one of them 2)", { to: at(7, 4), len: 3, diagonals: 2, flags: { diagPar: 1 } });
say("an Evade 1, a second diagonal", { to: at(8, 5), diagonals: 1, flags: { evadeMove: 1, diagPar: 1 } });
say("an Evade 2 dragged 3", { flags: { evadeMove: 2 } });
say("an ally's space on an Advance's path, not in the piece's price", { way: { extra: 1 } });
say("the same, the piece's price holds terrain already", { terrain: 1, way: { extra: 1, cornerDT: 1 } });
say("the same, Foundry's ruler took this system's cost", { way: { extra: 1, cornerDT: 1 }, rulerCounts: true });
say("an ally's space on an Evade's path: nothing more", { flags: { evadeMove: 3 }, way: { extra: 1 } });
console.log("--- off its turn");
say("2 free squares from a Reaction, dragged 3", { offTurn: true, flags: { freeMove: 2 } });
say("3 free squares, dragged 3", { offTurn: true, flags: { freeMove: 3 } });
console.log("--- a Charge is aimed, not dragged");
say("a drag while a Charge is open", { flags: { freeMove: 6, charge: { min: 3, max: 6 } } });
say("the same across a solid corner (a Charge is judged by its line)", { flags: { freeMove: 6, charge: { min: 3, max: 6 } }, way: { solidCorner: true } });
say("the same into an enemy's space: blocked first, logged as a Charge", { flags: { freeMove: 6, charge: { min: 3, max: 6 } }, way: { through: ["Orc Warrior"] } });
