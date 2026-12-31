// Run with: node tools/tests/run.mjs (or node tools/tests/t582.mjs; build the packs first)
// v0.0.863 (Lucas, 2026-12-18, "Build E1 to E3"; foundry/party1-auto-plan.md section 2): E1, the fact X:guard (Vicious Swing's 2 extra damage
// against a target with Guard); E2, the value X:condition:any and an extra damage of the Action's pool and subtype (Feed on Misery's 1d8!, once a
// round); E3, a target's own `againstThem` rule that lowers its Cover by one level (Mind Needle's Strained line: Mind Needle (Exposed)).
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const FA = await import(ROOTURL + "module/facts.mjs");
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const AU = await import(ROOTURL + "module/automation.mjs");
const BO = await import(ROOTURL + "module/bonus.mjs");
const FL = await import(ROOTURL + "module/fxlines.mjs");

let fails = 0, seq = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const getFlag = function (s, k) { return this.flags?.[s]?.[k]; };
const read = (dir, name, type) => JSON.parse(fs.readFileSync(new URL(`packs/_source/${dir}/${FA.slugOf(name)}.${type}.json`, ROOTURL), "utf8"));
const item = (doc, type) => ({ id: `it${++seq}`, type, name: doc.name, system: doc.system, flags: {}, getFlag: () => undefined });
const creature = (name, { items = [], effects = [], guard = 0, type = "npc" } = {}) => {
  const a = { id: name, name, uuid: `Actor.${name}`, type, effects, items, statuses: new Set(), system: { escalation: 0, guard }, flags: { twod12: {} }, getFlag, getActiveTokens: () => [] };
  a.itemTypes = {}; for (const i of items) (a.itemTypes[i.type] ??= []).push(i);
  return a;
};
const applied = (doc, origin = "Actor.Tirza", extra = {}) => ({ id: `fx${++seq}`, name: doc.name, origin, disabled: false, statuses: new Set(extra.statuses ?? []),
  flags: { twod12: { rules: RQ.itemRules(doc.system), value: extra.value, slug: FA.slugOf(doc.name), source: { isCondition: !!doc.system.isCondition }, ...(extra.cause ? { cause: extra.cause } : {}) } }, getFlag });

console.log("--- 1. The facts: X:guard (a number) and X:condition:any");
for (const t of [{ atLeast: ["target:guard", 1] }, { atLeast: ["self:guard", 3] }, "target:condition:any", { not: "self:condition:any" }]) {
  const r = { ruleType: "rolls", whoseRolls: "theirs", when: [t], boonsAndBanes: { boons: 1 } };
  const iss = FR.ruleIssues(FR.normRule(r));
  console.log(`  ${JSON.stringify(t)}: "${FR.whenText ? FR.whenText([t]) : ""}" | issues: ${JSON.stringify(iss)}`);
  check(`${JSON.stringify(t)} is a valid term`, !iss.length);
}
check("a bare target:guard is refused (a number)", FA.termIssues("target:guard").length > 0);
check("the editor offers Any condition first", FL.valuesFor("target:condition")[0]?.[0] === "any");
const riled = read("conditions", "Riled", "effect");
const riledBy = (originUuid, traits) => creature("Orc", { effects: [applied(riled, originUuid, { value: 1, statuses: ["riled"], cause: { originUuid, actionName: "Hexing Stare", traits } })] });
const plain = creature("Orc"), guarded = creature("Orc", { guard: 4 }), conded = riledBy("Actor.Tirza", ["witch", "spell"]);
const v = a => RQ.creatureView(a);
console.log(`  guard: ${v(plain).guard} / ${v(guarded).guard} | any condition: ${v(plain).condition("any")} / ${v(conded).condition("any")}`);
check("the view reads Guard and any condition", v(plain).guard === 0 && v(guarded).guard === 4 && !v(plain).condition("any") && !!v(conded).condition("any"));

console.log("--- 2. 2 extra damage against a target with Guard (Vicious Swing's old line; since v0.1.31 a rule of this test, the card lost it)");
const vsDoc = read("actions", "Vicious Swing", "action"), vsTalent = read("features", "Vicious Swing", "talent");
check("the shipped card has no rule any more", !(vsDoc.system.rules ?? []).length && !(vsTalent.system.rules ?? []).length);
vsDoc.system.rules = [{ id: "r1", ruleType: "rolls", whoseRolls: "theirs", extraDamage: [{ dice: "2", asAction: true }], when: ["action:name:vicious-swing", { atLeast: ["target:guard", 1] }] }];
const thaug = creature("Thaugrim", { type: "character", items: [item(vsDoc, "action")] });
const vsTraits = new Set([...vsDoc.system.traits, "__action", "__name:Vicious Swing"]), vsVersion = vsDoc.system.versions[0];
const vs = (t, traits = vsTraits) => BO.collectBonuses(thaug, traits, 2, { target: t, version: vsVersion }).filter(b => b.effect === "Vicious Swing");
const g4 = vs(guarded), g0 = vs(plain), other = vs(guarded, new Set([...vsDoc.system.traits, "__action", "__name:Basic Attack"]));
console.log(`  Guard 4: ${JSON.stringify(g4.map(x => [x.dmg, x.pool, x.sub]))} | no Guard: ${g0.length} | another Action against Guard: ${other.length}`);
check("+2 against a target with Guard, of the weapon's subtype (W) and Vigor; none without Guard or on another Action", g4.length === 1 && g4[0].dmg === "2" && g4[0].pool === "B" && g4[0].sub === "W" && !g0.length && !other.length);

