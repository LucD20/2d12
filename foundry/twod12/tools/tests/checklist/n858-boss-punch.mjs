// foundry/to-test.md, n858-boss-punch (v0.0.880, Rev 2): "Boss Punch: its Boons, on its own". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const FA = await K.mod("facts"), RQ = await K.mod("rulequery");
const bp = K.item("Boss Punch", "actions");
check("its Tier 1 text gives 1 Boon on the next [Strike] against the target, by a @Boon button (v0.1.55)", /@Boon\[1\|traits:strike\|vs:target\]/.test(bp.system.versions[0].x1), bp.system.versions[0].x1.slice(0, 200));
needsEyes("The Boon landing on Tobin by itself when the punch's damage lands, aimed at the punched orc; the Basic Attacks with and without its Boons; the chip aiming at the card's target.");
done();
