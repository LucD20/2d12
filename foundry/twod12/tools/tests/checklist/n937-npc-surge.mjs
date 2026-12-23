// foundry/to-test.md, n937-npc-surge (v0.0.937): "An NPC that casts spells has Surge".
// Setup: Drop Fire Bolt (Actions compendium) on an Ash Priest, start a combat with it, Kaela (level 1) and an Orc Warrior.
// Do: Select the Ash Priest in round 1.  Expect: Its HUD shows Surge 1.
// Do: Play to round 2 and look again.  Expect: Surge 2.
// Do: Select the orc.  Expect: It shows no Surge.
import { magicKit, check, done } from "./_c-magic.mjs";
const K = await magicKit();
const G = await K.mod("grants");
const badge = html => /class="h3-surge"[\s\S]*?<span class="v"><b>(\d+)<\/b>/.exec(html)?.[1] ?? "";
const pri = K.actor("Ash Priest"), ka = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior");
[pri, ka, orc].forEach((a, i) => K.place(a, 3 + 3 * i, 5));
await G.handleDrop(pri, K.item("Fire Bolt", "actions"));
check("Fire Bolt dropped on the Ash Priest is its own (grants.mjs handleDrop, the sheet's drop)", !!K.own(pri, "Fire Bolt", "action"));
const c = await K.fight(pri, ka, orc);
const r1 = await K.hud(pri);
check("round 1: the Ash Priest's HUD shows Surge 1 (hud.mjs renderHud's HTML)", K.text(r1).includes("Ash Priest") && badge(r1) === "1", K.text(r1).slice(0, 200));
const o1 = await K.hud(orc);
check("the orc's HUD shows no Surge", K.text(o1).includes("Orc Warrior") && !/surge/i.test(o1), K.text(o1).slice(0, 200));
await K.round(c, 2);
const r2 = await K.hud(pri);
check("round 2 (escalation.mjs's own updateCombat hook): Surge 2", badge(r2) === "2", K.text(r2).slice(0, 200));
const o2 = await K.hud(orc);
check("the orc's still shows none", K.text(o2).includes("Orc Warrior") && !/surge/i.test(o2), K.text(o2).slice(0, 200));
done();
