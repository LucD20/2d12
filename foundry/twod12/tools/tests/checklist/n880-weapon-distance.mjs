// foundry/to-test.md, n880-weapon-distance (v0.0.880): ""Weapon (1 sq.)"".
// Do: When Aveline (level 1) looks at Raven's Beak and her Basic Attack on her sheet, her HUD and their chat cards.
// Expect: Each reads "Weapon (1 sq.)" (the wielded weapon's reach); with no weapon wielded, "Weapon".
import { check, needsEyes, done } from "./_kit.mjs";
import { chainKit, arm, setMastery, actionOf } from "./_kit-chain.mjs";
const K = await chainKit();
const AC = await K.mod("actioncard");
const ave = K.actor("Aveline (level 1)");
const { weapon } = await arm(K, ave, "Mattock");
await setMastery(K, ave, weapon, 10);
const CM = await K.mod("cardmodel"), CFG = await K.mod("config");
const read = async n => K.text(await AC.buildSoloCard(actionOf(ave, n), { actor: ave }));
const beak = await read("Raven's Beak");
check('with the Mattock wielded, Raven\'s Beak\'s card reads "Weapon (1 sq.)" (it is linked to the Mattock)', /Weapon \(1 sq\.\)/.test(beak), beak.slice(0, 300));
const ba = actionOf(ave, "Basic Attack");
check('her Basic Attack made with the held Mattock (as the sheet\'s row and the chat card pick it) reads "Weapon (1 sq.)" (cardmodel.mjs, config.mjs distanceText)', CM.cardModel(ba, { actor: ave, weapon }).grid.distance === "Weapon (1 sq.)" && CFG.distanceText(ba.system, weapon) === "Weapon (1 sq.)");
const opened = K.text(await AC.buildActionCard(ba, { actor: ave }));
check('her Basic Attack\'s opened card (actioncard.mjs buildActionCard, the card a sheet or HUD line opens) reads "Weapon (1 sq.)" too', /Weapon \(1 sq\.\)/.test(opened), { distance: opened.match(/Distance:[^\n]{0,24}/)?.[0], why: "buildActionCard looks only at the Action's linked weaponId; the Basic Attack has none, so no weapon reaches distanceText" });
// v0.1.66: a [Melee] Action never reads a held ranged weapon's range
const tr0 = ba.system.traits;
for (const w of ave.itemTypes.weapon) await w.update({ "system.wielded": false });
const { weapon: bow } = await arm(K, ave, "Hunting Bow");
ba.system.traits = new Set([...tr0, "melee"]);
const meleeCard = K.text(await AC.buildActionCard(ba, { actor: ave }));
ba.system.traits = new Set([...tr0, "ranged"]);
const rangedCard = K.text(await AC.buildActionCard(ba, { actor: ave }));
ba.system.traits = tr0;
check("holding a Hunting Bow: a [Melee] Action doesn't read its range, a [Ranged] one does", !/\d+ \/ \d+/.test(meleeCard.match(/Distance:[^\n]{0,40}/)?.[0] ?? "") && /Weapon \(\d+ \/ \d+/.test(rangedCard), [meleeCard.match(/Distance:[^\n]{0,40}/)?.[0], rangedCard.match(/Distance:[^\n]{0,40}/)?.[0]]);
for (const w of ave.itemTypes.weapon) await w.update({ "system.wielded": false });
check('with no weapon wielded: "Weapon"', CFG.distanceText(ba.system, null) === "Weapon");
needsEyes("The same words on her sheet's rows, her HUD lines and the posted chat cards (the card text built here is the shared card model's).");
done();
