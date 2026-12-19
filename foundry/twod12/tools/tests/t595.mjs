// Run with: node tools/tests/run.mjs (or node tools/tests/t595.mjs; build the packs first)
// v0.0.877 (E11 of foundry/party1-auto-plan.md; Lucas, 2026-12-19: "Build it"; Difficult Terrain at its usual cost; "Squares moved"): Battering Charge.
// changesAction `chargeLine` (fxrules.mjs: minSquares, throughDifficult; hooks.mjs chargeLineFor; move.mjs the Charge's flag; chargepick.mjs allowDt,
// its maximum by the movement spent); the fact action:via (facts.mjs; rulequery.mjs "__via:" marks, itemIdMarks; split.mjs viaView; freeuse.mjs;
// the card's flag `via`); the Charge card without the deprecated card's has(Battering Charge).
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const HK = await import(ROOTURL + "module/hooks.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const SP = await import(ROOTURL + "module/split.mjs");
const { BASIC_ACTIONS } = await import(ROOTURL + "module/basic-data.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const CL = { ruleType: "changesAction", what: "chargeLine", minSquares: 2, throughDifficult: true, when: ["action:name:charge"] };
const VIA = ["action:name:basic-attack", "action:via:charge"];

console.log("--- 1. The rule");
const c = FR.normRule(CL);
check("chargeLine keeps minSquares and throughDifficult", c.minSquares === 2 && c.throughDifficult === true, c);
check("a bare one asks 2 squares; limits 1 to 10; another what keeps neither", FR.normRule({ ruleType: "changesAction", what: "chargeLine" }).minSquares === 2 && FR.normRule({ ...CL, minSquares: 30 }).minSquares === 10 && (x => x.minSquares === undefined && x.throughDifficult === undefined)(FR.normRule({ ...CL, what: "evadeSquares" })));
check("no issue", !FR.ruleIssues(c).length, FR.ruleIssues(c));
const sc = FR.plainText(FR.sentence(c));
console.log(`  "${sc}" | "${FR.ruleLabel(c)}"`);
check("its sentence and label", sc === "Charge needs only 2 squares and can pass through Difficult Terrain (at its usual cost)." && FR.ruleLabel(c) === "Min 2 sq., Through DT", sc);
check("the editor: its line and control", /L\("chargeLine", "line"/.test(src("module/fxlines.mjs")) && /\["chargeLine", "Charge line"\]/.test(src("module/fxsheet.mjs")));

console.log("--- 2. The fact action:via");
const getFlag = function (s, k) { return this.flags?.[s]?.[k]; };
const ba = { id: "ba1", name: "Basic Attack", type: "action", system: { traits: new Set(["arms", "strike", "weapon"]) }, flags: { twod12: { basic: "basicWeaponAttack" } }, getFlag };
const viaBa = SP.viaView(ba, "Charge");
check("viaView marks it, once; no via: the item itself", viaBa.viaAction === "Charge" && viaBa.name === "Basic Attack" && SP.viaView(viaBa, "Shove").viaAction === "Charge" && SP.viaView(ba, "") === ba);
check("its marks carry __via", RQ.itemIdMarks(viaBa).includes("__via:Charge") && !RQ.itemIdMarks(ba).some(m => m.startsWith("__via:")));
const lineRules = [
  { ruleType: "changesAction", what: "actionLine", line: "On Tier 2 or 3, the target is @Move[pushed|distance:1]{Pushed 1}.", when: VIA },
  { ruleType: "changesAction", what: "actionLine", cardLine: "bloodied", line: "On Tier 3, the target is @Condition[prone]{Prone}.", when: VIA }
];
const feat = { id: "f1", name: "Battering Charge (Fighter)", type: "feature", system: { rules: [CL, ...lineRules].map(x => FR.normRule(x)) }, flags: {}, getFlag };
const items = [feat];
const T = { id: "T", name: "Thaugrim", uuid: "Actor.T", type: "character", effects: [], items, itemTypes: { feature: items }, statuses: new Set(), system: {}, flags: {}, getFlag };
const onVia = HK.actionLineRules(T, viaBa), onPlain = HK.actionLineRules(T, ba);
check("the Basic Attack from the Charge's card has both lines; the plain one none", onVia.length === 2 && onPlain.length === 0, [onVia.length, onPlain.length]);
const [s1, s2] = lineRules.map(r => FR.plainText(FR.sentence(FR.normRule(r))));
console.log(`  "${s1}"\n  "${s2}"`);
check("their sentences say it next to the Action", s1 === "Adds to Basic Attack, used from their Charge: On Tier 2 or 3, the target is Pushed 1." && s2 === "Their Basic Attack, used from their Charge, on its Bloodied line: On Tier 3, the target is Prone.");

console.log("--- 3. The Charge");
const charge = { id: "ch1", name: "Charge", type: "action", system: { traits: new Set(["move", "strike"]) }, flags: { twod12: { basic: "charge" } }, getFlag };
const cl = HK.chargeLineFor(T, charge), none = HK.chargeLineFor({ ...T, items: [], itemTypes: {} }, charge), adv = HK.chargeLineFor(T, { ...charge, name: "Advance", flags: { twod12: { basic: "advance" } } });
check("on the Charge: 2 squares, through Difficult Terrain; none: neither; the Advance: neither", cl.min === 2 && cl.allowDt && none.min === null && !none.allowDt && adv.min === null && !adv.allowDt, [cl, none, adv]);
const mv = src("module/move.mjs"), cp = src("module/chargepick.mjs");
check("move.mjs: the Charge's flag takes the fewer squares and allowDt", mv.includes("min: Math.min(cfg.min || 3, cl.min ?? Infinity), allowDt: cl.allowDt,"));
check("chargepick.mjs: the line with allowDt; its minimum by squares moved, its maximum by the movement spent", cp.includes("chargePath(doc, a, aim, sd, { allowDt: !!ch.allowDt })") && cp.includes("cost = full.sqs ?? sqs") && cp.includes("if (cost[lim] > ch.max + 1e-6)") && cp.includes("chargeEnds(sqs, ch.min, last)"));
check("the card button's use carries its card's Action; the card's flag keeps it; its damage lines read it", src("module/freeuse.mjs").includes("via: (f?.itemId ? actor.items?.get?.(f.itemId)?.name") && src("module/actions.mjs").includes('via: item.viaAction ?? "",') && (src("module/actions.mjs").match(/actionLineRules\(actor, viaView\(item, f\.via\)\)/g) ?? []).length === 2);
const chg = JSON.stringify(BASIC_ACTIONS.charge);
check("the Charge card has no has(Battering Charge) (the deprecated card's Speed + 2 and Empowered)", !/has\(Battering Charge\)/.test(chg) && /@Move\[charge\|distance:speed\|min:3/.test(chg) && !/has\(Battering Charge\)/.test(src("../../book/cards/basic-actions.json")));

console.log("--- 4. The card");
const bc = JSON.parse(src("packs/_source/features/battering-charge-fighter.feature.json"));
check("Battering Charge's rules", JSON.stringify(bc.system.rules.map(({ id, ...y }) => y)) === JSON.stringify([CL, ...lineRules]) && bc.system.automation === "silver", bc.system.rules);

console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exitCode = 1;
