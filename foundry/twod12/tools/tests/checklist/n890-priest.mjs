// foundry/to-test.md, n890-priest (v0.0.891): "The Ash Priest: Censer Smoke and Feed the Pyre".
// Do: In combat, have an Ash Priest use Censer Smoke on a 1 Burst holding Thaugrim (level 1), Tirza (level 1) and an Ash Acolyte. Then have Durnik
// Hearthguard (level 1) take that Acolyte Down.
// Expect: Only Thaugrim and Tirza make the Save (the Acolyte, Resistance Fire 2, is left out by itself; the Priest's Action sheet, Area part, shows
// "Only a creature that has no Fire Resistance or Immunity"). Censer Smoke asks Body Saves against DC 14 with no attack roll: a Tier 1 gives Dazed
// 1 (an AP lost) and Half-Blinded (EoT), a Tier 2 Half-Blinded (EoT), and nobody takes damage. When the Acolyte goes Down, Feed the Pyre is offered;
// used, Durnik is Daunted of the priest for 1 round (v0.0.894, was EoT) with no roll, and his Rolls take 1 Bane while he sees the priest, his next turn too.
import { ash, check, needsEyes, done } from "./_ash.mjs";
const K = await ash();
const RQ = await K.mod("rulequery"), FR = await K.mod("fxrules");
const pr = K.actor("Ash Priest"), th = K.actor("Thaugrim (level 1)"), tz = K.actor("Tirza (level 1)"), aco = K.actor("Ash Acolyte");
const cs = K.own(pr, "Censer Smoke", "action"), area = cs.system.areaCfg, when = area.when ?? [];
const inn = [th, tz, aco].map(a => [a.name, RQ.areaTargetFits(when, a)]);
check("in the 1 Burst only Thaugrim and Tirza are kept; the Acolyte (Resistance Fire 2) is left out (rulequery.mjs areaTargetFits)", area.shape === "burst" && area.size === 1 && inn[0][1] && inn[1][1] && !inn[2][1], inn);
check('the Area part\'s sentence: "Only a creature that has no Fire Resistance or Immunity"', /^Only a creature (that )?has no Fire Resistance or Immunity\.$/.test(FR.areaWhenSentence(when)), FR.areaWhenSentence(when));
const v = cs.system.versions[0], card = await K.card(pr, "Censer Smoke");
check("Censer Smoke is a [Power] Save with no attack roll, its card asks a Body Save, and the Priest's Power Save DC is 14", cs.system.traits.has("save") && cs.system.traits.has("power") && !cs.system.traits.has("strike") && /Save Body/.test(card) && pr.system.saveDC?.power === 14, { card: card.slice(300, 600), saveDC: pr.system.saveDC });
check("Tier 1: Dazed 1 and Half-Blinded (EoT); Tier 2: Half-Blinded (EoT); no Tier deals damage", /dazed\|value:1/.test(v.x1) && /half-blinded\|eot/.test(v.x1) && /half-blinded\|eot/.test(v.x2) && !/dazed/.test(v.x2) && !v.t1.length && !v.t2.length && !v.t3.length, { x1: v.x1, x2: v.x2 });
const fp = K.own(pr, "Feed the Pyre", "action");
const w = fp.system.trigger?.when ?? [];
check("Feed the Pyre is offered when an Ashbound ally goes Down, and answers the one who downed it", fp.system.reaction && fp.system.trigger.moment === "stateChange" && ["target:ally", "target:tag:ashbound", "target:becomes:down"].every(t => w.includes(t)) && fp.system.reactsTo === "user", fp.system);
check("used, it makes no roll and makes him Daunted of the priest (1 round; v0.0.894, was EoT)", fp.system.versions[0].noTiers && /@Condition\[daunted\|rounds:1\]/.test(fp.system.versions[0].after ?? ""), fp.system.versions[0]);
const du = K.actor("Durnik Hearthguard (level 1)");
await K.give(du, "Daunted", { rounds: 1, origin: pr });
const dfx = du.effects.find(e => e.name.startsWith("Daunted")), rules = dfx ? RQ.effectRules(dfx) : [];
check("Daunted on Durnik, from the priest, 1 round: 1 Bane on his rolls, only while he sees the priest (its rule's terms)", !!dfx && dfx.origin === pr.uuid && Number(dfx.flags.twod12.duration.rounds) === 1 && rules.some(r => r.ruleType === "rolls" && r.boonsAndBanes?.banes === 1 && r.when?.includes("self:sees:origin")), { origin: dfx?.origin, duration: dfx?.flags?.twod12?.duration, rules });
needsEyes("That the Reactions message offers Feed the Pyre when the Acolyte goes Down, and that his next roll's window shows the 1 Bane while he sees the priest.");
needsEyes("Dazed 1 taking an AP at his turn's start (combat bar).");
done();
