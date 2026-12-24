// foundry/tested-by-code.md, n984-npc-basic (v0.0.984): an NPC's Charge attacks with its own weapon (Lucas, 2026-12-24: "NPC's Charge is using their fist").
import { mapKit, check, done } from "./_a-map.mjs";
const K = await mapKit();
const F = await K.mod("freeuse"), W = await K.mod("weaponrange"), U = await K.mod("usage");
const orc = K.actor("Orc Warrior"), syl = K.actor("Sylwen (level 1)"); K.place(orc, 5, 5); K.place(syl, 6, 5);
const names = l => l.map(i => i.name).sort().join(", ");
check("asked for a Basic Attack, the orc has its axe and its javelin, never the Fists' card", names(F.actionsFor(orc, "Basic Attack")) === "Barbed Javelin, Hamstringing Axe", names(F.actionsFor(orc, "Basic Attack")));
const ways = W.chargeAttacks({ weapons: orc.itemTypes.weapon, npcAttacks: W.chargeNpcAttacks(orc), reach: 1 }), way = W.chargeUseWeapon(ways, ways[0]);
check("its Charge stops for the axe, its one Melee Basic attack", ways.length === 1 && ways[0].label === "Hamstringing Axe", ways);
check("and the Charge's Basic Attack is that axe", names(F.actionsFor(orc, "Basic Attack").filter(i => i.id === way.actionId)) === "Hamstringing Axe");
for (const n of K.raw.npcs.map(j => j.name)) {
  const a = K.actor(n), own = a.itemTypes.action.filter(i => i.system.basicAttack);
  if (own.length) check(`${n}: ${names(own)}`, names(F.actionsFor(a, "Basic Attack")) === names(own), names(F.actionsFor(a, "Basic Attack")));
}
const axe = orc.items.get(orc.itemTypes.action.find(i => i.name === "Hamstringing Axe").getFlag("twod12", "weaponId")), jav = orc.items.get(orc.itemTypes.action.find(i => i.name === "Barbed Javelin").getFlag("twod12", "weaponId"));
await axe.update({ "system.dropped": true, "system.wielded": false });
check("its axe dropped: the javelin only", names(F.actionsFor(orc, "Basic Attack")) === "Barbed Javelin", names(F.actionsFor(orc, "Basic Attack")));
await jav.update({ "system.dropped": true, "system.wielded": false });
check("both dropped: the Basic Attack card, its Fists", names(F.actionsFor(orc, "Basic Attack")) === "Basic Attack", names(F.actionsFor(orc, "Basic Attack")));
check("a granted Basic Attack is taken by its own too", U.grantMatches("Basic Attack", orc.itemTypes.action.find(i => i.name === "Hamstringing Axe")));
check("a PC's Basic Attack is its own card", names(F.actionsFor(syl, "Basic Attack")) === "Basic Attack", names(F.actionsFor(syl, "Basic Attack")));
done();
