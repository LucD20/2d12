// Run with: node tools/tests/run.mjs (or node tools/tests/t468.mjs)
// v0.0.713 (Playtest 29 / checklist on v0.0.712: B5, A4, B3, D3, C2):
// - B5: game.twod12.leadCheck wired to leadcheck.mjs openLeadCheck
// - A4: Unconscious applies Prone via applyCondition (no duration prompt)
// - B3: Unconscious drops held weapons with system.dropped: true
// - D3: TWOD12.skills sorted alphabetically
// - C2: Your roll strip uses middot separators and .st-l > .st-roll flex specificity
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {}, callAll() {} }; globalThis.CONFIG = { statusEffects: [] };
globalThis.game = { settings: { get: () => false }, user: { id: "u" } };

const { TWOD12 } = await import(ROOTURL + "module/config.mjs");

console.log("--- B5: game.twod12.leadCheck");
const main = src("module/twod12.mjs");
console.log("leadCheck wired:", main.includes('leadCheck: () => import("./leadcheck.mjs").then(m => m.openLeadCheck())'));

console.log("--- A4 & B3: Unconscious Prone without prompt, weapons dropped");
const down = src("module/down.mjs");
console.log("Prone via applyCondition:", down.includes('await applyCondition("prone", [actor], null, originInfo(actor.uuid))'),
  "| no toggleStatusEffect prone:", !down.includes('toggleStatusEffect("prone"'),
  "| weapon dropped: true:", down.includes('"system.wielded": false, "system.dropped": true'));

console.log("--- D3: skills alphabetical");
const labels = Object.values(TWOD12.skills).map(s => s.label);
const sorted = [...labels].sort((a, b) => a.localeCompare(b));
console.log("skills:", labels.join(", "));
console.log("alphabetical:", labels.join("|") === sorted.join("|"));

console.log("--- C2: Your roll separators and CSS specificity");
const ac = src("module/actioncard.mjs"), css = src("styles/items-dialogs.css");
console.log("actioncard middot join:", ac.includes('class="st-dot" aria-hidden="true">&middot;</span>') && ac.includes(".join(dot)"),
  "| css .st-l > .st-roll:", css.includes(".twod12-type .twod12.acard.d2.st .st-l > .st-roll {"));
