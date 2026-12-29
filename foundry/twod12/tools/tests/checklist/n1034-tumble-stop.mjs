// foundry/tested-by-code.md, n1034-tumble-stop (v0.1.24): Tumble's chain stops on a Tier 1. module/basic.mjs toItem left its chainStops out of every
// creature's Basic Actions, so it never stopped (test-reset/bugs-F.md, 2).
import { check, done } from "./_kit.mjs";
import { tumbleChain, rollThere, openWindows, cardOn, pause } from "./_x-f-chain.mjs";
const T = await tumbleChain();
check("the card says that a Tier 1 stops it", /stops on a Tier 1/i.test((await cardOn(T, "gm")).rule), (await cardOn(T, "gm")).rule);
await T.tobin((K, X) => X.press("pick", null, 0)); await pause(250); await T.gm((K, X) => X.press("begin")); await rollThere(T, "tobin", [1, 2]);
const c = await cardOn(T, "gm", x => /T1/.test(x.rows[0].words)); await pause(300);
check("a Tier 1 against the Orc Warrior ends the chain: no window against the next creature", /stopped at/.test(c.head) && !Object.keys(await openWindows(T)).length, { head: c.head, open: await openWindows(T) });
const fixed = await T.gm(async (K, X) => { const B = await K.mod("basic"), old = { id: "t1", type: "action", getFlag: () => "tumble", system: { automation: B.BASIC_ACTIONS.tumble.automation ?? "", chainStops: [] } }; return B.ratingUpdates({ items: [old] }); });
check("a Tumble made before v0.1.24 gets its stop back in place, as the world opens", fixed.length === 1 && fixed[0]._id === "t1" && JSON.stringify(fixed[0]["system.chainStops"]) === '[{"atMost":["action:tier",1]}]', fixed);
await T.stop(); done();
