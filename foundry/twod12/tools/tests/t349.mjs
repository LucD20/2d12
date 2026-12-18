// Run with: node tools/tests/run.mjs (or node tools/tests/t349.mjs)
import { hookHarness } from "./hookharness.mjs";
// v0.0.599 (Lucas, playtest 20, with two screenshots: a Grave Wisp (Speed 6) Advanced 5 squares, then on through a ford (a Difficult Terrain region,
// 2 squares wide) and 2 more: the ruler read "11 sq (+6)", the Advance said "2 squares left"; earlier, an Orc Warrior's second Advance through the
// ford was allowed at 10 squares). The move hook priced each piece from Foundry's movement.pending, which is what comes AFTER the piece (nothing for
// a plain drag), so it fell back to a measure without the ford. Each piece is now movement.passed, priced with this system's step cost (the
// Difficult Terrain regions included) or Foundry's, the higher: the same for every piece and every Advance of the turn (book, Chapter 3).
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
const { Hooks: HK, handlers } = hookHarness();
const GS = 100, warns = [], settings = { lightDimBelow: 0.7, lightDarkBelow: 0.4, moveOutsideCombat: false };
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, Canvas: { polygonBackends: { sight: { testCollision: () => false }, move: { testCollision: () => false } } } };
globalThis.Hooks = HK;   // v0.0.825: every handler of a hook, in order (hookharness.mjs)
globalThis.ui = { notifications: { info() {}, warn: m => warns.push(m), error() {} } };
globalThis.ChatMessage = { create: async () => ({}), getSpeaker: () => ({}) };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async h => h } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.PIXI = { Graphics: class { constructor() { return new Proxy(this, { get: (t, k) => (k === "destroy" ? () => {} : (k in t ? t[k] : () => new Proxy({}, { get: () => () => ({}) }))) }); } } };
// the ford: columns 2 and 3, every row (a Foundry region with a Difficult Terrain behavior)
const ford = { document: { behaviors: [{ type: "difficultTerrain", disabled: false }], testPoint: ({ x }) => x >= 2 * GS && x < 4 * GS } };
const offset = ({ x, y }) => ({ i: Math.floor(y / GS), j: Math.floor(x / GS) });
// Foundry's measure, square by square: every second diagonal 2 (from the path's start), each step through the cost function when one is given
const measurePath = (pts, { cost } = {}) => {
  let distance = 0, total = 0, par = 0;
  for (let k = 1; k < pts.length; k++) {
    let a = offset(pts[k - 1]); const b = offset(pts[k]);
    while (a.i !== b.i || a.j !== b.j) {
      const n = { i: a.i + Math.sign(b.i - a.i), j: a.j + Math.sign(b.j - a.j) }, diag = n.i !== a.i && n.j !== a.j, step = diag ? (par ? 2 : 1) : 1;
      if (diag) par = 1 - par;
      distance += step; total += cost ? cost(a, n, step) : step; a = n;
    }
  }
  return { distance, cost: total };
};
const tokens = [];
globalThis.canvas = { ready: true, scene: {}, grid: { size: GS, distance: 1, isSquare: true, getOffset: offset, getTopLeftPoint: ({ i, j }) => ({ x: j * GS, y: i * GS }), getCenterPoint: ({ i, j }) => ({ x: j * GS + GS / 2, y: i * GS + GS / 2 }), measurePath },
  tokens: { placeables: tokens, controlled: [] }, interface: { addChild() {} }, environment: { darknessLevel: 0 }, effects: { darknessSources: [], lightSources: [] }, regions: { placeables: [ford] } };
const flags = {};
const apply = d => { for (const [p, v] of Object.entries(d)) { const k = p.replace("flags.twod12.", ""); if (k.startsWith("-=")) delete flags[k.slice(2)]; else flags[k] = v; } };
const wisp = { id: "a1", name: "Grave Wisp", isOwner: true, statuses: new Set(), items: [], effects: [], system: { moveSpeed: 6, speed: 6, walk: 6, senses: {} } };
const c = { id: "c1", name: "Grave Wisp", tokenId: "t1", actorId: "a1", actor: wisp, isOwner: true, getFlag: (s, k) => flags[k], setFlag: async (s, k, v) => { flags[k] = v; }, unsetFlag: async (s, k) => { delete flags[k]; }, update: async d => apply(d) };
const combat = { started: true, combatant: c, combatants: Object.assign([c], { get: id => (id === "c1" ? c : undefined), find: f => [c].find(f), has: id => id === "c1" }) };
globalThis.game = { settings: { get: (s, k) => settings[k] }, time: { worldTime: 0 }, user: { isGM: true, isActiveGM: true, id: "u1" }, combat, socket: { on() {}, emit() {} }, i18n: { localize: s => s } };
const doc = { id: "t1", name: "Grave Wisp", x: 9 * GS, y: 2 * GS, width: 1, height: 1, disposition: -1, hidden: false, actor: wisp, combatant: c };
const tok = { id: "t1", name: "Grave Wisp", document: doc, actor: wisp }; tokens.push(tok); c.token = { object: tok }; wisp.getActiveTokens = () => [tok];
const M = await import(ROOTURL + "module/move.mjs");
M.registerMovement();

