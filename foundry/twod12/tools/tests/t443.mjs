// Run with: node tools/tests/run.mjs (or node tools/tests/t443.mjs)
// v0.0.672 (the Scoundrel's Foundry pass, version 1; Lucas, 2026-12-05, mockup condition-window layout A): a condition clicked on a token
// opens a window written as a sentence (value, type for Staggered, duration); Staggered's type is chosen when it is applied (a `limit` rule
// with `chosen`, filled by fxrules.mjs chosenBlock); the conditions pack's new four (Provoked N, Riled, Winded, Staggered) and Sickened gone.
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href;
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), mergeObject: (a, b) => ({ ...a, ...b }) } };
globalThis.game = { settings: { get: () => false }, user: { id: "u" }, combat: null, items: [], packs: new Map(), actors: [] };
void fileURLToPath;
const FX = await import(ROOTURL + "module/fxrules.mjs"), CN = await import(ROOTURL + "module/conditions.mjs");
const { docs } = await import(ROOTURL + "tools/content.mjs");
const cond = n => docs.find(d => d.pack === "conditions" && d.name === n);

console.log("--- the conditions pack");
console.log("Sickened gone:", !cond("Sickened"), "| Taunted gone:", !cond("Taunted"), "| Provoked, Riled, Winded, Staggered:", ["Provoked", "Riled", "Winded", "Staggered"].map(n => !!cond(n)).join(", "));
for (const n of ["Provoked", "Riled", "Winded", "Staggered", "Prone", "Vulnerable", "Daunted"]) console.log(`${n.padEnd(10)}`, JSON.stringify(CN.condChoices(cond(n).system)));

console.log("--- Staggered's type, chosen when applied (chosenBlock)");
const stR = FX.normRule({ kind: "limit", chosen: true });
console.log("its sentence:", FX.ruleSentence ? FX.ruleSentence(stR) : "(no sentence fn)");
for (const x of ["reactions", "round", "encounter", "strike", "", "nonsense"]) {
  const { rules, label } = FX.chosenBlock([stR], x); const r = rules[0];
  console.log(`${JSON.stringify(x).padEnd(12)} -> label ${JSON.stringify(label)} | noReactions ${JSON.stringify(r.noReactions)} | blocks ${r.blockActions?.on} freqs ${JSON.stringify(r.blockActions?.freqs)} traits ${JSON.stringify(r.blockActions?.traits)} | chosen ${r.chosen} chosenX ${r.chosenX}`);
}
console.log("a rule list with no chosen limit is left as it is:", JSON.stringify(FX.chosenBlock([FX.normRule({ kind: "limit", noReactions: "all" })], "round").label));
const opts = FX.chosenOptions();
console.log("the window offers:", opts.slice(0, 4).map(o => o[1]).join(", "), "... (", opts.length, "in all; no __ traits:", opts.every(([k]) => !k.startsWith("__")), ")");

console.log("--- the window: its sentence, footer and answer");
const show = (n, st, who = "Brakka", next = "") => { const m = CN.condModel(cond(n), st, who, next); return `${m.message} | ${m.sections[0].html.replace(/<option[^>]*>[^<]*<\/option>/g, "").replace(/\s+/g, " ")}`; };
console.log(show("Vulnerable", { value: 2, dur: "eot", rounds: 1, x: "reactions" }));
console.log(show("Staggered", { value: 1, dur: "rounds", rounds: 2, x: "round" }));
console.log(show("Provoked", { value: 1, dur: "rounds", rounds: 1, x: "reactions" }, "Brakka", "a creature, clicked next"));
console.log(show("Prone", { value: 1, dur: "own", rounds: 1, x: "reactions" }));
const ov = (n, st) => JSON.stringify(CN.overOf(st, CN.condChoices(cond(n).system)));
console.log("Vulnerable 2 (EoT):", ov("Vulnerable", { value: 2, dur: "eot", rounds: 1 }));
console.log("Riled 3 (Fading):", ov("Riled", { value: 3, dur: "fading", rounds: 1 }));
console.log("Staggered (Encounter) (EoE):", ov("Staggered", { value: 1, dur: "encounter", rounds: 1, x: "encounter" }));
console.log("Provoked 1 (2 rounds):", ov("Provoked", { value: 1, dur: "rounds", rounds: 2 }));
console.log("Prone until it Stands:", ov("Prone", { value: 1, dur: "own", rounds: 1 }));
console.log("condShort:", ["Staggered", "Riled"].map(n => CN.condShort(n, { value: 2, dur: "rounds", rounds: 1, x: "round" }, CN.condChoices(cond(n).system))).join(" | "));
