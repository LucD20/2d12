// Run with: node tools/tests/t367.mjs
// Stack Panel drag-to-reorder, auto-skip countdown/pause pill, and dead reprintCard removal.
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const ROOTURL = new URL("../../", import.meta.url).href;
const ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");

const SP = await import(ROOTURL + "module/stackpanel.mjs");

console.log("--- 1. validStackOrder enforces Interrupt-before-Trigger");
const rows = [
  { i: 0, kind: "interrupt", state: "use", order: 2 },
  { i: 1, kind: "interrupt", state: "use", order: 1 },
  { i: 2, kind: "trigger", state: "use", order: 3 }
];
console.log("int-int-trig:", SP.validStackOrder(rows, [0, 1, 2]));
console.log("swapped ints:", SP.validStackOrder(rows, [1, 0, 2]));
console.log("trig before int rejected:", SP.validStackOrder(rows, [2, 0, 1]));
console.log("unknown id rejected:", SP.validStackOrder(rows, [0, 99]));

console.log("--- 2. stackClockHtml (active, paused, read-only, off)");
const now = 1000000;
console.log("off:", SP.stackClockHtml({ id: "m1", deadline: 0, paused: false }, { mayPause: true, now }));
const activeBtn = SP.stackClockHtml({ id: "m1", deadline: now + 65000, paused: false }, { mayPause: true, now });
console.log("active clickable:", activeBtn.includes("<button") && activeBtn.includes('data-st-act="pause"') && activeBtn.includes(`data-deadline="${now + 65000}"`) && activeBtn.includes("1:05"));
const activeRo = SP.stackClockHtml({ id: "m1", deadline: now + 65000, paused: false }, { mayPause: false, now });
console.log("active observer read-only:", activeRo.startsWith("<span") && !activeRo.includes("data-st-act") && activeRo.includes("1:05"));
const pausedBtn = SP.stackClockHtml({ id: "m1", deadline: 0, paused: true, left: 42000 }, { mayPause: true, now });
console.log("paused clickable:", pausedBtn.includes("paused") && !pausedBtn.includes("data-deadline") && pausedBtn.includes("0:42"));

console.log("--- 3. stackPanelHtml renders draggable slabs & timer bar");
const st = {
  id: "m2",
  done: false,
  hold: true,
  deadline: now + 30000,
  paused: false,
  base: { kind: "strike", label: "Strike", face: { name: "Orc" }, target: { name: "Aveline" } },
  rows: [
    { i: 0, state: "use", kind: "interrupt", order: 1, name: "Aveline", itemName: "Rebuke", answerer: "u1", ap: 1, color: "#e8b85a" },
    { i: 1, state: "use", kind: "interrupt", order: 2, name: "Sylwen", itemName: "Ward", answerer: "u2", ap: 1, color: "#5ec4c0" }
  ]
};
const gmHtml = SP.stackPanelHtml([{ st, msgId: "msg1" }], { userId: "gm", isGM: true, now });
const plHtml = SP.stackPanelHtml([{ st, msgId: "msg1" }], { userId: "u3", isGM: false, now });
console.log("GM has draggable slabs & clickable timer:", gmHtml.includes('draggable="true" data-st-drag="1"') && gmHtml.includes('data-st-act="pause"'));
console.log("non-answerer player has no drag & read-only timer:", !plHtml.includes("data-st-drag") && !plHtml.includes('data-st-act="pause"') && plHtml.includes("0:30"));

console.log("--- 4. moment.mjs wiring & dead reprint cleanup");
const mom = src("module/moment.mjs");
console.log("forwards extra in registerStackPanel:", mom.includes("answer: (st, choice, row, extra) => send(st, choice, row, extra)"));
console.log("ticker includes .st-tm[data-deadline]:", mom.includes(".st-tm[data-deadline]"));
console.log("zero dead reprint code:", !mom.includes("reprintCard") && !mom.includes("reprintAfter") && !mom.includes("registerReprintHooks") && !mom.includes("rxReprint"));
