// foundry/to-test.md, loh-line-distance (v0.0.880, Rev 1): "Lay On Hands' straight line, capped by the Speed". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, src, done } from "./_rag.mjs";
const K = await rag();
const du = K.actor("Durgan (level 1)");
check("Durgan's Speed is 4", du.system.moveSpeed === 4, du.system.moveSpeed);
check('the bar\'s words: "Advance up to 4 squares in a straight line toward the target" (source text: sitframe.mjs builds "in a straight line toward …")', /in a straight line toward \$\{lineTo\}/.test(src("module/sitframe.mjs")));
needsEyes("The card's chip reading \"Advance 4\" and the straight-line bar's words with an ally 5 or more squares away, and the move stopping at 4.");
done();
