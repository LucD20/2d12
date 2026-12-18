// Run with: node tools/tests/run.mjs (or node tools/tests/t400.mjs)
// v0.0.617 (Lucas's checklist on v0.0.616 and his notes; foundry-backlog "THE CHECKLIST ON v0.0.616"): two picks at once keep the tokens clickable
// afterwards (util.mjs holdTokenClicks), the Charge's enemy in the Encounter Log, the Check card without its foot, and the wiring of the rest.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {}, callAll() {} }; globalThis.CONFIG = { statusEffects: [] };
globalThis.game = { settings: { get: () => false }, user: { id: "u" } };

console.log("--- the stuck selection after Judge: picks on the map counted (util.mjs holdTokenClicks)");
const U = await import(ROOTURL + "module/util.mjs");
const layer = { interactiveChildren: true };
const a = U.holdTokenClicks(layer), b = U.holdTokenClicks(layer);
console.log("two picks open:", layer.interactiveChildren, "| the first closes:", (a(), layer.interactiveChildren), "| the second closes:", (b(), layer.interactiveChildren), "| a release twice changes nothing:", (a(), b(), layer.interactiveChildren), "| a layer already off stays off:", (() => { const l = { interactiveChildren: false }; U.holdTokenClicks(l)(); return l.interactiveChildren; })());
console.log("every map pick uses it:", ["module/pickbar.mjs", "module/forcedmove.mjs", "module/template.mjs"].every(f => src(f).includes("holdTokenClicks()")) && !["module/pickbar.mjs", "module/forcedmove.mjs", "module/template.mjs"].some(f => /interactiveChildren = (false|prevInteractive)/.test(src(f))));

console.log("--- the Charge's enemy in the Encounter Log");
const E = await import(ROOTURL + "module/enclog.mjs");
console.log("a move line:", E.lineText({ k: "move", d: { mode: "Charge", n: 4, vs: "Orc Warrior" } }), "| without one:", E.lineText({ k: "move", d: { mode: "Advance", n: 3 } }), "| the Charge reads its target:", (src("module/move.mjs") + src("module/chargepick.mjs") + src("module/forcedmove.mjs")).includes('{ logMode: "Charge", logVs: chargeVs, at: '));

console.log("--- the rest, wired");
console.log("a trigger card used or skipped is a bare line:", src("module/twod12.mjs").includes('c.firstElementChild.classList.contains("cc-trigger-settled")'),
  "| the Check card drops its foot and empty outcome:", src("module/chatcards.mjs").includes('.replace(/<div class="cc-outcome">\\s*<\\/div>/, "")') && src("module/roll.mjs").includes("CC.checkCardContent("),   // v0.0.728: one helper
  "| the Turn dock shown at each load:", src("module/turndock.mjs").includes("let dockOn = true;") && !src("module/turndock.mjs").includes('register(F, "turnDockShown"'),
  "| the Surge editor kept across a redraw:", src("module/hud.mjs").includes("closePop({ keepOpen: true, except: surgeKept })"),
  "| the tolerance drawn on the LoE lines:", src("module/loe.mjs").includes("const d = cornerInset() * gs;"),
  "| each [HT] hit logged:", src("module/areafx.mjs").includes("[twod12 HT]"));
const card = JSON.parse(src("../../book/cards/stage0/sorcerer.json")).cards.find(c => c.name === "Heartfire");
console.log("Heartfire's Heat dice:", card.body.find(l => l.label === "Heat dice").text);
