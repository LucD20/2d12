// foundry/to-test.md, n858-boss-punch (v0.0.880, Rev 2): "Boss Punch: its Boons, on its own". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const FA = await K.mod("facts"), RQ = await K.mod("rulequery");
const bp = K.item("Boss Punch", "actions"), boon = K.item("Boss Punch (Boon)", "effects");
check("its Tier 1 text gives Boss Punch (Boon) through an @Effect button", /@Effect\[Compendium\.twod12\.effects\.Item\./.test(bp.system.versions[0].x1), bp.system.versions[0].x1.slice(0, 200));
const r = boon.system.rules[0];
check("Boss Punch (Boon): Boons on the next [Strike] only against the creature it is aimed at", r.nextRollOnly && r.boonsAndBanes?.boons === 1 && r.boonsAndBanes.timesValue && r.when.includes("action:trait:strike") && r.when.includes("target:is:aim"), r);
needsEyes("The Boon landing on Tobin by itself when the punch's damage lands, aimed at the punched orc; the Basic Attacks with and without its Boons; the chip aiming at the card's target.");
done();
