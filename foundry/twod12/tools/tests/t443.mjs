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
const stR = FX.normRule({ ruleType: "limits", chosenWhenApplied: true });
console.log("its sentence:", FX.ruleSentence ? FX.ruleSentence(stR) : "(no sentence fn)");
for (const x of ["reactions", "round", "encounter", "strike", "", "nonsense"]) {
  const { rules, label } = FX.chosenBlock([stR], x); const r = rules[0];
  console.log(`${JSON.stringify(x).padEnd(12)} -> label ${JSON.stringify(label)} | blocksActions ${r.blocksActions} when ${JSON.stringify(r.when)} | chosen ${!!r.chosenWhenApplied}`);
}
console.log("a rule list with no chosen limit is left as it is:", JSON.stringify(FX.chosenBlock([FX.normRule({ ruleType: "limits", blocksActions: true, when: ["action:reaction"] })], "round").label));
const opts = FX.chosenOptions();
console.log("the strip offers:", opts.slice(0, 4).map(o => o[1]).join(", "), "... (", opts.length, "in all; no __ traits:", opts.every(([k]) => !k.startsWith("__")), ")");

console.log("--- the strip (v0.0.992): what is asked first, what it does, and the answer");
const CS = await import(ROOTURL + "module/condstrip.mjs");
console.log("asked first:", docs.filter(d => d.pack === "conditions").map(d => [d.name, CS.askedFirst(d.system)]).filter(x => x[1]).map(x => x.join(" ")).join(", "), "| Staggered again:", CS.askedFirst(cond("Staggered").system, { add: true }));
const does = (n, o, who) => `${CN.condShort(n, o, CN.condChoices(cond(n).system))}: ${CS.condDoes(cond(n).system, o, who)}`;
for (const [n, o, who] of [["Vulnerable", { value: 2, valued: true, dur: "eot" }], ["Staggered", { dur: "rounds", rounds: 2, x: "round" }], ["Provoked", { value: 2, valued: true, dur: "rounds", rounds: 1 }, "Orc Warrior"], ["Prone", { dur: "own" }], ["Hindered", { dur: "own" }], ["Hindered", { value: 2, valued: true, dur: "own" }],
  ["Slowed", { value: 2, valued: true, dur: "own" }], ["Riled", { value: 2, valued: true, dur: "fading" }], ["Pressed", { value: 3, valued: true, dur: "own" }], ["Quickened", { value: 2, valued: true, dur: "own" }], ["Winded", { value: 1, valued: true, dur: "own" }], ["Daunted", { dur: "own" }, "Orc Warrior"], ["Imperiled", { dur: "own" }], ["Grabbed", { dur: "own" }, "Orc Warrior"]]) console.log("  ", does(n, o, who));
const ov = (n, st) => JSON.stringify(CN.overOf(st, CN.condChoices(cond(n).system)));
console.log("Vulnerable 2 (EoT):", ov("Vulnerable", { value: 2, dur: "eot", rounds: 1 }));
console.log("Riled 3 (Fading):", ov("Riled", { value: 3, dur: "fading", rounds: 1 }));
console.log("Staggered (Encounter) (EoE):", ov("Staggered", { value: 1, dur: "encounter", rounds: 1, x: "encounter" }));
console.log("Provoked 1 (2 rounds):", ov("Provoked", { value: 1, dur: "rounds", rounds: 2 }));
console.log("Prone until it Stands:", ov("Prone", { value: 1, dur: "own", rounds: 1 }));
console.log("condShort:", ["Staggered", "Riled"].map(n => CN.condShort(n, { value: 2, dur: "rounds", rounds: 1, x: "round" }, CN.condChoices(cond(n).system))).join(" | "));
