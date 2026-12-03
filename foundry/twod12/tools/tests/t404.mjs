// Run with: node tools/tests/run.mjs (or node tools/tests/t404.mjs)
// v0.0.622 (Lucas's picks of the three mockups of v0.0.621): the Lingering window as a sentence (A; t220 has its model), the Effect dock's hover
// card (B), the "Show conditions" button in the place of holding Alt (A).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {}, HandlebarsApplicationMixin: c => c }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {}, callAll() {} }; globalThis.CONFIG = { statusEffects: [] }; globalThis.Combat = class {};
globalThis.game = { settings: { get: () => false }, user: { id: "u", isGM: true }, users: [], combat: null, items: [], packs: new Map(), actors: [] };

console.log("--- the Effect dock's hover card (effects.mjs dockTipHtml / endsLine / srcNameOf)");
const E = await import(ROOTURL + "module/effects.mjs");
console.log(E.dockTipHtml({ name: "Vulnerable 2", left: "2 rounds left", text: "Actions against you gain 2 Boons.", ends: "2 rounds", from: "Orc Shaman", act: "Hex", controls: "Click: open · Right-click: remove" }));
console.log(E.dockTipHtml({ name: "Grabbed", text: "You are Immobilized.", from: "Orc Warrior", act: "Bear Hug", withName: "Bear Hug" }));
console.log(E.dockTipHtml({ name: "Mantle", guard: "4 of 6 left", ends: "Until removed", from: "Yourself" }));
const R = await import(ROOTURL + "module/fxrules.mjs");
console.log("ends:", E.endsLine(R.endsSentence({ time: { on: true, mode: "rounds", rounds: 2 }, save: { on: true, attr: "body", dc: "13", when: "shakeOff" } })), "| none:", JSON.stringify(E.endsLine("Lasts until removed.")));
console.log("the Action's name:", E.srcNameOf("Smite: Critical"), "|", E.srcNameOf("Burning Ground [HT: Turn]"), "|", JSON.stringify(E.srcNameOf(null)));
console.log("kept on the Effect:", src("module/effects.mjs").includes("srcName: srcNameOf(origin.srcName)"), "| given by the Action, the damage cards and the areas:", src("module/actions.mjs").includes("srcName: item.name") && src("module/ccdamage.mjs").includes('srcName: s.name ?? ""') && src("module/damage.mjs").includes('srcName: f.name ?? ""') && src("module/areafx.mjs").includes('srcName: area.name ?? ""'));
console.log("the dock shows it on hover:", src("module/effects.mjs").includes('panel.addEventListener("pointerover"'), "| its look:", src("styles/overlays.css").includes(".twod12-fxtip .ft-ln"));

console.log("--- Show Conditions: a row of the 2d12 Tools drawer beside Show Flanking (v0.0.625, Lucas: \"Do the flank overlay one\")");
const C = await import(ROOTURL + "module/condline.mjs"), TB = await import(ROOTURL + "module/toolbox.mjs");
const rows = TB.toolboxGroups({ active: { cond: true } })[0].items;
console.log("the Map Overlays rows:", rows.map(r => `${r.label}${r.on ? " (on)" : ""}`).join(" | "), "| no button of its own:", !src("module/condline.mjs").includes("getSceneControlButtons"), "| off at first:", C.condLineShown());
console.log("Alt no longer draws it:", !src("module/condline.mjs").includes('ev.key === "Alt"'), "| the drag preview keeps Alt:", src("module/move.mjs").includes('isModifierActive?.("Alt")'));

console.log("--- v0.0.625 (the checklist on v0.0.624): the HUD's Distance on its own label, the Lingering window's first name, the settings window's width");
const HV = await import(ROOTURL + "module/hudview.mjs");
console.log(HV.lineHtml({ id: "j", name: "Judge", dist: "6 sq.", stamps: [{ ap: 0, label: "0 AP" }, { ap: 1, label: "1 AP" }] }).replace(/<span class="hb-sts">.*?<\/span><\/div>$/, "…"));
console.log("the roll line no longer carries it:", !src("module/hud.mjs").includes("if (dist) bits.push(dist);"), "| the window names her first name:", src("module/conditions.mjs").includes('bleedModel(st, firstName(actor?.name ?? ""))'));
const SU = await import(ROOTURL + "module/settingsui.mjs");
console.log("settings width: 779 on 1920:", SU.settingsWidth(779, 1920), "| 1000 kept:", SU.settingsWidth(1000, 1920), "| a small screen:", SU.settingsWidth(600, 800));
