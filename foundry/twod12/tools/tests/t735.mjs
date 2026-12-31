// v0.1.3 (the Effects review: C17, H8, M1, M11, M16): a rule's sentence says every term of its `when` and every part it has. Pure.
import * as K from "./t501-corpus.mjs";
K.stubs();
globalThis.CONFIG.statusEffects = K.statusEffects();
const R = await import("../../module/fxrules.mjs");
const F = await import("../../module/facts.mjs");
let bad = 0;
const t = (name, ok, x = "") => { if (!ok) bad++; console.log(`${ok ? "ok" : "FAIL"} ${name}${ok ? "" : ` ${typeof x === "string" ? x : JSON.stringify(x)}`}`); };
const say = (r, c = {}) => R.plainText(R.sentence(r, { host: "effect", originName: "Oren", ...c }));
const row = (r, c = {}) => R.plainText(R.rowSentence(r, { originName: "Oren", ...c }));

/* 1. every term a type accepts changes its sentence, and no mark is left raw */
const fx = { effect: { uuid: "", name: "Flow" } }, roll = (x, whose = "theirs") => ({ ruleType: "rolls", whoseRolls: whose, ...x }), st = (stat, x = {}) => ({ ruleType: "stats", stat, amount: 2, ...x });
const ch = (what, x = {}, when = []) => ({ ruleType: "changesAction", what, ...x, ...(when.length ? { when } : {}) }), at = (moment, does, x = {}) => ({ ruleType: "atMoment", moment, does, ...x }), lim = x => ({ ruleType: "limits", ...x });
const bb = { boonsAndBanes: { boons: 1, banes: 0 } }, dmg = { extraDamage: [{ dice: "1d6", pool: "B", subtype: "", tiers: [1, 2, 3] }] };
const BASES = {
  "rolls: Boons": roll(bb), "rolls: Empowered": roll({ empowered: { amount: 1 } }), "rolls: extra damage": roll(dmg), "rolls: an Effect, no dice": roll({ extraDamage: [{ dice: "", pool: "B", subtype: "", tiers: [2, 3], ...fx }] }),
  "rolls: less damage": roll({ lessDamage: { dice: "1d6" } }), "rolls: ignores cover": roll({ ignores: { lowCover: true } }), "rolls: a note": roll({ showsNote: { title: "N", text: "x" } }), "rolls against them: Boons": roll(bb, "againstThem"), "rolls against them: extra damage": roll(dmg, "againstThem"),
  "stats: Defense": st("defense", { defense: "ward", countsAs: "bonus" }), "stats: Speed": st("speed", { countsAs: "bonus" }), "stats: Resistance": st("resistance", { subtype: "Fi" }), "stats: Immunity": st("immunity", { subtype: "Fi" }), "stats: Guard": st("guard"), "stats: Rally": st("rally"),
  "stats: Attributes": st("attributes", { attributes: ["body"] }), "stats: Frequency": st("frequencyUses", { frequency: "round" }), "stats: Overcast": st("overcastRank"), "stats: Size Rank": st("sizeRank"), "stats: Surge": st("surgeStart"),
  "AP: more": { ruleType: "actionPoints", how: "moreAtTurnStart", amount: 1 }, "AP: less": { ruleType: "actionPoints", how: "regainsLess", amount: 1 },
  "moment: turn start": at("turnStart", "givesEffect", fx), "moment: turn end": at("turnEnd", "damage", { dice: "1d6", pool: "B", subtype: "Fi" }), "moment: a use": at("actionUse", "givesEffect", fx), "moment: a roll": at("actionRoll", "givesEffect", fx), "moment: damage": at("damage", "givesEffect", fx),
  "grants: an Effect": { ruleType: "grants", ...fx }, "moment: a state change": at("stateChange", "givesEffect", fx), "moment: an Action offered": at("turnStart", "offersAction", { action: { name: "Leap" } }), "moment: a use, damage": at("actionUse", "damage", { dice: "1d6", pool: "B" }),
  "Action: a line": ch("actionLine", { cardLine: "success", line: "Push 1" }), "Action: AP cost": ch("apCost", { toAp: 1 }), "Action: Surge cost": ch("surgeCost", { amount: 1 }), "Action: Surge cost, once a turn": ch("surgeCost", { amount: 1, oncePer: "turn" }), "Action: roll choice": ch("rollChoice", { modifier: "signature" }),
  "Action: use option": ch("useOption", { options: ["unfailing"], oncePer: "rest" }), "Action: distance": ch("distance", { plus: 1 }), "Action: traits": ch("traits", { gains: ["fire"] }), "Action: toll": ch("toll", { dice: "1d6", orSquares: 1 }), "Action: Charge": ch("chargeLine", { minSquares: 1 }), "Action: text": ch("actionText", { effectsText: "x" }),
  "limits: blocks Actions": lim({ blocksActions: true }), "limits: willing movement": lim({ cantWillinglyMove: true }), "limits: Drawbacks": lim({ ignoresDrawbacks: ["bulky"] }), "limits: Difficult Terrain": lim({ ignoresDifficultTerrain: true }), "limits: consumables": lim({ cantUseConsumables: true }),
  "senses: light": { ruleType: "senses", light: { bright: 5, dim: 10 } }, "senses: sight": { ruleType: "senses", sight: "obscured" }, "aura": { ruleType: "aura", size: 3, inside: [{ row: "givesEffect", affects: "allies", ...fx }] }
};
const num = k => [{ atLeast: [k, 2] }, { atMost: [k, 2] }, { equals: [k, 2] }];
const TERMS = ["self:bloodied", "self:condition:prone", "self:negative-effect:any", "self:negative-effect:spell", "self:own-turn", "self:effect:flow", "self:armor:heavy", "self:solid-ground", ...num("self:guard"), ...num("self:escalation"),
  "target:bloodied", "target:condition:prone", "target:is:origin", "target:mark:marked", "target:tag:undead", ...num("target:distance"), ...num("target:guard"), "user:is:origin", "user:mark:marked", "user:tag:undead", ...num("user:distance"),
  "action:trait:spell", "action:path:fire", "action:school:evocation", "action:name:smite", "action:frequency:round", "action:reaction", "action:targets:origin", ...num("action:ap"), ...num("action:tier"),
  "source:trait:spell", "source:path:fire", "source:school:evocation", ...num("source:tier"), "roll:save", "roll:check", "roll:attribute:body", "roll:skill:stealth", "weapon:property:light", "cause:trait:spell", ...num("cause:tier"), ...num("cause:ap")];
