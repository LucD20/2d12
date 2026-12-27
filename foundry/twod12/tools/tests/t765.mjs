// Run with: node tools/tests/run.mjs t765 (build the packs first)
// v0.1.21 (the rulebook audit; Chapter 4): the Check of a Dying creature has its Boons and Banes and is never Doomed (F1-009); a hit on a fallen creature is
// one roll on the Table (R1-005); Down and Unconscious, it wakes after 1 hour with 1 Health left, and nothing heals by the hour (R1-002).
import { orderTable } from "./_order-table.mjs";
const L = await orderTable(), { K, table, item, rule, put, until: turn, say, done, pause } = L;
const D = await K.mod("down"), SL = await K.mod("sleep"), CC = await K.mod("ccdamage");
D.registerDownHooks();
game.user.isActiveGM = true; K.setting("autoExhaustion", false); globalThis.__twod12Pick = () => null;
const cards = re => K.messages.filter(m => re.test(K.text(m.content))), st = (a, s, on = true) => a.toggleStatusEffect(s, { active: on });
const HOUR = 3600;

console.log("--- the Check");
{
  const t = await table({ A: ["pc", 20], x: ["foe", 10] }), a = t.A.actor;
  await K.give(a, "Exhausted", { value: 2 }); await put(a, item("Lab Doom", { rules: [rule("rolls", { whoseRolls: "theirs", boonsAndBanes: { doomed: true } })] }), { origin: t.x.actor });
  await a.update({ "system.damage.bodyLethal": a.system.pool + 5 }); await pause(120);
  say("Dying", [a.system.atZero, a.statuses.has("dying")], [true, true]);
  const rolls = [], Roll0 = globalThis.Roll; globalThis.Roll = class extends Roll0 { constructor(f) { super(f); rolls.push(String(f)); } };
  const M = await K.mod("roll"), n = K.messages.length; await D.endOfTurn(a); await pause(50); globalThis.Roll = Roll0;
  const card = K.messages.slice(n).map(m => K.text(m.content)).join(" ");
  say("2 Banes from Exhausted 2, two dice (a Doomed Check has three)", [/−2 Boons and Banes −2 Exhausted/.test(card), rolls.filter(f => /d12/.test(f) && !/2d12/.test(f)).length, /Doomed/.test(card)], [true, 2, false]);
}
{
  // a player's client rolls it: the GM's goes on with the turn's end once it says so
  const t = await table({ A: ["pc", 20], x: ["foe", 10] }), a = t.A.actor; await st(a, "dying"); await pause(40);
  const player = { id: "p1", active: true, isGM: false }, find = game.users.find; game.users.find = f => [player, game.user].find(f);
  const n = cards(/Body Check/).length, key = `${t.c.id}:1:${t.A.id}`; await t.c.nextTurn();
  say("a player's Check: the GM rolls nothing, and A's AP wait", [cards(/Body Check/).length - n, t.A.getFlag("twod12", "apRegained") ?? ""], [0, ""]);
  await (await K.mod("socket")).dispatchSocketMessage({ type: "downChecked", key }); await pause(40);
  say("told it is over: the AP come back", t.A.getFlag("twod12", "apRegained"), `1:${t.A.id}`); game.users.find = find;
}
console.log("--- a hit on a fallen creature");
{
  const t = await table({ A: ["pc", 20], x: ["foe", 10] }), a = t.A.actor, tables = () => cards(/(Dying|Shattered) Table/).length;
  await a.update({ "system.damage.bodyNonlethal": a.system.pool }); await pause(100);
  say("Unconscious from Nonlethal damage", [a.statuses.has("unconscious"), a.statuses.has("dying")], [true, false]);
  let n = tables(); await a.update({ "system.damage.bodyNonlethal": a.system.pool + 3 }); await pause(100);
  say("hit: Dying, one roll, still Unconscious", [tables() - n, a.statuses.has("dying"), a.statuses.has("unconscious")], [1, true, true]);
  n = tables(); await a.update({ "system.damage.bodyNonlethal": a.system.pool + 6 }); await pause(100);
  say("hit again in the same encounter: one roll more", [tables() - n, a.statuses.has("unconscious")], [1, true]);
}
console.log("--- an hour");
{
  const dmg = (o = {}) => ({ bodyNonlethal: 0, mindNonlethal: 0, bodyLethal: 0, mindLethal: 0, ...o });
  say("40 of 30, Vigor", SL.wakeDamage({ pool: 30, damage: dmg({ bodyNonlethal: 20, bodyLethal: 5, mindLethal: 15 }) }, "B"), { damage: { bodyNonlethal: 9, bodyLethal: 5, mindNonlethal: 0, mindLethal: 15 }, healed: 11 });
  say("Resolve, not enough of it: the rest from Vigor", SL.wakeDamage({ pool: 30, damage: dmg({ bodyLethal: 36, mindNonlethal: 4 }) }, "M"), { damage: { mindNonlethal: 0, mindLethal: 0, bodyNonlethal: 0, bodyLethal: 29 }, healed: 11 });
}
const clock = async t => { game.time.worldTime = t; await SL.clockTick(t); await pause(60); };
{
  game.combat = null; const a = K.actor("Durgan (level 1)"), pool = a.system.pool; game.time.worldTime = 1000;
  await a.update({ "system.damage.bodyNonlethal": pool, "system.damage.mindNonlethal": 3 }); await pause(120);
  say("Down and Unconscious", SL.outCold(a), true);
  await clock(1000 + HOUR - 10); say("59 minutes: nothing healed", [a.system.totalDamage, a.statuses.has("unconscious")], [pool + 3, true]);
  const doc = globalThis.document; delete globalThis.document;   // no page: the question takes its first answer, Vigor damage
  await clock(1000 + HOUR); globalThis.document = doc; say("1 hour: awake with 1 Health left", [a.system.hpLeft, a.statuses.has("unconscious"), a.system.damage.mindNonlethal], [1, false, 3]);
  await clock(1000 + 5 * HOUR); say("and no more", a.system.hpLeft, 1);
}
{
  const a = K.actor("Durgan (level 1)"), pool = a.system.pool; game.time.worldTime = 0;
  await a.update({ "system.damage.bodyNonlethal": 5 }); await st(a, "unconscious"); await pause(40); await clock(8 * HOUR);
  say("asleep, not Down: nothing heals by the hour, and it sleeps on", [a.system.totalDamage, a.statuses.has("unconscious")], [5, true]);
  await a.update({ "system.damage.bodyNonlethal": pool }); await pause(60); await clock(8.5 * HOUR);
  say("brought Down asleep: its hour begins then", a.statuses.has("unconscious"), true); await clock(9 * HOUR); say("and ends", a.statuses.has("unconscious"), false);
}
{
  const a = K.actor("Durgan (level 1)"); game.time.worldTime = 0; await a.update({ "system.damage.bodyLethal": a.system.pool }); await pause(60); await st(a, "unconscious"); await pause(40);
  await clock(3 * HOUR); say("Dying: no hour", [a.statuses.has("dying"), a.statuses.has("unconscious")], [true, true]);
  await st(a, "dying", false); await pause(40); await clock(3.5 * HOUR); say("stabilized: counted from there", a.statuses.has("unconscious"), true); await clock(4 * HOUR); say("then it wakes", a.statuses.has("unconscious"), false);
}
done();
