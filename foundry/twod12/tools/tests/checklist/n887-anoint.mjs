// foundry/to-test.md, n887-anoint (v0.0.887): "Anoint in Ash".
// Do: When an Ash Acolyte casts Anoint in Ash on Thaugrim (level 1) and he gets a Tier 1 on his Instinct Save, have the Ash Templar hit him with
// Searing Cut (Fire).
// Expect: Thaugrim gains Anointed in Ash (Weakness (Fire) 3, EoT): the Templar's Fire damage is 3 higher, and he also gains Ash Catches (a
// Lingering 1d4 Fi with Shake Off). A Tier 2 gives Weakness (Fire) 2 only; a Slash hit gives no Ash Catches.
import { ash, check, needsEyes, done } from "./_ash.mjs";
const K = await ash();
const T = await K.mod("triggers");
const aco = K.actor("Ash Acolyte"), tem = K.actor("Ash Templar");
const anoint = K.own(aco, "Anoint in Ash", "action"), v = anoint.system.versions[0];
const fxUuid = t => String(v[t] ?? "").match(/@Effect\[([^|\]]+)/)?.[1] ?? "";   // v0.1.65: a link in the Tier's text
const fx1 = K.world.byUuid.get(fxUuid("x1")), fx2 = K.world.byUuid.get(fxUuid("x2"));
check("Anoint in Ash is a Save spell whose Tier 1 and Tier 2 give Anointed in Ash, Tier 3 nothing", anoint.system.traits.has("save") && fx1?.name === "Anointed in Ash" && fx2?.name === "Anointed in Ash" && !fxUuid("x3"), { t1: fx1?.name, t2: fx2?.name });
const cardText = await K.card(aco, "Anoint in Ash");
check("its card asks an Instinct Save", /Instinct/.test(cardText), cardText.slice(0, 300));
// Tier 1 on Thaugrim
const th = K.actor("Thaugrim (level 1)");
const E = await K.mod("effects");
await E.createEffect(th, fx1, { ...E.originInfo(aco.uuid), cause: { tier: 1 } });
const anointed = th.effects.find(e => e.name.startsWith("Anointed in Ash"));
check("Thaugrim gains Anointed in Ash, ending at the end of the turn (EoT)", !!anointed && anointed.flags?.twod12?.duration?.until === "endOfTurn", anointed?.flags?.twod12?.duration);
const fire = [{ pool: "B", total: 8, sub: "Fi", subtype: "Fi" }], slash = [{ pool: "B", total: 8, sub: "Sl", subtype: "Sl" }];
const a1 = K.after(th, fire);
check("the Templar's Fire damage to him is 3 higher (8 becomes 11; the damage card's own math)", a1.B === 11 && a1.lines.some(l => /Weakness Fire/.test(l)), a1);
const hits = (sub) => T.matchingTriggers(tem, th, [{ sub, total: 8, pool: "B" }]).map(h => h.fxUuid);
const catchUuid = hits("Fi")[0], catches = K.world.byUuid.get(catchUuid);
check("a Fire hit gives him Ash Catches", catches?.name === "Ash Catches", hits("Fi"));
const r = catches?.system?.rules?.[0] ?? {}, ends = catches?.system?.ends ?? {};
check("Ash Catches: 1d4 Fire at his turn's end, ended by a Save rolled with Shake Off (better of Body or Instinct)", r.moment === "turnEnd" && r.dice === "1d4" && r.subtype === "Fi" && ends.save?.rolled === "withShakeOff" && ends.save?.attribute === "betterOfBodyInstinct", { r, ends });
// v0.0.893: Thaugrim's Field Harness gives Resistance Slash 2 (Heavy armor), so the 8 Slash land as 6: the Weakness (Fire) still adds nothing
check("a Slash hit gives no Ash Catches, and its damage is unchanged by the Weakness (8, less his Heavy armor's Resistance Slash 2)", hits("Sl").length === 0 && K.after(th, slash).B === 6, { B: K.after(th, slash).B });
// Tier 2 on a fresh Thaugrim
const th2 = K.actor("Thaugrim (level 1)");
await E.createEffect(th2, fx2, { ...E.originInfo(aco.uuid), cause: { tier: 2 } });
check("Tier 2: Weakness (Fire) 2 only (8 Fire becomes 10), and a Fire hit gives no Ash Catches", K.after(th2, fire).B === 10 && T.matchingTriggers(tem, th2, [{ sub: "Fi", total: 8, pool: "B" }]).length === 0, K.after(th2, fire));
needsEyes("The Save's roll and the Effect icons on Thaugrim's token, and that Ash Catches shows as a Lingering with its Shake Off button.");
done();
