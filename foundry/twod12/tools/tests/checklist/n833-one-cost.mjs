// foundry/to-test.md, n833-one-cost (v0.0.833): "The ruler, the area and the counter agree". (Do / Expect: see foundry/to-test.md.)
import { mv, check, needsEyes, done } from "./_mv.mjs";
const { MR } = await mv();
const ford = { region: true }, ally = { creatures: [{ way: "dt" }] };
check("one rule for the ruler and the area: the ford costs 1 more a square (stepCostOf 2, enterCostOf +1)", MR.stepCostOf({}, ford, 1, 2) === 2 && MR.enterCostOf({}, ford) === 1);
check("4 squares with 2 in the ford: 6", [{}, ford, ford, {}].reduce((s, sq) => s + MR.stepCostOf({}, sq, 1, sq.region ? 2 : 1), 0) === 6);
check("an Evade pays nothing for Sylwen's square (an ally's) and can't enter the ford", MR.enterCostOf({ evading: true }, ally) === 0 && MR.enterCostOf({ evading: true }, ford) === Infinity);
check("a Large mover's step through the ford also costs 1 more, once (one square's facts, however many it covers)", MR.stepCostOf({}, { region: true, zone: true }, 1, 4) === 2);
needsEyes("On the live map, the ruler's number, the edge of the drawn area and the bar's squares being the same for Aveline, her Evade and the Ogre Chieftain.");
done();
