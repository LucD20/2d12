// The SIM's thin walls (map.mjs `;wall`), against a second reading that shares no code with it, on a table map: The Burnt Chapel, as the Encounter
// Log exported it (chapel.json, v0.0.972).   node book/ruler/check/walls.mjs   (about 10 seconds)
import assert from "node:assert/strict";
import fs from "node:fs";
const U = new URL("../", import.meta.url).href, S = await import(U + "spec.mjs"), M = S.MP, { fightsOf, simMap } = await import(U + "sim/logreader.mjs");
const raw = JSON.parse(fs.readFileSync(new URL("./chapel.json", import.meta.url), "utf8")), text = simMap(fightsOf(raw)[0]), G = M.parseMap(text, "chapel");
const W0 = { M: { grid: G }, pcs: [], foes: [] }, H = G.h, sq = (c, r) => ({ x: c + 1, y: H - 2 - r });   // column and row of the scene, from 0

// ---- the second reading: the export's own walls (scene squares, y down). A line is blocked when it still crosses walls after being moved a hair to each side, at the same place (touching the ends of two walls in two places blocks nothing).
const cut = (p, q, a, b) => { const o = (u, v, w) => (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]); return o(p, q, a) * o(p, q, b) < 0 && o(a, b, p) * o(a, b, q) < 0; };
const walls = raw.map.walls.map(w => [[w[0], w[1]], [w[2], w[3]]]), straight = walls.filter(([a, b]) => a[0] === b[0] || a[1] === b[1]);
const where = (p, q, list) => list.filter(([a, b]) => cut(p, q, a, b)).map(([a, b]) => { const u = [b[0] - a[0], b[1] - a[1]], d = [q[0] - p[0], q[1] - p[1]]; return ((a[0] - p[0]) * u[1] - (a[1] - p[1]) * u[0]) / (d[0] * u[1] - d[1] * u[0]); });
const crosses = (p, q, list) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / l * 1e-5, ny = (q[0] - p[0]) / l * 1e-5, [x, y] = [1, -1].map(s => where([p[0] + s * nx, p[1] + s * ny], [q[0] + s * nx, q[1] + s * ny], list)); return x.some(t => y.some(v => Math.abs(t - v) * l < 1e-3)); };
// a pillar's square as four lines, so the second reading needs no "#" rule
const pillars = []; raw.map.grid.slice(1, -1).forEach((l, r) => [...l.slice(1, -1)].forEach((ch, c) => { if (ch === "#") pillars.push([c, r]); }));
const box = ([c, r], e) => [[c + e, r + e, c + 1 - e, r + e], [c + 1 - e, r + e, c + 1 - e, r + 1 - e], [c + 1 - e, r + 1 - e, c + e, r + 1 - e], [c + e, r + 1 - e, c + e, r + e]].map(v => [[v[0], v[1]], [v[2], v[3]]]);
const sight = [...straight, ...pillars.flatMap(p => box(p, 0.02))];
const cover2 = (a, b) => [[0.04, 0.04], [0.96, 0.04], [0.04, 0.96], [0.96, 0.96]].filter(([x, y]) => crosses([a[0] + 0.5, a[1] + 0.5], [b[0] + x, b[1] + y], sight)).length;
const { cols, rows } = raw.map, isPillar = (c, r) => pillars.some(p => p[0] === c && p[1] === r), cells = [];
for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) if (!isPillar(c, r)) cells.push([c, r]);

assert.equal(G.edges.length, straight.length); assert.equal(G.walls.length, pillars.length + 2 * (G.w + G.h) - 4);
let n = 0, none = 0;
for (const a of cells) for (const b of cells) { if (a === b) continue; const l = M.coverAt(sq(...a), { pos: sq(...b) }, W0); assert.equal(l, cover2(a, b), `cover ${a} > ${b}`); n++; if (l === 4) none++; }
assert(none > n / 4 && none < n);

// ---- every step: a wall in the way, or anything solid at the corner a diagonal goes through
let steps = 0, shut = 0;
const near = ([a, b], x, y) => Math.min(a[0], b[0]) <= x && x <= Math.max(a[0], b[0]) && Math.min(a[1], b[1]) <= y && y <= Math.max(a[1], b[1]);   // straight walls only
const step2 = (a, b) => { const [c, r] = b; if (c < 0 || r < 0 || c >= cols || r >= rows || isPillar(c, r)) return true;
  if (a[0] !== c && a[1] !== r) { const x = Math.max(a[0], c), y = Math.max(a[1], r); return isPillar(a[0], r) || isPillar(c, a[1]) || straight.some(w => near(w, x, y)); }
  return straight.some(w => cut([a[0] + 0.5, a[1] + 0.4999], [c + 0.5, r + 0.4999], ...w) || cut([a[0] + 0.4999, a[1] + 0.5], [c + 0.4999, r + 0.5], ...w)); };
