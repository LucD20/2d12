// Run with: node tools/tests/run.mjs t371
// v0.0.604 (Codex-Style Area FX, Wall/Creature Collision Slam & Option C Floating Damage):
// 1. areavisuals.mjs: resolveAreaPreset across all 6 presets + outerGridEdges on 1-2-1 Emanation (21 sq), 3x3 Burst, Line 5.
// 2. impactfx.mjs: exports playStoneCrash, playSlashHit, playHealSwell, playWallSlam, playCreatureSlam, playHitSlash, emitImpact.
// 3. floattext.mjs: deprecated JRPG fountain removed, Option C default, hud.mjs chime() untouched.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL), src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.Hooks = { on() {}, once() {} };
globalThis.game = { settings: { register() {}, get: () => true }, user: { id: "u1", isGM: true } };

const AV = await import(ROOTURL + "module/areavisuals.mjs");
const IX = await import(ROOTURL + "module/impactfx.mjs");
const FT = await import(ROOTURL + "module/floattext.mjs");

console.log("--- 1. resolveAreaPreset (traits, subtypes, zone rows, names)");
console.log("fire:", AV.resolveAreaPreset({ subtypes: ["Fi"], traits: ["area"] }),
  "holy:", AV.resolveAreaPreset({ traits: ["divine"], name: "Consecrated Ground" }),
  "unholy:", AV.resolveAreaPreset({ traits: ["fear"], name: "Dying Flare" }),
  "cold:", AV.resolveAreaPreset({ subtypes: ["Co"] }),
  "nature:", AV.resolveAreaPreset({ traits: ["nature"] }),
  "ground (plain Difficult Terrain, v0.0.613 B11):", AV.resolveAreaPreset({ rows: [{ row: "difficultTerrain" }], name: "Crack the Ground" }),
  "smoke:", AV.resolveAreaPreset({ name: "Smoke Cloud" }),
  "heal fallback:", AV.resolveAreaPreset({ rows: [{ row: "heals" }] }));

console.log("--- 2. outerGridEdges (strictly square-grid, zero interior edges)");
const eman2 = [];
for (let di = -2; di <= 2; di++) for (let dj = -2; dj <= 2; dj++) if (!(Math.abs(di) === 2 && Math.abs(dj) === 2)) eman2.push({ i: 3 + di, j: 4 + dj });
const burst3 = [];
for (let di = 0; di < 3; di++) for (let dj = 0; dj < 3; dj++) burst3.push({ i: di, j: dj });
const line5 = [0, 1, 2, 3, 4].map(j => ({ i: 2, j }));
console.log("1-2-1 Emanation 2:", eman2.length, "cells,", AV.outerGridEdges(eman2, 100).length, "outer edges | 3x3 Burst:", AV.outerGridEdges(burst3, 100).length, "edges | Line 5:", AV.outerGridEdges(line5, 100).length, "edges");

console.log("--- 3. impactfx exports & floattext cleanup");
console.log("impactfx fns:", ["playStoneCrash", "playSlashHit", "playHealSwell", "playWallSlam", "playCreatureSlam", "playHitSlash", "emitImpact"].every(k => typeof IX[k] === "function"),
  "| JRPG fountain removed:", !src("module/floattext.mjs").includes("splitDamage") && !src("module/floattext.mjs").includes("Lilita One"),
  "| Direction 3 Vigor ink:", FT.COLORS.body,
  "| Reaction sine bell untouched:", src("module/hud.mjs").includes("strike(0, 1); strike(0.32, 1.335);"));
