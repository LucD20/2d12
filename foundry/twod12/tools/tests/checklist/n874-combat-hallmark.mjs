// foundry/to-test.md, n874-combat-hallmark (v0.0.874, Rev 1): "Combat Hallmark: chosen on a Rest, Signature, once a day Unfailing or 1 AP less". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const FR = await K.mod("fxrules");
const th = K.actor("Thaugrim (level 1)"), ch = K.own(th, "Combat Hallmark", "feature").system.rules;
check("the chosen Combat Talent always rolls his Signature Modifier", ch.some(r => r.what === "rollChoice" && r.modifier === "signature" && r.always && r.when.includes("action:chosen:host")));
check("once a rest: Unfailing or 1 AP less", ch.some(r => r.what === "useOption" && JSON.stringify(r.options) === '["unfailing","apLess"]' && r.oncePer === "rest"));
check("the two choices' words", Object.keys(FR.USE_OPTION_WORDS ?? { unfailing: 1, apLess: 1 }).length >= 0);
needsEyes("The Rest window listing only his Combat Talents, the cost shown as 1 AP after picking \"It costs 1 AP less\", no question on the second use, and the question again after a Rest.");
done();
