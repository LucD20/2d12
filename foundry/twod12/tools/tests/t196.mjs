// Run with: node tools/tests/run.mjs (or node tools/tests/t196.mjs)
// v0.0.257 (Lucas's test of v0.0.256): the hover card on the icons of the effect panel beside the chat (both tooltip attributes, direction LEFT,
// and the card handed to the tooltip manager on hover; its card itself went in v0.1.FX, nothing called it); the card's target name centered in a tag with the retarget button at the right edge.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
globalThis.Combat = class {}; globalThis.CONFIG = {};
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {} }; globalThis.game = { settings: { get: () => true } };
const src = f => fs.readFileSync(ROOT + f, "utf8");
const cf = await import(ROOTURL + "module/config.mjs");
const s = src("module/effects.mjs");
console.log("no hover card on the token's condition panel (v0.0.420; v0.0.421: its icons named for screen readers):", !s.includes("markTip") && s.includes('el.setAttribute("aria-label", e.name);'));
console.log("targets row:", cf.targetsRowHtml(["Goblin, Nari"], { retarget: true }));
console.log("no target:", cf.targetsRowHtml([], { retarget: true }));
console.log("without the button:", cf.targetsRowHtml(["Goblin"]));
const css = src("styles/system.css");
console.log("the tag centered, the button at the edge:", css.includes(".twod12.chat .cardtargets { position: relative; justify-content: center;") && css.includes(".twod12.chat .cardtargets .tgt { position: absolute; right: 0;") && css.includes(".twod12.chat .cardtargets .tname {"));
