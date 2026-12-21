// foundry/to-test.md, chain-begin (v0.0.783): "Begin: one window a creature, in order". (Do / Expect: see foundry/to-test.md.)
import { check, needsEyes, done, chainSetup } from "./_chain2.mjs";
const { CR, ch } = await chainSetup(["Orc Warrior", "Goblin Sneak", "Ogre Chieftain"], { kind: "roll", chips: [{ attr: "appeal", label: "Appeal", src: "" }] });
let c = CR.beginChain(ch, 0, "u1");
check('one link at a time: "link 1 of 3", then "link 2 of 3" (chainrun.mjs linkWords)', CR.linkWords(c, c.cur) === "link 1 of 3" && CR.linkWords(c = CR.linkDone(c, c.cur, { tier: 2, total: 16, dc: 13 }), c.cur) === "link 2 of 3");
check("each against that creature's Appeal (the chip chosen once at Begin)", c.attr === "appeal");
check("the order can't change once begun, and Begin can't run twice", CR.removeLink(c, 2) === c && CR.beginChain(c, 0) === c);
needsEyes("The windows one after another on the player's screen, the Orc Warrior's 1 Bane from its Effect, each roll's card with the chain card moving under it.");
done();
