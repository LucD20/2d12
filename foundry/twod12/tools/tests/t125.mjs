// Run with: node tools/tests/run.mjs (or node tools/tests/t125.mjs)
// v0.0.146 (Pass B of the core rules update): Slowed and Quickened, the AP cap, Round = once per turn-cycle, no Round default for Weapon,
// no swapping while Down, Reload as a Weapon Action against DC 13, Imperiled and Immobilized texts.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
const CDOCS = (await import(ROOTURL + "tools/tests/_made-up.mjs")).allDocs, cdoc = (n, t = "action") => CDOCS.find(d => d.name === n && d.type === t);   // v0.0.230 (pack CS): the cards are data (book/cards), read from the built content
const BD = (await import(ROOTURL + "module/basic-data.mjs")).BASIC_ACTIONS;   // v0.0.227 (pack CS): the Basic Actions are data generated from book/cards
import fs from "node:fs";
globalThis.Combat = class {}; globalThis.CONFIG = {};
globalThis.foundry = { applications: { api: { DialogV2: {} }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {} }; globalThis.CONST = { TOKEN_DISPOSITIONS: { FRIENDLY: 1, HOSTILE: -1 } };
globalThis.ui = { notifications: { warn() {}, info() {} } };
globalThis.game = { settings: { get: () => true }, user: { id: "u" }, combat: null };
const cb = await import(ROOTURL + "module/combat.mjs");
const C = await (await import("./condfx.mjs")).condKit();
const fx = (id, value) => C.fx(id, { value });   // v0.0.741: the applied Condition with its rules (Slowed and Quickened are read from their ap rules)
const actor = (effects = [], statuses = []) => ({ effects, statuses: new Set(statuses), system: {} });
const c = a => ({ actor: a });
const row = (label, a) => `${label}: regain ${cb.apPerTurn(c(a))}, most ${cb.apMax(c(a))}`;
console.log([
  row("healthy", actor()), row("Slowed 2", actor([fx("slowed", 2)])), row("Quickened 2", actor([fx("quickened", 2)])),
  row("Quickened 2 + Slowed 2", actor([fx("quickened", 2), fx("slowed", 2)])), row("Desperate", actor([], ["desperate"])),
  row("Dying + Slowed 3", actor([fx("slowed", 3)], ["dying"])), row("Dying + Slowed 1", actor([fx("slowed", 1)], ["dying"])),
  row("Imperiled", actor([], ["imperiled"])), row("Slowed 9", actor([fx("slowed", 9)]))
].join(" | "));
const G = await import(ROOTURL + "module/config.mjs");
console.log("Frequency: Weapon with none", JSON.stringify(G.effectiveFrequency({ frequency: "", traits: new Set(["weapon"]) })), "| Round", G.effectiveFrequency({ frequency: "round", traits: new Set() }));
console.log("Vs.: Reload", G.vsText({ traits: new Set(["handle", "weapon"]), versions: [{ noTiers: false }] }), "| Weapon Attack", G.vsText({ traits: new Set(["strike", "weapon"]), versions: [{ noTiers: false }] }));
// Round: once per turn-cycle. The creature is 3rd in the order (turn index 2).
const us = await import(ROOTURL + "module/usage.mjs");
const me = { type: "character", id: "A", getFlag: (s, k) => (k === "usage" ? store : undefined), effects: [] };
const item = { id: "R", type: "action", system: { frequency: "round", traits: new Set() } };
let store = {};
const at = (round, turn, usedAt) => { game.combat = { id: "c", started: true, round, turn, turns: [{ actor: {} }, { actor: {} }, { actor: me }] }; store = { combatId: "c", roundAt: usedAt ? { R: usedAt } : {} }; return us.isFaded(me, item).faded; };
console.log("Round, used on its own turn (round 1, turn 2):", ["r1 t2", "r2 t0", "r2 t1", "r2 t2"].map(k => { const [r, t] = k.match(/\d+/g).map(Number); return `${k} ${at(r, t, [1, 2]) ? "used" : "free"}`; }).join(", "));
console.log("Round, used as a Reaction before its turn (round 2, turn 0):", ["r2 t1", "r2 t2", "r3 t0"].map(k => { const [r, t] = k.match(/\d+/g).map(Number); return `${k} ${at(r, t, [2, 0]) ? "used" : "free"}`; }).join(", "));
console.log("Round, used at the end of the order (round 1, turn 2), new round starts: r2 t0", at(2, 0, [1, 2]) ? "used" : "free", "(the rules' example)");
const src = n => fs.readFileSync(ROOT + n, "utf8");
const combat = src("module/combat.mjs"), basic = src("module/basic.mjs"), content = src("tools/content.mjs"), main = src("module/twod12.mjs"), car = src("module/carousel.mjs");
console.log("no swap while Down:", combat.includes("is Down and can't swap initiative"), "| AP over the most only when edited:", combat.includes('why === "edited" ? want : Math.min(want, Math.max(apMax(c), from))'), "| tracker shows the most:", car.includes("marksHtml({ ap, max: Math.max(apShownMax(c), 1)") && fs.readFileSync(new URL("../../module/hudview.mjs", import.meta.url), "utf8").includes("Math.max(max + slowed, ap)"));
console.log("Reload is [Handle, Signature, Weapon]:", JSON.stringify(BD.reload.traits) === '["handle","signature","weapon"]', "| Slowed and Quickened conditions:", content.includes('cond("Slowed"') && content.includes('cond("Quickened"') && main.includes('["slowed", ') && main.includes('["quickened", '));
console.log("Imperiled: Slowed 1:", content.includes("you are Slowed 1 for that turn"), "| Immobilized: 1 AP [Move] (v0.0.224):", content.includes("by spending 1 AP [Move]"));
// v0.0.409 (pack F2): the redesigned Smite is an Encounter Action; Binding Light is the Paladin's Round weapon Strike
// v0.0.412: Reaping Sweep left with the Greatsword; Seizing Cut is the Arming Sword's Technique
console.log("Binding Light, Seizing Cut and Test Card 70 say Round:", ["Binding Light", "Seizing Cut", "Test Card 70"].every(n => cdoc(n).system.distance === "weapon" && cdoc(n).system.frequency === "round"));
// v0.0.748 (Lucas on v0.0.747: Slowed 2 "added 2 extra pips in the combat strip"): Slowed takes nothing when it comes, so the AP stay filled (hudview.mjs apSquares)
{ const H = await import(new URL("../../module/hudview.mjs", import.meta.url).href);
  console.log("Slowed 2 just applied (4 AP, most 2):", H.apSquares({ ap: 4, max: 2, slowed: 2 }).map(c => c || "-").join(" "), "| after the regain (2 AP):", H.apSquares({ ap: 2, max: 2, slowed: 2 }).map(c => c || "-").join(" ")); }
