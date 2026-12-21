// foundry/to-test.md, n869-heat-haze-cover (v0.0.870, Rev 2): "Heat Haze's smoke gives Medium cover".
// Do: In a started combat, give Ragde (level 1) his Fire Gate (Channel Elements), then use Heat Haze's 0 AP Version (from the roll dialog, and once
// from the Token HUD). Put Ragde between the Orc Warrior and an ally, and have the Orc Strike the ally.
// Expect: No Area to place and no Area button in the dialog; Heat Haze (Smoke) is on Ragde. The Orc's roll dialog shows Medium cover (2 Field
// Banes) from Ragde, not Low. Without the Fire Gate, or with the Effect removed, it is Low again. The 1 AP Version still places its 2 Emanation.
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const RQ = await K.mod("rulequery");
const r = K.actor("Ragde (level 1)");
const v0 = K.version(r, "Heat Haze", "0"), v1 = K.version(r, "Heat Haze", "1");
check("the 0 AP Version places no Area (noArea) and its Effect is Heat Haze (Smoke)", v0.noArea === true && K.fxOf(v0)[0]?.name === "Heat Haze (Smoke)", { noArea: v0.noArea, fx: K.fxOf(v0).map(f => f.name) });
check("a creature gives Low Cover by default (coverGivenBy 1)", RQ.coverGivenBy(r) === 1);
const smoke = (await K.put(r, K.fxOf(v0)[0], r))[0];
check("the smoke on Ragde without his Fire Gate: still Low", !!smoke && RQ.coverGivenBy(r) === 1, RQ.coverGivenBy(r));
const fire = K.byUuid(K.version(r, "Channel Elements", "Fire Gate").fx.all[0].uuid);
await K.put(r, fire, r);
check("with the Fire Gate too: Medium (coverGivenBy 2)", RQ.coverGivenBy(r) === 2, { cover: RQ.coverGivenBy(r), effects: r.effects.map(e => e.name) });
await smoke.delete();
check("with the smoke removed: Low again", RQ.coverGivenBy(r) === 1);
const COV = await K.mod("cover");
needsEyes("The orc's roll window listing Medium cover from Ragde as 2 Field Banes (the level is checked; the window's line is not).");
needsEyes("No Area button in the 0 AP dialog, both from the dialog and from the Token HUD.");
const area = K.own(r, "Heat Haze").system.areaCfg;
check("the 1 AP Version still has its Area (the item's 2 Emanation) and its fire Zone", (area?.shape === "emanation" && Number(area?.size) === 2) && K.fxOf(v1).length === 1, { area, fx: K.fxOf(v1).map(f => f.name) });
done();
