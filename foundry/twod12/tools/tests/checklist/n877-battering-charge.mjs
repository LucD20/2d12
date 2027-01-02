// foundry/to-test.md, n877-battering-charge (v0.0.936, Rev 1): "Through the Press: 2 squares, through Difficult Terrain, its Tier lines".
// Do: When Thaugrim (level 1) Charges an enemy 2 squares away.  Expect: The picker accepts 2 squares. His Charge moves no farther than his Speed (no +2).
// Do: Charge an enemy behind an ally, with the ally's space on the line.  Expect: The picker accepts the line through the ally (1 extra square).
// Do: Use the Basic Attack from the Charge card on a Bloodied enemy.
// Expect: Its card shows, with buttons, "On a Tier 2 or 3, the target is Pushed 1" and "On a Tier 3, the target is Prone".
// Do: Use Basic Attack once from the HUD.  Expect: Its card shows neither line.
// Charge is used through its real roll window; the picker is chargepick.mjs's, its button pressed; the Basic Attack is the HUD's own button (hud.mjs).
import { mapTable, pageOf, check, needsEyes, done, until, pause, aim } from "./_x-c.mjs";
const K = await mapTable();
const thaugrim = K.actor("Thaugrim (level 1)"), durgan = K.actor("Durgan (level 1)"), orc = K.actor("Orc Warrior"), sylwen = K.actor("Sylwen (level 1)");
const t = K.place(thaugrim, 5, 5), dd = K.place(durgan, 5, 15), o = K.place(orc, 25, 25), s = K.place(sylwen, 20, 20);
await K.startFight([thaugrim, durgan, orc, sylwen]);
const bar = () => K.page.querySelector(".twod12-chargebar");
/** `who` uses Charge against the orc from where they stand: what the picker says of it; go: its Charge button pressed, else given up. */
const charge = async (who, go = false) => {
  game.combat.turn = game.combat.turns.findIndex(c => c.actor === who);
  await K.co(who).update({ "flags.twod12.ap": 4, "flags.twod12.moveLeft": 0, "flags.twod12.diagPar": 0 });
  const item = K.own(who, "Charge", "action"); await item.unsetFlag("twod12", "used"); for (const c of game.combat.combatants) await c.unsetFlag("twod12", "charge");
  await K.openHud(who); aim(who, orc);
  const run = K.play(who, item, { tier: 0 }); await until(bar); await run;
  const b = bar(), row = K.text(b.querySelector(".lb-opt")?.innerHTML).replace(/\s+/g, " "), out = { text: K.text(b.innerHTML).replace(/\s+/g, " "), row, can: !b.querySelector(".lb-w-go").disabled };
  b.querySelector(go ? ".lb-w-go" : ".lb-give").click(); await until(() => !bar()); await pause(go ? 400 : 100);
  return out;
};
const place = (tok, x, y) => K.put(tok, x, y);

// ---- 2 squares, and no farther than his Speed
place(o, 8, 5); const two = await charge(thaugrim);
check("an enemy with 2 squares between them: the picker accepts it, from 2 squares", two.can && /2 to 4 sq\./.test(two.text), two);
place(o, 10, 5); const four = await charge(thaugrim); place(o, 11, 5); const five = await charge(thaugrim);
check("his Speed is 4: 4 squares are accepted, 5 are too far (no +2)", thaugrim.system.moveSpeed === 4 && four.can && !five.can && /Too far/.test(five.row), [four, five]);
place(t, 5, 25); place(dd, 5, 5); place(o, 8, 5); const other = await charge(durgan);
check("(another creature's Charge refuses those 2 squares)", !other.can && /Too close/.test(other.row), other);

// ---- through an ally
place(dd, 5, 15); place(t, 5, 5); place(s, 6, 5); place(o, 9, 5); const past = await charge(thaugrim);
place(o, 10, 5); const extra = await charge(thaugrim);
check("an ally on the line: the picker accepts it", past.can, past);
check("her space costs 1 more: 3 squares through her fit his Speed 4, 4 don't", !extra.can, extra);

// ---- the Basic Attack from the Charge, on a Bloodied enemy
place(s, 20, 20); place(o, 8, 5); const bled = await K.hurt(orc, "bloodied");
await charge(thaugrim, true);
check("the Charge is made: he stands beside the orc and its Basic Attack waits on the HUD", K.at(t) === "7,5" && !!K.flag(thaugrim, "chargeUse"), [K.at(t), K.flag(thaugrim, "chargeUse")]);
const hud = await K.openHud(thaugrim), wait = hud.querySelector('.h3-p-sit [data-hud="chargeuse"]');
const via = await K.answering(() => wait.click(), 3), card = via.msgs.find(m => m.getFlag("twod12", "action")), html = pageOf(card?.content ?? "");
const text = K.text(card?.content).replace(/\s+/g, " "), chips = html.querySelectorAll("[data-twod12-inline]").map(x => `${x.dataset.twod12Inline}: ${x.textContent.trim()}`);
check('its card says "On a Tier 2 or 3, the target is Pushed 1", with its button', bled && /On a Tier 2 or 3, the target is Pushed 1/.test(text) && chips.includes("Move: Pushed 1"), [text.slice(0, 500), chips]);
check('and "On a Tier 3, the target is Prone", with its button', /On a Tier 3, the target is Prone/.test(text) && chips.includes("Condition: Prone"), [text.slice(0, 900), chips]);

// ---- the Basic Attack of the HUD
await K.co(thaugrim).update({ "flags.twod12.ap": 4 }); aim(thaugrim, orc);
const basic = K.own(thaugrim, "Basic Attack", "action"), line = (await K.openHud(thaugrim)).querySelector(`[data-item-id="${basic.id}"]`), use = line?.querySelector('[data-hud="use"]') ?? line;
const plain = await K.answering(() => use.click(), 3), again = K.text(plain.msgs.find(m => m.getFlag("twod12", "action"))?.content).replace(/\s+/g, " ");
check("used from the HUD, its card shows neither line", /Basic Attack/.test(again) && !/Pushed/.test(again) && !/Prone/.test(again), again.slice(0, 500));
needsEyes("In Foundry: the picker's line on the map, and the buttons on the card.");
done();
