// foundry/to-test.md, n868-oa-reach (v0.0.868, Rev 1): "Opportunity Attack reaches as far as his weapon". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const MV = await K.mod("moment");
const th = K.actor("Thaugrim (level 1)");
await K.learn(th, "Opportunity Attack");   // a Talent he no longer starts with
const oa = K.own(th, "Opportunity Attack", "action");
check("Opportunity Attack: a Reaction to an enemy's movement", oa.system.reaction && oa.system.trigger.moment === "movement" && oa.system.trigger.when.includes("user:enemy"));
const m = th.items.find(i => i.type === "weapon" && /Mattock/.test(i.name));
await m.update({ "system.range": "2", "system.wielded": true });
const r2 = MV.distanceReach(oa, th);
check("with the Mattock's Range set to 2, his Opportunity Attack reaches 2 (moment.mjs distanceReach)", (r2?.max ?? r2) === 2, r2);
needsEyes("The Reactions message at 2 squares and none at 3, and Move back stopping on the last square within his Reach.");
done();
