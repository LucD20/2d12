// Run with: node tools/tests/run.mjs t306 (or node tools/tests/t306.mjs)
// Concept A Flat Matte Token HP Bar, Count-Down Vigor/Resolve (negative overflow), Rim Vignette + Micro-Ribbon + Faded Dead Overlay,
// Heraldic Portrait Seal Marks, 32 BG3/Tactical Polarity Condition SVG Icons, Frightened removed, and system-gap-audit.md saved.
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const ROOTURL = new URL("../../", import.meta.url).href;
const ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");

globalThis.Combat = class {};
globalThis.Hooks = { on() {}, once() {} };
globalThis.CONFIG = { statusEffects: [], time: {} };
globalThis.game = { user: { isGM: true }, settings: { get: () => false } };

const HB = await import(ROOTURL + "module/healthbar.mjs");
const SM = await import(ROOTURL + "module/sheetmodel.mjs");
const HV = await import(ROOTURL + "module/hudview.mjs");
const MK = await import(ROOTURL + "module/mark.mjs");

console.log("--- Concept A planHealthBar");
const mkSys = (vl, vn, rl, rn, g = 0) => ({ bdt: 7, mdt: 14, grit: 9, pool: 30, guard: g, apGuard: 0, damage: { bodyLethal: vl, bodyNonlethal: vn, mindLethal: rl, mindNonlethal: rn } });
const r2 = n => Math.round(n * 10) / 10;

const full = HB.planHealthBar(mkSys(0, 0, 0, 0, 6), new Set(), 120);
console.log("Full+Guard:", "hpLeft:", full.hpLeft, "guardW:", r2(full.guardW), "overlay:", full.overlay);

const mixed = HB.planHealthBar(mkSys(3, 4, 2, 6, 0), new Set(), 120);
console.log("Mixed:", "hpLeft:", mixed.hpLeft, "frame:", mixed.frame);

const bloodied = HB.planHealthBar(mkSys(10, 0, 0, 0, 0), new Set(["bloodied"]), 120);
console.log("Bloodied (0V):", "hpLeft:", bloodied.hpLeft, "frame:", bloodied.frame, "overlay:", bloodied.overlay?.label);

const strained = HB.planHealthBar(mkSys(0, 0, 14, 6, 0), new Set(["strained"]), 120);
console.log("Strained (0R):", "hpLeft:", strained.hpLeft, "frame:", strained.frame, "overlay:", strained.overlay?.label);

const over = HB.planHealthBar(mkSys(30, 0, 0, 0, 0), new Set(["dying"]), 120);
console.log("Down (Dying):", "hpLeft:", over.hpLeft, "overlay:", over.overlay?.label);

const unconc = HB.planHealthBar(mkSys(5, 12, 5, 8, 0), new Set(), 120);
console.log("Unconscious NL 50%+:", unconc.downState, "overlay:", unconc.overlay?.label);

const npc = (vl, vn, rl, rn, st = [], o = {}) => { const p = HB.planHealthBar({ ...mkSys(vl, vn, rl, rn), dominant: rl + rn > vl + vn ? "Mind" : "Body", ...o }, new Set(st), 120, true).overlay; return p ? `${p.label} (${p.kind})` : "none"; };
console.log("An NPC at 0 never says Dying or Shattered:", [npc(30, 0, 0, 0), npc(0, 0, 30, 0), npc(5, 12, 5, 8), npc(15, 15, 0, 0), npc(15, 15, 0, 0, ["unconscious"])].join(" | "), "| but what the GM set by hand:", npc(3, 0, 0, 0, ["dying"], { handStates: true, atZero: true }));

const dead = HB.planHealthBar(mkSys(30, 0, 0, 0, 0), new Set(["dead"]), 120);
console.log("Dead:", dead.dead, "frame:", dead.frame, "overlay:", dead.overlay?.label, "guardW:", dead.guardW);

console.log("--- Count-down Sheet & HUD bars");
console.log("sheet remaining (10 max):",
  JSON.stringify(SM.barRemainingSegments(0, 0, 10)),
  JSON.stringify(SM.barRemainingSegments(3, 2, 10)),
  JSON.stringify(SM.barRemainingSegments(10, 0, 10)),
  JSON.stringify(SM.barRemainingSegments(30, 0, 10)));
const hudNeg = HV.barHtml({ name: "Vigor", cls: "v", left: -20, max: 10, nl: 0 });
console.log("HUD negative overflow:", hudNeg.includes('class="hb-bar v neg"'), hudNeg.includes("<b>-20/10</b>"), hudNeg.includes('style="width:0%"'));

console.log("--- Heraldic Portrait Seal Marks");
const slots = MK.markSealLayout(3, 100);
console.log("3 seals on 100px token:", slots.length === 3, "step >= 2.8*r (no overlap):", slots[1].y - slots[0].y >= slots[0].r * 2.8, "judge + quarry in mark.mjs:", src("module/mark.mjs").includes('kind === "judge"') && src("module/mark.mjs").includes("markSealLayout"));

console.log("--- 32 Condition SVG Icons & Status Cleanup");
const iconDir = ROOT + "icons/conditions/";
const svgs = fs.readdirSync(iconDir).filter(f => f.endsWith(".svg")).sort();
const validSvgs = svgs.every(f => {
  const s = fs.readFileSync(iconDir + f, "utf8");
  return s.includes('xmlns="http://www.w3.org/2000/svg"') && s.includes('viewBox="1 1 22 22"') && s.includes('stroke-width="1.7"');   // v0.0.623: the line icons (tools/gen-condition-icons.mjs)
});
const tw = src("module/twod12.mjs");
const stBlock = tw.slice(tw.indexOf("CONFIG.statusEffects = ["), tw.indexOf("].map(([id, img])"));
console.log("SVG count:", svgs.length, "all valid SVGs:", validSvgs,
  "| frightened removed from statusEffects:", !stBlock.includes('"frightened"'),
  "| called-out removed from statusEffects:", !stBlock.includes('"called-out"'),
  "| daunted registered:", stBlock.includes('["daunted", CI("daunted")]'),
  "| dead uses custom overlay (not giant skull):", src("module/down.mjs").includes('overlay: false'));

console.log("--- System Gap Audit saved for later");
console.log("audit exists:", fs.existsSync(ROOT + "../system-gap-audit.md"));
