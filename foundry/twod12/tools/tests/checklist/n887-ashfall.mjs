// foundry/to-test.md, n887-ashfall (v0.0.887): "Ashfall".
// Do: When an Ash Acolyte casts Ashfall on a square between Tirza (level 1) and the Ash Priest, target the Priest with Tirza, then the Priest
// targets Tirza.
// Expect: A grey 1 Burst Zone (2 rounds). Tirza's roll takes the Obscured Bane (Field) and the Priest's gains the Boon: the ash obscures her (no
// Fire Resistance) and not the Priest (Resistance Fire 2). With Cinder Mantle on, a PC sees through it.
import { ash, check, needsEyes, done } from "./_ash.mjs";
const K = await ash();
const FR = await K.mod("fxrules"), FA = await K.mod("facts"), RQ = await K.mod("rulequery");
const aco = K.actor("Ash Acolyte"), tirza = K.actor("Tirza (level 1)"), priest = K.actor("Ash Priest");
const ashfall = K.own(aco, "Ashfall", "action"), fx = K.world.byUuid.get(ashfall.system.versions[0].fx.all[0].uuid);
const z = fx?.system?.zone ?? {};
check("Ashfall places a 1 Burst Zone for 2 rounds, grey", ashfall.system.areaCfg.shape === "burst" && ashfall.system.areaCfg.size === 1 && fx?.system?.ends?.duration?.rounds === 2 && /^#7a7470$/i.test(z.fillColor ?? ""), { area: ashfall.system.areaCfg, ends: fx?.system?.ends, fill: z.fillColor });
const row = (z.inside ?? []).find(r => r.row === "obscuringTerrain");
check("its row makes the Area Obscured", row?.level === "obscured", row);
const terms = FR.rowTargetTerms(row);
const fits = actor => FA.testWhen(terms, RQ.rowFacts(null, actor)).answer;
check("the row holds for Tirza (no Fire Resistance) and not for the Priest (Resistance Fire 2)", fits(tirza) === "holds" && fits(priest) === "fails", { tirza: fits(tirza), priest: fits(priest) });
check("its sentence says so", /no Fire Resistance or Immunity/.test(FR.whenText(terms)), FR.whenText(terms));
const mantle = K.item("Cinder Mantle", "effects");
const E = await K.mod("effects");
await E.createEffect(tirza, mantle, E.originInfo(tirza.uuid));
check("with Cinder Mantle on (it gives Resistance Fire), the row no longer holds for Tirza", fits(tirza) === "fails", { now: fits(tirza), resists: RQ.resistsOf(tirza, "fire") });
needsEyes("The roll windows: Tirza's roll at the Priest shows the Obscured Bane (Field), and the Priest's roll at Tirza shows the Boon (who sees whom through the Zone is computed on the live map).");
needsEyes("The Zone's grey look on the map.");
done();
