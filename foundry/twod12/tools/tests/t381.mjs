// Run with: node tools/tests/run.mjs (or node tools/tests/t381.mjs)
// v0.0.613 (Sorcerer S28 to S33, Cinder Stride; book, Chapter 3, Trail): the Zone shape "trail" (the squares a creature leaves during one movement:
// its start square and every square passed through, the end square excluded; one area, no Point of Origin), armed by @Move[advance|...|trail:<Effect>]
// and placed once the Advance ends (trail.mjs); Cinder Mantle (its own Guard 2 + Power, Fire Resistance 2 + Power, 1 round, ends with its Guard or a
// higher Guard). Everything is a setting of the card or the Effect, never a card's name in module/.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL), src = f => fs.readFileSync(ROOT + f, "utf8");
const deep = () => new Proxy(class {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()) });
globalThis.foundry = deep();
Object.assign(globalThis.foundry, { utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)), mergeObject: (a, b) => ({ ...a, ...b }), escapeHTML: s => String(s ?? "") } });
for (const n of ["Combat", "Combatant", "Actor", "Item", "ChatMessage", "TokenDocument", "Token", "Roll", "ActiveEffect", "Region", "Scene", "TextEditor"]) globalThis[n] ??= class { static create() {} };
globalThis.Hooks = { on() {}, once() {} }; globalThis.CONFIG = { Canvas: {}, statusEffects: [] };
globalThis.canvas = { ready: true, grid: { size: 100, getOffset: ({ x, y }) => ({ i: Math.floor(y / 100), j: Math.floor(x / 100) }) }, tokens: { placeables: [] } };
globalThis.game = { items: [], packs: [], settings: { get() { return false; } }, user: { isGM: true, id: "gm" }, i18n: { localize: s => s }, combat: null };
globalThis.fromUuid = async () => null; globalThis.fromUuidSync = () => null;
const TR = await import(ROOTURL + "module/trail.mjs");
const IN = await import(ROOTURL + "module/inline.mjs");
const FX = await import(ROOTURL + "module/fxrules.mjs");
const C = await import(ROOTURL + "tools/tests/_made-up.mjs");
const cellOf = p => canvas.grid.getOffset(p), show = cs => cs.map(c => `${c.i},${c.j}`).join(" ");

console.log("--- 1. the Trail's squares (pure)");
// Krysta Advances 4 squares east (the book's example): her Trail is the square she started in and the three she passed through
const east = TR.pathSteps([{ x: 0, y: 0 }, { x: 400, y: 0 }], cellOf, 100);
console.log("4 east, steps:", show(east), "| Trail:", show(TR.trailCells(east)));
// two drags (east 2, then south-east 2 diagonally): one Trail; the end square excluded
let steps = TR.addSteps(east.slice(0, 3), TR.pathSteps([{ x: 200, y: 0 }, { x: 400, y: 200 }], cellOf, 100));
console.log("two pieces, steps:", show(steps), "| Trail:", show(TR.trailCells(steps)));
// a waypoint path (east, then back west over its own squares): each square once
const back = TR.pathSteps([{ x: 0, y: 0 }, { x: 300, y: 0 }, { x: 100, y: 0 }], cellOf, 100);
console.log("there and back:", show(TR.trailCells(back)), "| no movement:", TR.trailCells(TR.pathSteps([{ x: 0, y: 0 }], cellOf, 100)).length);
// a Large creature (2x2) moving 2 east: the squares it covered, its whole end space excluded
console.log("a Large creature 2 east:", show(TR.trailCells(TR.pathSteps([{ x: 0, y: 0 }, { x: 200, y: 0 }], cellOf, 100), { w: 2, h: 2 })));
// Move back to the square (0,2): the steps after it go; a square not on the way changes nothing
console.log("undo to 0,2:", show(TR.undoSteps(steps, { i: 0, j: 2 })), "| to 0,0:", show(TR.undoSteps(steps, { i: 0, j: 0 })), "| off the way:", TR.undoSteps(steps, { i: 9, j: 9 }).length === steps.length);

console.log("--- 2. the button and the Zone shape");
const cfg = IN.parseInline("Move", "advance|distance:speed|trail:Compendium.twod12.effects.Item.AbC123");
console.log("@Move[advance|distance:speed|trail:<uuid>]:", cfg.kind, cfg.distanceExpr, cfg.trail);
console.log("a Zone of the shape trail:", FX.normZone({ src: "here", shape: "trail" }).shape, "|", FX.zoneAreaText({ src: "here", shape: "trail" }), "| preview squares:", FX.previewCells("trail", 1).cells.size);

console.log("--- 3. the compendium");
const doc = n => C.allDocs.find(d => d.name === n);
const stride = doc("Cinder Stride"), trail = doc("Cinder Stride (Trail)"), mantle = doc("Cinder Mantle"), mGuard = doc("Cinder Mantle (Guard)");   // v0.1.31: two Effects, the Resistance no longer ends with the Guard
const v = stride.system.versions[0], uuidOf = d => C.uuidOf("effects", d.name);
console.log("Cinder Stride:", v.ap, "AP | its Advance arms the Trail:", v.effects.includes(`trail:${uuidOf(trail)}]`), "| applied on use: Cinder Mantle and its Guard:", JSON.stringify(v.fx.all.map(x => [uuidOf(mantle), uuidOf(mGuard)].includes(x.uuid))), "| traits:", stride.system.traits.join(","));
const z = trail.system.zone, ht = z.inside.find(r => r.row === "hazardousTerrain");
console.log("the Trail's Zone:", trail.system.where, z.shape, "| HT:", !!ht, ht.affects, ht.alsoOrigin, JSON.stringify(FX.htPatterns(ht)), JSON.stringify(ht.damage), "| ends:", trail.system.ends.duration?.until, trail.system.ends.duration?.rounds);
const mr = [...mGuard.system.rules, ...mantle.system.rules], guard = mr.find(r => r.stat === "guard"), res = mr.find(r => r.stat === "resistance");
console.log("Cinder Mantle: Guard", guard?.amount, "| Resist", res?.stat, res?.subtype, res?.amount, "| on its user:", mantle.system.appliedToUser, "| ends:", mantle.system.ends.duration?.until, mantle.system.ends.duration?.rounds, "| higher Guard:", !!mGuard.system.ends.theyGainHigherGuard);

console.log("--- 4. the wiring");
const mv = src("module/move.mjs"), act = src("module/actions.mjs"), tpl = src("module/template.mjs"), main = src("module/twod12.mjs"), zn = src("module/zone.mjs");
console.log("armed by the button:", mv.includes("armTrail(c, token, { fx: cfg.trail"), "| each piece recorded:", mv.includes("trailPiece(c, path)"), "| placed when its squares run out:", mv.includes("trailAfterPiece(c)"),
  "| End movement:", (mv.match(/finishTrail\(c\)/g) ?? []).length === 2, "| undo:", mv.includes("m.trailUndo(doc, movement.destination)"), "| the turn's end:", main.includes("registerTrailHooks()"));
console.log("the Advance starts on use (the card's setting):", act.includes("const autoTrail = ") && act.includes("trail:"), "| not placed around the user:", act.includes('zn.zone.shape !== "trail"'), "| not by hand:", zn.includes('z.shape === "trail"'),
  "| squares with no Point of Origin:", tpl.includes('cfg.at === "cells"') && tpl.includes("placed = { cells, origin: null, point: null }"), "| no wait for a card already posted:", tpl.includes("ctx?.actUuid && !cfg.auto"));
