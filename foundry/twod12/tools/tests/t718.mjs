// Run with: node tools/tests/run.mjs t718
// v0.1.FX (the Effects review, C13, C14): one Action against several creatures. An extra damage (or a lower one) that a rule gives for one of them is
// dealt to that one alone. Before: the damage was rolled once a Tier with what the first creature of the Tier had, so it went to every creature on
// it, or to none, while the damage window showed each its own.
import { check, done } from "./checklist/_kit.mjs";
import { homebrew } from "./_homebrew.mjs";
import { winKit } from "./checklist/_d-window.mjs";
import { aim } from "./checklist/_kit-chain.mjs";
import { fight, pause } from "./checklist/_b-table.mjs";
const H = await homebrew(), { K, R } = H, A = await K.mod("actions"); await winKit();
(await K.mod("mapfacts")).registerMapFacts();
const log = console.log; console.log = (...a) => (/^\[twod12 Reactions\]/.test(String(a[0])) ? undefined : log(...a));
const until = { ends: R.normEnds({ duration: { until: "endOfEncounter" } }) };
/** An Action against two creatures, both on Tier 2, and its damage: for each creature, its own damage lines and the lines under its Tier. */
const deal = async (rules, them = false, swap = false, { dice = "4", crit = false } = {}) => {
  const me = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"), two = K.actor("Orc Warrior");
  K.stage([me, 0, 0], [orc, 1, 0], [two, 0, 1]);
  await H.put(them ? orc : me, H.effect("HB Rule", rules, until), them ? me : orc);
  const fan = H.own(me, "action", "HB Fan", { targets: "Up to 2 creatures", vs: "armor", distance: "6", frequency: "atwill", traits: ["power", "ranged", "spell"], versions: [{ ap: 1, t1: [], t2: [{ pool: "B", useW: false, wCount: 1, useD: false, dCount: 1, dice, useAt: false, subtype: "Fi" }], t3: crit ? [{ pool: "B", useW: false, wCount: 1, useD: false, dCount: 1, dice, useAt: false, subtype: "Fi" }] : [], ...(crit ? { critical: "[V] 1d8! Fi. You gain 1 AP." } : {}) }] });
  const c = await fight(K, [me, orc, two]), mine = c.combatants.contents[0]; aim(me, ...(swap ? [two, orc] : [orc, two]));
  const { msgs } = await K.useWin(me, fan, w => { w.st.forceTier = crit ? 4 : 2; K.press(w, K.rollButtons(w)[0]); }); await pause(20);
  const msg = msgs.find(m => m.flags.twod12?.cc); const line = (await A.damageInput(msg)).extras.find(x => x.kind === "once"), nameOf = u => (globalThis.fromUuidSync(u)?.actor === orc || globalThis.fromUuidSync(u) === orc ? "orc" : "two");
  const ap = mine.getFlag("twod12", "ap"), P = globalThis.Roll.prototype, ev = P.evaluate, rolled = [];
  P.evaluate = function (...a) { rolled.push(this.formula ?? this._formula ?? ""); return ev.apply(this, a); };
  try { await A.rollDamage(msg, crit ? { win: { crit: { apply: true }, extras: [], off: [], hand: [] } } : {}); } finally { P.evaluate = ev; }
  const cc = game.messages.get(msg.id).flags.twod12.ccDmg, of = a => { const r = cc.rows.find(x => x.uuid === a.token?.document?.uuid || x.uuid === a.token?.uuid || (globalThis.fromUuidSync(x.uuid)?.actor ?? null) === a), g = cc.groups[r.g]; return `${g.comps.filter(c => !c.hidden && c.kind !== "A").map(c => c.formula).join(" + ")}${g.riders.some(x => /less damage/.test(x)) ? ", 3 less" : ""}`; };
  return { orc: of(orc), two: of(two), groups: cc.groups.length, rolled, ap: mine.getFlag("twod12", "ap") - ap, line: line ? { name: line.name, per: Object.fromEntries(Object.entries(line.per ?? {}).map(([u, d]) => [nameOf(u), d])) } : null };
};
const extra = (o = {}, when = null) => H.rule("rolls", { whoseRolls: "theirs", extraDamage: [{ dice: "1d6", pool: "B", tiers: [1, 2, 3] }], ...(when ? { when } : {}), ...o });
for (const [label, rules, them, orc, two] of [
  ["its own, against its origin", [extra({}, ["target:is:origin"])], false, "4 + 1d6", "4"],
  ["the next Roll against them", [extra({ whoseRolls: "againstThem", nextRollOnly: true })], true, "4 + 1d6", "4"],
  ["less damage against its origin", [H.rule("rolls", { whoseRolls: "theirs", lessDamage: { dice: "3" }, when: ["target:is:origin"] })], false, "4, 3 less", "4"],
]) for (const swap of [false, true]) {
  const d = await deal(rules, them, swap);
  check(`${label}${swap ? ", the other aimed at first" : ""}: that creature alone`, d.orc === orc && d.two === two, d);
}
const all = await deal([extra()]);
check("for every creature: one damage for the Tier, as before", all.orc === "4 + 1d6" && all.two === "4 + 1d6" && all.groups === 1, all);
{
  const d = await deal([extra({ oncePer: "round" }, ["target:is:origin"])]);
  check("one's own once a round: a line in the damage window, with each creature's amount", d.line?.per.orc === "1d6" && d.line.per.two === "" && d.orc === "4", d);
}
{
  // the Tier's own damage is one roll for every creature on it (book, Chapter 1, Several Targets), and its Critical is one Critical
  const d = await deal([extra({}, ["target:is:origin"])], false, false, { dice: "2d6" }), n = f => d.rolled.filter(x => x.startsWith(f)).length;
  check("the Tier's 2d6 is rolled once for both, the extra 1d6 once", n("2d6") === 1 && n("1d6") === 1 && d.groups === 2, d);
  const c = await deal([extra({}, ["target:is:origin"])], false, false, { dice: "2d6", crit: true }), m = f => c.rolled.filter(x => x.startsWith(f)).length;
  check("a Critical against both: its 1d8 for each, rolled once, and 1 AP once", c.orc === "2d6 + 1d6 + 1d8!" && c.two === "2d6 + 1d8!" && m("1d8") === 1 && c.ap === 1, c);
}
done();
