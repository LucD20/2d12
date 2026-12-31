// Run with: node tools/tests/run.mjs t712
// v0.1.3 (the Effects review, C4, H10): an "after they use an Action" rule knows the whole use: the Version's AP, the Frequency, a Reaction or not,
// the weapon. Those terms passed the check and never held ("after an Action with a Light weapon"), and so did their `not` ("after an Action that isn't
// a Reaction"). Two homebrew Actions used in the roll window, and one rule for each term and for its `not`, with an Effect of its own.
import { check, done } from "./checklist/_kit.mjs";
import { homebrew } from "./_homebrew.mjs";
import { winKit } from "./checklist/_d-window.mjs";
import { aim } from "./checklist/_kit-chain.mjs";
import { fight, pause } from "./checklist/_b-table.mjs";
const H = await homebrew(), { K, R } = H; await winKit();
const X = await K.mod("facts"), J = JSON.stringify;
(await K.mod("mapfacts")).registerMapFacts();
const log = console.log; console.log = (...a) => (/^\[twod12 Reactions\]/.test(String(a[0])) ? undefined : log(...a));
const kaela = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior");
K.stage([kaela, 0, 0], [orc, 1, 0]);
const c = await fight(K, [kaela, orc]); await c.combatants.contents[0].setFlag("twod12", "ap", 9);

const base = { targets: "One creature", vs: "armor", distance: "6" }, dmg = (dice, subtype) => [{ pool: "B", useW: false, wCount: 1, useD: false, dCount: 1, dice, useAt: false, subtype }];
const V = (ap, ...d) => [{ ap, t1: [], t2: d, t3: d }];
// Ember: a [Fire, Spell] Strike of 2 AP, a Round Action. Cut: with a Light weapon, 1 AP, At Will.
const ember = H.own(kaela, "action", "HB Ember", { ...base, traits: ["power", "ranged", "spell", "strike"], ranks: "Fire 1 • Evocation 1", frequency: "round", versions: V(2, ...dmg("4", "Fi")) });
for (const w of kaela.itemTypes.weapon) w.system.wielded = false;
const dirk = H.own(kaela, "weapon", "HB Dirk", { ...structuredClone(K.item("Dirk", "weapons").system), wielded: true });
const cut = H.own(kaela, "action", "HB Cut", { ...base, traits: ["melee", "strike", "weapon"], distance: "Weapon", frequency: "atwill", versions: V(1, ...dmg("4", "Pi")) });
const T = { // term: [Ember, Cut]
  "action:trait": ["action:trait:spell", true, false], "action:path": ["action:path:fire", true, false], "action:school": ["action:school:evocation", true, false], "action:name": ["action:name:hb-ember", true, false],
  "action:ap": [{ atLeast: ["action:ap", 2] }, true, false], "action:circle": [{ atMost: ["action:circle", 1] }, true, null], "action:paid": [{ atLeast: ["action:paid", 2] }, true, false], "action:frequency": ["action:frequency:round", true, false], "action:reaction": ["action:reaction", false, false],
  "action:moved-user": ["action:moved-user", false, false], "action:overcast": ["action:overcast", false, false], "action:rolls": ["action:rolls", true, true], "action:with-release": ["action:with-release", false, false], "action:via": ["action:via:hb-card", false, false],
  "weapon:property": ["weapon:property:light", false, true]
};
const LATER = ["action:damaged", "action:affected", "action:tier", "action:targets", "action:chosen", "weapon:is"];   // the Tier: the roll's moment; a target, a pick, the rule's own weapon: below, or t675
const claims = [...X.REGISTRY.values()].filter(f => ["action", "weapon"].includes(f.subject) && (!f.points || f.points.includes("U2"))).map(f => f.key);
check("every fact about the Action and its weapon has a case here", claims.every(k => T[k] || LATER.includes(k)), claims.filter(k => !T[k] && !LATER.includes(k)));
const rules = [], bad = [];
for (const [key, [term]] of Object.entries(T)) for (const no of [false, true]) {
  const fx = H.effect(`${no ? "not" : "is"} ${key}`, []), r = H.rule("atMoment", { moment: "actionUse", does: "givesEffect", effect: { uuid: fx.uuid, name: fx.name }, when: ["user:is:self", no ? { not: term } : term] });
  bad.push(...R.ruleIssues(r, { host: "feature" })); rules.push(r);
}
H.own(kaela, "feature", "HB Rules", { rules });
const own = H.effect("with this weapon", []); dirk.system.rules = [H.rule("atMoment", { moment: "actionUse", does: "givesEffect", effect: { uuid: own.uuid, name: own.name }, when: ["user:is:self", "weapon:is:host"] })];
check("the check accepts each of them", !bad.length, bad);

const fxOf = () => new Set(kaela.effects.map(e => e.name.replace(/ \d+$/, "")));
const after = async item => { aim(kaela, orc); await K.useWin(kaela, item, w => { w.st.forceTier = 2; K.press(w, K.rollButtons(w)[0]); }); await pause(20); const got = fxOf(); for (const e of [...kaela.effects]) if (/^(is|not|with) /.test(e.name)) await e.delete(); return got; };
for (const [item, col, what] of [[ember, 1, "a 2 AP Fire spell"], [cut, 2, "a 1 AP Strike with a Light weapon"]]) {
  const got = await after(item);
  console.log(`--- after ${what}`);
  for (const [key, row] of Object.entries(T)) check(`${J(row[0])}: ${row[col] ? "yes, and its not: no" : row[col] === null ? "unknown, and its not too" : "no, and its not: yes"}`, got.has(`is ${key}`) === !!row[col] && got.has(`not ${key}`) === (row[col] === false), [got.has(`is ${key}`), got.has(`not ${key}`)]);
  check(`the Dirk's own rule, "with this weapon": ${col === 2 ? "yes" : "no"}`, got.has("with this weapon") === (col === 2));
}
done();
