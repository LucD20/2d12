// Run with: node tools/tests/run.mjs (or node tools/tests/t520.mjs)
// v0.0.772 (the Effect redesign, stage 7c; stage7-proposal.md section 4.3): the moment effectGain and its subject `applied` (the Effect being put
// on: its Condition with its value, its Effect, how long it lasts), `heldEffects` (preventOne, preventAll), and Push Through offered by itself:
// on each of its conditions, not on a 2-round Slowed, a Slowed 2 or a Zone's Slowed (Q6), once for several at once, asked before the Effect exists.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
globalThis.Combat = class {}; globalThis.CONFIG = { statusEffects: [] };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), randomID: () => "id1", escapeHTML: s => s } };
globalThis.Hooks = { on() {}, once() {} };
globalThis.game = { settings: { get: () => false }, user: { id: "gm", isGM: true }, users: Object.assign([], { get: () => null }), socket: { emit() {} }, combat: null, messages: { contents: [] } };
const src = f => fs.readFileSync(ROOT + f, "utf8");
const bad = [];
const check = (label, ok, why = "") => { console.log(`${label}:`, ok, why ? `(${why})` : ""); if (!ok) bad.push(label); };
const FA = await import(ROOTURL + "module/facts.mjs"), R = await import(ROOTURL + "module/fxrules.mjs"), RQ = await import(ROOTURL + "module/rulequery.mjs");
const E = await import(ROOTURL + "module/effects.mjs"), M = await import(ROOTURL + "module/moment.mjs"), C = await import(ROOTURL + "tools/content.mjs");

console.log("--- 1. the facts");
check("applied:condition, applied:effect, applied:rounds read at G only", ["applied:condition", "applied:effect", "applied:rounds"].every(k => FA.REGISTRY.get(k)?.points?.join() === "G"));
console.log("   words:", ["applied:condition:dazed", { atMost: ["applied:rounds", 1] }, { equals: ["applied:condition:slowed", 1] }].map(t => FA.termWords(t)).join(" | "));
const pt = C.docs.find(d => d.name === "Push Through" && d.type === "action").system;
console.log("Push Through:", pt.reactionKind, pt.frequency, pt.reactsTo, pt.heldEffects, pt.automation, "| its trigger has no issue:", JSON.stringify(R.triggerIssues(pt.trigger, { kind: "interrupt" })), "| the item:", JSON.stringify(R.itemIssues({ type: "action", system: pt })));

console.log("--- 2. what it holds for (effects.mjs gainView, the trigger over the moment's facts)");
const doc = n => C.docs.find(d => d.name === n && d.type === "effect");
const me = { documentName: "Actor", uuid: "Actor.ave", name: "Aveline", system: {}, statuses: new Set(), itemTypes: { action: [] }, getFlag: () => undefined };
const asks = (g, user = { actor: { uuid: "Actor.syl", name: "Sylwen", system: {}, statuses: new Set() }, side: "enemy", distance: 3 }) =>
  RQ.triggerTest(pt.trigger.when, RQ.momentFacts("effectGain", { self: me, user, targets: [{ actor: me, side: null, distance: 0 }], source: { traits: ["strike"], direct: true }, applied: g })).answer;
const cases = [
  ["Daunted (EoT)", doc("Daunted"), { duration: { until: "endOfTurn" } }, {}],
  ["Dazed 1 (none of its own)", doc("Dazed"), { value: 1 }, {}],
  ["Slowed 1, 1 round", doc("Slowed"), { value: 1, duration: { until: "rounds", rounds: 1 } }, {}],
  ["Slowed 1, 2 rounds", doc("Slowed"), { value: 1, duration: { until: "rounds", rounds: 2 } }, {}],
  ["Slowed 2", doc("Slowed"), { value: 2 }, {}],
  ["a Zone's Slowed 1", doc("Slowed"), { value: 1 }, { zoneFrom: "z" }],
  ["Dazed 1 for the encounter", doc("Dazed"), { value: 1, duration: { until: "endOfEncounter" } }, {}]
];
const got = cases.map(([n, it, over, extra]) => { const g = E.gainView(it, over, extra); return `${n}: ${g.name} ${g.rounds} -> ${asks(g)}`; });
for (const l of got) console.log("  ", l);
check("offered on its conditions lasting 1 round at most; not 2 rounds, Slowed 2, a Zone's or the encounter's", got.map(l => l.split("-> ")[1]).join() === "holds,holds,holds,fails,fails,fails,fails");
const ex = E.gainView({ name: "Exhausted", system: { isCondition: true, hasValue: true } }, { value: 1, duration: { until: "endOfTurn" } });
check("an Exhausted 1 until the end of a turn holds too", asks(ex) === "holds");

