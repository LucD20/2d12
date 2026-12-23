// Run with: node tools/tests/run.mjs (or node tools/tests/t623.mjs)
// v0.0.933 (Lucas, 2026-12-23: "Build by column"): the automatic Area height window: whose eyes, who is there (seen, only heard, not a hint of the rest),
// the squares out of sight, the walls, who is hit, above, below or blocked, the side view's cut, and that it writes nothing on the map.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL), GS = 100;
let walls = [];
const cross = (a, b, c, d) => { const o = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x)); return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b); };
const back = { testCollision: (a, b) => walls.some(w => !w.open && cross(a, b, { x: w.c[0], y: w.c[1] }, { x: w.c[2], y: w.c[3] })) };
globalThis.Combat = class {}; globalThis.CONFIG = { TextEditor: { enrichers: [] }, Canvas: { polygonBackends: { sight: back, move: back } }, specialStatusEffects: {} }; globalThis.Hooks = { on() {}, once() {} };
globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.game = { settings: { get: () => { throw new Error("default"); } }, user: { id: "u", isGM: false, character: null }, combat: null, users: [] };
const tokens = [];
globalThis.canvas = { ready: true, scene: { id: "s", grid: { distance: 5 }, levels: new Map() }, dimensions: { sceneRect: { x: 0, y: 0, width: 3000, height: 2000 } },
  grid: { size: GS, isSquare: true, getOffset: ({ x, y }) => ({ i: Math.floor(y / GS), j: Math.floor(x / GS) }), getTopLeftPoint: ({ i, j }) => ({ x: j * GS, y: i * GS }), getCenterPoint: ({ i, j }) => ({ x: j * GS + GS / 2, y: i * GS + GS / 2 }) },
  tokens: { placeables: tokens, controlled: [] }, walls: { get placeables() { return walls.map(w => ({ document: { c: w.c } })); } } };
const tok = (name, x, y, up = 0, disp = -1, size = 1, o = {}) => {
  const t = { id: name, name, visible: true, isOwner: disp === 1, document: { id: name, name, x: x * GS, y: y * GS, width: size, height: size, elevation: up * 5, hidden: !!o.hidden, disposition: disp, displayName: o.mode ?? 30, flags: {} },
    actor: { id: "a" + name, name, uuid: "Actor." + name, hasPlayerOwner: disp === 1, statuses: new Set(o.st ?? []), effects: [], items: [], system: { senses: {}, details: {} }, getFlag: () => undefined, allApplicableEffects: () => [] } };
  t.document.actor = t.actor; tokens.push(t); return t;
};
const T = await import(ROOTURL + "module/template.mjs"), A = await import(ROOTURL + "module/areaheight.mjs"), P = await import(ROOTURL + "module/areapics.mjs"), SE = await import(ROOTURL + "module/senses.mjs");

const kaela = tok("Kaela", 6, 8, 0, 1), aveline = tok("Aveline", 8, 10, 0, 1), sneak = tok("Goblin Sneak", 9, 7), archer = tok("Goblin Archer", 11, 5, 2), harpy = tok("Harpy", 11, 7, 3), ogre = tok("Ogre Chieftain", 12, 9, 0, -1, 2);
const lurker = tok("Lurker", 16, 8, 0), ghost = tok("GM Secret", 10, 9, 0, -1, 1, { hidden: true }), dead = tok("Fallen", 9, 9, 0, -1, 1, { st: ["dead"] });
walls = [{ c: [1500, 300, 1500, 1300] }];
const u = o => ({ shape: "burst", n: 3, side: "left", z: 0, at: { x: 10, y: 8 }, frame: { x: 3, y: 3 }, cut: null, cutId: null, ...o });
const who = R => R.creatures.filter(c => c.num).sort((a, b) => a.num - b.num).map(c => `${c.num} ${c.name} ${c.status}`).join(", ") || "nobody";

console.log("--- whose eyes");
console.log("a player with none selected and no character:", A.viewerOf()); game.user.character = { id: "aKaela" }; console.log("their character's token:", A.viewerOf()?.name);
canvas.tokens.controlled = [aveline]; console.log("the selected one first:", A.viewerOf()?.name); canvas.tokens.controlled = [];
game.user.isGM = true; console.log("the GM, none selected:", A.viewerOf()); game.user.isGM = false;

