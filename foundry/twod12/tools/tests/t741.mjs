// Run with: node tools/tests/run.mjs t741
// v0.1.FX (Effects review, Reviewer B's list and Builder 3's): the words of a term. "Why not" said the opposite for a fact whose `not` begins with
// "unless"; what gave the Effect and what deals the damage had the same words; "unless A and while B" read two ways; "Their Rolls not its 2 AP
// Version"; `{ or: "x" }` made a sentence throw.
import { homebrew } from "./_homebrew.mjs";
import { check, done } from "./checklist/_kit.mjs";

const { R, K } = await homebrew();
const F = await K.mod("facts");
const plain = s => String(s).replace(/⟦s:Fi( damage)?⟧/g, "Fire$1").replace(/⟦\w+:([^⟧]+)⟧/g, "$1"), say = (r, when) => plain(R.sentence({ ...r, when }));
const boon = { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1, banes: 0 } }, res = { ruleType: "stats", stat: "resistance", subtype: "Fi", amount: 1 }, ad = { ruleType: "stats", stat: "defense", defense: "armor", amount: 1, countsAs: "bonus" };
const is = (l, got, want) => check(`${l}: ${got}`, got === want, want);

console.log("--- why a term doesn't hold: never the opposite");
is("its targets", F.whyWords("action:targets:origin"), "its targets don't include the origin");
is("a release", F.whyWords("action:with-release"), "no release went into it");
is("the Version that gave it", F.whyWords({ atLeast: ["cause:ap", 2] }), "from a Version of less than 2 AP");
is("one of several", F.whyWords({ or: ["action:targets:origin", "self:bloodied", { atLeast: ["self:escalation", 2] }] }), "its targets don't include the origin, they aren't Bloodied and their Escalation is under 2");
const same = [];   // over every family: the words of "it doesn't hold" are not the words of "it holds"
for (const f of F.REGISTRY.values()) for (const t of f.type === "number" ? ["atLeast", "atMost", "equals"].map(op => ({ [op]: [f.key, 2] })) : [f.values === null ? f.key : `${f.key}:${(f.only ?? f.closed ?? ["x"])[0]}`]) {
  if (F.whyWords(t) === F.whyWords({ not: t })) same.push(JSON.stringify(t));
}
check("no fact has the same words for yes and for no", !same.length, same);

console.log("--- a comparison under a `not`");
is("not 2 AP or more", say(boon, [{ not: { atLeast: ["action:ap", 2] } }]), "Their Rolls of less than 2 AP: 1 Boon.");
is("not 2 AP", say(boon, [{ not: { equals: ["action:ap", 2] } }]), "Their Rolls not of 2 AP: 1 Boon.");
is("2 AP", say(ad, [{ equals: ["action:ap", 2] }]), "+1 bonus to Armor Defense, with an Action of 2 AP.");
is("not from 2 AP or more", say(boon, [{ not: { atLeast: ["cause:ap", 2] } }]), "Their Rolls: 1 Boon, from a Version of less than 2 AP.");

console.log("--- what gave the Effect, and what deals the damage");
is("the Tier", say(res, [{ atLeast: ["source:tier", 2] }, { atLeast: ["cause:tier", 2] }]), "Has Resist 1 Fire, given on a Tier 2 or higher and from a Tier 2 or higher.");
is("the trait", say(res, ["source:trait:spell", "cause:trait:spell"]), "Resist 1 Fire damage from [Spell] Actions, given by a [Spell] Action.");

console.log("--- \"unless\" comes last");
const unless = { not: { atLeast: ["self:escalation", 2] } };
is("two terms", say(boon, [unless, "self:armor:heavy"]), "Their Rolls: 1 Boon, while they wear Heavy armor and unless their Escalation is 2 or more.");
is("in an `or`", F.termWords({ or: [unless, "self:armor:heavy"] }), "while they wear Heavy armor or unless their Escalation is 2 or more");

console.log("--- a `when` that can't be read never breaks the sheet's words");
const BAD = [{ or: "x" }, { and: "x" }, { or: {} }, { or: null }, { not: null }, { not: { or: "x" } }, { atLeast: "x" }, { atLeast: [] }, null, 5, ["x"], {}, { or: [null] }, { or: [] }, ""], GOOD = [null, "user:is:self", "target:is:self", "target:is:origin", "target:mark:marked", "target:becomes:down", "action:trait:spell", "source:trait:spell", { atLeast: ["action:tier", 2] }, { atLeast: ["self:escalation", 2] }];
const bases = [boon, { ...boon, whoseRolls: "againstThem" }, res, ad, { ruleType: "limits", blocksActions: true }, { ruleType: "changesAction", what: "apCost", toAp: 1 }, { ruleType: "changesAction", what: "toll", ap: 1, orSquares: 1 }, { ruleType: "aura", size: 2, inside: [{ row: "heals", amount: 1 }] },
  ...Object.entries(R.MOMENT_PAIRS).flatMap(([moment, l]) => l.map(does => ({ ruleType: "atMoment", moment, does, effect: { name: "Flow" }, dice: "1d6" }))), ...R.GRANT_MOMENTS.map(moment => ({ ruleType: "grants", moment, effect: { name: "Flow" } }))];
const threw = new Set();
for (const b of bases) for (const x of BAD) for (const g of GOOD) for (const f of ["sentence", "ruleLabel", "ruleIssues"]) try { R[f]({ ...b, when: g ? [g, x] : [x] }); } catch (e) { threw.add(`${f}, ${b.moment ?? b.stat ?? b.ruleType}, ${JSON.stringify(g ? [g, x] : [x])}: ${e.message}`); }
check("the sentence, the label and the check", !threw.size, [...threw].slice(0, 4));
done();
