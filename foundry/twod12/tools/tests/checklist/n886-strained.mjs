// foundry/to-test.md, n886-strained (v0.0.886): "Bloodied is Speed −1, Strained costs Surge".
// Do: When Thaugrim (level 1) becomes Bloodied, read his Speed on the sheet and his Advance; then Hinder him too. Make Kaela Strained and read what Surge costs her.
// Expect: His Speed is 1 lower than before (not 2); the state's text reads "Speed is lowered by 1". Hindered as well: the lower of Speed − 1
// and half his Speed. Kaela's Fire Bolt costs 0 Surge, and 2 with a stretch of 1.
import { kit, check, needsEyes, done, src } from "./_kit.mjs";
const K = await kit();
const t = K.actor("Thaugrim (level 1)");
const before = t.system.moveSpeed;
// v0.0.978 (Lucas: "Only Bulky"): a Dwarf takes no Bulky penalty from his Field Harness
check("Thaugrim starts at his Speed (his folk's: Bulky doesn't apply to a Dwarf in his Field Harness), not Bloodied", before === t.system.speed && before > 2 && !t.system.bloodied, { before, speed: t.system.speed });
// Bloodied: his Vigor damage reaches his Vigor (data.mjs deriveHealth)
await t.update({ "system.damage.bodyLethal": t.system.bdt });
check("Vigor damage at his Vigor makes him Bloodied", t.system.bloodied === true, { bodyDamage: t.system.bodyDamage, bdt: t.system.bdt });
check("Bloodied: his Speed is 1 lower (not 2)", t.system.moveSpeed === before - 1, { before, now: t.system.moveSpeed });
// the Advance he would use: its Speed for that use (speedmods.mjs speedFor), the number the movement bar starts from
const SM = await K.mod("speedmods");
const RQ = await K.mod("rulequery");
const adv = K.own(t, "Advance", "action");
const forAdvance = SM.speedFor(t, RQ.useFacts(t, [...(adv.system.traits ?? [])], { name: adv.name, basicKey: adv.getFlag("twod12", "basic") ?? "advance" }));
check("his Advance moves that Speed", !!adv && forAdvance === before - 1, { forAdvance });
// the state's text, where the sheets write it
const texts = ["module/actor-sheets.mjs", "module/pcsheet.mjs"].map(f => [f, /Bloodied[^\n]*Speed is lowered by 1/.test(src(f)), /Bloodied[^\n]*lowered by 2/.test(src(f))]);
check('the sheets\' Bloodied text reads "Speed is lowered by 1" (and nowhere "by 2")', texts.every(([, one, two]) => one && !two), texts);
// Hindered as well: the lower of Speed − 1 and half his Speed
await K.give(t, "Hindered", { rounds: 1 });
// the book (Chapter 3, Changes to your Speed): a reduction and a halving don't stack, the lower applies; the halving is of the Speed before its reductions
const half = Math.floor(t.system.speed / 2), want = Math.min(before - 1, half);
check(`Hindered too: the lower of Speed − 1 (${before - 1}) and half his Speed (${half})`, t.system.moveSpeed === want, { now: t.system.moveSpeed, want });
const H = await K.mod("hooks"), kae = K.actor("Kaela (level 1)"), bolt = K.own(kae, "Fire Bolt", "action"), v = bolt.system.versions[0], cost = extra => { const c = H.effectiveSurge(kae, bolt, v, { extra }); return c.cost + extra; };
const calm = [cost(0), cost(1)];
await kae.update({ "system.damage.mindLethal": kae.system.mdt });
check("Kaela Strained: Fire Bolt still costs 0 Surge; with a stretch of 1 it costs 2 (1 before)", kae.system.strained && calm.join() === "0,1" && [cost(0), cost(1), cost(2)].join() === "0,2,3", { calm, now: [cost(0), cost(1), cost(2)] });
needsEyes("That the sheet's Speed box and the HUD's Advance line show the new number (the numbers themselves are checked).");
done();
