// foundry/to-test.md, stack-two-auras (v0.0.779): "Two allies' same aura count once, without a flicker". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const RQ = await K.mod("rulequery");
const syl = K.actor("Sylwen (level 1)"), ave = K.actor("Aveline (level 1)"), dur = K.actor("Durgan (level 1)");
const fx = K.item("Sermon of Ash (Boon on Saves)", "effects");   // a compendium Effect an aura gives, standing in for the hand-made one
await K.put(syl, fx, ave); await K.put(syl, fx, dur);
const got = RQ.rulesOfType(syl, "rolls").filter(x => /Sermon of Ash/.test(x.effect?.name ?? ""));
check("the same Effect given by two allies counts once on Sylwen (rulequery.mjs rulesOfType, the new Stacking; given through createEffect, not the aura path)", got.length === 1, { instances: syl.effects.map(e => e.name), counted: got.length });
needsEyes("The two instances an Aura keeps (the aura path is checked by the in-Foundry auto run stack-two-auras-auto), and on the dock one instance faint with no flicker when Aveline walks away.");
done();
