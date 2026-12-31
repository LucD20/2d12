// Run with: node tools/tests/run.mjs (or node tools/tests/t593.mjs; build the packs first)
// v0.0.875 (E7 of foundry/party1-auto-plan.md; Lucas, 2026-12-19: "Build with the warning"): Reach Spell and Weapon Infusion. changesAction
// `distance` (plus, bandsPlus, setTo, ifShorter) and `traits` (gains, loses) (fxrules.mjs), the item's view while it is used (split.mjs
// changedDistance / changedView, hooks.mjs actionChangesFor, actions.mjs), and the warning when a Power or [Spell] Action's target is beyond its Distance.
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const SP = await import(ROOTURL + "module/split.mjs");
const HK = await import(ROOTURL + "module/hooks.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const PS = ["action:trait:power", "action:trait:strike"];
const RS = { ruleType: "changesAction", what: "distance", plus: 3, bandsPlus: 2, when: ["action:trait:spell"] };
const TH = { ruleType: "changesAction", what: "distance", setTo: "4/8/12", ifShorter: true, when: PS };
const RE = { ruleType: "changesAction", what: "traits", gains: ["melee"], loses: ["ranged"], when: PS };

console.log("--- 1. The rules");
const a = FR.normRule(RS), t = FR.normRule(TH), r = FR.normRule(RE);
check("distance keeps plus and bandsPlus; setTo is normalized; ifShorter kept", a.plus === 3 && a.bandsPlus === 2 && t.setTo === "4/8/12" && t.ifShorter === true, [a, t]);
check("setTo from \"4 / 8 / 12 sq.\"", FR.normRule({ ...TH, setTo: "4 / 8 / 12 sq." }).setTo === "4/8/12");
check("a bare distance rule is +1", FR.normRule({ ruleType: "changesAction", what: "distance" }).plus === 1);
check("traits from comma strings, an unknown trait dropped", (x => JSON.stringify(x.gains) === '["melee"]' && JSON.stringify(x.loses) === '["ranged"]')(FR.normRule({ ...RE, gains: "melee, flying", loses: "ranged" })));
check("another what keeps none of them", (x => x.plus === undefined && x.setTo === undefined && x.gains === undefined)(FR.normRule({ ruleType: "changesAction", what: "evadeSquares", squares: 1, plus: 2, setTo: "3", gains: ["melee"] })));
check("no issue", ![a, t, r].some(x => FR.ruleIssues(x).length), [a, t, r].map(x => FR.ruleIssues(x)));
const [sa, st, sr] = [a, t, r].map(x => FR.plainText(FR.sentence(x)));
console.log(`  "${sa}" | "${FR.ruleLabel(a)}"\n  "${st}" | "${FR.ruleLabel(t)}"\n  "${sr}" | "${FR.ruleLabel(r)}"`);
check("their sentences", /^Their \[Spell\] Actions have \+3 sq\. Distance \(or \+2 sq\. to each range band\)/.test(sa) && /^Their \[Power\] \[Strike\] Actions have a Distance of 4 \/ 8 \/ 12 sq\. if theirs is shorter/.test(st) && /^Their \[Power\] \[Strike\] Actions gain \[Melee\] and lose \[Ranged\]/.test(sr), [sa, st, sr]);
check("their labels", FR.ruleLabel(a) === "Distance +3" && FR.ruleLabel(t) === "Distance 4/8/12 (if shorter)" && FR.ruleLabel(r) === "+Melee −Ranged", [FR.ruleLabel(a), FR.ruleLabel(t), FR.ruleLabel(r)]);
check("the editor: its lines and controls", /L\("distance", "distance"/.test(src("module/fxlines.mjs")) && /L\("traitChange", "traits"/.test(src("module/fxlines.mjs")) && /\["distance", "Distance"\]/.test(src("module/fxsheet.mjs")) && /\["traits", "Traits"\]/.test(src("module/fxsheet.mjs")));

console.log("--- 2. The Distance");
check("in squares or not", JSON.stringify(SP.distanceNums("6")) === "[6]" && JSON.stringify(SP.distanceNums("4 / 8 / 12 sq.")) === "[4,8,12]" && SP.distanceNums("Reach") === null && SP.distanceNums("self") === null && SP.distanceNums("") === null);
check("+3 to one number, +2 to each band", SP.changedDistance("6", [a]) === "9" && SP.changedDistance("4 / 8 / 12 sq.", [a]) === "6/10/14");
check("Thrown: 3 becomes 4/8/12; 20 stays", SP.changedDistance("3", [t]) === "4/8/12" && SP.changedDistance("20", [t]) === "20");
check("Reach: set to 2 even when longer; Reach, Self and Weapon unchanged", SP.changedDistance("4 / 8 / 12 sq.", [FR.normRule({ ...TH, setTo: "2", ifShorter: false })]) === "2" && ["Reach", "self", "weapon"].every(x => SP.changedDistance(x, [a]) === x));

console.log("--- 3. The view");
const item = (sys) => ({ id: "x", name: "Blast", type: "action", system: { traits: new Set(["power", "strike", "ranged"]), distance: "4 / 8 / 12 sq.", ...sys } });
const v1 = SP.changedView(item({}), { distance: [FR.normRule({ ...TH, setTo: "2", ifShorter: false })], traits: [FR.normRule(RE)] });
check("Reach's view: 2 sq., [Melee] not [Ranged], marked", v1?.system.distance === "2" && v1.system.traits.has("melee") && !v1.system.traits.has("ranged") && v1.changedView === true && v1.name === "Blast", v1?.system);
const v2 = SP.changedView(item({ distance: "6", areaCfg: { within: 6, size: 1 } }), { distance: [a], traits: [] });
check("Reach Spell on an Area placed within 6: the Distance and within +3", v2?.system.distance === "9" && v2.system.areaCfg.within === 9 && v2.system.areaCfg.size === 1, v2?.system);
{
  // v0.1.22 (the audit, C1-011): an optional distance rule: the user chooses; until then the Action keeps its own
  const op = FR.normRule({ ruleType: "changesAction", what: "distance", setTo: "4/8/12", optional: true, when: PS }), far = item({ distance: "10/20/30" }), ch = { distance: [op], traits: [] };
  check("optional: both Distances, the longer one too", JSON.stringify(SP.changeChoice(far, ch)) === '{"own":"10/20/30","other":"4/8/12","gains":[],"loses":[]}', SP.changeChoice(far, ch));
  check("optional: its own until it is chosen", SP.changedView(far, ch) === null && SP.changedView(far, { ...ch, optional: true })?.system.distance === "4/8/12");
  check("nothing to choose: no optional rule, the same Distance, or Reach", SP.changeChoice(far, { distance: [FR.normRule(TH)], traits: [] }) === null && SP.changeChoice(item({ distance: "4/8/12" }), ch) === null && SP.changeChoice(item({ distance: "Reach" }), ch) === null);
  // v0.1.36 (Weapon Infusion, thrown: "if you do, it loses [Melee] and gains [Ranged]"): the same question brings the traits, also when the Distance is the same
  const tr = FR.normRule({ ruleType: "changesAction", what: "traits", gains: ["ranged"], loses: ["melee"], optional: true, when: PS }), both = { distance: [op], traits: [tr] }, near = item({ distance: "4/8/12", traits: new Set(["power", "strike", "melee"]) });
  check("optional traits: asked with the Distance, the same one too", JSON.stringify(SP.changeChoice(near, both)) === '{"own":"4/8/12","other":"4/8/12","gains":["ranged"],"loses":["melee"]}', SP.changeChoice(near, both));
  check("not chosen: neither; chosen: both", SP.changedView(near, both) === null && (v => v.system.traits.has("ranged") && !v.system.traits.has("melee"))(SP.changedView(near, { ...both, optional: true })));
  check("its sentence and label", /^Their .*Actions? gains? \[Ranged\] and loses? \[Melee\] if (its|their) user wants it|if its user wants it/.test(FR.plainText(FR.sentence(tr))) && FR.ruleLabel(tr).startsWith("May: "), FR.plainText(FR.sentence(tr)));
}
check("nothing to change: no view", SP.changedView(item({}), { distance: [], traits: [] }) === null && SP.changedView(item({ distance: "Reach" }), { distance: [a], traits: [] }) === null);

console.log("--- 4. On the actor");
const getFlag = function (s, k) { return this.flags?.[s]?.[k]; };
// the Effect's rules on a Feature (as t592): the same rule query reads both
const feat = (name, rules) => ({ id: "f1", name, type: "feature", system: { rules: rules.map(x => FR.normRule(x)) }, flags: {}, getFlag });
const items = [feat("Weapon Infusion (Reach)", [{ ...TH, setTo: "2", ifShorter: false }, RE])];
const ACT = { id: "R", name: "Ragde", uuid: "Actor.R", type: "character", effects: [], items, itemTypes: { feature: items }, statuses: new Set(), system: {}, flags: {}, getFlag };
const blast = item({}), spell = { id: "s", name: "Mind Needle", type: "action", system: { traits: new Set(["spell", "witch"]), distance: "6" } };
const cb = HK.actionChangesFor(ACT, blast), cs = HK.actionChangesFor(ACT, spell);
console.log(`  ${JSON.stringify(cb, (k, v) => (k === "id" ? undefined : v))} | ${JSON.stringify(cs)}`);
check("a [Power, Strike] Action answers both rules", cb?.distance?.length === 1 && JSON.stringify(cb.traits.map(r => [r.gains, r.loses])) === '[[["melee"],["ranged"]]]', cb);
check("a [Spell] Action answers neither", cs && !cs.distance.length && !cs.traits.length, cs);

console.log("--- 5. actions.mjs");
const act = src("module/actions.mjs");
check("the view after the Mode and the Version without an Area", act.indexOf("modeView(item, mode)") < act.indexOf("actionChangesFor(actor, item, { newAction:") && act.includes("if (!item.changedView)"));
check("the warning: Power or [Spell], no weapon, never a block", /it\.traits\.has\("power"\) \|\| it\.traits\.has\("spell"\)/.test(act) && act.includes("is out of range: ${sq} squares away, ${dn ? `the Distance is "));

console.log("--- 6. The cards");
const J = f => JSON.parse(src(`packs/_source/${f}`));
const reach = J("effects/reach-spell.effect.json"), wr = J("effects/weapon-infusion-reach.effect.json"), wt = J("effects/weapon-infusion-thrown.effect.json");
const strip = x => x.system.rules.map(({ id, ...y }) => y);
// v0.0.881 (Lucas, 2026-12-19: "Double the Distance"; "When the Action resolves"): times 2 and a card line; it ends once the spell is rolled
check("Reach Spell's Effect", JSON.stringify(strip(reach)) === JSON.stringify([{ ruleType: "changesAction", what: "distance", times: 2, when: ["action:trait:spell"] }, { ruleType: "changesAction", what: "actionLine", line: "Reach Spell: its Distance is doubled.", when: ["action:trait:spell"] }]) && reach.system.appliedToUser && reach.system.ends.theyUseAction && !reach.system.ends.theyUseAction.lastsThroughIt && reach.system.ends.duration.until === "endOfTurn");
check("Weapon Infusion (Reach)", JSON.stringify(strip(wr).slice(0, 2)) === JSON.stringify([{ ruleType: "changesAction", what: "distance", setTo: "2", when: PS }, RE]) && strip(wr)[2]?.what === "actionLine" && !wr.system.ends.theyUseAction?.lastsThroughIt);
check("Weapon Infusion (Thrown) lasts through its Action (its Push is read with the damage)", !!wt.system.ends.theyUseAction?.lastsThroughIt);
check("Weapon Infusion (Thrown): Distance and the Push line", JSON.stringify(strip(wt)[0]) === JSON.stringify({ ruleType: "changesAction", what: "distance", setTo: "4/8/12", optional: true, when: PS }) && strip(wt)[1].what === "traits" && strip(wt)[1].optional && strip(wt)[2].what === "actionLine" && /@Move\[pushed\|distance:1\]/.test(strip(wt)[2].line));
const ra = J("actions/reach-spell.action.json"), wa = J("actions/weapon-infusion.action.json");
check("Reach Spell's Action applies it", ra.system.versions[0].fx.all[0]?.uuid?.endsWith(reach._id) && ra.system.automation === "gold");
check("Weapon Infusion: a Mode per form, each with its Effect", JSON.stringify(wa.system.versions.map(v => v.mode)) === '["Reach","Thrown"]' && wa.system.versions[0].fx.all[0]?.uuid?.endsWith(wr._id) && wa.system.versions[1].fx.all[0]?.uuid?.endsWith(wt._id) && !/@Move/.test(wa.system.versions[1].effects));

console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exitCode = 1;
