// Run with: node tools/tests/run.mjs (or node tools/tests/t445.mjs)
// v0.0.677 (Lucas on v0.0.672, senses-ground: "the map looks the same, foundry has some cool effects for that"): a creature perceived by one of the
// observer's other senses shows on the map in that sense's look (module/senses.mjs SENSE_MODES, senseModeDetects): Same ground the pink waves,
// Heat an orange glow, any other a pale blue outline. Each mode detects only by its own kind of sense, within its range and condition.
const ROOTURL = new URL("../../", import.meta.url).href, GS = 100;
globalThis.game = { settings: { get: () => undefined }, combat: null };
globalThis.CONFIG = { specialStatusEffects: { BLIND: "blind" }, Canvas: { detectionModes: {} } };
class FakeMode { constructor(o) { Object.assign(this, o); } static DETECTION_TYPES = { SIGHT: 0, SOUND: 1, MOVE: 2, OTHER: 3 }; }
const made = [];
globalThis.foundry = { canvas: { perception: { DetectionMode: FakeMode }, rendering: { filters: { OutlineOverlayFilter: { create: o => (made.push(["outline", o]), {}) }, GlowOverlayFilter: { create: o => (made.push(["glow", o]), {}) } } } } };
globalThis.canvas = { grid: { size: GS }, environment: { darknessLevel: 1 }, effects: { lightSources: [], darknessSources: [] }, walls: { placeables: [] } };
const S = await import(ROOTURL + "module/senses.mjs");
let id = 0;
const tok = (col, row, { statuses = [], senses = {}, elevation = 0, movement = "walk", noHeat = false } = {}) => {
  const tid = "t" + ++id;
  return { id: tid, name: tid, document: { id: tid, x: col * GS, y: row * GS, width: 1, height: 1, elevation, movementAction: movement, hasStatusEffect: () => false }, actor: { name: tid, statuses: new Set(statuses), system: { senses: { noHeat, ...senses } }, getFlag: () => undefined } };
};
const orc = tok(0, 0, { senses: { list: [{ name: "Tremorsense", range: 6, gives: "clear", needs: "ground" }, { name: "Heat Sense", range: 4, gives: "obscured", needs: "heat" }, { name: "Blindsense", range: 2, gives: "hidden", needs: "none" }] } });
const row = (w, t, o = orc) => console.log(w.padEnd(44), S.SENSE_MODES.map(m => `${m.needs}: ${S.senseModeDetects(m.needs, o, t) ? "shown" : "-"}`).join(" | "));
// v0.0.748 (Lucas on v0.0.747: Stone-Sense "showed ripples on creatures outside of combat"): Same ground reads Hearing ripple's rule (makesNoise: a
// creature of a started combat, or one the GM marked Hidden), so the rows below are in a started combat holding every token
game.combat = { started: true, combatants: { find: f => [...Array(40)].map((_, k) => ({ tokenId: "t" + (k + 1) })).find(f) } };
row("next to it", tok(1, 0));
row("3 squares away", tok(3, 0));
row("5 squares away", tok(5, 0));
row("5 squares away, flying", tok(5, 0, { movement: "fly" }));
row("3 squares away, no heat", tok(3, 0, { noHeat: true }));
row("7 squares away", tok(7, 0));
row("next to it, Unsensed", tok(1, 0, { statuses: ["unsensed"] }));
row("next to it, the Orc Unconscious", tok(1, 0), tok(0, 5, { statuses: ["unconscious"], senses: orc.actor.system.senses }));
game.combat = null;
row("3 squares away, no combat", tok(3, 0));
row("3 squares away, no combat, GM Hidden", tok(3, 0, { statuses: ["hidden"] }));
console.log("the modes registered:", S.SENSE_MODES.map(m => m.id).join(", "));
S.registerSenses?.();
console.log("in CONFIG:", Object.keys(CONFIG.Canvas.detectionModes).join(", "), "| types:", S.SENSE_MODES.map(m => CONFIG.Canvas.detectionModes[m.id]?.type).join(", "));
for (const m of S.SENSE_MODES) CONFIG.Canvas.detectionModes[m.id].constructor.getDetectionFilter();
console.log("their looks:", made.map(([f, o]) => `${f} ${JSON.stringify(o.outlineColor ?? o.glowColor)}${o.wave ? " wave" : ""}`).join(" / "));
