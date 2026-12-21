// foundry/to-test.md, n862-living-stone (v0.0.880, Rev 1): "Living Stone's Interrupt".
// Do: With Ragde (level 1)'s Earth Gate on and his Reaction Point unspent, make an Orc Warrior Strike him for damage past his Guard; use Living Stone in
// the Reactions message. Then switch to the Fire Gate and let the orc Strike again.
// Expect: The first Strike waits for the offer; Use gives Ragde 4 Guard before the damage lands. With the Fire Gate on, no offer. If it isn't offered,
// paste the console line that starts [twod12 Reactions] damage: (it names what failed).
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const r = K.actor("Ragde (level 1)"), ls = K.own(r, "Living Stone"), w = ls.system.trigger?.when ?? [];
check("Living Stone is an Interrupt on a [Strike]'s damage to Ragde, only while Living Stone (Earth Gate) is on him", ls.system.reaction && ls.system.reactionKind === "interrupt" && ls.system.trigger.moment === "damage" && ["source:trait:strike", "target:is:self", "self:effect:living-stone-earth-gate"].every(t => w.includes(t)), ls.system.trigger);
check("used, it gives 4 Guard to Ragde (its after step)", /@Guard\[4\|self:yes\]/.test(ls.system.versions[0].after ?? ""), ls.system.versions[0].after);
const FA = await K.mod("facts"), RQ = await K.mod("rulequery");
const gate = m => K.byUuid(K.version(r, "Channel Elements", m).fx.all[0].uuid);
const term = () => FA.testWhen(["self:effect:living-stone-earth-gate"], RQ.standingFacts(r)).answer;
await K.put(r, gate("Earth Gate"), r); const on = term();
await K.put(r, gate("Fire Gate"), r); const off = term();
check("its Gate term holds with the Earth Gate and fails with the Fire Gate (facts.mjs on Ragde's own Effects)", on === "holds" && off === "fails", { on, off });
needsEyes("That the Strike waits for the Reactions message, and the Guard lands before the damage (the live damage moment).");
done();
