// foundry/tested-by-code.md, n1001-grabbed (v0.1.1): Grabbed ends out of Reach, the holder moves its creature past the Immobilized, and an Advance drags it.
import { mapKit, check, done } from "./_a-map.mjs";
import { fight, table, pause } from "./_b-table.mjs";
const K = await mapKit(); await table();
const M = await K.mod("move"), H = await K.mod("held"), FX = await K.mod("effects"), RQ = await K.mod("rulequery"), PF = await K.mod("moveplan"), MR = await K.mod("moverules"), AR = await K.mod("areafx"), PAY = await K.mod("movepay");
const sq = p => ({ i: Math.floor((p.y + 1) / 100), j: Math.floor((p.x + 1) / 100) });
canvas.grid.measurePath = (pts, { cost } = {}) => {
  let d = 0, c = 0, g = 0, prev = sq(pts[0]);
  for (const q of pts.slice(1).map(sq)) while (prev.i !== q.i || prev.j !== q.j) {
    const n = { i: prev.i + Math.sign(q.i - prev.i), j: prev.j + Math.sign(q.j - prev.j) }, st = n.i !== prev.i && n.j !== prev.j ? (++g % 2 ? 1 : 2) : 1;
    d += st; c += typeof cost === "function" ? cost(prev, n, st, {}) : st; prev = n;
  }
  return { distance: d, cost: c, spaces: d };
};
const dur = K.actor("Durgan (level 1)"), kae = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior");
const d = K.place(dur, 10, 10), k = K.place(kae, 14, 14), o = K.place(orc, 11, 10);
for (const x of [d, k, o]) x.isOwner = true;
d.disposition = k.disposition = 1; o.disposition = -1;
const c = await fight(K, [dur, orc, kae]); M.registerMovement(); H.registerHeld();
globalThis.document = undefined;   // no page: the pick bar takes its first square (the one the creature followed to)
const co = [...c.combatants].find(x => x.actor === dur), f = n => co.getFlag("twod12", n), speed = Number(dur.system.speed?.value ?? dur.system.speed) || 5;
const held = () => RQ.hasCore(orc, "heldInReach"), at = t => `${t.x / 100},${t.y / 100}`;
const grab = () => FX.applyCondition("grabbed", [orc], { until: "endOfEncounter", rounds: 1 }, { actorUuid: dur.uuid, mod: 3 });
const wipe = () => orc.deleteEmbeddedDocuments("ActiveEffect", [...orc.effects].map(e => e.id));
const put = (t, x, y) => { Object.assign(t, { x: x * 100, y: y * 100 }); if (t._source) Object.assign(t._source, { x: x * 100, y: y * 100 }); };
const state = (over = {}) => co.update(Object.fromEntries(Object.entries({ ap: 4, freeMove: 0, moveLeft: 0, evadeMove: 0, diagPar: 0, moveUndo: [], ...over }).map(([a, v]) => ["flags.twod12." + a, v])));
/** One piece of Durgan's drag to a square: the reason it was refused, or "" (then it moved, was paid and its token updated). */
async function drag(x, y) {
  const from = { x: d.x, y: d.y }, to = { x: x * 100, y: y * 100 }, r = canvas.grid.measurePath([from, to], { cost: (a, b, s) => s + H.draggedBy(co).length }), n = K.notes.length;
  const mv = { id: "m", method: "dragging", origin: from, destination: to, passed: { waypoints: [to], distance: r.distance, cost: r.cost }, pending: { waypoints: [], distance: 0, cost: 0 } };
  if (Hooks.call("preMoveToken", d, mv, {}) === false) return JSON.stringify(K.notes.slice(n));
  await d.update({ x: to.x, y: to.y }, {}); await pause(150); return "";
}
// ---- the hold itself
await grab();
check("Durgan holds the orc; Kaela doesn't", held() && H.holds(dur, orc) && !H.holds(kae, orc));
check("the Immobilized it brings keeps the Grab's Action DC (14), which anyone else must beat", M.heldDc(orc) === 14, M.heldDc(orc));
check("a roll of 14 moves it, 13 doesn't", M.heldMoveOutcome({ rolls: true, total: 14, dc: 14 }).moved && !M.heldMoveOutcome({ rolls: true, total: 13, dc: 14 }).moved);
await o.update({ x: 1100, y: 1100 }, { twod12Move: "forced" }); await pause(60);
check("moved to another square within Reach: still held", held());
await o.update({ x: 1300, y: 1000 }, { twod12Move: "forced" }); await pause(60);
check("shoved out of Reach: Grabbed ends, with its Immobilized and Vulnerable", !held() && !RQ.hasCore(orc, "forcedMoveLock") && !orc.effects.size, [...orc.effects].map(e => e.name));
put(d, 10, 10); put(o, 11, 10); await grab(); await state();
check("without Drag, he walks off: refused nothing, 2 squares cost 2", (await drag(8, 10)) === "" && f("ap") === 3 && Number(f("moveLeft")) === speed - 2, [f("ap"), f("moveLeft")]);
check("and the Grab ends", !held());
// ---- Drag
put(d, 10, 10); put(o, 11, 10); await grab(); await state();
let rows = H.heldRows(dur, game.combat, co);
check("his Situational tab offers Drag for the orc", rows.length === 1 && /Orc/.test(rows[0].lead) && rows[0].btns[0].label === "Drag" && !rows[0].btns[0].off, rows);
await H.dragClick(dur, o.id); rows = H.heldRows(dur, game.combat, co);
check("on: it says each square costs 2, and can be turned off", /costs 2/.test(rows[0].text) && rows[0].btns[0].label === "Don't drag" && H.draggedBy(co).length === 1, rows);
check("the ruler and the area price a square 2, Difficult Terrain 3, a second diagonal 3", (() => { const m = M.moverOf(d); return m.drag === 1 && MR.stepCostOf(m, {}, 1, 1, 1) === 2 && MR.stepCostOf(m, {}, 2, 2, 1) === 3 && MR.stepCostOf(m, { zone: true }, 1, 1, 1) === 3 && MR.enterCostOf(m, {}) === 1 && MR.enterCostOf(m, { zone: true }) === 2; })());
let why = await drag(10 - Math.floor(speed / 2) - 1, 10);
check("farther than this Advance reaches: refused, with the price", /each square costs 2/.test(why) && f("ap") === 4, why);
why = await drag(9, 10);
check("1 square: 2 of his Speed, 1 AP; the orc follows beside him, still held", why === "" && f("ap") === 3 && Number(f("moveLeft")) === speed - 2 && at(o) === "10,10" && held(), [why, f("ap"), f("moveLeft"), at(o)]);
check("the rest of the Advance still drags", f("dragging")?.moved === true && H.heldRows(dur, game.combat, co)[0].btns[0].label === "End the drag");
let last = 9; while (f("dragging") && last > 0) { last--; if (await drag(last, 10)) break; }
check(`with too few squares for another (Speed ${speed}), the Advance ends, the drag is off and he still holds the orc`, 10 - last === Math.floor(speed / 2) && !f("dragging") && !(Number(f("moveLeft")) > 0) && held() && f("ap") === 3, [last, f("dragging"), f("moveLeft"), at(o), f("ap")]);
await M.undoLastMove(d.id); await pause(120);
check("Ctrl+Z takes back the last piece: both go back, the drag is on again", d.x === (last + 1) * 100 && at(o) !== "" && Math.abs(o.x - d.x) <= 100 && f("dragging")?.moved === true && held(), [at(d), at(o), f("dragging")]);
await co.update({ "flags.twod12.moveLeft": 0 }); await pause(100);
check("End movement ends the drag too", !f("dragging") && held(), f("dragging"));
// ---- the placing
put(d, 10, 10); put(o, 11, 10); await state(); await H.dragClick(dur, o.id); await state({ moveLeft: 2 }); await co.setFlag("twod12", "dragging", { ids: [o.id], moved: true });
let offered = []; await H.endDrag(co, { pick: async l => { offered = l; return "9,9"; } }); await pause(60);
check("the holder places it: 8 squares around him, the one chosen is taken", offered.length === 8 && at(o) === "9,9" && held(), [offered.length, at(o)]);
K.wall(9, 8, 9, 13); offered = H.placesFor(d.object, o.object);
K.map.walls.length = 0; put(k, 11, 11);
check("not another creature's square", !H.placesFor(d.object, o.object).some(s => s.i === 11 && s.j === 11) && H.placesFor(d.object, o.object).length === 7);
// ---- Hazardous Terrain: a real drag over an [HT] area's square
put(d, 10, 10); put(o, 11, 10); put(k, 14, 14); await state(); await H.dragClick(dur, o.id);
const fire = (...cells) => { const z = { name: "Fire", cells, originDisposition: 1, inside: [{ row: "hazardousTerrain", patterns: ["entering"] }] }; canvas.scene.regions.set("z1", { id: "z1", name: "Fire", parent: canvas.scene, flags: { twod12: { zone: z } }, getFlag: (s, n) => (n === "zone" ? z : undefined) }); AR.forgetAreas(); };
fire("10,9"); check("(the test's fire is an [HT] area)", AR.areasNow().some(x => x.ht && x.name === "Fire"), AR.areasNow());
why = await drag(9, 10);
check("a square of an [HT] area on the way refuses the drag, by its name", /Hazardous Terrain \(Fire\)/.test(why) && f("ap") === 4 && at(o) === "11,10", why);
check("he can't place it in the fire either", !H.placesFor(d.object, o.object).some(x => x.i === 10 && x.j === 9));
fire("10,9", "10,11"); why = await drag(9, 10);
check("unless the creature is already inside that same area", why === "" && held(), why);
canvas.scene.regions.delete("z1"); AR.forgetAreas();
// ---- only an Advance drags
const D = PF && H.dragsNow, on = { dragging: { ids: ["x"] } };
check("an Advance drags; an Evade, a Charge and a Crawl don't", D(on) && !D({ ...on, evadeMove: 2 }) && !D({ ...on, charge: {} }) && !D({ ...on, ignoreTerrain: "dt" }) && D({ ...on, ignoreTerrain: true }));
check("Speed 1 still drags 1 square with a whole Advance", PAY.dragRefusal({ name: "a", names: "b", count: 1, steps: 1, squares: 2, left: 0, speed: 1 }) === "" && PAY.dragRefusal({ name: "a", names: "b", count: 1, steps: 1, squares: 2, left: 1, speed: 5 }) !== "");
// ---- turns
await state({ moveLeft: 3 }); await co.setFlag("twod12", "dragging", { ids: [o.id], moved: true });
c.turn = c.turns.findIndex(x => x !== co); Hooks.callAll("combatTurnChange", c, {}, {}); await pause(80);
check("the turn passes: the drag is off, the hold stays", !f("dragging") && held(), f("dragging"));
check("off his turn he can't start one", H.dragOff(co) === "Not its turn");
await wipe();
done();
