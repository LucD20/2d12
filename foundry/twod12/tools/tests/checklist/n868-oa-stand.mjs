// foundry/to-test.md, n868-oa-stand (v0.0.868, Rev 1): "Opportunity Attack on Stand". Lucas, 2026-12-30: it no longer answers a Stand, and adds no [Mod].
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const th = K.actor("Thaugrim (level 1)");
await K.learn(th, "Opportunity Attack");   // a Talent he no longer starts with
const oa = K.own(th, "Opportunity Attack", "action");
const also = oa.system.trigger.also ?? [];
check("it answers no Stand", !also.some(a => JSON.stringify(a).includes("action:name:stand")), also);
check("used, it makes a 0 AP Basic Attack against the target (its button), without [Mod]", /@Use\[Basic Attack\|ap:0\|mod:no/.test(oa.system.versions[0].effects));
needsEyes("Its Basic Attack button hitting the Orc.");
done();
