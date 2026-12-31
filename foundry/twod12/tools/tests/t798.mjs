// Run with: node tools/tests/run.mjs (or node tools/tests/t798.mjs)
// v0.1.43 (Lucas, 2026-12-31: "Grabbed replaces? Multiple creatures can hold one creature no?"; book, Chapter 8, Several holders): each holder has a
// hold of its own; letting go or leaving that holder's Reach ends only it; Break Free ends them all, against the highest Action DC.
import { mapKit, check, done } from "./checklist/_a-map.mjs";
import { fight, table, pause } from "./checklist/_b-table.mjs";
const K = await mapKit(); await table();
const M = await K.mod("move"), H = await K.mod("held"), FX = await K.mod("effects"), RQ = await K.mod("rulequery"), HD = await K.mod("hands"), HA = await K.mod("helpally"), CF = await K.mod("config");
const a = K.actor("Durgan (level 1)"), b = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior");
const ta = K.place(a, 10, 10), tb = K.place(b, 12, 10), to = K.place(orc, 11, 10);
for (const x of [ta, tb, to]) x.isOwner = true;
ta.disposition = tb.disposition = 1; to.disposition = -1;
await fight(K, [a, orc, b]); M.registerMovement(); H.registerHeld(); (await K.mod("conditions")).registerConditionRules();
globalThis.document = undefined;
const grab = (who, mod) => FX.applyCondition("grabbed", [orc], { until: "endOfEncounter", rounds: 1 }, { actorUuid: who.uuid, mod });
const named = n => [...orc.effects].filter(e => e.name.startsWith(n)), holders = () => named("Grabbed").map(e => e.origin).sort().join();
const both = [a.uuid, b.uuid].sort().join();
await grab(a, 3); await grab(b, 5);
check("two creatures hold the orc", holders() === both && H.holds(a, orc) && H.holds(b, orc), named("Grabbed").map(e => [e.name, e.origin]));
check("each holder uses a hand", CF.grabbedBy(a).length === 1 && CF.grabbedBy(b).length === 1);
check("each hold brings its Immobilized and Vulnerable; the Vulnerable counts once", named("Immobilized").length === 2 && named("Vulnerable").length === 2 && RQ.appliesOf(named("Vulnerable")).name === "Vulnerable 1");
check("the DC is the highest of the holds (11 + 5)", M.heldDc(orc) === 16, M.heldDc(orc));
await grab(a, 3);
check("a holder that grabs again renews its own hold", holders() === both && named("Immobilized").length === 2);
const let1 = HD.releaseOptions(b).find(o => o.action.startsWith("ungrab:"));
await HD.applyRelease(b, let1.action); await pause(30);
check("one lets go: the other still holds, with its Immobilized, Vulnerable and DC", holders() === a.uuid && named("Immobilized").length === 1 && named("Vulnerable").length === 1 && M.heldDc(orc) === 14, [holders(), M.heldDc(orc)]);
await grab(b, 5);
await to.update({ x: 1000, y: 900 }, { twod12Move: "forced" }); await pause(80);
check("moved out of one holder's Reach: only that hold ends", holders() === a.uuid && RQ.hasCore(orc, "forcedMoveLock"), holders());
await to.update({ x: 1100, y: 1000 }, { twod12Move: "forced" }); await grab(b, 5); await pause(30);
await HA.endCore(orc, "forcedMoveLock"); await pause(60);
check("Break Free: every hold ends", !named("Grabbed").length && !named("Immobilized").length && !named("Vulnerable").length, [...orc.effects].map(e => e.name));
await grab(a, 3); await grab(b, 5);
await a.createEmbeddedDocuments("ActiveEffect", [{ name: "Unconscious", statuses: ["unconscious"] }]); await pause(80);
check("a holder Unconscious: its hold ends, the other's stays", holders() === b.uuid, holders());
done();
