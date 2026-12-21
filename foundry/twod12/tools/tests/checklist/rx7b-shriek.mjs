// foundry/to-test.md, rx7b-shriek (v0.0.880, Rev 2): "Goblin Shriek needs Line of Effect to the one who downed its ally". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const M = await K.mod("moment");
const g = K.actor("Goblin Sneak"), gs = K.own(g, "Goblin Shriek", "action");
check("Goblin Shriek: a Reaction when a goblin ally goes Down, at the one who downed it, within 6", gs.system.reaction && ["target:ally", "target:tag:goblin", "target:becomes:down"].every(t => gs.system.trigger.when.includes(t)) && gs.system.reactsTo === "user" && gs.system.distance === "6", gs.system);
check("used, it makes the goblin use Jeer against the attacker (its button)", /@Use\[Jeer/.test(gs.system.versions[0].effects));
check('behind a wall: not offered, and the reason names Line of Effect (moment.mjs reactionSightWhy)', /no Line of Effect to Dave/.test(M.reactionSightWhy({ loeTarget: false, targetName: "Dave" })));
check("in the open it may be used whether or not the Sneak sees the fallen goblin (only the target, the attacker, is asked about)", M.reactionSightWhy({ loeTarget: true, seeTarget: "clear", seeSource: null }) === "");
needsEyes("The Reactions message offering it in the open and the chat line naming why behind the wall (the live map's Line of Effect).");
done();
