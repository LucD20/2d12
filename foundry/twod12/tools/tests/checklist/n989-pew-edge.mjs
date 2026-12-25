// foundry/tested-by-code.md, n989-pew-edge (v0.0.989): a move over the edge of a Difficult Terrain region costs what the ruler reads, and is never sent around a corner (Lucas's fights, 2026-12-25).
import { mapKit, check, done } from "./_a-map.mjs";
import { fight, table, pause } from "./_b-table.mjs";
const K = await mapKit(); await table();
const M = await K.mod("move"), MP = await K.mod("movepay");
const sq = p => ({ i: Math.floor(p.y / 100), j: Math.floor(p.x / 100) });
const pew = { document: { id: "r", behaviors: [{ type: "modifyMovementCost", disabled: false }], elevation: { bottom: null, top: null }, testPoint: p => p.x > 800 && p.x < 1200 && p.y > 700 && p.y < 900 } };
Object.defineProperty(canvas, "regions", { configurable: true, value: { placeables: [pew] } });
const inPew = (x, y) => pew.document.testPoint({ x: x + 50, y: y + 50 });
// Foundry's measure with its 1-2-1 diagonals and the pews' cost
canvas.grid.measurePath = (pts, { cost } = {}) => {
  let d = 0, c = 0, g = 0, prev = sq(pts[0]);
  for (const q of pts.slice(1).map(sq)) while (prev.i !== q.i || prev.j !== q.j) {
    const n = { i: prev.i + Math.sign(q.i - prev.i), j: prev.j + Math.sign(q.j - prev.j) }, st = n.i !== prev.i && n.j !== prev.j ? (++g % 2 ? 1 : 2) : 1;
    d += st; c += typeof cost === "function" ? cost(prev, n, st, {}) : st; prev = n;
  }
  return { distance: d, cost: c, spaces: d };
};
const tob = K.actor("Tobin (level 1)"), kae = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior");
// the log's squares: a letter's column (H = 7) and a row from 1
const at = s => ({ x: (s.charCodeAt(0) - 65) * 100, y: (Number(s.slice(1)) - 1) * 100 });
const t = K.place(tob, 9, 10), k = K.place(kae, 7, 7), o = K.place(orc, 8, 6);
t.disposition = k.disposition = 1; o.disposition = -1;
const c = await fight(K, [tob, kae, orc]); M.registerMovement();
const cb = a => [...c.combatants].find(x => x.actor === a);
/** Foundry's points for a straight piece: one just before and one just after each pew edge it crosses (marked or not), then its end. */
function points(a, b, mark) {
  const out = [], N = 400; let was = inPew(a.x, a.y);
  for (let n = 1; n <= N; n++) {
    const f = n / N, x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f, now = inPew(x, y);
    if (now !== was) { const g = (n - 1) / N; for (const h of [g, f]) out.push({ x: Math.round(a.x + (b.x - a.x) * h), y: Math.round(a.y + (b.y - a.y) * h), ...(mark ? { intermediate: true } : {}) }); }
    was = now;
  }
  return [...out, { ...b, intermediate: false }];
}
/** One drag in its pieces (the turns of its route): what it charged, AP and squares left, or why it was refused. */
async function drag(who, doc, squares, { ap = 4, mark = true } = {}) {
  const co = cb(who), s = squares.map(at); Object.assign(doc, s[0]); if (doc._source) Object.assign(doc._source, s[0]);
  await c.update?.({ turn: c.turns.indexOf(co) });
  await co.update(Object.fromEntries(Object.entries({ ap, freeMove: 0, moveLeft: 0, evadeMove: 0, diagPar: 0, moveUndo: [] }).map(([key, v]) => ["flags.twod12." + key, v])));
  let extra = 0;
  for (let n = 1; n < s.length; n++) {
    const wps = points(s[n - 1], s[n], mark), r = canvas.grid.measurePath([s[n - 1], s[n]]); extra += wps.length - 1;
    const mv = { id: "m", method: "dragging", origin: { ...s[n - 1] }, destination: { ...s[n] }, passed: { waypoints: wps, distance: r.distance, cost: r.cost }, pending: { waypoints: s.slice(n + 1), distance: 0, cost: 0 } };
    const notes = K.notes.length;
    if (Hooks.call("preMoveToken", doc, mv, {}) === false) return { refused: String(JSON.stringify(K.notes.slice(notes))).slice(0, 160), extra };
    Object.assign(doc, s[n]); await pause(40);
  }
  await pause(80);
  const f = x => Number(co.getFlag("twod12", x)) || 0;
  return { ap: f("ap"), left: f("moveLeft") + f("freeMove"), extra };
}
for (const mark of [true, false]) {
  const say = mark ? "" : " (points without Foundry's mark)";
  const a = await drag(tob, t, ["J11", "H9", "I8"], { mark });
  check(`Tobin J11, H9, I8 (a pew): 5 squares, one Advance${say}`, a.extra > 0 && a.ap === 3 && a.left === 0, a);
  const b = await drag(tob, t, ["I8", "H9", "J11"], { mark });
  check(`and back: 1, then 2 + 1: 4 squares, one Advance${say}`, b.extra > 0 && b.ap === 3 && b.left === 1, b);
  const d = await drag(orc, o, ["I8", "H9"], { mark });
  check(`the orc's diagonal beside Kaela goes through, for 1${say}`, d.extra > 0 && d.ap === 3 && d.left === 4, d);
  const v = await drag(tob, t, ["J11", "K9"], { mark });
  check(`J11 to K9, over the pews' edge: 3 (Aveline's was charged 5)${say}`, v.extra > 0 && v.ap === 3 && v.left === 2, v);
  const e = await drag(tob, t, ["H7", "I7", "K7"], { mark });
  check(`a move that meets no pew is priced as before${say}`, e.extra === 0 && e.ap === 3 && e.left === 2, e);
}
const thru = await drag(orc, o, ["I8", "G8"]);
check("a line that really crosses Kaela is still refused", /Kaela/.test(thru.refused ?? ""), thru);
const legOf = (wps, o0 = { x: 700, y: 800 }, d0 = { x: 800, y: 700 }) => JSON.stringify(MP.movedLeg({ origin: o0, destination: d0, passed: { waypoints: wps } }).via);
check("a point the mover chose stays, a token off the squares keeps its own", legOf([{ x: 700, y: 700 }, { x: 800, y: 700 }]) === '[{"x":700,"y":700},{"x":800,"y":700}]' && legOf([{ x: 733, y: 760 }, { x: 812, y: 731 }], { x: 700, y: 800 }, { x: 812, y: 731 }) === '[{"x":733,"y":760},{"x":812,"y":731}]');
done();
