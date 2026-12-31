// Run with: node tools/tests/run.mjs (or node tools/tests/t560.mjs)
// v0.0.833 (the movement reorganization, step 8; foundry/move-audit.md T3): one cost model. The same path is priced by the ruler's step
// (hardStep, through ownLeg), by the drag's hook (what the combatant pays), by the movement area and by pathfinding (moveRulesFor's enterCost),
// and by the straight-line Advance (chargePath): they must agree, mover by mover. Then the pure rule (moverules.mjs), case by case.
import { hookHarness } from "./hookharness.mjs";
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
const { Hooks: HK, handlers, count: HKcount } = hookHarness();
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
const tokens = []; let alt = false;
globalThis.canvas = { ready: true, scene: {}, grid: { size: GS, distance: 1, isSquare: true, getOffset: offset, getTopLeftPoint: ({ i, j }) => ({ x: j * GS, y: i * GS }), getCenterPoint: ({ i, j }) => ({ x: j * GS + GS / 2, y: i * GS + GS / 2 }), measurePath },
  tokens: { placeables: tokens, controlled: [] }, interface: { addChild() {} }, environment: { darknessLevel: 0 }, effects: { darknessSources: [], lightSources: [] }, regions: { placeables: [ford] } };
const flags = {}; let lag = 0;   // lag: the milliseconds a combatant's update takes to come back
const apply = d => { for (const [p, v] of Object.entries(d)) { const k = p.replace("flags.twod12.", ""); if (k.startsWith("-=")) delete flags[k.slice(2)]; else flags[k] = v; } };
const wisp = { id: "a1", name: "Grave Wisp", isOwner: true, statuses: new Set(), items: [], effects: [], system: { moveSpeed: 6, speed: 6, walk: 6, senses: {} } };
const c = { id: "c1", name: "Grave Wisp", tokenId: "t1", actorId: "a1", actor: wisp, isOwner: true, getFlag: (s, k) => flags[k], setFlag: async (s, k, v) => { flags[k] = v; }, unsetFlag: async (s, k) => { delete flags[k]; }, update: async d => { await new Promise(r => setTimeout(r, lag)); apply(d); } };
const combat = { started: true, combatant: c, combatants: Object.assign([c], { get: id => (id === "c1" ? c : undefined), find: f => [c].find(f), has: id => id === "c1" }) };
globalThis.game = { settings: { get: (s, k) => settings[k] }, time: { worldTime: 0 }, user: { isGM: false, isActiveGM: true, id: "u1" }, keyboard: { isModifierActive: k => alt && k === "Alt" }, combat, socket: { on() {}, emit() {} }, i18n: { localize: s => s } };
const doc = { id: "t1", name: "Grave Wisp", x: 9 * GS, y: 2 * GS, width: 1, height: 1, disposition: -1, hidden: false, actor: wisp, combatant: c };
const tok = { id: "t1", name: "Grave Wisp", document: doc, actor: wisp }; tokens.push(tok); c.token = { object: tok }; wisp.getActiveTokens = () => [tok];
const said = { warn: [], error: [] };
console.warn = (...a) => said.warn.push(String(a[0])); console.error = (...a) => said.error.push(String(a[0]));   // the first word only: no stack (its line numbers move)
doc.isOwner = true;
const M = await import(ROOTURL + "module/move.mjs");
M.registerMovement();
const wait = ms => new Promise(res => setTimeout(res, ms));
const at = (col, row) => ({ x: col * GS, y: row * GS });
const state = () => `AP ${flags.ap}, free ${flags.freeMove ?? 0}, Evade ${flags.evadeMove ?? 0}, Speed left ${flags.moveLeft ?? 0}, diagonals ${flags.diagPar ?? 0}`;
const reset = (o = {}) => { for (const k of Object.keys(flags)) delete flags[k]; Object.assign(flags, { ap: 3, freeMove: 0, evadeMove: 0, moveLeft: 0, diagPar: 0 }, o); doc.x = 9 * GS; doc.y = 6 * GS; warns.length = 0; said.warn.length = 0; said.error.length = 0; lag = 0; alt = false; game.user.isGM = false; };
const movement = (from, to) => { const m = measurePath([from, to]); return { origin: from, destination: to, passed: { waypoints: [to], distance: m.distance, cost: m.distance }, pending: { waypoints: [], distance: 0, cost: 0 } }; };
// Foundry's order for one update of a token's position: preMoveToken (every handler), then the token is there
const drop = (to, { mv = null } = {}) => {
  const from = { x: doc.x, y: doc.y };
  const r = handlers.preMoveToken(doc, mv ?? movement(from, to), {});
  if (r === false) return false;
  doc.x = to.x; doc.y = to.y;
  return r;
};


