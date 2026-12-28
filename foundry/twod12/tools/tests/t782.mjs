// Run with: node tools/tests/run.mjs t782
// The audit of 2026-12-27, C1-010 (book, Chapter 3, Forced Movement): when one Action gives a creature the same Forced Movement more than once, only
// the highest value applies: one movement, not one for the Tier, one for the Critical row and one for the Bloodied line. A real Elemental Blast.
import { magicKit, check, done, aim, use } from "./checklist/_c-magic.mjs";
import { clicks } from "./_mapclicks.mjs";
const K = await magicKit(), I = await K.mod("inline"), A = await K.mod("actions"), CD = await K.mod("ccdamage");
console.log("--- the texts");
const show = l => { const r = I.highestMoves(l); return `${r.texts.join(" / ")} = ${[...r.values].map(x => x.join(" ")).join(", ")}`; };
for (const l of [["@Move[pushed|distance:1]", "[V] 1d8! Bl; @Move[pushed|distance:2]."], ["@Move[pushed|distance:3|follow:yes]", "@Move[pushed|distance:1], then @Condition[prone]{Prone}."], ["@Move[slid|distance:1]", "@Move[pushed|distance:2]"], ["", "@Move[pushed|distance:2]"], ["@Condition[prone]{Prone}", ""]]) console.log(l.join(" + "), "->", show(l));
check("the Bloodied line without the Push the Action already gave", I.withoutMoves("On Tier 3, @Move[pushed|distance:1]{Pushed 1} and @Condition[prone]{Prone}.", ["pushed"]) === "On Tier 3,  and @Condition[prone]{Prone}.");

console.log("--- Elemental Blast (Earth)");
const ragde = K.actor("Ragde (level 1)"), orc = K.actor("Orc Warrior"), eb = K.own(ragde, "Elemental Blast (Earth)", "action"), v = eb.system.versions[0];
K.place(ragde, 2, 5); K.place(orc, 3, 5); for (const a of [ragde, orc]) a.token.isOwner = true;
await (await K.mod("effects")).createEffect(ragde, K.item("Living Stone (Earth Gate)", "effects"));
const c = await K.fight(ragde, orc); let round = 1;
/** One blast at Tier 3, its damage applied on its card: the Pushes the card says, and the orc's square (it stands 1 east of Ragde; the clicks aim 5, 4, then 3 squares away). */
const cast = async ({ crit, bloodied, x3 = "" }) => {
  await K.round(c, ++round); K.ash.turnOf(ragde); await (await K.mod("combat")).setAP(c.combatant, 4);
  await orc.token.update({ x: 300, y: 500 }, { twod12Move: "undo" }); await orc.update({ "system.damage.bodyLethal": bloodied ? orc.system.bdt : 0 }); orc.prepare();
  v.x3 = x3; aim(ragde, orc);
  const r = await use(K, ragde, eb, { tier: 3 }), msg = r.msgs.find(m => m.getFlag("twod12", "action")); msg.flags.twod12.action.crit = crit;
  await A.rollDamage(msg, { win: { crit: { apply: true }, extras: [], off: [], hand: [] } }); await K.ash.settle();
  await clicks([[7, 5], [6, 5], [5, 5], [4, 5], [6, 5], [5, 5], [4, 5]], () => Promise.race([CD.ccDamageClick("ccApply", { dataset: { row: 0 } }, msg), new Promise(r => setTimeout(r, 1500))])); await K.ash.settle();
  return { pushes: (msg.getFlag("twod12", "follow") ?? []).map(l => K.text(l.html)).filter(t => /was Pushed/.test(t)), x: orc.token.x / 100 };
};
for (const [label, o, n] of [["Tier 3 on a Bloodied orc: its line", { bloodied: true }, 1], ["a Critical", { crit: true }, 2], ["a Critical on a Bloodied orc: the highest alone", { crit: true, bloodied: true }, 2], ["a Tier that Pushes 3, the Critical and the line", { crit: true, bloodied: true, x3: "@Move[pushed|distance:3]" }, 3]]) {
  const r = await cast(o), far = n + (o.bloodied ? 1 : 0);   // a Bloodied creature is moved 1 more (Steadiness, "Below 0")
  check(`${label}: one Push, ${far}`, r.pushes.length === 1 && r.x === 3 + far, r);
}
done();
