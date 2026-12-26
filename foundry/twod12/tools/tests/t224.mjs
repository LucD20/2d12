// Run with: node tools/tests/run.mjs (or node tools/tests/t224.mjs)
// v0.0.323 PACK EFFECT-SHEET (Lucas's design, foundry/mockups/effect-sheet-brief.md, section 9): the rules model (module/fxrules.mjs), the view
// (module/fxsheet.mjs), and what the readers learned. The brief's sentences word for word; every rule of the packs read the same twice; the Action filter (Chapter 1's roll kinds); formulas; "Next one only"; named bonuses; "Increase by";
// the Movement limit; the hover card's merged limits and the Ends sentence.
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = new URL("../../", import.meta.url).pathname;
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {} };
const R = await import(ROOTURL + "module/fxrules.mjs");
const V = await import(ROOTURL + "module/fxsheet.mjs");
const { itemRules, itemEnds, spendableIds } = await import(ROOTURL + "module/rulequery.mjs");
const { topStep } = await import(ROOTURL + "module/calc.mjs");
const { tally } = await import(ROOTURL + "module/rolldlg.mjs");
const say = (r, ctx = {}) => R.plainText(R.sentence(r, { originName: "Ogre Chieftain", ...ctx }));
const D = (ruleType, o = {}) => R.normRule({ id: R.newRuleId(), ruleType, ...o });   // v0.0.750: the rule as written (defaultRule adds the editor's defaults)

console.log("--- 5.1 On matching Actions (the brief's examples)");
console.log(say(D("rolls", { whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: ["self:sees:origin"] })));
console.log(say(D("rolls", { whoseRolls: "theirs", nextRollOnly: true, boonsAndBanes: { boons: 1 }, empowered: { amount: 1 }, when: ["action:trait:strike", "target:mark:marked"] })));
console.log(say(D("rolls", { whoseRolls: "theirs", oncePer: "round", extraDamage: [{ dice: "1d6", pool: "B", subtype: "Ho", tiers: [2, 3] }, { dice: "1d4", pool: "M", subtype: "Ps", tiers: [3], effect: { uuid: "F" } }], when: ["action:trait:strike"] }), { names: { F: "Frightened" } }));
console.log(say(D("rolls", { whoseRolls: "theirs", ignores: { lowCover: true, rangeBanes: "one" }, when: ["action:trait:projectile"] })));
console.log(say(D("rolls", { whoseRolls: "theirs", showsNote: { title: "Brute Force", text: "x" }, when: ["roll:attribute:body"] })));
console.log(say(D("rolls", { whoseRolls: "againstThem", boonsAndBanes: { banes: 1 }, when: [{ not: "user:is:origin" }] })), "|", say(D("rolls", { whoseRolls: "theirs", boonsAndBanes: { boons: 5 } })), "|", say(D("rolls", { whoseRolls: "theirs" })));
console.log("a when in its words:", [["action:trait:melee", "action:trait:strike", { not: "action:trait:divine" }], ["action:trait:strike", { or: ["action:trait:melee", "action:trait:ranged"] }, { not: "action:trait:fear" }], []].map(w => R.whenText(w) || "any Action").join(" | "));
console.log("list labels:", ["rolls", "grants", "aura", "stats", "atMoment", "changesAction", "limits", "senses"].map(k => R.ruleLabel(R.defaultRule(k))).join(" | "));
console.log("part summaries:", R.partSummary(D("rolls", { whoseRolls: "theirs", boonsAndBanes: { boons: 1 } }), "boonsAndBanes"), "|", R.partSummary(D("rolls", { whoseRolls: "theirs" }), "boonsAndBanes"), "|", R.partSummary(D("rolls", { whoseRolls: "theirs", ignores: { lowCover: true, rangeBanes: "one" } }), "ignores"));

