// Run with: node tools/tests/run.mjs (or node tools/tests/t484.mjs)
// v0.0.729 (Lucas: "Yes, add the melee trigger for Stone Blood"): a moment's momentTraits, the traits the damaging Action must have (moment.mjs
// traitsOk); the damage carries its Action's traits to the moment (ccdamage.mjs, damage.mjs); Stone Blood is offered on selfDamage with Melee, Strike.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
globalThis.Combat = class {}; globalThis.CONFIG = {}; globalThis.Hooks = { on() {} };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.game = { settings: { get: () => false } };
const src = f => fs.readFileSync(ROOT + f, "utf8");
const M = await import(ROOTURL + "module/moment.mjs");
const need = ["melee", "strike"];
console.log("a melee Strike:", M.traitsOk(need, ["melee", "strike", "weapon"]), "| a ranged Strike:", M.traitsOk(need, ["ranged", "strike"]), "| a melee Action, no Strike:", M.traitsOk(need, ["melee"]),
  "| damage from no Action:", M.traitsOk(need, null), "| no list (any):", M.traitsOk([], null), M.traitsOk(undefined, ["ranged"]));
console.log("wired: the moment filter:", src("module/moment.mjs").includes("if (!traitsOk(item.system.momentTraits, ev.traits)) continue;"),
  "| landed passes the traits:", (src("module/moment.mjs").match(/traits: from\?\.traits \?\? null/g) ?? []).length,
  "| the card's damage carries them:", src("module/ccdamage.mjs").includes("traits: [...(s.traits ?? [])] }"), src("module/damage.mjs").includes("traits: f.traits ?? [] }"),
  "| the schema:", src("module/data.mjs").includes("momentTraits: new ArrayField"), "| the sheet:", src("module/actionsheet.mjs").includes('"system.momentTraits"'), "| cardgen:", src("tools/cardgen.mjs").includes('"momentTraits"'));
const C = await import(ROOTURL + "tools/content.mjs"), sb = C.docs.find(d => d.name === "Stone Blood").system;
console.log("Stone Blood:", sb.moment, JSON.stringify(sb.momentTraits), sb.reactionKind, "|", sb.trigger);