console.log("--- 3. Feed on Misery: 1d8! of the spell's pool and subtype against a target with a condition, once a round");
const fom = read("features", "Feed on Misery", "feature"), mn = read("actions", "Mind Needle", "action"), evil = read("actions", "Hexing Stare", "action");
const tirza = creature("Tirza", { type: "character", items: [item(fom, "feature")] });
const spell = new Set(mn.system.traits);
const fomOn = (target, tier, version = mn.system.versions[0], traits = spell) => BO.collectBonuses(tirza, traits, tier, { target, version }).filter(b => b.effect === "Feed on Misery");
const a = fomOn(conded, 2), b = fomOn(plain, 2), c = fomOn(conded, 2, mn.system.versions[0], new Set(["power", "strike"])), d = fomOn(conded, 2, null);
console.log(`  a target with Riled: ${JSON.stringify(a.map(x => [x.dmg, x.pool, x.sub, x.once ? "once" : ""]))} | no condition: ${b.length} | not a [Spell]: ${c.length} | no Version (a preview): ${JSON.stringify(d.map(x => [x.pool, x.sub]))}`);
check("1d8! of Mind Needle's pool (Resolve) and subtype (Psychic), once a round", a.length === 1 && a[0].dmg === "1d8!" && a[0].pool === "M" && a[0].sub === "Ps" && !!a[0].once);
check("nothing against a target with no condition, nor on an Action that isn't a [Spell]", !b.length && !c.length);
check("v0.1.40: nothing against a Riled that another creature's [Witch] Action gave, nor one of their own Actions without [Witch]", !fomOn(riledBy("Actor.Other", ["witch"]), 2).length && !fomOn(riledBy("Actor.Tirza", ["spell"]), 2).length);
const noDmg = { ...mn.system.versions[0], t2: [] };
check("nothing on a Tier that deals no damage", !fomOn(conded, 2, noDmg).length);
console.log(`  its words: ${FR.partSummary(FR.normRule(fom.system.rules[0]), "extraDamage")}`);
check("its words say the Action's", /the Action's/.test(FR.partSummary(FR.normRule(fom.system.rules[0]), "extraDamage")));

console.log("--- 4. Mind Needle (Exposed): the target's Cover 1 level lower against its enemies, its origin too (v0.1.31)");
const ex = read("effects", "Mind Needle (Exposed)", "effect");
const orc = creature("Orc", { effects: [applied(ex, "Actor.Tirza")] });
const traits = new Set(["power", "ranged", "strike"]);
const ally = creature("Ragde", { type: "character" }), self = creature("Tirza", { type: "character" }), friend = creature("Goblin");
const ES = await import(ROOTURL + "module/escalation.mjs");
ES.setMapGate("side", (a, b) => (a === friend ? "ally" : "enemy"));
const lowered = r => AU.coverLoweredOn(orc, r, traits);
console.log(`  Ragde: ${JSON.stringify(lowered(ally))} | the Orc's ally: ${JSON.stringify(lowered(friend))} | Tirza (its origin): ${JSON.stringify(lowered(self))} | no target: ${JSON.stringify(AU.coverLoweredOn(null, ally, traits))}`);
check("an enemy of the bearer lowers its Cover, its origin too; its allies don't", lowered(ally).length === 1 && lowered(self).length === 1 && !lowered(friend).length);
check("no bearer: nothing", !AU.coverLoweredOn(null, ally, traits).length);
check("its rule is valid and ends at the end of the turn", !FR.ruleIssues(FR.normRule(ex.system.rules[0])).length && FR.normEnds(ex.system.ends).duration?.until === "endOfTurn");
check("Mind Needle's Strained line applies it on Tier 3", /@Effect\[[^\]]*Item\.[^|\]]+\|who:targets\|on:3\]/.test(mn.system.stateLines?.strained ?? ""), mn.system.stateLines);
ES.setMapGate("side", null);

if (fails) { console.log(`${fails} FAILED`); process.exit(1); }
