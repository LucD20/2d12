// v0.0.613 (playtest 24, B2: "Overlays are drawn under the token"): every canvas overlay reaches the map through mapmark.mjs addOnTop, which places
// an upper tier above the highest Foundry layer of the interface group (a layer's zIndex can change: an active layer is raised) and again
// when a layer is activated; the floor tiers (the light tint, the range and aura perimeters, the movement area) stay under the tokens.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL), src = f => fs.readFileSync(ROOT + f, "utf8");
const hooks = [];
globalThis.Hooks = { on(h) { hooks.push(h); }, once() {} };
globalThis.game = { settings: { get: () => true } };
class CanvasLayer { constructor(z) { this.zIndex = z; this.children = []; } }
globalThis.foundry = { canvas: { layers: { CanvasLayer } } };
const MK = await import(ROOTURL + "module/mapmark.mjs");

// 1. the pure placement
console.log("1. zAbove: floor kept:", MK.zAbove(MK.Z.FLOOR, [12000]), MK.zAbove(MK.Z.RINGS, [12000]),
  "| upper above low layers keeps its value:", MK.zAbove(MK.Z.ACTIVE, [200, 1000]),
  "| above a raised layer (10200):", [MK.Z.FLANK, MK.Z.LOE, MK.Z.AREA, MK.Z.RANGE_TAGS, MK.Z.ACTIVE, MK.Z.FLOAT].map(z => MK.zAbove(z, [10200])).join(" < "));

// 2. addOnTop on a fake interface group: a Foundry layer, then raised; raiseOverlays places every overlay again
const host = { children: [], sortableChildren: false, addChild(o) { this.children.push(o); o.parent = this; return o; } };
const tokensLayer = new CanvasLayer(200); host.addChild(tokensLayer);
globalThis.canvas = { interface: host };
const rx = MK.addOnTop({}, MK.Z.ACTIVE), flank = MK.addOnTop({}, MK.Z.FLANK), light = MK.addOnTop({}, MK.Z.FLOOR);
console.log("2. added: sortable:", host.sortableChildren, "| z:", rx.zIndex, flank.zIndex, light.zIndex, "| tiers kept:", rx.twod12Tier, flank.twod12Tier, light.twod12Tier);
tokensLayer.zIndex = 12000;
const n = MK.raiseOverlays(host);
console.log("   the tokens layer raised to 12000: placed again:", n, "| z:", rx.zIndex, flank.zIndex, light.zIndex, "| above the tokens:", rx.zIndex > 12000 && flank.zIndex > 12000, "| the floor under:", light.zIndex < 12000);
console.log("   hooked once on:", [...new Set(hooks)].join(", "));

// 3. every overlay goes through the helper (no overlay added straight to the interface group)
const files = ["rxoverlay", "lean", "aura", "areavisuals", "template", "floattext", "impactfx", "lightoverlay", "move", "chargepick", "forcedmove", "flankoverlay", "loe", "hidemark", "fearline", "rangeoverlay", "mark", "pickbar"];
const direct = files.filter(f => /\(canvas\.interface \?\? canvas\.stage\)\.addChild|canvas\.interface\.addChild|sortableChildren = true; host\.addChild/.test(src(`module/${f}.mjs`)) || (f === "impactfx" && src("module/impactfx.mjs").includes("host.addChild(")));
console.log("3. straight to the interface group:", direct.length ? direct.join(", ") : "none");
const uses = f => (src(`module/${f}.mjs`).match(/addOnTop\(/g) ?? []).length;
console.log("   addOnTop uses:", files.map(f => `${f} ${uses(f)}`).join(", "));
console.log("   floor on purpose: light", /addOnTop\(gfx, Z\.FLOOR\)/.test(src("module/lightoverlay.mjs")), "| movement area", (src("module/move.mjs") + src("module/chargepick.mjs") + src("module/forcedmove.mjs")).includes("MK.addOnTop(rangeGfx, MK.Z.FLOOR)"),
  "| aura", src("module/aura.mjs").includes("addOnTop(holder, Z.RINGS)"), "| no fixed 8500 / 8900 / 9000 left:", !/addOnTop\([^)]*, (8500|8900|9000)\)/.test(files.map(f => src(`module/${f}.mjs`)).join("\n")));
