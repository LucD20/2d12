// Run with: node tools/tests/run.mjs t678 (build the packs first)
// v0.1.3 (the Effects review, C8): a Reaction's trigger reads what happened: the Critical, the weapon, the spell's Path, the AP, the damage types.
// momentFacts wrote its own Action (no weapon, no Critical, no type), so "on a Critical", "with a Light weapon" or "that deals Fire damage" never went
// off, and each one's `not` always did. Real uses here (actions.mjs useAction, its damage card applied), and a creature that watches them with one homebrew
// Reaction for each term and one for its `not`; each costs 9R, so a trigger that holds is listed as blocked and nothing waits for an answer.
// The registry (facts.mjs REGISTRY) names the terms: a fact a moment claims and has no case here fails the test.
import { homebrew } from "./_homebrew.mjs";
import { ashKit } from "./checklist/_kit-ash.mjs";
import { aim, use } from "./checklist/_kit-chain.mjs";
import { check, done } from "./checklist/_kit.mjs";
const K = await ashKit(), H = await homebrew(), X = await K.mod("facts"), Q = await K.mod("rulequery"), R = await K.mod("fxrules"), A = await K.mod("actions"), CD = await K.mod("ccdamage"), C = await K.mod("combat");
const J = JSON.stringify;
const kaela = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"), wit = K.actor("Tirza (level 1)");
K.place(kaela, 5, 5); K.place(orc, 6, 5); K.place(wit, 5, 7);
await K.ash.fight(kaela, orc, wit);

/* ---- the two uses, and what each term answers on them: true, false or null (nobody can say it: the term and its `not` close) */
// Ember: a Critical with a [Fire, Spell] Strike of 2 AP (a Round Action). Cut: a Tier 2 with a Light weapon, 1 AP (At Will).
const base = { targets: "One creature", vs: "armor", distance: "6" }, dmg = (dice, subtype, pool = "B") => [{ pool, useW: false, wCount: 1, useD: false, dCount: 1, dice, useAt: false, subtype }];
const V = (ap, ...d) => [{ ap, t1: [], t2: d, t3: d }];
const ember = H.own(kaela, "action", "HB Ember", { ...base, traits: ["power", "ranged", "spell", "strike"], ranks: "Fire 1 • Evocation 1", frequency: "round", versions: V(2, ...dmg("4", "Fi")) });
const dirk = H.own(kaela, "weapon", "HB Dirk", { ...structuredClone(K.item("Dirk", "weapons").system), wielded: true });
const cut = H.own(kaela, "action", "HB Cut", { ...base, traits: ["melee", "strike", "weapon"], distance: "Weapon", frequency: "atwill", versions: V(1, ...dmg("4", "Pi", "M")) });
const T = { // term: [Ember, Cut]
  "action:trait": ["action:trait:spell", true, false], "action:path": ["action:path:fire", true, false], "action:school": ["action:school:evocation", true, false], "action:name": ["action:name:hb-ember", true, false],
  "action:ap": [{ atLeast: ["action:ap", 2] }, true, false], "action:circle": [{ atMost: ["action:circle", 1] }, true, null], "action:paid": [{ atLeast: ["action:paid", 2] }, true, false], "action:frequency": ["action:frequency:round", true, false], "action:reaction": ["action:reaction", false, false],
  "action:moved-user": ["action:moved-user", false, false], "action:overcast": ["action:overcast", false, false], "action:rolls": ["action:rolls", true, true], "action:with-release": ["action:with-release", false, false], "action:tier": [{ atLeast: ["action:tier", 3] }, true, false], "action:via": ["action:via:hb-card", false, false],
  "weapon:property": ["weapon:property:light", false, true], "roll:critical": ["roll:critical", true, false], "roll:save": ["roll:save", false, false], "roll:check": ["roll:check", false, false], "roll:skill": ["roll:skill:stealth", false, false],
  "roll:attribute": ["roll:attribute:body", false, false],   // a [Power] and a [Weapon] roll are no Attribute's (rollsource.mjs rollTraits)
  "source:trait": ["source:trait:spell", true, false], "source:path": ["source:path:fire", true, false], "source:school": ["source:school:evocation", true, false], "source:tier": [{ atLeast: ["source:tier", 3] }, true, false], "source:direct": ["source:direct", true, true],
  "damage:pool": ["damage:pool:vigor", true, false], "damage:subtype": ["damage:subtype:fire", true, false]
};
const HOSTED = ["action:targets", "action:chosen", "weapon:is", "action:damaged", "action:affected"];   // the last two (v0.1.35): counted once the Action's results land, for the Escalation alone (t738)
//   // a relation to the rule's own item or Effect: a Reaction's trigger has none (a rule at a moment: t675's readers)
const MOMENTS = [["actionUse", "interrupt"], ["actionRoll", "trigger"], ["damage", "interrupt"], ["damage", "trigger"], ["stateChange", "trigger"]];
const claims = m => [...X.REGISTRY.values()].filter(f => ["action", "weapon", "roll", "source", "damage"].includes(f.subject) && (X.POINTS[R.MOMENT_LIST[m].point] ?? []).includes(f.subject) && (!f.points || f.points.includes(R.MOMENT_LIST[m].point)));
const none = [];
for (const [m] of MOMENTS) for (const f of claims(m)) if (!T[f.key] && !HOSTED.includes(f.key)) none.push(`${m}: ${f.key}`);
check("every fact a moment claims about its Action, roll, weapon, source or damage has a case here", !none.length, none);

