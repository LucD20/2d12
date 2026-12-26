// Run with: node tools/tests/run.mjs t656
// v0.0.978 (Lucas: dwarves "dont take the penalty from the Heavy armor property", then "Only Bulky"): the Dwarf's own rule switches Bulky off, in data
// only (limits ignoresDrawbacks); Heavy's other drawbacks and its Resistance stay. Riled and Winded no longer name each other.
import * as K from "./t501-corpus.mjs";
K.stubs();
const RQ = await import("../../module/rulequery.mjs"), SM = await import("../../module/speedmods.mjs");
const { docs, PREGENS } = await import("../content.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const item = (type, name, over = {}) => {
  const d = docs.find(x => x.type === type && x.name === name), id = name.replace(/\W/g, "");
  return { id, uuid: `Item.${id}`, name, type, system: { ...structuredClone(d.system), ...over }, flags: { twod12: {} }, getFlag(s, k) { return this.flags.twod12[k]; } };
};
const pc = (folk, armor) => {
  const f = item("folk", folk), own = folk === "Dwarf" ? [item("feature", "Born to the Weight")] : [], a = armor ? item("armor", armor, { worn: true }) : null;
  return { id: folk + armor, uuid: `Actor.${folk}${armor}`, name: folk, type: "character", effects: [], statuses: new Set(), items: [f, ...own, ...(a ? [a] : [])], itemTypes: { folk: [f], feature: own, armor: a ? [a] : [] }, system: { escalation: 0, attributes: {} }, flags: {}, getFlag() {} };
};
const speed = a => SM.applySpeedMods(a, a.itemTypes.folk[0].system.speed);
const drawbacks = a => [...new Set(["stats", "rolls", "changesAction"].flatMap(t => RQ.rulesOfType(a, t, { classes: [] })).map(x => x.effect).filter(e => e.drawback).map(e => e.name))].sort().join(", ");

for (const armor of docs.filter(d => d.type === "armor" && d.system.category === "heavy").map(d => d.name)) {
  const a = pc("Dwarf", armor);
  check(`Dwarf in ${armor}: Speed 4; Draining, Noisy and Stiff stay`, speed(a) === 4 && drawbacks(a) === "Draining, Noisy, Stiff", [speed(a), drawbacks(a)]);
}
check("Dwarf in Heavy armor keeps Resistance Slash 2", RQ.resistRulesFor(pc("Dwarf", "Field Harness")).some(x => x.rule.subtype === "Sl" && x.rule.amount === 2));
check("Dwarf in no armor: Speed 4", speed(pc("Dwarf", null)) === 4);
check("Human in Heavy armor: Speed 4 (5, Bulky -1)", speed(pc("Human", "Field Harness")) === 4 && /Bulky/.test(drawbacks(pc("Human", "Field Harness"))));
check("Elf in Heavy armor: Speed 5 (6, Bulky -1)", speed(pc("Elf", "Field Harness")) === 5);
const said = JSON.stringify(docs.filter(d => ["Riled", "Winded"].includes(d.name)));
check("Riled and Winded are there and don't name each other", /Your Mind and Appeal|Your Body and Instinct/.test(said) && !/twin/i.test(said));
console.log(fails ? `${fails} FAILED` : "all ok");
process.exitCode = fails ? 1 : 0;
