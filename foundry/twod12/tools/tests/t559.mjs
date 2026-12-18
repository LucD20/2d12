// Run with: node tools/tests/run.mjs (or node tools/tests/t559.mjs)
// v0.0.832 (the movement reorganization, step 7; foundry/move-audit.md): what a move does to the movement state (spendState, the sums the
// payment and the drag's hook share), the undo list on the combatant (shared: the GM and the owner undo, no one else; it is in the flags, so a
// reload keeps it; passEnemies comes back), and a Sneak's last square (the payment arrives before the move: Hide must hold).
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


const P = await import(ROOTURL + "module/movepay.mjs"), S = await import(ROOTURL + "module/movestate.mjs");
const line = r => `Evade ${r.next.evadeMove}, free ${r.next.freeMove}, Speed left ${r.next.moveLeft}, AP ${r.spent}, diagonals ${r.next.diagPar ?? "-"}, terrain ${JSON.stringify(r.next.ignoreTerrain) ?? "none"}, passes ${r.next.passEnemies ?? "no"}${r.evadeEnded ? " | the Evade ended" : ""}${r.crawlEnded ? " | the Crawl ended" : ""}${r.short ? " | no Speed" : ""}`;
console.log("--- spendState (pure): what a move of N squares does");
console.log("an Evade 3, 2 moved:", line(P.spendState({ evadeMove: 3, ignoreTerrain: true, passEnemies: true }, { cost: 2, walk: 6, par: 1 })));
console.log("its last square:", line(P.spendState({ evadeMove: 1, ignoreTerrain: true, passEnemies: true, noFarther: { targetId: "x" } }, { cost: 1, walk: 6, par: 0 })));
console.log("a Crawl 2, 2 moved:", line(P.spendState({ freeMove: 2, ignoreTerrain: "dt" }, { cost: 2, walk: 6 })));
console.log("a Crawl 2, 1 moved:", line(P.spendState({ freeMove: 2, ignoreTerrain: "dt" }, { cost: 1, walk: 6 })));
console.log("3 free squares, 5 moved (Speed 6):", line(P.spendState({ freeMove: 3 }, { cost: 5, walk: 6 })));
console.log("no squares, 8 moved (Speed 6):", line(P.spendState({}, { cost: 8, walk: 6 })));
console.log("Speed 0:", line(P.spendState({}, { cost: 2, walk: 0 })));
console.log("the other flags are carried:", JSON.stringify(P.spendState({ freeMove: 2, lineTo: { targetId: "t9" }, charge: null }, { cost: 1, walk: 6 }).next));

console.log("--- the undo list is the combatant's (flags.twod12.moveUndo)");
combat.id = "cb1";
reset({ evadeMove: 2, passEnemies: true, ignoreTerrain: true });
drop(at(8, 6)); await wait(30); drop(at(7, 6)); await wait(30);
console.log("after a Tumble's Evade 2, moved 1 + 1:", state(), "| passes enemies:", flags.passEnemies ?? "no", "| entries:", flags.moveUndo.length, "| the newest from column", flags.moveUndo.at(-1).from.x / GS, "| plain data:", JSON.stringify(flags.moveUndo) === JSON.stringify(JSON.parse(JSON.stringify(flags.moveUndo))));
doc.update = async pos => { doc.x = pos.x; doc.y = pos.y; }; canvas.tokens.get = id => (id === "t1" ? tok : null);
// another client: nothing in memory, only the flags (a second copy of the module would read the same list)
game.user.isGM = false; c.isOwner = false; doc.isOwner = false;
console.log("a player who doesn't own it:", await M.undoLastMove("t1"), "| entries:", flags.moveUndo.length);
game.user.isGM = true;
console.log("the GM:", await M.undoLastMove("t1"), "|", state(), "| passes enemies again:", flags.passEnemies ?? "no", "| terrain:", flags.ignoreTerrain, "| back at column", doc.x / GS, "| entries:", flags.moveUndo.length);
game.user.isGM = false; c.isOwner = true; doc.isOwner = true;
console.log("its owner, the move before:", await M.undoLastMove("t1"), "|", state(), "| back at column", doc.x / GS, "| entries:", flags.moveUndo.length, "| once more:", await M.undoLastMove("t1"));

console.log("--- an undo right after a drag waits for that drag's payment");
reset(); lag = 30;
drop(at(6, 6)); const u = M.undoLastMove("t1");
console.log("undone:", await u, "|", state(), "| back at column", doc.x / GS);

console.log("--- the list is this turn's: another turn's entries don't count, and the turn's start removes it");
reset(); drop(at(6, 6)); await wait(30);
console.log("can undo:", M.canUndoMove("t1"), "| Ctrl+Z picks:", M.pickUndoTokenId() || "(none)");
combat.round = 2;
console.log("the next round:", M.canUndoMove("t1"), "| the turn's start drops:", Object.keys(S.endUpdate("turn")).filter(k => /moveUndo|sneakAt/.test(k)).join(" "));
combat.round = undefined;
console.log("currentUndo (pure):", S.currentUndo([{ combatId: "a", turnKey: "1:0" }, { combatId: "a", turnKey: "1:1" }, null], "a", "1:1").length, "| not a list:", S.currentUndo(undefined, "a", "1:1").length, "| at most", S.UNDO_MAX, "kept:", S.undoWith(Array.from({ length: 12 }, (_, n) => ({ n })), { n: 99 }).length);

console.log("--- a Sneak's last square: the payment is written before the token arrives");
reset({ freeMove: 2, sneaking: true });
drop(at(8, 6)); await wait(30);
console.log("first square:", state(), "| a Sneak's piece:", S.sneakPiece(c, { x: doc.x, y: doc.y }));
drop(at(7, 6)); await wait(30);
console.log("last square:", state(), "| the square it ends on:", JSON.stringify(flags.sneakAt), "| a Sneak's piece (it read false before v0.0.832):", S.sneakPiece(c, { x: doc.x, y: doc.y }));
drop(at(6, 6)); await wait(30);
console.log("one more square (an Advance, 1 AP):", state(), "| a Sneak's piece:", S.sneakPiece(c, { x: doc.x, y: doc.y }), "| the square dropped:", flags.sneakAt === undefined);
console.log("not sneaking:", S.sneakPiece({ getFlag: (s, k) => ({ freeMove: 3 }[k]) }, { x: 0, y: 0 }), "| no combatant:", S.sneakPiece(null, { x: 0, y: 0 }));

console.log("--- wired");
import fs from "node:fs";
const mv = fs.readFileSync(ROOT + "module/move.mjs", "utf8"), hd = fs.readFileSync(ROOT + "module/hide.mjs", "utf8");
console.log("no fallback, no marks:", !mv.includes('Hooks.on("preUpdateToken"') && !/const handled = new Map/.test(mv), "| no list in memory:", !mv.includes("moveUndoStack"), "| hide.mjs asks sneakPiece:", hd.includes("const sneakMove = sneakPiece(cb, { x: doc.x, y: doc.y });"));
console.log("the payment and the hook share the sums:", (mv.match(/spendState\(/g) ?? []).length, "| every payment is queued:", mv.includes("export function chargeMovement(c, cost, dest = null, opts = {}) { return queueMove(c, () => payMovement(c, cost, dest, opts)); }"));
