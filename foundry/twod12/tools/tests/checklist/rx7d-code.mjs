// foundry/to-test.md, rx7d-code (v0.0.880, Rev 3): "The trigger's code view". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const FC = await K.mod("fxcode"), FR = await K.mod("fxrules");
const du = K.actor("Durgan (level 1)"), rb = K.own(du, "Rebuke", "action"), tr = rb.system.trigger;
const code = FC.triggerToCode(tr), lines = code.split("\n");
const momentAt = lines.findIndex(l => /"moment"/.test(l));
const withWithin = [...lines.slice(0, momentAt + 1), '  "within": 3,', ...lines.slice(momentAt + 1)].join("\n");
const bad = FC.checkTrigger(withWithin, { kind: rb.system.reactionKind ?? "trigger" });
check('with "within": 3 after the moment, Save is off: the message is on Line 3 and says "within" isn\'t a key of a trigger (fxcode.mjs checkTrigger)', !bad.trigger && bad.errors.some(e => e.line === 3 && /"within"/.test(e.text) && /key/.test(e.text)), bad.errors);
const fixed = code.replace(/("user:distance",\s*)2/, "$11");
const ok = FC.checkTrigger(fixed, { kind: rb.system.reactionKind ?? "trigger" });
check("removed, and 2 changed to 1: it saves", !!ok.trigger && !ok.errors.length, ok);
const sent = K.text(FR.triggerSentence(ok.trigger, rb.system.reactionKind ?? "trigger"));
check('its sentence reads "An enemy adjacent to them moves."', /An enemy adjacent to them moves\./.test(sent), sent);
needsEyes("The code view's Save button turning off, and the \"Only when…\" list after \"+ Add\" showing only the creature's and their own facts.");
done();
