// foundry/to-test.md, dsn-effects-wait (v0.0.756, Rev 2): "Blood Bloom with Dice So Nice". (Do / Expect: see foundry/to-test.md.)
import { needsEyes, done } from "./_kit.mjs";
// Nothing here can be checked headless: the test is about the Dice So Nice module's 3D dice and when the Effects appear after they land.
needsEyes("With Dice So Nice on: no dice on use, the Save rolling only its dice with the Effects after they land, the damage dice only on Damage.");
needsEyes("A Vulnerable target's \"Their Saves\" and the Save card's sum reading \"Vulnerable ▼N\" once.");
done();
