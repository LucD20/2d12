// foundry/tested-by-code.md, n1034-tumble-stop (v0.1.24): Tumble's chain stops on a Tier 1. module/basic.mjs toItem left its chainStops out of every
// creature's Basic Actions, so it never stopped (test-reset/bugs-F.md, 2).
import { check, done } from "./_kit.mjs";
import { tumbleChain, rollThere, openWindows, cardOn, pause } from "./_x-f-chain.mjs";
const T = await tumbleChain();
check("the card says that a Tier 1 stops it", /stops on a Tier 1/i.test((await cardOn(T, "gm")).rule), (await cardOn(T, "gm")).rule);
await T.tobin((K, X) => X.press("begin")); await rollThere(T, "tobin", [1, 2]);
const c = await cardOn(T, "gm", x => /T1/.test(x.rows[0].words)); await pause(300);
check("a Tier 1 against the Orc Warrior ends the chain: no window against the next creature", /stopped at/.test(c.head) && !Object.keys(await openWindows(T)).length, { head: c.head, open: await openWindows(T) });
await T.stop(); done();
