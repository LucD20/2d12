// Run with: node tools/tests/run.mjs t370
// v0.0.604 (Canvas Overlay, Trigger Chat Cards & Visual Polish Pack):
// 1. rxoverlay.mjs: unified PALETTE, stackPinNumbers (#2, #3... matching stackpanel), isUrgentWait (Interrupt vs Trigger promotion), arcBend.
// 2. moment.mjs: PALETTE unified with rxoverlay, planMoveResume splits path cleanly on Move Back.
// 3. automation.mjs: Direction 3 triggerCardHtml (.cc-card + .cc-fade 3-line clamp, settled used/skipped).
// 4. healthbar.mjs: planMinionTicks segmented boxes & drawTickPips removed.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL), src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), mergeObject: (a, b) => ({ ...a, ...b }) } };
globalThis.game = { settings: { get: () => true }, user: { id: "u1", isGM: true }, combat: null, items: [], packs: new Map(), actors: [] };

const O = await import(ROOTURL + "module/rxoverlay.mjs");
const M = await import(ROOTURL + "module/moment.mjs");
const A = await import(ROOTURL + "module/automation.mjs");
const HB = await import(ROOTURL + "module/healthbar.mjs");

console.log("--- 1. rxoverlay + moment unified palette, stack pins, urgency & arc bends");
console.log("unified PALETTE:", O.PALETTE === M.PALETTE, O.PALETTE.join(","));
const st = {
  hold: false,
  rows: [
    { i: 0, state: "use", kind: "trigger", order: 1 },
    { i: 1, state: "use", kind: "interrupt", order: 2 }
  ]
};
console.log("stackPinNumbers (v0.0.638: 1 resolves first, Interrupts first):", JSON.stringify([...O.stackPinNumbers(st).entries()]));
const waitMixed = { hold: false, rows: [{ i: 0, state: "wait", kind: "interrupt" }, { i: 1, state: "wait", kind: "trigger" }] };
const waitAfter = { hold: false, rows: [{ i: 0, state: "pass", kind: "interrupt" }, { i: 1, state: "wait", kind: "trigger" }] };
console.log("urgency while Interrupt waits: interrupt", O.isUrgentWait(waitMixed, waitMixed.rows[0]), "trigger", O.isUrgentWait(waitMixed, waitMixed.rows[1]), "| promoted after Interrupt passed:", O.isUrgentWait(waitAfter, waitAfter.rows[1]));
console.log("arcBend separates edges:", O.arcBend(0, 100), O.arcBend(1, 100), O.arcBend(0, 100, true));

console.log("--- 2. mid-move Move Back resume");
const path = [{ x: 100, y: 200 }, { x: 200, y: 200 }, { x: 300, y: 200 }, { x: 400, y: 200 }];
const res = M.planMoveResume(path, { x: 200, y: 200 }, 2);
console.log("planMoveResume:", res.spentPath.length, "spent,", res.remainingPath.length, "remaining, dest", `${res.dest.x},${res.dest.y}`, "| whole back returns null:", M.planMoveResume(path, { x: 100, y: 200 }, 0));

console.log("--- 3. Direction 3 trigger chat card (.cc-fade + settled)");
const openCard = A.triggerCardHtml({ actorName: "Aveline", title: "Judge", cost: "0 AP", isRx: false, triggerLine: A.triggerWhenLabel("encounter"), descHtml: "Mark an enemy as Profane.", useHtml: '<button class="twod12-use">Judge (0 AP)</button>' });
const rxCard = A.triggerCardHtml({ actorName: "Aveline", title: "Judge", cost: "0R", isRx: true, triggerLine: A.triggerWhenLabel("markDown", { mark: "Grave Wisp 2" }), descHtml: "Move Judge.", useHtml: '<button class="twod12-use">Judge (0R)</button>' });
const usedCard = A.triggerCardHtml({ actorName: "Aveline", title: "Judge", status: "used", settledText: "Judged Ogre Chieftain" });
const skipCard = A.triggerCardHtml({ actorName: "Aveline", title: "Judge", status: "skipped" });
console.log("open card has .cc-card + .cc-fade:", openCard.includes('class="cc-card cc-m-gold"') && openCard.includes('class="cc-fade"'), "| rx card has .cc-m-rx + .is-rx:", rxCard.includes('class="cc-card cc-m-rx"') && rxCard.includes("is-rx"), "| settled used:", usedCard.includes("cc-trigger-settled used") && usedCard.includes("Judged Ogre Chieftain"), "| settled skipped:", skipCard.includes("cc-trigger-settled skipped"));

console.log("--- 4. Minion segmented ticks & dead code cleanup");
const segs = HB.planMinionTicks(3, 2, 96, 3);
console.log("3-tick Minion boxes:", segs.length, "filled:", segs.map(s => s.filled).join(","), "| drawTickPips removed:", !src("module/healthbar.mjs").includes("drawTickPips"), "| squarePerimeter in mapmark:", src("module/mapmark.mjs").includes("export function squarePerimeter"));
