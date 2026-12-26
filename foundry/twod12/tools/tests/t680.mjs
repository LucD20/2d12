// A number test against a formula (Effects review, H13): "while they have Guard of their Level or more", "@value", "body + 1" are counted for the rule's
// bearer and its Effect, wherever the rule is read; before, only a Reaction's trigger could count one and everywhere else the rule was off without a word.
import { homebrew } from "./_homebrew.mjs";
import { check, done } from "./checklist/_kit.mjs";
const H = await homebrew(), { K, R, E } = H, J = JSON.stringify, Q = await K.mod("rulequery"), F = await K.mod("facts");
const me = K.actor("Kaela (level 1)"), foe = K.actor("Orc Warrior");
K.place(me, 5, 5); K.place(foe, 6, 5);
await me.update({ "system.guard": 9 }); await foe.update({ "system.guard": 3 });
const setLevel = async n => { await me.update({ "system.level": n }); me.prepare?.(); };
const body = me.system.attributes.body;
check("the creature is ready", me.system.guard === 9 && foe.system.guard === 3 && Number.isFinite(body), { guard: me.system.guard, foe: foe.system.guard, body });

/** Does "their Rolls: 1 Boon" with this term count on a Strike at the orc? From an Effect with the value 5, then taken off. */
const boon = async (term, { value = 5, host = "effect" } = {}) => {
  const rules = [H.rule("rolls", { whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: [term] })];
  const said = R.itemIssues({ rules }, { host }); if (said.length) console.log("ISSUES", J(term), J(said));
  if (host === "feature") { const f = H.own(me, "feature", "HB Bulwark", { rules }); const on = E.modifierList(me, new Set(["strike", "melee", "__action"]), [foe]).some(m => m.match && /HB Bulwark/.test(m.name)); me.items.delete(f.id); return on; }
  const e = await H.put(me, H.effect("HB Bulwark", rules, { hasValue: true }), me, { value }); const on = E.modifierList(me, new Set(["strike", "melee", "__action"]), [foe]).some(m => m.match && /HB Bulwark/.test(m.name)); await e.delete(); return on;
};
console.log("--- 9 Guard against a formula");
const guard = n => ({ atLeast: ["self:guard", n] });
await setLevel(4); check("its Level, 4: on", await boon(guard("level"))); check("its not: off", !await boon({ not: guard("level") }));
await setLevel(12); check("its Level, 12: off", !await boon(guard("level"))); check("its not: on", await boon({ not: guard("level") }));
await setLevel(4);
check("the Effect's value, 5: on", await boon(guard("@value"))); check("the Effect's value, 10: off", !await boon(guard("@value"), { value: 10 }));
check("body + 1: on", await boon(guard("body + 1")));
check("body + 9: as the number says", await boon(guard("body + 9")) === (9 >= body + 9));
check("a plain number, as before", await boon(guard(9)) && !await boon(guard(10)));
check("on a Feature", await boon(guard("level"), { host: "feature" }));
check("the target's Guard, 3, against their Level, 4: off, then on at level 3", !await boon({ atLeast: ["target:guard", "level"] }) && (await setLevel(3), await boon({ atLeast: ["target:guard", "level"] })));
await setLevel(4);
console.log("--- a formula that can't be read closes the rule, its not too");
for (const n of ["@self.pwo", "level +"]) check(n, !await boon(guard(n)) && !await boon({ not: guard(n) }));
console.log("--- the sheet's numbers");
const speed = async when => { const f = H.own(me, "feature", "HB Stride", { rules: [H.rule("stats", { stat: "speed", amount: 1, when })] }); const n = Q.rulesOfType(me, "stats").filter(x => x.effect.name === "HB Stride").length; me.items.delete(f.id); return n; };
check("a Feature's stat rule is counted as the test says", await speed([guard("level")]) === 1 && await speed([guard("level + 9")]) === 0);

console.log("--- the words");
const words = (t, neg = false) => F.termWords(t, neg);
for (const t of [guard("level"), guard("body + 1"), guard("@value"), guard(3), guard(1), { atMost: ["target:guard", "@self.pow"] }, { atLeast: ["self:escalation", "stage"] }, { atLeast: ["self:condition:dazed", "@value"] }]) console.log(`${J(t)}: ${words(t)} | ${words(t, true)} | ${F.whyWords(t)}`);
console.log(R.sentence(R.normRule(H.rule("rolls", { whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: [guard("level")] }))));
done();
