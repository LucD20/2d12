// Run with: node tools/tests/run.mjs (or node tools/tests/t622.mjs)
// v0.0.931 (Lucas, 2026-12-23: the live placement, side view A): height while an area is placed: the squares on the ground at each height, who is hit,
// above or below, the Distance with height, Line of Effect to the Point of Origin, the side view's boxes and the bar's height row.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const GS = 100;
globalThis.Combat = class {}; globalThis.CONFIG = { TextEditor: { enrichers: [] } }; globalThis.Hooks = { on() {}, once() {} };
globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.game = { settings: { get: () => undefined }, user: { id: "u", isGM: false }, combat: null };
const tokens = [];
globalThis.canvas = { ready: true, scene: { grid: { distance: 5 }, levels: new Map([["up", { elevation: { bottom: 20, top: 40 } }], ["low", { elevation: { bottom: null } }]]) },
  grid: { size: GS, isSquare: true, getOffset: ({ x, y }) => ({ i: Math.floor(y / GS), j: Math.floor(x / GS) }), getTopLeftPoint: ({ i, j }) => ({ x: j * GS, y: i * GS }), getCenterPoint: ({ i, j }) => ({ x: j * GS + GS / 2, y: i * GS + GS / 2 }) },
  tokens: { placeables: tokens } };
let n = 0;
const tok = (name, col, row, up = 0, w = 1, o = {}) => { const t = { id: "t" + ++n, name, visible: o.visible ?? true, document: { id: "t" + n, x: col * GS, y: row * GS, width: w, height: w, elevation: up * 5, hidden: !!o.hidden }, actor: { statuses: new Set() } }; tokens.push(t); return t; };
const T = await import(ROOTURL + "module/template.mjs"), A = await import(ROOTURL + "module/areaplace.mjs"), CV = await import(ROOTURL + "module/cover.mjs"), SF = await import(ROOTURL + "module/sitframe.mjs");

console.log("--- the squares on the ground, by the Point of Origin's height");
const corner = { x: 10 * GS, y: 8 * GS };
const burst = (r, z) => { const p = { cells: T.burstCells(corner, r), origin: null, point: corner }; return { p, st: T.heightState("burst", r, p, { z }) }; };
for (const r of [2, 3]) console.log(`a ${r} Burst at 0 to 4:`, [0, 1, 2, 3, 4].map(z => { const b = burst(r, z); return A.cellsAtLevel(b.st, b.p.cells, 0).length; }).join(" "), "| seen from above:", burst(r, 0).p.cells.length);
const sq = { cells: T.emanationCells([{ i: 8, j: 12 }], 2), origin: null, baseCells: [{ i: 8, j: 12 }], point: { x: 1250, y: 850 } };
console.log("a 2 Emanation on a square at 0 to 3:", [0, 1, 2, 3].map(z => A.cellsAtLevel(T.heightState("emanation", 2, sq, { z }), sq.cells, 0).length).join(" "));

console.log("--- who is in it");
const user = tok("Kael", 6, 8), gob = tok("Goblin", 9, 7), mira = tok("Mira", 8, 10), harpy = tok("Harpy", 11, 7, 3), archer = tok("Archer", 11, 5, 2), ogre = tok("Ogre", 12, 9, 0, 2), far = tok("Far", 20, 8), big = tok("Colossus", 30, 30, 0, 5);
const who = st => [gob, mira, harpy, archer, ogre, far].map(t => `${t.name} ${T.inHeight(t, st)}`).join(", ");
for (const z of [0, 2, 4]) console.log(`the 3 Burst at ${z}:`, who(burst(3, z).st));
const around = t => ({ cells: T.emanationCells(T.tokenCells(t), 2), origin: t, baseCells: T.tokenCells(t), point: { x: 0, y: 0 } });
console.log("a 2 Emanation around the Harpy (its own height, whatever z says):", who(T.heightState("emanation", 2, around(harpy), { z: 0 })));
console.log("around a creature of 5 squares, one next to its far edge:", (() => { const t = tok("Edge", 35, 34, 4), s = T.heightState("emanation", 1, around(big)); return `${s.originSize} ${T.inHeight(t, s)}`; })());
console.log("a Trail has no height:", T.heightState("emanation", 1, { cells: [{ i: 0, j: 0 }], point: null }), T.inHeight(harpy, null));
const ln = z => A.areaState({ shape: "line", n: 6, z, cells: [7, 8, 9, 10, 11].map(j => ({ i: 7, j })) });
console.log("a Line at 0, 3 and 5:", [0, 3, 5].map(z => `${A.heightVerdict(A.creatureOf(gob, T.tokenCells(gob)), ln(z))}/${A.heightVerdict(A.creatureOf(harpy, T.tokenCells(harpy)), ln(z))}`).join(" "), "| its squares stay:", A.cellsAtLevel(ln(3), ln(3).cells, 0).length);

console.log("--- the Distance counts height");
console.log("a corner 10 squares away, at 0, 1, 2, 4:", [0, 1, 2, 4].map(z => T.placementDistance(user, { point: { x: 17 * GS, y: 8 * GS }, z })).join(" "));

