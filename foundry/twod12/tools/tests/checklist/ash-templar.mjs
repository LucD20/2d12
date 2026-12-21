// foundry/to-test.md, ash-templar (v0.0.836): "Ash Templar" (a playtest item).
// Do: When the Ash Templar uses Brand of Dread, Call of the Pyre and Pyre Burst, and when a PC's Strike damages an Acolyte within 2 squares of it.
// Expect: Brand of Dread rolls Arms vs. Armor Defense and deals [R] Slash; Call of the Pyre's Pulled button on a Tier 2 or 3; Pyre Burst's 1
// Emanation asks each creature's Instinct Save; Shield the Faithful is offered (Advance 2, then a Basic attack).
import { ash, check, needsEyes, stale, done } from "./_ash.mjs";
const K = await ash();
const tem = K.actor("Ash Templar"), AC = await K.mod("actioncard");
const bd = K.own(tem, "Brand of Dread", "action"), bdCard = K.text(await AC.buildSoloCard(bd, { actor: tem }));
check("Brand of Dread rolls Arms against Armor Defense", bd.system.traits.has("arms") && /Arms/.test(bdCard) && /Armor Defense|\bAD\b/.test(bdCard), bdCard.slice(0, 400));
check("it deals [R] Slash", [...bd.system.versions[0].t2, ...bd.system.versions[0].t3].every(p => p.pool === "M" && p.subtype === "Sl"));
const cp = K.own(tem, "Call of the Pyre", "action").system.versions[0];
check("Call of the Pyre has a Pulled button on Tiers 2 and 3, none on Tier 1", /@Move\[pulled/.test(cp.x2) && /@Move\[pulled/.test(cp.x3) && !/@Move/.test(cp.x1), { x1: cp.x1, x2: cp.x2, x3: cp.x3 });
const pb = K.own(tem, "Pyre Burst", "action");
check("Pyre Burst: a 1 Emanation Save against Instinct", pb.system.traits.has("save") && pb.system.areaCfg.shape === "emanation" && pb.system.areaCfg.size === 1 && pb.system.vs === "instinct", { area: pb.system.areaCfg, vs: pb.system.vs });
const sf = K.own(tem, "Shield the Faithful", "action");
check("Shield the Faithful is offered when a PC's Strike damages an Ashbound ally within 2 squares", sf.system.reaction && sf.system.trigger.moment === "damage" && sf.system.trigger.when.includes("target:tag:ashbound"), sf.system.trigger);
if (sf.system.heldDamage === "shareHalf") stale("\"(Advance 2, then a Basic attack)\": since v0.0.892 Shield the Faithful splits the damage, the templar taking the rounded-up half (test n892-templar).");
needsEyes("The Save windows (one Instinct Save for each creature in the Emanation) and the Reactions message offering Shield the Faithful.");
done();
