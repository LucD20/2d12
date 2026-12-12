// Run with: node tools/tests/run.mjs (or node tools/tests/t110.mjs)
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
// v0.0.125: passives on Features and Talents (not effects): settings that work by themselves, always or from an Escalation.
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), getRoute: p => "/" + p, escapeHTML: s => s } };
globalThis.Combat = class {}; globalThis.CONFIG = { statusEffects: [], time: {} }; globalThis.Hooks = { on() {}, once() {} };
globalThis.ui = { notifications: { info() {}, warn() {}, error() {} } }; globalThis.game = { settings: { get: () => true }, user: { id: "u" }, socket: { on() {}, emit() {} } };
const S = a => new Set(a);
const P = await import(ROOTURL + "module/passives.mjs");
const E = await import(ROOTURL + "module/effects.mjs");
const D = await import(ROOTURL + "module/defense.mjs");
const feat = (name, rules, type = "feature") => ({ id: name.toLowerCase().replace(/\W+/g, ""), name, type, system: { rules } });
const aegis = feat("Aegis", [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["roll:save"] }]);
const vigil = feat("Divine Vigil", [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["roll:save", { atLeast: ["self:escalation", 2] }] }]);
const stance = feat("Hallowed Stance", [{ ruleType: "stats", stat: "defense", defense: "armor", amount: 1, countsAs: "bonus", when: [{ atLeast: ["self:escalation", 2] }] }]);
const nothing = feat("Divine Power", []);
const mixed = feat("Sacred Oath", [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["roll:check"] }, { ruleType: "stats", stat: "defense", defense: "ward", amount: 1, countsAs: "bonus", when: [{ atLeast: ["self:escalation", 3] }] }]);
const pc = esc => ({ name: "Kai", type: "character", system: { escalation: esc, attributes: { body: 2 }, armor: "unarmored", armorValue: 0 }, effects: [], itemTypes: { feature: [aegis, vigil, stance, nothing, mixed], talent: [], weapon: [], action: [] } });
console.log("passives found:", P.passiveSources(pc(0)).map(p => `${p.name} (from Escalation ${(p.getFlag("twod12", "rules") ?? []).map(r => (r.when ?? []).find(t => t?.atLeast?.[0] === "self:escalation")?.atLeast[1] ?? 0).join("/")})`).join(", "));
for (const esc of [0, 1, 2, 3]) {
  const a = pc(esc);
  const save = E.modifierList(a, S(["__save", "body"])).filter(m => m.match).map(m => m.name).join(" + ") || "none";
  const armor = D.computeDC({ name: "Strike", system: { traits: S(["weapon"]), vs: "", versions: [] }, getFlag: () => undefined }, a, "", { kind: "weapon" }).dc;
  console.log(`Escalation ${esc}: boons on a Save from`, save, "| Armor DC against a Weapon Action:", armor);
}
const src = n => fs.readFileSync(ROOT + n, "utf8");
const tpl = src("templates/item-sheet.hbs"), data = src("module/data.mjs");
console.log("one Feature, two moments (Sacred Oath: a boon always, Ward +1 only at Escalation 3):", [0, 2, 3].map(e => `E${e}: boon on a Check ${E.modifierList(pc(e), S(["__check", "body"])).some(m => m.match && m.name === "Sacred Oath") ? "yes" : "no"}, Ward DC ${D.computeDC({ name: "P", system: { traits: S(["power"]), vs: "", versions: [] }, getFlag: () => undefined }, pc(e), "", { kind: "power" }).dc}`).join(" | "));
console.log("All 8 item hosts carry canonical rules:", (data.match(/rulesFields\(\)/g) || []).length >= 8, "| each rule has its own When it works gate:", tpl.includes("{{#if isPassiveHost}}") && src("module/fxlines.mjs").includes("export function whenLines(") && !tpl.includes('name="system.passiveEscalation"'), "| the rules are one shared part (v0.0.323: the new tab):", (tpl.match(/\{\{\{fxTab\}\}\}/g) || []).length === 2, "| the Effect no longer offers an Escalation minimum:", !tpl.includes('name="system.minEscalation"'));
