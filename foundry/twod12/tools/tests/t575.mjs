// Run with: node tools/tests/run.mjs (or node tools/tests/t575.mjs; build the packs first)
// v0.0.852 (Lucas, 2026-12-18, M4: "Gap Thrust uses what key? Maybe we can reuse it"; book, Chapter 4, Ignoring Guard): `ignoresGuard` is a key of
// the `rolls` rule ("all", or N: the Guard counts as N lower and loses only what it took). normRule, its words, zero issues, the editor's line;
// guard.mjs absorbGuardIgnoring on the book's example; bonus.mjs guardIgnoredBy for each target (the highest; "all" beats a number; a `when`
// on the target's material); the damage card's row preview names it; Gap Thrust is a rule about itself (its old Action field and the guess from
// its Special are gone).
import fs from "node:fs";
import * as K from "./t501-corpus.mjs";
K.stubs();
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const G = await import(ROOTURL + "module/guard.mjs");
const BN = await import(ROOTURL + "module/bonus.mjs");
const CD = await import(ROOTURL + "module/ccdamage.mjs");

let fails = 0, seq = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const getFlag = function (s, k) { return this.flags?.[s]?.[k]; };
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");

console.log("--- 1. the key");
const all = FR.normRule({ ruleType: "rolls", ignoresGuard: true }), three = FR.normRule({ ruleType: "rolls", ignoresGuard: "3" }), none = FR.normRule({ ruleType: "rolls", ignoresGuard: 0, boonsAndBanes: { boons: 1 } });
console.log(`  true -> ${all.ignoresGuard} | "3" -> ${three.ignoresGuard} | 0 -> ${none.ignoresGuard ?? "(none)"}`);
check("normRule: true or all is all; a number; 0 is none", all.ignoresGuard === "all" && three.ignoresGuard === 3 && none.ignoresGuard === undefined);
const punct = FR.normRule({ ruleType: "rolls", whoseRolls: "theirs", when: ["action:trait:strike", "action:trait:weapon", "target:material:mail"], ignoresGuard: 3 });
const gapRule = { ruleType: "rolls", whoseRolls: "theirs", when: ["action:name:gap-thrust"], ignoresGuard: "all" };
console.log(`  on a weapon: "${FR.plainText(FR.sentence(punct, { host: "weapon" }))}"`);
console.log(`  on Gap Thrust: "${FR.plainText(FR.sentence(FR.normRule(gapRule), { host: "action" }))}"`);
check("no issues; a buff", !FR.ruleIssues(punct).length && !FR.ruleIssues(FR.normRule(gapRule)).length, [FR.ruleIssues(punct), FR.ruleIssues(FR.normRule(gapRule))]);
check("the editor: its line and its control", src("module/fxlines.mjs").includes('L("ignoresGuard", "does", "Ignores Guard"') && src("module/fxsheet.mjs").includes('ignoresGuard: r => grid('));

console.log("--- 2. the Guard counts as N lower (the book's example: 9 damage, Guard 5)");
const dmg = n => ({ B: { l: n, n: 0 }, M: { l: 0, n: 0 } });
const mail = G.absorbGuardIgnoring(5, dmg(9), 3), plate = G.absorbGuardIgnoring(5, dmg(9), 0), past = G.absorbGuardIgnoring(5, dmg(9), "all"), over = G.absorbGuardIgnoring(5, dmg(9), 8);
const line = r => `Guard takes ${r.taken}, the creature takes ${r.a.B.l}, Guard left ${r.guard}`;
console.log(`  Puncture 3 vs Mail: ${line(mail)} | vs Plate: ${line(plate)} | all: ${line(past)} | 8 of 5: ${line(over)}`);
check("Mail: the Guard counts as 2 and takes 2, 7 through, 3 left", mail.taken === 2 && mail.a.B.l === 7 && mail.guard === 3);
check("Plate (nothing ignored): 5 and 4", plate.taken === 5 && plate.a.B.l === 4 && plate.guard === 0);
check("all, or more than the Guard: everything through, the Guard whole", past.taken === 0 && past.a.B.l === 9 && past.guard === 5 && over.taken === 0 && over.guard === 5);
const small = G.absorbGuardIgnoring(5, dmg(1), 3);
check("a small hit: the Guard takes only the damage", small.taken === 1 && small.a.B.l === 0 && small.guard === 4, small);
check("damage.mjs applies it through absorbGuardIgnoring", src("module/damage.mjs").includes("absorbGuardIgnoring(actor.system.guard, a, opts.ignoresGuard ?? 0"));

