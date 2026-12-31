// foundry/tested-by-code.md, n937-overcast-cap (v0.0.937; v0.1.67: no limit of its own): "The Overcast's limit is the Surge, and Carry twice".
// Setup: Give Kaela (level 1) Fire 2 and Evocation 3 (Choices, as the GM). In combat with an Orc Warrior, at Escalation 1.
// Do: With 0 Surge, open Fire Bolt's roll window and its Overcast.  Expect: Every stretch is off ("Needs 1 Surge").
// Do: The same with 1 Surge.  Expect: One stretch can be bought.
// Do: The same with 5 Surge: choose Carry, then the row "Carry again".  Expect: Both can be bought at Escalation 1, and the Distance shows +4 squares.
// Do: Roll.  Expect: It spends 2 Surge and the card reads "Carry ×2 (+4 sq)".
import { magicKit, aim, check, done } from "./_c-magic.mjs";
const K = await magicKit();
const ka = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior");
K.place(ka, 5, 5); K.place(orc, 8, 5);
await K.fight(ka, orc); aim(ka, orc);
await ka.update({ "system.magic": { paths: { fire: 2 }, schools: { evocation: 3 } }, "system.escalation": 1 });
const at = async (surge, o) => { await ka.update({ "system.surge": surge }); return K.window(ka, "Fire Bolt", o); };
const say = w => w.rows.map(r => `${r.name}: ${r.state}${r.state === "off" ? ` (${r.text})` : ""}`), names = w => w.rows.map(r => r.name).join();

const s0 = await at(0);
check('0 Surge: every stretch is off, each with "Needs 1 Surge" (the window\'s HTML)', names(s0) === "Carry,Heighten Fire,Heighten Evocation,Fire" && s0.rows.every(r => r.state === "off" && r.text.includes("Needs 1 Surge")), say(s0));

const s1 = await at(1), c1 = await at(1, { click: ["Carry"] }), f1 = await at(1, { click: ["Fire"] });
check("1 Surge: with none chosen, either stretch can be bought", names(s1) === "Carry,Heighten Fire,Heighten Evocation,Fire" && s1.rows.every(r => r.state === "can"), say(s1));
check('one bought (Carry, or Fire\'s own): nothing more can be ("Needs 1 Surge"), and no "Carry again"', [c1, f1].every(w => !w.missed.length && w.rows.filter(r => r.state === "on").length === 1 && !w.rows.some(r => r.state === "can") && w.rows.some(r => r.text.includes("Needs 1 Surge"))) && !names(c1).includes("again"), [say(c1), say(f1)]);

const none = await at(5), one = await at(5, { click: ["Carry"] }), two = await at(5, { click: ["Carry", "Carry again"] });
check('5 Surge at Escalation 1: Carry chosen, the row "Carry again" is there and can be bought', one.rows.some(r => r.name === "Carry again" && r.state === "can"), say(one));
check("both bought: two on, and no third Carry (Evocation 3)", !two.missed.length && two.rows.filter(r => r.state === "on").map(r => r.name).join() === "Carry,Carry again" && !two.rows.some(r => r.name === "Carry again" && r.state === "can"), say(two));
check("the window's Distance shows +4 squares (6 / 12 / 18 sq. becomes 10 / 16 / 22 sq.)", none.distance === "6 / 12 / 18 sq." && two.distance === "10 / 16 / 22 sq.", { none: none.distance, once: one.distance, twice: two.distance, why: "module/rolldlg.mjs cardHtml: applyCarryDistance(m.dist) is called without ov.carry, so any number of Carries adds 2" });

const roll = await at(5, { click: ["Carry", "Carry again"], tier: 2 }), card = K.text(roll.msgs.map(m => m.content).join(" "));
check("Roll: 2 Surge spent (5 becomes 3)", ka.system.surge === 3, ka.system.surge);
check('the card reads "Carry ×2 (+4 sq)"', card.includes("Carry ×2 (+4 sq)"), card);
done();