const PF = await import(ROOTURL + "module/pathfind.mjs"), R = await import(ROOTURL + "module/moverules.mjs");
// an ally of the Wisp on column 7 (the same disposition), row 6
const allyActor = { id: "a2", name: "Goblin Sneak", statuses: new Set(), items: [], effects: [], system: {} };
const allyDoc = { id: "t2", name: "Goblin Sneak", x: 7 * GS, y: 6 * GS, width: 1, height: 1, disposition: -1, hidden: false, actor: allyActor };
const ally = { id: "t2", name: "Goblin Sneak", document: allyDoc, actor: allyActor };
const cell = col => ({ i: 6, j: col });
// every way to price the squares from column a to column b on row 6, as "squares more than the path's length" (x: it can't be entered)
const priced = async (a, b, o) => {
  const cells = []; for (let col = a; col !== b + Math.sign(b - a); col += Math.sign(b - a)) cells.push(cell(col));
  const base = cells.length - 1, show = v => (Number.isFinite(v) ? String(v - base) : "x");
  reset(o); doc.x = a * GS;
  const leg = M.ownLeg(doc, [at(a, 6), at(b, 6)]);
  const rules = M.moveRulesFor(tok, c, cell(a));
  let area = 0; for (let k = 1; k < cells.length; k++) area += rules.enterCost(cells[k], cells[k - 1]);
  const path = PF.pathCost(cells, { enterCost: rules.enterCost });
  const line = M.chargePath(doc, cell(a), cell(b), "left", { allowDt: true });
  const key = o.evadeMove ? "evadeMove" : "freeMove", had = flags[key];
  const r = drop(at(b, 6)); await wait(40);
  const hook = r === false ? Infinity : had - flags[key] + (3 - flags.ap) * 6 - (flags.moveLeft ?? 0);
  return `ruler ${show(leg.cost)} | hook ${show(hook)} | area ${show(base + area)} | pathfinding ${show(path)} | line ${line.bad >= 0 ? "x" : show(line.sq)}`;
};
console.log("--- the ford (columns 2 and 3), from column 5 to column 1");
console.log("an Advance:", await priced(5, 1, { freeMove: 20 }));
console.log("a Crawl (dt):", await priced(5, 1, { freeMove: 20, ignoreTerrain: "dt" }));
console.log("Cut Through's Evade:", await priced(5, 1, { evadeMove: 20, ignoreTerrain: true }));
console.log("Cuir Bouilli's Evade, its free square used (dt0):", await priced(5, 1, { evadeMove: 20, ignoreTerrain: "dt0" }));
console.log("any other Evade (the ruler shows the price, the rest refuse):", await priced(5, 1, { evadeMove: 20 }));
tokens.push(ally);
console.log("--- through an ally's space (column 7), from column 9 to column 6");
console.log("an Advance:", await priced(9, 6, { freeMove: 20 }));
console.log("a Crawl (dt):", await priced(9, 6, { freeMove: 20, ignoreTerrain: "dt" }));
console.log("an Evade (an ally's space costs it nothing):", await priced(9, 6, { evadeMove: 20 }));
console.log("a Tumble's Advance:", await priced(9, 6, { freeMove: 20, passEnemies: true }));
tokens.pop();
console.log("--- open ground, from column 9 to column 5");
console.log("an Advance:", await priced(9, 5, { freeMove: 20 }));

