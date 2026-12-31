// Run with: node tools/tests/run.mjs (or node tools/tests/t594.mjs; build the packs first)
// v0.0.876 (E9 of foundry/party1-auto-plan.md; Lucas, 2026-12-19: "The first Move action on their turn, they must use 1 extra AP or they fall prone
// after the first square the their Action ends"): Crooked Step. changesAction `toll` (fxrules.mjs: dice, pool, subtype, orSquares, orEffect, oncePer turn), asked once
// (hooks.mjs tollFor), on the bottom bar when a Move Action's movement starts (move.mjs tollAsk), the fall (tollFall), the drag refused (tollRefusesDrag);
// Tier 3 a Speed penalty for its next [Move] Action (data only). v0.1.36 (toll.mjs): a price in damage; an Evade owes it too.
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const HK = await import(ROOTURL + "module/hooks.mjs");
const MV = await import(ROOTURL + "module/toll.mjs");
const MS = await import(ROOTURL + "module/movestate.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const PRONE = { uuid: "Compendium.twod12.conditions.Item.prone", name: "Prone" };
const TOLL = { ruleType: "changesAction", what: "toll", dice: "1d6", orSquares: 1, orEffect: PRONE, oncePer: "turn", when: ["action:trait:move", "self:own-turn"] };

console.log("--- 1. The rule");
const t = FR.normRule(TOLL);
check("toll keeps its dice, orSquares, orEffect and oncePer turn", t.dice === "1d6" && t.pool === "B" && t.orSquares === 1 && t.orEffect.uuid === PRONE.uuid && t.oncePer === "turn", t);
check("defaults and limits: 1d6 with no dice written, orSquares 0 to 10, oncePer only turn", (x => x.dice === "1d6" && x.orSquares === 1 && x.oncePer === undefined)(FR.normRule({ ruleType: "changesAction", what: "toll", oncePer: "encounter" })) && FR.ruleIssues(FR.normRule({ ...TOLL, ap: 2 })).length > 0 && FR.normRule({ ...TOLL, orSquares: 20 }).orSquares === 10);
check("another what keeps none of them", (x => x.dice === undefined && x.orSquares === undefined && x.orEffect === undefined)(FR.normRule({ ...TOLL, what: "evadeSquares", squares: 1 })));
check("no issue", !FR.ruleIssues(t).length, FR.ruleIssues(t));
const st = FR.plainText(FR.sentence(t));
console.log(`  "${st}" | "${FR.ruleLabel(t)}"`);
check("its sentence and label", st === "The first [Move] Action on each of their turns makes them take 1d6 [V] damage, or it moves only 1 square, then they gain Prone and it ends (their choice)." && FR.ruleLabel(t) === "1d6 or 1 sq., Prone", st);
check("the editor: its line, its control, the first-each-turn line", /L\("toll", "cost"/.test(src("module/fxlines.mjs")) && /\["toll", "Move toll"\]/.test(src("module/fxsheet.mjs")) && /dropped\(m, "orEffect"/.test(src("module/fxsheet.mjs")) && /r\.what === "surgeCost" \|\| r\.what === "toll"/.test(src("module/fxlines.mjs")));
const sp = FR.plainText(FR.sentence(FR.normRule({ ruleType: "stats", stat: "speed", amount: -1, countsAs: "bonus", when: ["action:trait:move"] })));
check("Tier 3's Speed rule names its [Move] Actions", sp === "-1 penalty to every Speed for their [Move] Actions.", sp);

console.log("--- 2. Owed once a turn, on its own turn");
const getFlag = function (s, k) { return this.flags?.[s]?.[k]; };
const feat = { id: "f1", name: "Crooked Step", type: "feature", system: { rules: [FR.normRule(TOLL)] }, flags: {}, getFlag };
const actor = (flags = {}) => ({ id: "A", name: "Ash Acolyte", uuid: "Actor.A", type: "npc", effects: [], items: [feat], itemTypes: { feature: [feat] }, statuses: new Set(), system: {}, flags: { twod12: flags }, getFlag });
const combat = (ownId) => { const A = actor(); return { id: "C", started: true, round: 1, turn: 0, combatants: [{ id: "cA", actor: A }, { id: "cT", actor: { uuid: "Actor.T" } }], combatant: { id: ownId } }; };
globalThis.game = { ...(globalThis.game ?? {}), combat: combat("cA") };
const due = HK.tollFor(actor(), { traits: ["move"], basicKey: "advance" });
check("its turn, a [Move] Action: owed, with its once-a-turn key", due?.rule?.what === "toll" && !!due.key && due.now === "C:1:0" && due.name === "Crooked Step", due);
check("asked this turn already (stamped): not owed", HK.tollFor(actor({ once: { [due.key]: { at: "C:1:0" } } }), { traits: ["move"] }) === null);
check("stamped on an earlier turn: owed again", !!HK.tollFor(actor({ once: { [due.key]: { at: "C:0:3" } } }), { traits: ["move"] }));
globalThis.game.combat = combat("cT");
check("another creature's turn: not owed", HK.tollFor(actor(), { traits: ["move"] }) === null);
globalThis.game.combat = { started: false };
check("no combat: not owed", HK.tollFor(actor(), { traits: ["move"] }) === null);

console.log("--- 3. The movement");
check("a drag that starts a Move Action while owed is refused; within one, not", MV.tollRefusesDrag({ spent: 1, useEvade: false, due: true }) && !MV.tollRefusesDrag({ spent: 0, useEvade: false, due: true }) && !MV.tollRefusesDrag({ spent: 1, useEvade: false, due: false }));
check("after a refused toll: a drag past its squares is refused; an Evade never", MV.tollRefusesDrag({ spent: 1, useEvade: false, falling: true }) && !MV.tollRefusesDrag({ spent: 1, useEvade: true, falling: true }));
check("the flag tollFall is a movement flag, dropped by every end but the banner's", MS.MOVE_FLAGS.includes("tollFall") && ["ended", "givenUp", "action", "turn"].every(w => `flags.twod12.-=tollFall` in MS.endUpdate(w) || Object.keys(MS.endUpdate(w)).some(k => /tollFall/.test(k))));
const mv = src("module/move.mjs"), tl = src("module/toll.mjs");
check("move.mjs: asked when any granted movement starts (an Evade too), capped, stamped", /if \(n > 0\) \{\s*const tl = await tollAsk\(c, actor, kind === "evade" \? \{ traits: \[\], basicKey: "safeMovement" \}/.test(mv) && mv.includes("n = Math.min(n, tl.cap)") && tl.includes("writeOnce(actor, { [t.key]: { at: t.now } })"));
check("toll.mjs: the bottom bar; no price in AP (v0.1.52)", tl.includes('const { pickBar } = await import("./pickbar.mjs");') && !/setAP|getAP/.test(tl));
check("move.mjs: it falls once its squares are moved; the drag check", mv.includes("if (fallsNow) await tollFall(c);") && mv.includes("if (tollRefusesDrag({ spent: paidNow.spent"));

console.log("--- 4. The card");
const J = f => JSON.parse(src(`packs/_source/${f}`));
const e2 = J("effects/crooked-step.effect.json"), e3 = J("effects/crooked-step-stumble.effect.json");
const strip = x => x.system.rules.map(({ id, ...y }) => y);
check("the curse: the toll, 2 rounds of its own (one Effect since v0.1.35)", [e2].every(e => (r => r.what === "toll" && r.dice === "1d10!" && r.pool === "M" && r.subtype === "Ps" && r.orSquares === 1 && r.orEffect.name === "Prone" && /conditions/.test(r.orEffect.uuid) && r.oncePer === "turn")(strip(e)[0])) && e2.system.ends.duration.rounds === 2);
check("Tier 3: 1 less Speed for its next [Move] Action, EoT", JSON.stringify(strip(e3)) === JSON.stringify([{ ruleType: "stats", stat: "speed", amount: -1, countsAs: "bonus", when: ["action:trait:move"] }, { ruleType: "changesAction", what: "evadeSquares", squares: -1 }]) && e3.system.ends.duration.until === "endOfTurn" && e3.system.ends.theyUseAction?.lastsThroughIt);
const a = J("actions/crooked-step.action.json"), fx = a.system.versions[0].fx;
check("Crooked Step applies them by Tier", a.system.versions[0].x1.includes(`${e2._id}|who:targets|rounds:2]`) && a.system.versions[0].x2.includes(`${e2._id}|who:targets|rounds:1]`) && !fx.t1.length && !fx.t2.length && fx.t3[0]?.uuid.endsWith(e3._id) && a.system.automation === "silver");
check("the draft says Lucas's words", /The first `\[Move\]` Action the target uses on its turn costs \*\*1 extra AP\*\*, or it falls \*\*Prone\*\* after its first square and the Action ends/.test(src("../../book/playtests/playtest-drafts/party-1.md")));

console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exitCode = 1;
