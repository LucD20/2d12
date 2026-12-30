// Run with: node tools/tests/run.mjs t694 (build the packs first)
// v0.1.3 (Effects review C9, C10; the book, Chapter 2, Stacking): "While a creature has the same effect more than once, only the **highest value**
// applies. Each one keeps its own duration: when the higher one ends, the lower one is still there". C10: a number worked out from who gave it
// ("2 + @origin.pow") is that value. "two of the same item count once": C9: a rule about its own weapon is one for each weapon (a roll is made with
// one of them), a rule that isn't still counts once.
import { lab } from "./fxlab.mjs";
const { K, RQ, rule, item, put, next, say, done, fight, pause } = await lab();
const [CCD, D, FX] = await Promise.all(["ccdamage", "defense", "effects"].map(m => K.mod(m)));
const orc = K.actor("Orc Warrior"), du = K.actor("Durgan (level 1)"), strong = K.actor("Kaela (level 1)"), weak = K.actor("Tirza (level 1)");
K.place(orc, 0, 0); K.place(du, 1, 0); K.place(strong, 2, 0); K.place(weak, 3, 0);
strong.system.powerMod = 4; weak.system.powerMod = 1;
const fire = a => CCD.dmgModsOf(a).resist?.Fi ?? CCD.dmgModsOf(a).resist?.fire ?? CCD.dmgModsOf(a).resist;
const wipe = async a => { for (const e of [...a.effects]) await e.delete(); };
const by = a => a.effects.map(e => (e.origin === strong.uuid ? "strong" : "weak"));

console.log("--- 1. the shipped Cinder Mantle (Guard and Fire Resistance of 2 + the caster's Power) from Power 1 and Power 4");
const mantle = K.item("Cinder Mantle"), mGuard = K.item("Cinder Mantle (Guard)");   // v0.1.31: the Guard is an Effect of its own
for (const order of [[weak, strong], [strong, weak]]) {
  for (const o of order) { await put(orc, mantle, { origin: o }); await put(orc, mGuard, { origin: o }); }
  say(`${order[0] === weak ? "the weaker" : "the stronger"} first: Fire Resistance`, fire(orc), 6);
  say("  Guard", Number(orc.system.guard), 6);
  await wipe(orc);
}
{
  await put(orc, mGuard, { origin: strong });
  const e = orc.effects.contents?.[0] ?? orc.effects.find(() => true);
  await e.update({ "flags.twod12.guardLeft": 0 });
  await put(orc, mGuard, { origin: weak });
  say("the stronger one's Guard is used up, the weaker caster gives theirs: the Guard counts, and the higher Guard ends the first, as the card says", [by(orc), RQ.maxGuardOf(orc)], [["weak"], 3]);
  await wipe(orc);
}

console.log("--- 2. a homebrew one with no Guard: each keeps its own duration");
const c = await fight([orc, du, strong, weak]);
const shell = item("Shell", { rules: [rule("stats", { stat: "resistance", subtype: "Fi", amount: "2 + @origin.pow" })], ends: { duration: { until: "rounds", rounds: 1 } } });
{
  await put(orc, shell, { origin: strong }); await put(orc, shell, { origin: weak, over: { duration: { until: "rounds", rounds: 2 } } });
  say("the stronger for 1 round, then the weaker for 2: both stay", by(orc), ["strong", "weak"]);
  say("the stronger one's number counts", fire(orc), 6);
  const off = RQ.shadowed(orc);
  say("the dock draws the weaker one off", orc.effects.filter(e => off.has(e.id)).map(e => (e.origin === strong.uuid ? "strong" : "weak")), ["weak"]);
  for (let i = 0; i < 4; i++) await next(c);
  await next(c); await pause(60);
  say("a round later the stronger one is over: the weaker one's number", [by(orc), fire(orc)], [["weak"], 3]);
  await wipe(orc);
  await put(orc, shell, { origin: weak, over: { duration: { until: "rounds", rounds: 2 } } }); await put(orc, shell, { origin: strong });
  say("in the other order: the same", [fire(orc), orc.effects.filter(e => RQ.shadowed(orc).has(e.id)).map(e => (e.origin === strong.uuid ? "strong" : "weak"))], [6, ["weak"]]);
  await wipe(orc);
  await put(orc, shell, { origin: strong }); await put(orc, shell, { origin: strong });
  say("the same caster twice: one, renewed", by(orc), ["strong"]);
  await wipe(orc);
}
{
  const curse = item("Curse", { rules: [rule("stats", { stat: "defense", defense: "ward", amount: "-@origin.pow", countsAs: "bonus" })] });
  await put(orc, curse, { origin: strong }); await put(orc, curse, { origin: weak, over: { duration: { until: "endOfEncounter" } } });
  say("a penalty: the bigger one counts (−4, not −1)", D.defenseBonus(orc, "ward", new Set()).total, -4);
  await wipe(orc);
}
say("covers: a stronger number isn't covered by a longer weaker one; plain values as before",
  [FX.covers({ value: 1, until: "rounds", rounds: 3, nums: [3] }, { value: 1, until: "rounds", rounds: 1, nums: [6] }), FX.covers({ value: 1, until: "rounds", rounds: 3, nums: [6] }, { value: 1, until: "rounds", rounds: 1, nums: [3] }),
    FX.covers({ value: 2, until: "rounds", rounds: 2 }, { value: 1, until: "rounds", rounds: 2 })], [false, true, true]);

console.log("--- 3. two identical weapons, two choices");
const roll = (o = {}) => ({ id: `r${Math.random()}`, ruleType: "rolls", whoseRolls: "theirs", ...o });
const wpn = (name, rules) => ({ name, type: "weapon", system: { wielded: true, slug: name.toLowerCase().replace(/ /g, "-"), traits: ["melee"], rules } });
const keen = [rule("rolls", { whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, named: "item", when: ["weapon:is:host"] })], ward = [rule("stats", { stat: "defense", defense: "ward", amount: 1, countsAs: "bonus" })];
const [k1, k2, sword] = await du.createEmbeddedDocuments("Item", [wpn("Keen Dagger", keen), wpn("Keen Dagger", keen), wpn("Lab Sword", [])]);
await du.createEmbeddedDocuments("Item", [wpn("Warding Dirk", ward), wpn("Warding Dirk", ward)]);
du.prepare();
const boons = w => FX.modifierList(du, new Set(["strike", "melee", "weapon", `__weapon:${w.id}`]), [orc]).filter(m => /Keen Dagger/.test(m.name) && m.match).reduce((n, m) => n + (m.boons ?? 0), 0);
say("the first Keen Dagger, the second, a sword: Boons", [k1, k2, sword].map(boons), [1, 1, 0]);
say("'+1 Ward Defense while wielded' on two identical weapons counts once", D.defenseBonus(du, "ward", new Set()).total, 1);
const same = (chosen, i) => ({ effect: { passive: true, itemType: "feature", slug: "hallmark", id: `p${i}`, hostChosenId: chosen, name: "Hallmark" }, rule: { ruleType: "rolls", when: [{ or: ["action:chosen:host"] }] }, index: 0 });
say("a Feature taken twice with two chosen Actions: both; the same choice twice: once", [RQ.sameOnce([same("a", 1), same("b", 2)]).length, RQ.sameOnce([same("a", 1), same("a", 2)]).length], [2, 1]);
done();
