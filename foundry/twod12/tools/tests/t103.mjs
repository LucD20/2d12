// Run with: node tools/tests/run.mjs (or node tools/tests/t103.mjs)
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
// Pack 3 (v0.0.607): fxdetails.mjs, settingsmigrate.mjs, templates/parts/settings.hbs and preds.hbs are retired in favor of canonical fxrules.mjs + fxsheet.mjs.
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)), getRoute: p => "/" + p, escapeHTML: s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]) } };
const FX = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");

console.log("--- retired legacy files are gone");
for (const f of ["module/fxdetails.mjs", "module/settingsmigrate.mjs", "templates/parts/settings.hbs", "templates/parts/preds.hbs"])
  console.log(f.padEnd(32), "gone:", !fs.existsSync(ROOT + f));

console.log("--- canonical sentences (fxrules.mjs)");
const cases = [
  ["boonbane", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["action:trait:melee", "action:trait:strike", { not: "action:trait:ranged" }] }],
  ["boonbane", { ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { banes: 2, timesValue: true }, when: [{ or: ["roll:attribute:body", "roll:attribute:mind"] }] }],
  ["damagestep", { ruleType: "rolls", whoseRolls: "theirs", empowered: { amount: 2 }, when: ["action:trait:weapon"] }],
  ["bonusdamage", { ruleType: "rolls", whoseRolls: "theirs", extraDamage: [{ dice: "1d4", pool: "B", subtype: "Fi", tiers: [2, 3] }], when: ["action:trait:weapon"] }],
  ["grant", { ruleType: "grants", action: { name: "Weapon Attack" }, actionAs: "uses" }],
  ["speed", { ruleType: "stats", stat: "speed", amount: 2, countsAs: "increase" }],
  ["light", { ruleType: "senses", light: { bright: 2, dim: 2, color: "#ffd27a", alpha: 0.5 } }],
  ["note", { ruleType: "rolls", whoseRolls: "theirs", showsNote: { title: "Watch the flank", text: "" }, when: [{ or: ["roll:attribute:body", "roll:attribute:instinct"] }] }]
];
for (const [type, r] of cases) {
  const rs = RQ.itemRules({ rules: [r] });
  console.log(type.padEnd(12), "|", rs.map(r => FX.plainText(FX.sentence(r))).join(" ; "));
}
console.log("--- unified Details tab (fxsheet.mjs + item-sheet.hbs)");
const tpl = fs.readFileSync(ROOT + "templates/item-sheet.hbs", "utf8");
const sh = fs.readFileSync(ROOT + "module/item-sheet.mjs", "utf8");
const fxs = fs.readFileSync(ROOT + "module/fxsheet.mjs", "utf8");
for (const k of ["data-fr-q", "@isCondition", "@appliedToUser", "data-fl-wval"])
  console.log(k.padEnd(20), "new tab:", (tpl + fxs).includes(k), "| listened:", (sh + fxs).includes(k.startsWith("@") ? "ITEM_FIELDS" : `[${k}]`));
console.log("no old 88-checkbox predicate grid:", !tpl.includes("Predicate: applies to rolls whose traits match"), "| no old Add setting button:", !tpl.includes('id="add-setting"'));
console.log("help setting registered:", fs.readFileSync(ROOT + "module/twod12.mjs", "utf8").includes('"effectHelp"'));
