// Run with: node tools/tests/run.mjs t693 (build the packs first)
// v0.1.3 (Effects review R7, R32): a Defense rule about the attacker ("+2 Armor Defense against its origin") is asked with the creature that rolls,
// and a Steadiness rule with the creature that moves it. Steadiness is worked out by the Defenses' loop, but "+1 to every Defense" isn't Steadiness.
import { lab } from "./fxlab.mjs";
const { K, rule, item, put, say, done } = await lab();
const [D, FM] = await Promise.all(["defense", "forcedmove"].map(m => K.mod(m)));
const { readFileSync } = await import("node:fs");
const src = f => readFileSync(new URL(`../../${f}`, import.meta.url), "utf8");
const du = K.actor("Durgan (level 1)"), av = K.actor("Aveline (level 1)"), orc = K.actor("Orc Warrior");
K.place(du, 0, 0); K.place(av, 0, 1); K.place(orc, 1, 0);
const def = (defense, amount, o = {}) => rule("stats", { stat: "defense", defense, amount, countsAs: "bonus", ...o });
const act = a => a.items.find(i => i.type === "action" && i.system.traits?.has?.("strike"));
const weapon = { kind: "weapon" };
const dc = (by, s = weapon) => D.computeDC(act(du), orc, "", s, by);

console.log("--- 1. the roll's Defense");
const base = dc(null).dc;
{
  const e = await put(orc, item("Grudge Ward", { rules: [def("armor", 2, { when: ["user:is:origin"] })] }), { origin: du });
  say("'+2 Armor Defense against its origin': the origin rolls, another creature rolls, nobody yet (the sheet)", [dc(du).dc, dc(av).dc, dc(null).dc, D.defenseBonus(orc, "armor", new Set()).total].map((n, i) => (i < 3 ? n - base : n)), [2, 0, 0, 0]);
  say("the DC's note names it", /\+ 2 Grudge Ward/.test(dc(du).note), true);
  await e.delete();
}
{
  const e = await put(orc, item("Reckless", { rules: [def("every", -3, { when: ["user:is:origin"] })] }), { origin: du });
  const low = { ...weapon, lowest: true };
  say("'−3 to every Defense against its origin', rolls against its lowest Defense: the origin's, another's", [dc(du, low).dc - dc(null, low).dc, dc(av, low).dc - dc(null, low).dc], [-3, 0]);
  await e.delete();
}
{
  const e = await put(orc, item("Dead Ward", { rules: [def("armor", 1, { when: [{ not: "user:bloodied" }] })] }), { origin: du });
  say("'unless the attacker is Bloodied', by a healthy attacker", dc(du).dc - base, 1);
  await du.update({ system: { damage: { bodyLethal: du.system.bdt } } });
  say("by a Bloodied one", [!!du.system.bloodied, dc(du).dc - base], [true, 0]);
  await e.delete();
}
say("the rolls pass their roller (v0.1.34: the fourth, a target whose place was taken)", (src("module/actions.mjs").match(/computeDC\(.*?, actor\)[,;]/g) ?? []).length + (src("module/actions.mjs").match(/ dcAt\(/g) ?? []).length, 5);

console.log("--- 2. Steadiness");
const steady = o => { const s = D.steadinessOf(orc, o); return [s.total - s.base, s.parts.map(p => p.name)]; };
const every = await put(orc, item("Blessing", { rules: [def("every", 1)] })), own = await put(orc, item("Rooted", { rules: [def("steadiness", 1)] }));
say("'+1 to every Defense' and '+1 Steadiness': only the second counts", steady(), [1, ["Rooted"]]);
say("a Defense counts the first", D.defenseBonus(orc, "ward", new Set()).total, 1);
await every.delete(); await own.delete();
const g = await put(orc, item("Braced", { rules: [def("steadiness", 1, { when: ["user:is:origin"] })] }), { origin: du });
say("'+1 Steadiness against its origin': moved by the origin, by another creature, standing", [steady({ user: du }), steady({ user: av }), steady()].map(x => x[0]), [1, 0, 0]);
say("Pushed 3 by its origin, and by another (Steadiness counted)", [FM.steadyValue(3, D.steadinessOf(orc, { user: du }).total), FM.steadyValue(3, D.steadinessOf(orc, { user: av }).total)], [2, 3].map(n => n - Number(orc.system.steadiness)));
say("a Forced Movement passes the mover", src("module/forcedmove.mjs").includes("steadinessOf(target.actor, { user: origin?.actor ?? null })"), true);
await g.delete();
const w = await put(orc, item("Grit", { rules: [def("steadiness", -1, { timesValue: true })], hasValue: true }), { over: { value: 2 } });
say("a penalty of the value (2) still takes it below 0", steady()[0], -2);
await w.delete();
await orc.update({ system: { damage: { bodyLethal: orc.system.bdt } } });
say("Bloodied: no change (v0.1.79)", steady(), [0, []]);
done();
