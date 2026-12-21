// foundry/to-test.md, n841-ruler-counts (v0.0.841): "The ruler still counts Difficult Terrain". (Do / Expect: see foundry/to-test.md.)
import { mv, check, needsEyes, done } from "./_mv.mjs";
const { MR } = await mv();
const ally = { creatures: [{ way: "dt" }] };
const path = [{}, ally, {}].map(sq => MR.stepCostOf({}, sq, 1, 1)).reduce((a, b) => a + b, 0);
check("3 squares with Sylwen's (an ally's space) second: 4 (her square costs 1 more) (moverules.mjs stepCostOf)", path === 4, path);
needsEyes("The ruler's 4 before dropping, the bar taking 4, and game.twod12.rulerInfo()'s notification word (\"assigned\" or \"defined\") with no console error.");
done();
