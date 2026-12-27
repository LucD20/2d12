// foundry/to-test.md, n941-order-tabs (v0.0.941): "Which tab opens".
// Setup: Turn order "In the HUD", during a fight. Select Aveline with no target and open the Order tab.
// Do: Target the Orc Warrior, then clear the target. Expect: Order stays open. The target makes Target available but does not take the tab.
// Do: Open Order again and select Durgan. Expect: Order stays open.
// Do: Have the orc attack him so a Reaction waits. Expect: The pane goes to Situational.
// Do: Answer the Reaction. Expect: Order comes back.
// Do: Deselect every token. Expect: The party cards show with the Order pane at their right.
// Do: Turn "Show the Action HUD" off. Expect: The strip at the top comes back.
// The real HUD on _x-b.mjs's page. Which pane shows is .h3-side's data-rtab (hud.css shows that pane alone) and the pressed tab.
import { check, needsEyes, done } from "./_kit.mjs";
import { world } from "./_x-b.mjs";
const B = await world(), { K, $, $$, text } = B;
B.rect("#twod12-hud", { left: 0, top: 700, width: 1600, height: 200 });
const ave = K.actor("Aveline (level 1)"), dur = K.actor("Durgan (level 1)"), orc = K.actor("Orc Warrior"), ogre = K.actor("Ogre Chieftain"); [[ave, 2, 2], [dur, 5, 5], [orc, 6, 5], [ogre, 12, 12]].forEach(([a, x, y]) => K.place(a, x, y));
const c = await B.fight([[ave, 20], [orc, 18], [dur, 15], [ogre, 12]]);
const side = () => $("#twod12-hud .h3-side"), tab = k => $(`#twod12-hud .h3-rt[data-rtab="${k}"]`);
/** The tab shown: the pane's, when the tab's own button says the same. */
const shown = () => { const v = side()?.dataset.rtab, on = $$("#twod12-hud .h3-rt").filter(b => b.getAttribute("aria-selected") === "true").map(b => b.dataset.rtab); return on.length === 1 && on[0] === v ? v : `${v} / ${on}`; };
await B.next(c); await B.dismiss();   // the orc's turn (Aveline's Judge, asked as the fight begins, is over)
ave.token.object.control(); await B.hud(500); await B.press(tab("init")); await B.hud(400);
check("the Order tab opens with a click", shown() === "init", shown());

// ---- 1
const hasTgt = () => side().classList.contains("has-tgt"), no = hasTgt();
orc.token.object.setTarget(true); await B.hud(500); const withT = [shown(), hasTgt(), /Orc Warrior/.test(text($(".h3-p-tgt", side())))];
await B.press(tab("tgt")); const opens = shown(); await B.press(tab("init"));
await B.press($('[data-hud="cleartarget"]', side())); await B.hud(500); const cleared = [shown(), hasTgt()];
check("a target set: Order stays open", withT[0] === "init", withT);
check("the target makes Target available: a click on it shows the orc", !no && withT[1] && withT[2] && opens === "tgt", { no, withT, opens });
check("the target cleared: Order stays open, Target has nothing again", cleared[0] === "init" && !cleared[1] && !game.user.targets.size, cleared);
// ---- 2
dur.token.object.control(); await B.hud(500);
check("another creature selected: Order stays open", shown() === "init" && /Durgan/.test(text($("#twod12-hud .h3-id"))), [shown(), text($("#twod12-hud .h3-id")).slice(0, 40)]);
orc.token.object.setTarget(true); ave.token.object.control(); await B.hud(500); dur.token.object.control(); await B.hud(500);   // the same with a target, which would take the pane if the tab chosen were forgotten
check("and with a target too", shown() === "init" && hasTgt() && /Durgan/.test(text($("#twod12-hud .h3-id"))), [shown(), hasTgt()]);
// ---- 3: the orc is still his target: once the Reaction is over, Target could take the pane
const h = await B.hit(orc, [dur], 6); await B.until(() => B.live().length); await B.hud(500);
check("a Reaction of Durgan's waits: the pane goes to Situational", shown() === "sit" && $$('[data-hud="rx"]', side()).length > 0, { shown: shown(), live: B.live().map(s => s.rows.map(r => r.itemName)) });
// ---- 4
await B.press($$('[data-hud="rx"][data-k="rxPass"]', side())[0]); await B.until(() => !B.live().length); await B.hud(600); await h.over;
check("the Reaction answered: Order comes back", !B.live().length && shown() === "init", [shown(), text($(".h3-p-sit", side()))]);
orc.token.object.setTarget(false); await B.hud(400);
// ---- 5
canvas.tokens.releaseAll(); await B.hud(600);
{
  const strip = $("#twod12-hud .hb-strip"), kids = strip ? [...strip.children] : [], cards = $$(".hb-card, .hb-pc, [data-hud=\"party\"]", strip ?? document.createElement("i")).filter(e => e.parentElement === strip), pane = kids.findIndex(e => e.classList.contains("h3-side") || $(".h3-p-init", e) || e.classList.contains("h3-p-init"));
  check("no token selected: a card for each PC of the party", cards.length === 2 && /Aveline/.test(text(cards[0])) && /Durgan/.test(text(cards[1])), kids.map(e => e.className));
  check("with the Order pane after them, on it the four creatures", pane > kids.indexOf(cards.at(-1)) && pane === kids.length - 1 && $$(".it-row", kids[pane]).length === 4, kids.map(e => e.className));
}
// ---- 6
const before = $("#twod12-carousel"); await game.settings.set("twod12", "hudShow", false); await B.hud(500);
check("the HUD off: it goes, and the strip at the top comes back with the four", !before && $("#twod12-hud").hidden && $$("#twod12-carousel .tp").length === 4, { before: !!before, hidden: $("#twod12-hud").hidden, n: $$("#twod12-carousel .tp").length });
needsEyes("The panes on the real screen, the cards and the pane side by side, the strip at the top.");
done();
