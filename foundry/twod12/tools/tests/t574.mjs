// Run with: node tools/tests/run.mjs (or node tools/tests/t574.mjs; build the packs first)
// v0.0.851 (Lucas, 2026-12-18, the armor materials M1 to M3; book, Chapter 15, Armor Materials; Chapter 14, Natural Armor): an armor's material
// (ArmorData.material, the 17 armors from the book's table, the item sheet's select); the fact X:material (the worn armor's, else a `stats`
// material rule's, else "none"; PCs and NPCs alike), its words and checks; Natural Armor as `{ ruleType: "stats", stat: "material" }` (normRule,
// sentence, label, the editor's line and control, zero issues) and its five Creature Features.
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const FA = await import(ROOTURL + "module/facts.mjs");
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const FL = await import(ROOTURL + "module/fxlines.mjs");
const { TWOD12 } = await import(ROOTURL + "module/config.mjs");

let fails = 0, seq = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const getFlag = function (s, k) { return this.flags?.[s]?.[k]; };
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const json = f => JSON.parse(src(f));

console.log("--- 1. M1: the material on every armor");
console.log(`  the list: ${Object.values(TWOD12.armorMaterials).join(", ")}`);
const dir = new URL("packs/_source/weapons/", ROOTURL), armors = fs.readdirSync(dir).filter(f => f.endsWith(".json") && !f.startsWith("_")).map(f => JSON.parse(fs.readFileSync(new URL(f, dir), "utf8"))).filter(d => d.type === "armor");
console.log(`  ${armors.map(a => `${a.name}: ${a.system.material}`).join(" | ")}`);
check("17 armors, each with one of the five", armors.length === 17 && armors.every(a => a.system.material in TWOD12.armorMaterials), armors.map(a => [a.name, a.system.material]));
check("the book's table: Hauberk Mail, Brigandine Scale, Gambeson Cloth, Buff Coat Leather, Field Harness Plate", ["Hauberk:mail", "Brigandine:scale", "Gambeson:cloth", "Buff Coat:leather", "Field Harness:plate"].every(p => { const [n, m] = p.split(":"); return armors.find(a => a.name === n)?.system.material === m; }));
check("the description names it", /<b>Medium, Mail\.<\/b>/.test(armors.find(a => a.name === "Hauberk").system.description));
check("ArmorData has it; the item sheet's select; not on the inventory row (Lucas: his inventory pass later)", /material: choice\(TWOD12\.armorMaterials, "cloth"\)/.test(src("module/data.mjs"))
  && src("templates/item-sheet.hbs").includes('name="system.material"') && src("module/item-sheet.mjs").includes("armorMaterials: TWOD12.armorMaterials"));

console.log("--- 2. M2: the fact X:material");
for (const t of ["target:material:mail", { not: "target:material:mail" }, "self:material:plate", "self:material:none", "user:material:leather", "origin:material:scale"]) console.log(`  ${JSON.stringify(t)}: "${FA.termWords(t)}"`);
check("valid for the four creatures; a sixth material is not", ["target", "self", "user", "origin"].every(x => !FA.termIssues(`${x}:material:mail`).length) && FA.termIssues("target:material:steel").length > 0);
const armorItem = m => ({ id: `ar${++seq}`, type: "armor", name: `${m} armor`, system: { worn: true, category: "medium", material: m, rules: [] }, getFlag: () => undefined });
const natural = m => ({ id: `ft${++seq}`, type: "feature", name: `Natural Armor (${m})`, system: { rules: [FR.normRule({ ruleType: "stats", stat: "material", material: m })] }, flags: {}, getFlag });
const creature = (name, type, items = []) => {
  const itemTypes = {}; for (const i of items) (itemTypes[i.type] ??= []).push(i);
  return { id: name, name, uuid: `Actor.${name}`, type, effects: [], items, itemTypes, statuses: new Set(), system: { escalation: 0 }, flags: { twod12: {} }, getFlag, getActiveTokens: () => [] };
};
const soldier = creature("Soldier", "npc", [armorItem("mail")]), knight = creature("Knight", "character", [armorItem("plate")]);
const drake = creature("Drake", "npc", [natural("scale")]), both = creature("Armored Drake", "npc", [natural("scale"), armorItem("mail")]);
const goblin = creature("Goblin", "npc"), ragde = creature("Ragde", "character");
console.log(`  materialOf: Soldier ${RQ.materialOf(soldier)}, Knight ${RQ.materialOf(knight)}, Drake ${RQ.materialOf(drake)}, Armored Drake ${RQ.materialOf(both)}, Goblin ${RQ.materialOf(goblin)}, Ragde ${RQ.materialOf(ragde)}`);
check("worn armor (PC or NPC), else Natural Armor, else none; worn armor wins", RQ.materialOf(soldier) === "mail" && RQ.materialOf(knight) === "plate" && RQ.materialOf(drake) === "scale"
  && RQ.materialOf(both) === "mail" && RQ.materialOf(goblin) === "none" && RQ.materialOf(ragde) === "none");