console.log("--- 3. each target's ignored Guard (bonus.mjs guardIgnoredBy)");
const armorItem = m => ({ id: `ar${++seq}`, type: "armor", name: `${m} armor`, system: { worn: true, category: "medium", material: m, rules: [] }, getFlag: () => undefined });
const ruled = (name, rules) => ({ id: `it${++seq}`, uuid: `Item.it${seq}`, type: "feature", name, system: { rules: rules.map(r => FR.normRule(r)) }, flags: {}, getFlag });
const creature = (name, type, items = []) => {
  const itemTypes = {}; for (const i of items) (itemTypes[i.type] ??= []).push(i);
  return { id: name, name, uuid: `Actor.${name}`, type, effects: [], items, itemTypes, statuses: new Set(), system: { escalation: 0, guard: 5 }, flags: { twod12: {} }, getFlag, getActiveTokens: () => [] };
};
const soldier = creature("Soldier", "npc", [armorItem("mail")]), knight = creature("Knight", "npc", [armorItem("plate")]);
const mark = creature("Mark", "character", [ruled("Puncture 3 (Mail)", [punct]), ruled("Two Puncture", [{ ...punct, ignoresGuard: 1 }])]);
const strike = new Set(["strike", "weapon", "melee", "__name:Weapon Attack"]);
console.log(`  Mark's Strike: vs the Soldier (Mail) ${BN.guardIgnoredBy(mark, strike, soldier)}, vs the Knight (Plate) ${BN.guardIgnoredBy(mark, strike, knight)}, a Spell vs the Soldier ${BN.guardIgnoredBy(mark, new Set(["spell", "__name:Fire Bolt"]), soldier)}`);
check("by the target's material, only on a [Strike, Weapon]; the highest of two", BN.guardIgnoredBy(mark, strike, soldier) === 3 && BN.guardIgnoredBy(mark, strike, knight) === 0 && BN.guardIgnoredBy(mark, new Set(["spell", "__name:Fire Bolt"]), soldier) === 0);
const dirker = creature("Sylwen", "character", [{ ...ruled("Gap Thrust", [gapRule]), type: "action", system: { rules: [FR.normRule(gapRule)], versions: [] } }]);
console.log(`  Gap Thrust vs the Knight: ${BN.guardIgnoredBy(dirker, new Set(["strike", "weapon", "arms", "__name:Gap Thrust"]), knight)} | her Weapon Attack: ${BN.guardIgnoredBy(dirker, strike, knight)}`);
check("Gap Thrust: all, on its own roll only", BN.guardIgnoredBy(dirker, new Set(["strike", "weapon", "arms", "__name:Gap Thrust"]), knight) === "all" && BN.guardIgnoredBy(dirker, strike, knight) === 0);

console.log("--- 4. the damage card's row");
const comps = [{ pool: "B", sub: "Pi", total: 9 }];
const shown = ig => CD.rowPreview(comps, soldier, { ig }).mods.filter(m => m.kind === "guard").map(m => `${m.label} ${m.v}`).join(", ") || "no Guard line";
console.log(`  ig 0: ${shown(0)} | ig 3: ${shown(3)} | ig all: ${shown("all")}`);
check("it names what it ignores", shown(0) === "Guard -5" && shown(3) === "Guard (3 of 5 ignored) -2" && shown("all") === "Guard (all 5 ignored) 0");   // v0.0.880: "all" names itself (was: no Guard line)
check("each row keeps its own ig; a retarget asks the rules again", /\.\.\.\(ig \? \{ ig \} : \{\}\)/.test(src("module/ccdamage.mjs")) && src("module/ccdamage.mjs").includes("guardIgnoredBy(user, s.igTraits, t.actor"));

console.log("--- 5. Gap Thrust moved onto the rule");
const gear = JSON.parse(src("../../book/cards/stage0/gear.json")), gt = (gear.cards ?? gear).find(c => c.name === "Gap Thrust");
check("its card holds the rule, no field; ActionData and cardgen don't know the old field", JSON.stringify(gt.foundry.rules) === JSON.stringify([gapRule]) && gt.foundry.ignoresGuard === undefined
  && !src("module/data.mjs").includes("ignoresGuard") && !src("tools/cardgen.mjs").includes("ignoresGuard"));

console.log(fails ? `${fails} failed` : "all ok");
if (fails) process.exit(1);
