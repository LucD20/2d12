// Run with: node tools/tests/run.mjs (or node tools/tests/t411.mjs)
// v0.0.636 (Lucas, the checklist on v0.0.635): a long note pasted into a failed test no longer grows the Test checklist bar past the screen (the bar
// shows its start, its body scrolls; the whole note stays in the report), and the "Mark fell" signs over the tokens step aside while a token is hovered.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.Hooks = { on() {}, once() {} };
const C = await import(ROOTURL + "module/checklist.mjs");
const long = "foundry.mjs:220599 Foundry VTT | ".repeat(40);
console.log("short note:", C.shortNote("Broke again, look at pictures"), "| long:", C.shortNote(long).length, C.shortNote(long).endsWith("in the report)"));
console.log("the report keeps the whole note:", src("module/checklist.mjs").includes("if (r.note) out.push(`  note: ${r.note}`);"));
console.log("the bar's body scrolls:", /\.twod12-tests \.tc-body \{ max-height: calc\(100vh - 90px\); overflow-y: auto;/.test(src("styles/chrome.css")));
console.log("the signs step aside on hover:", src("module/mark.mjs").includes('Hooks.on("hoverToken"') && src("module/mark.mjs").includes("if (hoveredTok) pl.alpha = hoveredTok === me.id ? 0 : 0.25;"));
