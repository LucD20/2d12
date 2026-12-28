// foundry/to-test.md, n1026-stoke-pick (v0.1.11): "Stoke on Blood Bloom: choosing the creature".
// Do: With Kaela (level 1), use Stoke, then Blood Bloom on two or more creatures.
// Expect: The map asks which creature takes the dice, before any Save. Its damage has them; the others' hasn't.
// On the whole system started (_x-d.mjs): Stoke, then Blood Bloom placed on the map; the question answered by a click on the second orc on the map, the Saves and the damage from the card's buttons.
import { bench, check, needsEyes, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K;
const kaela = K.actor("Kaela (level 1)"), orcs = ["Orc one", "Orc two", "Orc three"].map(name => K.actor("Orc Warrior", { name }));
await T.fight([kaela, 2, 2], [orcs[0], 6, 2], [orcs[1], 7, 2], [orcs[2], 7, 3]);
T.aim(kaela); await T.use(kaela, "Stoke", w => T.roll(w));
check("(Stoke is used: Kaela is Stoked, with 1 Fireblood stack)", T.names(kaela).includes("Stoked") && T.names(kaela).includes("Fireblood 1"), T.names(kaela));
let ask = null; const n0 = K.messages.length;
const go = T.use(kaela, "Blood Bloom", async w => { w.element.querySelector("button.rd-go")?.click(); await T.map(7, 3); });
await T.until(() => { const b = T.bar(); if (!b || !/which creature/i.test(b.textContent)) return false; ask = { text: K.text(b.querySelector(".lb-text").innerHTML), who: [...b.querySelectorAll("button.lb-opt")].map(x => x.getAttribute("aria-label")), map: T.placing(), cards: K.messages.slice(n0).filter(m => m.getFlag(F, "saveCard")).length }; return true; }, 3000);
if (ask) { await T.map(7.5, 2.5); ask.closed = !/which creature/i.test(T.bar()?.textContent ?? ""); if (!ask.closed) await T.press(T.bar().querySelectorAll("button.lb-opt")[1]); }   // the second orc, clicked on the map
const r = await go, msg = r.msgs.find(m => m.getFlag(F, "saveCard")) ?? null;
check("the question: which creature takes the dice, the three orcs to choose from, a click on the map answers it too", /Which creature takes 1d8! more/.test(ask?.text) && ask.who.join() === orcs.map(o => o.name).join() && ask.map && ask.closed, ask);
check("it is asked before any Save is rolled", ask?.cards === 0 && !!msg && msg.getFlag(F, "saveCard").rows.every(x => !x.result), ask);
T.dice(1, 2);   // every orc on Tier 1: the same damage, but for the dice
if (msg) { await T.press(T.button("Roll all", await T.post(msg)), undefined, 300); T.dice(5, 6, 4, 3); await T.press(T.button("Damage", await T.post(msg)), undefined, 300); }
const d = msg?.getFlag(F, "ccDmg"), dice = o => (d?.groups?.[d.rows.find(x => x.uuid === o.token.uuid)?.g]?.comps ?? []).map(c => c.formula).filter(f => /d8/.test(f ?? "")).join(), hurt = orcs.map(o => o.system.damage.bodyLethal);
check("the chosen orc's damage has them", dice(orcs[1]) === "1d8!" && hurt[1] > hurt[0], { d: orcs.map(dice), hurt });
check("the others' hasn't", !!d && dice(orcs[0]) === "" && dice(orcs[2]) === "" && hurt[0] > 0 && hurt[0] === hurt[2], { d: orcs.map(dice), hurt });
needsEyes("The gold outline of the creatures on the map, and a click on a token.");
done(); process.exit();