console.log("--- 5.2 to 5.8");
const val = o => say(D("stats", o));
console.log([val({ stat: "defense", defense: "every", amount: 1, countsAs: "bonus", named: "support" }), val({ stat: "defense", defense: "ward", amount: 1, countsAs: "increase" }), val({ stat: "speed", amount: 4, countsAs: "setTo" }), val({ stat: "speed", amount: 2, countsAs: "bonus" }), val({ stat: "rally", amount: "@origin.pow + 2" }), val({ stat: "immunity", subtype: "Fi" })].join("\n"));
const names = { S: "Sickened", Z: "Radiant Zeal", B: "Beacon's Step", W: "Weapon Attack", M: "Mark Quarry", BW: "Beacon's Ward" };
const g = o => say(D("grants", o), { names });
console.log([g({ effect: { uuid: "S" }, effectValue: { how: "raiseTo", amount: 1 } }), say(D("atMoment", { moment: "turnStart", when: ["user:is:self"], does: "givesEffect", effect: { uuid: "Z" } }), { names }), say(D("atMoment", { moment: "damage", when: ["user:is:self", "damage:pool:vigor"], does: "givesEffect", effect: { uuid: "S" }, effectValue: { how: "raiseTo", amount: 1 } }), { names }),
  g({ action: { uuid: "B" }, actionAs: "known" }), g({ action: { uuid: "W" }, actionAs: "uses", tierRiders: [{ tiers: [3], text: "the target is Hindered" }] }), say(D("atMoment", { moment: "encounterStart", does: "offersAction", action: { uuid: "M" } }), { names })].join("\n"));
console.log([say(D("changesAction", { what: "weaponProperty", weapons: "fists", gainsOrLoses: "loses", property: "nonthreatening" })), say(D("changesAction", { what: "startingMastery", masteryProperty: "projectile", masteryValue: 3 })), say(D("atMoment", { moment: "stateChange", does: "raisesEscalation", when: ["target:ally", { or: ["target:becomes:bloodied", "target:becomes:down"] }, { atMost: ["target:distance", 5] }] })), say(D("stats", { stat: "frequencyUses", frequency: "encounter" })), say(D("aura", { size: 2, inside: [{ row: "givesEffect", affects: "allies", alsoOrigin: true, effect: { uuid: "BW" } }] }), { names }), say(D("aura", { size: "@origin.pow", inside: [{ row: "givesEffect", affects: "allies", alsoOrigin: true, effect: { uuid: "BW" } }] }), { names }), say(D("senses", { light: { bright: 1, dim: 2, color: "#ffd27a", alpha: 0.5 } })), say(D("limits", { movement: { direction: "closerToOrigin", is: "notAllowed" }, when: ["self:sees:origin"] }))].join("\n"));

console.log("--- the hover card: shared limits merged, then the rest; Ends");
const fr = [D("rolls", { whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: ["self:sees:origin"] }), D("limits", { movement: { direction: "closerToOrigin", is: "notAllowed" }, when: ["self:sees:origin"] })];
console.log(R.hoverCardText(fr, { duration: { until: "rounds", rounds: 1 }, save: { attribute: "appeal", dc: 13, rolled: "endOfTurn", onTier2: "ends" }, originBecomes: ["down"] }, { originName: "Ogre Chieftain" }));
console.log(R.hoverCardText([...fr, D("rolls", { whoseRolls: "theirs" }), D("senses", { light: { bright: 1, dim: 2, color: "#ffd27a", alpha: 0.5 } })], {}, { originName: "Ogre Chieftain" }), "(the empty rule is left out)");
for (const e of [{}, { duration: { until: "endOfTurn" } }, { duration: { until: "endOfEncounter" } }, { save: { attribute: "instinct", dc: 15, rolled: "withShakeOff", onTier2: "ends" } }, { save: { attribute: "betterOfMindAppeal", dc: "origin", rolled: "endOfTurn", onTier2: "ends" } }, { theyUseAction: { when: ["action:trait:strike"] } }, { originBecomes: ["down"], theyUseAction: true }])
  console.log(R.endsSentence(e, { originName: "Ogre Chieftain" }), "|", JSON.stringify(R.endsSummaries(e, { originName: "Ogre Chieftain" })));

console.log("--- canonical rules across every Effect, Feature and Talent of the packs");
const items = [];
const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { if (f.isDirectory()) walk(`${d}/${f.name}`); else if (f.name.endsWith(".json")) { const j = JSON.parse(fs.readFileSync(`${d}/${f.name}`, "utf8")); items.push(j); for (const it of j.items ?? []) items.push(it); } } };
walk(ROOT + "packs/_source");
const stripId = rs => rs.map(({ id, ...rest }) => rest);
let n = 0; const differ = [], seen = new Set();
for (const it of items) {
  if (!["effect", "feature", "talent"].includes(it.type) || !it.system) continue;
  const key = `${it.type}|${it.name}`; if (seen.has(key)) continue; seen.add(key);
  const rs = itemRules(it.system, it.type);
  if (!rs.length) continue;
  n++;
  const twice = rs.map(R.normRule);
  if (JSON.stringify(stripId(rs)) !== JSON.stringify(stripId(twice))) differ.push(it.name);
}
console.log(`${n} items checked; differ: ${differ.join(", ") || "none"}`);

