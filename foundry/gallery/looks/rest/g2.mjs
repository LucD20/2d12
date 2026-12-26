// Group 2: the Reaction stack (stackpanel.mjs stackPanelHtml), its report under a chat card (rxreport.mjs reportHtml), the system's chat cards and
// lines (sysmsg.mjs sysCard / sysLine / swapCardHtml / thawLineHtml) and the end-of-turn card (turndock.mjs endCardHtml). Made-up states.
import { IMG, surface, ready } from "./lib.mjs";
import { resultCard } from "./cards.mjs";
const SP = await import("../../../twod12/module/stackpanel.mjs"), SM = await import("../../../twod12/module/sysmsg.mjs"), D = await import("../../../twod12/module/turndock.mjs");
const now = Date.now();
const R = (i, name, itemName, o = {}) => ({ i, name, itemName, kind: "trigger", ap: 1, answerer: "p1", actorUuid: `A.${i}`, targetName: name, state: "wait", order: 0, result: "", turn: i, ...o });
// 1. open: two still to answer, the clock running; the damage held
const open = { v: 2, id: "s1", host: "gm", hold: true, ready: false, deadline: now + 42000, base: { kind: "damage", label: "Smite", face: { name: "Aveline" }, target: { name: "Orc Warrior" }, held: 14 },
  rows: [R(0, "Orc Warrior", "Backhand", { answerer: "gm", img: IMG.orc, disp: -1, targetName: "Aveline" }), R(1, "Durgan", "Rebuke", { img: IMG.durgan, disp: 1, targetName: "Orc Warrior", state: "use", kind: "interrupt" }), R(2, "Goblin Sneak", "Shriek", { answerer: "gm", img: IMG.goblin, disp: -1, state: "pass", ap: 0 })] };
// 2. everyone answered: numbered, the GM's grips, Begin; the clock paused
const set = { v: 2, id: "s2", host: "gm", ready: true, paused: true, left: 18000, base: { kind: "landed", label: "Down", face: { name: "Sylwen" }, target: { name: "Grave Wisp" } },
  rows: [R(0, "Grave Wisp", "Dying Flare", { answerer: "gm", state: "use", disp: -1, ini: "GW" }), R(1, "Aveline", "Judge", { state: "use", img: IMG.aveline, disp: 1, targetName: "Grave Wisp" }), R(2, "Kaela", "Overwatch", { state: "use", img: IMG.kaela, disp: 1, targetName: "Grave Wisp" })] };
// 3. resolving: the first done, the second running with an Interrupt under it
const run = { v: 2, id: "s3", host: "gm", resolving: true, base: { kind: "move", face: { name: "Orc Warrior" }, squares: 4 },
  rows: [R(0, "Kaela", "Overwatch", { state: "use", result: "done", out: { tier: 2 }, img: IMG.kaela, disp: 1, targetName: "Orc Warrior" }), R(1, "Durgan", "Thwart Cut", { state: "use", result: "run", img: IMG.durgan, disp: 1, targetName: "Orc Warrior" }), R(2, "Sylwen", "Quick Shot", { state: "use", img: IMG.sylwen, disp: 1, targetName: "Orc Warrior" })] };
