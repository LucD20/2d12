// Run with: node tools/tests/run.mjs (or node tools/tests/t505.mjs)
// v0.0.747 (the Effect redesign, stage 3: the readers on the compiled terms; final-spec.md section 6 and 4.6): what the stage changes on purpose.
// 1. The Save turn-around (decision 5b, row 7): a saver's "rolls against them" rules at a Save Action, turned around (Prone both ways, Vulnerable N,
// Favored and Doomed swapped). 2. Each target tested alone (rows 2 and 8): a rule aimed at one creature gives one entry for it, or an n/a entry with
// its reason. 3. A block and afterAction see the use's traits, the weapon's mode too (row 12). 4. Lingering's turn-end damage is read with its test
// (row 11). 5. A rule naming an Action shows its n/a reason on the other rolls (row 8, Cornered).
import * as K from "./t501-corpus.mjs";
K.stubs();
globalThis.CONFIG.statusEffects = K.statusEffects();
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const AU = await import(ROOTURL + "module/automation.mjs");
const FX = await import(ROOTURL + "module/effects.mjs");
const CR = await import(ROOTURL + "module/condrules.mjs");
const IN = await import(ROOTURL + "module/inline.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 600)}` : ""}`); };
let seq = 0;
const fx = (name, rules, { value = null, origin = "Actor.ogre", status = "", aim = "" } = {}) => {
  const id = `fx${++seq}`;
  return { id, uuid: `Actor.x.ActiveEffect.${id}`, name: value ? `${name} ${value}` : name, origin, disabled: false, statuses: new Set(status ? [status] : []),
    flags: { twod12: { rules: rules.map(r => FR.normRule(r)), ends: FR.normEnds({}), ifAppliedAgain: FR.normIfAppliedAgain({}), ...(aim ? { aimUuid: aim } : {}), ...(value ? { value, baseName: name } : {}) } },
    getFlag(s, k) { return s === "twod12" ? this.flags.twod12[k] : undefined; } };
};
const actor = (id, name, effects = [], o = {}) => {
  const list = [...effects]; list.get = i => list.find(e => e.id === i);
  return { id, uuid: `Actor.${id}`, name, type: "character", effects: list, statuses: new Set(list.flatMap(e => [...e.statuses])), items: [], itemTypes: { feature: [], talent: [], action: [], weapon: [], armor: [], gear: [] },
    system: { escalation: 1, bloodied: false, strained: false, apPerTurn: 4, senses: {}, speed: 5, attributes: { body: 2, mind: 1, appeal: 2, instinct: 1 }, skills: {}, ...o },
    flags: { twod12: {} }, getFlag(s, k) { return s === "twod12" ? this.flags.twod12[k] : undefined; }, getActiveTokens: () => [{ document: { uuid: `Scene.s.Token.${id}` } }] };
};
const host = name => K.ruleHosts().find(h => h.pack === "conditions" && h.name === name);
const kaela = actor("kaela", "Kaela"), goblin = actor("goblin", "Goblin Sneak"), ogre = actor("ogre", "Ogre Chieftain");
const sum = list => list.reduce((t, m) => ({ boons: t.boons + m.boons, banes: t.banes + m.banes, favored: t.favored || !!m.favored, doomed: t.doomed || !!m.doomed, bb: m.bb || t.bb }), { boons: 0, banes: 0, favored: false, doomed: false, bb: "" });
const show = x => `${x.boons} Boon ${x.banes} Bane${x.favored ? " Favored" : ""}${x.doomed ? " Doomed" : ""}${x.bb ? ` (${x.bb})` : ""}`;

console.log("--- 1. the Save turn-around (decision 5b; book, Chapter 1)");
const prone = actor("tobin", "Tobin", [fx("Prone", host("Prone").system.rules, { status: "prone" })]);
for (const [label, traits, want] of [["Prone, a [Melee] Save Action", ["melee", "spell"], "0 Boon 1 Bane (field)"], ["Prone, a [Ranged] Save Action", ["ranged", "spell"], "1 Boon 0 Bane (field)"], ["Prone, a Save Action neither Melee nor Ranged", ["spell"], "0 Boon 0 Bane"]]) {
  const got = show(sum(FX.saveTurnAround(prone, kaela, traits)));
  console.log(`  ${label}: ${got}`);
  check(`${label}: ${want}`, got === want, got);
}
for (const v of [1, 2, 3]) {
  const vul = actor(`v${v}`, "Tobin", [fx("Vulnerable", host("Vulnerable").system.rules, { value: v, status: "vulnerable" })]);
  const got = show(sum(FX.saveTurnAround(vul, kaela, ["spell"])));
  check(`Vulnerable ${v}: ${v} Banes on the Save`, got === `0 Boon ${v} Bane`, got);
}
const both = actor("vv", "Tobin", [fx("Vulnerable", host("Vulnerable").system.rules, { value: 1, status: "vulnerable" }), fx("Vulnerable", host("Vulnerable").system.rules, { value: 3, status: "vulnerable" })]);
check("two Vulnerables: the highest only (3 Banes)", show(sum(FX.saveTurnAround(both, kaela, ["spell"]))) === "0 Boon 3 Bane", show(sum(FX.saveTurnAround(both, kaela, ["spell"]))));
const fav = actor("fav", "Tobin", [fx("Exposed", [{ ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { favored: true } }])]);
const doom = actor("doom", "Tobin", [fx("Shrouded", [{ ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { doomed: true } }])]);
check("Favored against them: the Save is Doomed", show(sum(FX.saveTurnAround(fav, kaela, ["spell"]))) === "0 Boon 0 Bane Doomed", show(sum(FX.saveTurnAround(fav, kaela, ["spell"]))));
check("Doomed against them: the Save is Favored", show(sum(FX.saveTurnAround(doom, kaela, ["spell"]))) === "0 Boon 0 Bane Favored", show(sum(FX.saveTurnAround(doom, kaela, ["spell"]))));
const byOnly = actor("by", "Tobin", [fx("Blessed", [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 } }])]);
check("a rule on the saver's own rolls is not turned around", FX.saveTurnAround(byOnly, kaela, ["spell"]).length === 0);
const row = IN.saveRowMods({ actor: prone }, null, [], { actionTraits: ["melee", "spell"], user: kaela });
console.log(`  the Save card's row, Prone against a [Melee] Save Action: bane ${row.bane}, why "${row.why.join(", ")}"`);
check("the Save card's row reads it (saveRowMods)", row.bane === 1 && row.boon === 0 && /^Prone: 1 Bane \(Field\)$/.test(row.why[0] ?? ""), row);

