// Run with: node tools/tests/run.mjs (or node tools/tests/t553.mjs)
// v0.0.801 (Lucas, 2026-12-16: "I like B [...] Build it"): the 2d12 Settings window (settingswin.mjs): its rows from the registrations, the tabs a
// player and a GM see, the presets and what they would change, the "changed" mark, the reload note, the filter, the footer's count.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const W = await import(ROOTURL + "module/settingswin.mjs");
class ColorField { constructor(o) { this.initial = o.initial; } }
const REG = {
  autoApplyDamage: { name: "Apply damage automatically", hint: "Off: each target waits for a click on Apply.", scope: "world", type: Boolean, default: false },
  enforceHands: { name: "Require a free hand", hint: "h", scope: "world", type: Boolean, default: true },
  momentum: { name: "Party Momentum (0 to 4)", hint: "h", scope: "world", type: Number, range: { min: 0, max: 4, step: 1 }, default: 0 },
  hideEnemyDefenses: { name: "Hide enemy Defenses from players", hint: "h", scope: "world", type: Boolean, default: false },
  hideTargetDetails: { name: "Hide targets' damage details from players", hint: "h", scope: "world", type: Boolean, default: false },
  rollDialogStats: { name: "Averages and Tier odds in the roll window", hint: "h", scope: "world", type: String, choices: { all: "Everyone", gm: "GM only", none: "Hidden" }, default: "all" },
  reactionTimerOn: { name: "Skip unanswered Reactions", hint: "h", scope: "world", type: Boolean, default: false },
  tagList: { name: "Creature Tags", hint: "Separated by commas.", scope: "world", type: String, default: "Beast, Undead, Goblin, Ogre, Plant" },
  refreshMenu: { name: "Update sheets from the compendium", label: "Update Sheets", hint: "h", icon: "fa-solid fa-rotate", menu: true },
  hudHotbar: { name: "Macro hotbar inside the HUD", hint: "At the right end of the Action HUD. Reloads the page.", scope: "client", type: Boolean, default: true, requiresReload: true },
  timeBar: { name: "Time bar above the chat (GM)", hint: "h", scope: "client", type: Boolean, default: true },
  rxChime: { name: "Chime when you can react", hint: "At Foundry's Interface volume.", scope: "client", type: Boolean, default: true },
  group_hostile: { name: "Turn order color: Hostile (NPCs)", hint: "h", scope: "client", type: new ColorField({ initial: "#d9534f" }), default: "#d9534f" },
  rollAnim: { name: "Roll animation", hint: "h", scope: "client", type: Boolean, default: false },
  hudSkipDialog: { name: "Roll without the roll and damage windows", hint: "h", scope: "client", type: Boolean, default: false },
  areaFx: { name: "Area animations", hint: "h", scope: "client", type: String, choices: { normal: "Full", subtle: "Low", static: "Outlines only", off: "Off" }, default: "subtle" },
  floatText: { name: "Floating numbers over tokens", hint: "h", scope: "client", type: Boolean, default: true },
  combatSfx: { name: "Hit and collision sounds", hint: "h", scope: "client", type: Boolean, default: true }
};
const rows = W.buildRows(k => REG[k] ?? null);
console.log("rows (only the registered):", rows.length, "| kinds:", rows.map(r => `${r.key}:${r.kind}`).join(" "));
console.log("the color's default:", rows.find(r => r.key === "group_hostile").def, "| Momentum and the Tags are the table's state:", rows.filter(r => r.state).map(r => r.key).join(", "));
const saved = Object.fromEntries(rows.filter(r => r.kind !== "menu").map(r => [r.key, r.def]));
saved.autoApplyDamage = true;
const cur = { ...saved, momentum: 2 };
const draw = o => W.windowHtml({ rows, gm: true, tab: "world", group: "rules", preset: "", filter: "", cur, saved, ...o }).html;
const text = h => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const gm = draw({});
console.log("--- the GM: two tabs:", (gm.match(/data-tab="/g) ?? []).length, "| Table open:", /sw-tab on" data-tab="world"/.test(gm));
console.log("the Rules group's rows:", (gm.match(/class="sw-row/g) ?? []).length, "| the changed marks:", (gm.match(/<b>changed<\/b>/g) ?? []).length, "| 'changed, not saved' on Momentum:", /changed<\/b>, not saved \(default 0\)/.test(gm));
console.log("the list's counts:", text(gm.split('class="sw-groups">')[1].split("</div>")[0]));
console.log("the footer:", text(gm.split('class="sw-count">')[1].split("</span>")[0]), "| Save on:", !/data-foot="save" disabled/.test(gm));
const player = W.windowHtml({ rows, gm: false, tab: "world", group: "", preset: "", filter: "", cur: saved, saved }).html;
console.log("--- a player: tabs:", (player.match(/data-tab="/g) ?? []).length, "| on Me:", /sw-tab on" data-tab="client"/.test(player), "| the GM's time bar hidden:", !player.includes("Time bar"), "| no world setting:", !player.includes("Apply damage"));
console.log("the footer with nothing changed:", text(player.split('class="sw-count">')[1].split("</span>")[0]), "| Save off:", /data-foot="save" disabled/.test(player));
const hide = W.PRESETS.world.find(p => p.id === "hide"), def = W.PRESETS.world.find(p => p.id === "def"), fast = W.PRESETS.client.find(p => p.id === "fast");
const wr = W.visibleRows(rows, "world", true), cr = W.visibleRows(rows, "client", true);
console.log("--- presets: Hide numbers would change:", W.presetDiff(hide, wr, cur).map(([k, v]) => `${k}=${v}`).join(" "));
console.log("Defaults on the table would change:", W.presetDiff(def, wr, cur).map(([k]) => k).join(" "), "(not Momentum, nor the Tags)");
console.log("Fast testing on a fresh client:", W.presetDiff(fast, cr, saved).map(([k, v]) => `${k}=${v}`).join(" "));
const prev = draw({ preset: "hide" });
console.log("the preview:", text(prev.split('class="sw-preview">')[1].split("</table>")[0]));
console.log("Defaults says what it keeps:", draw({ preset: "def" }).includes("Party Momentum and the Creature Tags stay as they are."));
const me = W.windowHtml({ rows, gm: true, tab: "client", group: "hud", preset: "", filter: "", cur: saved, saved }).html;
console.log("--- the reload note on its own line, out of the hint:", me.includes("Reloads the page when saved.") && !/sw-hint">[^<]*Reloads the page/.test(me));
const f = W.windowHtml({ rows, gm: true, tab: "world", group: "rules", preset: "", filter: "chime", cur: saved, saved }).html;
console.log("--- filter 'chime' on Table: nothing here, one more in Me:", text(f.split('class="sw-pane">')[1]).slice(0, 80));
const f2 = W.windowHtml({ rows, gm: true, tab: "client", group: "", preset: "", filter: "chime", cur: saved, saved }).html;
console.log("on Me: the hit marked:", f2.includes("<mark>Chime</mark>"), "| the list says found:", f2.includes("1 found"));
console.log("--- say(): ", W.say(rows.find(r => r.key === "rollDialogStats"), "gm"), "|", W.say(rows.find(r => r.key === "tagList"), saved.tagList), "| hintOf hudHotbar:", W.hintOf(rows.find(r => r.key === "hudHotbar")));
const src = fs.readFileSync(ROOT + "module/settingswin.mjs", "utf8"), main = fs.readFileSync(ROOT + "module/twod12.mjs", "utf8"), ui = fs.readFileSync(ROOT + "module/settingsui.mjs", "utf8");
console.log("--- wiring: the menu button:", src.includes('registerMenu(F, "settingsWindow"'), "| registered at init:", main.includes("registerSettingsWindow();"), "| game.twod12.settingsWindow:", main.includes("settingsWindow: () => openSettingsWindow()"));
console.log("the rows leave Foundry's form on ready, the accordions step aside:", /s\.config = false/.test(src), ui.includes("settingsWindowState.hidden) return;"));
console.log("no Foundry dialog (the reload question is a pick window):", !/DialogV2|new Dialog\(/.test(src) && src.includes("pickOne("));
