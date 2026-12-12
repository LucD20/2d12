// Run with: node tools/tests/run.mjs (or node tools/tests/t104.mjs)
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
// Editing an applied effect (v0.0.113): what an edit writes back to it, and where a click on it goes.
globalThis.Combat = class {}; globalThis.CONFIG = { statusEffects: [] };
globalThis.Hooks = { on() {}, once() {} };
globalThis.ui = { notifications: { info() {}, warn() {}, error() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async h => h } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), getRoute: p => "/" + p, escapeHTML: s => s } };
globalThis.game = { settings: { get: () => true, register() {} }, user: { id: "u" }, socket: { on() {}, emit() {} } };
const { appliedUpdate } = await import(ROOTURL + "module/fxsync.mjs");
const mkFx = flags => ({ name: "Battle Fervor", flags: { twod12: flags }, getFlag: (s, k) => flags[k] });
const R2 = { until: "rounds", rounds: 2 }, NONE = null;
const sys = (rules, duration = R2) => ({ description: "", rules, ends: { ...(duration ? { duration } : {}), theyUseAction: { when: ["action:trait:power"] } } });
const rider = (uuid, name) => ({ ruleType: "grants", effect: { uuid, name } });
const plainSrc = s => JSON.parse(JSON.stringify(s, (k, v) => v instanceof Set ? [...v] : v));
console.log("--- a boon becomes 2, Speed is added");
let fx = mkFx({ duration: { until: "rounds", rounds: 2 }, remaining: 1, grants: [], source: { conditions: [] } });
let s = sys([{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 2 }, when: ["action:trait:melee"] }, { ruleType: "stats", stat: "speed", amount: 2, countsAs: "increase" }]);
let r = appliedUpdate(fx, s, plainSrc(s), "Battle Fervor", "i.svg");
console.log("name:", r.update.name, "| act rules:", JSON.stringify(r.update["flags.twod12.rules"].filter(x => x.ruleType === "rolls").map(x => ({ boons: x.boonsAndBanes.boons, when: x.when }))), "| speed:", JSON.stringify(r.update["flags.twod12.rules"].filter(x => x.ruleType === "stats" && x.stat === "speed").map(x => ({ countsAs: x.countsAs, amount: x.amount }))));
console.log("same duration: the rounds left stay:", !("flags.twod12.remaining" in r.update), "| source kept:", r.update["flags.twod12.source"].rules.length === 2);
console.log("--- the duration changes: it starts again");
s = sys([], { until: "rounds", rounds: 3 });
r = appliedUpdate(fx, s, plainSrc(s), "Battle Fervor", "i.svg");
console.log(JSON.stringify(r.update["flags.twod12.duration"]), "remaining", r.update["flags.twod12.remaining"]);
console.log("--- a condition with a value keeps its value in the name");
fx = mkFx({ value: 2, baseName: "Empowered", duration: { until: "", rounds: 1 }, source: { conditions: [] } });
s = sys([], NONE);
r = appliedUpdate(fx, s, plainSrc(s), "Empowered", "i.svg");
console.log("name:", r.update.name, "| baseName:", r.update["flags.twod12.baseName"]);
console.log("--- granted uses keep what was spent");
fx = mkFx({ duration: { until: "", rounds: 1 }, grants: [{ spec: "Weapon Attack", count: 2, left: 1, used: ["t1"] }], source: { conditions: [] } });
s = sys([{ ruleType: "grants", action: { name: "Weapon Attack" }, actionAs: "uses", useCount: 3 }], NONE);
r = appliedUpdate(fx, s, plainSrc(s), "X", "i");
console.log("same Action, 2 -> 3 uses, 1 spent:", JSON.stringify(r.update["flags.twod12.grants"].map(g => [g.count, g.left, g.used])));
s = sys([{ ruleType: "grants", action: { name: "Shove" }, actionAs: "uses" }], NONE);
r = appliedUpdate(fx, s, plainSrc(s), "X", "i"); console.log("another Action: fresh:", JSON.stringify(r.update["flags.twod12.grants"].map(g => [g.spec, g.left, g.used])));
console.log("--- conditions it applies");
fx = mkFx({ duration: { until: "", rounds: 1 }, source: { rules: [rider("C.prone", "Prone"), rider("C.emp", "Empowered")] } });
s = sys([rider("C.emp", "Empowered"), rider("C.hind", "Hindered")], NONE);
r = appliedUpdate(fx, s, plainSrc(s), "X", "i");
console.log("added:", r.added.map(c => c.name).join(","), "| removed:", r.removed.map(c => c.name).join(","));
console.log("--- where a click goes");
const { openEffectSheet, setEffectOpener } = await import(ROOTURL + "module/fxopen.mjs");
const log = []; const f = { name: "A", sheet: { render: () => log.push("foundry window") } };
openEffectSheet(f); setEffectOpener(() => (log.push("2d12 editor"), true)); openEffectSheet(f);
setEffectOpener(() => false); openEffectSheet(f); setEffectOpener(() => { throw new Error("x"); });
const warn = console.warn; console.warn = () => {}; openEffectSheet(f); console.warn = warn;
console.log(log.join(" | "));
const src = n => fs.readFileSync(ROOT + n, "utf8");
console.log("panel, sheet and Shift+click use it:", (src("module/effects.mjs").match(/openEffectSheet\(fx\)/g) || []).length, (src("module/actor-sheets.mjs").match(/openEffectSheet\(fx\)/g) || []).length, "| registered:", src("module/twod12.mjs").includes("registerAppliedEditor()"), "| template has the Applied part:", src("templates/item-sheet.hbs").includes("data-apvalue"));
console.log("--- v0.0.114: Exhausted and the form");
const ap = src("module/fxapplied.mjs");
console.log("the form's own fields go to the temporary item:", /_processSubmitData\(event, form, submitData, options = \{\}\) \{ await this\.document\.update\(submitData, options\)/.test(ap), "| Exhausted opens it:", !/if \(!fx \|\| isExhaustedFx\(fx\)\) return false/.test(ap) && ap.includes("src = sourceFromFlags(fx)"), "| Shift+click on Exhausted:", src("module/sleep.mjs").includes("if (shift) { openEffectSheet(fx);"));
const exFx = { name: "Exhausted 2", flags: { twod12: { counter: "exhausted" } }, statuses: new Set(["exhausted"]), getFlag: (s, k) => ({ counter: "exhausted" })[k] };
s = sys([{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 } }], NONE);
r = appliedUpdate(exFx, s, plainSrc(s), "Exhausted", "x.svg");
console.log("Exhausted keeps its name and picture:", !("name" in r.update) && !("img" in r.update), "| gets the bane:", r.update["flags.twod12.rules"][0].boonsAndBanes.banes);
s = sys([], { until: "endOfTurn" });
fx = mkFx({ duration: { until: "rounds", rounds: 2 }, remaining: 2, source: { conditions: [] } });
r = appliedUpdate(fx, s, plainSrc(s), "X", "i"); console.log("Lasts changed from 2 rounds to EoT:", JSON.stringify(r.update["flags.twod12.duration"]));
console.log("--- v0.0.115: an applied effect rebuilds its source from its flags");
const { sourceFromFlags } = await import(ROOTURL + "module/fxsync.mjs");
const old = { name: "Old Blessing", description: "", statuses: new Set(), flags: { twod12: {
  duration: { until: "rounds", rounds: 3 }, ends: { duration: { until: "rounds", rounds: 3 }, theyUseAction: { when: ["action:trait:power"] } },
  grants: [{ spec: "Weapon Attack", count: 2, left: 1, ap: 0, boons: 1, distinct: true, used: [] }],
  rules: [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, empowered: { amount: 1 }, when: ["action:trait:melee", { not: "action:trait:ranged" }] },
    { ruleType: "rolls", whoseRolls: "theirs", extraDamage: [{ dice: "1d6", pool: "M", subtype: "Ho", tiers: [3], text: "Holy" }], when: ["action:trait:weapon"] },
    { ruleType: "rolls", whoseRolls: "theirs", showsNote: { title: "Careful", text: "x" }, when: ["roll:attribute:body"] }, { ruleType: "stats", stat: "speed", amount: "floor(speed/2)", countsAs: "setTo" }] } } };
