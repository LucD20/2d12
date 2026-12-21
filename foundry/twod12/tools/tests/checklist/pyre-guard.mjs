// foundry/to-test.md, pyre-guard (v0.0.836): "Pyre Guard" (a playtest item).
// Do: When a PC moves within 2 squares of the Pyre Guard, and when it uses Sweep the Legs on two PCs.
// Expect: Not One Step is offered and rolls Spear Thrust (Reach 2); Sweep the Legs hits up to two within Reach 2, Prone on a Tier 3.
import { ash, check, needsEyes, done } from "./_ash.mjs";
const K = await ash();
const pg = K.actor("Pyre Guard");
const nos = K.own(pg, "Not One Step", "action");
const w = nos?.system.trigger?.when ?? [];
check("Not One Step: a Reaction on an enemy's movement within 2 squares", nos?.system.reaction && nos.system.trigger.moment === "movement" && w.includes("user:enemy") && w.some(t => t?.atMost?.[0] === "user:distance" && t.atMost[1] === 2), nos?.system.trigger);
check("it uses Spear Thrust against the mover (its @Use button)", /@Use\[Spear Thrust/.test(nos?.system.versions[0].effects ?? ""), nos?.system.versions[0].effects);
const MV = await K.mod("moment");
const spear = K.own(pg, "Spear Thrust", "action"), reach = MV.distanceReach ? MV.distanceReach(spear, pg) : null;
const weapon = pg.itemTypes.weapon.find(x => x.system.wielded) ?? pg.itemTypes.weapon[0];
check("Spear Thrust reaches 2 (its Distance is its weapon's reach: the Spear; moment.mjs distanceReach)", spear?.system.distance === "reach" && /spear/i.test(weapon?.name ?? "") && (reach?.max ?? reach) === 2, { weapon: weapon?.name, range: weapon?.system?.range, reach });
const sw = K.own(pg, "Sweep the Legs", "action");
check("Sweep the Legs: a Strike at Reach, Prone on its Tier 3", sw?.system.distance === "reach" && /@Condition\[prone\]/.test(sw.system.versions[0].x3), sw?.system.versions[0].x3);
const card = sw ? K.text(await (await K.mod("actioncard")).buildSoloCard(sw, { actor: pg })) : "";
check("its card's Target says up to two creatures", /two/i.test(card), card.slice(0, 400));
needsEyes("That the Reactions message offers Not One Step when a PC moves within 2 squares, and that its button opens Spear Thrust at that PC.");
done();