console.log("--- the ground, the limits and the words");
console.log("ground: no level", A.groundLevel(null), "| an upper level (20 ft)", A.groundLevel("up"), "| one with no bottom", A.groundLevel("low"), "| unknown", A.groundLevel("x"));
console.log("limits:", JSON.stringify(A.heightLimits(0, [{ z: 0, size: 1 }])), JSON.stringify(A.heightLimits(0, [{ z: 9, size: 2 }, { z: -2, size: 1 }])));
console.log("words:", A.heightWord(0), "|", A.heightWord(2), "|", A.heightWord(-1), "|", A.heightWord(4, 4));
console.log("opens: flat", A.sideOpens({ z: 0, list: [{ z: 0 }] }), "| raised", A.sideOpens({ z: 1 }), "| a flyer", A.sideOpens({ z: 0, list: [{ z: 3 }] }), "| around one", A.sideOpens({ z: 0, locked: true, aroundZ: 3 }), "| around one on the ground", A.sideOpens({ z: 2, locked: true, aroundZ: 0 }));

console.log("--- Line of Effect to the Point of Origin");
const wall = (a, b) => (a.x <= 1000) !== (b.x <= 1000) || (a.x < 1000) !== (b.x < 1000);   // a wall along x = 1000
console.log("on this side:", CV.pointInLoE(user, { x: 900, y: 800 }, { blockedFn: wall }), "| a corner on the wall:", CV.pointInLoE(user, { x: 1000, y: 800 }, { blockedFn: wall }), "| behind it:", CV.pointInLoE(user, { x: 1100, y: 800 }, { blockedFn: wall }));
console.log("around yourself, a Line:", T.originBlocked(user, { origin: user, point: {} }), T.originBlocked(user, { line: {}, point: {} }));

console.log("--- never a hint of an unseen creature");
const inv = tok("Unseen", 9, 8, 0, 1, { visible: false }), hid = tok("Hidden by the GM", 9, 9, 0, 1, { hidden: true });
console.log("a player:", T.knownTo(gob), T.knownTo(inv), T.knownTo(hid)); game.user.isGM = true; console.log("the GM:", T.knownTo(inv), T.knownTo(hid)); game.user.isGM = false;
const src = fs.readFileSync(ROOT + "module/template.mjs", "utf8");
console.log("the notice and the bar name only known ones:", src.includes("reach.blocked.filter(knownTo).map(t => t.name)") && src.includes("reach.blocked.filter(knownTo).map(link)"), "| not snapped to:", src.includes("tokensAt(c).filter(known)[0]") && src.includes("known = knownTo }"));

console.log("--- the side view");
const item = (t, status) => ({ ...A.creatureOf(t, T.tokenCells(t)), name: t.name, status });
const st = burst(3, 2).st, list = [item(gob, "hit"), item(mira, "below"), item(harpy, "hit"), item(archer, "hit")];
const show = l => A.sideBoxes(l, st).map(b => `${b.num} ${b.names.join("+")} x${b.x.toFixed(2)} z${b.z} ${b.status}`).join(" | ");
console.log(show(list));
const twin = tok("Twin", 9, 7);
console.log("the same place, one box:", show([item(gob, "hit"), item(twin, "hit")]));
const crowd = []; for (let i = 5; i < 11; i++) for (let j = 7; j < 13; j++) crowd.push({ name: `c${i}${j}`, x: j, y: i, z: 0, size: 1, status: (i + j) % 2 ? "hit" : "below" });
const cb = A.sideBoxes(crowd, st), lap = cb.some((a, i) => cb.some((b, k) => k > i && a.x < b.x + b.w - 0.1 && b.x < a.x + a.w - 0.1 && a.z < b.z + b.w && b.z < a.z + a.w));
console.log("a crowd of 36:", cb.length, "boxes, none over another:", !lap, "| everyone listed:", cb.reduce((k, b) => k + b.names.length, 0));
const html = A.sideViewHtml({ st, list: [...list, { ...item(gob, "hit"), name: "<b>x" }], dist: { total: 11, flat: 10, up: 2, max: 10, far: true } });
console.log(html.replace(/<svg class="sv-pic".*?<\/svg>(?=<div)/s, " # ").replace(/<svg.*?<\/svg>/gs, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
console.log("escaped:", html.includes("&lt;b&gt;x"), "| no color written in it:", !/#[0-9a-f]{3,6}\b/i.test(html), "| NaN:", html.includes("NaN"));
for (const [k, s, l] of [["emanation", T.heightState("emanation", 2, around(harpy)), [item(archer, "hit"), item(gob, "below")]], ["line", ln(0), [item(gob, "hit"), item(harpy, "above")]], ["burst, too far", st, []]]) { const h = A.sideViewHtml({ st: s, list: l, bad: !l.length }); console.log(`${k}:`, h.match(/class="sv-pic" width="(\d+)" height="(\d+)"/).slice(1).join(" x "), "| NaN:", h.includes("NaN"), "|", A.sideBoxes(l, s).map(b => `${b.names} x${b.x}`).join(", ")); }

console.log("--- the bar");
const m = a => SF.areaBarModel({ shape: "burst", n: 3, within: 10, placed: true, count: "1 enemy", ht: { text: "2 sq. up", down: true, up: true, who: "" }, ...a });
const bar = SF.areaBarHtml(m({}));
console.log(bar.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(), "| labels:", (bar.match(/aria-label="(Lower|Raise)"/g) ?? []).length);
console.log("no Line of Effect:", m({ noOrg: true }).text, "| warn", m({ noOrg: true }).warn, "| Place off", m({ noOrg: true }).main.off);
console.log("around a creature, its buttons off:", (SF.areaBarHtml(m({ ht: { text: "3 sq. up", down: false, up: false, who: "Harpy's" } })).match(/lb-(dn|up)"[^>]*disabled/g) ?? []).length);
console.log("a confirmed area has no height row:", !SF.areaBarHtml(SF.areaBarModel({ shape: "emanation", n: 2, confirm: true, around: true })).includes("lb-ht"));
