// Run with: node tools/tests/run.mjs (or node tools/tests/t492.mjs)
// v0.0.736 (Lucas: Rooted Line and Unbound Mind offered as Reactions): two Interrupts. wouldForcedMove: you or an ally within N would be Pushed,
// Pulled or Slid (move.mjs pushOne holds it before its Steadiness is read; a Reposition isn't held); wouldSave: you would make a Save against an
// Action (the Save card's two rolls hold it before the modifiers are read; momentTraits: the Action's). "Used on: you and each ally within N"
// (momentTarget "group", moment.mjs groupTargets) and the reference `reach` (Rooted Line's "within your Reach").
// setup copied from t490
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
globalThis.canvas = { ready: true, grid: { size: 100, isSquare: true }, tokens: { placeables: [] } };
const mkItem = (id, name, sys) => ({ id, name, type: "action", getFlag: () => undefined, system: { reaction: true, reactionKind: "trigger", reactsTo: "target", distance: "", frequency: "atwill", traits: new Set(), versions: [{ ap: 0 }], ...sys } });
const mkTok = (id, name, x, disp, items, effects = []) => { const t = { id, name, document: { id, uuid: `Scene.s.Token.${id}`, x: x * 100, y: 0, width: 1, height: 1, disposition: disp, hidden: false }, setTarget() {} }; t.actor = { documentName: "Actor", uuid: `Actor.${id}`, name, type: "character", system: {}, statuses: new Set(), effects, itemTypes: { action: items }, items: { get: i => items.find(x => x.id === i) }, getFlag: () => undefined, getActiveTokens: () => [t], testUserPermission: u => u.id === "gm" }; return t; };
const fx = (name, rule) => ({ id: name, name, disabled: false, flags: { twod12: { rules: [R.normRule({ id: "r1", ...rule })] } } });
const src = f => fs.readFileSync(ROOT + f, "utf8");
const cfg = await import(ROOTURL + "module/config.mjs");

console.log("--- the moments");
// v0.0.771 (stage 7b): fxrules.mjs MOMENT_LIST; who and which Actions are the trigger's terms
console.log("forcedMovement:", JSON.stringify(R.MOMENT_LIST.forcedMovement), "| save:", JSON.stringify(R.MOMENT_LIST.save));
console.log("used on:", R.REACTS_TO.group);

console.log("--- a Forced Movement: Rooted Line");
const rooted = mkItem("rl", "Rooted Line", { reactionKind: "interrupt", trigger: { moment: "forcedMovement", when: [{ or: ["target:is:self", { and: ["target:ally", { atMost: ["target:distance", 1] }] }] }] }, reactsTo: "group", frequency: "encounter" });
const unbound = mkItem("um", "Unbound Mind", { reactionKind: "interrupt", trigger: { moment: "save", when: ["source:trait:magical", "target:is:self"] }, reactsTo: "target", frequency: "encounter" });
const durgan = mkTok("dur", "Durgan", 0, 1, [rooted]);
const syl = mkTok("syl", "Sylwen", 1, 1, [unbound]);
const kae = mkTok("kae", "Kaela", 2, 1, []);
const ogre = mkTok("ogr", "Ogre", 3, -1, []);
const quiet = mkTok("qui", "Quiet Ogre", 4, -1, [], [fx("Never the Same Way Twice", { ruleType: "limits", actionsTriggerNoReactions: true })]);
const gob = mkTok("gob", "Goblin", 1, -1, []);
canvas.tokens.placeables = [durgan, syl, kae, ogre, quiet, gob];
globalThis.game.combat = { started: true, get combatants() { return canvas.tokens.placeables.map(t => ({ tokenId: t.id })); } };
const P = t => ({ actor: t.actor, token: t, at: t });
const show = o => `offered ${o.rows.map(r => `${r.item.name} (${r.actor.name})`).join(",") || "none"}; blocked ${o.blocked.map(b => `${b.item.name} (${b.why})`).join(",") || "none"}`;
const push = (t, by) => M.collectTriggered({ moment: "forcedMovement", point: "interrupt", user: by ? P(by) : null, targets: [P(t)], source: { traits: [], direct: true } });
console.log("Durgan pushed by the Ogre:", show(await push(durgan, ogre)));
console.log("Sylwen (1 sq.) pushed:", show(await push(syl, ogre)));
console.log("Kaela (2 sq.) pushed:", show(await push(kae, ogre)));
console.log("the Goblin (an enemy) pushed by Sylwen:", show(await push(gob, syl)));
console.log("Durgan pushed by an area (no source):", show(await push(durgan, null)));
console.log("Durgan pushed by the Quiet Ogre:", show(await push(durgan, quiet)));

