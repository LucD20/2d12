// Run with: node tools/tests/run.mjs (or node tools/tests/t455.mjs)
// v0.0.689 (playtest 26, pathfinding; a port of lucd20-automations' Pathfinding): pathfind.mjs findRoute, the cheapest route of a creature on a
// square grid by Chapter 3's rules: every second diagonal 2 (the turn's count carried in), Difficult Terrain 1 more, blocked steps (a wall, an
// enemy's space) and the creature's whole space checked; the route's squares simplified to its turns.
const ROOTURL = new URL("../../", import.meta.url).href;
const enrichHTML = async t => String(t ?? "").replace(/@UUID\[[^\]]*\]\{([^}]*)\}/g, "$1").replace(/@(\w+)\[([^\]]*)\](?:\{([^}]*)\})?/g, (m, k, body, lab) => lab ?? body.split("|")[0]);
const deep = () => new Proxy(class {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()) });
globalThis.foundry = deep(); globalThis.foundry.utils = { deepClone: o => JSON.parse(JSON.stringify(o ?? null)) };
globalThis.Hooks = { on() {}, once() {} }; globalThis.CONFIG = { Canvas: {}, statusEffects: [], time: {} }; globalThis.game = { settings: { get: () => false }, user: {}, combat: null }; globalThis.ui = { notifications: { warn() {}, info() {} } };
for (const n of ["Combat", "Roll", "ChatMessage", "Actor", "Item", "TextEditor", "Application", "Token", "TokenDocument", "Region", "RegionDocument"]) globalThis[n] ??= class {};
globalThis.fromUuid = async () => null;
globalThis.CONST ??= {};
const P = await import(ROOTURL + "module/pathfind.mjs");
const B = { minI: 0, minJ: 0, maxI: 9, maxJ: 9 };
const cost = path => { let c = 0, par = 0; for (let k = 1; k < path.length; k++) { const d = path[k].i !== path[k - 1].i && path[k].j !== path[k - 1].j; c += d ? (par ? 2 : 1) : 1; if (d) par = 1 - par; } return c; };
const show = r => (r ? r.map(c => `${c.i},${c.j}`).join(" ") : "none");

const open = P.findRoute({ from: { i: 0, j: 0 }, to: { i: 3, j: 5 }, bounds: B });
console.log("open ground 0,0 to 3,5:", cost(open), "squares (3 diagonals 1-2-1 + 2 straight = 6)");
console.log("  par0 1 (a second diagonal next):", cost(P.findRoute({ from: { i: 0, j: 0 }, to: { i: 1, j: 1 }, bounds: B, par0: 1 })) + 1, "for one diagonal (2)");

// the playtest's map, in small: a strip of Difficult Terrain in the straight line; going around it is cheaper
const dt = new Set(["2,1", "2,2", "2,3", "3,1", "3,2", "3,3", "4,1", "4,2", "4,3"]);
const enterCost = c => (dt.has(`${c.i},${c.j}`) ? 1 : 0);
const around = P.findRoute({ from: { i: 5, j: 0 }, to: { i: 1, j: 4 }, bounds: B, enterCost });
const dtIn = around.slice(1).filter(c => dt.has(`${c.i},${c.j}`)).length;
console.log("around Difficult Terrain:", cost(around) + dtIn, "squares, entering", dtIn, "Difficult squares | the route:", show(P.simplifyRoute(around)));
const straight = P.findRoute({ from: { i: 5, j: 0 }, to: { i: 1, j: 4 }, bounds: B });
console.log("  the same without terrain:", cost(straight), "squares");

// a wall: a column closed at j 3 from i 0 to 7; the route goes below it
const wall = (a, b) => (a.j === 2 && b.j === 3 || a.j === 3 && b.j === 2) && Math.max(a.i, b.i) <= 7;
const w1 = P.findRoute({ from: { i: 0, j: 0 }, to: { i: 0, j: 5 }, bounds: B, blocked: wall });
console.log("around a wall:", cost(w1), "squares | crosses it:", w1.some((c, k) => k && wall(w1[k - 1], c)));

// an enemy's square closed (not the goal); two enemies corner to corner close the diagonal between them (the rules' blocked says so)
const enemy = new Set(["2,2"]);
const bl = (a, b, goal) => !goal && enemy.has(`${b.i},${b.j}`);
const e1 = P.findRoute({ from: { i: 0, j: 0 }, to: { i: 4, j: 4 }, bounds: B, blocked: bl });
console.log("past an enemy:", cost(e1), "squares | through its square:", e1.some(c => c.i === 2 && c.j === 2));
console.log("  onto its square (the goal is never refused for a creature in it):", show(P.findRoute({ from: { i: 0, j: 0 }, to: { i: 2, j: 2 }, bounds: B, blocked: bl }))); 

// a 2 x 2 creature: its whole space must fit past the wall gap
const gap = (a, b) => b.j === 5 && a.j === 4 && b.i !== 6;   // only row 6 is open at the line j 4 | 5
const big = P.findRoute({ from: { i: 0, j: 0 }, to: { i: 0, j: 7 }, w: 2, h: 2, bounds: B, blocked: gap });
console.log("a Large creature and a 1-square gap:", big ? show(big) : "no route (it doesn't fit)");
const small = P.findRoute({ from: { i: 0, j: 0 }, to: { i: 0, j: 7 }, bounds: B, blocked: gap });
console.log("a Medium one through it:", small.some(c => c.i === 6 && c.j === 5));
console.log("an Evade can't enter Difficult Terrain (Infinity): ", show(P.findRoute({ from: { i: 3, j: 0 }, to: { i: 3, j: 2 }, bounds: { minI: 3, minJ: 0, maxI: 3, maxJ: 9 }, enterCost: c => (c.j === 1 ? Infinity : 0) })));
console.log("diagonals counted:", P.routeDiagonals(open), "| simplified:", show(P.simplifyRoute(open)));

console.log("--- v0.0.691: the line you drag is kept when it is legal and costs no more");
const diagLine = P.straightCells({ i: 0, j: 3 }, { i: 3, j: 0 });
console.log("a diagonal drag:", show(diagLine), "| costs", P.pathCost(diagLine), "| the route costs", P.pathCost(P.findRoute({ from: { i: 0, j: 3 }, to: { i: 3, j: 0 }, bounds: B })));
console.log("through a wall: Infinity?", P.pathCost(P.straightCells({ i: 0, j: 0 }, { i: 0, j: 5 }), { blocked: wall }));
console.log("through Difficult Terrain:", P.pathCost(P.straightCells({ i: 5, j: 0 }, { i: 1, j: 4 }), { enterCost }), "| around:", P.pathCost(around, { enterCost }));
