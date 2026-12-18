// Run with: node tools/tests/run.mjs (or node tools/tests/t455.mjs)
// v0.0.693 (the Ogre Chieftain's Charge at Kaela stopped at Tobin): move.mjs chargeAim, where a Charge's line aims the top-left square of a
// creature: its square nearest the target leads, the straightest line between pairs equally near.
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
const s = c => `${c.i},${c.j}`;
const aim = (a, w, h, cells) => M.chargeAims(a, w, h, cells)[0] ?? { i: a.i, j: a.j };   // v0.0.829: chargeAim (the first of chargeAims) left move.mjs
console.log("a Large creature at rows 4-5 (top-left 4,10), the target at 5,2 (level with its lower row):", s(aim({ i: 4, j: 10 }, 2, 2, [{ i: 5, j: 2 }])), "(row 4: a straight line; it was 5,2, a slant)");
console.log("level with its upper row (4,2):", s(aim({ i: 4, j: 10 }, 2, 2, [{ i: 4, j: 2 }])));
console.log("to its right (5,18):", s(aim({ i: 4, j: 10 }, 2, 2, [{ i: 5, j: 18 }])), "| below it (12,11):", s(aim({ i: 4, j: 10 }, 2, 2, [{ i: 12, j: 11 }])));
console.log("one square, as before:", s(aim({ i: 3, j: 3 }, 1, 1, [{ i: 7, j: 9 }])));
console.log("one square at a Large target (rows 6-7, columns 0-1), the straightest of its nearest squares:", s(aim({ i: 7, j: 8 }, 1, 1, [{ i: 6, j: 0 }, { i: 6, j: 1 }, { i: 7, j: 0 }, { i: 7, j: 1 }])));
console.log("--- v0.0.694: every aim, nearest first (the Charge takes the first whose line reaches the target)");
console.log("a Large creature at a target level with its lower row:", M.chargeAims({ i: 4, j: 10 }, 2, 2, [{ i: 5, j: 2 }]).map(s).join(" "));
console.log("one square at one square:", M.chargeAims({ i: 3, j: 3 }, 1, 1, [{ i: 7, j: 9 }]).map(s).join(" "));
