// Run with: node tools/tests/run.mjs (or node tools/tests/t417.mjs)
// v0.0.644 (Lucas's notes on v0.0.643): the Charge's sentence is gone once a target is picked (its tag says it), and it takes no line then;
// in the roll dialog, what follows the card (the "→ target" line, the roll panel) gets its own space under the card's rule.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
const SF = await import(ROOTURL + "module/sitframe.mjs");
console.log("--- 1. the Charge");
console.log("picked:", JSON.stringify(SF.chargeWords({ target: true, min: 3, max: 4 })), "| before a target:", SF.chargeWords({ min: 3, max: 4 }).text);
console.log("no line when empty:", src("styles/hud.css").includes(".twod12-chargebar .lb-text:empty { display: none; }"));
console.log("--- 2. the roll dialog's rule");
const css = src("styles/items-dialogs.css");
console.log("the card keeps its rule:", /\.rd-card \{[^}]*border-bottom: 1px solid var\(--ui-border\)/.test(css), "| what follows it has space:", /\.rd-body > \.rd-card \+ \* \{\s*margin-top: 8px;/.test(css));