console.log("--- who is there");
let S = A.readScene([kaela]);
console.log("Kaela:", S.creatures.map(c => c.t.name + (c.heard ? " (heard)" : "")).join(", "));
const lv = SE.perceive(kaela, lurker, { loe: false }).level; console.log("behind the wall the senses say:", lv);
console.log("squares: hers", S.sees(6, 8), "| open floor", S.sees(13, 8), "| behind the wall", S.sees(16, 8));
let R = A.evalArea(S, kaela, u());
const html = r => P.areaHeightHtml(u(), Object.assign(r, { centered: true }));
console.log("no name of what she doesn't see in the window:", !/Lurker|GM Secret|Fallen/.test(html(R)), "| squares covered:", R.veil.length, "all past the wall:", R.veil.every(v => v.x + 3 >= 15));
console.log("walls:", R.walls.length, "pieces, all at x", [...new Set(R.walls.map(w => w.x1))].join()); walls[0].open = true; S = A.readScene([kaela]); R = A.evalArea(S, kaela, u());
console.log("the wall as an open door:", R.walls.length, "pieces |", S.creatures.some(c => c.t === lurker && !c.heard), "| covered:", R.veil.length); walls[0].open = false;

console.log("--- who is hit, by height");
S = A.readScene([kaela]);
for (const z of [0, 2, 4, 6]) console.log(`the 3 Burst at ${z}:`, who(R = A.evalArea(S, kaela, u({ z }))), "|", P.totalText(R));
console.log("around the Harpy (its height):", (R = A.evalArea(S, kaela, u({ shape: "emanation", n: 2, at: { x: 11.5, y: 7.5 } }))).locked, R.z, who(R));
console.log("a Line along the row (from Kaela's square):", who(A.evalArea(S, kaela, u({ shape: "line", n: 8, at: { x: 12.5, y: 9.5 } }))), "| with no user:", P.totalText(A.evalArea(A.readScene(null), null, u({ shape: "line" }))));
console.log("--- v0.0.953: the GM with no token selected, and the Cone");
game.user.isGM = true; const G = A.readScene(null), ln = o => A.evalArea(G, null, u({ shape: "line", n: 8, at: { x: 12.5, y: 9.5 }, ...o }));
console.log("a Line starts at a player's character:", ln().locked, "|", who(ln())); console.log("or the one dragged from or last selected:", ln({ from: "Ogre Chieftain", at: { x: 6.5, y: 8.5 } }).locked, "|", who(ln({ from: "Ogre Chieftain", at: { x: 6.5, y: 8.5 } })));
console.log("aimed at itself:", P.totalText(ln({ at: { x: 6.5, y: 8.5 } })), "| no creature at all:", P.totalText(A.evalArea({ eyes: null, sees: () => true, creatures: [] }, null, u({ shape: "line" }))));
game.user.isGM = false;
const rows = (n, at) => { const c = T.compute("cone", n, { x: at.x * GS, y: at.y * GS }, { user: kaela }).cells, by = {}; for (const q of c) by[8 - q.i] = (by[8 - q.i] ?? 0) + 1; return `${Object.values(by).join(", ")} = ${c.length}`; };
console.log("Lucas's four (book/research/cones.md): Cone 5 in front", rows(5, { x: 6.5, y: 4 }), "| on a corner", rows(5, { x: 3, y: 5 }), "| Cone 3 in front", rows(3, { x: 6.5, y: 4 }), "| on a corner", rows(3, { x: 3, y: 5 }));
const eight = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].map(([x, y]) => T.compute("cone", 5, { x: (6.5 + 3 * x) * GS, y: (8.5 + 3 * y) * GS }, { user: kaela }).cells);
console.log("eight directions:", eight.map(c => c.length).join(), "| no square in two of the four in front, or of the four on a corner:", [0, 1].every(k => { const l = eight.filter((c, i) => i % 2 === k).flat(); return new Set(l.map(c => `${c.i},${c.j}`)).size === l.length; }));
const from = (x, y) => { const p = T.compute("cone", 3, { x: x * GS, y: y * GS }, { user: ogre }); return `${p.baseCells[0].j},${p.baseCells[0].i}`; };
console.log("the Ogre's (12,9 to 13,10) starts at its side's nearest square, or its corner:", from(9, 10.6), from(9, 9.4), from(9, 6), from(17, 14));
R = A.evalArea(S, kaela, u({ shape: "cone", n: 6, at: { x: 12, y: 8.5 } })); console.log("Kaela's Cone 6, the Archer at 2, the Harpy at 3:", who(R), "|", R.locked, "| the side view cuts row", R.row, "| no broken number:", !/NaN|undefined/.test(P.areaHeightHtml(u({ shape: "cone" }), R)));
console.log("v0.0.958, a Cone 6 from Kaela:", [0, 1, -1].map(over => `${P.overName(over)}: ${who(R = A.evalArea(S, kaela, u({ shape: "cone", n: 6, over, at: { x: 12, y: 8.5 } })))}, squares on the ground ${R.ground.length} of ${R.reach.length}`).join(" | "), "| the button:", /data-ah-act="over:1"[^>]*aria-pressed="true"/.test(P.areaHeightHtml(u({ shape: "cone", over: 1 }), A.evalArea(S, kaela, u({ shape: "cone", n: 6, over: 1, at: { x: 12, y: 8.5 } })))));
const st = { shape: "cone", radius: 5, cx: 0, cy: 0, cz: 0, dir: { x: 1, y: 0 } }; let turned = true; for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) turned &&= P.cube(a, b, 0, st) === P.cube(a, 0, b, st);
console.log("from the side as from above:", turned);

