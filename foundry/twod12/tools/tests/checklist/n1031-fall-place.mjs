// foundry/to-test.md, n1031-fall-place (v0.1.21): "The turn order when a creature falls".
// Setup: A new encounter with Aveline, Durgan, an Orc Warrior and an Ogre Chieftain, started.
// Do: In the orc's turn, take Durgan's Vigor to 0 and let Durgan collapse. Expect: Durgan's picture moves to just before the orc, and it is still the orc's turn, on the HUD and in the tracker.
// Do: End turns until Durgan's has passed. The Check is due at its end. Expect: The Check comes first and the next creature can act without waiting. Nobody's turn is skipped or played twice.
// Do: Heal Durgan so they get up, then play one more round. Expect: Durgan keeps the new place, with one turn in the round and 4 AP.
// Do: End turns to the next round. On the turn of the first of the two PCs, swap with the other before acting. Expect: The two trade places and the other's turn starts. The first keeps the AP left for later in the round.
// The system's own Combat, damage, Down window, HUD and Combat tab, on _x-b.mjs's page.
import { check, needsEyes, note, done } from "./_kit.mjs";
import { world } from "./_x-b.mjs";
const B = await world(), { K, C, $, $$, text } = B, F = "twod12";
const ave = K.actor("Aveline (level 1)"), dur = K.actor("Durgan (level 1)"), orc = K.actor("Orc Warrior"), ogre = K.actor("Ogre Chieftain");
[[ave, 2, 2], [dur, 5, 5], [orc, 6, 5], [ogre, 12, 12]].forEach(([a, x, y]) => K.place(a, x, y));
const c = await B.fight([[ave, 20], [orc, 18], [dur, 15], [ogre, 12]]), at = a => B.comb(c, a), trk = B.tracker(), D = await K.mod("damage");
// every turn that begins, in order (combat.mjs startTurn writes apTurn), and what the chat said
const begun = [[c.round, c.combatant.name]], log = []; let slow = 0;
Hooks.on("updateCombatant", (x, ch) => { const k = ch.flags?.[F]?.apTurn; if (k) { begun.push([Number(k.split(":")[0]), x.name]); log.push(`turn ${x.name}`); } });
Hooks.on("createChatMessage", m => { if (/Check \(Dying, end of turn\)/.test(m.content)) log.push("check"); });
const ev = Roll.prototype.evaluate; Roll.prototype.evaluate = async function () { if (slow) await B.pause(slow); return ev.call(this); };
ave.token.object.control(); await B.hud(500);
/** The order as each place shows it, from its first row: the HUD's Order tab and the Combat tab, with the one marked as acting. */
const hudRows = () => $$(".h3-p-init .it-row").map(e => [c.combatants.get(e.dataset.id).actor, e.classList.contains("act") || /Acting/.test(text($(".it-side", e)))]);
const tabRows = () => $$(".ct-c", trk.list()).map(e => [c.combatants.get(e.dataset.combatantId).actor, e.classList.contains("it-big")]);
const from = (rows, a) => { const i = rows.findIndex(([x]) => x === a); return [...rows.slice(i), ...rows.slice(0, i)].map(([x]) => x.name.replace(" (level 1)", "")).join(); }, acting = rows => rows.filter(r => r[1]).map(r => r[0].name).join();
const next = async () => { await B.press($('.h3-p-init [data-tc="next"]')); await B.pause(300); };
const turnsSince = n => begun.slice(n).map(([r, x]) => `${r}:${x.replace(" (level 1)", "")}`).join(" ");

note("\"Take Durgan's Vigor to 0\": wrong from the start. Vigor alone at 0 is Bloodied (Chapter 4); he goes Down when the damage fills his Health Pool, as here.");
// ---- 1: the orc's turn; the damage fills Durgan's Health Pool; the Down window is answered Collapse
await next(); const start = B.order(c).join();
const hit = D.applyToActor(dur, { B: { l: dur.system.pool, n: 0 }, M: { l: 0, n: 0 } }, { announce: false });
const win = await B.until(() => $(".application.pw-down")); await B.press($('[data-k="collapse"]', win)); await hit; await B.hud(500);
check("before it: Aveline, the orc, Durgan, the ogre", start === "Aveline (level 1),Orc Warrior,Durgan (level 1),Ogre Chieftain", start);
check("Durgan is Down and Unconscious", dur.system.atZero && dur.statuses.has("unconscious") && dur.statuses.has("dying"), [...dur.statuses]);
check("Durgan's row moves to just before the orc in the HUD's Order tab", from(hudRows(), ave) === "Aveline,Durgan,Orc Warrior,Ogre Chieftain", hudRows().map(r => r[0].name));
check("and in the Combat tab", from(tabRows(), ave) === "Aveline,Durgan,Orc Warrior,Ogre Chieftain", tabRows().map(r => r[0].name));
check("it is still the orc's turn, in both, and no turn began again", c.combatant.actor === orc && acting(hudRows()) === "Orc Warrior" && acting(tabRows()) === "Orc Warrior" && begun.length === 2, { hud: acting(hudRows()), tab: acting(tabRows()), begun });
check("the pictures over the HUD say the same: after the orc, the ogre, the next Round, Aveline, Durgan", text($(".gl-name")) === "Orc Warrior" && $$(".gl-r2 > .gl-p").map(e => c.combatants.get(e.dataset.id).name).join() === "Ogre Chieftain,Aveline (level 1),Durgan (level 1)", $$(".gl-r2 > .gl-p").map(e => e.getAttribute("aria-label")));

