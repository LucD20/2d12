// Run with: node tools/tests/run.mjs t734
// v0.1.3 (Effects review H4, R4, R13, R20, R22, R27, R29): a rule written right that does nothing where it is, is said, with what to do instead:
// a grant, a Guard or a light on a Feature or a piece of gear (only createEffect reads them), a grant's `when` with no moment, an Attribute worked out
// from an Attribute, a second Hazardous Terrain row, an extra [D] on another card line, a changed AP cost that names no Action, and a row that
// switches itself off. Each beside its neighbour that works, which says nothing.
import fs from "node:fs";
import * as K from "./t501-corpus.mjs";
K.stubs();
globalThis.CONFIG.statusEffects = K.statusEffects();
const mod = m => import(new URL(`../../module/${m}.mjs`, import.meta.url).href);
const R = await mod("fxrules"), X = await mod("fxlines"), S = await mod("fxsheet"), A = await mod("actions");
let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 900)}` : ""}`); };
const said = (label, r, host, n = 1) => { const i = R.ruleIssues(r, { host }); check(`${label} (${host})${i.length ? `\n       ${i.join("\n       ")}` : ": nothing"}`, i.length === n, i); };
const act = { name: "Bite" }, fx = { name: "Quickened" };

console.log("--- 1. a grant with no moment");
const known = { ruleType: "grants", action: act, actionAs: "known" }, uses = { ruleType: "grants", action: act, actionAs: "uses", useCount: 2, apCost: 0 }, gives = { ruleType: "grants", effect: fx };
for (const h of ["feature", "weapon", "armor", "folk"]) said("The Action, works (v0.1.8)", known, h, 0);
said("uses of it", uses, "talent"); said("an Effect", gives, "gear");
for (const r of [known, uses, gives]) said("works", r, "effect", 0);
said("offered, works", { ...known, actionAs: "offer", when: ["self:bloodied"] }, "feature", 0);
said("an Effect at a moment, works", { ...gives, ruleType: "atMoment", does: "givesEffect", moment: "encounterStart" }, "feature", 0); said("a grant with a moment (v0.1.8)", { ...gives, moment: "encounterStart" }, "feature", 2);
said("only while Bloodied", { ...gives, when: ["self:bloodied"] }, "effect");
const adds = host => X.partLines(uses, { host }).offered.map(l => l.key);
check(`"+ Add" on an Effect: ${adds("effect").join(", ")}`, adds("effect").includes("boonsAndBanes"));
check(`on a Feature, none of a use's lines: ${adds("feature").join(", ") || "none"}`, !adds("feature").some(k => ["uses", "boonsAndBanes", "distinctTargets", "askOnHud", "tierRiders"].includes(k)));

console.log("--- 2. a Guard, a light");
const guard = { ruleType: "stats", stat: "guard", amount: 5 }, light = { ruleType: "senses", light: { bright: 2, dim: 2, color: "#ffd27a", alpha: 0.5 } };
said("Guard", guard, "feature"); said("Guard", guard, "armor"); said("light, works (v0.1.8)", light, "gear", 0);
said("Guard, works", guard, "effect", 0); said("light, works", light, "effect", 0); said("a sense, works", { ruleType: "senses", givesSense: { name: "Tremorsense", range: 6, perceivesAs: "clear" } }, "feature", 0);

console.log("--- 3. an amount only some stats can read");
const attr = amount => ({ ruleType: "stats", stat: "attributes", attributes: ["body"], amount }), over = amount => ({ ruleType: "stats", stat: "overcastRank", amount });
said("Body by its Power Modifier", attr("@origin.pow"), "effect"); said("Body by its value", attr("-@value"), "effect", 0); said("Body by 1", attr(1), "effect", 0);
said("Overcast Rank by its value", over("@value"), "effect"); said("Overcast Rank by 1", over(1), "effect", 0);
const helpOf = r => /Formulas: ([^<]*(?:<code>[^<]*<\/code>[^<]*)*)/.exec(S.fxTabHtml({ host: "effect", name: "HB", rules: [{ id: "a", ...r }], sel: "a", line: "p:amount" }))?.[1].replace(/<[^>]+>/g, "") ?? "no formula";
console.log(`     the help under the amount: Speed: ${helpOf({ ruleType: "stats", stat: "speed", amount: 1, countsAs: "bonus" })} | an Attribute: ${helpOf(attr(1))} | an Overcast Rank: ${helpOf(over(1))}`);

console.log("--- 4. a second Hazardous Terrain row");
const ht = (o = {}) => ({ row: "hazardousTerrain", affects: "enemies", patterns: ["turn"], damage: [{ dice: "1d6", pool: "B", subtype: "Fi" }], ...o }), zone = inside => R.itemIssues({ zone: { size: 2, inside } }, { host: "effect" });
for (const x of zone([ht(), ht({ affects: "allies" })])) console.log(`     ${x}`);
check("in a Zone", zone([ht(), ht({ affects: "allies" })]).length === 1);
said("in an Aura", { ruleType: "aura", size: 2, inside: [ht(), { row: "difficultTerrain", affects: "enemies" }, ht()] }, "effect");
check("two that never hold together: nothing", zone([ht({ when: [{ atLeast: ["cause:ap", 3] }] }), ht()]).length === 0);

