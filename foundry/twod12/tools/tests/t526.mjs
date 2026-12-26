// Run with: node tools/tests/run.mjs (or node tools/tests/t526.mjs)
// v0.0.772 (P2, archive/foundry-plans/p2-plan.md section 4; the book: Draining): the armor's Surge costs as data. X2, `stats` surgeStart (the encounter's starting
// Surge: hooks.mjs startSurgeOf, read by escalation.mjs startAtOne); X3, `changesAction` surgeCost with oncePer (hooks.mjs effectiveSurge, paid and
// stamped by actions.mjs). Lucas's Q7: Heavy's tax only on the caster's own turns, and a spell off its turn doesn't use up the turn's "first".
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const H = await import(ROOTURL + "module/hooks.mjs");
const { docs } = await import("../content.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const armorItem = name => { const d = docs.find(x => x.type === "armor" && x.name === name); return { id: "arm", uuid: "Item.arm", name, type: "armor", system: { ...structuredClone(d.system), worn: true }, flags: { twod12: {} }, getFlag(s, k) { return this.flags.twod12[k]; } }; };
const fxOf = (id, name, rules) => { const fl = { rules: rules.map(r => FR.normRule(r)) }; return { id, name, disabled: false, statuses: new Set(), origin: "", flags: { twod12: fl }, getFlag: (s, k) => fl[k] }; };
const pc = (name, armor = null, effects = []) => ({ id: name, uuid: `Actor.${name}`, name, type: "character", effects, statuses: new Set(), items: armor ? [armor] : [], itemTypes: { armor: armor ? [armor] : [] }, system: { escalation: 0, surge: 3 }, flags: { twod12: {} }, getFlag(s, k) { return this.flags.twod12[k]; } });
const spell = (traits, surge = 1, ranks = "") => ({ name: "Fire Bolt", type: "action", system: { traits: new Set(traits), ranks, surgeCost: surge, slug: "" }, flags: { twod12: {} }, getFlag(s, k) { return this.flags.twod12[k]; } });
const fireBolt = spell(["spell", "ranged"], 1, "Fire 1 • Evocation 1"), strike = spell(["strike", "melee", "weapon"], 0), freeSpell = spell(["spell"], 0, "Fire 1 • Evocation 1");

console.log("--- X2: surgeStart (the encounter's starting Surge)");
const start = (a, base) => { const r = H.startSurgeOf(a, base); return `${r.surge} (${r.why})`; };
for (const n of ["Gambeson", "Brigandine", "Gothic Harness"]) console.log(`Kaela in a ${n}, Escalation 2:`, start(pc("Kaela", armorItem(n)), 2));
console.log("in a Gothic Harness at 0: never below 0:", start(pc("Kaela", armorItem("Gothic Harness")), 0), "| no armor:", start(pc("Kaela"), 2));
check("Light full, Medium and Heavy -1, min 0", H.startSurgeOf(pc("K", armorItem("Gambeson")), 2).surge === 2 && H.startSurgeOf(pc("K", armorItem("Brigandine")), 2).surge === 1 && H.startSurgeOf(pc("K", armorItem("Gothic Harness")), 2).surge === 1 && H.startSurgeOf(pc("K", armorItem("Gothic Harness")), 0).surge === 0);
const sw = fxOf("sw", "Steady Breath", [{ ruleType: "limits", ignoresDrawbacks: ["draining"] }]);
console.log("a switch \"Draining doesn't apply\" (Steady Breath) in a Brigandine:", start(pc("Kaela", armorItem("Brigandine"), [sw]), 2));
check("the switch lifts both Surge rules", H.startSurgeOf(pc("K", armorItem("Brigandine"), [sw]), 2).surge === 2);

console.log("--- X3: surgeCost (Heavy's Draining: the first spell on each of the caster's turns)");
const kaela = pc("Kaela", armorItem("Gothic Harness")), orc = { uuid: "Actor.orc" };
const combat = { started: true, id: "c1", round: 1, turn: 0, combatant: { id: "cbK" }, combatants: [{ id: "cbK", actor: kaela }, { id: "cbO", actor: orc }] };
const cost = (a, item, c = combat) => { const r = H.effectiveSurge(a, item, { surge: item.system.surgeCost, ap: 1 }, { combat: c }); return r; };
const say = r => `${r.cost}${r.changes.length ? ` (${r.changes.map(x => `${x.n > 0 ? "+" : ""}${x.n} ${x.name}`).join(", ")})` : ""}`;
globalThis.game.combat = combat;
const first = cost(kaela, fireBolt);
console.log("Kaela's turn, Fire Bolt (1 Surge):", say(first), "| stamps:", JSON.stringify(first.stamps));
console.log("refused (not paid): asked again, still the first:", say(cost(kaela, fireBolt)));
kaela.flags.twod12.once = { ...first.stamps };   // actions.mjs writes them once the cost is paid
const second = cost(kaela, fireBolt);
console.log("paid; a second Fire Bolt this turn:", say(second), "| a Strike:", say(cost(kaela, strike)));
const next = { ...combat, round: 2 };
globalThis.game.combat = next;
const nextFb = cost(kaela, fireBolt, next), nextFree = cost(kaela, freeSpell, next), nextStrike = cost(kaela, strike, next);
console.log("next round, her turn: Fire Bolt", say(nextFb), "| a 0-Surge spell first:", say(nextFree), "| a Strike:", say(nextStrike));
const orcTurn = { ...combat, round: 2, turn: 1, combatant: { id: "cbO" } };
globalThis.game.combat = orcTurn;
const off = cost(kaela, fireBolt, orcTurn);
console.log("on the Orc's turn (a Reaction spell):", say(off), "| stamps none:", !Object.keys(off.stamps).length);
globalThis.game.combat = null;
const outside = cost(kaela, fireBolt, null);
console.log("out of an encounter:", say(outside));
check("first spell +1, second not, next turn +1 (a 0-Surge one costs 1), other turns and outside never, a non-spell never", first.cost === 2 && second.cost === 1 && nextFb.cost === 2 && nextFree.cost === 1 && nextStrike.cost === 0 && off.cost === 1 && !Object.keys(off.stamps).length && outside.cost === 1);
const cheap = fxOf("ch", "Ember Focus", [{ ruleType: "changesAction", what: "surgeCost", amount: -1, when: ["action:path:fire"] }]);
const sylwen = pc("Sylwen", armorItem("Gambeson"), [cheap]);
console.log("Ember Focus (a [Fire] Action costs 1 less Surge): Fire Bolt", say(cost(sylwen, fireBolt, null)), "| a 0-Surge [Fire] spell", say(cost(sylwen, freeSpell, null)), "| a Strike", say(cost(sylwen, strike, null)));
check("a lower cost, never below 0", cost(sylwen, fireBolt, null).cost === 0 && cost(sylwen, freeSpell, null).cost === 0);

console.log("--- the words and the check");
for (const r of [{ ruleType: "stats", stat: "surgeStart", amount: -1 }, { ruleType: "changesAction", what: "surgeCost", amount: 1, oncePer: "turn", when: ["action:trait:spell", "self:own-turn"] }, cheap.flags.twod12.rules[0]])
  console.log(FR.plainText(FR.sentence(r, { host: "armor" })), "|", FR.ruleLabel(r), "| issues:", JSON.stringify(FR.ruleIssues(FR.sparseRule ? FR.sparseRule(r) : r, { host: "armor" })), "| point:", FR.rulePoints(r).map(x => x.point).join(","));
console.log("normRule: surgeCost amount 2.7 ->", FR.normRule({ ruleType: "changesAction", what: "surgeCost", amount: 2.7, oncePer: "round" }).amount, "| oncePer round dropped:", !("oncePer" in FR.normRule({ ruleType: "changesAction", what: "surgeCost", amount: 1, oncePer: "round" })), "| oncePer on apCost dropped:", !("oncePer" in FR.normRule({ ruleType: "changesAction", what: "apCost", toAp: 1, oncePer: "turn" })));
const src = fs.readdirSync(new URL("module/", ROOTURL)).filter(f => f.endsWith(".mjs")).map(f => fs.readFileSync(new URL(`module/${f}`, ROOTURL), "utf8")).join("\n");
check("no module line holds heavySpellTurn or category === \"heavy\"", !/heavySpellTurn|category\s*===\s*["']heavy["']/.test(src));
if (fails) { console.log(`${fails} failed`); process.exit(1); }
