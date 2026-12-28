// foundry/to-test.md, n993-reaction-offer (v0.0.993): "When a Reaction is offered".
// Setup: A started fight: Durgan and two Orc Warriors, all adjacent. Durgan selected, the HUD's Reactions tab open.
// Do: Left click the word Always on Rebuke's line. Expect: The panel opens over the line. A right-click on the line still opens the card.
// Do: Press Never, then drag an orc one square. Expect: The panel stays open after Never. The drag offers no Rebuke, and its line says Never.
// Do: Press Only against, then click one orc's token on the map. Expect: Both orcs wear the numbers of the panel's pictures. The picked one's ring stands out, and no token is selected.
// Do: Click the empty map, then drag each orc one square. Expect: The panel closes. Rebuke is offered for the picked orc only.
// Do: End the fight and look at Rebuke's line. Expect: It says Always again.
// The real HUD, the panel (offer.mjs, condstrip.mjs) and the movement's own hooks, on _x-b.mjs's page.
import { check, needsEyes, done } from "./_kit.mjs";
import { world, drawn, words } from "./_x-b.mjs";
const B = await world(), { K, $, $$, text } = B;
B.rect("#twod12-hud", { left: 0, top: 700, width: 1600, height: 200 }); B.rect(".hb-ln", { left: 400, top: 760, width: 200, height: 24 }); B.rect(".twod12-ac", { left: 0, top: 0, width: 260, height: 150 });
const dur = K.actor("Durgan (level 1)"), orc = [0, 1].map(() => K.actor("Orc Warrior")); K.place(dur, 5, 5); K.place(orc[0], 6, 5); K.place(orc[1], 6, 6);
const c = await B.fight([[orc[0], 20], [dur, 15], [orc[1], 10]]), reb = K.own(dur, "Rebuke", "action");
dur.token.object.control(); await B.hud(500); await B.press($('#twod12-hud [data-hud="tab"][data-tab="rx"]')); await B.hud(60);
const line = () => $(`#twod12-hud .hb-ln[data-item-id="${reb.id}"]`), word = () => text($(".hb-offer", line())), panel = () => $(".twod12-ac"), rebukes = () => B.live().filter(s => s.rows.some(r => r.itemName === "Rebuke"));
const GOLD_HI = 0xf0d48a;
/** The gold rings on the map around this creature: their colors. */
const rings = a => { const out = []; let color = 0; for (const { op, args } of drawn()) { if (op === "lineStyle") color = args[1]; if (op === "drawCircle" && Math.hypot(args[0] - a.token.object.center.x, args[1] - a.token.object.center.y) < 5) out.push(color); } return out; };
const pin = a => words().filter(w => /^\d$/.test(w.text) && Math.abs(w.x - a.token.x - 96) < 30 && Math.abs(w.y - a.token.y) < 40).map(w => w.text).join();

// ---- 1
const was = word(); await B.press($(".hb-offer", line()));
check("Rebuke's line says Always; a click on the word opens the panel, about Rebuke", was === "Always" && /Rebuke/.test(text(panel())) && /When is it offered\?/.test(text(panel())), { was, panel: text(panel()) });
check("the panel's place is over the line", !!panel() && parseFloat(panel().style.top) + 150 <= 760 && parseFloat(panel().style.left) === 400, panel()?.style.cssText);
check("a click on the word uses nothing", !$(".application.rolldlg") && !B.comb(c, dur).getFlag("twod12", "acted"));
await B.context(line()); await B.until(() => $(".twod12-hudcard"));
check("a right-click on the line opens the card", text($(".twod12-hudcard")).includes(K.text(reb.system.flavor)) && !!reb.system.flavor, text($(".twod12-hudcard")).slice(0, 80));
B.key("Escape"); await B.pause(450);   // a second click within 400 ms is the one that closed it (offer.mjs last)
if (!panel()) await B.press($(".hb-offer", line()));   // the click for the card was a click away

// ---- 2
const act = v => $$("button[data-f]", panel() ?? document.createElement("i")).find(b => b.dataset.v === v);
await B.press(act("never")); await B.hud(400);
check("Never: the panel stays open", !!panel() && act("never").getAttribute("aria-pressed") === "true", text(panel()));
await B.drag(orc[0], 6, 4); await B.hud(400);
check("the drag offers no Rebuke", orc[0].token.row === 4 && !rebukes().length, B.live().map(s => s.rows.map(r => r.itemName)));
check("and its line says Never", word() === "Never", word());

// ---- 3 (the orc comes back first: Forced Movement, which nothing answers)
await orc[0].token.update({ x: 600, y: 500 }, { twod12Move: "forced" }); await B.pause(450);
if (!panel()) await B.press($(".hb-offer", line()));
await B.press(act("only")); await B.pause(30); const sel = canvas.tokens.controlled.map(t => t.id).join();
const pics = () => $$('[data-f="origin"]', panel()).map(b => ({ id: b.dataset.v, n: text($(".n", b)), on: b.getAttribute("aria-pressed") === "true" }));
check("Only against: both orcs in the panel's pictures, and their tokens wear the same numbers", pics().length === 2 && orc.every(o => pin(o) && pin(o) === pics().find(p => p.id === o.token.id)?.n) && pin(orc[0]) !== pin(orc[1]), { pics: pics(), pins: orc.map(pin) });
check("each has a ring", orc.every(o => rings(o).length > 0), orc.map(rings));
const ev = await B.mapClick(orc[1]);
check("a click on one orc's token picks it: its ring stands out, the other's doesn't", pics().find(p => p.id === orc[1].token.id)?.on === true && !pics().find(p => p.id === orc[0].token.id)?.on && rings(orc[1]).includes(GOLD_HI) && !rings(orc[0]).includes(GOLD_HI), { pics: pics(), rings: orc.map(rings) });
check("the click goes no further: no token is selected by it", ev.halted === true && ev.defaultPrevented && canvas.tokens.controlled.map(t => t.id).join() === sel && !orc[1].token.object.controlled);

// ---- 4: the empty map; then each orc in its own turn
await B.mapClick({ x: 1500, y: 200 }); check("a click on the empty map closes the panel", !panel() && !words().some(w => /^\d$/.test(w.text)));
await B.hud(400); const says = word();
await B.drag(orc[0], 6, 4); const first = rebukes().length;
for (let i = 0; i < 4 && c.combatant.actor !== orc[1]; i++) await B.next(c);
await B.drag(orc[1], 6, 7); await B.until(() => rebukes().length, 800);
check("the orc that wasn't picked moves: no Rebuke", first === 0, first);
check("the picked one moves: Rebuke is offered, against it", rebukes().length === 1 && rebukes()[0].rows.find(r => r.itemName === "Rebuke").targetActorUuid === orc[1].uuid && says === "Only 1 picked", { n: rebukes().length, says });

// ---- 5
for (const s of B.live()) await (await K.mod("moment")).hostAnswer(s.id, -1, "cancel", game.user.id);
await c.delete(); await B.until(() => $(".application.pickwin")); await B.press($(".pa-give", $(".application.pickwin"))); await B.hud(500);
check("the fight over: the line says Always again", word() === "Always", word());
needsEyes("The panel over its line, the rings and numbers on the real map, both looks.");
done();
