// Run with: node tools/tests/run.mjs (or node tools/tests/t491.mjs)
// v0.0.736 (Lucas, Never the Same Way Twice: "it ends by itself once its Action is over"): ends.action.after. The first matching Action's use arms
// the Effect instead of ending it (it lasts through that Action); bonus.mjs endArmed ends it when its bearer starts another Action (not a use its
// card grants) or its turn ends. An Ends "they use an Action" with no filter is met by an Action's use only, never a Save or a Check; and a Save
// now meets a "__save" filter (Unbound Mind ended only at EoT: every Save passed no traits).
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
globalThis.Combat = class {}; globalThis.CONFIG = {};
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), randomID: () => "id", escapeHTML: s => s } };
globalThis.Hooks = { on() {}, once() {} };
globalThis.game = { settings: { get: () => true }, user: { id: "gm", isGM: true }, users: [], combat: null, messages: { contents: [] } };
const R = await import(ROOTURL + "module/fxrules.mjs");
const B = await import(ROOTURL + "module/bonus.mjs");
const src = f => fs.readFileSync(ROOT + f, "utf8");

console.log("--- the model");
const plain = R.normEnds({ action: { on: true, filter: { all: ["strike"] } } });
console.log("a plain action Ends keeps its shape:", JSON.stringify(plain.action));
const after = R.normEnds({ time: { on: true, mode: "eot" }, action: { on: true, after: true } });
console.log("after:", JSON.stringify(after.action), "| round trip:", JSON.stringify(R.normEnds(after).action) === JSON.stringify(after.action));
console.log("armed without after is dropped:", JSON.stringify(R.normEnds({ action: { on: true, armed: true } }).action), "| armed kept:", R.normEnds({ action: { on: true, after: true, armed: true } }).action.armed);
console.log("sentence:", R.endsSentence(after));
console.log("plain sentence:", R.endsSentence(plain));
console.log("summary:", R.endsSummaries(after).action, "| filtered:", R.endsSummaries({ action: { on: true, after: true, filter: { all: ["strike"] } } }).action);

console.log("--- expireOnUse and endArmed on a stand-in creature");
const mkFx = (id, ends) => {
  const e = { id, flags: { twod12: { ends: R.normEnds(ends) } } };
  e.getFlag = (ns, k) => e.flags[ns]?.[k];
  e.setFlag = async (ns, k, v) => { e.flags[ns][k] = v; e.sets = (e.sets ?? 0) + 1; return e; };
  return e;
};
const mkActor = list => {
  const a = { uuid: "Actor.k", effects: list, deleted: [] };
  a.deleteEmbeddedDocuments = async (type, ids) => { a.deleted.push(...ids); a.effects = a.effects.filter(e => !ids.includes(e.id)); return ids; };
  return a;
};
const ntswt = () => mkFx("ntswt", { time: { on: true, mode: "eot" }, action: { on: true, after: true } });
const armedOf = e => !!e.flags.twod12.ends.action.armed;
let a = mkActor([ntswt()]);
await B.expireOnUse(a, new Set(["__save"]), new Set(), { rolled: true });
console.log("a Save roll doesn't arm it:", !armedOf(a.effects[0]), "| deleted:", a.deleted.length);
await B.expireOnUse(a, new Set(["strike", "weapon"]), new Set(), { rolled: true, use: true });
console.log("an Action's use arms it:", armedOf(a.effects[0]), "| still there:", a.effects.length === 1, "| deleted:", a.deleted.length);
await B.expireOnUse(a, new Set(["move"]), new Set(), { use: true });
console.log("an armed one isn't armed again:", a.effects[0].sets, "| still there:", a.effects.length === 1);
console.log("endArmed ends it:", await B.endArmed(a), "| left:", a.effects.length);
a = mkActor([ntswt(), mkFx("other", { time: { on: true, mode: "eot" } })]);
console.log("endArmed with nothing armed:", await B.endArmed(a), "| left:", a.effects.length);
const filtered = mkFx("f", { action: { on: true, after: true, filter: { all: ["strike"] } } });
a = mkActor([filtered]);
await B.expireOnUse(a, new Set(["move"]), new Set(), { use: true });
console.log("a filtered after: a [Move] doesn't arm it:", !armedOf(filtered));
await B.expireOnUse(a, new Set(["strike"]), new Set(), { use: true });
console.log("a [Strike] does:", armedOf(filtered), "| endArmed:", await B.endArmed(a));
const anyAct = mkFx("any", { action: { on: true } });
a = mkActor([anyAct]);
await B.expireOnUse(a, new Set(["__save"]), new Set(), { rolled: true });
console.log("an 'any Action' end: a Save doesn't end it:", a.effects.length === 1);
await B.expireOnUse(a, new Set(["strike"]), new Set(), { use: true });
console.log("an Action's use does:", a.effects.length === 0);
const um = mkFx("um", { time: { on: true, mode: "eot" }, action: { on: true, filter: { all: ["__save"] } } });
a = mkActor([um]);
await B.expireOnUse(a, new Set(["strike"]), new Set(), { use: true });
console.log("Unbound Mind: an Action doesn't end it:", a.effects.length === 1);
await B.expireOnUse(a, new Set(["__save"]), new Set(), { rolled: true });
console.log("a Save does:", a.effects.length === 0);
console.log("pure match:", B.actionEndMatches(R.normEnds({ action: { on: true } }).action, new Set(), { use: true }), B.actionEndMatches(R.normEnds({ action: { on: true } }).action, new Set(["__save"]), { rolled: true }));

console.log("--- the callers");
const ac = src("module/actions.mjs"), mv = src("module/move.mjs"), inl = src("module/inline.mjs"), cb = src("module/combat.mjs"), sh = src("module/fxsheet.mjs");
const iEnd = ac.indexOf("if (!(opts.grant || opts.free)) { try { await endArmed(actor); }"), iHold = ac.indexOf("await M.useMoment(actor, item,");
console.log("a new Action ends the armed ones before the would-use moment:", iEnd > 0 && iEnd < iHold, "| its use arms:", ac.includes("targetUuids: targetActorUuids, use: true })"));
console.log("a new Advance:", mv.includes("if (spent && !useEvade) { newMoveAction(c.id); endArmed(c.actor).catch(() => {}); }"), "| a move's use:", mv.includes('expireOnUse(c.actor, new Set(["move"]), new Set(), { use: true })'));
console.log("the turn's end:", cb.includes('const { endArmed } = await import("./bonus.mjs"); await endArmed(a);'), "| Saves pass __save:", (inl.match(/expireOnUse\(actor, new Set\(\[[^\n]*?"__save"/g) ?? []).length);
console.log("the sheet's switch:", sh.includes('tog("ends.action.after", !!e.action.after,'));
const pk0 = JSON.parse(fs.readFileSync(ROOT + "packs/_source/effects/never-the-same-way-twice.effect.json", "utf8")), pk = { system: { ends: R.normEnds(pk0.system.ends) } };   // v0.0.738: stored sparse
console.log("the compendium Effect:", JSON.stringify(pk.system.ends.action), "| time:", pk.system.ends.time.mode);
