// foundry/to-test.md, n865-judge-range (v0.0.865): "Judge reaches any enemy Durnik can see". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const du = K.actor("Durnik Hearthguard (level 1)"), j = K.own(du, "Judge", "action");
const card = await K.card(du, "Judge");
check('the card reads "Target: An enemy you can see" with no Distance', /Target:\s*An enemy you can see/.test(card) && !/Distance:/.test(card), card.slice(0, 400));
check("Judge has no Distance on the item", !j.system.distance);
needsEyes("Judging an enemy more than 10 squares away at the start of an encounter (the start list's pick of who he can see).");
done();
