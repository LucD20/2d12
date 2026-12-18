// Run with: node tools/tests/run.mjs (or node tools/tests/t343.mjs)
// v0.0.588 (the fix pack after playtests 14, 18 and 19): the AP of copies (pickAmbiguous), Lay On Hands' straight line (onLineToward), Reactions only
// from the combat's creatures (reactsIn), the HUD's order (hudSorted, moveInOrder) and a Reload Shot's die (reloadExtraD).
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.Combat = class {}; globalThis.CONFIG = {}; globalThis.Hooks = { on() {} }; globalThis.game = { settings: { get: () => true }, user: { isActiveGM: true } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {}, HandlebarsApplicationMixin: c => c } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
const CB = await import(ROOTURL + "module/combat.mjs");

console.log("--- (1) the AP of copies");
const c = id => ({ id, tokenId: `t${id}` });
const wisps = [c("w1"), c("w2")];
console.log("the one whose turn it is:", CB.pickAmbiguous(wisps, "w2")?.id, "| else the one selected:", CB.pickAmbiguous(wisps, "kaela", ["tw1"])?.id, "| two selected:", CB.pickAmbiguous(wisps, "kaela", ["tw1", "tw2"]), "| none:", CB.pickAmbiguous(wisps, "kaela", []));
const cb = src("module/combat.mjs");
console.log("wired: combatantOf uses it:", cb.includes("pickAmbiguous(byId, combat.combatant?.id"), "| spendAP warns instead of paying silently:", cb.includes("its combatant couldn't be told apart"));

console.log("--- (2) Lay On Hands' straight line (squares of 100 px)");
const { onLineToward } = await import(ROOTURL + "module/move.mjs").catch(() => ({}));
if (onLineToward) {
  const from = { x: 0, y: 0 }, tgt = { x: 400, y: 200 };
  console.log("on the line (2,1):", onLineToward(from, tgt, { x: 200, y: 100 }, 100), "| off it (0,2):", onLineToward(from, tgt, { x: 0, y: 200 }, 100), "| where it starts:", onLineToward(from, tgt, from, 100), "| straight ahead (3,0) toward (4,0):", onLineToward(from, { x: 400, y: 0 }, { x: 300, y: 0 }, 100));
} else console.log("move.mjs needs the canvas: checked by its source:", src("module/move.mjs").includes("export function onLineToward("));
console.log("the card's words become the setting:", src("module/gen.mjs").includes("@Move[advance|distance:${n}|line:target]"), "| read by the drag:", (src("module/moveplan.mjs").includes("const lt = f.lineTo;") && src("module/move.mjs").includes('"noFarther", "lineTo", "charge"].map(k => [k, c.getFlag(F, k)])')));

console.log("--- (3) Reactions only from the combat's creatures");
const M = await import(ROOTURL + "module/moment.mjs").catch(() => null);
const combat = { combatants: [{ tokenId: "a" }, { tokenId: "b" }] };
if (M?.reactsIn) console.log("in it:", M.reactsIn(combat, { id: "a" }), "| not in it:", M.reactsIn(combat, { id: "z" }), "| no combat:", M.reactsIn(null, { id: "a" }));
console.log("no Reactions without a started combat:", src("module/moment.mjs").includes("if (!combat?.started) return { rows, blocked, misses };"));

console.log("--- (4) the HUD's order");
const H = await import(ROOTURL + "module/hud.mjs").catch(e => (console.log("hud.mjs:", e.message), null));
if (H) {
  const L = [{ id: "s", name: "Smite", minAp: 1 }, { id: "j", name: "Judge", minAp: 0 }, { id: "b", name: "Binding Light", minAp: 1 }, { id: "l", name: "Lay On Hands", minAp: 1 }];
  console.log("Actions, the default:", H.hudSorted(L, "act").map(l => l.name).join(", "));
  console.log("Basic, by name:", H.hudSorted([{ id: "t", name: "Trip", minAp: 2 }, { id: "a", name: "Advance", minAp: 1 }, { id: "c", name: "Charge", minAp: 2 }], "basic").map(l => l.name).join(", "));
  console.log("a dragged order wins, the others after:", H.hudSorted(L, "act", ["s", "j"]).map(l => l.name).join(", "));
  console.log("a drag (Smite before Judge):", H.moveInOrder(["j", "b", "l", "s"], "s", "j").join(","), "| to the end:", H.moveInOrder(["j", "b", "l", "s"], "j", null).join(","));
}

console.log("--- (5) a Reload Shot's die");
const A = src("module/actions.mjs");
console.log("its die takes the Tier's pool and type:", A.includes("const b = Array.isArray(base) ? base.find(i => i.useW || i.useD) : null;"), "| a Tier with no die adds none:", A.includes("if (Array.isArray(base) && !b) return [];"));
console.log("no longer Empowered in the dialog's tally:", !src("module/rolldlg.mjs").includes('if (c.special === "reload") { t.emp'), "| its Tiers show it:", src("module/rolldlg.mjs").includes("export const reloadTag"));
