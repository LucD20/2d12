// Run with: node tools/tests/run.mjs (or node tools/tests/t452.mjs)
// v0.0.685, the Scoundrel's Foundry pass, the last open card (archive/foundry-plans/scoundrel-foundry-plan.md): Get Under Its Skin's Strained line, "The Provoked's
// value is 1 higher (at most 3)": a @Condition chip's add:N|max:M raises the value of that condition the creature has from you, its duration kept.
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const src = n => fs.readFileSync(new URL(n, ROOTURL), "utf8");
const deep = () => new Proxy(function () {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()), construct: () => deep(), apply: () => deep() });
globalThis.foundry = deep();
Object.assign(globalThis.foundry, { utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)), escapeHTML: s => String(s), mergeObject: (a, b) => ({ ...a, ...b }) } });
for (const n of ["Combat", "Combatant", "Actor", "Item", "ChatMessage", "TokenDocument", "Token", "Roll", "ActiveEffect", "Region", "JournalEntry", "Scene", "Application", "TextEditor"]) globalThis[n] ??= class {};
globalThis.Hooks = { on() {}, once() {} };
globalThis.CONFIG = { Canvas: {}, TextEditor: { enrichers: [] }, statusEffects: [], specialStatusEffects: { BLIND: "blind" } };
globalThis.game = { settings: { get: () => false }, user: { isGM: true, id: "u", targets: new Set() }, items: [], packs: [], actors: [], combat: null };
globalThis.ui = { notifications: { info() {}, warn() {} } };
const { TWOD12 } = await import(ROOTURL + "module/config.mjs");
CONFIG.TWOD12 = TWOD12;
const I = await import(ROOTURL + "module/inline.mjs"), SL = await import(ROOTURL + "module/statelines.mjs");
const c = I.parseInline("Condition", "provoked|add:1|max:3");
console.log("the chip: cond", c.cond, "| add", c.add, "| max", c.max, "| no value of its own", c.value === undefined);
console.log("raisedValue: 1 -> ", I.raisedValue(1, 1, 3), "| 2 ->", I.raisedValue(2, 1, 3), "| 3 stays", I.raisedValue(3, 1, 3), "| none: nothing", I.raisedValue(0, 1, 3), "| no cap", I.raisedValue(3, 2, 0), "| above the cap already stays", I.raisedValue(4, 1, 3));
const has = (text, ...bits) => { let i = 0; for (const b of bits) { i = text.indexOf(b, i); if (i < 0) return false; i += b.length; } return true; };   // v0.0.686 (the audit, E1): key names in order, not exact lines
const il = src("module/inline.mjs");
console.log("wiring: the chip raises", has(il, "cfg.add", "raiseCondition(cfg, actors, src, chipCause(ctx, src))"), "| only the one from you", has(il, "async function raiseCondition", "e.origin", "src.uuid"), "| a Fading one's time is its value", has(il, "async function raiseCondition", '"fading"', "rounds: next"));
const g = JSON.parse(src("packs/_source/actions/get-under-its-skin.action.json")).system;
console.log("the card: Strained line", g.stateLines.strained, "| automation", g.automation);
console.log("it counts on a Strained target, any Tier:", SL.stateLinesFor(g.stateLines, {}, { s: true }, 1).length, SL.stateLinesFor(g.stateLines, {}, { s: true }, 3).length, "| not otherwise:", SL.stateLinesFor(g.stateLines, {}, { b: true }, 2).length);
const cc = src("module/ccdamage.mjs");
console.log("after the Tier's own Provoked (applyRow, then the chain):", cc.indexOf("await applyRow(s, i, f)") < cc.indexOf("await runChain(s, [i], msg)"));
