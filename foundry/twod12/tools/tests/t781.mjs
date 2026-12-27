// Run with: node tools/tests/run.mjs t781
// The audit of 2026-12-27, Forced Movement and Hazardous Terrain (X1-003, F1-006, F1-007, F1-008, C2-016): the Collision counts to the square aimed
// at and Resistance lowers it; an area counts as entered when a movement crosses it; a Reposition moves a creature inside the hazard they are in;
// a Relocate with a weapon keeps the creature within the weapon's Range. Real chips, their squares clicked on the map.
import { magicKit, check, done } from "./checklist/_c-magic.mjs";
const K = await magicKit(), I = await K.mod("inline"), AF = await K.mod("areafx"), HA = await K.mod("hands"), R = await K.mod("fxrules"), E = await K.mod("effects"), G = await K.mod("forcedmove");
// a map to draw on that keeps nothing: the pickers draw while they are open; their squares are clicked as in _c-magic.mjs K.clicks
const any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === "then" ? undefined : any), apply: () => any, construct: () => any, set: () => true });
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, innerWidth: 1000, innerHeight: 800 };
const clicks = async (squares, fn) => {
  const old = { document: globalThis.document, PIXI: globalThis.PIXI, on: canvas.stage.on, off: canvas.stage.off, view: canvas.app.view, iface: canvas.interface }, hs = new Set(), wait = ms => new Promise(r => setTimeout(r, ms));
  globalThis.document = any; globalThis.PIXI = any; canvas.app.view = { style: {} }; canvas.interface = any;
  canvas.stage.on = (n, h) => { if (n === "pointerdown") hs.add(h); }; canvas.stage.off = (n, h) => hs.delete(h);
  let over = false; const run = fn().finally(() => { over = true; }), left = [...squares];
  for (let i = 0; i < 400 && !over && left.length; i++) { await wait(5); const h = [...hs].at(-1); if (h) { const [x, y] = left.shift(); h({ button: 0, getLocalPosition: () => ({ x: x * 100 + 50, y: y * 100 + 50 }), target: { tagName: "CANVAS" } }); } }
  try { return await run; } finally { globalThis.document = old.document; globalThis.PIXI = old.PIXI; canvas.stage.on = old.on; canvas.stage.off = old.off; canvas.app.view = old.view; canvas.interface = old.iface; }
};
const kaela = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"), wall = K.actor("Orc Warrior", { name: "In the way" });
K.place(kaela, 2, 5); K.place(orc, 3, 5); K.place(wall, 5, 5);
for (const a of [kaela, orc, wall]) a.token.isOwner = true;   // the mover moves them itself, not through the GM
const c = await K.fight(kaela, orc, wall); await K.round(c, 1);
const at = a => [a.token.x / 100, a.token.y / 100].join(), dmg = a => a.system.damage.bodyLethal, uuid = a => a.token.uuid;
const move = async (chip, who, squares, message = null) => { const was = [dmg(orc), dmg(wall)]; await clicks(squares, () => I.runTierMove(chip, { targets: [{ uuid: uuid(who), name: who.name }], actor: kaela, message })); await K.ash.settle(); return { at: at(orc), dmg: [dmg(orc) - was[0], dmg(wall) - was[1]] }; };
const home = async () => { await orc.token.update({ x: 300, y: 500 }, { twod12Move: "undo" }); await K.ash.settle(); };

console.log("--- the Collision counts to the square aimed at (a creature 2 squares behind)");
const far = await move("@Move[pushed|distance:4]", orc, [[7, 5]]);
check("Pushed 4 aimed 4 away, stopped after 1: 3 each", far.at === "4,5" && far.dmg.join() === "3,3", far); await home();
const near = await move("@Move[pushed|distance:4]", orc, [[5, 5]]);
check("aimed 2 away, at the creature: 1 each (it was 3)", near.at === "4,5" && near.dmg.join() === "1,1", near); await home();
const short = await move("@Move[pushed|distance:4]", orc, [[4, 5]]);
check("aimed at the free square: no damage", short.at === "4,5" && short.dmg.join() === "0,0", short); await home();

console.log("--- Resistance to Blunt lowers a Collision");
const fx = (name, rules) => { const it = new K.MiniItem({ _id: name.replace(/\W/g, "").padEnd(16, "0").slice(0, 16), name, type: "effect", img: "x.svg", system: { rules }, flags: {} }); it.prepare(); game.items.set(it.id, it); return it; };
await E.createEffect(orc, fx("HB Padded", [{ id: "r1", ruleType: "stats", stat: "resistance", subtype: "Bl", amount: 1 }]));
const res = await move("@Move[pushed|distance:4]", orc, [[7, 5]]);
check("3 each: the one with Resistance 1 takes 2, the other 3", res.dmg.join() === "2,3", res); await home();
for (const e of [...orc.effects]) await e.delete();

