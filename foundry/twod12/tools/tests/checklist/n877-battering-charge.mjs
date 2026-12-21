// foundry/to-test.md, n877-battering-charge (v0.0.877): "Battering Charge: 2 squares, through Difficult Terrain, its Tier lines". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const th = K.actor("Thaugrim (level 1)"), bc = K.own(th, "Battering Charge (Fighter)", "feature").system.rules;
check("his Charge's line may be 2 squares and cross Difficult Terrain", bc.some(r => r.what === "chargeLine" && r.minSquares === 2 && r.throughDifficult && r.when.includes("action:name:charge")));
const via = r => r.when.includes("action:name:basic-attack") && r.when.includes("action:via:charge");
check('the Charge\'s Basic Attack gains "On Tier 2 or 3, the target is Pushed 1" with a button', bc.some(r => via(r) && r.line === "On Tier 2 or 3, the target is @Move[pushed|distance:1]{Pushed 1}."));
check('and, on a Bloodied target, "On Tier 3, the target is Prone"', bc.some(r => via(r) && r.cardLine === "bloodied" && /On Tier 3, the target is @Condition\[prone\]/.test(r.line)));
check("both only for the Basic Attack made through the Charge (not the HUD's own)", bc.filter(r => r.what === "actionLine").every(via));
check("nothing raises his Charge's distance (no +2)", !bc.some(r => /speed|distance/i.test(r.what ?? "") || r.stat === "speed"));
needsEyes("The picker accepting 2 squares and the line through an ally, and the lines on the Charge's Basic Attack card (and not on the HUD's).");
done();