console.log("--- the pure parts");
console.log("movedLeg reads passed, not pending:", JSON.stringify(M.movedLeg({ origin: { x: 0, y: 0 }, passed: { waypoints: [{ x: 400, y: 0 }], distance: 4, cost: 6 }, pending: { waypoints: [], distance: 0, cost: 0 } })));
console.log("movedLeg keeps only the points after this update's origin:", JSON.stringify(M.movedLeg({ origin: { x: 200, y: 0 }, passed: { waypoints: [{ x: 100, y: 0 }, { x: 200, y: 0 }, { x: 400, y: 0 }] } }).via));
console.log("legSquares, 4 squares with 2 of ford, Foundry priced it:", JSON.stringify(M.legSquares({ ownDist: 4, ownCost: 6, foundryDist: 4, foundryCost: 6 })), "| Foundry didn't:", JSON.stringify(M.legSquares({ ownDist: 4, ownCost: 6, foundryDist: 4, foundryCost: 4 })), "| only Foundry did:", JSON.stringify(M.legSquares({ ownDist: 4, ownCost: 4, foundryDist: 4, foundryCost: 6 })));
console.log("legSquares on a 5-foot grid:", JSON.stringify(M.legSquares({ ownDist: 20, ownCost: 30, unit: 5 })), "| a Crawl ignores it:", JSON.stringify(M.legSquares({ ownDist: 4, ownCost: 6, foundryDist: 4, foundryCost: 6, ignoring: true })));

const at = (col, row) => ({ x: col * GS, y: row * GS });
// one piece of movement as Foundry gives it: this update's piece in passed, nothing still pending (a plain drag)
const piece = async (to, foundryCost = null) => {
  const from = { x: doc.x, y: doc.y }, m = measurePath([from, to]);
  const r = handlers.preMoveToken(doc, { origin: from, destination: to, passed: { waypoints: [to], distance: m.distance, cost: foundryCost ?? m.distance }, pending: { waypoints: [], distance: 0, cost: 0 } }, {});
  await new Promise(res => setTimeout(res, 20));
  if (r !== false) { doc.x = to.x; doc.y = to.y; }
  return r === false ? `REFUSED (${warns.at(-1)})` : `AP ${flags.ap}, free ${flags.freeMove ?? 0}, Speed left ${flags.moveLeft ?? 0}`;
};
const reset = (o = {}) => { for (const k of Object.keys(flags)) delete flags[k]; Object.assign(flags, { ap: 3, freeMove: 0, evadeMove: 0, moveLeft: 0, diagPar: 0 }, o); doc.x = 9 * GS; doc.y = 2 * GS; warns.length = 0; };

for (const [label, fc] of [["Foundry's cost holds the ford (6)", 6], ["Foundry's cost without the ford (4)", null]]) {
  console.log(`--- the wisp's two pieces, dragged (each pays its Advance); ${label}`);
  reset();
  console.log("5 squares to the ford's edge (one diagonal):", await piece(at(4, 3)), "(the book: 5, AP 2, 1 left)");
  console.log("4 squares through the ford's 2 (6):", await piece(at(0, 3), fc), "(the book: 6; 1 + a second Advance of 6 -> AP 1, 1 left; it was 4: 3 left)");
}
console.log("--- an Advance from its button (6 free squares), then on through the ford");
reset({ freeMove: 6 });
console.log("5 squares:", await piece(at(4, 3)), "(1 free square left)");
console.log("through the ford (6):", await piece(at(0, 3)), "(1 free + a second Advance: AP 2, 1 left)");
console.log("--- an Evade can't enter the ford (a region)");
reset({ evadeMove: 6 });
console.log("Evade 4 squares through it:", await piece(at(5, 2)), "then", await piece(at(1, 2)));
