// Group 13: the Reactions report (rxreport.mjs reportHtml) under the chat card that set it off, or as a line of its own (a movement), closed and open,
// among the live cards around it. The states are made up; the names are the system's own PCs, NPCs and Reaction cards.
import { draw, ready, IMG, item } from "./lib2.mjs";
const CC = await import("../../../twod12/module/chatcards.mjs"), TK = await import("../../../twod12/module/ticker.mjs"), PV = await import("../../../twod12/module/preview.mjs"), AC = await import("../../../twod12/module/actioncard.mjs"), SP = await import("../../../twod12/module/stackpanel.mjs");
const { reportHtml: report } = await import("../../../twod12/module/rxreport.mjs"), reportHtml = (st, o = {}) => report(st, { map: true, ...o });

/* ---- the states (made up; the names are the system's own PCs, NPCs and Reaction cards) ---- */
const F = { ave: { name: "Aveline", img: IMG.aveline, disp: 1 }, dur: { name: "Durgan", img: IMG.durgan, disp: 1 }, kae: { name: "Kaela", img: IMG.kaela, disp: 1 }, syl: { name: "Sylwen", img: IMG.sylwen, disp: 1 }, orc: { name: "Orc Warrior", img: IMG.orc, disp: -1 }, ogre: { name: "Ogre Chieftain", img: IMG.ogre, disp: -1 }, gob: { name: "Goblin Sneak 2", img: IMG.goblin, disp: -1 } };
const R = (i, who, itemName, target, o = {}) => ({ i, actorUuid: who.name, name: who.name, img: who.img, itemName, ap: 1, kind: "interrupt", moment: "damage", role: "protect", targetName: target.name, state: "use", order: i + 1, result: "done", out: {}, ...o });
const ST = { v: 2, done: true, rows: [] };
const cut = { ...ST, id: "cut", hold: true, base: { kind: "strike", label: "Overhead Smash", face: F.ogre, target: F.ave, held: 14, final: 7 }, rows: [R(0, F.dur, "Shield of Faith", F.ave, { out: { blocked: 7 } })] };
const three = { ...ST, id: "three", base: { kind: "against", label: "Stab", face: F.gob, target: F.syl }, rows: [
  R(0, F.ave, "Rebuke", F.gob, { kind: "trigger", moment: "actionRoll", role: "", out: {} }),
  R(1, F.kae, "Snap Shot", F.gob, { kind: "trigger", moment: "actionRoll", role: "attack", out: { tier: 3, down: true } }),
  R(2, F.syl, "Take the Opening", F.gob, { kind: "trigger", moment: "actionRoll", role: "attack", result: "spent", out: { spent: true, paid: true } })] };
const move = { ...ST, id: "move", base: { kind: "move", face: F.orc, squares: 4, back: { name: "Orc Warrior", squares: 2, tokenUuid: "t" } }, rows: [R(0, F.kae, "Opportunity Attack", F.orc, { moment: "movement", kind: "trigger", role: "attack", out: { tier: 2 } })] };
const stop = { ...ST, id: "stop", base: { kind: "move", face: F.orc, squares: 5 }, rows: [R(0, F.dur, "Not One Step", F.orc, { moment: "entering", kind: "interrupt", role: "attack", out: { tier: 3, disrupted: true } })] };
const never = { ...ST, id: "never", hold: true, base: { kind: "use", label: "Overhead Smash", face: F.ogre, target: F.ave, never: true }, rows: [
  R(0, F.kae, "Snap Shot", F.ogre, { moment: "actionUse", role: "attack", out: { tier: 3, crit: true, down: true } }), R(1, F.dur, "Shield Wall", F.ave, { moment: "actionUse", result: "spent", out: { spent: true, paid: true } })] };
const bare = { ...ST, id: "bare", base: { kind: "against", label: "Reckless Charge", face: F.orc, target: F.kae }, rows: [R(0, F.dur, "Bulwark of Faith", F.kae, { kind: "trigger", moment: "actionRoll", out: {} })] };