console.log("--- 2. each target tested alone (rows 2 and 8)");
const feint = actor("k2", "Kaela", [fx("Feint (Boon)", [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["target:is:aim"] }], { aim: "Actor.goblin" })]);
const strike = new Set(["strike", "melee", "weapon", "__action"]);
const two = FX.modifierList(feint, strike, [goblin, ogre]).filter(m => /Feint/.test(m.name));
console.log(`  Feint (Boon) aimed at the Goblin, targets Goblin + Ogre: ${two.map(m => `${m.name}${m.naWhy ? ` [n/a: ${m.naWhy}]` : ""}`).join(" | ")}`);
check("two targets: one entry, for the Goblin, no n/a", two.length === 1 && /Goblin Sneak/.test(two[0].name) && !two[0].naWhy, two);
const other = FX.modifierList(feint, strike, [ogre]).filter(m => /Feint/.test(m.name));
console.log(`  the same, the Ogre alone: ${other.map(m => `${m.name}${m.naWhy ? ` [n/a: ${m.naWhy}]` : ""}`).join(" | ")}`);
check("another target: an n/a entry with its reason", other.length === 1 && other[0].match === false && /^only against /.test(other[0].naWhy ?? ""), other);

console.log("--- 3. a block and afterAction see the use's traits (row 12)");
const dazedMelee = actor("k3", "Kaela", [fx("Locked", [{ ruleType: "limits", blocksActions: true, when: ["action:trait:melee"] }])]);
check("a block of [Melee]: a Strike whose weapon's mode is Melee is blocked", !!CR.useBlockedWhy(dazedMelee, { traits: new Set(["strike", "weapon", "melee"]) }));
check("a block of [Melee]: the same Strike's item traits alone are not", !CR.useBlockedWhy(dazedMelee, { traits: new Set(["strike", "weapon"]) }));
const after = actor("k4", "Kaela", [fx("Momentum", [{ ruleType: "atMoment", moment: "actionUse", does: "damage", dice: "1d6", pool: "B", when: ["action:trait:ranged", { atLeast: ["action:paid", 2] }] }])]);
check("afterAction [Ranged], 2 AP: a ranged use for 2 AP", AU.afterUseRules(after, null, "damage", { traits: ["strike", "weapon", "ranged"], paid: 2 }).length === 1);
check("afterAction [Ranged], 2 AP: for 1 AP, not", AU.afterUseRules(after, null, "damage", { traits: ["strike", "weapon", "ranged"], paid: 1 }).length === 0);
check("afterAction [Ranged], 2 AP: the item's traits alone, not", AU.afterUseRules(after, null, "damage", { traits: ["strike", "weapon"], paid: 2 }).length === 0);

console.log("--- 4. Lingering's turn-end damage, read with its test (row 11)");
const ling = fx("Lingering", [{ ruleType: "atMoment", moment: "turnEnd", does: "damage", dice: "1d6", pool: "B" }]);
const lingGated = fx("Lingering", [{ ruleType: "atMoment", moment: "turnEnd", does: "damage", dice: "1d6", pool: "B", when: ["self:bloodied"] }]);
check("a Lingering with no test: on", CR.turnEndDamageOf(actor("k5", "Kaela", [ling]), [ling]).length === 1);
check("a Lingering whose test fails: off", CR.turnEndDamageOf(actor("k6", "Kaela", [lingGated]), [lingGated]).length === 0);
check("a Lingering whose test holds: on", CR.turnEndDamageOf(actor("k7", "Kaela", [lingGated], { bloodied: true }), [lingGated]).length === 1);

console.log("--- 5. a rule naming an Action (row 8: Cornered)");
const cornered = K.ruleHosts().find(h => /Cornered/.test(h.name));
const orc = actor("orc", "Orc Warrior", [fx("Cornered", cornered.system.rules)], { bloodied: true });
const onShove = FX.modifierList(orc, new Set(["__action", "body", "__name:shove"]), []).filter(m => /Cornered/.test(m.name));
const onStrike = FX.modifierList(orc, strike, []).filter(m => /Cornered/.test(m.name));
console.log(`  Cornered, the Bloodied Orc Warrior: on its Shove ${onShove.map(m => `${m.boons} Boon${m.naWhy ? ` [n/a: ${m.naWhy}]` : ""}`).join(", ") || "none"}; on a Strike ${onStrike.map(m => `${m.boons} Boon${m.naWhy ? ` [n/a: ${m.naWhy}]` : ""}`).join(", ") || "none"}`);
check("on its Shove: its Boon, no n/a", onShove.length === 1 && onShove[0].match !== false && !onShove[0].naWhy, onShove);
check("on a Strike: an n/a entry with its reason", onStrike.length === 1 && !!onStrike[0].naWhy, onStrike);
console.log(fails ? `${fails} FAILED` : "all ok");