console.log("--- the Action filter (Chapter 1: an Attribute's Rolls are its Checks, Saves and Attribute Actions; Save and Check by roll kind)");
const roll = (...k) => new Set(k);
const rolls = { "Body Check": roll("body", "__check"), "Body Save": roll("body", "__save"), "Body Action (Shove)": roll("body", "handle", "strike", "__action", "__attr", "__attack"), "Weapon Strike (no Attribute: pack MOD)": roll("weapon", "strike", "melee", "__action", "__attack"), "Mind Save": roll("mind", "__save") };
const RQ = await import(ROOTURL + "module/rulequery.mjs"), FX = await import(ROOTURL + "module/facts.mjs");
for (const [label, w] of [["[Body]", ["roll:attribute:body"]], ["[Save]", ["roll:save"]], ["[Check]", ["roll:check"]], ["[Body, Save]", ["roll:attribute:body", "roll:save"]], ["one of [Body] or [Mind], not [Strike]", [{ or: ["roll:attribute:body", "roll:attribute:mind"] }, { not: "action:trait:strike" }]], ["[Strike]", ["action:trait:strike"]]])
  console.log(label.padEnd(36), Object.entries(rolls).map(([k, t]) => `${k}: ${FX.testWhen(w, RQ.rollFacts(null, t)).answer === "holds" ? "yes" : "no"}`).join(" | "));

console.log("--- formulas");
const vals = { origin: { pow: 3, body: 2 }, target: { pow: 1, body: 5 } };
for (const f of ["@origin.pow + 2", "floor(@target.body / 2)", "ceil(@target.body ÷ 2) × 2", "2", "", "@origin.pow + banana", "@origin.luck", "1d6 + 2"]) console.log(JSON.stringify(f).padEnd(30), JSON.stringify(R.evalFormula(f, vals)));
console.log("dice in damage:", JSON.stringify(R.evalFormula("1d6 + @origin.pow", vals, { dice: true })), "| words:", R.formulaWords("@origin.pow + 2"), "| oldFormula is gone (v0.0.739, formula.mjs reads @origin. itself):", R.oldFormula === undefined);

console.log("--- Next one only: spent rules; the effect ends when every spendable rule is spent");
const r1 = D("rolls", { id: "a", whoseRolls: "theirs", nextRollOnly: true, boonsAndBanes: { boons: 1 } }), r2 = D("rolls", { id: "b", whoseRolls: "theirs", nextRollOnly: true, empowered: { amount: 1 } }), r3 = D("limits", { id: "c", movement: { direction: "closerToOrigin", is: "notAllowed" } });
// v0.1.3: automation.mjs markSpent itself (its own copy of the question is gone)
const { markSpent } = await import(ROOTURL + "module/automation.mjs");
const spend = async (rules, ...ids) => {
  let gone = false;
  const fl = { rules }, e = { id: "fx", name: "Feint", flags: { twod12: fl }, getFlag: (s, k) => fl[k], setFlag: async (s, k, v) => { fl[k] = v; }, delete: async () => { gone = true; } };
  const actor = { uuid: "Actor.s", isOwner: true, effects: Object.assign([e], { get: id => (id === "fx" ? e : undefined) }) };
  for (const id of ids) await markSpent(actor, [`fx|${id}`]);
  return `${gone ? "ends" : "stays"} (${(fl.spent ?? []).join(", ") || "none"})`;
};
console.log("none spent:", await spend([r1, r2, r3]), "| a:", await spend([r1, r2, r3], "a"), "| a and b (the Movement limit is passive):", await spend([r1, r2, r3], "a", "b"), "| only passive rules:", await spend([r3], "c"));
console.log("spendableIds:", JSON.stringify(spendableIds([r1, r2, r3])));

console.log("--- named bonuses (the book's Stacking, v0.0.778): all add up, a name to +2 and -2, the whole to 4 (the 4 cases: t531)");
const b = (...l) => { const t = R.bonusTotal(l.map(([name, n]) => ({ name, n }))); return `${t.total}${t.cut.length ? ` (${t.cut.map(c => `${c.name} ${c.n}`).join(", ")})` : ""}`; };
console.log("Support 1 + Field 1:", b(["support", 1], ["field", 1]), "| Support 1 + Support 2:", b(["support", 1], ["support", 2]), "| unnamed 2 + unnamed 1:", b(["", 2], ["", 1]), "| unnamed 2 + Support 1:", b(["", 2], ["support", 1]), "| unnamed 1 + Support 1 + Field 1:", b(["", 1], ["support", 1], ["field", 1]), "| with a -1 penalty:", b(["support", 1], ["", -1]));