/* ---- the chat around it ---- */
const li = html => `<li class="chat-message message flexcol"><div class="message-content">${html}</div></li>`, chat = (...h) => `<ol id="chat-log" class="mk-chat">${h.filter(Boolean).map(li).join("")}</ol>`;
const pair = (cap1, a, cap2, b, more = "") => `<div class="mk-row"><div><div class="mk-cap2">${cap1}</div>${a}</div><div><div class="mk-cap2">${cap2}</div>${b}</div>${more}</div>`;
const GM = CC.viewOf({ gm: true });
const arow = (name, total, dc, tier, o = {}) => ({ name, uuid: name, total, dc, dcLabel: "AD", tier, base: tier, crit: false, doubles: false, d1: [7], d2: [total - 7 - 3 > 12 ? 12 : Math.max(1, total - 10)], boonFaces: [], baneFaces: [], sources: [], mods: [{ v: 3, label: "Arms" }], ...o });
const atkCard = (name, cost, target, total, dc, tier, out) => CC.cardContent({ kind: "attack", name, freq: "atwill", cost, traitsHtml: "", tline: { targets: "One creature", dist: "Weapon", names: [target] }, hasDamage: true, outcomes: out ?? { 1: { parts: [], riders: [] }, 2: { parts: [{ pool: "B", t: "2d6", sub: "Bl" }], riders: [] }, 3: { parts: [{ pool: "B", t: "3d6", sub: "Bl" }], riders: ["Prone"] } }, rows: [arow(target, total, dc, tier)] }, GM);
const dmgCard = (name, target, total, took, state = "") => CC.cardContent({ kind: "dmg", name, nl: false, groups: [{ tier: 2, comps: [{ pool: "B", sub: "Bl", total, formula: "2d6", dice: [{ faces: 6, results: [5, 6] }], src: name }], riders: [], rows: [0] }], rows: [{ name: target, mods: [], applied: took === null ? null : { took: { B: took, M: 0 }, state, factor: 1 } }] }, GM);
const tick = (who, name, before, after) => TK.tickerHtml(who, [TK.makeLine("act", name, before, after, 4)]);
const solo = async name => PV.soloChatHtml(await AC.buildSoloCard(item(name)));
const both = (st, o) => [reportHtml(st, o), reportHtml(st, { ...o, open: true })];

{ const [c, o] = both(cut), pre = [tick("Ogre Chieftain", "Overhead Smash", 4, 2), atkCard("Overhead Smash", "2 AP", "Aveline", 17, 14, 2), await solo("Shield of Faith")], d = dmgCard("Overhead Smash", "Aveline", 14, 7);
  await draw("cut", "1. One Reaction cut the damage (a held damage: the report sits under the damage card). Chat, top to bottom: the Turn Log line, the attack's card, the Reaction's own card, the damage card with the report", () => pair("Closed", chat(...pre, d + c), "Open", chat(...pre, d + o))); }
{ const [c, o] = both(three), a = atkCard("Stab", "1 AP", "Sylwen", 15, 13, 2), post = [await solo("Rebuke"), atkCard("Snap Shot", "1R", "Goblin Sneak 2", 21, 12, 3)];
  await draw("three", "2. Three Reactions in order, one with a Tier, one spent without effect (after an attack roll: the report sits under the attack's card; the Reactions' own cards follow it in chat)", () => pair("Closed", chat(tick("Goblin Sneak 2", "Stab", 4, 3), a + c, ...post), "Open", chat(tick("Goblin Sneak 2", "Stab", 4, 3), a + o, ...post))); }
{ const [c, o] = both(move, { own: true }), post = [atkCard("Opportunity Attack", "1R", "Orc Warrior", 16, 14, 2)], mv = TK.tickerHtml("Orc Warrior", [TK.makeLine("move", "Advance", 4, 3, 4)]);
  await draw("move", "3. A movement (no card to sit under: one thin chat line that opens the same way; Move back and Show on map are in its foot). The third: what the mover's owner sees once it went back", () => pair("Closed", chat(mv, c, ...post), "Open", chat(mv, o, ...post), `<div><div class="mk-cap2">Open, after Move back</div>${chat(mv, reportHtml({ ...move, base: { ...move.base, back: { ...move.base.back, used: true } } }, { own: true, open: true }), ...post)}</div>`)); }
{ const [c, o] = both(stop, { own: true }), post = [atkCard("Not One Step", "1R", "Orc Warrior", 22, 14, 3)], mv = TK.tickerHtml("Orc Warrior", [TK.makeLine("move", "Advance", 4, 3, 4)]);
  await draw("stop", "4a. A movement a Reaction stopped", () => pair("Closed", chat(mv, c, ...post), "Open", chat(mv, o, ...post))); }
{ const [c, o] = both(never, { own: true }), post = [atkCard("Snap Shot", "1R", "Ogre Chieftain", 24, 14, 3)];
  await draw("never", "4b. An Action that never happened (its user went Down before it: it has no card, so the report is its own line and names the Action)", () => pair("Closed", chat(tick("Ogre Chieftain", "Overhead Smash", 4, 2), c, ...post), "Open", chat(tick("Ogre Chieftain", "Overhead Smash", 4, 2), o, ...post))); }
{ const [c, o] = both(bare), a = atkCard("Reckless Charge", "2 AP", "Kaela", 18, 15, 2), post = [await solo("Bulwark of Faith")];
  await draw("bare", "5. No recorded result (the Reaction rolled nothing and took nothing off): the step says \"Used\", the closed line only counts", () => pair("Closed", chat(a + c, ...post), "Open", chat(a + o, ...post))); }
{ const cancelled = { ...cut, id: "can", cancelled: true, base: { ...cut.base, final: undefined }, rows: cut.rows.map(r => ({ ...r, was: "use", result: "", out: {} })) }, d = dmgCard("Overhead Smash", "Aveline", 14, 14);
  await draw("cancel", "6. The GM cancelled the Reactions: the damage lands as rolled", () => pair("Closed", chat(d + reportHtml(cancelled)), "Open", chat(d + reportHtml(cancelled, { open: true })))); }
await ready();
