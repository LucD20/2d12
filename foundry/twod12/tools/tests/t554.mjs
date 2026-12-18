// Run with: node tools/tests/run.mjs (or node tools/tests/t554.mjs)
// v0.0.825 (the movement reorganization, step 0; foundry/move-audit.md): a token's drag through EVERY handler move.mjs registers, in Foundry's
// order (hookharness.mjs), so the suite no longer depends on which handler was registered last. It also pins what the audit found and later
// steps change on purpose: the 300 ms fallback's simpler price (T1), two pieces of one movement read the same squares (T2), a check that
// throws lets the move through (step 7 refuses it). A line marked "today" is the behavior as it stands, not the rule.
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
// Foundry's order for one update of a token's position: preMoveToken (every handler), then preUpdateToken, then the token is there
const drop = (to, { mv = null, pre = true } = {}) => {
  const from = { x: doc.x, y: doc.y };
  const r = pre ? handlers.preMoveToken(doc, mv ?? movement(from, to), {}) : undefined;
  if (r === false) return false;
  handlers.preUpdateToken(doc, { x: to.x, y: to.y }, {}, "u1");
  doc.x = to.x; doc.y = to.y;
  return r;
};

console.log("--- what move.mjs registers (the order is Foundry's order of calls)");
for (const h of ["refreshToken", "preMoveToken", "preUpdateToken", "moveToken", "updateToken", "deleteToken", "createActiveEffect", "combatTurnChange", "deleteCombat", "canvasReady"]) console.log(`${h}:`, HKcount(h));

console.log("--- a plain Advance through every handler: charged once (the fallback finds it marked)");
reset();
console.log("3 squares west:", String(drop(at(6, 6))), "|", await wait(450).then(state));

console.log("--- the GM's Alt-drag: the first handler refuses Foundry's move, the pipeline never runs");
reset(); game.user.isGM = true; alt = true;
console.log("Alt-drag 3 squares:", String(drop(at(6, 6))), "|", await wait(450).then(state), "| the token stayed:", doc.x === 9 * GS);

console.log("--- T1: the two routes price the same move differently (today)");
reset({ diagPar: 1 });
console.log("main route, one diagonal after an odd count (the second diagonal: 2):", String(drop(at(8, 5))), "|", await wait(450).then(state));
reset({ diagPar: 1 });
console.log("fallback alone (no preMoveToken), the mirrored step (today: 1, the count not carried):", String(drop(at(10, 5), { pre: false })), "|", await wait(450).then(state));
reset({ evadeMove: 2 });
console.log("main route, an Evade 2 dragged 3 squares:", drop(at(6, 6)) === false ? `REFUSED (${warns.at(-1)})` : "moved", "|", await wait(450).then(state));
reset({ evadeMove: 2 });
console.log("fallback alone, 3 squares east (today: moved, an Advance bought for the third square):", drop(at(12, 6), { pre: false }) === false ? "REFUSED" : "moved", "|", await wait(450).then(state));

console.log("--- T2: two pieces of one movement in a row, the combatant's update 30 ms away (today: both read the same squares)");
reset({ freeMove: 3 }); lag = 30;
drop(at(7, 6)); drop(at(5, 6));
console.log("3 free squares, 2 + 2 moved:", await wait(500).then(state), "(the rule: free 0, AP 2, Speed left 5)");
reset({ freeMove: 3 }); lag = 30;
drop(at(7, 6)); await wait(100); drop(at(5, 6));
console.log("the same, the second piece after the first's answer:", await wait(500).then(state));

console.log("--- a check that throws (today: the move goes through, the fallback charges it by its simpler price; step 7 refuses it)");
reset({ diagPar: 1 });
const bad = movement({ x: doc.x, y: doc.y }, at(10, 7)); Object.defineProperty(bad, "passed", { get() { throw new Error("broken movement"); } });
console.log("a diagonal after an odd count, the pipeline throwing:", String(drop(at(10, 7), { mv: bad })), "|", await wait(450).then(state), "| said:", said.error.join("; "));

console.log("--- Foundry's own undo of a move: never charged as a new movement");
reset(); drop(at(6, 6)); await wait(450);
const before = state();
handlers.preMoveToken(doc, { method: "undo", origin: at(6, 6), destination: at(9, 6) }, {}); handlers.preUpdateToken(doc, { x: 9 * GS }, {}, "u1"); doc.x = 9 * GS;
console.log("after the Advance:", before, "| after its undo:", await wait(450).then(state));
