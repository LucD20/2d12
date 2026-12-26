// Run with: node tools/tests/run.mjs t721
// v0.1.FX (the Effects review; Reviewer B found it): "with a [Thrown] weapon" (weapon:property) in a roll's rule. The check takes any property, but the
// roll's set told only Light and Two-handed, so the others never counted at a roll while they did at a use. The roll now says all its weapon's
// properties, and none of them is taken for a trait of the Action (a thrown Dirk is a Melee weapon in a [Ranged] Action). Real roll window.
import { check, done } from "./checklist/_kit.mjs";
import { homebrew } from "./_homebrew.mjs";
import { winKit } from "./checklist/_d-window.mjs";
import { aim } from "./checklist/_kit-chain.mjs";
import { fight, pause } from "./checklist/_b-table.mjs";
const H = await homebrew(), { K, R } = H, A = await K.mod("actions"), AC = await K.mod("actioncard"); await winKit();
const log = console.log; console.log = (...a) => (/^\[twod12 Reactions\]/.test(String(a[0])) ? undefined : log(...a));
const base = { targets: "One creature", vs: "armor", frequency: "atwill" }, d = [{ pool: "B", useW: false, wCount: 1, useD: false, dCount: 1, dice: "4", useAt: false, subtype: "Pi" }], versions = [{ ap: 1, t1: [], t2: d, t3: d }];
const until = { ends: R.normEnds({ duration: { until: "endOfEncounter" } }) };
const bb = (when, o = {}) => H.rule("rolls", { whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when, ...o });
const scene = async (rules, { them = false } = {}) => {
  const me = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"), other = K.actor("Orc Warrior");
  K.stage([me, 0, 0], [orc, 1, 0], [other, 0, 1]);
  for (const r of rules) { const bad = R.ruleIssues(r, { host: "effect" }); if (bad.length) check(`the check accepts ${JSON.stringify(r)}`, false, bad); }
  await H.put(them ? orc : me, H.effect("HB Rule", rules, until), them ? me : orc);
  for (const w of me.itemTypes.weapon) w.system.wielded = false;
  const weapon = (name, o = {}, drop = "") => { const s = structuredClone(K.item("Dirk", "weapons").system); return H.own(me, "weapon", name, { ...s, traits: [...s.traits].filter(k => k !== drop), wielded: true, ...o }); };
  const cut = H.own(me, "action", "HB Cut", { ...base, traits: ["strike", "weapon"], distance: "Weapon", versions }), hex = H.own(me, "action", "HB Hex", { ...base, traits: ["power", "spell"], distance: "6", versions });
  await fight(K, [me, orc, other]);
  return { me, orc, other, cut, hex, dirk: weapon("HB Dirk"), plain: weapon("HB Knife", {}, "thrown") };
};
const use = async (s, item, at, opts = {}, during = () => {}) => {
  await game.combat.combatants.contents[0].setFlag("twod12", "ap", 9); aim(s.me, ...[at].flat());
  const r = await K.useWin(s.me, item, w => { w.st.forceTier = 2; during(w); K.press(w, K.rollButtons(w)[0]); }, opts); await pause(20);
  return r.msgs.find(m => m.flags.twod12?.action);
};
const boon = m => { const rd = m.flags.twod12.rd; return [rd.shared, ...rd.creatures].some(x => x.boons.some(b => b.name.startsWith("HB Rule"))); };
/** Whether the rule counts with the Dirk in hand, the Dirk thrown, the knife that can't be thrown, and a spell with no weapon. */
const counts = async (rules, o) => {
  const out = [];
  for (const [item, k, thrown] of [["cut", "dirk"], ["cut", "dirk", true], ["cut", "plain"], ["hex"]]) { const s = await scene(rules, o); out.push(boon(await use(s, s[item], s.orc, k ? { weaponId: `${s[k].id}${thrown ? ":throw" : ""}` } : {})) ? "yes" : "no"); }
  return out.join(" ");
};
console.log("--- 1 Boon: the Dirk in hand, the Dirk thrown, a knife without Thrown, a spell");
for (const [label, when, want] of [
  ["with a [Thrown] weapon", ["weapon:property:thrown"], "yes yes no no"],
  ["with a [Concealable] weapon", ["weapon:property:concealable"], "yes yes yes no"],
  ["with a [Melee] weapon (thrown, it still is one)", ["weapon:property:melee"], "yes yes yes no"],
  ["with a [Melee] Action (thrown, it isn't one)", ["action:trait:melee"], "yes no yes no"],
  ["with a [Light] weapon, as before", ["weapon:property:light"], "yes yes yes no"],
  ["with a weapon that isn't [Thrown]", ["action:trait:weapon", { not: "weapon:property:thrown" }], "no no yes no"],
  ["with a [Two-handed] weapon", ["weapon:property:two-handed"], "no no no no"]
]) { const got = await counts([bb(when)]); check(label, got === want, got); }
{ const got = await counts([bb(["weapon:property:thrown"], { whoseRolls: "againstThem" })], { them: true }); check("Rolls against them with a [Thrown] weapon", got === "yes yes no no", got); }

