// foundry/to-test.md, chain-gm (v0.0.783): "The player logged out: the GM rolls". (Do / Expect: see foundry/to-test.md.)
import { needsEyes, done } from "./_chain2.mjs";
// Nothing here can be checked headless: who gets each window depends on which players are logged in (Foundry's users and sockets).
needsEyes("With Tobin's player logged out, the GM gets every window, each against that creature's Instinct DC.");
done();