console.log("--- a Save: Unbound Mind");
const save = (t, by, traits) => M.collectTriggered({ moment: "save", point: "interrupt", user: by ? P(by) : null, targets: [P(t)], source: { traits, direct: true } });
console.log("Sylwen saves vs. a [Magical] Action:", show(await save(syl, ogre, ["magical", "spell", "save"])));
console.log("vs. a non-magical one:", show(await save(syl, ogre, ["save", "weapon"])));
console.log("Durgan saves vs. a [Magical] one:", show(await save(durgan, ogre, ["magical"])));
console.log("vs. the Quiet Ogre's [Magical] one:", show(await save(syl, quiet, ["magical"])));

console.log("--- you and each ally within N");
const d = (a, b) => Math.abs(a.document.x - b.document.x) / 100;
console.log("within 1:", M.groupTargets(durgan, canvas.tokens.placeables, 1, d).map(t => t.name).join(", "));
console.log("within 2:", M.groupTargets(durgan, canvas.tokens.placeables, 2, d).map(t => t.name).join(", "));
console.log("within 0:", M.groupTargets(durgan, canvas.tokens.placeables, 0, d).map(t => t.name).join(", "), "| no token:", M.groupTargets(null, canvas.tokens.placeables, 1, d).length);
const Rf = await import(ROOTURL + "module/refs.mjs");
console.log("reach:", Rf.evalExpr("reach", { system: { reach: 2 } }), Rf.evalExpr("reach", { system: {} }), "| label:", Rf.REFERENCES.reach.label);

console.log("--- the callers");
const mv = (src("module/move.mjs") + src("module/forcedmove.mjs")), inl = src("module/inline.mjs"), mo = src("module/moment.mjs");
const pOne = mv.slice(mv.indexOf("async function pushOne("));
console.log("pushOne holds it before its Steadiness:", pOne.indexOf("forcedMoveMoment(target,") > 0 && pOne.indexOf("forcedMoveMoment(target,") < pOne.indexOf("await applySteadiness("), "| not a Reposition:", pOne.includes('if (mode !== "reposition") { try { await (await import("./moment.mjs")).forcedMoveMoment('));
const all = inl.slice(inl.indexOf("export async function saveRollAll("), inl.indexOf("const saveRolling"));
const one = inl.slice(inl.indexOf("async function saveRollInner("));
console.log("Roll all: before its modifiers:", all.indexOf("await saveInterrupts(") > 0 && all.indexOf("await saveInterrupts(") < all.indexOf("saveStartMods(actor"), "| one row: before the dialog:", one.indexOf("await saveInterrupts(") > 0 && one.indexOf("await saveInterrupts(") < one.indexOf("await askRoll("));
console.log("runHere targets the group:", mo.includes("toks = groupTargets(me,") && mo.includes("const tok = selfRx || group ? null :"));
const rl = JSON.parse(fs.readFileSync(ROOT + "packs/_source/actions/rooted-line.action.json", "utf8")).system, ub = JSON.parse(fs.readFileSync(ROOT + "packs/_source/actions/unbound-mind.action.json", "utf8")).system;
console.log("Rooted Line:", rl.reactionKind, JSON.stringify(rl.trigger), rl.reactsTo, rl.automation);
console.log("Unbound Mind:", ub.reactionKind, JSON.stringify(ub.trigger), ub.reactsTo, ub.automation);