const kid = { v: 2, id: "k1", host: "p1", hold: true, parent: { id: "s3", row: 1, host: "gm" }, base: { kind: "damage", face: { name: "Durgan" }, target: { name: "Orc Warrior" }, held: 8 }, rows: [R(0, "Orc Warrior", "Iron Hide", { kind: "interrupt", answerer: "gm", img: IMG.orc, disp: -1 })] };
const panel = (ms, gm = true) => `<div id="twod12-stack" class="mk-stack">${SP.stackPanelHtml(ms, { userId: gm ? "gm" : "p9", isGM: gm, now })}</div>`;
surface("stack-open", "Reaction stack, open: one Reaction to answer (Use / Pass), one used, one passed; the damage is held and the clock runs", panel([{ st: open, msgId: "m1" }]));
const falls = { ...open, id: "falls", hold: false, base: { ...open.base, kind: "landed", label: "Damage", held: 0, targets: [1, 2, 3].map(n => ({ name: `Goblin Sneak ${n}`, ini: "GS", img: "", disp: -1, uuid: "", dealt: 8, down: n < 3 })) }, rows: open.rows.map((r, k) => ({ ...r, state: "wait", name: `Goblin Sneak ${k + 4}`, itemName: "Goblin Shriek" })) };
surface("stack-falls", "Reaction stack, one Area on three creatures: two went Down (v0.1.9)", panel([{ st: falls, msgId: "m9" }]));
surface("stack-set", "Reaction stack, everyone answered: the order numbered, the GM's grips, Begin; the clock paused", panel([{ st: set, msgId: "m2" }]));
surface("stack-run", "Reaction stack, resolving: the first resolved, the second running with an Interrupt under it, the third next", panel([{ st: run, msgId: "m3" }, { st: kid, msgId: "k" }]));
surface("stack-pl", "Reaction stack, another player's view of the open one (no buttons)", panel([{ st: open, msgId: "m1" }], false));

const RP = await import("../../../twod12/module/rxreport.mjs");
const done = { id: "s9", done: true, base: { kind: "against", label: "Smite", face: { name: "Orc Warrior" }, target: { name: "Aveline" } }, rows: [R(0, "Durgan", "Rebuke", { state: "use", result: "done", out: { tier: 3, crit: true }, targetName: "Orc Warrior", kids: [{ itemName: "Iron Hide", name: "Orc Warrior", result: "done", out: { blocked: 3 } }] }), R(1, "Kaela", "Overwatch", { state: "use", result: "done", out: { tier: 1 }, targetName: "Orc Warrior" }), R(2, "Orc Warrior", "Backhand", { state: "use", result: "failed", targetName: "Aveline" })] };
const li = html => `<li class="chat-message message flexcol"><div class="message-content">${html}</div></li>`;
const smite = await resultCard("Smite");
surface("chat-chain", "Chat card with the resolved Reactions' report under it", `<ol id="chat-log" class="mk-chat">${li(smite + RP.reportHtml(done, { map: true }))}</ol>`);

const L = (k, n, b, a, o = {}) => ({ k, n, b, a, s: ["act", "move", "react"].includes(k) ? Math.max(0, b - a) : 0, ...o });
const endM = D.dockModel({ who: "Kaela", round: 2, lines: [L("regain", "AP regained", 0, 4, { rd: 1, full: 4, t: 10 }), L("start", "Turn start", 4, 4, { q: 0, full: 4, t: 30 }), L("act", "Mark Quarry", 4, 3, { t: 40 }), L("move", "Advance", 3, 2, { t: 50, sq: 4 }), L("act", "Quick Shot", 2, 1, { t: 60 })],
  ticks: [{ name: "Frightened", on: "Kaela", step: "tick", rem: 1 }, { name: "Hindered", on: "Goblin Sneak 1", step: "end", rem: 0 }], on: [{ name: "Guard 1", badge: "until her turn", guard: true }], ap: 1, regain: L("regain", "AP regained", 1, 4, { rd: 2 }) });
const lines = [
  SM.sysCard({ title: "Rally", ap: 1, lead: "Durgan", text: "<b>Durgan</b> rallies: heals <b>10</b> Vigor. 1 of 2 Rallies left." }),
  SM.swapCardHtml("Aveline", "Sylwen", 4, 3, 2),
  SM.sysLine("fa-flag-checkered", "<b>Round 3</b> begins."),
  SM.thawLineHtml("Durgan", 3),
  SM.sysLine("fa-skull", "<b>Ogre Chieftain</b> goes Down."),
  D.endCardHtml(endM),
  D.endCardHtml(endM).replace("<details ", "<details open ")
];
surface("chat-sys", "System chat cards and lines: a card, the swap card, three one-liners, the end-of-turn card folded and open", `<ol id="chat-log" class="mk-chat">${lines.map(li).join("")}</ol>`);
await ready();
