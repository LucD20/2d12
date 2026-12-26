// Run with: node tools/tests/run.mjs t691 (build the packs first)
// v0.1.FX (Effects review C11, R13, R34): Speed is worked out once, for the number and for its breakdown (the parts add up to it), and a Speed rule's
// formula reads the names every other number reads. The book, Chapter 2, Stacking: "**At most 4 on one value.** After the name limits, bonuses and
// penalties to a Defense, your Speed or your Steadiness change it by at most 4 either way"; "Item bonuses add up to +2 on one value, as any name
// does, and don't count in the 4." Chapter 3, Changes to your Speed: "Add every increase to your Speed first."
import { lab } from "./fxlab.mjs";
const { K, rule, item, put, say, done } = await lab();
const SB = await K.mod("statbreak");
const du = K.actor("Durgan (level 1)"), orc = K.actor("Orc Warrior"), kaela = K.actor("Kaela (level 1)");
K.place(du, 0, 0); K.place(orc, 1, 0); K.place(kaela, 2, 0);
const sp = (amount, o = {}) => rule("stats", { stat: "speed", amount, countsAs: "bonus", ...o });
/** `a` at Speed 6 (its folk's or its stat block's) with these homebrew Effects: [Speed shown, what the breakdown's parts add up to, the parts]. */
const base = a => Number(a.system.speed);
const read = a => {
  a.prepare();
  const b = SB.statBreakdowns(a).speed, sets = b.rows.filter(r => r.set !== undefined).map(r => r.set);
  const sum = b.rows.filter(r => r.set === undefined).reduce((n, r) => n + r.val, 0);
  return { shown: b.total, sum: Math.min(sum, ...sets), rows: b.rows.map(r => `${r.label} ${r.set !== undefined ? `= ${r.set}` : r.val}`).join(", ") };
};
const speed = async (label, a, list, want) => {
  const on = [];
  for (const [name, rules, o] of list) on.push(await put(a, item(name, { rules: [rules].flat(), hasValue: !!o?.over }), o ?? {}));
  const r = read(a);
  say(label, r.shown, want);
  if (r.sum !== r.shown) say(`  its breakdown adds up to it (${r.rows})`, r.sum, r.shown); else console.log(`     ${r.rows}`);
  for (const e of on) await e.delete();
};
orc.updateSource?.({ system: { speed: 6 } }); if (base(orc) !== 6) await orc.update({ system: { speed: 6 } });
say("the orc's Speed", base(orc), 6);

console.log("--- 1. a formula's names");
await speed("'Speed +@value', an Effect of value 2", orc, [["Haste", sp("@value"), { over: { value: 2 } }]], 8);
await speed("'Speed +@origin.pow', given by Kaela", orc, [["Gift", sp("@origin.pow", { countsAs: "increase" }), { origin: kaela }]], 6 + kaela.system.powerMod);
await speed("'Speed +body' reads the bearer's Body", orc, [["Stride", sp("body")]], 6 + Math.min(4, Number(orc.system.attributes.body)));
await speed("'Speed +arms' on a PC reads its Arms Modifier", du, [["Drill", sp("weapon")]], du.system.moveSpeed + du.system.weaponMod);
await speed("the same on an NPC", orc, [["Drill", sp("weapon")]], 6 + orc.system.weaponMod);
await speed("'Speed +2 * has(Buff Coat)', without one", orc, [["Coat", sp("2 * has(Buff Coat)")]], 6);
await speed("'Speed becomes half', written with the bearer's own Speed", orc, [["Slow", sp("floor(@self.speed / 2)", { countsAs: "setTo" })]], 3);

console.log("--- 2. a penalty's minimum");
await speed("'−5 Speed (minimum 3)' as a penalty", orc, [["Mud", sp(-5, { minimum: 3 })]], 3);
await speed("the same as a reduction", orc, [["Mud", sp(-5, { minimum: 3, countsAs: "increase" })]], 3);
await speed("two penalties, each with its own minimum: −2 (minimum 5) and −2 (minimum 3)", orc, [["Mud", sp(-2, { minimum: 5 })], ["Tar", sp(-2, { minimum: 3 })]], 3);

console.log("--- 3. at most 4 on one value; an Item bonus isn't counted in it");
await speed("+4 and +2 (Item)", orc, [["Wind", sp(4)], ["Boots", sp(2, { named: "item" })]], 12);
await speed("+6 alone", orc, [["Wind", sp(6)]], 10);
await speed("+6 and −3: one total, +3", orc, [["Wind", sp(6)], ["Weight", sp(-3)]], 9);
await speed("+2 and −8: one total, at most −4", orc, [["Wind", sp(2)], ["Weight", sp(-8)]], 2);
await speed("−2 (Support) twice: a name to 2", orc, [["A", sp(-2, { named: "support" })], ["B", sp(-2, { named: "support" })]], 4);
await speed("an increase isn't counted: increase 5 and +4", orc, [["Beast form", sp(5, { countsAs: "increase" })], ["Wind", sp(4)]], 15);

console.log("--- 4. the order stays: increases and bonuses first, then the lower of the reduced and the halved");
const half = ["Hindered lab", sp("floor(speed/2)", { countsAs: "setTo" })];
await speed("+2, −1 and halved: 8 halved is 4, 8 − 1 is 7", orc, [["Wind", sp(2)], ["Bulk", sp(-1)], half], 4);
await speed("−4 and halved: 6 − 4 is 2, 6 halved is 3", orc, [["Weight", sp(-4)], half], 2);

console.log("--- 5. Exhausted and Strained stand in the breakdown");
await orc.update({ system: { damage: { mindNonlethal: orc.system.mdt } } });
say("the orc is Strained", !!orc.system.strained, true);
await speed("Strained: −1", orc, [], 5);
await speed("Strained, 'at most 1': the minimum of 1", orc, [["Net", sp(-5, { countsAs: "increase" })]], 1);
done();
