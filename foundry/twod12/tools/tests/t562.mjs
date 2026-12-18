// Run with: node tools/tests/run.mjs (or node tools/tests/t562.mjs)
// v0.0.835 (the movement reorganization, step 10; foundry/move-audit.md): move.mjs is split. The reach searches are movearea.mjs (pure), the
// Charge and straight-line pickers chargepick.mjs, Forced Movement's flow and the GM's Alt-drag forcedmove.mjs. Those two import move.mjs
// back (a cycle), so this test loads them BEFORE move.mjs: nothing may run at load that needs the other file. move.mjs still exports
// every name it did, and each is the very function of its own file.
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

const FM = await import(ROOTURL + "module/forcedmove.mjs");   // first: the cycle's hard way in
const CP = await import(ROOTURL + "module/chargepick.mjs");
const AR = await import(ROOTURL + "module/movearea.mjs");
const M = await import(ROOTURL + "module/move.mjs");
M.registerMovement();
console.log("--- loaded from the split files first, then move.mjs: no error; the hooks register");
console.log("preMoveToken handlers:", HKcount("preMoveToken"), "| refreshToken:", HKcount("refreshToken"));
const same = (mod, names) => names.map(n => `${n} ${typeof mod[n] === "function" && mod[n] === M[n] ? "ok" : "MISSING"}`).join(", ");
console.log("--- move.mjs still exports each moved name, the same function");
console.log("movearea.mjs:", same(AR, ["spaceSplit", "reachableSpace", "reachableCells", "rangeStops", "oneStepSpaces", "chargeAims", "straightLineCosts"]));
console.log("chargepick.mjs:", same(CP, ["chargePath", "openChargePicker", "pickStraightLine"]));
console.log("forcedmove.mjs:", same(FM, ["pushNodeForCell", "pushCollisionResult", "pathWaypoints", "moveThrough", "reducedValue", "steadyValue", "asksSteadiness", "pushCandidates", "forcedDragPath"]));
console.log("no picker open:", CP.chargePickOpen(), "| no Alt-drag preview:", FM.dragPreviewShown());

console.log("--- a drag still goes through every handler (the pipeline is move.mjs's, the Alt-drag forcedmove.mjs's)");
const wait = ms => new Promise(res => setTimeout(res, ms));
const mvmt = (from, to) => ({ origin: from, destination: to, passed: { waypoints: [to], distance: 3, cost: 3 }, pending: { waypoints: [], distance: 0, cost: 0 } });
Object.assign(flags, { ap: 3, freeMove: 0, evadeMove: 0, moveLeft: 0, diagPar: 0 }); doc.x = 9 * GS; doc.y = 6 * GS;
const r = handlers.preMoveToken(doc, mvmt({ x: 9 * GS, y: 6 * GS }, { x: 6 * GS, y: 6 * GS }), {}); await wait(40);
console.log("an Advance of 3 squares:", String(r), "| AP", flags.ap, "| Speed left", flags.moveLeft);
game.user.isGM = true; alt = true; doc.x = 6 * GS;
console.log("the GM's Alt-drag refuses Foundry's own move:", handlers.preMoveToken(doc, mvmt({ x: 6 * GS, y: 6 * GS }, { x: 3 * GS, y: 6 * GS }), {}), "| AP", flags.ap);

console.log("--- the files");
import fs from "node:fs";
const lines = f => fs.readFileSync(ROOT + "module/" + f, "utf8").split("\n").length;
console.log("move.mjs is under 1,700 lines (it was 3,381 before the reorganization):", lines("move.mjs") < 1700);
for (const f of ["movestate.mjs", "movepay.mjs", "moveplan.mjs", "moverules.mjs", "movearea.mjs", "moveops.mjs", "forcedgeo.mjs", "forcedmove.mjs", "chargepick.mjs", "distance.mjs", "unthreatened.mjs"]) console.log(f, fs.existsSync(ROOT + "module/" + f) ? "there" : "MISSING");
const src = f => fs.readFileSync(ROOT + "module/" + f, "utf8");
console.log("importers go to the real file: Range bands", !/squaresBetween[^\n]*move\.mjs/.test(["actions.mjs", "automation.mjs", "freeuse.mjs", "fxsheet.mjs", "hud.mjs", "inline.mjs"].map(src).join("\n")), "| the line picker", src("setup.mjs").includes('await import("./chargepick.mjs")'), "| pathfinding's space test", src("pathfind.mjs").includes('import { spaceSplit } from "./movearea.mjs";'));
