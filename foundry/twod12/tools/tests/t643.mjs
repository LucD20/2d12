// Run with: node tools/tests/run.mjs (or node tools/tests/t643.mjs; build the packs first)
// v0.0.957 (Lucas, 2026-12-23, "Build Hindered X"): Hindered halves Speed; Hindered X lowers it by X (minimum 1); both at once: the lower applies.
// The extension under it: an Effect's value may be left out (valueOptional), and a rule asks whether it has one (cause:valued).
import { rag, check, done, src } from "./checklist/_rag.mjs";
const K = await rag();
const [FR, RQ, FX, C, FS, G, FA, SY] = await Promise.all(["fxrules", "rulequery", "effects", "conditions", "fxsheet", "gen", "facts", "fxsync"].map(K.mod));
const H = K.item("Hindered", "conditions"), orc = K.actor("Orc Warrior"), kaela = K.actor("Kaela (level 1)");
const O = FX.originInfo(kaela.uuid), SM = await K.mod("speedmods");
const speed = (base = orc.system.speed, minus = 0) => SM.applySpeedMods(orc, base, { minus });
const names = () => [...orc.effects].map(e => e.name).sort().join(", ") || "none";
const put = (over = null) => FX.createEffect(orc, H, O, over);
const clear = async () => { await orc.deleteEmbeddedDocuments("ActiveEffect", [...orc.effects].map(e => e.id)); };
const eot = { duration: { until: "endOfTurn", rounds: 1 } }, two = { duration: { until: "rounds", rounds: 2 } };

console.log("--- 1. the Speed");
check("none: its own Speed (5)", speed(5) === 5, speed(5));
await put(eot); check("Hindered: 5 is 2", names() === "Hindered" && speed(5) === 2, [names(), speed(5)]);
await clear(); await put({ ...eot, value: 1 }); check("Hindered 1: 5 is 4", names() === "Hindered 1" && speed(5) === 4, [names(), speed(5)]);
await clear(); await put({ ...eot, value: 2 }); check("Hindered 2: 5 is 3; with Strained (-1): 2", speed(5) === 3 && speed(5, 1) === 2, [speed(5), speed(5, 1)]);
check("the minimum is 1, and it never raises a Speed of 0", speed(2) === 1 && speed(1) === 1 && speed(0) === 0, [speed(2), speed(1), speed(0)]);
check("the breakdown names it and its number", SM.speedModParts(orc, 5).some(p => /^Hindered/.test(p.name) && p.delta === -2), SM.speedModParts(orc, 5));

console.log("--- 2. both at once");
await put(eot);
check("both stay, side by side", names() === "Hindered, Hindered 2", names());
check("the lower applies: Speed 6 is 3 (halved), Speed 3 is 1", speed(6) === 3 && speed(3) === 1, [speed(6), speed(3)]);
check("neither is drawn off in the dock", RQ.shadowed(orc).size === 0, [...RQ.shadowed(orc)]);
await clear(); await put(eot); await put({ ...eot, value: 4 });
check("Hindered and Hindered 4: Speed 6 is 2", speed(6) === 2, speed(6));

console.log("--- 3. the same kind twice");
await clear(); await put({ ...two, value: 1 }); await put({ ...eot, value: 3 });
check("Hindered 1 (2 rounds), Hindered 3 (EoT): both kept, the higher applies", names() === "Hindered 1, Hindered 3" && speed(6) === 3 && RQ.shadowed(orc).size === 1, [names(), speed(6)]);
await clear(); await put({ ...eot, value: 1 }); await put({ ...two, value: 2 });
check("a higher one that lasts longer replaces the lower", names() === "Hindered 2", names());
await clear(); await put(eot); await put(two);
check("Hindered twice halves once", speed(6) === 3 && names() === "Hindered", [names(), speed(6)]);

console.log("--- 4. what gives it and takes it off");
await clear(); await put({ ...eot, value: 2 }); await FX.lowerEffect(orc, [...orc.effects][0]);
check("a right-click on Hindered 2: Hindered 1", names() === "Hindered 1", names());
await FX.lowerEffect(orc, [...orc.effects][0]); check("and again: gone, never Hindered", names() === "none", names());
await put({ duration: { until: "fading", rounds: 2 }, value: 2 }); check("Hindered 2 (Fading) counts its value down", [...orc.effects][0].flags.twod12.duration.until === "fading");
await clear(); await put({ duration: { until: "fading", rounds: 1 } }); check("Hindered with no value can't fade: 1 round", [...orc.effects][0].flags.twod12.duration.until === "rounds");
const btn = t => G.convertEffects(t);
check("a card's words: the button has the value", btn("Hindered 2 (EoT).").startsWith("@Condition[hindered|value:2|eot]{Hindered 2}") && btn("Hindered (EoT).").startsWith("@Condition[hindered|eot]"), [btn("Hindered 2 (EoT)."), btn("Hindered (EoT).")]);
const v = FX.gainView(H, { value: 2 }), n = FX.gainView(H, null);
check("a Reaction to being Hindered sees both", v.name === "Hindered 2" && v.condition("hindered") === 2 && n.name === "Hindered" && n.condition("hindered") === true, [v.name, n.name]);

console.log("--- 5. the condition strip");
const ch = C.condChoices(H.system), st = { value: 2, dur: "eot", rounds: 1 };
check("no value until it is chosen", ch.valued && ch.optional && !("value" in C.overOf(st, ch)) && C.condShort("Hindered", st, ch) === "Hindered (EoT)", C.condShort("Hindered", st, ch));
check("chosen: its value", C.overOf({ ...st, valued: true }, ch).value === 2 && C.condShort("Hindered", { ...st, valued: true }, ch) === "Hindered 2 (EoT)", C.condShort("Hindered", { ...st, valued: true }, ch));
const { stripHtml, stateAfter } = await K.mod("condstrip"), strip = s => stripHtml({ name: "Hindered", sys: H.system, st: s, who: "Brakka" });
check("its strip: None is chosen, then the value", /data-v="0" aria-pressed="true">None/.test(strip({ ...st, valued: false })) && /data-v="2" aria-pressed="true"/.test(strip({ ...st, valued: true })) && stateAfter({ ...st, valued: true, dur: "fading" }, "value", "0").dur === "own");
const vu = C.condChoices(K.item("Vulnerable", "conditions").system);
check("Vulnerable is as it was", !vu.optional && C.overOf(st, vu).value === 2);

console.log("--- 6. the rules, their words, the editor");
const rules = RQ.itemRules(H.system, "effect");
for (const r of rules) console.log("   ", FR.plainText(FR.sentence(r, {})));
check("no issue", !rules.some(r => FR.ruleIssues(r, "effect")?.length), rules.map(r => FR.ruleIssues(r, "effect")));
check("cause:valued: read now, words both ways", FA.termClass("cause:valued") === "now" && FA.termWords("cause:valued") === "while it has a value" && FA.termWords({ not: "cause:valued" }) === "while it has no value");
const tab = o => FS.fxTabHtml({ host: "effect", name: "Hindered", rules, ends: {}, adv: { hasValue: true, ...o } });
check("Advanced has the switch, only with a value", tab({}).includes("@valueOptional") && !FS.fxTabHtml({ host: "effect", name: "Prone", rules: [], ends: {}, adv: {} }).includes("@valueOptional"));
check("givenValue", FR.givenValue({ hasValue: true, valueOptional: true }, null) === undefined && FR.givenValue({ hasValue: true, valueOptional: true }, 3) === 3 && FR.givenValue({ hasValue: true }, null) === 1 && FR.givenValue({}, 3) === undefined);
done();
