// Run with: node tools/tests/run.mjs (or node tools/tests/t490.mjs)
// v0.0.734 (the Effects audit, step 1): v0.0.703's options finished. Stone-Sense's sense keeps its need ("ground"); the limit and sense sentences
// name what they do (the hover read "Does nothing yet"); Unbound Mind's rule matches a Save caused by a [Magical] Action (`from`); and the reader
// that was missing: an enemy whose Effect sets noMoveReactions (Light Step) or noActionReactions (Never the Same Way Twice) triggers no Reactions;
// each such Reaction is blocked with the reason, as Feint's.
// setup copied from t209
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
globalThis.Combat = class {}; globalThis.CONFIG = {};
let ids = 0;
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), randomID: () => `id${++ids}`, escapeHTML: s => s } };
const emitted = [], created = [];
const users = [{ id: "gm", isGM: true, active: true }, { id: "p1", isGM: false, active: true }, { id: "p2", isGM: false, active: true }];
globalThis.Hooks = { on() {} };
globalThis.game = { settings: { get: (ns, k) => ({ reactionTimerOn: true, reactionTimer: 1 }[k] ?? true) }, user: users[0], users: Object.assign([...users], { get: id => users.find(u => u.id === id) }), socket: { emit: (ch, d) => emitted.push(d) }, combat: null, messages: { get contents() { return created; } } };
const M = await import(ROOTURL + "module/moment.mjs");
const R = await import(ROOTURL + "module/fxrules.mjs");
const FA = await import(ROOTURL + "module/facts.mjs");

console.log("--- the model and its sentences");
const sense = R.normRule({ ruleType: "senses", givesSense: { name: "Lesser Tremorsense", range: 4, perceivesAs: "obscured", needs: "ground" } });
console.log("Stone-Sense keeps its need:", sense.givesSense.needs, "| a sense with none:", R.normRule({ ruleType: "senses", givesSense: { name: "X", range: 2, perceivesAs: "obscured" } }).givesSense.needs ?? "none");
console.log("its sentence:", R.plainText(R.sentence(sense)));
for (const r of [{ ignoresDifficultTerrain: true, movementTriggersNoReactions: true }, { actionsTriggerNoReactions: true }]) console.log("limit:", R.plainText(R.sentence(R.normRule({ ruleType: "limits", ...r }))));
const um = R.normRule({ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { favored: true }, when: ["roll:save", "source:trait:magical"] });
const um1 = src => FA.testWhen(um.when, new FA.FactSet("R1", { roll: { save: true, attributes: new Set(["mind"]) }, source: src && { traits: new Set(src) } }, { fills: ["roll", "source"] })).answer;
console.log("Unbound Mind: a Save from a [Magical] Action", um1(["magical", "save"]), "| from another Action", um1(["save"]), "| no cause", um1(null));

console.log("--- the reader: a quiet enemy triggers no Reactions");
globalThis.canvas = { ready: true, grid: { size: 100, isSquare: true }, tokens: { placeables: [] } };
const mkItem = (id, name, sys) => ({ id, name, type: "action", getFlag: () => undefined, system: { reaction: true, reactionKind: "trigger", reactsTo: "user", distance: "", frequency: "atwill", traits: new Set(), versions: [{ ap: 0 }], ...sys } });
const mkTok = (id, name, x, disp, items, effects = []) => { const t = { id, name, document: { id, uuid: `Scene.s.Token.${id}`, x: x * 100, y: 0, width: 1, height: 1, disposition: disp, hidden: false }, setTarget() {} }; t.actor = { documentName: "Actor", uuid: `Actor.${id}`, name, type: "character", system: {}, statuses: new Set(), effects, itemTypes: { action: items }, items: { get: i => items.find(x => x.id === i) }, getFlag: () => undefined, getActiveTokens: () => [t], testUserPermission: u => u.id === "gm" }; return t; };
const fx = (name, rule) => ({ id: name, name, disabled: false, flags: { twod12: { rules: [R.normRule({ id: "r1", ...rule })] } } });
const ogre = mkTok("ogr", "Ogre", 2, -1, [mkItem("bh", "Backhand", { trigger: { moment: "entering", when: ["user:enemy", { atMost: ["user:distance", 1] }] } }), mkItem("hk", "Heckle", { trigger: { moment: "actionUse", when: ["user:enemy", { atMost: ["user:distance", 5] }] } }), mkItem("sa", "Slip", { trigger: { moment: "turnEnd", when: ["user:enemy", { atMost: ["user:distance", 1] }] } })]);
const plain = mkTok("syl", "Sylwen", 1, 1, []);
const light = mkTok("sy2", "Sylwen 2", 1, 1, [], [fx("Light Step", { ruleType: "limits", ignoresDifficultTerrain: true, movementTriggersNoReactions: true })]);
const ntswt = mkTok("kae", "Kaela", 1, 1, [], [fx("Never the Same Way Twice", { ruleType: "limits", actionsTriggerNoReactions: true })]);
canvas.tokens.placeables = [ogre, plain, light, ntswt];
globalThis.game.combat = { started: true, get combatants() { return canvas.tokens.placeables.map(t => ({ tokenId: t.id })); } };
const P = t => ({ actor: t.actor, token: t, at: t });
const show = o => `offered ${o.rows.map(r => r.item.name).join(",") || "none"}; blocked ${o.blocked.map(b => `${b.item.name} (${b.why})`).join(",") || "none"}`;
for (const t of [plain, light, ntswt]) {
  console.log(`${t.name} moves next to the Ogre:`, show(await M.collectTriggered({ moment: "entering", point: "any", user: P(t) })));
  console.log(`${t.name} would use an Action:`, show(await M.collectTriggered({ moment: "actionUse", point: "any", user: P(t), targets: [], action: { traits: [], name: "Strike" } })));
  console.log(`${t.name} ends its turn next to it:`, show(await M.collectTriggered({ moment: "turnEnd", point: "any", user: P(t) })));
}
const { quietBy } = await import(ROOTURL + "module/condrules.mjs");
console.log("quietBy: Light Step moving", quietBy(light.actor, true)?.name ?? null, "| not moving", quietBy(light.actor, false)?.name ?? null, "| Never the Same Way Twice", quietBy(ntswt.actor, false)?.name ?? null, "| no Effect", quietBy(plain.actor, true));
