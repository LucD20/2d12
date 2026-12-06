// Run with: node tools/tests/run.mjs (or node tools/tests/t455.mjs)
// v0.0.692 (the Ogre Chieftain's fight: a Large creature's movement area went down a 1-square lane and missed Difficult Terrain under one of
// its columns): move.mjs reachableSpace moves the whole space; one square stays reachableCells.
const ROOTURL = new URL("../../", import.meta.url).href;
const enrichHTML = async t => String(t ?? "").replace(/@UUID\[[^\]]*\]\{([^}]*)\}/g, "$1").replace(/@(\w+)\[([^\]]*)\](?:\{([^}]*)\})?/g, (m, k, body, lab) => lab ?? body.split("|")[0]);
const deep = () => new Proxy(class {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()) });
globalThis.foundry = deep(); globalThis.foundry.utils = { deepClone: o => JSON.parse(JSON.stringify(o ?? null)) };
globalThis.Hooks = { on() {}, once() {} }; globalThis.CONFIG = { Canvas: {}, statusEffects: [], time: {} }; globalThis.game = { settings: { get: () => false }, user: {}, combat: null }; globalThis.ui = { notifications: { warn() {}, info() {} } };
for (const n of ["Combat", "Roll", "ChatMessage", "Actor", "Item", "TextEditor", "Application", "Token", "TokenDocument", "Region", "RegionDocument"]) globalThis[n] ??= class {};
globalThis.fromUuid = async () => null;
globalThis.CONST ??= {};
const P = await import(ROOTURL + "module/pathfind.mjs");
const M = await import(ROOTURL + "module/move.mjs");
const space = (i, j, w, h) => { const o = []; for (let a = 0; a < h; a++) for (let b = 0; b < w; b++) o.push({ i: i + a, j: j + b }); return o; };
const has = (out, i, j) => out.some(c => c.i === i && c.j === j);
// a lane 1 square wide: column 2 open, walls on both sides from row 2 down (a wall between j1|j2 and j2|j3)
const lane = (a, b) => Math.max(a.i, b.i) >= 2 && ((Math.min(a.j, b.j) === 1 && Math.max(a.j, b.j) === 2) || (Math.min(a.j, b.j) === 2 && Math.max(a.j, b.j) === 3));
const big = M.reachableSpace(space(0, 1, 2, 2), 6, lane);
console.log("a Large creature at 0,1 with 6 squares: down the lane to row 5?", has(big, 5, 2), "| a Medium one:", has(M.reachableSpace(space(0, 2, 1, 1), 6, lane), 5, 2));
// Difficult Terrain under one column: row 3 column 1 only
const dt = c => (c.i === 3 && c.j === 1 ? 1 : 0);
const go = M.reachableSpace(space(0, 1, 2, 2), 3, () => false, 0, dt);
console.log("3 squares straight down, Difficult under one column: reaches rows 3-4?", has(go, 4, 1), "| rows 2-3 (enters it once):", has(go, 3, 2));
const free = M.reachableSpace(space(0, 1, 2, 2), 3);
console.log("  without it: rows 3-4?", has(free, 4, 1));
const one = M.reachableSpace([{ i: 4, j: 4 }], 2, () => false, 0, () => 0), old = M.reachableCells([{ i: 4, j: 4 }], 2, () => false, 0, () => 0);
console.log("one square: the same as reachableCells?", one.length === old.length, one.length);
const PF = await import(ROOTURL + "module/pathfind.mjs"), BB = { minI: 0, minJ: 0, maxI: 9, maxJ: 9 };
console.log("the drag route of the Large creature astride the lane's wall (5,1):", PF.findRoute({ from: { i: 0, j: 1 }, to: { i: 5, j: 1 }, w: 2, h: 2, bounds: BB, blocked: lane }) ?? "none");
const r2 = PF.findRoute({ from: { i: 0, j: 1 }, to: { i: 5, j: 3 }, w: 2, h: 2, bounds: BB, blocked: lane });
console.log("  beside it (5,3):", r2 ? `a route, never astride: ${r2.every(c => !M.spaceSplit(space(c.i, c.j, 2, 2), lane))}` : "none");
