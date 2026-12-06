// Run with: node tools/tests/run.mjs (or node tools/tests/t454.mjs)
// v0.0.688 (playtest 26): B2, Get Under Its Skin's 3 AP Version (written "As the 2 AP Version") draws the Strained line its base block owns, in full;
// B1, an NPC with typed Modifiers is exempt from the "add a Class" warning.
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href;
fileURLToPath(ROOTURL);
const enrichHTML = async t => String(t ?? "").replace(/@UUID\[[^\]]*\]\{([^}]*)\}/g, "$1").replace(/@(\w+)\[([^\]]*)\](?:\{([^}]*)\})?/g, (m, k, body, lab) => lab ?? body.split("|")[0]);
const deep = () => new Proxy(class {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()) });
globalThis.foundry = deep(); globalThis.foundry.utils = { deepClone: o => JSON.parse(JSON.stringify(o ?? null)) };
globalThis.Hooks = { on() {}, once() {} }; globalThis.CONFIG = { Canvas: {}, statusEffects: [], time: {} }; globalThis.game = { settings: { get: () => false }, user: {}, combat: null }; globalThis.ui = { notifications: { warn() {}, info() {} } };
for (const n of ["Combat", "Roll", "ChatMessage", "Actor", "Item", "TextEditor", "Application", "Token", "TokenDocument", "Region", "RegionDocument"]) globalThis[n] ??= class {};
globalThis.fromUuid = async () => null;
const C = await import(ROOTURL + "tools/content.mjs");
globalThis.foundry.applications = { api: { ApplicationV2: class {}, DialogV2: {} }, ux: { TextEditor: { implementation: { enrichHTML } } } };
const CM = await import(ROOTURL + "module/cardmodel.mjs"), CL = await import(ROOTURL + "module/cardlines.mjs"), RD = await import(ROOTURL + "module/rolldlg.mjs");
const asItem = d => ({ id: d.name, name: d.name, type: d.type, getFlag: (s, k) => d.flags?.twod12?.[k], system: { ...d.system, traits: new Set(d.system.traits ?? []), versions: d.system.versions ?? [] } });
const item = asItem(C.docs.find(d => d.type === "action" && d.name === "Get Under Its Skin"));
const M = CM.cardModel(item, {});
for (const vm of M.allVersions) {
  const shown = (vm.resolved ?? vm.lines).filter(l => l.label === "Strained").length, face = vm.lines.filter(l => l.label === "Strained").length;
  console.log(`${vm.cost}: Strained in full ${shown} | on its face ${face}`);
}
const fs = await import("node:fs");
const src = fs.readFileSync(new URL("module/actions.mjs", ROOTURL), "utf8");
console.log("an NPC's typed Modifiers need no Class:", src.includes('["class", "role", "typed"].includes(actor.system?.modSource)'));
