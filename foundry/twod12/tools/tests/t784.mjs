// Run with: node tools/tests/run.mjs t784
// The audit of 2026-12-27 (book, Chapter 3): R2-013, the diagonal between two enemies is blocked only when neither space can be passed (a Bloodied
// enemy's can, unless its space blocks even then); R2-003, a movement stopped in another creature's square goes back to the last square of its path
// where it could have ended; X1-001 (Chapter 2), a Setup's movement you must make, disrupted: the whole Action is; any other lets the rest happen.
import { magicKit, check, done, aim, use } from "./checklist/_c-magic.mjs";
const K = await magicKit(), M = await K.mod("move"), MO = await K.mod("moment"), S = await K.mod("setup"), MS = await K.mod("movestate"), CB = await K.mod("combat");
const kaela = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"), wolf = K.actor("Wolf"), durgan = K.actor("Durgan (level 1)");
const half = async (a, on) => { await a.update({ "system.damage.bodyLethal": on ? a.system.bdt : 0 }); a.prepare(); };
K.place(kaela, 5, 5); K.place(orc, 6, 5); K.place(wolf, 5, 4); K.place(durgan, 1, 1); for (const a of [kaela, orc, wolf, durgan]) a.token.isOwner = true;
console.log("--- the diagonal between two enemies");
const at = (c, r) => ({ x: c * 100, y: r * 100 });
const diag = () => ({ drag: M.creaturesOnPath(kaela.token, [at(5, 5), at(6, 4)]).cornerBlock, charge: !!M.chargeSquareProblem(kaela.token, { i: 5, j: 5 }, { i: 4, j: 6 }), area: !!M.moveRulesFor(kaela.token.object, null, { i: 5, j: 5 }).blocked({ i: 5, j: 5 }, { i: 4, j: 6 }) });
const all = v => JSON.stringify(diag()) === JSON.stringify({ drag: v ? 1 : 0, charge: v, area: v });
check("both hold their space: blocked, on a drag, a Charge and the area", all(true), diag());
await half(orc, true); check("one is Bloodied: open on all three", all(false), diag());
orc.items.set?.("wall", { id: "wall", name: "Wall", type: "talent", system: { rules: [{ ruleType: "limits", spaceBlocksEnemies: true }] }, getFlag: () => undefined, effects: [] });
check("one is Bloodied but no enemy passes its space: blocked", all(true), diag());
orc.items.delete?.("wall"); await half(orc, false);

console.log("--- stopped in another creature's square");
const c = await K.fight(kaela, orc, wolf, durgan); K.ash.turnOf(kaela);
const cb = CB.combatantOf(kaela, c), path = [2, 3, 4, 5, 6].map(x => ({ ...at(x, 8), w: 100, h: 100 }));
await durgan.token.update(at(4, 8), { twod12Move: "undo" }); await wolf.token.update(at(9, 9), { twod12Move: "undo" });
const stop = async (idx, more = {}) => { await kaela.token.update(at(6, 8), { twod12Move: "undo" }); await cb.setFlag("twod12", "freeMove", 2); await MO.disruptMove({ base: { back: { tokenUuid: kaela.token.uuid, x: path[idx].x, y: path[idx].y, combatantId: cb.id }, path, ...more } }, { name: "Not One Step" }); return [kaela.token.x / 100, cb.getFlag("twod12", "freeMove")]; };
const is = (r, x) => r[0] === x && r[1] === 0;
let r = await stop(3); check("stopped in a free square: it ends there", is(r, 5), r);
r = await stop(2); check("stopped in an ally's square: the square before", is(r, 3), r);
await wolf.token.update(at(3, 8), { twod12Move: "undo" }); r = await stop(2); check("two creatures in a row: the one before both, where it started", is(r, 2), r);
await wolf.token.update(at(9, 9), { twod12Move: "undo" }); durgan.token.object.combatant = { defeated: true }; r = await stop(2); check("a dead creature's square: it ends there", is(r, 4), r); durgan.token.object.combatant = null;

console.log("--- a Setup's movement, disrupted");
const setup = must => ({ name: "Shot", system: { setup: `You ${must ? "must " : ""}@Move[advance|distance:2${must ? "|must:yes" : ""}]{Advance 2}.` } });
const run = (must, { hit = false, granted = true, stuck = false, pick = "go" } = {}) => { let n = 0; return S.runSetup(kaela, setup(must), kaela.token.object, { handleMove: async () => granted, finish: async () => {}, dialog: async () => { if (hit) n++; return pick; }, setLog: () => {}, stops: () => n, stuck: async () => stuck }); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
r = await run(true); check("must, made: the Action goes on", same(r, { ok: true, done: true }), r);
r = await run(true, { hit: true }); check("must, disrupted: the Action is", same(r, { ok: false, done: true, disrupted: true }), r);
r = await run(true, { hit: true, pick: "cancel" }); check("must, disrupted, then Cancel: still disrupted (its cost stays spent)", r.disrupted === true, r);
r = await run(true, { granted: false, stuck: true }); check("must, and it can't move: disrupted", r.disrupted === true, r);
r = await run(false, { hit: true }); check("a Setup it can skip, disrupted: the rest happens", same(r, { ok: true, done: true }), r);
r = await run(false, { granted: false, stuck: true }); check("a Setup it can skip, and it can't move: the rest happens", same(r, { ok: true, done: false }), r);

console.log("--- the whole Action, in a fight");
await kaela.token.update(at(2, 8), { twod12Move: "undo" }); await orc.token.update(at(3, 8), { twod12Move: "undo" });
const strike = K.own(kaela, "Gap Thrust", "action");
const real = document.createElement; globalThis.__twod12Hud = { hudAskSlot: () => ({ append() {}, classList: { contains: () => false } }), hudAsking() {} };
/** The Setup's bar: its Continue is pressed once the movement was disrupted (or not). */
const bars = hit => { document.createElement = (...a) => { const el = real.apply(document, a); return new Proxy(el, { get: (t, k) => k === "querySelector" ? q => ({ addEventListener: async (_, f) => { if (q !== ".lb-go") return; if (hit) await MO.disruptMove({ base: { back: { tokenUuid: kaela.token.uuid, x: 200, y: 800, combatantId: cb.id }, path } }, { name: "Not One Step" }); f({ preventDefault() {} }); } }) : typeof t[k] === "function" ? t[k].bind(t) : t[k], set: (t, k, v) => { t[k] = v; return true; } }); }; };
for (const [label, must, hit] of [["must, disrupted", true, true], ["must, made", true, false], ["not a must, disrupted", false, true]]) {
  strike.system.setup = setup(must).system.setup; await K.round(c, c.round + 1); K.ash.turnOf(kaela); await CB.setAP(cb, 4); await kaela.setFlag("twod12", "usage", {});
  aim(kaela, orc); bars(hit); const u = await use(K, kaela, strike, { tier: 2 }); document.createElement = real; await K.ash.settle();
  const rolled = u.msgs.some(m => m.getFlag("twod12", "action")), said = u.msgs.some(m => /is disrupted/.test(K.text(m.content)) && !/movement is disrupted/.test(K.text(m.content)));
  check(`${label}: ${must && hit ? "no roll, a card that says so" : "the roll"}; its AP and its use are spent`, rolled === !(must && hit) && said === (must && hit) && CB.getAP(cb) < 4 && !!kaela.getFlag("twod12", "usage")?.roundAt?.[strike.id], { rolled, said, ap: CB.getAP(cb), use: kaela.getFlag("twod12", "usage") });
}
done();
