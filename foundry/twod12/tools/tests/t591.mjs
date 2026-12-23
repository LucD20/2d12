// Run with: node tools/tests/run.mjs (or node tools/tests/t591.mjs; build the packs first)
// v0.0.873 (E12 of foundry/party1-auto-plan.md; Lucas, 2026-12-19: "Yes"; "The one doing the action chooses the defense it is targeting"):
// Brutish Grip. Its weapons gain the Shove and Trip properties (the existing weaponProperty rule; hands.mjs hasWeaponManeuverProp now reads the
// properties a rule gives), and `{ ruleType: "changesAction", what: "rollChoice", modifier: "signature" }` lets Shove and Trip roll the Signature
// Modifier instead, against a Defense the Action lists, chosen by the user (rollsource.mjs signatureInstead, defense.mjs defenseOf, actions.mjs).
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const HK = await import(ROOTURL + "module/hooks.mjs");
const RS = await import(ROOTURL + "module/rollsource.mjs");
const DF = await import(ROOTURL + "module/defense.mjs");
const HD = await import(ROOTURL + "module/hands.mjs");

let fails = 0, seq = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const getFlag = function (s, k) { return this.flags?.[s]?.[k]; };
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const GRIP = { ruleType: "changesAction", what: "rollChoice", modifier: "signature", when: [{ or: ["action:name:shove", "action:name:trip"] }] };

