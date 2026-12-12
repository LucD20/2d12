// Run with: node tools/tests/run.mjs (or node tools/tests/t245.mjs)
// v0.0.362 (Lucas: layout A of foundry/mockups/turn-breakdown.html): the Turn Breakdown dock. Rev 2, v0.0.595 (Lucas, playtest 19: "It should be
// a 'X Turn' tracker now"; foundry/mockups/turn-tracker, design C corrected, T1 to T7): "Kaela's Turn". The first line says what the turn started
// with and why (T2), Quickened is its own line (T3), other creatures' Reactions sit in their place, muted (T4), the pips always show the turn's
// full AP (T1: an AP gone before the turn faded), the End of Turn line folds to "3 of 4 AP spent · 1 lost" (T5) and ends "Regained N AP for the
// next turn" (T6). Gone: "Turn start +0", the Reaction Point's diamond, the unused AP's Guard rows, the apMax flag.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Combat = class {}; globalThis.CONFIG = { statusEffects: [] }; globalThis.Hooks = { on() {}, once() {} };
const txt = h => h.replace(/<small>/g, " | ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const pips = h => (h.match(/<span class="tt-pips">(.*?)<\/span>/g) ?? []).map(p => (p.match(/<i( class="(on|sp)")?><\/i>/g) ?? []).map(i => (i.includes("on") ? "●" : i.includes("sp") ? "○" : "·")).join(""));
const T = await import(ROOTURL + "module/ticker.mjs");
const D = await import(ROOTURL + "module/turndock.mjs");

console.log("--- the rounds left");
console.log([{ duration: { until: "rounds", rounds: 2 } }, { duration: { until: "rounds", rounds: 2 }, remaining: 1 }, { duration: { until: "endOfTurn" } }, {}].map(D.roundsLeft).map(x => x || "(until removed)").join(" | "));
console.log("--- On Kaela: every Effect, then her Guard (no unused AP's Guard any more)");
const on = D.onRows([{ name: "Frightened", flags: { duration: { until: "rounds", rounds: 2 } } }, { name: "Hunter's Focus", flags: {} }, { name: "Off", disabled: true, flags: {} }], { apGuard: 8, guard: 3 });
console.log(on.map(r => `${r.name}${r.badge ? ` [${r.badge}]` : ""}`).join(" | "));

// The README's scenario: Kaela regained 4 at the end of her round 1 turn, used Overwatch (1R) in Orc Warrior's turn: her turn starts with 3.
const L = (k, n, b, a, x = {}) => ({ ...T.makeLine(k, n, b, a, 4), ...x });
const regain = L("regain", "AP regained", 0, 4, { rd: 1, full: 4, at: "1:0", t: 10 });
const ow1 = L("react", "Overwatch", 4, 3, { at: "2:0", tn: "Orc Warrior", t: 20 });
const start = L("start", "Turn start", 3, 3, { q: 0, full: 4, at: "2:1", t: 30 });
const mark = L("act", "Mark Quarry", 3, 2, { at: "2:1", t: 40 });
const adv = L("move", "Advance", 2, 1, { at: "2:1", t: 50, live: true, g: 6 });
const rebuke = L("react", "Rebuke", 4, 3, { at: "2:1", t: 55 });
const ticks = [{ name: "Frightened", on: "Kaela", step: "tick", rem: 1 }, { name: "Hindered", on: "Goblin Sneak 1", step: "end", rem: 0 }];

console.log("--- the log's parts: a turn's start no longer starts a new log; the regain does");
console.log("nextLog after a start:", T.nextLog([regain, ow1], start).length, "| after a regain:", T.nextLog([regain, ow1, start, mark], regain).length, "| makeLine regain:", JSON.stringify(T.makeLine("regain", "AP regained", 1, 4, 4)));
const parts = D.turnParts([regain, ow1, start, mark, adv]);
console.log("regain:", parts.regain?.n, "| pre:", parts.pre.map(l => l.n).join(","), "| start:", parts.start?.k, "| turn:", parts.turn.map(l => l.n).join(","));
console.log("T2 the reason:", D.startReason(parts, "Kaela"));
console.log("the encounter's start:", D.startReason(D.turnParts([{ ...T.makeLine("regain", "Encounter start", 0, 4, 4), enc: true }]), "Kaela"),
  "| Slowed 1:", D.startReason(D.turnParts([L("regain", "AP regained", 1, 3, { rd: 1, sl: 1 })]), "Durgan"),
  "| a Dazed at the regain, then one in another turn:", D.startReason(D.turnParts([L("regain", "AP regained", 0, 3, { rd: 1 }), L("lose", "Dazed", 3, 2, { rg: true }), L("lose", "Dazed", 2, 0, { tn: "Durgan" })]), "Goblin Sneak 2"));

console.log("--- Kaela's Turn, the Advance under way (Orc Warrior's Rebuke in its place)");
const m = D.dockModel({ who: "Kaela", round: 2, lines: [regain, ow1, start, mark, adv], reacts: [{ who: "Orc Warrior", line: rebuke }], live: { sq: 2.5, of: 6 }, ticks, on, ap: 1 });
console.log("full:", m.full, "| started:", m.started, "| rows:", m.rows.map(r => `${r.name}${r.other ? " (other)" : ""}${r.live ? " (live)" : ""}`).join(" | "));
const folded = D.dockHtml(m, false), open = D.dockHtml(m, true);
console.log("folded by default:", !folded.includes("twod12-dock tt open"), "| unfolded:", open.includes("twod12-dock tt open"), "| the header:", txt(folded.match(/<div class="tt-hd"[\s\S]*?<\/span><\/span><\/div>/)[0]), "| its pips:", pips(folded)[0]);
console.log("the body:", txt(D.bodyHtml(m)));
console.log("T1 the pips of each line (● left, ○ spent on it, · faded):", pips(D.bodyHtml(m)).join("  "));
console.log("no 'Turn start', no diamond, no unused AP:", !open.includes("Turn start") && !open.includes("hsep") && !open.includes("unused AP"), "| sentence-case heads, plain badges (T7):", !open.includes("td-badge") && open.includes('<div class="tt-sec">At the end of this turn</div>'));

console.log("--- T3: Quickened 1, its own line and a 5th pip");
const mq = D.dockModel({ who: "Sylwen", round: 3, lines: [L("regain", "AP regained", 0, 4, { rd: 2, full: 4 }), L("start", "Turn start", 4, 5, { q: 1, full: 4 }), L("act", "Bolt", 5, 3)], ap: 3 });
console.log(txt(D.bodyHtml(mq).match(/<div class="tt-led">[\s\S]*?<\/div><\/div><div class="tt-sec">|<div class="tt-led">[\s\S]*$/)[0]).replace(/On Sylwen.*/, ""), "|", pips(D.bodyHtml(mq)).join("  "));
console.log("a Minion: 3 pips:", D.dockModel({ who: "Goblin Sneak 2", lines: [L("regain", "AP regained", 0, 3, { full: 3 }), L("start", "Turn start", 0, 0, { full: 3 })], ap: 0 }).full);

console.log("--- the End of Turn line");
const endM = D.dockModel({ who: "Kaela", round: 2, lines: [regain, ow1, start, mark, { ...adv, live: false, sq: 4 }, L("react", "Overwatch", 1, 0, { at: "2:1", t: 60 })], reacts: [{ who: "Orc Warrior", line: rebuke }], ticks, on, ap: 0, regain: L("regain", "AP regained", 0, 4, { rd: 2 }) });
const end = D.endCardHtml(endM);
console.log("one line that unfolds:", end.startsWith('<details class="twod12 chat turnend tt"><summary class="tt-hd">'), "| T5 its line:", txt(end.match(/<summary[\s\S]*?<\/summary>/)[0]));
console.log("unfolded:", txt(end.replace(/<summary[\s\S]*?<\/summary>/, "")));
const durgan = D.dockModel({ who: "Durgan", round: 2, lines: [L("regain", "AP regained", 0, 4, { rd: 1 }), L("start", "Turn start", 4, 4, { q: 0 }), L("act", "Judge", 4, 3), L("act", "Smite", 3, 1)], ap: 1, regain: L("regain", "AP regained", 1, 3, { rd: 2, sl: 1 }) });
console.log("Durgan, Slowed 1:", txt(D.endCardHtml(durgan).match(/<summary[\s\S]*?<\/summary>/)[0]), "| T6:", txt(D.endCardHtml(durgan).match(/After the turn[\s\S]*$/)[0]));

console.log("--- the End line reads the log the regain kept");
const kept = { key: "2:k", lines: [regain, start, mark], regain: L("regain", "AP regained", 2, 4, { rd: 2 }) };
console.log("kept for this turn:", JSON.stringify(D.endLines(kept, "2:k", [kept.regain], 4).lines.map(l => l.n)), "| ap = the AP lost:", D.endLines(kept, "2:k", [], 4).ap,
  "| an older one (a swap, no regain): the Turn Log:", JSON.stringify(D.endLines(kept, "3:k", [start, mark], 1).lines.map(l => l.n)));

console.log("--- reading a combat");
const flags = o => ({ getFlag: (s, k) => o[k] });
const kaela = { id: "k", name: "Kaela", ...flags({ turnLog: [regain, ow1, start, mark, adv], ap: 1, moveLeft: 3.5, freeMove: 0, evadeMove: 0, apMax: 9 }), actor: { effects: [{ name: "Frightened", flags: { twod12: { duration: { until: "rounds", rounds: 2 } } } }], system: { apGuard: 8, apPerTurn: 4 } } };
const orc = { id: "o", name: "Orc Warrior", ...flags({ turnLog: [rebuke, { ...rebuke, n: "Old Rebuke", at: "1:1" }] }), actor: { effects: [], system: {} } };
globalThis.game = { user: { isGM: true } };
const mm = D.modelFor({ round: 2, turn: 1, combatants: [kaela, orc] }, kaela, { ticks: [] });
console.log("rows:", mm.rows.map(r => r.name).join(" | "), "| full (the apMax flag ignored):", mm.full, "| On Kaela:", mm.on.map(r => r.name).join(", "));

console.log("--- the wiring");
const td = src("module/turndock.mjs"), fx = src("module/effects.mjs"), tw = src("module/twod12.mjs"), mv = src("module/move.mjs"), tk = src("module/ticker.mjs"), css = src("styles/chrome.css");
console.log("Export Chat Log hidden, the Turn button in its place:", td.includes('exp.classList.add("twod12-hidden");') && td.includes("exp.before(makeTurnButton())") && td.includes("new MutationObserver("), "| the dock is its own fixed element above the chat input:", td.includes('dock.id = "twod12-dock"') && td.includes("window.innerHeight - r.top + 4") && /#twod12-dock\s*\{\s*position:\s*fixed;/.test(css), "| Export Chat Log on the Journal tab:", td.includes('Hooks.on("renderJournalDirectory"') && td.includes("game.messages?.export"), "| per client (v0.0.617: shown again at each load):", td.includes("let dockOn = true;") && td.includes('"turnDockOpen", { scope: "client"'));
console.log("the durations hook and the dock share one rule:", fx.includes("for (const x of pendingSteps(combat, ended, prior))") && tw.includes("registerTurnDock({ pendingSteps })"), "| the End line after the ticks and the regain:", fx.includes("turnEndSettled(combat); const { postTurnEnd }"), "| shown bare:", tw.includes('c.firstElementChild.classList.contains("turnend")'));
console.log("no ticker message:", !tk.includes("ChatMessage.create"), "| the movement live from its start:", mv.includes("T.logLive(c, T.makeLine(\"move\""), "| no apMax / apGuard / Reaction Point in the dock:", !/F, "apMax"|apGuard|rapMax|hsep/.test(td), "| the CSS (chrome.css, tokens only):", css.includes(".twod12.tt .tt-pips i.sp") && !/#[0-9a-f]{3,6}\b/i.test(css.slice(css.indexOf("the X Turn tracker"), css.indexOf("3. RIGHT-CLICK"))));
