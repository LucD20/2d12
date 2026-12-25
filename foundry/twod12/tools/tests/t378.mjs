// v0.0.613 (playtest 24's checklist): hud-range (the HUD's target range follows a token's move) and turn-tracker (why the "X's Turn" tracker
// is not drawn, said by dockInfo; a model that fails still shows the tracker's head).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL), src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Combat = class {}; globalThis.CONFIG = { statusEffects: [] }; globalThis.Hooks = { on() {}, once() {} };
globalThis.game = { user: { isGM: true }, settings: { get: () => true } };

console.log("--- hud-range");
const HU = await import(ROOTURL + "module/hud.mjs");
const ctx = { selfIds: ["me"], targetIds: ["orc"], actorMine: false };
console.log("my token moves:", HU.rangeMoveRedraws("me", { x: 300 }, ctx), "| my target moves:", HU.rangeMoveRedraws("orc", { y: 100 }, ctx),
  "| height:", HU.rangeMoveRedraws("orc", { elevation: 5 }, ctx), "| size:", HU.rangeMoveRedraws("orc", { width: 2 }, ctx),
  "| the HUD's actor's token (not selected):", HU.rangeMoveRedraws("x", { x: 1 }, { ...ctx, actorMine: true }));
console.log("another creature moves:", HU.rangeMoveRedraws("wisp", { x: 300 }, ctx), "| my token's name changes:", HU.rangeMoveRedraws("me", { name: "A" }, ctx), "| no change:", HU.rangeMoveRedraws("me", null, ctx));
const hud = src("module/hud.mjs");
console.log("hooked on updateToken:", /Hooks\.on\("updateToken", \(doc, ch\) => \{[\s\S]{0,400}rangeMoveRedraws\(doc\?\.id, ch,[\s\S]{0,120}renderHud\(\)/.test(hud), "| the count reads the documents (template.mjs tokenCells):", src("module/template.mjs").includes("const doc = token.document ?? token;"));

console.log("--- turn-tracker");
const D = await import(ROOTURL + "module/turndock.mjs");
const fight = { started: true }, c = { hidden: false };
console.log("drawn:", JSON.stringify(D.dockReason({ shown: true, combat: fight, combatant: c, isGM: false })));
for (const [why, o] of [["setting off", { shown: false, combat: fight, combatant: c }], ["no combat", { combat: null }], ["not begun", { combat: { started: false }, combatant: c }],
  ["no turn", { combat: fight, combatant: null }], ["hidden, player", { combat: fight, combatant: { hidden: true }, isGM: false }], ["hidden, GM", { combat: fight, combatant: { hidden: true }, isGM: true }]])
  console.log(`${why}:`, JSON.stringify(D.dockReason(o)));
const head = D.dockHtml(D.dockModel({ who: "Sylwen", round: 2, ap: 3 }));
console.log("the head alone (the fallback):", head.includes("Sylwen's Turn") && head.includes("Round 2") && head.includes('<b class="tt-apn">3</b>/4'));
const td = src("module/turndock.mjs"), tw = src("module/twod12.mjs");
console.log("renderDock: the reason first, the fallback on an error:", td.includes("lastReason = dockReason({ shown: shown(), combat, combatant: c, isGM: !!game.user?.isGM });") && td.includes("html = dockHtml(dockModel({ who: firstName(orderName(c)"),
  "| dockInfo says the reason, the error, the box and what covers it:", ["reason: lastReason", "lastError:", "info.box =", "elementFromPoint", "coveredBy"].every(k => td.includes(k)),
  "| game.twod12.dockInfo is async (await it):", tw.includes('dockInfo: () => import("./turndock.mjs").then(m => m.dockInfo())'));