for (const a of cells) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { if (!i && !j) continue; const b = [a[0] + i, a[1] + j], v = M.barred(G, sq(...a), sq(...b)); assert.equal(v, step2(a, b), `step ${a} > ${b}`); steps++; if (v) shut++; }

// ---- by hand, from the picture: the nave's west wall is 1 square thick with a gap at G6 and G7
const at = (c, r) => ({ pos: sq(c, r) }), who = (c, r, x = {}) => ({ ...at(c, r), melee: true, side: "pc", speed: 5, ...x });
assert.equal(M.coverOf(at(5, 5), at(8, 5), W0), 0);                               // through the gap
assert.equal(M.coverOf(at(5, 3), at(7, 3), W0), 4);                               // through the wall
assert.equal(M.gap(who(5, 3), who(7, 3), W0) > 2, true);                         // 2 squares off, and a walk round by the gap
const a = who(20, 8), b = who(21, 8), W = { M: { grid: G }, pcs: [a], foes: [b] };   // each side of the nave's east wall
assert(M.adj(a, b) && !M.reaches(a, b, W));                                       // next to each other, and no strike through it
assert(!M.engaged(a, W) && !M.engaged(b, W) && !M.threatens(a, b, W));            // a wall stops Engaged and threatening (Lucas, 2026-12-24)
{ const x = who(5, 5), y = who(6, 5), z = { M: { grid: G }, pcs: [x], foes: [y] }; assert(M.engaged(x, z) && M.threatens(x, y, z)); }   // in the gap: both, as in the open
const p = who(8, 7), o = who(9, 7), WP = { M: { grid: G }, pcs: [p], foes: [o] };
assert.equal(M.force("push", o, p, 3, WP), 1); assert.equal(p.damage, 4);         // pushed 3 to the wall at H: 1 square, then 2 unused x 2 damage
assert.throws(() => M.parseMap(";wall 1 2 3\n###\n#P#\n#N#\n###"), /can't be read/);
{ const doc = M.parseMap(";wall 0 1 1 1 s\n###\n#P#\n#N#\n###"), X = { M: { grid: doc } }; assert.equal(M.coverAt(doc.pcStart[0], { pos: doc.npcStart[0] }, X), 4); assert.equal(M.barred(doc, doc.pcStart[0], doc.npcStart[0]), false); }   // sight only: no Line of Effect, but a creature can walk through

// ---- fights in the chapel: nobody walks through a wall
const lines = text.split("\n"), k0 = lines.findIndex(l => l.startsWith("#")), put = (c, r, ch) => { const i = k0 + r + 1; assert(".PN~".includes(lines[i][c + 1])); lines[i] = lines[i].slice(0, c + 1) + ch + lines[i].slice(c + 2); };
put(6, 6, "."); put(7, 6, "."); for (const c of [2, 3, 4, 5]) for (const r of [5, 6]) if (!isPillar(c, r)) put(c, r, "P"); for (const c of [15, 16, 17, 18]) for (const r of [6, 7]) put(c, r, "N");
Object.assign(S.RULES, S.RULES_BOOK);
const F = S.parseFights(fs.readFileSync(new URL("../fights.txt", import.meta.url), "utf8")), party = F.party.map(f => S.parseSpec(fs.readFileSync(new URL(`../rework/${f}.txt`, import.meta.url), "utf8"), `rework/${f}`));
const map = { ...S.MAP, grid: M.parseMap(lines.join("\n"), "chapel") }, back = q => [q.x !== undefined ? q.x - 1 : q[0] - 1, H - 2 - (q.y !== undefined ? q.y : q[1])];
let walked = 0, fights = 0;
for (const e of F.encounters.filter(x => /^(4 Standards|Elite \+ 2)/.test(x.name))) for (let s = 1; s <= 30; s++) {
  const r = S.fight(party, e.npcs.map(q => S.npcOf(q.role, q.rating, F.level, q)), S.rng(s), { log: true, map, policy: S.POLICIES.plan, npcPolicy: S.planPolicy }); fights++;
  for (const m of r.log) if (m.type === "move" && m.path) for (let i = 1; i < m.path.length; i++) { const u = back(m.path[i - 1]), v = back(m.path[i]); assert(!step2(u, v), `${e.name}, seed ${s}: ${u} > ${v}`); walked++; }
}
assert(walked > 500);
console.log(`thin walls: ok (${n} lines of Cover and ${steps} steps against the second reading, ${none} with no Line of Effect, ${shut} shut; ${fights} fights in the chapel, ${walked} steps walked, none through a wall)`);