console.log("--- Increase by (Empowered and Enfeebled)");
console.log("Set 2 + Set 1:", topStep([{ n: 2 }, { n: 1 }]), "| Set 2 + Increase 1:", topStep([{ n: 2 }, { n: 1, inc: true }]), "| Increase 1 alone:", topStep([{ n: 1, inc: true }]));
const t = tally([{ kind: "emp", n: 2, label: "A", start: "on" }, { kind: "emp", n: 1, inc: true, label: "Vow", start: "on" }], {});
console.log("the roll dialog's tally: Empowered", t.emp);

console.log("--- the Movement limit (move.mjs moveLimitBreaks)");
const MLB = R.moveLimitBreaks;
console.log("move.mjs uses it:", fs.readFileSync(ROOT + "module/move.mjs", "utf8").includes("moveLimitBreaks(l.dir"));
console.log("closer 4 -> 3:", MLB("closerToOrigin", 4, 3), "| closer 4 -> 4:", MLB("closerToOrigin", 4, 4), "| closer 4 -> 5:", MLB("closerToOrigin", 4, 5), "| away 4 -> 5:", MLB("awayFromOrigin", 4, 5));

console.log("--- the view (fxsheet.mjs)");
const all = Object.keys(R.RULE_TYPES).map(k => R.defaultRule(k));
const html = V.fxTabHtml({ host: "effect", name: "Frightened", rules: [...fr, ...all], ends: {}, originName: "Ogre Chieftain", applied: { spent: [] } });
// v0.0.752 (stage 6): each rule closed as its sentence; the opened one has its Delete; "+ New rule" lists the ten types.
console.log("one row per rule:", (html.match(/class="fl-rule[ "]/g) ?? []).length === fr.length + all.length, "| a Delete on the opened rule only:", (V.fxTabHtml({ host: "effect", rules: [...fr, ...all], sel: all[0].id }).match(/data-fr="del"/g) ?? []).length === 1, "| + New rule lists the ten types:", (V.fxTabHtml({ host: "effect", rules: [], newType: true }).match(/data-fr="newtype"/g) ?? []).length === 10);
console.log("each kind has a pane:", all.every(r => V.fxTabHtml({ host: "talent", rules: all, sel: r.id }).includes(`data-rid="${r.id}"`)), "| Ends rows:", (V.fxTabHtml({ host: "effect", name: "Frightened", rules: [], ends: {}, add: "@ends" }).match(/data-fr="has" data-f="ends\.(duration|save|originBecomes|theyUseAction)"/g) ?? []).length, "| a Passive has no Ends:", !V.fxTabHtml({ host: "feature", rules: fr }).includes("fl-ends"));   // v0.0.753: the endings are offered in "+ Add an ending"
console.log("the hover card is plain:", /<div class="fr-tip"[^>]*><b>Frightened<\/b> While they see Ogre Chieftain: 1 Bane/.test(html), "| the pane's sentence is colored:", /class="fr-bn">1 Bane/.test(html));
const up = V.saveUpdate(fr, { save: { attribute: "body", dc: 13, rolled: "endOfTurn", onTier2: "ends" } }, "effect");
console.log("one save writes:", Object.keys(up).join(", "));
console.log("the built hover text keeps {origin} for the applied copy:", up["system.autoHover"]);

console.log("--- v0.0.324 (Lucas on v0.0.323): Defense and Resist / Weak as formulas; no origin switch; the formula names at hand");
const dF = D("stats", { stat: "defense", defense: "every", amount: "@origin.pow", countsAs: "bonus" }), rF = D("stats", { stat: "resistance", subtype: "Fi", amount: "@target.body + 1" });
console.log(say(dF), "|", say(rF));
console.log("a number stays a number:", R.normRule(D("stats", { stat: "resistance", amount: 3 })).amount);
const html2 = V.fxTabHtml({ host: "effect", name: "X", rules: [dF], ends: {} });
console.log("no origin switch:", !html2.includes("@originFromUser"), "| the names list beside the formula:", V.FORMULA_TIP.includes("Power Modifier") && !/<name>/.test(V.FORMULA_TIP), "| no light preview:", !V.fxTabHtml({ host: "effect", rules: [D("senses", { light: { bright: 1, dim: 2, color: "#ffd27a", alpha: 0.5 } })] }).includes("fr-lightpv"));