console.log("--- 3. the moment (moment.mjs effectGainMoment through collectTriggered)");
globalThis.canvas = { ready: true, grid: { size: 100, isSquare: true }, tokens: { placeables: [] } };
const mkTok = (id, name, x, disp, items) => { const t = { id, name, document: { id, uuid: `Scene.s.Token.${id}`, x: x * 100, y: 0, width: 1, height: 1, disposition: disp, hidden: false }, setTarget() {} }; t.actor = { documentName: "Actor", uuid: `Actor.${id}`, name, type: "character", system: {}, statuses: new Set(), itemTypes: { action: items }, items: { get: i => items.find(x => x.id === i) }, getFlag: () => undefined, getActiveTokens: () => [t], testUserPermission: () => true }; return t; };
const push = { id: "pt", name: "Push Through", type: "action", getFlag: () => undefined, system: { ...pt, traits: new Set(), versions: [{ ap: 0 }] } };
const ave = mkTok("ave", "Aveline", 0, 1, [push]), syl = mkTok("syl", "Sylwen", 3, -1, []);
canvas.tokens.placeables = [ave, syl];
globalThis.game.combat = { started: true, get combatants() { return canvas.tokens.placeables.map(t => ({ tokenId: t.id })); } };
const P = t => ({ actor: t.actor, token: t, at: t });
const two = [E.gainView(doc("Daunted"), { duration: { until: "endOfTurn" } }), E.gainView(doc("Slowed"), { value: 1, duration: { until: "rounds", rounds: 1 } })];
const out = await M.collectTriggered({ events: two.map(g => ({ moment: "effectGain", applied: g })), point: "interrupt", user: P(syl), targets: [P(ave)], source: { traits: [], direct: true } });
check("two at once: offered once", out.rows.map(r => r.item.name).join() === "Push Through", out.rows.length);
const one = await M.collectTriggered({ moment: "effectGain", point: "interrupt", user: P(syl), targets: [P(ave)], source: { traits: [], direct: true }, applied: E.gainView(doc("Slowed"), { value: 1, duration: { until: "rounds", rounds: 2 } }) });
check("a 2-round Slowed: not offered", !one.rows.length, one.misses.map(m => m.why).join());

console.log("--- 4. the wiring");
const ef = src("module/effects.mjs"), mo = src("module/moment.mjs");
const ce = ef.slice(ef.indexOf("export async function createEffect("));
check("createEffect asks before it puts anything on (the Interrupt resolves before the Effect exists)", ce.indexOf("askGain(actor, [{ item, over, extra }], origin)") > 0 && ce.indexOf("askGain(") < ce.indexOf('createEmbeddedDocuments("ActiveEffect"'));
check("applyEffects asks once for an Action's Effects on one creature", ef.includes("const prevented = await askGain(actor, list.map(x => ({ item: x.item, over: x.over, extra: {} })), origin);") && ef.includes("gainAsked: true"));
check("a used one keeps one off (several: its user picks) or all", mo.includes('if (h === "preventAll")') && mo.includes('await import("./pickwindow.mjs")'));
check("the sheet and the data", src("module/fxreaction.mjs").includes('sel("heldEffects"') && src("module/data.mjs").includes("heldEffects: choice(") && src("tools/cardgen.mjs").includes('"heldEffects"'));
console.log(bad.length ? `FAILED: ${bad.join("; ")}` : "all ok");
if (bad.length) process.exit(1);
