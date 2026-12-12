// Run with: node tools/tests/run.mjs (or node tools/tests/t13.mjs)
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
globalThis.Combat = class {};
globalThis.foundry = { applications: { api: { DialogV2: {} }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {} };
globalThis.game = { socket: { emit() {}, on() {} }, user: {} };
globalThis.document = { createElement: () => { const el = { classList: { add() {} }, dataset: {}, append() {}, set innerHTML(v) { this.html = v; } }; return el; } };
const cfgList = [];
globalThis.CONFIG = { TextEditor: { enrichers: [] } };
const { parseInline, registerInline } = await import(ROOTURL + "module/inline.mjs");
registerInline();
const enr = CONFIG.TextEditor.enrichers[0];
const run = async text => { const out = []; for (const m of text.matchAll(enr.pattern)) { const el = await enr.enricher(m); out.push(el?.html ?? (el && "group")); } return out; };
console.log(await run("@Check[body|dc:14|label: Paladin's Attack] @Check[body|dc:14] @Check[mind] @Damage[1d6[mind]|label:Hit] @Template[emanation|distance:2] @Template[burst|distance:3|label:Boom]"));
// v0.0.751 (Lucas, 2026-12-12: "Mind Check DC 13", "Mind Check vs. Instinct", the Attributes in full, a Save "Instinct Save DC 14"): the name, then the DC
const M = await import(ROOTURL + "module/inline.mjs");
console.log("labels:", [["Save", { attr: "instinct", dc: 14 }], ["Check", { attr: "mind", dc: 13 }], ["Check", M.parseInline("Check", "mind|vs:instinct")], ["Check", { attr: "body", dc: 15, dcSet: true, label: "Climb" }], ["Check", { attr: "mind", dc: 13 }, "Mind Check"], ["Check", M.parseInline("Check", "appeal|roll:action|dc:targets"), "Appeal roll"], ["Check", M.parseInline("Check", "appeal|dc:targets")], ["Save", { attr: "body", dc: 12, label: "DC 12 Body Save" }]].map(([k, c, b]) => M.rollChipLabel(k, c, b ?? null)).join(" | "));
console.log("a Check's dc:@power is not read (only a Save's):", JSON.stringify([M.parseInline("Check", "mind|dc:@power").dcRef ?? null, M.parseInline("Save", "mind|dc:@power").dcRef]), "| vs: on a Save is not a target's DC:", M.parseInline("Save", "mind|vs:instinct").vsAttr ?? "none");
const gob = { name: "Goblin Sneak", uuid: "A.g", system: { attributes: { instinct: 2, mind: -1 } } }, orc = { name: "Orc Warrior", uuid: "A.o", system: { attributes: { instinct: 0 } } };
console.log("each creature's DC:", JSON.stringify(M.targetsEachDc("instinct", [gob, orc])), "| with an Effect's +1:", M.targetsEachDc("instinct", [gob], () => 1).dc, "| Tumble's still the highest + Banes:", JSON.stringify(M.targetsCheckDc("instinct", [gob, orc])));
console.log(JSON.stringify(parseInline("Template", "emanation|distance:2|rounds:1|difficult:walk,fly|difficultFor:enemies|places:yes")));
console.log(JSON.stringify(parseInline("Template", "burst|distance:1|round:2|difficult:yes")));
const { buildCommand } = await import(ROOTURL + "module/builder.mjs");
console.log(buildCommand({ type: "template", shape: "emanation", distance: "2", targets: "enemies", rounds: "1", difficult: "on", dtypes: ["walk", "fly"], dfor: "enemies", label: "Aura" }));
console.log(buildCommand({ type: "save", attr: "appeal", dc: "14", t1: "1d6[mind,holy]", label: "Paladin's Attack" }));
console.log(buildCommand({ type: "damage", f1: "1d4", p1: "body", label: "Hit" }));
