// Run with: node tools/tests/run.mjs (or node tools/tests/t403.mjs)
// v0.0.621 (Lucas's checklist on v0.0.619 and his notes; foundry-backlog "THE CHECKLIST ON v0.0.619"): Hide's chat card in rows, the HUD's tabs
// without their count and its lines with the Distance, the trigger card's Skip button, the Wall tolerance at 15.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {}, callAll() {} }; globalThis.CONFIG = { statusEffects: [] };
globalThis.game = { settings: { get: () => false }, user: { id: "u" } };

console.log("--- Hide's card: one row per result (hide.mjs hideCardText / hideReviewText; sysmsg.mjs sysRows)");
const H = await import(ROOTURL + "module/hide.mjs");
console.log(H.hideCardText({ unsensed: ["Durgan", "Kaela"], hidden: ["Aveline"], none: [], bane: [] }));
console.log(H.hideReviewText(["Durgan", "Kaela"], []));
console.log(H.perceiveText([["Aveline", "Orc", "as Hidden (was Unsensed)"]]));
console.log("nothing:", JSON.stringify(H.hideCardText({})), "| a hider never hides from itself:", src("module/hide.mjs").includes("if (!tok || tok.id === me.id) continue;"));

console.log("--- the HUD");
const C = await import(ROOTURL + "module/config.mjs"), S = await import(ROOTURL + "module/sheetmodel.mjs");
const d = it => S.distanceShort(C.distanceText(it));
console.log("6:", d({ distance: "6" }), "| Self:", d({ distance: "Self" }), "| none:", d({ distance: "" }));
console.log("the line carries it:", src("module/hud.mjs").includes("dist: hudActionDistance(actor, i, changedSys(i))"), "| the tabs show no count:", !src("module/hudview.mjs").includes("t.count"));

console.log("--- the Skip button and the Wall tolerance");
console.log("Skip drops Foundry's button height:", /\.cc-trig-skip \{[^}]*height: auto;[^}]*min-height: 0;/.test(src("styles/cards-chat.css")), "| default 15:", src("module/twod12.mjs").includes("step: 1 }, default: 15 }") && src("module/cover.mjs").includes("const INSET_DEFAULT = 0.15;"));