let pairs = 0;
const same = [], raw = [];
for (const [k, b] of Object.entries(BASES)) {
  const before = say(b), known = new Set(R.ruleIssues(b));
  if (/⟦|⟧|undefined|\[object/.test(before)) raw.push(`${k}: ${before}`);
  for (const one of TERMS) for (const term of [one, { not: one }]) {
    const r = { ...b, when: [term] };
    if (R.ruleIssues(r).some(x => !known.has(x) && !x.startsWith("warning"))) continue;   // not accepted here
    pairs++;
    const s = say(r);
    if (s === before) same.push(`${k} + ${JSON.stringify(term)}`);
    if (/⟦|⟧|undefined|\[object/.test(s)) raw.push(`${k} + ${JSON.stringify(term)}: ${s}`);
  }
}
t("every accepted term changes the sentence", pairs > 2900 && !same.length, { pairs, n: same.length, first: [...new Set(same.map(x => x.split(" + ")[0]))] });
t("no mark is left raw", !raw.length, { n: raw.length, first: raw.slice(0, 5) });

/* 2. a number's comparison says which way it goes, and so does its not */
for (const k of ["target:distance", "action:ap", "action:paid", "action:tier", "source:tier", "self:guard", "applied:rounds"]) for (const op of ["atLeast", "atMost", "equals"]) console.log(`${k} ${op} 2: ${F.termWords({ [op]: [k, 2] })} | not: ${F.termWords({ not: { [op]: [k, 2] } })}`);
console.log(`target:distance atMost 1: ${F.termWords({ atMost: ["target:distance", 1] })} | the Reach: ${F.termWords({ atMost: ["target:distance", "reach"] })} | a formula: ${F.termWords({ atMost: ["target:distance", "pow + 2"] })}`);
const trig = R.triggerSentence({ moment: "damage", when: ["target:ally", { atMost: ["target:distance", "pow + 2"] }] });
t("a trigger's distance with a formula is in words", /within their Power Modifier \+ 2 in squares/.test(trig) && !/\bpow\b/.test(trig), trig);

t("an Engaged target, an Undead creature", F.termWords("target:engaged") === "against an Engaged target" && F.termWords("target:tag:undead") === "against an Undead creature" && F.termWords("target:bloodied") === "against a Bloodied target");
/* 3. the sentences, read */
const SAY = [
  st("resistance", { subtype: "Fi", amount: 5, when: ["user:tag:undead"] }), st("resistance", { subtype: "Fi", amount: 5, when: ["source:trait:spell", { not: "user:is:origin" }] }), ch("apCost", { toAp: 1 }, ["action:path:fire"]), ch("surgeCost", { amount: 1 }, ["self:own-turn"]), ch("surgeCost", { amount: 1, oncePer: "turn" }, ["action:trait:spell", "self:own-turn"]),
  st("speed", { countsAs: "bonus", when: [{ not: "action:trait:spell" }] }), roll({ ...bb, when: [{ not: "source:trait:spell" }] }), { ruleType: "atMoment", moment: "stateChange", does: "givesEffect", ...fx, when: ["target:tag:undead", { atMost: ["target:distance", 5] }] },
  roll({ extraDamage: [{ dice: "", tiers: [2, 3], ...fx }] }), roll({ extraDamage: [{ dice: "", tiers: [2, 3], ...fx }], when: ["action:trait:strike", "self:bloodied"] }), roll({ boonsAndBanes: { favored: true }, nextRollOnly: true, when: ["action:trait:spell"] }, "againstThem"), st("defense", { defense: "armor", countsAs: "bonus", amount: -1, timesValue: true }),
  lim({ ignoresDrawbacks: ["bulky"], cantWillinglyMove: true }), { ruleType: "aura", size: 3, inside: [{ row: "givesEffect", affects: "allies", ...fx }], when: ["self:bloodied"] }, st("speed", { countsAs: "atMost", amount: 4 })
];
for (const r of SAY) console.log(say(r));
t("a part with an Effect and no dice isn't empty", !R.isEmptyRule(roll({ extraDamage: [{ dice: "", tiers: [2, 3], ...fx }] })));
/* 4. an area's row says its terms about the creatures beside them */
const no = [{ not: "target:resists:fire" }], blood = ["target:bloodied"];
for (const x of [{ row: "heals", amount: 5, affects: "allies", when: blood }, { row: "gainsGuard", amount: 3, affects: "everyone", when: no }, { row: "hazardousTerrain", affects: "enemies", damage: [{ dice: "1d6", pool: "B", subtype: "Fi" }], when: no }, { row: "givesEffect", affects: "everyone", ...fx, when: no },
  { row: "difficultTerrain", affects: "everyone", when: no }, { row: "obscuringTerrain", affects: "enemies", when: no }, { row: "heals", amount: 5, affects: "allies", alsoOrigin: true, when: [...blood, { atLeast: ["cause:ap", 3] }] }]) console.log(row(x));
console.log(bad ? `${bad} FAILED` : "all ok");
process.exit(bad ? 1 : 0);
