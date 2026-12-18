// Run with: node tools/tests/run.mjs (or node tools/tests/t390.mjs)
// v0.0.613 (pack 613, sheets/chat; playtest 24): B4 a Reaction's Linked Action; B7 EoT by the combatant; B14 the Encounter Log's start of the encounter.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), mergeObject: (a, b) => ({ ...a, ...b }) } };
globalThis.game = { settings: { get: () => false }, user: { id: "u" }, combat: null, items: [], packs: new Map(), actors: [] };
const MO = await import(ROOTURL + "module/moment.mjs");
const item = effects => ({ system: { versions: [{ effects }] } });
console.log("--- B4: the Linked Action (@Use first) of a Reaction");
console.log("Goblin Shriek:", JSON.stringify(MO.linkedUseTag(item("The goblin uses @Use[Jeer|label:Jeer (1A)] against the target."))),
  "| a step first (Blood for Blood's Advance):", JSON.stringify(MO.linkedUseTag(item("@Move[advance|n:1] then @Use[Weapon Attack|label:Weapon Attack (1A)]"))),
  "| none:", JSON.stringify(MO.linkedUseTag(item("The target is Judged by you (EoE)."))));
console.log("runHere uses it at once:", src("module/moment.mjs").includes("const tag = linkedUseTag(item);"));
console.log("--- B7: EoT matched by the combatant");
const EF = await import(ROOTURL + "module/effects.mjs");
const eot = { duration: { until: "endOfTurn" }, slotInit: 12 };
console.log("Sylwen's Half-Blinded, the wisp's turn ends at her initiative:", EF.durationStep(eot, { id: "wisp", initiative: 12, shared: false }, { round: 1, turn: 1 }, { combatantId: "syl" }),
  "| her own turn:", EF.durationStep(eot, { id: "syl", initiative: 12, shared: true }, { round: 1, turn: 2 }, { combatantId: "syl" }),
  "| her turn frozen (swapped away):", EF.durationStep(eot, { id: "syl", initiative: 12, frozen: true }, { round: 1, turn: 2 }, { combatantId: "syl" }),
  "| no combatant (the old way, by the slot):", EF.durationStep(eot, { id: "wisp", initiative: 12, shared: false }, { round: 1, turn: 1 }, {}));
console.log("--- B14: the Encounter Log's start of the encounter");
const EL = await import(ROOTURL + "module/enclog.mjs");
console.log("START_TURN:", JSON.stringify(EL.START_TURN));
const act = src("module/actions.mjs");
console.log("the Action's line before its effects (logged right after its card):", act.indexOf("logAction(selfToken ?? actor, item") > 0 && act.indexOf("logAction(selfToken ?? actor, item") < act.indexOf("let markSkipped = false;"),
  "| a start use logged at the start:", act.includes("start: !!opts.encStart, id: logId, traits: useTraits"), "| the stack passes it:", src("module/startstack.mjs").includes("encStart: true"));
console.log("a damage card with no origin takes its creature's:", src("module/ccdamage.mjs").includes("if (!originUuid && actor?.uuid) originUuid = actor.uuid;"));
