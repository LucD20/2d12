// Run with: node tools/tests/run.mjs (or node tools/tests/t473.mjs)
// v0.0.718 (Playtest 29: E1-A initiative strip without top bar + HUD Momentum pill; E2-A crisp damage tally ticks & impactfx sounds removed; E3-A Encounter Builder redesign; Rebuke 2sq / 2+1d6! / Pressed 1 EoT).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath as rootPath } from "node:url";

const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
const src = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");

console.log("--- E1 Option A: carousel bookend card & HUD Momentum pill");
const car = src("module/carousel.mjs"), chCss = src("styles/chrome.css");
const hud = src("module/hud.mjs"), hudCss = src("styles/hud.css");
console.log("no .tc-head bar:", !car.includes('class="tc-head tc-bar"'),
  "| .tp-bookend card:", car.includes('class="tp-bookend"') && chCss.includes("#twod12-carousel .tp-bookend"),
  "| Next on active card:", car.includes('class="tp-next" data-tc="next"') && car.includes('class="tp-act-btns"'));
console.log("HUD Momentum pill removed (v0.0.725):", !hud.includes('class="hud-mom"') && !hud.includes("function placeMomentum()") && !hudCss.includes(".hud-mom-pill"));

console.log("--- E2 Option A: impactfx audio removed & rollaudio crisp damage ticks");
const ifx = src("module/impactfx.mjs"), ra = src("module/rollaudio.mjs"), ran = src("module/rollanim.mjs");
console.log("impactfx sounds silenced:", ifx.includes("export function playStoneCrash() {}") && ifx.includes("export function playSlashHit() {}") && ifx.includes("export function playHealSwell() {}"));
console.log("rollaudio dmgTick/dmgExplode/dmgTotal:", ra.includes('cue === "dmgTick"') && ra.includes('cue === "dmgExplode"') && ra.includes('cue === "dmgTotal"'));
console.log("rollanim uses dmgTick/dmgExplode/dmgTotal:", ran.includes('playRollCue(isBoom ? "dmgExplode" : "dmgTick"') && ran.includes('playRollCue("dmgTotal")'));

console.log("--- E3 Option A: two-column Encounter Builder");
const eb = src("module/encounterbuilder.mjs"), idCss = src("styles/items-dialogs.css");
console.log("EncounterBuilder classes & meter:", eb.includes('"twod12-eb"') && eb.includes("eb-meter") && eb.includes("eb-cols") && eb.includes("eb-ranks") && idCss.includes(".application.twod12-eb"));

console.log("--- Rebuke (book & compendium): 2 sq, 2 + 1d6!, Pressed 1 (EoT)");
const pal = JSON.parse(fs.readFileSync(path.join(ROOT, "../../book/cards/stage0/paladin.json"), "utf8"));
const reb = pal.cards.find(c => c.name === "Rebuke");
console.log("Rebuke trigger:", reb.body[0].text, "| effect:", reb.body[1].text, "| its trigger:", JSON.stringify(reb.foundry.trigger));
