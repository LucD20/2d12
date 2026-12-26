// Run with: node tools/tests/run.mjs t719
// v0.1.3 (the Effects review, R8, R6b): damage at the end of a creature's turn. Every turn-end rule of an Effect deals its own, only while its test
// holds, with the names in its dice as numbers. Before: the Effect's first rule alone, whatever its test, and "@origin.pow" went to the roller as
// written. And "a Save against its origin's DC" is one number: Shake Off's label said 13 while the turn's end asked another.
import { check, done } from "./checklist/_kit.mjs";
import { homebrew } from "./_homebrew.mjs";
import { winKit } from "./checklist/_d-window.mjs";
import { fight, endTurn, pause } from "./checklist/_b-table.mjs";
const H = await homebrew(), { K, R } = H, CR = await K.mod("condrules"), CO = await K.mod("conditions"); await winKit();
CO.registerConditionRules();
const log = console.log; console.log = (...a) => (/^\[twod12 Reactions\]/.test(String(a[0])) ? undefined : log(...a));
const burn = (dice, subtype, o = {}) => H.rule("atMoment", { moment: "turnEnd", does: "damage", dice, pool: "B", subtype, when: ["user:is:self", ...(o.when ?? [])] });
/** Kaela gives an orc an Effect with these rules; the orc's turn ends: what it deals ("1d4 Fi | 4 Ps"). */
const scene = async (rules, { value, feature = false, ends = {} } = {}) => {
  const me = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"); K.stage([me, 0, 0], [orc, 3, 0]);
  await me.update({ "system.powerMod": 3 }); me.system.powerMod = 3;
  for (const r of rules) { const bad = R.ruleIssues(r, { host: "effect" }); if (bad.length) check(`the check accepts ${JSON.stringify(r)}`, false, bad); }
  let e = null;
  if (feature) H.own(orc, "feature", "HB Burn", { rules });
  else e = await H.put(orc, H.effect("HB Burn", rules, { ...(value ? { hasValue: true } : {}), ends: R.normEnds({ duration: { until: "endOfEncounter" }, ...ends }) }), me, value ? { value } : null);
  const c = await fight(K, [orc, me]);
  return { me, orc, e, c };
};
const ended = async s => { const had = new Set(K.messages); await endTurn(s.c); await pause(40); return K.messages.filter(m => !had.has(m)); };
const dealt = msgs => msgs.map(m => m.flags.twod12?.ccDmg).filter(Boolean).map(d => d.groups[0].comps.map(c => `${c.formula} ${c.sub}`).join(" + ")).join(" | ") || "-";
const two = [burn("1d4", "Fi"), burn("1 + @origin.pow", "Ps")];

console.log("--- its rules (R8)");
{
  const s = await scene(two), n = s.me.system.powerMod;
  check("two rules: each deals its own, the origin's Power Modifier a number", dealt(await ended(s)) === `1d4 Fi | ${1 + n} Ps`);
  const v = await scene([burn("@value", "Fi")], { value: 3 }); check("its value: 3", dealt(await ended(v)) === "3 Fi");
  const w = await scene([burn("2", "Fi", { when: ["self:bloodied"] }), burn("3", "Co")]); check("the first only while Bloodied (it isn't), the second always: the second", dealt(await ended(w)) === "3 Co");
  await K.hurt(w.orc, "bloodied"); await endTurn(w.c); check("... Bloodied: both", dealt(await ended(w)) === "2 Fi | 3 Co");
  const z = await scene([burn("@value - 3", "Fi"), burn("2", "Co")], { value: 3 }); check("one that comes to 0 deals nothing", dealt(await ended(z)) === "2 Co");
  const f = await scene([burn("2", "Fi")], { feature: true }); check("on a Feature: it deals it too (v0.1.8; Lucas), from the creature itself", dealt(await ended(f)) === "2 Fi" && !CR.shakeOffsOf(f.orc.effects).lings.length);
}
{
  const s = await scene(two); await s.e.setFlag("twod12", "shakeHalf", true); const d = await ended(s);
  check("Shake Off's Tier 2: both halved, then the Effect ends", dealt(d) === `1d4 Fi | ${1 + s.me.system.powerMod} Ps` && !s.orc.effects.has(s.e.id) && d.filter(m => m.flags.twod12?.ccDmg).every(m => /Halved/.test(m.flags.twod12.ccDmg.note)), dealt(d));
  const b = await scene(two); check("it is one Lingering for Shake Off", CR.shakeOffsOf(b.orc.effects).lings.length === 1);
}
{
  const ling = K.item("Lingering", "conditions"), orc = K.actor("Orc Warrior"), me = K.actor("Kaela (level 1)"); K.stage([orc, 0, 0], [me, 3, 0]);
  await H.put(orc, ling, me, { bleed: { dmg: "1d6", pool: "B", sub: "Pi" } }); const c = await fight(K, [orc, me]);
  check("the Lingering condition with the damage chosen for it", dealt(await ended({ c })) === "1d6 Pi");
}

console.log("--- its origin's DC (R6b)");
{
  const s = await scene(two, { ends: { save: { attribute: "body", dc: "origin", rolled: "endOfTurn" } } }); await s.e.setFlag("twod12", "cause", { actionName: "Hex" }); const out = await ended(s);
  const asked = Number(/Save, DC (\d+)/.exec(out.map(m => m.content).join(" "))?.[1]), label = Number(CR.bleedOf(s.e).dc), best = 11 + Math.max(s.me.system.powerMod, s.me.system.weaponMod ?? 0, s.me.system.signatureMod ?? 0);
  check("the label's DC is the Save's", asked === label && label === best, { asked, label, best });
  check("... in Shake Off's words", new RegExp(`; DC ${best}\\)`).test(CR.bleedText(CR.bleedOf(s.e))), CR.bleedText(CR.bleedOf(s.e)));
  const n = await scene(two, { ends: { save: { attribute: "body", dc: 15, rolled: "withShakeOff" } } }); check("a DC written as a number stays", CR.bleedOf(n.e).dc === 15);
}
done();
