// foundry/to-test.md, heat-shimmer-damage (v0.0.788): "Heat Shimmer burns a creature that acts without moving".
// Do: When Ragde (level 1) places Heat Shimmer over a Goblin Sneak: on the goblin's turn it makes a Basic Attack, then Advances out of the area.
// Expect: The goblin has Shimmering Heat while inside; after the Basic Attack's card, a [V] 2 Fi damage card targets it (from Ragde); the Advance posts
// none, and the Effect goes when it leaves.
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const FA = await K.mod("facts");
const r = K.actor("Ragde (level 1)"), fx = K.fxOf(K.version(r, "Heat Shimmer"))[0];
const give = (fx.system.zone.inside ?? []).find(x => x.row === "givesEffect"), sh = K.byUuid(give?.effect?.uuid);
check("the Zone gives everyone inside Shimmering Heat (a Zone's givesEffect row: it goes when the creature leaves)", give?.affects === "everyone" && sh?.name === "Shimmering Heat", give);
const rule = (sh?.system?.rules ?? []).find(x => x.ruleType === "atMoment");
check("Shimmering Heat: [V] 2 Fi after an Action its bearer uses that didn't move it", rule?.moment === "actionUse" && rule.does === "damage" && rule.dice === "2" && rule.pool === "B" && rule.subtype === "Fi" && JSON.stringify(rule.when).includes('{"not":"action:moved-user"}'), rule);
needsEyes("The damage card after the goblin's Basic Attack (from Ragde) and none after its Advance, and the Effect leaving as it walks out (the live moment and the map).");
done();
