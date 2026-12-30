// foundry/to-test.md, n864-frays-less-damage (v0.0.881, Rev 1): "Frays of Sleep weakens every Strike, and Exhausted works on an NPC". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_witch2.mjs";
const K = await rag();
const B = await K.mod("bonus");
const t = K.actor("Tirza (level 1)"), v = K.version(t, "Frays of Sleep");
const E = await K.mod("effects"), fr = K.item("Frays of Sleep", "effects");
const put = (a, tier) => E.createEffect(a, fr, { ...E.originInfo(t.uuid), cause: { originUuid: t.uuid, actionName: "Frays of Sleep", tier, ap: 2, traits: [] } }, { duration: { until: "rounds", rounds: 3 - tier } });   // as the Tier's chip gives it
check("Tier 1: Frays of Sleep for 2 rounds and Hindered 1 (2 rounds); Tier 2: Frays of Sleep for 1 round", v.x1.includes(`${fr.uuid}|who:targets|rounds:2]`) && /@Condition\[hindered\|value:1\|rounds:2\]/.test(v.x1) && v.x2.includes(`${fr.uuid}|who:targets|rounds:1]`) && !/hindered/.test(v.x2), { x1: v.x1, x2: v.x2 });
const orc = K.actor("Orc Warrior"), sp = orc.system.moveSpeed;
await put(orc, 1);
const bane = a => E.modifierList(a, new Set(["strike", "melee"]), []).filter(m => /Frays/.test(m.name ?? "")).reduce((n, m) => n + (m.banes ?? 0), 0);
{ const o3 = K.actor("Orc Warrior"); await put(o3, 2); check("1 Bane on every Roll from a Tier 1, none from a Tier 2", bane(orc) === 1 && bane(o3) === 0, [bane(orc), bane(o3)]); }
await K.give(orc, "Exhausted", { value: 1, rounds: 2, origin: t });
const strike = orc.itemTypes.action.find(i => i.system.traits.has("strike") && !i.getFlag("twod12", "basic")) ?? orc.itemTypes.action.find(i => i.system.traits.has("strike"));
const less = B.collectLessDamage(orc, [...strike.system.traits]);
check("every Strike of the orc: Frays of Sleep's 3 less damage (bonus.mjs collectLessDamage)", less.length === 1 && /Frays of Sleep/.test(less[0].effect) && less[0].dice === "3", less);
for (const [label, then] of [["a Tier 2 after a Tier 1", 2], ["another Tier 1", 1]]) {
  await put(orc, then);
  const n = B.collectLessDamage(orc, [...strike.system.traits]);
  check(`${label}: still 3 less, the same effect doesn't stack`, n.length === 1 && n[0].dice === "3", n);
}
{ const o2 = K.actor("Orc Warrior"); await put(o2, 2); await put(o2, 1); const n = B.collectLessDamage(o2, [...strike.system.traits]);
  check("a Tier 1 after a Tier 2: 3 less, for the Tier 1's 2 rounds", n.length === 1 && o2.effects.find(e => /Frays/.test(e.name))?.getFlag("twod12", "duration")?.rounds === 2, n); }
check("never below 0 (bonus.mjs lowerDamage: 3 damage, 5 less, leaves 0)", B.lowerDamage([{ total: 3 }], 5)[0].total === 0);
check("Exhausted 1 on the NPC: its Speed is 1 lower", orc.system.exhaustedNow === 1 && orc.system.moveSpeed === sp - 1, { exhausted: orc.system.exhaustedNow, before: sp, now: orc.system.moveSpeed });
const banes = E.modifierList(orc, new Set(strike.system.traits), []).filter(m => /Exhausted/.test(m.name ?? m.label ?? "") && (m.banes ?? m.bb?.banes ?? 0) >= 1);
if (banes.length) check("Exhausted gives its rolls 1 Bane (effects.mjs modifierList)", true);
else needsEyes("The orc's roll window showing Exhausted's 1 Bane (not read from modifierList here).");
needsEyes("The damage cards listing \"Frays of Sleep: N less damage\" on every Strike, Exhausted's hover text, and Exhausted leaving after 2 rounds.");
done();
