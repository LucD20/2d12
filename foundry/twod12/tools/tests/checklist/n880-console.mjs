// foundry/to-test.md, n880-console (v0.0.880): "Three console errors gone". (Do / Expect: see foundry/to-test.md.)
import { check, needsEyes, src, done } from "./_kit.mjs";
// The three errors come from Foundry's own documents (a deleted combatant's token, a Region behavior's form, a disposition change); headless
// there is no Foundry to raise them. What can be read is the code that guards them.
check('the Difficult Terrain area\'s behavior offers Affects: Everyone / Allies / Enemies (source text: fxrules.mjs AFFECTS)', /AFFECTS = \{ allies: "Allies", enemies: "Enemies", everyone: "Everyone" \}/.test(src("module/fxrules.mjs")));
needsEyes("No \"turn log … does not exist in the EmbeddedCollection\", \"targets: 0 is not a valid choice\" or \"Cannot use 'in' operator to search for 'turn'\" in the console when doing the three steps.");
done();
