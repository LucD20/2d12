// foundry/to-test.md, chain-save-crit (v0.0.785, Rev 1): "A Critical Save stops it, then the card folds". (Do / Expect: see foundry/to-test.md.)
import { check, needsEyes, done, chainSetup } from "./_chain2.mjs";
const { CR, ch, card } = await chainSetup(["Aveline (level 1)", "Durgan (level 1)", "Sylwen (level 1)"], { stops: ["roll:critical"] });
let c = CR.beginChain(ch, 0, "gm");
c = CR.linkDone(c, 0, { tier: 2, total: 15, dc: 14 });
c = CR.linkDone(c, 1, { tier: 3, total: 21, dc: 1, crit: true }, true);
const t = card(c);
check('the head says "stopped at link 2" (chatcards.mjs chainParts)', /stopped at link 2/.test(t), t.slice(0, 200));
check("Durgan's row stops, Sylwen's is \"Not reached\"", c.rows[1].state === "stop" && c.rows[2].state === "left" && /Not reached/.test(t));
check("the last line: \"The chain stops: Durgan's Save is a Tier 3, a Critical.\"", /The chain stops: Durgan \(level 1\)'s Save is a Tier 3, a Critical\./.test(t), t.slice(-200));
check('the Encounter Log\'s words: "2 of 3, stopped at Durgan" (chainrun.mjs chainOutcome)', CR.chainOutcome(c) === "2 of 3, stopped at Durgan (level 1)", CR.chainOutcome(c));
needsEyes("The gold Critical pill and \"Stops\" on Durgan's row, and the card folding to its head and chips once every damage is applied.");
done();