console.log("--- the rest of the roll");
{
  const s = await scene([H.rule("rolls", { whoseRolls: "theirs", extraDamage: [{ dice: "1d6", pool: "B", tiers: [1, 2, 3] }], ignoresGuard: 3, when: ["weapon:property:thrown"] })]), got = [];
  for (const w of [s.dirk, s.plain]) { const m = await use(s, s.cut, s.orc, { weaponId: w.id }); await A.rollDamage(m); got.push(`${(m.flags.twod12.action.bonuses ?? []).map(b => b.dmg).join() || "-"} ${game.messages.get(m.id).flags.twod12.ccDmg.rows[0].ig ?? 0}`); game.combat.round += 1; }
  check("an extra 1d6 and 3 Guard ignored with a [Thrown] weapon", got.join(" / ") === "1d6 3 / - 0", got);
}
{
  const s = await scene([bb(["weapon:property:thrown"])]); let cols = "";
  await use(s, s.cut, s.orc, { dual: [s.dirk.id, s.plain.id] }, w => { cols = w.inp.dual.weapons.map(x => (x.mods ?? []).filter(c => c.label.startsWith("HB Rule")).length).join("/"); });
  check("two weapons held: under the [Thrown] one's column", cols === "1/0", cols);
  const strip = () => AC.rollStripSources(s.me, s.cut).chips.filter(c => /HB Rule/.test(c.label)).map(c => c.applies).join() || "-", a = strip(); s.dirk.system.wielded = false;
  check("the card's Your roll line: with the Dirk in hand, with the knife", a === "true" && strip() !== "true", [a, strip()]);
}
{
  const s = await scene([bb(["weapon:property:thrown"], { whoseRolls: "againstThem" })], { them: true }), had = async w => {
    const m = await use(s, s.cut, s.other, { weaponId: w.id }); aim(s.me, s.orc); await A.retargetAction(m); await pause(20); game.combat.round += 1;
    return JSON.stringify(game.messages.get(m.id).flags.twod12.cc).includes("HB Rule");
  };
  check("the card's Retarget onto it: with the Dirk, not with the knife", (await had(s.dirk)) && !(await had(s.plain)));
}
console.log("--- after an Action (a use's facts, rulequery.mjs useFactsOf)");
{
  const AU = await K.mod("automation"), s = await scene([]), after = w => { const f = H.own(s.me, "feature", "HB After", { rules: [H.rule("atMoment", { moment: "actionUse", does: "givesEffect", effect: { uuid: "Item.x", name: "X" }, when: ["user:is:self", w] })] }); const n = AU.afterUseRules(s.me, s.cut, "givesEffect", { weapon: s.dirk }).length; s.me.items.delete(f.id); return n; };
  check("a Dirk is [Melee] and [Thrown], not [Two-handed]", after("weapon:property:melee") === 1 && after("weapon:property:thrown") === 1 && after("weapon:property:two-handed") === 0, ["melee", "thrown", "two-handed"].map(p => after(`weapon:property:${p}`)));
}
done();
