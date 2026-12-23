// foundry/to-test.md, n864-squares (v0.0.864): "Difficult and burning squares under a creature".
// Do: With Ragde (level 1): cast Stonebind Grit on an Orc Warrior and press its Effect's button; use Living Stone when a Strike would hit him and press its
// button; with the Fire Gate, get a Critical with Elemental Blast and press the button on its Critical row. End the combat.
// Expect: The orc's square becomes Difficult Terrain (2 rounds); Ragde's own square becomes Difficult Terrain; one square of the orc (the nearest to Ragde)
// becomes [HT: Turn] 2 Fi for 1 round. No window asks first, and the targets stay. Ending the combat removes all three.
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const r = K.actor("Ragde (level 1)");
await K.learn(r, "Stonebind Grit");   // v0.0.937: not one of its spells or Talents any more
const sg = K.version(r, "Stonebind Grit").effects, ls = K.version(r, "Living Stone").effects, cr = K.version(r, "Elemental Blast (Fire)").critical;
check("Stonebind Grit: the target's square, Difficult Terrain, 2 rounds, placed at once (quick, no window)", /@Template\[emanation\|distance:0\|at:target\|one:yes\|difficult:yes\|rounds:2\|quick:yes\]/.test(sg), sg);
check("Living Stone: his own square, Difficult Terrain, until the encounter ends, at once", /@Template\[emanation\|distance:0\|at:self\|one:yes\|difficult:yes\|expire:eoe\|quick:yes\]/.test(ls), ls);
check("the Fire Gate's Critical: one square of the target, [HT: Turn] [V] 2 Fi, 1 round, at once", /@Template\[emanation\|distance:0\|at:target\|one:yes\|ht:turn\|htdamage:\[V\] 2 Fi\|rounds:1\|quick:yes\]/.test(cr), cr);
needsEyes("The squares on the map (the nearest one to Ragde for the Critical), the targets kept, and all three gone when the combat ends.");
done();
