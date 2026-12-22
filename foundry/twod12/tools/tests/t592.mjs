// Run with: node tools/tests/run.mjs (or node tools/tests/t592.mjs; build the packs first)
// v0.0.874 (E13 of foundry/party1-auto-plan.md; Lucas, 2026-12-19: "No, just add categories. Talents will gain categories"): Combat Hallmark.
// A Talent's category (config talentGroups: Combat back); a Feature's choosesOnRest / chosenId (rest.mjs chooseOnRest) and the fact action:chosen:host
// (facts.mjs; rulequery.mjs eventOf "__id:" marks, hostFacts; passives.mjs hostChosenId); rollChoice `always` (hooks.mjs rollSourceFor: the Signature
// Modifier for its rolls and DCs); useOption (hooks.mjs useOptionFor: once a day, renewed by a Rest; Unfailing or 1 AP less, apLessOf).
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const HK = await import(ROOTURL + "module/hooks.mjs");
const RS = await import(ROOTURL + "module/rollsource.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const { TWOD12 } = await import(ROOTURL + "module/config.mjs");

let fails = 0, seq = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const getFlag = function (s, k) { return this.flags?.[s]?.[k]; };
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const SIG = { ruleType: "changesAction", what: "rollChoice", modifier: "signature", always: true, when: ["action:chosen:host"] };
const DAILY = { ruleType: "changesAction", what: "useOption", options: ["unfailing", "apLess"], oncePer: "rest", when: ["action:chosen:host"] };

console.log("--- 1. Categories");
check("Combat and Skill", TWOD12.talentGroups.combat === "Combat" && TWOD12.talentGroups.skill === "Skill");
check("the book says it (Chapter 5, Talents)", /Every Talent has a \*\*category\*\*/.test(src("../../book/rules-src/05-characters.md")));

console.log("--- 2. The rules");
const a = FR.normRule(SIG), d = FR.normRule(DAILY);
check("rollChoice keeps always; useOption its options and oncePer rest", a.always === true && JSON.stringify(d.options) === '["unfailing","apLess"]' && d.oncePer === "rest", [a, d]);
check("useOption from a string, and an unknown option dropped", JSON.stringify(FR.normRule({ ...DAILY, options: "apLess,fly" }).options) === '["apLess"]');
check("another what keeps none of them", (r => r.always === undefined && r.options === undefined && r.oncePer === undefined)(FR.normRule({ ruleType: "changesAction", what: "evadeSquares", squares: 1, always: true, options: ["apLess"], oncePer: "rest" })));
check("no issue", !FR.ruleIssues(a).length && !FR.ruleIssues(d).length, [FR.ruleIssues(a), FR.ruleIssues(d)]);
const sa = FR.plainText(FR.sentence(a)), sd = FR.plainText(FR.sentence(d));
console.log(`  "${sa}" | "${FR.ruleLabel(a)}"\n  "${sd}" | "${FR.ruleLabel(d)}"`);
check("their sentences", /^The chosen Talent uses the Signature Modifier for its rolls and DCs/.test(sa) && /^Once a day, before rolling the chosen Talent, choose one: it gains the Unfailing trait; or it costs 1 AP less/.test(sd), [sa, sd]);
check("the editor: its lines and controls", /L\("always", "limit"/.test(src("module/fxlines.mjs")) && /L\("options", "choice"/.test(src("module/fxlines.mjs")) && /\["useOption", "Daily choice"\]/.test(src("module/fxsheet.mjs")) && /options: r => seg\("options"/.test(src("module/fxsheet.mjs")));

console.log("--- 3. The chosen Talent");
const feat = (rules, sys = {}) => ({ id: `ft${++seq}`, type: "feature", name: "Combat Hallmark", system: { rules: rules.map(x => FR.normRule(x)), ...sys }, flags: {}, getFlag });
const talent = (id, name, group) => ({ id, type: "talent", name, system: { group }, flags: {}, getFlag });
const action = (id, name, talentId, ap = 2, extra = {}) => ({ id, type: "action", name, system: { traits: new Set(["arms", "melee", "strike", "weapon"]), vs: "armor", versions: [{ ap }], ...extra }, flags: { twod12: { talentId } }, getFlag });
const creature = (items, flags = {}) => { const itemTypes = {}; for (const i of items) (itemTypes[i.type] ??= []).push(i); return { id: "T", name: "Thaugrim", uuid: "Actor.T", type: "character", effects: [], items, itemTypes, statuses: new Set(), system: { signatureAttribute: "body", signatureMod: 3, signatureFrom: "weapon", weaponAttribute: "body", weaponMod: 2, attributes: { body: 3 } }, getFlag, flags: { twod12: flags } }; };
const vsT = talent("tVS", "Vicious Swing", "combat"), oaT = talent("tOA", "Opportunity Attack", "combat"), skT = talent("tSK", "Tracker", "skill");
const vs = action("aVS", "Vicious Swing", "tVS"), oa = action("aOA", "Opportunity Attack", "tOA", 1, { reaction: true });
const hall = feat([SIG, DAILY], { choosesOnRest: "combat", chosenId: "tVS" });
const T = creature([hall, vsT, oaT, skT, vs, oa]);
check("itemIdMarks: the Action and its Talent", JSON.stringify(RQ.itemIdMarks(vs)) === '["__id:aVS","__id:tVS"]');
const rest = await import(ROOTURL + "module/rest.mjs");
check("a Rest offers the Combat Talents only", JSON.stringify(rest.restChoices(T, hall).map(x => x.id)) === '["tVS","tOA"]');
const sv = HK.rollSourceFor(T, vs), so = HK.rollSourceFor(T, oa);
check("the chosen Talent's Action rolls Signature (always), the other Arms", sv.kind === "signature" && sv.always && sv.mod === 3 && so.kind === "weapon" && so.mod === 2, [sv, so]);
check("its DC uses it (11 + 3)", RS.saveDcOf(sv, T.system.attributes) === 14);
check("no choice made: unknown, so the rule doesn't hold", HK.rollSourceFor(creature([feat([SIG], { choosesOnRest: "combat" }), vsT, vs]), vs).kind === "weapon");

console.log("--- 4. Once a day");
const uo = HK.useOptionFor(T, vs);
check("offered for the chosen Talent, not the other", uo && JSON.stringify(uo.options) === '["unfailing","apLess"]' && uo.now === "rest-0" && HK.useOptionFor(T, oa) === null, uo);
const spent = creature([hall, vsT, oaT, vs, oa], { afterOnce: { [uo.key]: "rest-0" } }), rested = creature([hall, vsT, oaT, vs, oa], { afterOnce: { [uo.key]: "rest-0" }, restCount: 1 });
check("used since the last Rest: none; after a Rest: again", HK.useOptionFor(spent, vs) === null && HK.useOptionFor(rested, vs)?.now === "rest-1");
check("1 AP less: 2 AP to 1, 1 AP stays, a 1R Reaction to 0R", HK.apLessOf(2) === 1 && HK.apLessOf(1) === 1 && HK.apLessOf(1, true) === 0 && HK.apLessOf(0, true) === 0);
const act = src("module/actions.mjs");
check("actions.mjs: asked once before the roll, Unfailing in the use's traits, the AP paid, stamped when paid", act.includes("const uo = useOptionFor(actor, item);") && act.includes('...(opts.useOption === "unfailing" ? ["unfailing"] : [])') && act.includes('opts.useOption === "apLess" ? apLessOf(effectiveAp(actor, item, version)') && act.includes("[opts.useOptionKey]: opts.useOptionNow"));
check("a Rest and a Rough Rest count (restCount); a Rest asks the choice", (src("module/rest.mjs").match(/restCount/g) ?? []).length >= 3 && src("module/rest.mjs").includes("await chooseOnRest(actor);"));

console.log("--- 5. Combat Hallmark");
const ch = JSON.parse(src("packs/_source/features/combat-hallmark.feature.json"));
check("its rules and its category to choose from", JSON.stringify(ch.system.rules.map(({ id, ...y }) => y)) === JSON.stringify([SIG, DAILY]) && ch.system.choosesOnRest === "combat" && ch.system.automation === "gold");
const pc = JSON.parse(src("packs/_source/pcs/thaugrim-level-1.pc.json")), h = pc.items.find(i => i.name === "Combat Hallmark");
check("Thaugrim's pregen has the Feature and nothing chosen (v0.0.909: no Combat Talent at level 1)", h?.system?.choosesOnRest === "combat" && !h.system.chosenId && !pc.items.some(i => i.type === "talent" && i.system.group === "combat"));

console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exitCode = 1;
