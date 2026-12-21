// foundry/to-test.md, n873-brutish-grip (v0.0.873, Rev 1): "Brutish Grip: Shove and Trip with both hands full, rolled with Signature". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const th = K.actor("Thaugrim (level 1)"), bg = K.own(th, "Brutish Grip", "feature").system.rules;
check("every weapon of his gains the shove and trip properties (so no hand is freed: no Release question)", ["shove", "trip"].every(p => bg.some(r => r.what === "weaponProperty" && r.weapons === "all" && r.gainsOrLoses === "gains" && r.property === p)));
check("Shove and Trip may roll his Signature Modifier", bg.some(r => r.what === "rollChoice" && r.modifier === "signature" && JSON.stringify(r.when).includes("action:name:shove") && JSON.stringify(r.when).includes("action:name:trip")));
needsEyes("Shove's buttons \"Roll · Body\" and \"Roll · Signature vs. Body\", Trip's also \"Signature vs. Instinct\", and no damage added by the Signature roll.");
done();
