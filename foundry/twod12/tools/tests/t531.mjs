// Run with: node tools/tests/run.mjs (or node tools/tests/t531.mjs)
// v0.0.778 (the new Stacking; book, Chapter 2, Stacking; archive/foundry-plans/stacking-plan.md C1 to C8): (a) fxrules.mjs bonusTotal on the book's examples
// (Drak, Jacob, Nick), named penalties, a name's two sides, the 4; (b) rulequery.mjs sameKey for each host; (c) rulesOfType keeps one instance of
// each effect and rule (the highest value; a tie: the one that ends last), part by part, never across aims or stackSeparately; (d) Speed (Bulky and
// a penalty, halvings) and Steadiness; (e) the shipped slugs two items share (they count as one effect: read before shipping).
import * as K from "./t501-corpus.mjs";
K.stubs();
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const SM = await import(ROOTURL + "module/speedmods.mjs");
const DF = await import(ROOTURL + "module/defense.mjs");
const PS = await import(ROOTURL + "module/passives.mjs");
const { slugOf } = await import(ROOTURL + "module/facts.mjs");
const C = await import("../content.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const getFlag = function (s, k) { return this.flags?.[s]?.[k]; };
const bt = (...l) => FR.bonusTotal(l.map(([name, n]) => ({ name, n })));
const show = t => `${t.total}${t.cut.length ? ` (${t.cut.map(c => `${c.name} ${c.n}`).join(", ")})` : ""}`;

console.log("--- (a) bonusTotal");
const drak = bt(["", -1], ["", -1]), shield = bt(["", 1], ["", 1]);
console.log(`Drak: Bulky -1 and a spell's -1: ${show(drak)} | a shield's +1 AD and a spell's +1 AD: ${show(shield)}`);
const j1 = bt(["support", 1], ["field", 1]), j2 = bt(["support", 1], ["field", 1], ["support", 1]), j3 = bt(["support", 1], ["field", 1], ["support", 1], ["support", 1]);
console.log(`Jacob: Support +1 and Field +1: ${show(j1)} | another Support +1: ${show(j2)} | a third: ${show(j3)}`);
const nick = bt(["", 1], ["", 1], ["support", 1], ["support", 1], ["", 1]);
console.log(`Nick: +1, +1, Support +1, Support +1, +1: ${show(nick)}`);
const pen = bt(["pressure", -1], ["pressure", -1], ["pressure", -1]), sides = bt(["support", 1], ["support", 1], ["support", 1], ["support", -1]);
console.log(`three Pressure -1: ${show(pen)} | Support +1 three times and Support -1: ${show(sides)} | six -1: ${show(bt(...Array(6).fill(["", -1])))} | five +1 and two -1: ${show(bt(...Array(5).fill(["", 1]), ["", -1], ["", -1]))} | +2 Support and -2 Support: ${show(bt(["support", 2], ["support", -2]))}`);
check("the book's examples", drak.total === -2 && shield.total === 2 && j1.total === 2 && j2.total === 3 && j3.total === 3 && nick.total === 4);
check("a name to -2, its sides apart, the 4 on the net", pen.total === -2 && sides.total === 1 && bt(...Array(6).fill(["", -1])).total === -4 && bt(...Array(5).fill(["", 1]), ["", -1], ["", -1]).total === 3);

console.log("--- (b) sameKey");
let seq = 0;
const fx = (name, rules, { value, card = name, aim = "", chosen = "", stacking = "", remaining, until = "", cause } = {}) => {
  const fl = { rules: rules.map(r => FR.normRule(r)), effectUuid: `Item.${card}`, slug: slugOf(card), duration: { until, rounds: remaining ?? 1 }, ...(remaining ? { remaining } : {}),
    ...(value ? { value, baseName: name } : {}), ...(aim ? { aimUuid: aim } : {}), ...(chosen ? { chosenLabel: chosen } : {}), ...(stacking ? { ifAppliedAgain: { stacking } } : {}), ...(cause ? { cause } : {}) };
  return { id: `fx${++seq}`, name: value ? `${name} ${value}` : name, origin: "", disabled: false, statuses: new Set(), flags: { twod12: fl }, getFlag };
};
const item = (type, name, rules, slug = "") => ({ id: `it${++seq}`, uuid: `Item.it${seq}`, name, type, system: { use: "worn", inUse: true, quantity: 1, worn: true, rules, ...(slug ? { slug } : {}) }, flags: { twod12: {} }, getFlag });
const bleedR = sub => ({ id: "r1", ruleType: "atMoment", moment: "turnEnd", does: "damage", dice: "1d4", subtype: sub });
const keys = [
  ["Hex", fx("Hex", [])], ["Hex aimed at the Orc", fx("Hex", [], { aim: "Actor.orc" })], ["Staggered (Moves)", fx("Staggered", [], { chosen: "Moves" })],
  ["Lingering Fire", fx("Lingering", [bleedR("Fi")])], ["Judge (stackSeparately)", fx("Judged", [], { stacking: "stackSeparately" })], ["Vulnerable 2", fx("Vulnerable", [], { value: 2 })]
].map(([l, e]) => [l, RQ.sameKey(e)]);
const sylwen = { type: "character", items: [item("feature", "Keen Eyes", [{ id: "r1", ruleType: "stats", stat: "speed", amount: 1, countsAs: "bonus" }], "keen-eyes"), item("gear", "Soft Boots", [{ id: "r1", ruleType: "stats", stat: "speed", amount: 1, countsAs: "bonus" }])], effects: [], statuses: new Set(), system: {}, flags: { twod12: {} }, getFlag };
sylwen.itemTypes = Object.groupBy(sylwen.items, i => i.type);
for (const p of PS.passiveSources(sylwen)) keys.push([`${p.builtIn ? "built-in" : p.itemType}: ${p.name}`, RQ.sameKey(p)]);
console.log(keys.map(([l, k]) => `${l} -> ${k}`).join("\n"));
check("a slug, an aim, a chosen type, a subtype; stackSeparately its id; a passive its host and slug; a built-in its id",
  keys[0][1] === "fx:hex|||" && keys[1][1] === "fx:hex|Actor.orc||" && keys[2][1] === "fx:staggered||Moves|" && keys[3][1] === "fx:lingering|||fi" && /^id:fx/.test(keys[4][1]) && keys[5][1] === "fx:vulnerable|||" && keys.some(([l, k]) => l.startsWith("feature") && k === "it:feature:keen-eyes") && keys.some(([, k]) => k === "bi:passive-drawback-no-armor"));

console.log("--- (c) rulesOfType: the same effect counts once");
const pc = (effects = [], items = []) => ({ id: "pc", name: "Kaela", uuid: "Actor.kaela", type: "npc", effects, items, itemTypes: Object.groupBy(items, i => i.type), statuses: new Set(), system: { escalation: 0, steadiness: 1, attributes: { body: 1 } }, flags: { twod12: {} }, getFlag, getActiveTokens: () => [] });
const vul = C.docs.find(d => d.name === "Vulnerable").system.rules;
const list = (a, type, o = {}) => RQ.rulesOfType(a, type, o).map(x => `${x.effect.name}${x.inactive ? ` off (${x.why})` : ""}`).join(", ");
const v12 = pc([fx("Vulnerable", vul, { value: 1, until: "endOfEncounter" }), fx("Vulnerable", vul, { value: 2, until: "rounds", remaining: 1 })]);
console.log("Vulnerable 1 (the encounter) and 2 (1 round):", list(v12, "rolls"), "| withInactive:", list(v12, "rolls", { withInactive: true }));
check("the highest value", list(v12, "rolls") === "Vulnerable 2");
const tie = pc([fx("Shield Wall", [{ id: "r1", ruleType: "stats", stat: "defense", defense: "armor", amount: 1, countsAs: "bonus" }], { until: "rounds", remaining: 1 }), fx("Shield Wall", [{ id: "r1", ruleType: "stats", stat: "defense", defense: "armor", amount: 1, countsAs: "bonus" }], { until: "rounds", remaining: 3 })]);
const kept = RQ.rulesOfType(tie, "stats");
console.log("Shield Wall twice (1 round left, 3 left): kept the one with", kept.map(x => x.effect.flags.twod12.remaining).join(), "left | AD:", DF.defenseBonus(tie, "armor", new Set()).total);
check("a tie: the one that ends last; the same card's +1 counts once", kept.length === 1 && kept[0].effect.flags.twod12.remaining === 3 && DF.defenseBonus(tie, "armor", new Set()).total === 1);
const partR = [{ id: "r1", ruleType: "stats", stat: "defense", defense: "armor", amount: 1, countsAs: "bonus", when: [{ atLeast: ["cause:tier", 3] }] }, { id: "r2", ruleType: "stats", stat: "defense", defense: "ward", amount: 1, countsAs: "bonus" }];
const part = pc([fx("Guarded", partR, { cause: { tier: 3 } }), fx("Guarded", partR, { cause: { tier: 1 } })]);
console.log("Guarded twice, its AD part only from a Tier 3 (one is): AD", DF.defenseBonus(part, "armor", new Set()).total, "| WD", DF.defenseBonus(part, "ward", new Set()).total);
check("part by part: a rule that holds on one instance only stays from it", DF.defenseBonus(part, "armor", new Set()).total === 1 && DF.defenseBonus(part, "ward", new Set()).total === 1);
const sepR = [{ id: "r1", ruleType: "stats", stat: "defense", defense: "armor", amount: 1, countsAs: "bonus" }];
const sep = pc([fx("Judged", sepR, { stacking: "stackSeparately" }), fx("Judged", sepR, { stacking: "stackSeparately" })]), aims = pc([fx("Marked", sepR, { aim: "Actor.a" }), fx("Marked", sepR, { aim: "Actor.b" })]);
console.log("stackSeparately twice:", list(sep, "stats"), "| aimed at two creatures:", list(aims, "stats"));
check("stackSeparately and two aims stay two", RQ.rulesOfType(sep, "stats").length === 2 && RQ.rulesOfType(aims, "stats").length === 2);
const gearR = [{ id: "r1", ruleType: "stats", stat: "defense", defense: "armor", amount: 1, countsAs: "bonus" }];
const twoGear = pc([], [item("gear", "Buckler Charm", gearR), item("gear", "Buckler Charm", gearR)]);
console.log("two of the same Gear (+1 AD):", DF.defenseBonus(twoGear, "armor", new Set()).total);
check("two of the same item count once", DF.defenseBonus(twoGear, "armor", new Set()).total === 1);

console.log("--- (d) Speed and Steadiness");
const armor = C.docs.find(x => x.type === "armor" && x.name === "Gothic Harness");
const harness = { id: "arm", uuid: "Item.arm", name: armor.name, type: "armor", system: { ...structuredClone(armor.system), worn: true }, flags: { twod12: {} }, getFlag };
const durgan = { ...pc([fx("Leaden Limbs", [{ id: "r1", ruleType: "stats", stat: "speed", amount: -1, countsAs: "bonus" }])], [harness]), type: "character" };
const hind = C.docs.find(d => d.name === "Hindered").system.rules, mire = [{ id: "r1", ruleType: "stats", stat: "speed", amount: "floor(speed/2)", countsAs: "setTo" }];
const sp = (effects, base = 6, minus = 0) => SM.applySpeedMods(pc(effects), base, { minus });
console.log(`Durgan (Bulky) and a -1 Speed Effect, Speed 5: ${SM.applySpeedMods(durgan, 5)} | parts ${JSON.stringify(SM.speedModParts(durgan, 5))}`);
console.log(`Speed 6: Hindered twice ${sp([fx("Hindered", hind), fx("Hindered", hind)])} | Hindered and Mire ${sp([fx("Hindered", hind), fx("Mire", mire)])} | Hindered and +2 ${sp([fx("Hindered", hind), fx("Haste", [{ id: "r1", ruleType: "stats", stat: "speed", amount: 2, countsAs: "increase" }])])} | Hindered and Strained (-2): ${sp([fx("Hindered", hind)], 6, 2)} | Hindered, Speed 3, -2: ${sp([fx("Hindered", hind)], 3, 2)}`);
console.log(`five different +1 Speed bonuses, Speed 5: ${SM.applySpeedMods(pc(["A", "B", "C", "D", "E"].map(x => fx(`Swift ${x}`, [{ id: "r1", ruleType: "stats", stat: "speed", amount: 1, countsAs: "bonus" }]))), 5)}`);
check("Bulky and a penalty: -2; two halvings halve once; the lower of reduced and halved", SM.applySpeedMods(durgan, 5) === 3 && sp([fx("Hindered", hind), fx("Hindered", hind)]) === 3 && sp([fx("Hindered", hind), fx("Mire", mire)]) === 3 && sp([fx("Hindered", hind)], 6, 2) === 3 && sp([fx("Hindered", hind)], 3, 2) === 1);
const plus2 = fx("Fleet", [{ id: "r1", ruleType: "stats", stat: "speed", amount: 2, countsAs: "bonus" }]);
const durganH = { ...pc([plus2, fx("Hindered", hind)], [harness]), type: "character" };
console.log(`v0.0.781: Durgan, Speed 6, +2 (a bonus), Bulky, Hindered: ${SM.applySpeedMods(durganH, 6)} (the book: 8 halved is 4; 8 - 1 = 7; the lower is 4)`);
check("a bonus goes before the halving, a penalty with the reductions", SM.applySpeedMods(durganH, 6) === 4);
const std = amount => ({ id: "r1", ruleType: "stats", stat: "defense", defense: "steadiness", amount, countsAs: "bonus" });
const st = DF.steadinessOf(pc([fx("Brace", [std(1)]), fx("Root", [std(1)]), fx("Anchor", [std(1)]), fx("Stone", [std(1)]), fx("Oak", [std(1)])]));
console.log(`Steadiness 1 with five different +1: ${st.total} (${st.parts.map(p => `${p.name} ${p.bonus}`).join(", ")})`);
check("Steadiness adds, to 4", st.total === 5);

console.log("--- (e) shipped slugs two items share (one effect each)");
const host = d => (d.type === "effect" ? "fx" : `it:${d.type}`);
const by = new Map();
for (const d of C.docs.filter(d => Array.isArray(d.system?.rules) && d.system.rules.length)) { const k = `${host(d)}:${slugOf(d.system.slug || d.name.replace(/^\s*Effect:\s*/i, ""))}`; by.set(k, [...(by.get(k) ?? []), d.name]); }
const shared = [...by].filter(([, n]) => n.length > 1);
console.log(shared.length ? shared.map(([k, n]) => `${k}: ${n.join(" / ")}`).join("\n") : "none");
console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exit(1);