console.log("--- the Charge's line: Difficult Terrain of any kind stops it");
reset({ charge: { min: 3, max: 6 } }); doc.x = 5 * GS;
const ch = M.chargePath(doc, cell(5), cell(1), "left");
console.log("through the ford:", ch.bad >= 0 ? `stopped at square ${ch.bad} (${ch.problem})` : "legal");
reset({ charge: { min: 3, max: 6 } }); doc.x = 9 * GS;
console.log("on open ground:", M.chargePath(doc, cell(9), cell(5), "left").bad >= 0 ? "stopped" : "legal");

console.log("--- the rule, case by case (moverules.mjs)");
const sq = (o = {}) => ({ dark: false, zone: false, region: false, limit: false, creatures: [], ...o });
const allyIn = { way: "dt", unwilling: false }, passedFoe = { way: (await import(ROOTURL + "module/roundrules.mjs")).creatureWay({ unwilling: true, passCreatures: true, noCreatureDt: true }), unwilling: true }, downFoe = { way: "dt", unwilling: true, down: true };
const row = (label, m, s) => console.log(`${label}: step ${R.stepCostOf(m, s, 1, 1, 1)}, enter ${R.enterCostOf(m, s)}, hard ${R.hardFor(m, s)}`);
for (const k of ["dark", "zone", "region", "limit"]) row(`an Advance, ${k}`, {}, sq({ [k]: true }));
row("an Advance, two reasons at once (1 more, once)", {}, sq({ dark: true, zone: true, creatures: [allyIn] }));
row("an Advance, a region Foundry priced 2 already (no stacking)", {}, { ...sq({ region: true }) });
console.log("  the same with Foundry's price given:", R.stepCostOf({}, sq({ region: true }), 1, 2, 1));
row("an Advance, an ally's space", {}, sq({ creatures: [allyIn] }));
row("an Advance, open ground", {}, sq());
row("a clumsy mover, open ground", { allDiff: true }, sq());
row("it always ignores Difficult Terrain, a Zone", { ignoreDt: true }, sq({ zone: true }));
row("it always ignores Difficult Terrain, an ally's space", { ignoreDt: true }, sq({ creatures: [allyIn] }));
console.log("  and a region Foundry priced 2:", R.stepCostOf({ ignoreDt: true }, sq({ region: true }), 1, 2, 1));
row("a Crawl or Cut Through, everything at once", { ignoring: true, ignoreDt: true }, sq({ dark: true, creatures: [allyIn, passedFoe] }));
row("an Evade, a Zone", { evading: true }, sq({ zone: true }));
row("an Evade, an ally's space", { evading: true }, sq({ creatures: [allyIn] }));
row("a Tumble's Evade, an enemy's space", { evading: true, tumbling: true, passing: true }, sq({ creatures: [passedFoe] }));
row("a Tumble's Evade, an Unconscious enemy's space", { evading: true, tumbling: true, passing: true }, sq({ creatures: [downFoe] }));
row("Cuir Bouilli's Evade, its free square unused", { evading: true, first: true, firstFree: true }, sq({ region: true }));
row("Cuir Bouilli's Evade, after it", { evading: true, first: true, firstFree: false }, sq({ region: true }));

console.log("--- wired");
import fs from "node:fs";
const mv = fs.readFileSync(ROOT + "module/move.mjs", "utf8") + fs.readFileSync(ROOT + "module/chargepick.mjs", "utf8");   // v0.0.835: the Charge's line is chargepick.mjs
console.log("the ruler, the area and the Charge's line ask the one rule:", mv.includes("const out = stepCostOf(m, sq, step,"), mv.includes("enterCostOf(m, facts(cell, from))"), mv.includes("squareHard(m, squaresFor(m, foot(cur), { from: prev, at: cur, limits }))"));
console.log("the cost function is put on the actions only (v0.0.841, after Lucas's rulerInfo line):", mv.includes('try { cfg.getCostFunction = wrapped; if (took()) return "assigned"; }') && !mv.includes("wrapCost") && !mv.includes("replaced the action") && !mv.includes("COST_METHOD"), "| rulerCountsDifficult kept, bigMode gone (v0.1.25: spaceOf):", mv.includes("rulerCountsDifficult") && !mv.includes("bigMode"));
