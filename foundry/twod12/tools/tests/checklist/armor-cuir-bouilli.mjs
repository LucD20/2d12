// foundry/to-test.md, armor-cuir-bouilli (v0.0.880, Rev 2): "Cuir Bouilli: an Evade into Difficult Terrain, in combat". (Do / Expect: see foundry/to-test.md.)
import { mv, check, needsEyes, done } from "./_mv.mjs";
const { K, MR } = await mv();
const cb = K.item("Cuir Bouilli");
check("the Cuir Bouilli is in the compendium with a rule about the Evade and terrain", !!cb && /evade|terrain/i.test(JSON.stringify(cb.system.rules ?? cb.system)), cb && cb.system.rules);
const dt = { region: true };
check("with it, the Evade may end in Difficult Terrain (its free square: no extra); without it, it can't enter (moverules.mjs enterCostOf)", MR.enterCostOf({ evading: true, first: true, firstFree: true }, dt) === 0 && MR.enterCostOf({ evading: true }, dt) === Infinity);
check("the Advance pays as usual (1 more)", MR.enterCostOf({}, dt) === 1);
needsEyes("The Evade's drawn area showing the square at no extra, and the combatant's ignoreTerrain flag after clicking Evade.");
done();
