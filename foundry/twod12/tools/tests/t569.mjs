// Run with: node tools/tests/run.mjs (or node tools/tests/t569.mjs)
// Lucas's checklist on v0.0.835, the windows: the 2d12 Settings window's colors read as "#rrggbb" (a ColorField setting reads back as Foundry's
// Color), so a default color is not "changed"; no warning when Foundry's 2d12 tab has only its buttons; the new chat messages lifted above the
// floating turn strip (turndock.mjs noteLift); the Interface's scheme read from Foundry's setting first, then <body> or <html>.
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url), src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
globalThis.foundry = { utils: {}, applications: { api: {} } };
globalThis.Hooks = { on() {}, once() {} };
globalThis.CONFIG = {};
globalThis.game = { user: { isGM: true }, settings: { get: () => null } };

console.log("--- the Settings window's colors");
const SW = await import(new URL("module/settingswin.mjs", ROOTURL));
class Color extends Number { get css() { return `#${this.toString(16).padStart(6, "0")}`; } }
console.log("a Color:", SW.colorText(new Color(0x4caf50)), "| a number:", SW.colorText(0xd9534f), "| upper case:", SW.colorText("#E0B030"), "| empty:", JSON.stringify(SW.colorText("")), "| null:", SW.colorText(null));
const row = { key: "group_friendly", kind: "color", def: SW.colorText("#4caf50") };
const cur = { group_friendly: SW.plainValue(row, new Color(0x4caf50)) };
console.log("the default read back is not changed:", !SW.isChanged(row, cur), "| another is:", SW.isChanged(row, { group_friendly: "#ff0000" }), "| a bool untouched:", SW.plainValue({ kind: "bool" }, true));
console.log("read through plainValue:", (src("module/settingswin.mjs").match(/plainValue\(r, read\(r\.key\)\)/g) ?? []).length, "| the warning only when the tab should have been organized:", src("module/settingsui.mjs").includes("if (!settingsWindowState.hidden && !root?.querySelector?.(\".t12-set-root\")) console.warn("));

console.log("--- the new chat messages and the floating turn strip");
const TD = await import(new URL("module/turndock.mjs", ROOTURL));
const dock = { left: 881, right: 1151, top: 1080 - 186 - 120 };
console.log("his case (the notes at the screen's bottom, the dock above the HUD):", TD.noteLift({ left: 860, right: 1160, bottom: 1070 }, dock), "px");
console.log("already above:", TD.noteLift({ left: 860, right: 1160, bottom: 700 }, dock), "| another column:", TD.noteLift({ left: 200, right: 500, bottom: 1070 }, dock), "| none:", TD.noteLift(null, dock));
const td = src("module/turndock.mjs");
console.log("floating lifts them:", td.includes("padLog(0); liftOverFloat(dock);"), "| dockInfo reports them:", td.includes('notes: "none", notesLift: lastLift'));

console.log("--- the Interface's scheme");
const TH = await import(new URL("module/theme.mjs", ROOTURL));
const el = (...c) => ({ classList: { contains: x => c.includes(x) } });
const it = (setting, body, root) => TH.interfaceTheme(body, null, { setting, root });
console.log("setting Light:", it("light", el("theme-dark"), el()), "| setting Dark:", it("dark", el("theme-light"), el()), "| Default, body light:", it("", el("theme-light"), el()),
  "| Default, <html> light:", it("", el(), el("theme-light")), "| Default, <html> dark:", it("", el(), el("theme-dark")), "| nothing:", it("", el(), el()));
const th = src("module/theme.mjs");
console.log("follows the setting when saved:", th.includes('Hooks.on("clientSettingChanged", key => { if (key === "core.uiConfig")'), "| watches <html> too:", th.includes("obs.observe(globalThis.document.documentElement"),
  "| an open actor sheet follows (forceSheetTheme):", th.includes('if (a.element.matches(".twod12-actor")) forceSheetTheme(a.element, a);'), "| themeInfo names <html> and #interface:", th.includes("html: scheme(globalThis.document?.documentElement), interfaceEl:"));
