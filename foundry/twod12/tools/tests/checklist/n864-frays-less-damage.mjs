// foundry/to-test.md, n864-frays-less-damage (v0.0.881, Rev 1): "Frays of Sleep weakens every Strike, and Exhausted works on an NPC". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_witch2.mjs";
const K = await rag();
const B = await K.mod("bonus");
const t = K.actor("Tirza (level 1)"), v = K.version(t, "Frays of Sleep");
const f1 = K.byUuid(v.fx.t1[0].uuid), f2 = K.byUuid(v.fx.t2[0].uuid);
check("Tier 1: Frays of Sleep (2 rounds) and Exhausted 1 (2 rounds); Tier 2: Frays of Sleep (1 round)", f1.system.ends.duration.rounds === 2 && /@Condition\[exhausted\|value:1\|rounds:2\]/.test(v.x1) && f2.system.ends.duration.rounds === 1 && !/exhausted/.test(v.x2), { x1: v.x1, x2: v.x2 });
const orc = K.actor("Orc Warrior"), sp = orc.system.moveSpeed;
await K.put(orc, f1, t);
await K.give(orc, "Exhausted", { value: 1, rounds: 2, origin: t });
const strike = orc.itemTypes.action.find(i => i.system.traits.has("strike") && !i.getFlag("twod12", "basic")) ?? orc.itemTypes.action.find(i => i.system.traits.has("strike"));
const less = B.collectLessDamage(orc, [...strike.system.traits]);
check("every Strike of the orc: Frays of Sleep's 3 less damage (bonus.mjs collectLessDamage)", less.length === 1 && /Frays of Sleep/.test(less[0].effect) && less[0].dice === "3", less);
for (const [label, then] of [["a Tier 2 after a Tier 1", f2], ["another Tier 1", f1]]) {
  await K.put(orc, then, t);
  const n = B.collectLessDamage(orc, [...strike.system.traits]);
  check(`${label}: still 3 less, the same effect doesn't stack`, n.length === 1 && n[0].dice === "3", n);
}
{ const o2 = K.actor("Orc Warrior"); await K.put(o2, f2, t); await K.put(o2, f1, t); const n = B.collectLessDamage(o2, [...strike.system.traits]);
  check("a Tier 1 after a Tier 2: 3 less, for the Tier 1's 2 rounds", n.length === 1 && /2 rounds/.test(n[0].effect), n); }
for (const name of ["Crooked Step", "Stonebind Grit"]) { const Q = await K.mod("rulequery"), k = r => Q.sameKey({ name: `${name} (${r})`, flags: {} });
  check(`${name}'s two lengths are one effect`, k("1 round") === k("2 rounds"), [k("1 round"), k("2 rounds")]); }
check("never below 0 (bonus.mjs lowerDamage: 3 damage, 5 less, leaves 0)", B.lowerDamage([{ total: 3 }], 5)[0].total === 0);
check("Exhausted 1 on the NPC: its Speed is 1 lower", orc.system.exhaustedNow === 1 && orc.system.moveSpeed === sp - 1, { exhausted: orc.system.exhaustedNow, before: sp, now: orc.system.moveSpeed });
const E = await K.mod("effects");
const banes = E.modifierList(orc, new Set(strike.system.traits), []).filter(m => /Exhausted/.test(m.name ?? m.label ?? "") && (m.banes ?? m.bb?.banes ?? 0) >= 1);
if (banes.length) check("Exhausted gives its rolls 1 Bane (effects.mjs modifierList)", true);
else needsEyes("The orc's roll window showing Exhausted's 1 Bane (not read from modifierList here).");
needsEyes("The damage cards listing \"Frays of Sleep (2 rounds): N less damage\" on every Strike, Exhausted's hover text, and Exhausted leaving after 2 rounds.");
done();