old.getFlag = (s, k) => old.flags.twod12[k];
const rb = sourceFromFlags(old);
console.log(rb.rules.map(x => `${x.ruleType}${x.boonsAndBanes ? ` ${x.boonsAndBanes.boons ?? 0}/${x.boonsAndBanes.banes ?? 0} E${x.empowered?.amount ?? 0} when=${JSON.stringify(x.when)}` : ""}${x.extraDamage ? ` ${x.extraDamage[0].dice} ${x.extraDamage[0].pool} ${x.extraDamage[0].subtype} ${x.extraDamage[0].tiers}` : ""}${x.stat === "speed" ? ` ${x.countsAs} ${x.amount}` : ""}${x.showsNote ? ` ${x.showsNote.title} ${JSON.stringify(x.when)}` : ""}`).join(" | "));
console.log("ends:", JSON.stringify(rb.ends.duration), JSON.stringify(rb.ends.theyUseAction));
// and back: the same rules come out (duration unchanged)
const back = appliedUpdate(old, rb, rb, "Old Blessing", "i");
console.log("round trip: rules", JSON.stringify(back.update["flags.twod12.rules"][0].when), "| duration unchanged:", !("flags.twod12.duration" in back.update));
console.log("Exhausted with nothing stored:", JSON.stringify({ rules: sourceFromFlags({ flags: { twod12: { counter: "exhausted" } }, statuses: new Set(["exhausted"]), getFlag: () => undefined }).rules, hasValue: sourceFromFlags({ flags: { twod12: { counter: "exhausted" } }, statuses: new Set(["exhausted"]), getFlag: () => undefined }).hasValue }));
console.log("an effect on an item keeps Foundry's window:", src("module/fxapplied.mjs").includes('fx.parent?.documentName !== "Actor") return false'));
