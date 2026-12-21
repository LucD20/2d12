// foundry/to-test.md, n867-judge-card (v0.0.867): "Judge's card says who is Judged". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const CC = await K.mod("chatcards");
const base = { v: 1, kind: "noroll", name: "Judge", cost: "0 AP", tline: { targets: "An enemy you can see", names: ["Ash Acolyte"] } };
const html = K.text(CC.footHtml({ ...base, tline: { ...base.tline, applied: { "Ash Acolyte": "Judged" } } }));
check('the target line reads "Ash Acolyte ✓ Judged" (chatcards.mjs footHtml, hand-made card data)', /Ash Acolyte\s*✓?\s*Judged/.test(html.replace(/\s+/g, " ")), html);
check('and no line "Ash Acolyte is Judged by Durnik…" under it', !/is Judged by/.test(html));
needsEyes("The card as posted when Durnik Judges at the start of the encounter and once with no target (the Apply effect button path).");
done();