const vs = (roller, target, t) => FA.testWhen([t], RQ.forTarget(RQ.rollFacts(roller, new Set(["strike", "weapon"]), { point: "R2" }), target)).answer;
console.log(`  a Strike by Ragde: vs the Soldier target:material:mail ${vs(ragde, soldier, "target:material:mail")}, vs the Knight ${vs(ragde, knight, "target:material:mail")}, vs the Goblin target:material:none ${vs(ragde, goblin, "target:material:none")}`);
check("read on the target at a roll", vs(ragde, soldier, "target:material:mail") === "holds" && vs(ragde, knight, "target:material:mail") === "fails" && vs(ragde, goblin, "target:material:none") === "holds");
const me = (who, t) => FA.testWhen([t], RQ.standingFacts(who)).answer;
check("read on the bearer (self)", me(knight, "self:material:plate") === "holds" && me(drake, "self:material:scale") === "holds" && me(goblin, "self:material:mail") === "fails");

console.log("--- 3. M3: Natural Armor, a stats rule");
const nat = FR.normRule({ ruleType: "stats", stat: "material", material: "scale", amount: 2 });
console.log(`  stored: ${JSON.stringify({ ...(FR.sparseRule ? FR.sparseRule(nat) : nat), id: undefined })} | sentence: "${FR.plainText ? FR.plainText(FR.sentence(nat)) : FR.sentence(nat)}" | label: "${FR.ruleLabel(nat)}"`);
check("normRule keeps the material and drops an amount; a bad one is Cloth", nat.material === "scale" && nat.amount === undefined && FR.normRule({ ruleType: "stats", stat: "material", material: "steel" }).material === "cloth");
check("no issues", !FR.ruleIssues(nat).length, FR.ruleIssues(nat));
const lines = (FL.TYPE_LINES?.stats ?? []).filter(l => l.applies ? l.applies(nat) : true).map(l => l.key ?? l.path ?? l[0]);
console.log(`  the editor's lines: ${JSON.stringify(lines)}`);
check("the editor shows its material line and no amount", src("module/fxlines.mjs").includes('L("material", "counts as", "The material"') && src("module/fxsheet.mjs").includes('material: r => seg("material"'));
const feats = ["Cloth", "Leather", "Mail", "Scale", "Plate"].map(m => json(`packs/_source/features/natural-armor-${m.toLowerCase()}.feature.json`));
check("five Creature Features, each one rule of its material", feats.every((f, i) => f.system.rules.length === 1 && f.system.rules[0].stat === "material" && f.system.rules[0].material === ["cloth", "leather", "mail", "scale", "plate"][i]));
console.log(`  Natural Armor (Scale): flavor "${feats[3].system.flavor}" | ${feats[3].system.description.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 140)}`);

console.log(fails ? `${fails} failed` : "all ok");
if (fails) process.exit(1);