console.log("--- 5. an extra [D], a changed AP cost");
const line = cardLine => ({ ruleType: "changesAction", what: "actionLine", extraDice: 1, extraDiceTier: 3, ...(cardLine ? { cardLine } : {}), when: ["action:trait:strike"] });
said("Bloodied before the roll", line("bloodiedBefore"), "feature"); said("no line", line(""), "feature"); said("Strained before the roll, works", line("strainedBefore"), "feature", 0);
check("and the roll adds it for no other line", A.strainedExtraD([{ rule: line("bloodiedBefore") }], 3, ["a"], ["a"]).length === 0 && A.strainedExtraD([{ rule: line("strainedBefore") }], 3, ["a"], ["a"]).length === 1);
said("1 AP, of no Action", { ruleType: "changesAction", what: "apCost", toAp: 1 }, "feature"); said("1 AP, a Spell, works", { ruleType: "changesAction", what: "apCost", toAp: 1, when: ["action:trait:spell"] }, "feature", 0);

console.log("--- 6. a row that switches itself off");
const row = (when, o = {}) => ({ row: "givesEffect", affects: "allies", alsoOrigin: true, effect: { name: "Fire Ward" }, when, ...o }), aura = (r, when) => ({ ruleType: "aura", size: 2, inside: [r], ...(when ? { when } : {}) });
said("while its origin has no Fire Resistance", aura(row([{ not: "origin:resists:fire" }])), "effect");
said("while its origin doesn't have it", aura(row([{ not: "origin:effect:fire-ward" }])), "effect");
said("while its origin has 3 Guard or less", aura(row([{ atMost: ["origin:guard", 3] }])), "effect");
said("the Aura's own when", aura(row(undefined), [{ or: ["self:bloodied", { not: "self:resists:fire" }] }]), "effect");
said("not given to its origin", aura(row([{ not: "origin:resists:fire" }], { alsoOrigin: false })), "effect", 0);
said("while its origin is Bloodied", aura(row(["origin:bloodied"])), "effect", 0);
said("while its origin has Fire Resistance", aura(row(["origin:resists:fire"])), "effect", 0);
said("while its origin has no other Effect", aura(row([{ not: "origin:effect:cold-ward" }])), "effect", 0);

console.log("--- 6b. a changed AP cost on an Escalation Passive: its rung is its term (passives.mjs), so it works and nothing is said");
{ const ap = { ruleType: "changesAction", what: "apCost", toAp: 0 }, list = sys => R.itemIssueList(sys, { host: "feature" }).map(x => x.text);
  check("on a Feature: said", list({ rules: [ap] }).length === 1, list({ rules: [ap] }));
  check("on an Escalation Passive: nothing", !list({ rules: [ap], escalationPassive: true, escalationRung: 2 }).length, list({ rules: [ap], escalationPassive: true, escalationRung: 2 }));
  const tab = rung => S.fxTabHtml({ host: "feature", name: "HB", rules: R.normRules([ap]), raw: [ap], sel: "p1", names: {}, rung });
  check("the sheet: said on a Feature, not on an Escalation Passive", /changes no Action/.test(tab(false)) && !/changes no Action/.test(tab(true))); }

console.log("--- 6c. where the target is the creature with the rule, a property of the target is never known (facts.mjs testFact, 2.4)");
for (const [l, mk] of [["a Resistance", w => ({ ruleType: "stats", stat: "resistance", subtype: "Fi", amount: 5, when: w })], ["a Defense", w => ({ ruleType: "stats", stat: "defense", defense: "armor", amount: 1, countsAs: "bonus", when: w })],
  ["a Size Rank", w => ({ ruleType: "stats", stat: "sizeRank", amount: 1, when: w })], ["Rolls against them", w => ({ ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { boons: 1, banes: 0 }, when: w })]]) {
  said(`${l}: if the target is Undead`, mk(["target:tag:undead"]), "effect");
  said(`${l}: the same under an "or" (a warning)`, mk([{ or: ["target:tag:undead", "self:bloodied"] }]), "effect");
  said(`${l}: who it is`, mk([{ not: "target:is:origin" }]), "effect", 0);
  said(`${l}: asked of itself, of who acts`, mk(["self:bloodied", "user:tag:undead"]), "effect", 0);
}
said("their own Rolls: the target is another creature", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1, banes: 0 }, when: ["target:tag:undead"] }, "effect", 0);
said("their own Rolls: the user is the creature with the rule", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1, banes: 0 }, when: ["user:tag:undead"] }, "effect");
said("their own Rolls: who the user is", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1, banes: 0 }, when: ["user:is:origin"] }, "effect", 0);

console.log("--- 7. nothing left of the old hooks");
const src = f => fs.readFileSync(new URL(`../../module/${f}.mjs`, import.meta.url), "utf8");
check("no reader of h.hook", !/h\?*\.hook\b/.test(src("actions")) && !/"bloodiedBefore"\)\)/.test(src("cardmodel")));
console.log(fails ? `${fails} FAILED` : "all ok");
process.exit(fails ? 1 : 0);
