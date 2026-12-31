// Run with: node tools/tests/run.mjs t793
// v0.1.27 (the third live run): a creature that wakes after 1 hour Down writes its line in the chat, though another hook takes its Unconscious away at the same time.
const ROOTURL = new URL("../../", import.meta.url).href, posts = [];
for (const n of ["Combat", "Combatant", "Item", "Actor", "Roll"]) globalThis[n] ??= class {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} }; globalThis.CONFIG = {}; const A = class {};
globalThis.foundry = { applications: { api: { DialogV2: A, ApplicationV2: A, HandlebarsApplicationMixin: x => x }, sheets: { ActorSheetV2: A, ItemSheetV2: A }, ux: { TextEditor: { implementation: { enrichHTML: async h => h } } } }, utils: { escapeHTML: s => s, deepClone: o => structuredClone(o), mergeObject: (a, b) => ({ ...a, ...b }) } };
globalThis.game = { user: { id: "gm", isGM: true, isActiveGM: true }, users: [], settings: { get: () => undefined }, i18n: { localize: s => s } };
globalThis.ChatMessage = { create: async d => { posts.push(String(d.content).replace(/<[^>]+>/g, "")); }, getSpeaker: () => ({}) };
const S = await import(ROOTURL + "module/sleep.mjs");
const make = both => { const a = { name: "Lana", type: "character", statuses: new Set(["unconscious"]), effects: [], getFlag: () => undefined, system: { bdt: 14, mdt: 0, grit: 6, pool: 20, atZero: true, totalDamage: 20, bodyDamage: 20, mindDamage: 0, damage: { bodyLethal: 20, bodyNonlethal: 0, mindLethal: 0, mindNonlethal: 0 } } };
  a.update = async u => { Object.assign(a.system.damage, u["system.damage"]); a.system.atZero = false; };
  a.toggleStatusEffect = async () => { if (both) { a.statuses.delete("unconscious"); throw new Error("ActiveEffect does not exist!"); } a.statuses.delete("unconscious"); }; return a; };
for (const both of [false, true]) { posts.length = 0; const a = make(both); await S.wakeUp(a); console.log(both ? "both at once:" : "alone:", a.system.damage.bodyLethal, a.statuses.has("unconscious") ? "still Unconscious" : "awake", "|", posts.join(" / ")); }