console.log("--- 1. The rule");
const r = FR.normRule(GRIP);
check("kept", r.what === "rollChoice" && r.modifier === "signature", r);
check("another what has no modifier", FR.normRule({ ruleType: "changesAction", what: "evadeSquares", squares: 1, modifier: "signature" }).modifier === undefined);
check("no issue", !FR.ruleIssues(r).length, FR.ruleIssues(r));
const sent = FR.plainText(FR.sentence(r)), lab = FR.ruleLabel(r);
console.log(`  "${sent}" | "${lab}"`);
check("its sentence and label", /can roll the Signature Modifier instead, against a Defense the Action lists \(the user chooses\)/.test(sent) && /rolls Signature$/.test(lab), [sent, lab]);
check("the editor: its line and control", /L\("modifier", "roll"/.test(src("module/fxlines.mjs")) && /modifier: r => `<span class="fr-m">may roll<\/span>/.test(src("module/fxsheet.mjs")) && /\["rollChoice", "Roll choice"\]/.test(src("module/fxsheet.mjs")));

console.log("--- 2. Read");
const feat = rules => ({ id: `ft${++seq}`, type: "feature", name: `F${seq}`, system: { rules: rules.map(x => FR.normRule(x)) }, flags: {}, getFlag });
const creature = (name, items = []) => { const itemTypes = {}; for (const i of items) (itemTypes[i.type] ??= []).push(i); return { id: name, name, uuid: `Actor.${name}`, type: "character", effects: [], items, itemTypes, statuses: new Set(), system: { attributes: { body: 2, instinct: 1 } }, getFlag, flags: {} }; };
const action = (name, basic, traits) => ({ id: name, type: "action", name, system: { traits: new Set(traits), versions: [{ ap: 1 }] }, flags: { twod12: { basic } }, getFlag });
const shove = action("Shove", "shove", ["body", "handle"]), trip = action("Trip", "trip", ["body", "handle", "instinct"]), smash = action("Smash", "", ["arms", "weapon", "strike"]);
const grip = creature("Thaugrim", [feat([GRIP])]), plain = creature("Plain");
check("Shove and Trip: [signature]", JSON.stringify(HK.rollChoicesFor(grip, shove)) === '["signature"]' && JSON.stringify(HK.rollChoicesFor(grip, trip)) === '["signature"]', [HK.rollChoicesFor(grip, shove), HK.rollChoicesFor(grip, trip)]);
check("another Action, or no rule: []", !HK.rollChoicesFor(grip, smash).length && !HK.rollChoicesFor(plain, shove).length);

console.log("--- 3. The roll and its Defense");
check("the listed Defenses: Shove Body, Trip Body or Instinct, a vs-less Action its own", JSON.stringify(RS.listedDefenses({ vs: "body", traits: new Set(["body"]) })) === '["body"]' && JSON.stringify(RS.listedDefenses({ vs: "roll", traits: new Set(["body", "instinct"]) })) === '["body","instinct"]' && JSON.stringify(RS.listedDefenses({ vs: "", traits: new Set() })) === '[""]');
const s = { signatureAttribute: "body", signatureMod: 3, signatureFrom: "weapon", attributes: { body: 2, instinct: 1 } }, tripSys = { vs: "roll", traits: new Set(["body", "handle", "instinct"]) };
const x = RS.signatureInstead(s, tripSys, "signature:instinct");
check("Trip with Signature vs. Instinct: the Signature Modifier, nothing added to the damage", x?.kind === "signature" && x.mod === 3 && x.vsKey === "instinct" && x.attrMode === "none" && x.choice === "signature:instinct", x);
check("a Defense the Action doesn't list, or an Attribute pick: null", RS.signatureInstead(s, tripSys, "signature:mind") === null && RS.signatureInstead(s, tripSys, "body") === null && RS.signatureInstead(s, { vs: "body", traits: new Set(["body"]) }, "signature:instinct") === null);
const tripItem = { system: tripSys };
check("defenseOf: the chosen Defense, not the Signature Attribute", JSON.stringify(DF.defenseOf(tripItem, x, x.attrKey)) === '{"type":"vs","key":"instinct"}' && JSON.stringify(DF.defenseOf(tripItem, null, "body")) === '{"type":"vs","key":"body"}');
const act = src("module/actions.mjs");
check("actions.mjs: the source from the rule, the Roll buttons, the title and the card's Defense", act.includes('const src = rollSourceFor(actor, item, opts.attrKey ?? "", aimedNow);') && /if \(hits\.length\) \{ const x = signatureInstead\(s, it, pref\)/.test(src("module/hooks.mjs")) && act.includes("listedDefenses(it).map(k => ({ key: signatureChoiceKey(k)") && act.includes("TWOD12.attributes[src.vsKey || attrKey]") && act.includes("...(src.vsKey ? { vsKey: src.vsKey } : {})") && act.includes("...rollSourceFor(actor, item), ...(roll.vsKey ? { vsKey: roll.vsKey } : {})"));
check("the Signature trait's tooltip says nothing is added to the damage (book, Chapter 7)", !/Signature Attribute is added to the first damage/.test(src("module/config.mjs")));

console.log("--- 4. No free hand");
const sword = { id: "sw", type: "weapon", name: "Sword", system: { wielded: true, traits: new Set(["melee"]), hands: 1 }, flags: {}, getFlag };
const props = [{ ruleType: "changesAction", what: "weaponProperty", weapons: "all", gainsOrLoses: "gains", property: "shove" }, { ruleType: "changesAction", what: "weaponProperty", weapons: "all", gainsOrLoses: "gains", property: "trip" }];
const t2 = creature("T2", [feat(props), sword]), p2 = creature("P2", [sword]);
check("a rule's Shove and Trip properties count", HD.hasWeaponManeuverProp(t2, shove) && HD.hasWeaponManeuverProp(t2, trip));
check("without them: no", !HD.hasWeaponManeuverProp(p2, shove) && !HD.hasWeaponManeuverProp(p2, trip));

console.log("--- 5. Brutish Grip");
const bg = JSON.parse(src("packs/_source/features/brutish-grip.feature.json"));
check("its three rules", JSON.stringify(bg.system.rules.map(({ id, ...y }) => y)) === JSON.stringify([...props, GRIP]), bg.system.rules);
check("rated Gold", bg.flags?.twod12?.automation === "gold" || JSON.stringify(bg).includes('"automation":"gold"'));

console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exitCode = 1;
