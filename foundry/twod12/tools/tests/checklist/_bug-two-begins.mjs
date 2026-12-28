// bugs-F.md, for Lucas to decide: the GM and the player press Begin in the same instant. Each client reads the card before the other's write has come
// (chainrun.mjs act: cur is -1 on both), so each walks the chain and the player gets two windows for the first creature. Not a test of the list (its
// name begins with _); red until one client alone may begin.
//   node foundry/twod12/tools/tests/checklist/_bug-two-begins.mjs
import { check, done } from "./_kit.mjs";
import { tumbleChain, openWindows, pause } from "./_x-f-chain.mjs";
const T = await tumbleChain();
await Promise.all([T.gm((K, X) => X.press("begin")), T.tobin((K, X) => X.press("begin"))]); await pause(900);
const open = await openWindows(T);
check("Begin pressed by the GM and by the player at once opens one window", Object.values(open).flat().length === 1, open);
await T.stop(); done();
