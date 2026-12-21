// foundry/to-test.md, n882-fixed-attr (v0.0.882): "A fixed Attribute increase in character creation". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const CL = await K.mod("classlevels");
const pairsOf = name => (K.item(name, "classes").system.levels?.[0]?.sections ?? []).filter(s => s.kind === "attr").flatMap(s => s.pairs ?? []);
const w = pairsOf("Witch"), k = pairsOf("Kineticist");
const words = p => p.map(x => CL.pairText(x)).join(", ");
check('the Witch: Mind +1 fixed (no choice) and Body or Instinct +1 (classlevels.mjs pairOpts / pairText)', words(w) === "Mind +1, Body or Instinct +1" && CL.pairOpts(w[0]).length === 1, words(w));
check('the Kineticist: Body +1 fixed and Mind or Appeal +1', words(k) === "Body +1, Mind or Appeal +1" && CL.pairOpts(k[0]).length === 1, words(k));
const tz = K.actor("Tirza (level 1)");
check("a Witch PC's Attributes include the fixed Mind +1 (Tirza)", (tz.system.attributes.mind ?? 0) >= 1 && (K.own(tz, "Witch", "class").system.chosenAttrs ?? []).includes("mind"), { attrs: tz.system.attributes, chosen: K.own(tz, "Witch", "class").system.chosenAttrs });
needsEyes("Mind +1 shown set and greyed in the creation window and the class window, and only Body or Instinct asked (Kineticist: Body set, Mind or Appeal asked).");
done();
