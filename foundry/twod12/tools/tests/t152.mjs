// Run with: node tools/tests/run.mjs (or node tools/tests/t152.mjs)
// v0.0.186 (pack C-a): a Talent's Category, Level and Prerequisites as data (talents.mjs), what the class window's Talent picker will check.
// v0.0.415 (pack CL): templates/actor-sheet.hbs (unused since v0.0.291) is retired to foundry/deprecated/; this test's template checks read actor-sheet-pc.hbs, and a check that prints false was a piece of the old sheet's markup that the redesigned sheet (v0.0.289, v0.0.291) does its own way.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
const CDOCS = (await import(ROOTURL + "tools/tests/_made-up.mjs")).allDocs, cdoc = (n, t = "action") => CDOCS.find(d => d.name === n && d.type === t);   // v0.0.232 (pack CS): the cards are data (book/cards), read from the built content
import fs from "node:fs";
class Fld { constructor(o) { this.o = o; } }
globalThis.foundry = { abstract: { TypeDataModel: class { static migrateData(s) { return s; } } }, data: { fields: { SchemaField: Fld, NumberField: Fld, StringField: Fld, BooleanField: Fld, ArrayField: Fld, SetField: Fld, HTMLField: Fld } }, utils: {} };
const { categoryText } = await import(ROOTURL + "module/config.mjs");
const T = await import(ROOTURL + "module/talents.mjs");
const { TalentData } = await import(ROOTURL + "module/data.mjs");

console.log("--- the head: Category + Level");
console.log([{ group: "combat", category: "Talent", level: 1 }, { group: "mobility", category: "", level: 1 }, { group: "combat", category: "Talent", level: 5 }, { category: "Paladin Feature", level: 1 }].map(categoryText).join(" | "));
console.log("old 'Magic Talent' in the Category:", JSON.stringify(TalentData.migrateData({ category: "Magic Talent" })), "| 'Talent' stays:", JSON.stringify(TalentData.migrateData({ category: "Talent" })));

console.log("--- the Prerequisites line");
const tal = (name, s) => ({ name, type: "talent", system: { level: 1, prereqs: [], prereqMode: "all", ...s } });
const sacred = tal("Test Card 105", { prereqs: [{ kind: "talent", name: "Test Card 69" }, { kind: "trait", name: "divine" }], prereqMode: "any" });
const expertise = tal("Test Card 21", { level: 5, prereqs: [{ kind: "level", value: 5 }] });
const kick = tal("Test Card 63", { prereqs: [{ kind: "talent", name: "Test Card 13" }] });
const strong = tal("Iron Grip", { prereqs: [{ kind: "attribute", name: "body", value: 2 }, { kind: "other", name: "a shield in hand" }] });
for (const t of [sacred, expertise, kick, strong]) console.log(`${t.name}:`, T.prereqLine(t.system));
console.log("old free text when there is no list:", JSON.stringify(T.prereqLine({ requirements: "Test Card 13." })));

console.log("--- can this creature take it?");
const pc = (level, items = [], attributes = {}) => ({ system: { level, attributes }, items });
const act = (name, traits) => ({ type: "action", name, system: { traits: new Set(traits) } });
const show = (who, t) => { const r = T.canTake(who, t); return `${r.ok ? "yes" : "no"}${r.reasons.length ? ` (${r.reasons.join("; ")})` : ""}${r.notes.length ? ` [${r.notes.join("; ")}]` : ""}`; };
const lv1 = pc(1), paladin = pc(1, [act("Smite", ["divine", "strike"])]), blessed = pc(1, [{ type: "talent", name: "Test Card 69" }]), brawler = pc(1, [{ type: "talent", name: "Test Card 13" }]);
console.log("Test Card 105: a level 1 nobody", show(lv1, sacred), "| a Paladin ([Divine] Smite)", show(paladin, sacred), "| with Test Card 69", show(blessed, sacred));
console.log("Test Card 21: level 1", show(lv1, expertise), "| level 5", show(pc(5), expertise));
console.log("Test Card 63: no Test Card 13", show(lv1, kick), "| Test Card 13", show(brawler, kick), "| already a Test Card 63", show(pc(1, [{ type: "talent", name: "Test Card 13" }, { type: "talent", name: "Test Card 63" }]), kick));
console.log("Iron Grip: Body 1", show(pc(1, [], { body: 1 }), strong), "| Body 2", show(pc(1, [], { body: 2 }), strong));
const content = fs.readFileSync(ROOT + "tools/content.mjs", "utf8"), hbs = fs.readFileSync(ROOT + "templates/item-sheet.hbs", "utf8");
console.log("content: Test Card 63 needs Test Card 13 as data", (() => { const k = cdoc("Test Card 63", "talent").system; return k.group === "combat" && k.theme === "Unarmed" && k.prereqs?.[0]?.kind === "talent" && k.prereqs[0].name === "Test Card 13"; })(), "| the Talent sheet: Category, Theme, rows", hbs.includes('name="system.group"') && hbs.includes('name="system.theme"') && hbs.includes("data-pfield"));
console.log("--- v0.0.187");
const { FeatureData } = await import(ROOTURL + "module/data.mjs");
console.log("a Feature's Escalation Passive box from an old 'Archer Escalation' Category:", FeatureData.migrateData({ category: "Archer Escalation" }).escalationPassive, "| 'Paladin Feature':", FeatureData.migrateData({ category: "Paladin Feature" }).escalationPassive, "| on the sheet:", hbs.includes('name="system.escalationPassive"'));
console.log("Prerequisites as one line of chips joined by and / or:", hbs.includes('class="pq-line"') && hbs.includes('data-action="togglePrereqMode"') && hbs.includes("data-prereqadd"), "| Escalation section always shown with a class:", fs.readFileSync(ROOT + "templates/actor-sheet-pc.hbs", "utf8").includes("No Escalation Passives or Actives yet"));
