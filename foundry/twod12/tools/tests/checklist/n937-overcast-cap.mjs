// foundry/to-test.md, n937-overcast-cap (v0.0.937): "The Overcast's limit, and Carry twice".
// Setup: Give Kaela (level 1) Fire 2 and Evocation 3 (Choices, as the GM) and 5 Surge. In combat with an Orc Warrior.
// Do: At Escalation 1, open Fire Bolt's roll window and its Overcast.  Expect: Every stretch is off ("At most 0 Surge on stretches now").
// Do: The same at Escalation 2.  Expect: One stretch can be bought.
// Do: The same at Escalation 3: choose Carry, then the row "Carry again".  Expect: Two can be bought, and the Distance shows +4 squares.
// Do: Roll.  Expect: It spends 2 Surge and the card reads "Carry ×2 (+4 sq)".
import { magicKit, aim, check, done } from "./_c-magic.mjs";
const K = await magicKit();
const ka = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior");
K.place(ka, 5, 5); K.place(orc, 8, 5);
await K.fight(ka, orc); aim(ka, orc);
await ka.update({ "system.magic": { paths: { fire: 2 }, schools: { evocation: 3 } }, "system.surge": 5 });
const at = async (esc, o) => { await ka.update({ "system.escalation": esc }); return K.window(ka, "Fire Bolt", o); };
const say = w => w.rows.map(r => `${r.name}: ${r.state}${r.state === "off" ? ` (${r.text})` : ""}`), names = w => w.rows.map(r => r.name).join();

const e1 = await at(1);
check('Escalation 1: every stretch is off, each with "At most 0 Surge on stretches now" (the window\'s HTML)', names(e1) === "Carry,Heighten Fire,Heighten Evocation,Fire" && e1.rows.every(r => r.state === "off" && r.text.includes("At most 0 Surge on stretches now")), say(e1));

const e2 = await at(2), c2 = await at(2, { click: ["Carry"] }), f2 = await at(2, { click: ["Fire"] });
check("Escalation 2: with none chosen, either stretch can be bought", names(e2) === "Carry,Heighten Fire,Heighten Evocation,Fire" && e2.rows.every(r => r.state === "can"), say(e2));
check('one bought (Carry, or Fire\'s own): nothing more can be ("At most 1 Surge on stretches now"), and no "Carry again"', [c2, f2].every(w => !w.missed.length && w.rows.filter(r => r.state === "on").length === 1 && !w.rows.some(r => r.state === "can") && w.rows.some(r => r.text.includes("At most 1 Surge on stretches now"))) && !names(c2).includes("again"), [say(c2), say(f2)]);

const none = await at(3), one = await at(3, { click: ["Carry"] }), two = await at(3, { click: ["Carry", "Carry again"] });
check('Escalation 3: Carry chosen, the row "Carry again" is there and can be bought', one.rows.some(r => r.name === "Carry again" && r.state === "can"), say(one));
check("both bought: two on, nothing more can be", !two.missed.length && two.rows.filter(r => r.state === "on").map(r => r.name).join() === "Carry,Carry again" && !two.rows.some(r => r.state === "can"), say(two));
check("the window's Distance shows +4 squares (6 / 12 / 18 sq. becomes 10 / 16 / 22 sq.)", none.distance === "6 / 12 / 18 sq." && two.distance === "10 / 16 / 22 sq.", { none: none.distance, once: one.distance, twice: two.distance, why: "module/rolldlg.mjs cardHtml: applyCarryDistance(m.dist) is called without ov.carry, so any number of Carries adds 2" });

const roll = await at(3, { click: ["Carry", "Carry again"], tier: 2 }), card = K.text(roll.msgs.map(m => m.content).join(" "));
check("Roll: 2 Surge spent (5 becomes 3)", ka.system.surge === 3, ka.system.surge);
check('the card reads "Carry ×2 (+4 sq)"', card.includes("Carry ×2 (+4 sq)"), card);
done();
