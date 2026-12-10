// Run with: node tools/tests/run.mjs (or node tools/tests/t339.mjs)
// v0.0.582 (Lucas, 2026-11-29: "Remove it everywhere"; "options always need to be able to be replicated, no hardcodes"): the Self trait is gone. An Action
// on its user is one whose Distance field is Self, with no Targets and no Area (the book: "A card with no Target affects only you"; cardgen.mjs gives the book's cards with no
// Target and no Area that Distance); a movement button moves its user with |who:self; an Emanation with no Distance is around you (areaCfg).
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.Combat = class {}; globalThis.CONFIG = {}; globalThis.Hooks = { on() {} }; globalThis.game = { settings: { get: () => true } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
const { TWOD12 } = await import(ROOTURL + "module/config.mjs");
const C = await import(ROOTURL + "tools/content.mjs");
const G = await import(ROOTURL + "tools/cardgen.mjs");
const { BASIC_ACTIONS } = await import(ROOTURL + "module/basic-data.mjs");

console.log("the trait is gone: in the traits", "self" in (TWOD12.actionTraits ?? TWOD12.traits ?? {}), "| in Kind", TWOD12.traitGroups.find(g => g.key === "kind").traits.join(", "));
const allItems = JSON.stringify(C);
console.log("no card carries it: the compendium", !/"traits":\[[^\]]*"self"/.test(allItems), "| the Basic Actions", !Object.values(BASIC_ACTIONS).some(b => (b.traits ?? []).includes("self")));
console.log("the book: Chapter 7 has no Self", !src("../../book/rules-src/07-traits.md").includes("### Self"), "| Chapter 1's Target line:", src("../../book/rules-src/01-roll.md").includes("Every Action names its Target: **You** means only you"));   // v0.0.728: Target: You
console.log("a book card with no Target and no Distance gets Distance Self:", G.distanceKey({}), "| one with a Target:", JSON.stringify(G.distanceKey({ target: "One creature" })), "| Self written:", G.distanceKey({ distance: "Self" }));
console.log("the Basic Actions on their user:", Object.values(BASIC_ACTIONS).filter(b => b.distance === "self").map(b => b.name).join(", "));
const a = src("module/actions.mjs"), m = src("module/move.mjs");
console.log("wired: an Action on its user from its Distance:", a.includes("const isSelf = actsOnUser(it);") && /export function actsOnUser[\s\S]{0,260}\^you\$/.test(src("module/config.mjs")),   // v0.0.728: Target You, or the old Distance Self
  "| the mover from |who:self or the card's flag:", m.includes('const self = cfg.who === "self" || !!f?.self;'),
  "| no code adds the trait:", ![a, m, src("module/setup.mjs")].some(t => t.includes('"self"])]')));
