// v0.0.777 (Batch 2 on pack-776): default-play micro-audio, Guard float/audio, Trigger Feed direction & matte pings, reduced-motion, and <=200ms tactical micro-feedback
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { guardTexts, COLORS } from "../../module/floattext.mjs";

const ROOT = path.resolve(import.meta.dirname, "../..");
const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");

// 1. guardTexts pure callouts (absorb & gain)
assert.deepEqual(guardTexts(5, 5), [], "unchanged guard produces no callout");
assert.deepEqual(guardTexts(5, 2), [{ text: "\u22123 Guard", color: COLORS.guard, kind: "guard", down: true }], "guard absorb emits muted steel-blue minus callout");
assert.deepEqual(guardTexts(0, 4), [{ text: "+4 Guard", color: COLORS.guard, kind: "guard" }], "guard gain emits muted steel-blue plus callout");

// 2. B2 micro-cues in rollaudio.mjs & default-play audio wiring
const audio = read("module/rollaudio.mjs");
for (const cue of ["guardAbsorb", "guardGain", "healTick", "rxStep", "turnTick", "stateDrop"]) {
  assert.ok(audio.includes(`cue === "${cue}"`), `rollaudio.mjs defines ${cue} cue`);
}
const ra = read("module/rollanim.mjs");
assert.ok(ra.includes('setting("rollAnim", false)'), "rollanim.mjs fallback default matches false");
assert.ok(ra.includes('playRollCue(anim.crit ? "crit" : "detach")'), "rollanim.mjs plays subtle roll cue when rollAnim is OFF");
const ft = read("module/floattext.mjs");
assert.ok(ft.includes("system.guard") && ft.includes("guardTexts("), "floattext.mjs tracks system.guard deltas");

// 3. Trigger Feed vertical motion & matte pings + reduced-motion coverage
const ov = read("styles/overlays.css");
assert.ok(ov.includes("transform: translateY(8px)") && ov.includes("transform: translateY(-6px)"), "Trigger Feed enters/leaves vertically");
assert.ok(!ov.includes("box-shadow: 0 0 18px rgba(209, 173, 98"), "tf-ping uses matte ring instead of neon glow");
assert.ok(read("styles/cards-chat.css").includes(".cc-adjrow,"), "cards-chat.css reduced-motion covers .cc-adjrow");
assert.ok(read("styles/hud.css").includes(".twod12-hud.floating,"), "hud.css reduced-motion covers .twod12-hud.floating");

// 4. <=200ms tactical micro-feedback beats across Stack, Healthbar, Carousel, HUD & Damage Window
assert.ok(read("module/stackpanel.mjs").includes('m.classList.add("st-in")') && read("styles/stack.css").includes("twod12-st-step"), "Stack Panel has push & step cadence");
assert.ok(read("module/healthbar.mjs").includes("__twod12StateKind") && read("module/healthbar.mjs").includes("stateDrop"), "healthbar.mjs has one-shot state rim settle & stateDrop cue");
assert.ok(read("module/carousel.mjs").includes('act.classList.add("tp-turn-in")') && read("styles/chrome.css").includes("twod12-turn-in"), "Carousel has turn-start handoff beat");
assert.ok(read("styles/hud.css").includes("twod12-pop-in") && read("module/hud.mjs").includes('classList.add("esc-up")'), "HUD has popover reveal & Escalation step-up blink");
assert.ok(read("module/dmgwindow.mjs").includes('classList.add("rd-res-tick")') && read("styles/items-dialogs.css").includes("twod12-res-tick"), "Damage Window has .rd-res formula-change tick");

console.log("t543 ok");
