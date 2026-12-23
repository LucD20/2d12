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
// v0.0.771 (stage 7b): the traits are terms of the trigger (source:trait:melee, source:trait:strike), tested on the moment's facts
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const C = await import(ROOTURL + "tools/content.mjs"), sb = C.docs.find(d => d.name === "Stone Blood").system;
const me = { documentName: "Actor", uuid: "Actor.me", name: "Ogre", system: {}, statuses: new Set(), itemTypes: { action: [] }, getFlag: () => undefined };
const ask = (traits, direct = true) => RQ.triggerTest(sb.trigger.when, RQ.momentFacts("damage", { self: me, user: null, targets: [{ actor: me, side: null, distance: 0 }], source: traits ? { traits, direct } : null })).answer;
console.log("a melee Strike:", ask(["melee", "strike", "weapon"]), "| a ranged Strike:", ask(["ranged", "strike"]), "| a melee Action, no Strike:", ask(["melee"]), "| damage from no Action:", ask(null));
console.log("wired: the source's traits:", src("module/moment.mjs").includes("export const damageSource = (from, shared = false) => ({ traits: [...new Set([...(from?.traits ?? []), ...(from?.strike ? [\"strike\"] : [])])]"),
  "| the card's damage carries them:", src("module/ccdamage.mjs").includes("traits: [...(s.traits ?? [])] }"), src("module/damage.mjs").includes("traits: f.traits ?? [], msgId"),
  "| the schema:", src("module/data.mjs").includes("trigger: new ObjectField()"), "| cardgen:", src("tools/cardgen.mjs").includes('"reactsTo", "heldDamage"'));
console.log("Stone Blood:", JSON.stringify(sb.trigger), sb.reactionKind, sb.heldDamage, "|", sb.triggerText);
