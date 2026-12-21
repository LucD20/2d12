// foundry/to-test.md, n871-heat-haze-toggle (v0.0.871, Rev 1): "Heat Haze's 0 AP switches the smoke off".
// Do: With Heat Haze (Smoke) on Ragde (level 1), use Heat Haze's 0 AP again from the Token HUD, once on his turn and once on another creature's turn.
// Expect: The smoke Effect is removed both times, with no AP spent and no "not your turn" question. Used once more, it comes back.
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const r = K.actor("Ragde (level 1)"), smoke = K.fxOf(K.version(r, "Heat Haze", "0"))[0];
const has = () => r.effects.some(e => e.name.startsWith("Heat Haze (Smoke)"));
check("the smoke Effect is a Toggle (applied again by the same origin, it ends)", smoke?.system?.ifAppliedAgain?.toggles === true, smoke?.system?.ifAppliedAgain);
await K.put(r, smoke, r); const on1 = has();
await K.put(r, smoke, r); const off = !has();
await K.put(r, smoke, r); const on2 = has();
check("used: on; used again: removed; once more: back (effects.mjs createEffect)", on1 && off && on2, { on1, off, on2 });
check("its Version costs 0 AP", K.version(r, "Heat Haze", "0").ap === 0);
needsEyes("No \"not your turn\" question when used on another creature's turn, and no AP spent on the bar (the HUD's use path).");
done();
