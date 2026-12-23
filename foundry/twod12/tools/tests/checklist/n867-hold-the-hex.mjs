// foundry/to-test.md, n867-hold-the-hex (v0.0.936, Rev 1): "Hold the Hex extends everything one Witch Action gave". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_witch2.mjs";
const K = await rag();
const EX = await K.mod("extend");
const t = K.actor("Tirza (level 1)");
check("Hexing Stare is a [Witch] Action, so its Riled can be extended", K.own(t, "Hexing Stare", "action").system.traits.has("witch"));
const riled = { duration: { until: "rounds", rounds: 1 }, remaining: 1, cause: { originUuid: t.uuid, traits: ["witch", "spell"] } };
const up = EX.extendUpdate(riled, 1, t.uuid, true);
check("Extend: Riled has one more round left", EX.extendable(riled, t.uuid, "witch") && up["flags.twod12.remaining"] === 2, up);
const after = { ...riled, remaining: 2, extension: up["flags.twod12.extension"] };
const lost = EX.dropExtension(after);
check("lost Line of Effect with 2 left: back to its own time (1 round)", !lost.end && lost.update["flags.twod12.remaining"] === 1, lost);
check("lost Line of Effect with only the extra round left: it ends", EX.dropExtension({ ...after, remaining: 1 }).end === true);
const e = (n, a) => ({ name: n, flags: { twod12: { cause: { actionName: a } } } });
check("grouped by Action: Frays of Sleep's two together, Riled apart", EX.byAction([e("Riled 2", "Hexing Stare"), e("Exhausted 1", "Frays of Sleep"), e("Frays of Sleep (2 rounds)", "Frays of Sleep")]).map(g => g.list.length).join() === "1,2");
needsEyes("The Which Action? window, the names on the card, and the chat lines when the extension ends behind the wall.");
done();
