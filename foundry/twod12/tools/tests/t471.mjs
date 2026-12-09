// Run with: node tools/tests/run.mjs (or node tools/tests/t471.mjs)
// v0.0.716 (Playtest 29: B4 dead tokens in pathfinding, B6 clock check missing ActiveEffect, D1 trigger callouts above HUD, D2 Demoralize immunity pill, D4 Dirty Fighting in Encounter Log/Report)
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Combat = class {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} }; globalThis.CONFIG = { statusEffects: [] };
globalThis.game = { settings: { get: () => false }, user: { id: "u" } };

const { deadTok } = await import(ROOTURL + "module/move.mjs");
const E = await import(ROOTURL + "module/enclog.mjs");

console.log("--- B4: deadTok includes defeated combatants; moveRulesFor skips dead tokens");
console.log("defeated combatant is dead:", deadTok({ actor: { type: "npc", statuses: new Set(), system: { atZero: false } }, combatant: { defeated: true } }),
  "| alive:", deadTok({ actor: { type: "npc", statuses: new Set(), system: { atZero: false } }, combatant: { defeated: false } }));
const mv = src("module/move.mjs"), pf = src("module/pathfind.mjs");
console.log("whoAt uses creaturesIn & skips none:", mv.includes('creaturesIn(cell, [tok.id]).map(o2 => wayKind(o2, tok.document)).filter(k => k && k !== "none")'),
  "| pathfind skips none:", pf.includes('goal && whoAt(q) && whoAt(q) !== "none"'));

console.log("--- B6: sleep.mjs setExhausted guards deleted ActiveEffect");
const sl = src("module/sleep.mjs");
console.log("deleteEffects used:", sl.includes("await deleteEffects(actor, [fx.id])"),
  "| update guarded:", sl.includes("actor.effects.has(fx.id)") && sl.includes("/does not exist/i"));

console.log("--- D1: trigger callouts above Situational HUD");
const ov = src("styles/overlays.css"), tf = src("module/triggerfx.mjs");
console.log("css bottom/column-reverse:", ov.includes("bottom: 184px;") && ov.includes("flex-direction: column-reverse;"),
  "| aligns to .h3-sit:", tf.includes('hud?.querySelector(".h3-sit")'), "| above the HUD box's top edge (v0.0.726):", tf.includes('hud.querySelector(".h3-wrap")?.getBoundingClientRect?.()') && !tf.includes("top = Math.min(top, b.top)"));

console.log("--- D2: Demoralize immunity pill in HUD targetGlance");
const hd = src("module/hud.mjs");
console.log("demoralizedTarget pill:", hd.includes('demoralizedTarget(actor, tt.document?.uuid ?? ta.uuid)') && hd.includes('pushPill("Immune to Demoralize", "bane")'));

console.log("--- D4: Dirty Fighting / extra damage logged on dmg line");
console.log("plain dmg:", E.lineText({ k: "dmg", d: { target: { id: "o", name: "Orc" }, text: "10 Vigor" } }));
console.log("with Dirty Fighting:", E.lineText({ k: "dmg", d: { target: { id: "o", name: "Orc" }, text: "10 Vigor, 6 Resolve", extras: ["Dirty Fighting"], ex: 1, exDmg: 3 } }));
