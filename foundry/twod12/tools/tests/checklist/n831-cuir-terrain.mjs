// foundry/to-test.md, n831-cuir-terrain (v0.0.831): "Cuir Bouilli's Evade pays for Difficult Terrain after its first square". (Do / Expect: see foundry/to-test.md.)
import { mv, check, needsEyes, done } from "./_mv.mjs";
const { MR, MP } = await mv();
const dt = { zone: true };
check("Cuir Bouilli's Evade: the first square of Difficult Terrain costs 1 (no extra), the second 2 (moverules.mjs enterCostOf, first / firstFree)", MR.enterCostOf({ evading: true, first: true, firstFree: true }, dt) === 0 && MR.enterCostOf({ evading: true, first: true, firstFree: false }, dt) === 1);
check("a Zone's Difficult Terrain counts like a region (it no longer costs her nothing)", MR.squareHard({}, dt).terrain === true);
const r = MP.spendState({ evadeMove: 1 }, { cost: 2, walk: 5 });
check("with 1 Evade square left, the second (2) can't be paid by the Evade alone", r.useEvade === 1 && (r.spent > 0 || r.short), r);
needsEyes("The refusal message \"Evade has 1 square left\" and the ruler and the Evade's bar agreeing on the live map.");
done();
