// Run with: node tools/tests/run.mjs (or node tools/tests/t440.mjs)
// v0.0.668 (Lucas, 2026-12-04, "magic trait: Yes"; book, Chapter 7, Keywords: "every spell card writes the Magical trait beside the Spell trait"):
// v0.0.945 (Lucas, 2026-12-23, "Spells still have the Magical trait"): the other way round. The [Spell] trait brings [Magical] (effectiveActionTraits),
// so no spell in the compendium writes it; build_rules.py checks the book's side.
const ROOTURL = new URL("../../", import.meta.url).href;
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {} }; globalThis.CONFIG = { statusEffects: [] }; globalThis.Combat = class {}; globalThis.game = { settings: { get: () => true } };
const C = await import(ROOTURL + "tools/content.mjs");
const all = [...C.docs, ...(C.deprecatedDocs ?? [])];
const items = [...all, ...all.flatMap(d => d.items ?? [])];
const traits = d => [...(d.system?.traits ?? [])].map(t => String(t).toLowerCase());
const spells = items.filter(d => traits(d).includes("spell"));
const names = [...new Set(spells.map(d => d.name))].sort();
console.log("spell items:", names.join(", "));
const bad = [...new Set(spells.filter(d => traits(d).includes("magical")).map(d => d.name))];
console.log("writing [Magical] (v0.0.945: [Spell] brings it, none writes it):", bad.length ? bad.join(", ") : "none");
console.log("the trait is known:", (await import(ROOTURL + "module/config.mjs")).TWOD12?.traits?.magical ?? "?");
