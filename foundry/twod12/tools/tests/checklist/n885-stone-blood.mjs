// foundry/to-test.md, n885-stone-blood (v0.0.885): "Stone Blood gives its Guard by itself". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const th = K.actor("Thaugrim (level 1)"), sb = K.own(th, "Stone Blood", "action"), w = sb.system.trigger.when;
check("Stone Blood: a Reaction on a direct melee [Strike]'s damage to Thaugrim", sb.system.reaction && sb.system.trigger.moment === "damage" && ["source:trait:melee", "source:trait:strike", "source:direct", "target:is:self"].every(t => w.includes(t)), sb.system.trigger);
check("used, Guard 6 lands on him by itself (an after step on you, not a card button)", /^@Guard\[6\|self:yes\]$/.test(sb.system.versions[0].after ?? ""), sb.system.versions[0].after);
const sc = K.actor("Ash Templar").items.find(i => i.name === "Searing Cut");
check("the Templar's Searing Cut is a direct melee [Strike], so it triggers Stone Blood", ["melee", "strike"].every(t => sc.system.traits.has(t)));
needsEyes("The Reactions message offering Stone Blood and the Guard taking from that same hit (the live damage moment).");
done();
