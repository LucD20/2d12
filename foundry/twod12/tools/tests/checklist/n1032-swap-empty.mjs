// foundry/to-test.md, n1032-swap-empty (v0.1.23): "Swapping with an empty place".
// Setup: A started fight with 2 of the players' creatures against 4 enemies; one of the two acts first and has used no Action.
// Do: Press Swap on the acting creature. Expect: A window lists the ally and "An empty place", each with who acts just before it.
// Do: Pick an empty place. Expect: The next creature in the order acts now. The first one has 1 AP less, is Frozen, and takes its turn at the new place in this round, once.
// The system's own Combat, its places and its Swap button (the Order tab's), on _x-b.mjs's page.
import { check, needsEyes, stale, done } from "./_kit.mjs";
import { world } from "./_x-b.mjs";
const B = await world(), { K, C, $, $$, text } = B, F = "twod12";
const ave = K.actor("Aveline (level 1)"), dur = K.actor("Durgan (level 1)"), orc = K.actor("Orc Warrior"), ogre = K.actor("Ogre Chieftain"), gob = K.actor("Goblin Sneak"), orc2 = K.actor("Orc Warrior");
[[ave, 2, 2], [dur, 2, 4], [orc, 10, 2], [ogre, 10, 5], [gob, 10, 8], [orc2, 10, 11]].forEach(([a, x, y]) => K.place(a, x, y));
const c = await B.fight([[ave, 20], [orc, 18], [dur, 17], [ogre, 16], [gob, 14], [orc2, 12]]), at = a => B.comb(c, a), short = l => l.map(a => ["Aveline", "Orc", "Durgan", "Ogre", "Goblin", "Orc 2"][[ave, orc, dur, ogre, gob, orc2].indexOf(a)]).join();
const begun = []; Hooks.on("updateCombatant", (x, ch) => { if (ch.flags?.[F]?.apTurn) begun.push([c.round, x.actor]); });   // every turn that begins (combat.mjs startTurn)
const turnsOf = r => short(begun.filter(x => x[0] === r).map(x => x[1]));
ave.token.object.control(); await B.hud(500);
check("the Setup: Aveline acts first of the six, with 4 AP and no Action used", c.combatant.actor === ave && short(c.turns.map(x => x.actor)) === "Aveline,Orc,Durgan,Ogre,Goblin,Orc 2" && C.getAP(at(ave)) === 4 && !at(ave).getFlag(F, "acted"), B.order(c));

// ---- 1
B.press($('#twod12-hud .h3-p-init [data-tc="swap"]')); await B.until(() => $(".application.pickwin"), 1500);
const win = () => $(".application.pickwin"), opts = () => (win() ? $$(".pa-opt", win()) : []), list = opts().map(b => [text($(".pa-t", b)), text($(".pa-s", b))]);
check("Swap opens a window: the ally, and An empty place", /Swap Initiative/.test(text(win())) && list.length === 3 && /^Durgan/.test(list[0][0]) && list.slice(1).every(x => x[0] === "An empty place"), list);
check("each empty place says who acts just before it", list.slice(1).map(x => x[1]).join() === "just after Ogre Chieftain,just after Goblin Sneak", list);
stale("\"each with who acts just before it\": wrong from the start; the ally's row says \"acts now\" (what the swap does), only the empty places say who acts before them.");
check("the ally's row says that they act now", list[0]?.[1] === "acts now", list[0]);

// ---- 2: the place just after the ogre
await B.press(opts()[1]); await B.until(() => c.combatant.actor === orc, 1500); await B.hud(400);
check("the next creature in the order acts now", c.round === 1 && c.combatant.actor === orc && turnsOf(1) === "Orc" && C.getAP(at(orc)) === 4, { now: c.combatant.name, begun: turnsOf(1) });
check("Aveline has 1 AP less", C.getAP(at(ave)) === 3, C.getAP(at(ave)));
check("and is Frozen, on the HUD's order too", at(ave).getFlag(F, "frozen") === true && $$("#twod12-hud .gl-p.frozen").map(e => e.dataset.id).join() === at(ave).id, $$("#twod12-hud .gl-p").map(e => e.className));
check("the place taken is hers: after the ogre, before the goblin", short(c.turns.map(x => x.actor)) === "Orc,Durgan,Ogre,Aveline,Goblin,Orc 2", B.order(c));
const hers = []; for (let i = 0; i < 6; i++) { await B.next(c); if (c.combatant.actor === ave && c.round === 1) hers.push({ ap: C.getAP(at(ave)), frozen: !!at(ave).getFlag(F, "frozen"), after: i }); }
check("her turn comes there in this round, with the 3 AP, no longer Frozen", hers[0]?.after === 2 && hers[0].ap === 3 && !hers[0].frozen, hers);
check("once, and each of the other five has one turn in the round", hers.length === 1 && turnsOf(1) === "Orc,Durgan,Ogre,Aveline,Goblin,Orc 2", { hers, begun: turnsOf(1) });
check("and the round after it goes the same way", c.round === 2 && c.combatant.actor === orc, [c.round, c.combatant.name]);
needsEyes("The window and the moving pictures on the real screen.");
done();
