// foundry/to-test.md, n868-oa-stand (v0.0.868, Rev 1): "Opportunity Attack on Stand". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const th = K.actor("Thaugrim (level 1)"), oa = K.own(th, "Opportunity Attack", "action");
const also = oa.system.trigger.also ?? [];
check("it also answers an enemy's Stand (actionUse, action:name:stand, user:enemy), not an ally's", also.some(a => a.moment === "actionUse" && a.when.includes("user:enemy") && a.when.includes("action:name:stand")), also);
check("used, it makes a 0 AP Basic Attack against the target (its button)", /@Use\[Basic Attack\|ap:0/.test(oa.system.versions[0].effects));
needsEyes("The Reactions message before the Orc stands, and its Basic Attack button hitting the Orc.");
done();
