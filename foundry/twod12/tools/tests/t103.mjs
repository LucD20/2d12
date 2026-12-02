// Run with: node tools/tests/run.mjs (or node tools/tests/t103.mjs)
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
// Pack 3 (v0.0.607): fxdetails.mjs, settingsmigrate.mjs, templates/parts/settings.hbs and preds.hbs are retired in favor of canonical fxrules.mjs + fxsheet.mjs.
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)), getRoute: p => "/" + p, escapeHTML: s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]) } };
const FX = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const S = a => new Set(a), blank = { attrs: S(), all: S(), any: S(), none: S(), from: S(), tiers: S() };

console.log("--- retired legacy files are gone");
for (const f of ["module/fxdetails.mjs", "module/settingsmigrate.mjs", "templates/parts/settings.hbs", "templates/parts/preds.hbs"])
  console.log(f.padEnd(32), "gone:", !fs.existsSync(ROOT + f));

console.log("--- canonical sentences (fxrules.mjs)");
const cases = [
  { type: "boonbane", boons: 1, banes: 0, all: S(["melee", "strike"]), none: S(["ranged"]) },
  { type: "boonbane", boons: 0, banes: 2, against: true, any: S(["body", "mind"]), byValue: true },
  { type: "damagestep", empowered: 2, all: S(["weapon"]) },
  { type: "bonusdamage", dmg: "1d4", dmgPool: "B", dmgSub: "Fi", tiers: S(["t2", "t3"]), all: S(["weapon"]) },
  { type: "grant", grantAction: "Weapon Attack", grantCount: 1, grantAp: 0, boons: 0 },
  { type: "speed", speedMode: "add", speedFormula: "2" },
  { type: "light", bright: 2, dim: 4 },
  { type: "note", title: "Watch the flank", attrs: S(["body", "instinct"]) }
];
for (const c of cases) {
  const rs = RQ.itemRules({ settings: [{ ...blank, ...c }] });
  console.log(c.type.padEnd(12), "|", rs.map(r => FX.plainText(FX.sentence(r))).join(" ; "));
}
console.log("--- unified Details tab (fxsheet.mjs + item-sheet.hbs)");
const tpl = fs.readFileSync(ROOT + "templates/item-sheet.hbs", "utf8");
const sh = fs.readFileSync(ROOT + "module/item-sheet.mjs", "utf8");
const fxs = fs.readFileSync(ROOT + "module/fxsheet.mjs", "utf8");
for (const k of ["data-fr-q", "@isCondition", "@selfApplied", "data-fr-add"])
  console.log(k.padEnd(20), "new tab:", (tpl + fxs).includes(k), "| listened:", (sh + fxs).includes(k.startsWith("@") ? "ITEM_FIELDS" : `[${k}]`));
console.log("no old 88-checkbox predicate grid:", !tpl.includes("Predicate: applies to rolls whose traits match"), "| no old Add setting button:", !tpl.includes('id="add-setting"'));
console.log("help setting registered:", fs.readFileSync(ROOT + "module/twod12.mjs", "utf8").includes('"effectHelp"'));
