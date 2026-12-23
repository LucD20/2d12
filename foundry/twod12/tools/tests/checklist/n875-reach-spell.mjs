// foundry/to-test.md, n875-reach-spell (v0.0.881, Rev 1): "Reach Spell doubles the next Spell's Distance, then ends". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_witch2.mjs";
const K = await rag();
const t = K.actor("Tirza (level 1)");
await K.learn(t, "Mind Needle"); await K.learn(t, "Reach Spell");   // v0.0.937: not one of its spells or Talents any more
const fx = K.fxOf(K.version(t, "Reach Spell"))[0], rr = fx.system.rules;
check("Mind Needle's Distance is 8", K.own(t, "Mind Needle", "action").system.distance === "8");
check("Reach Spell: the next [Spell] Action's Distance times 2, with the line \"Reach Spell: its Distance is doubled.\"", rr.some(r => r.what === "distance" && r.times === 2 && r.when.includes("action:trait:spell")) && rr.some(r => r.line === "Reach Spell: its Distance is doubled."), rr);
check("it ends when that spell is used", fx.system.ends.theyUseAction?.when?.includes("action:trait:spell") && !fx.system.ends.theyUseAction.lastsThroughIt);
const AC = await K.mod("actioncard");
await K.put(t, fx, t);
const card = K.text(await AC.buildSoloCard(K.own(t, "Mind Needle", "action"), { actor: t }));
check("with it on, Mind Needle's card carries the line \"Reach Spell: its Distance is doubled.\"", /Reach Spell:? its Distance is doubled/.test(card), card.slice(0, 400));
needsEyes("The used card and the HUD line reading 16 sq. (the card built here shows no use's Distance), the out-of-range warning at 14 squares before and after and the Effect leaving once the roll is made.");
done();
