// foundry/to-test.md, n886-strained (v0.0.886): "Strained is Speed −1".
// Do: When Thaugrim (level 1) becomes Strained, read his Speed on the sheet and his Advance; then Hinder him too.
// Expect: His Speed is 1 lower than before (not 2); the state's text reads "Speed is lowered by 1". Hindered as well: the lower of Speed − 1
// and half his Speed.
import { kit, check, needsEyes, done, src } from "./_kit.mjs";
const K = await kit();
const t = K.actor("Thaugrim (level 1)");
const before = t.system.moveSpeed;
check("Thaugrim starts at his folk's Speed, not Strained", before === t.system.speed && before > 2 && !t.system.strained, { before, speed: t.system.speed });
// Strained: his Resolve damage reaches his Resolve (data.mjs deriveHealth)
await t.update({ "system.damage.mindLethal": t.system.mdt });
check("Resolve damage at his Resolve makes him Strained", t.system.strained === true, { mindDamage: t.system.mindDamage, mdt: t.system.mdt });
check("Strained: his Speed is 1 lower (not 2)", t.system.moveSpeed === before - 1, { before, now: t.system.moveSpeed });
// the Advance he would use: its Speed for that use (speedmods.mjs speedFor), the number the movement bar starts from
const SM = await K.mod("speedmods");
const RQ = await K.mod("rulequery");
const adv = K.own(t, "Advance", "action");
const forAdvance = SM.speedFor(t, RQ.useFacts(t, [...(adv.system.traits ?? [])], { name: adv.name, basicKey: adv.getFlag("twod12", "basic") ?? "advance" }));
check("his Advance moves that Speed", !!adv && forAdvance === before - 1, { forAdvance });
// the state's text, where the sheets write it
const texts = ["module/actor-sheets.mjs", "module/pcsheet.mjs"].map(f => [f, /Strained[^\n]*Speed is lowered by 1/.test(src(f)), /Strained[^\n]*lowered by 2/.test(src(f))]);
check('the sheets\' Strained text reads "Speed is lowered by 1" (and nowhere "by 2")', texts.every(([, one, two]) => one && !two), texts);
// Hindered as well: the lower of Speed − 1 and half his Speed
await K.give(t, "Hindered", { rounds: 1 });
const half = Math.floor(before / 2), want = Math.min(before - 1, half);
check(`Hindered too: the lower of Speed − 1 (${before - 1}) and half his Speed (${half})`, t.system.moveSpeed === want, { now: t.system.moveSpeed, want });
needsEyes("That the sheet's Speed box and the HUD's Advance line show the new number (the numbers themselves are checked).");
done();
