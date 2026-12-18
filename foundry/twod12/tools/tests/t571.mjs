// Run with: node tools/tests/run.mjs (or node tools/tests/t571.mjs)
// v0.0.848 (Lucas, checklist on v0.0.835: "it should just be a general Hidden to all and Seek can change it to singular target [...] If I apply
// Hidden Aveline and then a Goblin Seeks, it should then show her as obscured only"; book, Chapter 3, Hiding, "Hidden to every creature"):
// the hide map's "*" is the state against every observer without an entry of its own; "found" is one that found it (its own senses again).
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url), src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
globalThis.foundry = { utils: { deepClone: x => JSON.parse(JSON.stringify(x)) }, applications: { api: {} } };
globalThis.Hooks = { on() {}, once() {} };
globalThis.CONFIG = {};
globalThis.game = { user: { isGM: true }, settings: { get: () => null } };
globalThis.canvas = { ready: true, grid: { isSquare: true, size: 100 }, tokens: { placeables: [] } };
const H = await import(new URL("module/hide.mjs", ROOTURL));
const all = { "*": "hidden" };
console.log("Hidden to every creature, read for any observer:", H.hideStateOf(all, "gob1"), H.hideStateOf(all, "orc1"));
const sought = H.cleanHideMap({ ...all, gob1: H.stepBetter(H.hideStateOf(all, "gob1")) });
console.log("after the Goblin's Seek, stored:", JSON.stringify(sought), "| to the Goblin:", JSON.stringify(H.hideStateOf(sought, "gob1")), "| to the Orc:", H.hideStateOf(sought, "orc1"));
console.log("an own Hide entry wins over *:", H.hideStateOf({ "*": "hidden", orc1: "unsensed" }, "orc1"));
console.log("* gone: the found entries go too:", JSON.stringify(H.cleanHideMap({ "*": "", gob1: "found", orc1: "hidden" })));
console.log("no *: '' and found are dropped (as before):", JSON.stringify(H.cleanHideMap({ gob1: "", orc1: "found", wolf: "unsensed" })));
console.log("hides from any:", H.hidesFromAny(all), H.hidesFromAny({ gob1: "found" }), H.hidesFromAny({}), H.hidesFromAny(null));
const m = H.hidingModel(sought, { names: { gob1: "Goblin Sneak" } });
console.log("the HUD's rows:", m.rows.map(r => `${r.name}:${r.state}${r.of ? `(${r.of})` : ""}`).join(" | "));
const MKS = await import(new URL("module/hidemark.mjs", ROOTURL));
console.log("the overlay's plate:", JSON.stringify(MKS.allPlateLines("hidden", [["Goblin Sneak", "obscured"], ["Orc Warrior", "unsensed"], ["Wolf", "hidden"]])));
console.log("no *: no plate:", JSON.stringify(MKS.allPlateLines("", [["Goblin Sneak", "obscured"]])));
const hs = src("module/hide.mjs"), se = src("module/senses.mjs"), mo = src("module/moment.mjs"), hv = src("module/hudview.mjs");
console.log("the status writes and clears *:", hs.includes('Hooks.on("createActiveEffect"'), hs.includes('Hooks.on("deleteActiveEffect"'), hs.includes('toggleStatusEffect?.("hidden", { active: false })'));
console.log("perceive reads the map through hideStateOf, the status not while * holds:", se.includes("hideStateOf(hmap, observer.document.id)"), se.includes('!(st === "hidden" && hmap?.[HIDE_ALL])'));
console.log("no reader indexes the map by hand:", !/getFlag\?\.\("twod12", "hide"\)\?\.\[/.test(se + mo));
console.log("the HUD's rows for * and found:", hv.includes('r.state === "all"'), hv.includes('data-back="all"'));