// ---- 2: to the end of Durgan's turn
for (let i = 0; i < 6 && c.combatant.actor !== dur; i++) await next();
check("Durgan's turn comes in round 2, after Aveline's", c.round === 2 && c.combatant.actor === dur, [c.round, c.combatant.name]);
log.length = 0; slow = 900; const t0 = Date.now(); await B.press($('.h3-p-init [data-tc="next"]'));   // dice that take their time
await B.until(() => at(orc).getFlag(F, "apTurn") === `2:${at(orc).id}`); const took = Date.now() - t0, early = log.includes("check"); await B.until(() => log.includes("check"), 4000); await B.pause(500); slow = 0;
check("with dice that roll for 0.9 s, the next creature's turn has begun before they are over", took < 800 && !early && c.combatant.actor === orc, { took, early });
check("and the Check of the turn's end is made, once", log.filter(x => x === "check").length === 1, log);
await B.next(c); await B.next(c); await B.next(c); await B.next(c);   // round 3, Durgan's turn ended again: with quick dice
{ const i = log.lastIndexOf("check"); check("with quick dice the Check comes before the next creature's turn begins", i >= 0 && log[i + 1] === "turn Orc Warrior" && log[i - 1] === "turn Durgan (level 1)", log); }
check("nobody's turn is skipped or played twice", turnsSince(0) === "1:Aveline 1:Orc Warrior 1:Ogre Chieftain 2:Aveline 2:Durgan 2:Orc Warrior 2:Ogre Chieftain 3:Aveline 3:Durgan 3:Orc Warrior", turnsSince(0));

// ---- 3: healed, up again, one more round
const before = ["unconscious", "dying", "prone"].filter(s => dur.statuses.has(s)).join();
await dur.update({ "system.damage.bodyLethal": 0 }); await B.until(() => !dur.statuses.has("unconscious"), 1500); await C.placesSettled(); await B.hud(400);
check("healed, he wakes up by himself: no longer Down, Unconscious, Dying or Slowed", before === "unconscious,dying,prone" && !dur.system.atZero && !["unconscious", "dying", "slowed"].some(s => dur.statuses.has(s)), { before, now: [...dur.statuses] });
await dur.toggleStatusEffect("prone", { active: false });   // he stands
check("up again, Durgan is still before the orc", from(hudRows(), ave) === "Aveline,Durgan,Orc Warrior,Ogre Chieftain" && c.combatant.actor === orc, B.order(c));
const n3 = begun.length; let ap = null; for (let i = 0; i < 4; i++) { await next(); if (c.combatant.actor === dur) ap = C.getAP(at(dur)); }   // ap: as that turn begins
check("one round more: one turn each, Durgan's in the new place", turnsSince(n3) === "3:Ogre Chieftain 4:Aveline 4:Durgan 4:Orc Warrior", turnsSince(n3));
check("and 4 AP, once that round is played", C.getAP(at(dur)) === 4, C.getAP(at(dur)));
note("\"And 4 AP\": wrong from the start. The turn right after getting up has 3; the 4 come back at its end.");
note(`as that turn began: ${ap} AP. He regained them at the end of the turn before, still Dying (Slowed 1), and healing gives none back. As the book says, and Lucas (2026-12-28).`);

// ---- 4: Swap, from the Order tab
for (let i = 0; i < 4 && c.combatant.actor !== ave; i++) await next();
const n4 = begun.length; B.press($('.h3-p-init [data-tc="swap"]')); const w = await B.until(() => $(".application.pickwin") ?? $(".h3-p-init .swapok"), 1500);   // a window when there is an empty place too, else the ally's row wears the badge
await B.press(w?.classList.contains("pickwin") ? $$(".pa-opt", w).find(o => /Durgan/.test(text(o))) : w); await B.until(() => c.combatant.actor === dur, 1500); await B.hud(500);
check("the two trade places: Durgan first, Aveline where Durgan was", from(hudRows(), dur) === "Durgan,Aveline,Orc Warrior,Ogre Chieftain", B.order(c));
check("Durgan's turn starts", c.combatant.actor === dur && turnsSince(n4) === "5:Durgan" && C.getAP(at(dur)) === 4, turnsSince(n4));
check("Aveline keeps the AP left (3 of 4: the swap costs 1)", C.getAP(at(ave)) === 3 && at(ave).getFlag(F, "frozen") === true, [C.getAP(at(ave)), at(ave).getFlag(F, "frozen")]);
await next();
check("and takes the turn with them later in the round", c.round === 5 && c.combatant.actor === ave && C.getAP(at(ave)) === 3 && !at(ave).getFlag(F, "frozen"), [c.round, c.combatant.name, C.getAP(at(ave))]);
needsEyes("The pictures moving on the real screen, with the real dice.");
done();
