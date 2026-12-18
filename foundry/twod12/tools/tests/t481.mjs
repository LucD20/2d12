// Run with: node tools/tests/run.mjs (or node tools/tests/t481.mjs)
// v0.0.726 (Lucas's checklist on v0.0.725): hide-drag, Raise Shield / Sneak gates, unequipped items' Actions hidden, no "Not enough AP" reason,
// one Take the Opening notice, the dual-weapon range note, the trigger feed on the HUD box, the Round card's height.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath as rootPath } from "node:url";

const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
const src = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");
const M = await import(ROOTURL + "module/sheetmodel.mjs");

console.log("--- 1. hide-drag");
const hide = src("module/hide.mjs"), move = (src("module/move.mjs") + src("module/chargepick.mjs"));
console.log("a move is a Sneak only while its free squares last:", (hide.includes("const sneakMove = sneakPiece(cb, { x: doc.x, y: doc.y });") && fs.readFileSync(new URL("../../module/movestate.mjs", import.meta.url), "utf8").includes('if (num(c.getFlag(F, "freeMove")) > 0) return true;')), "| traced:", hide.includes('trace("hide"'));
console.log("a willing system move ends Hide:", hide.includes("!notOwnMove(opts)"), move.includes('moveThrough(doc, points, "own")'));
console.log("another movement clears sneaking:", move.includes('wasSneaking: !!c.getFlag(F, "sneaking")'));

console.log("--- 2. Raise Shield and Sneak");
console.log("raiseShield:", JSON.stringify(M.basicUnavailable("raiseShield", {})), JSON.stringify(M.basicUnavailable("raiseShield", { shield: true })));
console.log("sneak:", JSON.stringify(M.basicUnavailable("sneak", {})), JSON.stringify(M.basicUnavailable("sneak", { hidden: true })));
const act = src("module/actions.mjs");
console.log("refused at use:", act.includes('basicKey === "raiseShield" && !(actor.itemTypes?.weapon'), act.includes('basicKey === "sneak" && !(await import("./hide.mjs")).hidesFromAny('));

console.log("--- 3. unequipped items' Actions");
const us = src("module/usage.mjs");
console.log("grantHidden:", us.includes("export function grantHidden"), "| sheet, HUD, NPC list:", src("module/pcsheet.mjs").includes("!grantHidden(a, i)"), src("module/hud.mjs").includes("!grantHidden(actor, i)"), src("module/actor-sheets.mjs").includes("!grantHidden(a, i)"));

console.log("--- 4. no Not enough AP reason");
const pc = src("module/pcsheet.mjs");
console.log("no noApWhy in the reasons:", !/\|\| r\.noApWhy/.test(pc), "| the Basic grid still dims:", pc.includes("off: !!why || !!r.noAp"));

console.log("--- 5 and 6. notices");
console.log("one notice:", act.includes("has no creature it can affect${skipped.length"), "| dual note:", act.includes('out of range (${u.range})'));

console.log("--- 7 and 8. placement");
console.log("feed on the HUD box:", src("module/triggerfx.mjs").includes('hud.querySelector(".h3-wrap")'), "| Round card stretches:", /tp-bookend \{[^}]*align-self: stretch;[^}]*margin: 0 0 25px;/.test(src("styles/chrome.css")));