R = A.evalArea(S, kaela, u({ at: { x: 16, y: 8 } })); console.log("behind the wall:", P.totalText(R), who(R));
walls.push({ c: [770, 1000, 950, 1000] }); S = A.readScene([kaela]); R = A.evalArea(S, kaela, u()); console.log("a wall inside the area:", who(R), "|", P.totalText(R)); walls.pop();
const same = [0, 1, 2, 3].every(z => { const p = T.compute("burst", 3, { x: 1000, y: 800 }, { user: kaela }); const st = T.heightState("burst", 3, p, { z, user: kaela }); const r = A.evalArea(A.readScene([kaela]), kaela, u({ z })); return r.creatures.every(c => (c.status === "hit") === (T.inHeight(tokens.find(t => t.id === c.id), st) === "hit")); });
console.log("the same answer as placing it:", same);

console.log("--- in empty air (v0.0.961)");
S = A.readScene([kaela]); const says = o => { const q = u(o); R = A.evalArea(S, kaela, q); return /1 Bane[^<]*/.exec(P.areaHeightHtml(q, R))?.[0] ?? "free"; };
console.log("a Burst on the ground, 1 to 5 up:", [0, 1, 2, 3, 4, 5].map(z => says({ z })).join(", "));
console.log("over heads on the ground, and in the air:", says({ over: 1 }), "/", says({ over: 1, z: 5 }), "| an Emanation around the Ogre:", says({ shape: "emanation", at: { x: 12.5, y: 9.5 }, z: 5 }), "| on a square 5 up:", says({ shape: "emanation", at: { x: 8.5, y: 5.5 }, z: 5 }), "| a Line, a Cone:", says({ shape: "line", at: { x: 12, y: 8.5 } }), says({ shape: "cone", at: { x: 12, y: 8.5 } }), "| by the wall, 5 up:", says({ at: { x: 15, y: 8 }, z: 5 }));

console.log("--- only heard, and names not shown");
const heard = { eyes: [kaela], sees: () => true, creatures: [{ t: kaela, heard: false, shown: true }, { t: sneak, heard: true, shown: true }, { t: ogre, heard: false, shown: false }] };
R = A.evalArea(heard, kaela, u()); const h = html(R);
console.log(who(R), "|", P.totalText(R), "| names in it:", /Goblin|Ogre/.test(h.replace(/data-ah-\w+="[^"]*"/g, "")), "| says heard:", h.includes("(heard, not seen)"));
console.log("an Emanation isn't centered on one only heard:", A.evalArea(heard, kaela, u({ shape: "emanation", at: { x: 9.5, y: 7.5 } })).around);

console.log("--- the GM");
game.user.isGM = true; S = A.readScene(null); console.log("everyone:", S.creatures.map(c => c.t.name).join(", "), "| covered:", A.evalArea(S, null, u()).veil.length);
S = A.readScene([kaela, aveline], { forPlayers: true }); console.log("a Snapshot for the players:", S.creatures.map(c => c.t.name + (c.heard ? " (heard)" : "")).join(", ")); game.user.isGM = false;

console.log("--- the side view");
S = A.readScene([kaela]); R = A.evalArea(S, kaela, u({ z: 2 })); console.log("rows", R.lo, "to", R.hi, "| cuts row", R.row, "| another creature's:", A.evalArea(S, kaela, u({ z: 2, cut: 5, cutId: "Goblin Archer" })).row, A.evalArea(S, kaela, u({ cut: 5, cutId: "Goblin Archer" })).cutName);
console.log("one square size, one width:", P.mapSvg(R).match(/width="\d+"/)[0] === P.sideSvg(R).match(/width="\d+"/)[0], "| no broken number:", !/NaN|undefined/.test(html(R)));
console.log("the Snapshot is one picture:", (A.snapSvg(R).match(/xmlns/g) ?? []).length, /var\(/.test(A.snapSvg(R)));

console.log("--- it places nothing");
const src = fs.readFileSync(ROOT + "module/areaheight.mjs", "utf8");
console.log("no target, region or document written:", !/setTarget|updateTokenTargets|createEmbedded|\.update\(|setFlag/.test(src), "| hooks taken off on close:", src.includes("Hooks.off(h, id)"));
