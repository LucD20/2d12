// Run with: node tools/tests/run.mjs (or node tools/tests/t576.mjs; build the packs first)
// v0.0.853 (Lucas, 2026-12-18, M5: "Ok."; book, Chapter 15, Puncture and Vicious): a wielded weapon's Puncture and Vicious bring built-in rules
// (config weaponPropertyRules, passives.mjs propertySources) for PCs and NPCs alike; weapon:property keeps them to Strikes made with that
// weapon (the roll's __wprop markers). Puncture: ignoresGuard by the target's material. Vicious: 1[D] more on a Critical (bonus.mjs dieDamage, the
// roll's crit). The Greatpick has both; the generator reads "puncture 3 (mail)".
import fs from "node:fs";
import * as K from "./t501-corpus.mjs";
K.stubs();
const ROOTURL = new URL("../../", import.meta.url).href;
const { TWOD12 } = await import(ROOTURL + "module/config.mjs");
const FR = await import(ROOTURL + "module/fxrules.mjs");
const PS = await import(ROOTURL + "module/passives.mjs");
const BN = await import(ROOTURL + "module/bonus.mjs");
const GEN = await import(ROOTURL + "module/gen.mjs");

let fails = 0, seq = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const getFlag = function (s, k) { return this.flags?.[s]?.[k]; };
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");

console.log("--- 1. the generator and the Mattock (v0.0.857: the Greatpick's place)");
const gp = GEN.parseWeaponText("mattock: melee, two-handed, puncture 3 (mail), vicious, pierce/slash, 0/1d6+4/1d6+9");
const sys = GEN.weaponSystemData(gp);
console.log(`  traits ${sys.traits.join(", ")} | puncture ${JSON.stringify(sys.puncture)} | problems ${gp.problems.length}`);
check("puncture 3 (mail) and vicious are read", sys.traits.includes("puncture") && sys.traits.includes("vicious") && sys.puncture?.amount === 3 && sys.puncture?.material === "mail" && !gp.problems.length);
check("a material that isn't one is a problem", GEN.parseWeaponText("pick: melee, pierce, puncture 3 (wood), 0/1d4/1d6").problems.length > 0);
const pack = JSON.parse(src("packs/_source/weapons/mattock.weapon.json"));
check("the compendium's Mattock: Puncture 3 (Mail), Vicious", pack.system.traits.includes("puncture") && pack.system.traits.includes("vicious") && pack.system.puncture?.amount === 3 && pack.system.puncture?.material === "mail");

console.log("--- 2. the built-in sources");
const weapon = (name, traits, o = {}) => ({ id: `w${++seq}`, type: "weapon", name, system: { wielded: true, traits: new Set(traits), puncture: { amount: 3, material: "mail" }, damage: { t1: { count: 0, die: "", mod: 0 }, t2: { count: 1, die: "d6", mod: 5 }, t3: { count: 1, die: "d8", mod: 9 } }, rules: [], ...o }, getFlag: () => undefined });
const armorItem = m => ({ id: `ar${++seq}`, type: "armor", name: `${m} armor`, system: { worn: true, category: "medium", material: m, rules: [] }, getFlag: () => undefined });
const creature = (name, type, items = []) => {
  const itemTypes = {}; for (const i of items) (itemTypes[i.type] ??= []).push(i);
  return { id: name, name, uuid: `Actor.${name}`, type, effects: [], items, itemTypes, statuses: new Set(), system: { escalation: 0, guard: 5 }, flags: { twod12: {} }, getFlag, getActiveTokens: () => [] };
};
const pick = weapon("Greatpick", ["melee", "twohanded", "puncture", "vicious"]);
const mark = creature("Mark", "character", [pick]), ogre = creature("Ogre", "npc", [weapon("Greatpick", ["melee", "twohanded", "puncture", "vicious"])]);
const srcs = PS.propertySources(mark);
for (const s of srcs) console.log(`  ${s.id}: ${s.name}: "${FR.plainText(FR.sentence(s.rules[0], { host: "weapon" }))}"`);
check("two sources (Puncture 3 (Mail), Vicious), each with zero issues", srcs.length === 2 && srcs[0].name === "Puncture 3 (Mail)" && srcs[1].name === "Vicious" && srcs.every(s => !FR.ruleIssues(s.rules[0]).length), srcs.map(s => FR.ruleIssues(s.rules[0])));
const ogreSrc = PS.propertySources(ogre);
check("an NPC's wielded weapon gives them too, its own sources (the weapon is their host)", ogreSrc.length === 2 && PS.passiveSources(ogre).some(s => s.id === ogreSrc[0].id) && ogreSrc[0].hostWeaponId === ogre.items[0].id && srcs[0].hostWeaponId === pick.id);
const stowed = creature("Stowed", "character", [weapon("Greatpick", ["puncture", "vicious"], { wielded: false })]);
check("a weapon not wielded gives none; Puncture 0 gives none", !PS.propertySources(stowed).length && PS.propertySources(creature("Zero", "character", [weapon("Pick", ["puncture"], { puncture: { amount: 0, material: "mail" } })])).length === 0);

