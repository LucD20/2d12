// foundry/to-test.md, n875-weapon-infusion (v0.0.881, Rev 1): "Weapon Infusion's Reach and Thrown forms".
// Do: When Ragde (level 1) has the Fire Gate open, use Weapon Infusion, pick Reach, then Elemental Blast; next turn, Weapon Infusion Thrown, then
// Elemental Blast with the Earth Gate.
// Expect: Reach: the HUD line and the Blast card read Distance 2 sq. and [Melee], not [Ranged]; the card has the line "Weapon Infusion (Reach):
// Distance 2 sq., [Melee] instead of [Ranged]."; the Effect is gone once the Blast is rolled. Thrown: the Earth Blast reads 4 / 8 / 12 sq. and its
// card has a "Weapon Infusion (Thrown): it can have a Distance of 4 / 8 / 12 sq.; on a Tier 3, the target is Pushed 1." line with a Push button; that Effect
// ends when Ragde starts his next Action.
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const r = K.actor("Ragde (level 1)");
await K.learn(r, "Weapon Infusion");   // v0.0.937: not one of its spells or Talents any more
const wi = K.own(r, "Weapon Infusion", "action");
const reach = K.byUuid(K.version(r, "Weapon Infusion", "Reach").fx.all[0].uuid), thrown = K.byUuid(K.version(r, "Weapon Infusion", "Thrown").fx.all[0].uuid);
const rr = reach.system.rules, tr = thrown.system.rules;
check("Reach: the next [Power, Strike] Action gets Distance 2, gains [Melee] and loses [Ranged]", rr.some(x => x.what === "distance" && x.setTo === "2") && rr.some(x => x.what === "traits" && x.gains?.includes("melee") && x.loses?.includes("ranged")) && rr.every(x => ["action:trait:power", "action:trait:strike"].every(t => x.when.includes(t))), rr);
check('Reach\'s card line: "Weapon Infusion (Reach): Distance 2 sq., [Melee] instead of [Ranged]."', rr.some(x => x.what === "actionLine" && x.line === "Weapon Infusion (Reach): Distance 2 sq., [Melee] instead of [Ranged]."));
check("Reach ends when he uses the next such Action (the roll)", !!reach.system.ends?.theyUseAction && !reach.system.ends.theyUseAction.lastsThroughIt, reach.system.ends);
check("Thrown: it can have a Distance of 4 / 8 / 12 sq., the player chooses", tr.some(x => x.what === "distance" && x.setTo === "4/8/12" && x.optional && !x.ifShorter));
const tl = tr.find(x => x.what === "actionLine")?.line ?? "";
check("Thrown's card line with a Push 1 button", /^Weapon Infusion \(Thrown\): it can have a Distance of 4 \/ 8 \/ 12 sq\., \[Ranged\] instead of \[Melee\]; on a Tier 3, the target is @Move\[pushed\|distance:1\]\{Pushed 1\}\.$/.test(tl), tl);
check("Thrown lasts through that Action and ends at his next one (or the turn's end)", reach.system.ends.duration.until === "endOfTurn" && thrown.system.ends?.theyUseAction?.lastsThroughIt === true, thrown.system.ends);
const AC = await K.mod("actioncard");
await K.put(r, reach, r);
const blast = K.text(await AC.buildSoloCard(K.own(r, "Elemental Blast (Fire)"), { actor: r }));
check("with Reach on, the Blast's card carries the line \"Weapon Infusion (Reach): Distance 2 sq., [Melee] instead of [Ranged].\"", /Weapon Infusion \(Reach\):? Distance 2 sq\., \[Melee\] instead of \[Ranged\]\./.test(blast), blast.slice(0, 500));
needsEyes("The Blast's own Distance and trait chips reading 2 sq. and [Melee] once a Gate's Mode is picked (the card built here shows the line but no Mode).");
needsEyes("That the Effect is removed once the Blast is rolled, and Thrown at his next Action (the use path).");
done();
