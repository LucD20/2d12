// Run with: node tools/tests/t366.mjs
// Settings tab organization (Option A) & Auto-apply rolled damage setting.
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const ROOTURL = new URL("../../", import.meta.url).href;
const ROOT = fileURLToPath(ROOTURL);

const SU = await import(ROOTURL + "module/settingsui.mjs");
const CCD = await import(ROOTURL + "module/ccdamage.mjs");

console.log("--- 1. Categories & classification");
console.log("group count:", SU.SETTINGS_GROUPS.length);
console.log("autoApplyDamage:", SU.classifySetting("autoApplyDamage"));
console.log("hudHotbar:", SU.classifySetting("twod12.hudHotbar"));
console.log("hideEnemyDefenses:", SU.classifySetting("hideEnemyDefenses"));
console.log("group_hostile:", SU.classifySetting("group_hostile"));
console.log("unknownFutureKey:", SU.classifySetting("unknownFutureKey"));

console.log("--- 2. Filter predicate");
const rows = [
  { key: "autoApplyDamage", label: "Auto-apply rolled damage", hint: "Automatically apply rolled damage", scope: "world", reload: "instant" },
  { key: "hudHotbar", label: "Dock macro hotbar inside HUD", hint: "Places macro hotbar", scope: "client", reload: "reload" },
  { key: "hideEnemyDefenses", label: "Hide enemy Defenses", hint: "Players see Tiers", scope: "world", reload: "next" }
];
console.log("all:", rows.filter(r => SU.matchesSettingsFilter(r, {})).map(r => r.key));
console.log("world only:", rows.filter(r => SU.matchesSettingsFilter(r, { scope: "world" })).map(r => r.key));
console.log("reload only:", rows.filter(r => SU.matchesSettingsFilter(r, { reloadOnly: true })).map(r => r.key));
console.log("search damage:", rows.filter(r => SU.matchesSettingsFilter(r, { query: "damage" })).map(r => r.key));

console.log("--- 3. registerSettingsUi registers autoApplyDamage on by default (v0.0.881)");
const reg = {};
globalThis.game = { settings: { register: (ns, key, cfg) => { reg[`${ns}.${key}`] = cfg; } } };
SU.registerSettingsUi();
console.log("autoApplyDamage registered:", {
  scope: reg["twod12.autoApplyDamage"]?.scope,
  config: reg["twod12.autoApplyDamage"]?.config,
  default: reg["twod12.autoApplyDamage"]?.default
});

console.log("--- 4. autoApplyRows skips applied, choice, and [C] pool rows");
const sample = {
  groups: [
    { comps: [{ pool: "B", total: 8 }] },
    { comps: [{ pool: "C", total: 6 }] }
  ],
  rows: [
    { g: 0, applied: null, choice: null },
    { g: 0, applied: { took: { B: 8, M: 0 } }, choice: null },
    { g: 0, applied: null, choice: "guard" },
    { g: 1, applied: null, choice: null },
    { g: 0, applied: null, choice: null }
  ]
};
console.log("eligible rows:", CCD.autoApplyRows(sample));

console.log("--- 5. hudHotbar requiresReload flag in hud.mjs");
const hudSrc = fs.readFileSync(ROOT + "module/hud.mjs", "utf8");
console.log("hudHotbar has requiresReload:", /"hudHotbar"[^\n]*requiresReload:\s*true/.test(hudSrc));