// v0.1.3 (H10): what no such event can be is refused, its `not` isn't: a Reaction is never held, and an Action's own roll is no Save and no Check
const REFUSED = { actionUse: ["action:reaction"], actionRoll: ["source:trait", "source:path", "source:school", "roll:save", "roll:check", "roll:skill"] };
for (const [m, kind] of MOMENTS) for (const f of claims(m)) {
  if (!T[f.key]) continue;
  for (const no of [false, true]) {
    const when = [no ? { not: T[f.key][0] } : T[f.key][0]];
    if ((R.triggerIssues({ moment: m, when }, { kind }).length > 0) !== (!no && !!REFUSED[m]?.includes(f.key))) none.push(`${m}: ${J(when)}: ${R.triggerIssues({ moment: m, when }, { kind })}`);
    H.own(wit, "action", `${no ? "not" : "is"} ${m} ${kind} ${f.key}`, { ...base, distance: "30", traits: ["skill"], reaction: true, reactionKind: kind, reactsTo: "user", trigger: { moment: m, when }, versions: [{ ap: 9, noTiers: true }] });
  }
}
check("the check accepts each of them, and its not, but what such an event never is", !none.length, none);

/** What the moments of one use heard: "is actionRoll trigger roll:critical" -> true (it holds: blocked by its cost), false (left out). */
const heard = async act => {
  const from = K.ash.rxLines.length, out = {}; await act(); await K.ash.settle(150);
  for (const l of K.ash.rxLines.slice(from)) for (const [part, val] of [["blocked", true], ["left out", false]]) {
    const at = l.indexOf(`; ${part}: `); if (at < 0) continue;
    const to = part === "blocked" ? l.indexOf("; left out: ") : -1;
    for (const x of l.slice(at, to < 0 ? undefined : to).matchAll(/((?:is|not) \w+ \w+ [\w:-]+) \(/g)) out[x[1]] = val;
  }
  return out;
};
const wrongOf = (got, col, only = () => true) => MOMENTS.filter(([m, k]) => only(m, k)).flatMap(([m, k]) => claims(m).filter(f => T[f.key]).flatMap(f => {
  // an Action's roll has no Action behind it (that is a Save's): no source, as at the roll itself
  const want = m === "actionRoll" && f.subject === "source" ? false : T[f.key][col], a = got[`is ${m} ${k} ${f.key}`], b = got[`not ${m} ${k} ${f.key}`];
  return a === undefined || b === undefined ? [`${m} (${k}) ${f.key}: not asked`] : a === (want === true) && b === (want === false) ? [] : [`${m} (${k}) ${J(T[f.key][0])}: ${a ? "holds" : "closed"}, its not ${b ? "holds" : "closed"}`];
}));
const strike = async (item, tier) => {
  K.ash.turnOf(kaela); await C.setAP(C.combatantOf(kaela), 4); aim(kaela, orc);
  // the damage makes it Bloodied and Strained from full Health each time, so the moment stateChange comes
  await orc.update({ "system.damage.bodyLethal": Math.max(0, orc.system.bdt - 1), "system.damage.mindLethal": Math.max(0, orc.system.mdt - 1) });
  const r = await use(K, kaela, item, { tier }), msg = r.msgs.find(m => m.getFlag("twod12", "action"));
  await A.rollDamage(msg); await CD.ccDamageClick("ccApplyAll", { dataset: {} }, msg); return msg;
};
for (const [label, item, tier, col] of [["a Critical with a Fire spell of 2 AP", ember, 4, 1], ["a Tier 2 with a Light weapon, 1 AP", cut, 2, 2]]) {
  const got = await heard(() => strike(item, tier)), wrong = wrongOf(got, col);
  check(`${label}: every term, and its not`, !wrong.length, wrong);
}

console.log("--- the damage of several creatures at once (one area's), and a damage that doesn't say its types");
const M = await K.mod("moment"), from = { uuid: kaela.uuid, traits: ["area", "spell", "__path:fire"], direct: true, tier: 3 }, a = subs => ({ B: { l: 4, n: 0 }, M: { l: 0, n: 0 }, ...(subs ? { subs: { B: subs, M: {} } } : {}) });
const sub = got => ["is", "not"].map(w => got[`${w} damage interrupt damage:subtype`]);
check("two creatures: it deals Fire damage", J(sub(await heard(() => M.damageMoments([{ actor: orc, a: a({ Fi: 4 }), from }, { actor: kaela, a: a({ Fi: 4 }), from }])))) === J([true, false]));
check("Fire all stopped by an Immunity, Piercing left: not Fire", J(sub(await heard(() => M.damageMoment(orc, a({ Fi: 0, Pi: 4 }), from, true)))) === J([false, true]) && J(M.subtypesOf(a({ Fi: 0, Pi: 4 }))) === J(["Pi"]));
check("no types said: neither", J(sub(await heard(() => M.damageMoment(orc, a(null), from, true)))) === J([false, false]) && M.subtypesOf(a(null)) === null);

console.log("--- a reader that doesn't say it (what momentFacts makes of it)");
const ask = (action, when, more = {}) => Q.triggerTest([when], Q.momentFacts("actionRoll", { self: wit, user: { actor: kaela, side: "enemy" }, targets: [{ actor: orc, tier: 3 }], action, ...more })).answer;
for (const [label, action, t, more] of [["the Critical", { traits: ["strike"], name: "x" }, "roll:critical"], ["a [Weapon] Action's weapon", { traits: ["strike", "weapon"], name: "x" }, "weapon:property:light"], ["the AP of an Action with two Versions", { item: { system: { traits: ["strike"], versions: [{ ap: 1 }, { ap: 3 }] } } }, { atLeast: ["action:ap", 1] }], ["the roll's Attribute", { traits: ["strike"], name: "x" }, "roll:attribute:body"]])
  check(`${label}: unknown, and its not`, ask(action, t, more) === "unknown" && ask(action, { not: t }, more) === "unknown", [ask(action, t, more), ask(action, { not: t }, more)]);
check("an Action that uses no weapon: no, and its not holds", ask({ traits: ["spell"], name: "x" }, "weapon:property:light") === "fails" && ask({ traits: ["spell"], name: "x" }, { not: "weapon:property:light" }) === "holds");
check("the weapon a caller names", ask({ traits: ["strike", "weapon"] }, "weapon:property:light", { weapon: dirk }) === "holds" && ask({ traits: ["strike", "weapon"] }, "weapon:property:light", { weapon: null }) === "fails");
console.log("--- a thrown melee weapon: the use says its mode, the weapon adds its properties only (Reviewer B: \"a [Melee] Strike\" held on a thrown Dirk)");
{
  // what actions.mjs useTraitsOf hands over for a Dirk used [Ranged]
  const traits = new Set(["strike", "weapon", "ranged"]), at = (m, t) => Q.triggerTest([t], Q.momentFacts(m, { self: wit, user: { actor: kaela, side: "enemy" }, targets: [{ actor: orc, tier: 2, crit: false }], action: { item: cut, traits, ap: 1, weapon: dirk }, weapon: dirk })).answer;
  for (const m of ["actionUse", "actionRoll"]) {
    const got = ["action:trait:melee", { not: "action:trait:melee" }, "action:trait:ranged", "weapon:property:light", "weapon:property:melee", "weapon:property:thrown"].map(t => at(m, t));
    check(`${m}: not [Melee], [Ranged], still a Light, Thrown, Melee weapon`, got.join() === "fails,holds,holds,holds,holds,holds", got);
  }
}
done();
