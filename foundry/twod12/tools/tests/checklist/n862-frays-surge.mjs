// foundry/to-test.md, n862-frays-surge (v0.0.862): "Frays of Sleep spends 1 Surge". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, src, done } from "./_witch2.mjs";
const K = await rag();
const t = K.actor("Tirza (level 1)"), v = K.version(t, "Frays of Sleep");
check("Frays of Sleep's Version spends 1 Surge", v.surge === 1, v.surge);
check('without it, the use is refused with "needs N Surge" (source text)', /needs \$\{surgeCost\} Surge/.test(src("module/actions.mjs")));
check("Tier 1: 2d4!+2 Psychic and Hindered 1 (2 rounds)", v.t1.length === 1 && v.t1[0].dice === "2d4!+2" && v.t1[0].subtype === "Ps" && /hindered\|value:1\|rounds:2/.test(v.x1), { t1: v.t1, x1: v.x1 });
needsEyes("The refusal at 0 Surge, and her Surge dropping from 1 to 0 when used (the live use).");
done();
