// Run with: node tools/tests/run.mjs (or node tools/tests/t472.mjs)
// v0.0.717 (Playtest 29: B7 hotbar staying in frame + ResizeObserver rAF deferral; C4 Unconscious dim desaturated vignette view).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath as rootPath } from "node:url";

const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
const src = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");

globalThis.CONFIG = { specialStatusEffects: { BLIND: "blind" } };
globalThis.game = { settings: { get: () => 0 } };
globalThis.canvas = { scene: { environment: { darknessLevel: 0 } }, lighting: { placeables: [] }, regions: { placeables: [] }, grid: { size: 100 } };

const SG = await import(ROOTURL + "module/sightgate.mjs");

console.log("--- B7: hotbar stays in frame & ResizeObservers defer via rAF");
const hudCss = src("styles/hud.css"), hudJs = src("module/hud.mjs"), chipsJs = src("module/chatchips.mjs");
const carJs = src("module/carousel.mjs"), fxJs = src("module/effects.mjs"), asJs = src("module/actor-sheets.mjs");
console.log("h3-wrap minmax tracks:", hudCss.includes("clamp(216px, 29%, 260px) minmax(0, 1fr) clamp(200px, 33.2%, 298px) 70px"),
  "| #hotbar clamped:", hudCss.includes("max-width: 100% !important;") && hudCss.includes("overflow: hidden !important;"));
console.log("renderHotbar rAF re-dock:", hudJs.includes('Hooks.on("renderHotbar"') && hudJs.includes("if (root) placeHotbar();"));
console.log("ResizeObservers deferred (hud/chips/carousel/effects/sheets):",
  hudJs.includes("roRaf = requestAnimationFrame"),
  chipsJs.includes("rafId = requestAnimationFrame"),
  carJs.includes("cRaf = requestAnimationFrame"),
  fxJs.includes("ResizeObserver(perFrame(positionPanel))"),
  asJs.includes("raf = requestAnimationFrame"));

console.log("--- C4: Unconscious keeps map visible & shows dim desaturated vignette veil");
const tok = (id, statuses = []) => ({ id, actor: { statuses: new Set(statuses), system: { senses: {} }, effects: [] }, document: { x: 0, y: 0, width: 1, height: 1 } });
console.log("canSeeByRules awake/unconscious/blinded/BLIND:",
  SG.canSeeByRules(tok("a", []), tok("b")),
  SG.canSeeByRules(tok("u", ["unconscious"]), tok("b")),
  SG.canSeeByRules(tok("bl", ["blinded"]), tok("b")),
  SG.canSeeByRules(tok("b2", ["blind"]), tok("b")));
console.log("shouldShowUnconsciousVeil:",
  "ctrl unconscious:", SG.shouldShowUnconsciousVeil({ controlled: [tok("u", ["unconscious"])], isGM: false }),
  "| ctrl awake:", SG.shouldShowUnconsciousVeil({ controlled: [tok("a", [])], isGM: false }),
  "| ctrl mixed:", SG.shouldShowUnconsciousVeil({ controlled: [tok("u", ["unconscious"]), tok("a", [])], isGM: true }),
  "| player no-ctrl unconscious char:", SG.shouldShowUnconsciousVeil({ controlled: [], character: { statuses: new Set(["unconscious"]) }, isGM: false }),
  "| GM no-ctrl unconscious char:", SG.shouldShowUnconsciousVeil({ controlled: [], character: { statuses: new Set(["unconscious"]) }, isGM: true }));
const ovCss = src("styles/overlays.css");
console.log("overlays.css veil tokens (no hex):", ovCss.includes(".twod12-unconscious-veil") && ovCss.includes("backdrop-filter: saturate(0.28) brightness(0.68)") && ovCss.includes("var(--ui-bg)"));
