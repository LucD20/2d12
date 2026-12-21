// foundry/to-test.md, n885-ruler-dt (v0.0.885): "Difficult Terrain costs 1 more, once, on the ruler". (Do / Expect: see foundry/to-test.md.)
import { mv, check, needsEyes, done } from "./_mv.mjs";
const { MP, MR } = await mv();
check("the second diagonal (2) into the Line, which Foundry priced 4 (its x2): 3 (movepay.mjs hardStepCost)", MP.hardStepCost(2, 4, true) === 3);
check("a square where a plank region and the Line overlap (Foundry: x4 = 4): 2", MP.hardStepCost(1, 4, true) === 2);
check("the same through the mover's step cost (moverules.mjs stepCostOf: a Zone and a region on one square count once)", MR.stepCostOf({}, { zone: true, region: true }, 1, 4) === 2 && MR.stepCostOf({}, { zone: true }, 2, 4) === 3);
needsEyes("Foundry's ruler label and total on the live map matching the squares used (the Wolf dragged through Fault Line's Line and the planks).");
done();