console.log("--- an [HT] area crossed in one movement");
const area = (key, cells) => ({ key, cells: new Set(cells) }), step = (...l) => l.map(([i, j]) => [{ i, j }]);
check("from outside through it to the other side: entered", AF.crossesInto(area("a", ["0,2"]), step([0, 1], [0, 2], [0, 3])));
check("beside it: not", !AF.crossesInto(area("a", ["0,2"]), step([1, 1], [1, 2], [1, 3])));
check("inside all along: not entered again", !AF.crossesInto(area("a", ["0,1", "0,2"]), step([0, 1], [0, 2]), true));
check("out of it and in again: entered", AF.crossesInto(area("a", ["0,1", "0,3"]), step([0, 1], [0, 2], [0, 3]), true));
const zone = async (id, x, pattern) => {
  const z = { name: id, originUuid: kaela.uuid, inside: [{ row: "hazardousTerrain", affects: "everyone", patterns: pattern, damage: [{ dice: "2", pool: "B", subtype: "Fi" }], appearHandled: true }], area: "setHere", ends: {}, adHoc: true, cells: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `${i},${x}`) };
  const [r] = await K.scene.createEmbeddedDocuments("Region", [{ name: id, shapes: [], flags: { twod12: { zone: z } } }]);
  AF.forgetAreas(); return r;
};
const hits = async fn => { const n = K.messages.length; await fn(); await K.ash.settle(); return K.messages.slice(n).filter(m => m.getFlag("twod12", "ccDmg")).map(m => m.getFlag("twod12", "ccDmg").name); };
const fire = await zone("HB Fire", 10, ["entering"]);
await orc.token.update({ x: 900, y: 500 }); await K.round(c, 2);
let h = await hits(() => K.ash.move(orc, 12, 5)); check("Advance from one side to the other of a wall of fire: hit once", h.length === 1, h);
h = await hits(() => K.ash.move(orc, 9, 5)); check("back through it in the same turn-cycle: not again", h.length === 0, h);
await K.round(c, 4); await orc.token.update({ x: 1100, y: 500 });
h = await hits(() => K.ash.move(orc, 11, 8)); check("along it, outside: not", h.length === 0, h);
{ // a path that goes around nothing: Foundry's waypoints are followed, not the straight line between its ends
  const t = orc.token, go = async (from, via, to, operation = {}) => { await t.update({ x: to[0] * 100, y: to[1] * 100 }); const p = ([x, y]) => ({ x: x * 100, y: y * 100 }); Hooks.callAll("moveToken", t, { origin: p(from), destination: p(to), passed: { waypoints: [...via, to].map(p) }, pending: { waypoints: [] }, method: "api" }, operation, game.user); };
  h = await hits(() => go([11, 8], [[10, 7]], [11, 6])); check("a path whose corner is in the area: hit", h.length === 1, h);
  await K.round(c, 6); await fire.delete?.(); await K.scene.deleteEmbeddedDocuments("Region", [fire.id]);
  const steam = await zone("HB Steam", 10, ["movement"]); await t.update({ x: 1000, y: 200 });
  h = await hits(() => go([10, 2], [], [10, 3], { twod12Move: "forced" })); check("Movement: a Push inside the area: hit", h.length === 1, h);
  await K.round(c, 8);
  h = await hits(() => go([10, 3], [], [10, 4], { twod12Move: "forced", twod12Reposition: true })); check("a Reposition inside it: none of its patterns", h.length === 0, h);
  const cell = (j, i) => [{ i, j }];
  await zone("HB Second", 9, ["entering"]);
  check("a Reposition's squares: one more of the area it is in, yes; the second area, no; from outside, no", !AF.hazardIn(cell(10, 5), K.scene, cell(10, 4)) && AF.hazardIn(cell(9, 4), K.scene, cell(10, 4)) && AF.hazardIn(cell(10, 5), K.scene, cell(11, 5)) && AF.hazardIn(cell(10, 5), K.scene));
  h = await hits(() => (async () => { await t.update({ x: 1000, y: 400 }); kaela.token.x = 1100; kaela.token.y = 400; await move("@Move[reposition|distance:1|reach:yes]", orc, [[10, 5], [10, 5]]); })());
  check("a real Reposition moves it there, with no hit", at(orc) === "10,5" && h.length === 0, { at: at(orc), h });
}

console.log("--- Relocate with a weapon of Range 2");
{
  const own = (name, system, flags = {}) => { const it = new K.MiniItem({ _id: name.replace(/\W/g, "").padEnd(16, "0").slice(0, 16), name, type: "weapon", img: "x.svg", system, flags }, { parent: kaela }); kaela.items.set(it.id, it); kaela.prepare(); return it; };
  const rel = K.own(kaela, "Relocate", "action"), shove = K.own(kaela, "Shove", "action");
  check("with no such weapon: her Reach", HA.reachWith(kaela, rel) === 1);
  const w = own("HB Long Hook", { traits: ["melee", "relocate"], range: "2", wielded: true, hands: 2 });
  check("Range 2 and Relocate: 2; for a Shove, its own Reach", HA.reachWith(kaela, rel) === 2 && HA.reachWith(kaela, shove) === 1, { rel: HA.reachWith(kaela, rel), shove: HA.reachWith(kaela, shove) });
  await w.update({ "system.wielded": false }); kaela.prepare(); check("put away: her Reach", HA.reachWith(kaela, rel) === 1); await w.update({ "system.wielded": true }); kaela.prepare();
  await K.scene.deleteEmbeddedDocuments("Region", [...K.scene.regions].map(r => r.id)); AF.forgetAreas();
  Object.assign(kaela.token, { x: 200, y: 500 }); await orc.token.update({ x: 400, y: 500 }); await wall.token.update({ x: 1500, y: 100 });
  const msg = item => ({ id: "m", getFlag: (s, k) => (k === "action" ? { itemId: item.id } : null) });
  const side = await move("@Move[reposition|distance:1|reach:yes]", orc, [[4, 4], [4, 4]], msg(rel)); check("2 squares away, moved sideways, still 2 away", side.at === "4,4", side);
  await orc.token.update({ x: 400, y: 500 });
  const no = await Promise.race([move("@Move[reposition|distance:1|reach:yes]", orc, [[4, 4]], msg(shove)), new Promise(r => setTimeout(() => r({ at: at(orc), open: true }), 600))]); check("another Action: her Reach 1 refuses that square", no.at === "4,5" && no.open === true, no);
}
done();
