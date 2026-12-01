// Run with: node tools/tests/run.mjs (or node tools/tests/t347.mjs)
// v0.0.595 (foundry-backlog.md, PLAYTEST 19: "AP regained +4" likely wiped the Turn Log before the End of Turn line read it). Both turn-change
// hooks ran at once: combat.mjs regained the AP at the turn's end (its line "AP regained" restarted the Turn Log), while effects.mjs ticked the
// durations, then posted "End of X's Turn" from the Turn Log, by then holding only "AP regained". Now the regain keeps the ended turn's log
// (flags.twod12.endLog) in the same write, and the durations hook waits for the regain (turnEndSettled) before it posts. Run here with the real
// setAP, regainAtTurnEnd, endOfTurn and postTurnEnd on stand-ins for Foundry, in both orders.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), randomID: () => "x", hasProperty: () => false } };
globalThis.Combat = class {}; globalThis.CONFIG = { statusEffects: [] }; globalThis.Hooks = { on() {}, once() {}, call() {}, callAll() {} };
const posted = []; globalThis.ChatMessage = { create: async d => { posted.push(d); return d; }, getSpeaker: () => ({}) };
globalThis.ui = { notifications: { warn() {}, info() {} } };
const warns = []; console.warn = (...a) => warns.push(a.map(String).join(" "));
const txt = h => h.replace(/<small>/g, " | ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const tick = () => new Promise(r => setTimeout(r, 0));

const C = await import(ROOTURL + "module/combat.mjs");
const T = await import(ROOTURL + "module/ticker.mjs");
const D = await import(ROOTURL + "module/turndock.mjs");

/** A combatant: flags in a plain object; every update waits a tick first, as a database write does. */
function combatant(id, name, fl) {
  return { id, name, isOwner: true, actor: { name, isOwner: true, system: { apPerTurn: 4 }, effects: [], items: [], itemTypes: {}, statuses: new Set() },
    getFlag: (s, k) => fl[k], setFlag: async (s, k, v) => { await tick(); fl[k] = v; },
    update: async d => { await tick(); for (const [k, x] of Object.entries(d)) { const key = k.replace("flags.twod12.", ""); if (key.startsWith("-=") || x === undefined) delete fl[key.replace("-=", "")]; else fl[key] = x; } }, fl };
}
function scene() {
  const kaela = combatant("k", "Kaela", { apTurn: "2:k", ap: 3 });
  const orc = combatant("o", "Orc Warrior", { apTurn: "1:o", apRegained: "1:o", ap: 4, turnLog: [] });
  const combat = { id: "c1", started: true, round: 2, turn: 0, combatants: Object.assign([kaela, orc], { get: id => [kaela, orc].find(c => c.id === id) }), turns: [kaela, orc] };
  globalThis.game = { combat, combats: { has: () => true }, user: { isGM: true, isActiveGM: true } };
  return { kaela, orc, combat };
}

/** Kaela's round 2 turn: her Turn Log as the system writes it (the regain of round 1, Overwatch in Orc Warrior's turn, her turn's start, two Actions). */
async function playTurn({ kaela, combat }) {
  kaela.fl.turnLog = [{ ...T.makeLine("regain", "AP regained", 0, 4, 4), rd: 1, full: 4, at: "1:0", t: 1 }, { ...T.makeLine("react", "Overwatch", 4, 3, 4), at: "1:1", tn: "Orc Warrior", t: 2 }];
  combat.turn = 0; combat.combatant = kaela;
  await C.setAP(kaela, 3, "start of turn", { patch: { "flags.twod12.acted": false }, extra: { q: 0, full: 4 } });
  await C.setAP(kaela, 2, "Mark Quarry");
  await C.setAP(kaela, 0, "Hunter's Volley");
}
const prior = { round: 2, turn: 0, combatantId: "k" };
const endLine = () => posted.find(p => p.flags?.twod12?.turnEnd)?.content ?? "";

console.log("--- the Turn Log before the turn ends");
let s = scene(); await playTurn(s);
console.log(s.kaela.fl.turnLog.map(l => `${l.k} ${l.n}`).join(" | "));

console.log("--- the turn changes: the regain (combat.mjs) and the End of Turn line (effects.mjs) start together");
s.combat.turn = 1; s.combat.combatant = s.orc;
const regain = C.endOfTurn(s.combat, prior);   // the combat hook: not awaited, as Foundry calls hooks
const endHook = (async () => { await tick(); await C.turnEndSettled(s.combat); await D.postTurnEnd(s.combat, s.kaela, [], prior); })();   // the durations hook
await Promise.all([regain, endHook]);
const card = endLine();
console.log("the Turn Log now (the next turn's):", s.kaela.fl.turnLog.map(l => `${l.k} ${l.n} +${l.a}`).join(" | "), "| AP:", s.kaela.fl.ap);
console.log("kept for the End line:", s.kaela.fl.endLog.key, s.kaela.fl.endLog.lines.map(l => l.n).join(", "), "| the regain's line:", s.kaela.fl.endLog.regain?.n, s.kaela.fl.endLog.regain?.b, "lost");
console.log("the End of Turn line keeps the turn's Actions:", card.includes("Mark Quarry") && card.includes("Hunter's Volley"), "| its line:", txt(card.match(/<summary[\s\S]*?<\/summary>/)[0]));
console.log("unfolded:", txt(card.replace(/<summary[\s\S]*?<\/summary>/, "")));

console.log("--- the other order: the End line before the regain (nothing to wait for), then the regain");
s = scene(); posted.length = 0; await playTurn(s);
s.combat.turn = 1; s.combat.combatant = s.orc;
await D.postTurnEnd(s.combat, s.kaela, [], prior);
await C.endOfTurn(s.combat, prior);
console.log("the Actions on the line:", endLine().includes("Mark Quarry") && endLine().includes("Hunter's Volley"), "| its line:", txt(endLine().match(/<summary[\s\S]*?<\/summary>/)[0]));

console.log("--- what the bug did: the regain's line alone starts the next turn's log");
console.log("nextLog with a regain:", T.nextLog(s.kaela.fl.endLog.lines, s.kaela.fl.endLog.regain).map(l => l.n).join(", "), "| endLogOf:", JSON.stringify(C.endLogOf("2:k", [{ n: "A" }], null)));
console.log("no write failed:", !warns.some(w => /AP at the end of the turn|End of turn|turn log/.test(w)));

console.log("--- the wiring");
const cb = src("module/combat.mjs"), fx = src("module/effects.mjs");
console.log("the hook registers the end before it awaits:", /export function endOfTurn\(combat, prior\) \{\s*const done = regainEnded\(combat, prior\);\s*TURN_ENDS\.set/.test(cb), "| the regain keeps the log in the same write:", cb.includes("const kept = archive ? { [`flags.${F}.endLog`]: endLogOf(archive, old, stamped) } : {};") && cb.includes("archive: key });"),
  "| the durations hook waits:", fx.includes("await (await import(\"./combat.mjs\")).turnEndSettled(combat);"));
