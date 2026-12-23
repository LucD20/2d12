// Run with: node tools/tests/run.mjs (or node tools/tests/t558.mjs)
// v0.0.831 (the movement reorganization, step 6; foundry/move-audit.md): the combatant's movement state in one file (movestate.mjs).
// Its tables (how the terrain flag is read, what each end of a movement clears, the one update of a granted movement), then the bug it fixes,
// through the real hooks: Cuir Bouilli's Evade ("dt1", then "dt0") pays this system's Difficult Terrain after its first square.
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

const S = await import(ROOTURL + "module/movestate.mjs");
console.log("--- the terrain flag, read once (terrainMode)");
for (const v of [true, "dt", "dt1", "dt0", undefined, null, "", false]) console.log(JSON.stringify(v) ?? "undefined", "->", S.terrainMode(v), "| costs nothing extra:", S.terrainFree(S.terrainMode(v)), "| first square:", S.terrainFirst(S.terrainMode(v)));

console.log("--- what each end of a movement clears (endUpdate)");
const short = u => Object.entries(u).map(([k, v]) => `${k.replace("flags.twod12.", "")}${v === null ? "" : `=${JSON.stringify(v)}`}`).join(" ");
for (const w of S.END_WAYS) console.log(`${w}:`, short(S.endUpdate(w)));
console.log("with other keys of the same update:", short(S.endUpdate("advanceInstead", { "flags.twod12.freeMove": 4 })));
let threw = ""; try { S.endUpdate("nope"); } catch (e) { threw = e.message; }
console.log("an unknown way throws:", threw);

console.log("--- a granted movement, one update (grantUpdate)");
console.log("an Advance 4 on its turn:", short(S.grantUpdate({ kind: "walk", had: 0, n: 4 })));
console.log("an Evade 2 over 1 left, off its turn:", short(S.grantUpdate({ kind: "evade", had: 1, n: 2, offTurn: true, stamp: "2:c9" })));
console.log("Cut Through:", short(S.grantUpdate({ kind: "evade", had: 0, n: 3, terrain: true })), "| a Crawl:", short(S.grantUpdate({ kind: "walk", had: 0, n: 2, terrain: "dt" })), "| Cuir Bouilli:", short(S.grantUpdate({ kind: "evade", had: 0, n: 2, terrain: "dt1" })));
console.log("Tumble:", short(S.grantUpdate({ kind: "walk", had: 0, n: 3, passEnemies: true })), "| Sneak:", short(S.grantUpdate({ kind: "walk", had: 0, n: 3, sneak: true })), "| a movement after a Sneak:", short(S.grantUpdate({ kind: "walk", had: 0, n: 3, wasSneaking: true })));
console.log("a stow, no farther, a line:", short(S.grantUpdate({ kind: "evade", had: 0, n: 1, stowAfter: { weaponId: "w1", source: "Quick Draw" }, noFarther: { targetId: "t2", targetName: "Orc", maxDist: 3 }, lineTo: { targetId: "t2", targetName: "Orc", x: 0, y: 0 } })));
console.log("every flag at once (moveState):", Object.keys(S.moveState({ getFlag: () => 1 })).length === S.MOVE_FLAGS.length, "| no combatant:", S.terrainOf(null));

console.log("--- the ford (Difficult Terrain, columns 2 and 3) under each terrain flag: an Evade 3 from column 5, 2 squares west then 1 more");
const run = async (label, o) => {
  reset({ evadeMove: 3, ...o }); doc.x = 5 * GS;
  const a = drop(at(3, 6)); await wait(40); const s1 = `${a === false ? `REFUSED (${warns.at(-1)})` : "moved"}, Evade ${flags.evadeMove}, flag ${JSON.stringify(flags.ignoreTerrain) ?? "none"}`;
  warns.length = 0;
  const b = a === false ? null : drop(at(2, 6)); await wait(40);
  console.log(`${label}: ${s1} | then: ${b === null ? "-" : b === false ? `REFUSED (${warns.at(-1)})` : `moved, Evade ${flags.evadeMove}`}`);
};
await run("no flag (any Evade)", {});
await run("Cut Through (true)", { ignoreTerrain: true });
await run("a Crawl's flag (dt)", { ignoreTerrain: "dt" });
await run("Cuir Bouilli (dt1): its first square free, the next at its cost", { ignoreTerrain: "dt1" });
reset({ evadeMove: 3, ignoreTerrain: "dt0" }); doc.x = 4 * GS;
console.log("Cuir Bouilli after its free square (dt0), 1 square into the ford:", String(drop(at(3, 6))), "|", await wait(40).then(state));

console.log("--- Foundry's ruler shows the free square too (v0.0.950), and the drag still pays once");
CONFIG.Token = { movement: { actions: { walk: {} } } }; M.installDarknessCost();
const ruler = (pts, cost = CONFIG.Token.movement.actions.walk.getCostFunction(tok, {})) => { const show = () => { const r = measurePath(pts, { cost }); return `${r.distance} squares, cost ${r.cost}`; }; return `${show()} | measured again: ${show()}`; };
for (const [label, o] of [["no flag", {}], ["Cuir Bouilli (dt1)", { ignoreTerrain: "dt1" }], ["its free square used (dt0)", { ignoreTerrain: "dt0" }]]) { reset({ evadeMove: 3, ...o }); doc.x = 4 * GS; console.log(`${label}: 1 square in:`, ruler([at(4, 6), at(3, 6)]), "/ 2 squares in:", ruler([at(4, 6), at(2, 6)])); }
reset({ evadeMove: 3, ignoreTerrain: "dt1" }); doc.x = 4 * GS;
console.log("the drag of 1 square in:", String(drop(at(3, 6))), "|", await wait(40).then(state));

console.log("--- wired");
import fs from "node:fs";
const mv = fs.readFileSync(ROOT + "module/move.mjs", "utf8"), cb = fs.readFileSync(ROOT + "module/combat.mjs", "utf8"), pl = fs.readFileSync(ROOT + "module/moveplan.mjs", "utf8");
const byHand = t => (t.match(/unset\(`flags\.\$\{F\}\.ignoreTerrain`\)/g) ?? []).length;
console.log("ends of a movement written by hand in move.mjs:", byHand(mv), "| in combat.mjs:", byHand(cb));
console.log("the terrain flag's values are compared in movestate.mjs only:", !/"dt[01]"/.test(mv.replace(/\/\/.*$/gm, "").replace(/^ \*.*$/gm, "").replace(/out = "dt1"/, "")) , "|", !/=== "dt[01]"/.test(pl));
console.log("a granted movement is one update:", mv.includes("await c.update(grantUpdate({"), "| setFlag calls left in grantFreeMove:", (mv.slice(mv.indexOf("async function grantFreeMove"), mv.indexOf("let freeBar = null")).match(/c\.setFlag\(/g) ?? []).length, "(the Charge's own record)");
