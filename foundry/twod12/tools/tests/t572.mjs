// Run with: node tools/tests/run.mjs (or node tools/tests/t572.mjs)
// v0.0.849 (Lucas, n829-pressed-walks-away: "It applied to the orc, button presses apply to the selected token. Should we make a 'target:'
// entry?"): a chip with to:targets clicked by hand goes to the user's targeted tokens only; the selected token stays its origin; none targeted:
// a warning and nothing applied. Without to:, the selected token first, as before.
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href, src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
const warns = [];
globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: { info() {}, warn(m) { warns.push(m); } } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), mergeObject: (a, b) => ({ ...a, ...b }) } };
const orc = { id: "orc", name: "Orc Warrior", actor: { name: "Orc Warrior", documentName: "Actor" }, document: { uuid: "Scene.s.Token.orc" } };
const ave = { id: "ave", name: "Aveline", actor: { name: "Aveline", documentName: "Actor" }, document: { uuid: "Scene.s.Token.ave" } };
globalThis.game = { settings: { get: () => false }, user: { id: "u", targets: new Set([ave]) }, combat: null, items: [], packs: new Map(), actors: [] };
globalThis.canvas = { tokens: { controlled: [orc], placeables: [orc, ave] } };
const IN = await import(ROOTURL + "module/inline.mjs");
const c1 = IN.parseInline("Condition", "pressed|value:1|eot|threaten:yes|to:targets"), c0 = IN.parseInline("Condition", "pressed|value:1|threaten:yes");
console.log("parsed:", c1.to, c1.threaten, c1.value, "| without:", c0.to ?? "(none)");
console.log("the other kinds read it:", IN.parseInline("Heal", "2d6|to:targets").to, IN.parseInline("EndEffect", "any|to:targets").to, IN.parseInline("Damage", "1d6[body,blunt]|to:targets").to);
console.log("to:targets goes to the targeted:", IN.chipTokens({}, c1).map(t => t.name).join(","), "| without to:, the selected first (as before):", IN.chipTokens({}, c0).map(t => t.name).join(","));
console.log("the origin is the selected token:", IN.chipOrigin({})?.name);
game.user.targets = new Set();
console.log("none targeted: nothing:", IN.chipTokens({}, c1).length, "| the warning:", IN.TO_TARGETS_WARN);
const s = src("module/inline.mjs"), g = src("../../book/cards/stage0/gear.json");
console.log("each handler warns and stops:", (s.match(/TO_TARGETS_WARN\)/g) ?? []).length >= 3, s.includes('cfg.to === "targets" ? chipOrigin(ctx) : null) ?? game.combat?.combatant?.actor'));
console.log("Thwart Cut's Pressed names its targets:", (g.match(/threaten:yes\|to:targets/g) ?? []).length);
