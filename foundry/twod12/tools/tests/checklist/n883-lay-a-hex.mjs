// foundry/to-test.md, n883-lay-a-hex (v0.0.883): "Lay a Hex makes the next spell a hex for Hold the Hex". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_witch2.mjs";
const K = await rag();
const EX = await K.mod("extend");
const t = K.actor("Tirza (level 1)"), fx = K.fxOf(K.version(t, "Lay a Hex"))[0], rr = fx.system.rules;
check("Lay a Hex: the next [Spell] Action gains [Witch] and the card line \"Lay a Hex: it has the [Witch] trait.\"", rr.some(r => r.what === "traits" && r.gains?.includes("witch") && r.when.includes("action:trait:spell")) && rr.some(r => r.what === "actionLine" && r.line === "Lay a Hex: it has the [Witch] trait."), rr);
check("its Effect ends once that spell is used (theyUseAction, at the latest at the turn's end)", fx.system.ends.theyUseAction?.when?.includes("action:trait:spell") && !fx.system.ends.theyUseAction.lastsThroughIt && fx.system.ends.duration.until === "endOfTurn", fx.system.ends);
check("Crooked Step has no [Witch] of its own", !K.own(t, "Crooked Step", "action").system.traits.has("witch"));
const curse = { duration: { until: "rounds", rounds: 2 }, remaining: 2 };
check("Hold the Hex may extend a curse whose cause carries [Witch] from her, and not one without it (extend.mjs extendable)", EX.extendable({ ...curse, cause: { originUuid: t.uuid, traits: ["spell", "witch"] } }, t.uuid, "witch") && !EX.extendable({ ...curse, cause: { originUuid: t.uuid, traits: ["spell"] } }, t.uuid, "witch"));
const up = EX.extendUpdate(curse, 1, t.uuid, true);
check("extended: the curse has 1 more round", up["flags.twod12.remaining"] === 3 && up["flags.twod12.extension"].rounds === 1, up);
check("Hold the Hex's button extends [Witch] effects by 1 round, ending on lost Line of Effect", /@Extend\[witch\|rounds:1\|loe:yes\|once:yes\|onuse\]/.test(K.version(t, "Hold the Hex").effects));
needsEyes("Crooked Step's card showing [Witch] and the line after Lay a Hex, the Effect leaving once the spell is rolled, and Hold the Hex's message when nothing can be extended.");
done();
