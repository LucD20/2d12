// foundry/to-test.md, chain-order (v0.0.783): "The order: drag, arrows, remove, target again". (Do / Expect: see foundry/to-test.md.)
import { check, needsEyes, done, chainSetup } from "./_chain2.mjs";
const { K, CR, CC, ch, card } = await chainSetup(["Orc Warrior", "Goblin Sneak", "Ogre Chieftain"], { kind: "roll" });
const OS = await K.mod("orderstack");
const names = c => c.order.map(i => c.rows.find(r => r.i === i).name).join(", ");
let c = OS.setOrder(ch, [2, 0, 1]);
check("the Ogre Chieftain dragged to the top", names(c) === "Ogre Chieftain, Orc Warrior, Goblin Sneak", names(c));
c = OS.moveRow(c, 2, 1);
check("moved down one with its arrow", names(c) === "Orc Warrior, Ogre Chieftain, Goblin Sneak", names(c));
c = CR.removeLink(c, 0);
check("the Orc Warrior removed with its cross", names(c) === "Ogre Chieftain, Goblin Sneak", names(c));
c = CR.retargetChain(c, [...ch.rows].sort((a, b) => b.i - a.i).map(r => ({ uuid: r.uuid, actorUuid: r.actorUuid, name: r.name })));
check("targeted again: the Orc Warrior comes back last", names(c).endsWith("Orc Warrior") && c.order.length === 3, names(c));
const pv = CC.viewOf({ gm: false });
const asPlayer = card(c, pv);
check('a player who doesn\'t own its user sees no handles and "… sets the order, then begins."', /sets the order, then begins\./.test(asPlayer) && !/Begin\b(?! )/.test(asPlayer.replace(/then begins/, "")), asPlayer.slice(-160));
needsEyes("The drag, the arrows and the crosses on the card, the numbers following, and every screen seeing the same order.");
done();