console.log("--- 3. Puncture: the target's material, a Strike with that weapon");
const soldier = creature("Soldier", "npc", [armorItem("mail")]), knight = creature("Knight", "npc", [armorItem("plate")]);
const withPick = new Set(["strike", "weapon", "melee", `__weapon:${pick.id}`, "__name:Weapon Attack"]);
const withDagger = new Set(["strike", "weapon", "melee", "__weapon:dagger1", "__name:Weapon Attack"]);
const ig = (t, tr) => BN.guardIgnoredBy(mark, tr, t);
console.log(`  the pick vs Mail ${ig(soldier, withPick)}, vs Plate ${ig(knight, withPick)}; a dagger in the other hand vs Mail ${ig(soldier, withDagger)}`);
check("3 against Mail, 0 against Plate, 0 with another weapon", ig(soldier, withPick) === 3 && ig(knight, withPick) === 0 && ig(soldier, withDagger) === 0);
check("the roll marks its weapon (actions.mjs __weapon, rulequery eventOf)", src("module/actions.mjs").includes('(it.traits.has("weapon") ? weaponMarks(w) : [])') && src("module/rulequery.mjs").includes("`__weapon:${w.id}`") && src("module/rulequery.mjs").includes('s.startsWith("__weapon:")'));

console.log("--- 3b. v0.0.856: two weapons, each its own Puncture (weapon:is:host)");
const pickA = weapon("Greatpick", ["melee", "puncture"]), pickB = weapon("Plate Pick", ["melee", "puncture"], { puncture: { amount: 1, material: "plate" } });
const duo = creature("Duo", "character", [pickA, pickB]);
const tr = w => new Set(["strike", "weapon", "melee", `__weapon:${w.id}`, "__name:Weapon Attack"]);
const g = (w, t) => BN.guardIgnoredBy(duo, tr(w), t);
console.log(`  Greatpick (3, Mail) vs Mail ${g(pickA, soldier)}, vs Plate ${g(pickA, knight)} | Plate Pick (1, Plate) vs Mail ${g(pickB, soldier)}, vs Plate ${g(pickB, knight)}`);
check("each weapon reads only its own Puncture", g(pickA, soldier) === 3 && g(pickA, knight) === 0 && g(pickB, soldier) === 0 && g(pickB, knight) === 1);
console.log(`  the words: "${FR.plainText(FR.sentence(srcs[0].rules[0], { host: "weapon" }))}"`);
check("weapon:is:host is a valid fact; unknown with no weapon named", !FR.ruleIssues(FR.normRule({ ruleType: "rolls", whoseRolls: "theirs", when: ["weapon:is:host"], boonsAndBanes: { boons: 1 } })).length && FR.ruleIssues(FR.normRule({ ruleType: "rolls", whoseRolls: "theirs", when: ["weapon:is:nope"], boonsAndBanes: { boons: 1 } })).length > 0 && BN.guardIgnoredBy(duo, new Set(["strike", "weapon", "melee", "__name:Weapon Attack"]), soldier) === 0);

console.log("--- 4. Vicious: 1[D] more on a Critical");
const bon = (tier, crit, tr = withPick) => BN.collectBonuses(mark, tr, tier, { target: soldier, crit, weapon: pick }).filter(b => b.effect === "Vicious").map(b => b.dmg);
console.log(`  Tier 3 Critical ${JSON.stringify(bon(3, true))} | Tier 3 ${JSON.stringify(bon(3, false))} | Tier 2 Critical ${JSON.stringify(bon(2, true))} | Tier 1 Critical ${JSON.stringify(bon(1, true))} | a dagger ${JSON.stringify(bon(3, true, withDagger))}`);
check("the weapon's die on that Tier, only on a Critical, only with the weapon", bon(3, true)[0] === "1d8!" && !bon(3, false).length && bon(2, true)[0] === "1d6!" && !bon(1, true).length && !bon(3, true, withDagger).length);
check("dieDamage: no weapon keeps the words", BN.dieDamage("1[D]", null, 3) === "1[D]" && BN.dieDamage("2[D]", pick, 3) === "2d8!");
check("the roll passes its Critical and its weapon", (src("module/actions.mjs").match(/crit: !!(?:r\.chk\.crit|chk\?\.crit), weapon: it\.traits\.has\("weapon"\) \? previewWeapon : null/g) ?? []).length === 2);

console.log("--- 5. config");
check("the two properties and their rules", TWOD12.weaponTraits.puncture === "Puncture" && TWOD12.weaponTraits.vicious === "Vicious" && Object.keys(TWOD12.weaponPropertyRules).join() === "puncture,vicious");

console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exitCode = 1;
