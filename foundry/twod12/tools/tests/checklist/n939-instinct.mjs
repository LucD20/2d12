// foundry/to-test.md, n939-instinct (v0.0.939): "The Weaponmaster rolls against the Instinct DC". (Do / Expect: see foundry/to-test.md.)
// The real roll window (_d-window.mjs), its real buttons, the card it posts and the card's real retarget (actions.mjs retargetAction).
import { check, note, done } from "./_kit.mjs";
import { winKit } from "./_d-window.mjs";
import { aim, actionOf } from "./_kit-chain.mjs";
const K = await winKit();
const A = await K.mod("actions"), DF = await K.mod("defense"), CC = await K.mod("chatcards");
const th = K.actor("Thaugrim (level 1)"), orc = K.actor("Orc Warrior"), gob = K.actor("Goblin Sneak"), ba = actionOf(th, "Basic Attack");
K.stage([th, 0, 0], [orc, 1, 0], [gob, 0, 1]); K.combat(th, orc, gob); aim(th, orc);
const words = [], look = w => { words.length = 0; words.push(...K.rollButtons(w).map(b => b.words)); };

await K.useWin(th, ba, look);
check("the orc isn't Bloodied: the window has one Roll", !orc.system.bloodied && words.join(" | ") === "Roll", words);
check("(the orc is Bloodied now, by real damage)", await K.hurt(orc, "bloodied"));
await K.useWin(th, ba, look);
check('Bloodied: it has Roll and "Roll · vs. Instinct DC"', words.join(" | ") === "Roll | Roll · vs. Instinct DC", words);

const r = await K.useWin(th, ba, w => K.press(w, K.rollButtons(w).find(b => /Instinct DC/.test(b.words))));
const msg = r.msgs.find(m => m.flags.twod12?.cc), cc = () => msg.flags.twod12.cc.rows[0], inDc = 11 + orc.system.attributes.instinct;
check("pressed: it rolls at once (no second window, one card)", r.windows.length === 1 && r.msgs.length === 1 && !!msg, [r.windows.length, r.msgs.length]);
check(`the card's DC is the orc's Instinct DC (${inDc}), and says so ("vs In ${inDc}"), not its Armor Defense`, cc().dc === inDc && cc().dcLabel === "In" && K.text(msg.content).includes(`vs In ${inDc}`) && DF.computeDC(ba, orc).dc !== inDc, cc());
const said = K.text(msg.content).replace(/Bloodied: You may roll against the target's Instinct DC instead of its Armor Defense\./, "");

// No dice luck: the card keeps its dice, so they are set by hand (4 and 6, +2 Arms: a total of 12, a Tier 2 against 12 and a Tier 1 against 13)
msg.flags.twod12.ccRoll.dice.d = [4, 6].map(n => ({ faces: [n], total: n, first: n }));
const ad = DF.computeDC(ba, gob).dc, onto = async a => { aim(th, a); await A.retargetAction(msg); return cc(); };
const o = { ...(await onto(orc)) }, g = { ...(await onto(gob)) };
check("(the same card on the orc again: still the Instinct DC, 12 is a Tier 2)", o.dcLabel === "In" && o.dc === 12 && o.total === 12 && o.tier === 2, o);
check(`the Goblin Sneak, not Bloodied: its Tier is checked against its Armor Defense (${ad})`, !gob.system.bloodied && g.name === "Goblin Sneak" && g.dcLabel === "AD" && g.dc === ad && g.total === 12 && g.tier === CC.baseTier(12, ad) && g.tier === 1 && K.text(msg.content).includes(`vs AD ${ad}`), g);
const quick = K.actor("Goblin Sneak"); await quick.update({ "system.attributes.instinct": 4 }); K.place(quick, 1, 1);
const q = await onto(quick);
check("so for a goblin whose Instinct DC (15) isn't the same number as its Armor Defense (hand-made data)", q.dcLabel === "AD" && q.dc === ad, q);
note(`The Goblin Sneak's Armor Defense and Instinct DC are both ${ad}: at the table only "AD" on the card tells them apart.`);
done();
