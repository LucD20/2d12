// Run with: node tools/tests/run.mjs (or node tools/tests/t503.mjs)
// v0.0.746 (the Effect redesign, stage 2: the fact engine beside the old one; final-spec.md 2.3 to 2.7, section 3 and section 6): facts.mjs and
// the builders. (1) The truth table of 2.6: every pair of answers under not, or, and (inside an or) and the list. (2) The registry: every family
// has its subjects, class, points and words. (3) One test for each pair of point and fact: the point's builder fills what the point claims (with
// the rule's own Effect's resolver), each fact answers there, and a subject the builder claims and left out throws. (4) The slug table there and
// back, no two keys on one slug. (5) The grammar: an invalid term closes its rule, never opens it. (6) The classes and the miss's order. (7)
// v0.0.750: the stored when: no shipped rule holds a term the dictionary refuses (the compiler is gone). (8) The resolver is lazy and kept for a use.
import * as K from "./t501-corpus.mjs";
K.stubs();
globalThis.CONFIG.statusEffects = K.statusEffects();
const ROOTURL = new URL("../../", import.meta.url).href;
const FA = await import(ROOTURL + "module/facts.mjs");
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };

console.log("--- 1. the truth table (2.6)");
const F0 = new FA.FactSet("R1", { self: { uuid: "A.me", bloodied: true, strained: false }, target: null }, { fills: ["self", "target"] });
const T = { holds: "self:bloodied", fails: "self:strained", unknown: "target:bloodied" };
const A = ["holds", "fails", "unknown"];
check("each leaf answers as named", A.every(a => FA.testTerm(T[a], F0) === a));
const NOT = { holds: "fails", fails: "holds", unknown: "unknown" };
check("not: holds<->fails, unknown stays unknown", A.every(a => FA.testTerm({ not: T[a] }, F0) === NOT[a]));
const or = (a, b) => (a === "holds" || b === "holds" ? "holds" : a === "unknown" || b === "unknown" ? "unknown" : "fails");
const and = (a, b) => (a === "fails" || b === "fails" ? "fails" : a === "unknown" || b === "unknown" ? "unknown" : "holds");
let bad = [];
for (const a of A) for (const b of A) {
  if (FA.testTerm({ or: [T[a], T[b]] }, F0) !== or(a, b)) bad.push(["or", a, b]);
  if (FA.testTerm({ or: [{ and: [T[a], T[b]] }, T.fails] }, F0) !== and(a, b)) bad.push(["and", a, b]);
  if (FA.testWhen([T[a], T[b]], F0).answer !== and(a, b)) bad.push(["list", a, b]);
  if (FA.testTerm({ not: { or: [T[a], T[b]] } }, F0) !== NOT[or(a, b)]) bad.push(["not or", a, b]);
}
check("or, and, the list and not over or: every pair of answers", !bad.length, bad);
check("\"either against a Prone target or while Bloodied\" works with no target", FA.testTerm({ or: ["target:condition:prone", "self:bloodied"] }, F0) === "holds");
check("{ not: { or: [target:bloodied, self:bloodied] } } is closed with no target", FA.testWhen([{ not: { or: ["target:bloodied", "self:strained"] } }], F0).answer === "unknown");
const things = new FA.FactSet("R1", { action: null, weapon: null, self: { uuid: "A.me", escalation: null, condition: () => 0 } });
check("a thing's flag with no thing fails, so its not holds (a spell has no weapon)", FA.testTerm({ not: "weapon:property:two-handed" }, things) === "holds" && FA.testTerm("action:trait:melee", things) === "fails");
check("a number that isn't there is unknown (no Escalation)", FA.testTerm({ atLeast: ["self:escalation", 2] }, things) === "unknown");
check("a Condition's value without the Condition is 0", FA.testTerm({ atMost: ["self:condition:slowed", 1] }, things) === "holds");

console.log("--- 2. the registry (section 3)");
const fams = [...FA.REGISTRY.values()];
check(`${fams.length} families, each with subjects, a class, points and words`, fams.every(f => FA.SUBJECTS.includes(f.subject) && ["flag", "number", "relation"].includes(f.type) && typeof f.words?.clause === "function" && typeof f.words?.not === "function" && (f.points === null || Array.isArray(f.points))),
  fams.filter(f => typeof f.words?.clause !== "function").map(f => f.key));
check("the eleven subjects, each one word (v0.0.772: applied)", FA.SUBJECTS.length === 11 && FA.SUBJECTS.every(s => /^[a-z]+$/.test(s)));
check("no subject or number property holds a hyphen (2.3 rule 4)", fams.every(f => !f.subject.includes("-") && (f.type !== "number" || !f.property.includes("-"))));
const sample = f => (f.values === null ? "" : f.values === "roles" ? (f.only ?? FA.ROLES)[0] : f.values === "closed" ? f.closed[0] : f.values === "open" ? "x" : f.values === "condition" ? "prone" : [...FA.slugTable(f.values).toKey.keys()][0]);
const factOf = f => [f.subject, f.property, sample(f)].filter(Boolean).join(":");
const termOf = f => (f.type === "number" ? { atLeast: [factOf(f), 2] } : factOf(f));
check("each family's sample is a valid term", fams.every(f => !FA.termIssues(termOf(f)).length), fams.filter(f => FA.termIssues(termOf(f)).length).map(f => [f.key, FA.termIssues(termOf(f))]));
check("each family's words read", fams.every(f => FA.termWords(termOf(f)) && FA.termWords({ not: termOf(f) })));

console.log("--- 3. each point and each fact");
const me = { id: "kaela", uuid: "Actor.kaela", name: "Kaela", type: "character", effects: [], statuses: new Set(["prone"]), system: { escalation: 2, bloodied: true }, flags: { twod12: {} }, getFlag(s, k) { return this.flags.twod12[k]; }, getActiveTokens: () => [] };
const gob = { ...me, id: "g", uuid: "Actor.g", statuses: new Set(), system: { escalation: 1 } };
const eff = { id: "e1", uuid: "x", origin: "Actor.g", flags: { twod12: { cause: { originUuid: "Actor.g", ap: 2, tier: 3, traits: ["__path:fire"] }, aimUuid: "Actor.g" } }, getFlag(s, k) { return this.flags.twod12[k]; } };
const BUILD = {
  R1: () => RQ.forTarget(RQ.rollFacts(me, new Set(["__action", "strike", "melee", "weapon"]), { strict: true, targets: ["Actor.g"] }), gob),
  R2: () => RQ.forTarget(RQ.rollFacts(me, new Set(["__action", "strike"]), { strict: true, point: "R2", targets: ["Actor.g"] }), gob),
  D: () => RQ.damageFacts(me, { originUuid: "Actor.g", traits: ["__path:fire"], pools: ["B"], subtypes: ["Fi"] }, { strict: true }),
  C: () => RQ.damageFacts(me, { originUuid: "Actor.g", traits: [], pools: ["B"] }, { strict: true, point: "C" }),
  U1: () => RQ.useFacts(me, new Set(["strike"]), { strict: true }),
  U2: () => RQ.useFacts(me, new Set(["strike"]), { strict: true, point: "U2", paid: 2, targets: ["Actor.g"] }),
  T: () => RQ.standingFacts(me, "T", { strict: true }), N: () => RQ.standingFacts(me, "N", { strict: true }), S: () => RQ.standingFacts(me, "S", { strict: true }), A: () => RQ.standingFacts(me, "A", { strict: true }),
  Z: () => RQ.rowFacts({ ap: 3 }, gob, { strict: true, origin: "Actor.g" }),
  // v0.0.770 (stage 7): the moments' own points (rulequery.mjs momentFacts), with their target
  M: () => RQ.momentFacts("movement", { strict: true, self: me, user: { actor: gob, side: "enemy", distance: 2 } }).facts,
  F: () => RQ.forTarget(RQ.momentFacts("forcedMovement", { strict: true, self: me, user: { actor: gob, side: "enemy", distance: 1 }, source: { traits: ["__path:fire"] } }).facts, gob),
  V: () => RQ.forTarget(RQ.momentFacts("save", { strict: true, self: me, user: { actor: gob, side: "enemy", distance: 3 }, source: { traits: ["magical"] } }).facts, gob),
  G: () => RQ.forTarget(RQ.momentFacts("effectGain", { strict: true, self: me, user: { actor: gob, side: "enemy", distance: 3 }, source: { traits: ["__path:fire"], direct: true } }).facts, gob)
};
const filled = (p, f) => { const host = p === "Z" ? f : RQ.hostFacts(f, eff, null); return FA.POINTS[p].filter(s => { try { host.get(s); return true; } catch { return false; } }); };
bad = [];
for (const p of Object.keys(FA.POINTS)) {
  const f = BUILD[p](), host = p === "Z" ? f : RQ.hostFacts(f, eff, null);
  const got = filled(p, f);
  if (got.length !== FA.POINTS[p].length) bad.push([p, "fills", got]);
  for (const fam of fams) {
    if (fam.points && !fam.points.includes(p)) continue;
    const t = termOf(fam), iss = FA.termIssues(t, { point: p });
    const subjOk = [...FA.termSubjects(t)].every(s => FA.POINTS[p].includes(s));
    if (!subjOk) { if (!iss.length) bad.push([p, fam.key, "a subject the point lacks is valid"]); continue; }
    if (iss.length) { bad.push([p, fam.key, iss]); continue; }
    try { const a = FA.testTerm(t, host); if (!["holds", "fails", "unknown"].includes(a)) bad.push([p, fam.key, a]); } catch (e) { bad.push([p, fam.key, e.message]); }
  }
}
check("every point's builder fills its subjects; every fact it can read answers there", !bad.length, bad.slice(0, 6));
check("a fact its point can't read is invalid there (target:bloodied on a standing number)", FA.termIssues("target:bloodied", { point: "S" }).length === 1 && FA.termIssues("action:paid", { point: "U1" }).length === 1);
let threw = "";
try { new FA.FactSet("R1", { self: null }, { fills: ["self", "target"], strict: true }).get("target"); } catch (e) { threw = e.message; }
check("a subject the builder claims and left out throws (in the tests)", /claims target/.test(threw), threw);
const loose = new FA.FactSet("R1", {}, { fills: ["target"] });
check("in play it answers unknown (its rule closes) instead", FA.testTerm("target:bloodied", loose) === "unknown");
const R1 = BUILD.R1(), hostR1 = RQ.hostFacts(R1, eff, null);
check("R1 reads its own roll: action:trait:melee, weapon, target:is:aim, action:targets:origin, cause:path:fire, {equals cause:ap 2}",
  ["action:trait:melee", "target:is:aim", "action:targets:origin", "cause:path:fire", { equals: ["cause:ap", 2] }, { atLeast: ["self:escalation", 2] }, "self:condition:prone", "self:bloodied"].every(t => FA.testTerm(t, hostR1) === "holds"));
const sv = RQ.againstFacts(me, gob, new Set(["__save", "mind"]), { from: ["spell", "magical"] });
check("a Save: roll:save, source:trait:magical, roll:attribute:mind; no action (action:trait fails)", ["roll:save", "source:trait:magical", "roll:attribute:mind"].every(t => FA.testTerm(t, sv) === "holds") && FA.testTerm("action:trait:melee", sv) === "fails");
check("a property test on a role the bearer holds is unknown; target:is:self holds", FA.testTerm("target:strained", sv) === "unknown" && FA.testTerm("target:is:self", sv) === "holds");
const dmg = BUILD.D();
check("damage: damage:pool:vigor, damage:subtype:fire, source:path:fire, user:is:self fails (another's)", ["damage:pool:vigor", "damage:subtype:fire", "source:path:fire"].every(t => FA.testTerm(t, dmg) === "holds") && FA.testTerm("user:is:self", dmg) === "fails");

console.log("--- 4. the slug table (2.3 rule 6)");
bad = [];
for (const fam of FA.SLUG_FAMILIES) {
  const t = FA.slugTable(fam);
  const keys = [...t.toSlug.keys()], slugs = keys.map(k => t.toSlug.get(k));
  if (new Set(slugs).size !== slugs.length) bad.push([fam, "two keys on one slug", slugs.filter((s, i) => slugs.indexOf(s) !== i)]);
  for (const k of keys) if (FA.toKey(fam, FA.toSlug(fam, k)) !== k) bad.push([fam, k]);
  if (!keys.length) bad.push([fam, "empty"]);
}
check(`${FA.SLUG_FAMILIES.length} families: every key goes to a slug and back, no two share one`, !bad.length, bad);
check("the spec's examples: evade, lingering, fire, two-handed, at-will, vigor, basic-attack", FA.toSlug("name", "safeMovement") === "evade" && FA.toSlug("condition", "lingering") === "lingering" && FA.toSlug("subtype", "Fi") === "fire"
  && FA.toSlug("property", "twohanded") === "two-handed" && FA.toSlug("frequency", "atwill") === "at-will" && FA.toSlug("pool", "B") === "vigor" && FA.toSlug("name", "basicWeaponAttack") === "basic-attack" && FA.toKey("name", "break-free") === "breakFree");

console.log("--- 5. the grammar: an invalid term closes its rule");
const INVALID = ["action:trait:mele", "Action:trait:melee", "cause:ap:3", "self:escalation", "target:bloodied:x", "self:nothing", "who:bloodied", { not: { not: "self:bloodied" } }, { or: ["self:bloodied"] }, { and: ["self:bloodied", "self:strained"] },
  { atLeast: ["self:bloodied", 2] }, { atLeast: ["self:condition:slowed", 1] }, { or: [{ or: [{ not: "self:bloodied" }, "self:strained"] }, "self:strained"] }, "action:targets:self", { invalid: "bad term", why: "can't be read" }];
check(`${INVALID.length} invalid terms are refused`, INVALID.every(t => FA.termIssues(t).length), INVALID.filter(t => !FA.termIssues(t).length));
check("each closes its rule (\"invalid\": never holds, never opens a rule)", INVALID.every(t => FA.testWhen([t, "self:bloodied"], F0).answer === "invalid"));
const VALID = ["self:bloodied", "action:trait:melee", "action:name:take-the-opening", "target:is:origin", { not: { or: ["action:name:crawl", "action:name:stand"] } }, { or: ["target:is:self", { and: ["target:ally", { atMost: ["target:distance", "reach"] }] }] }, { atMost: ["self:condition:slowed", 1] }, { equals: ["cause:ap", 3] }];
check(`${VALID.length} valid terms are taken`, VALID.every(t => !FA.termIssues(t).length), VALID.map(t => FA.termIssues(t)));
const cBad = FR.ruleIssues({ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: [{ invalid: "self:core:lowPosture", why: "the dictionary has no fact for \"self:core:lowPosture\"" }, { invalid: "bad term", why: "\"bad term\" can't be read" }] });
check("a stored term that can't be read is an issue of its rule (ruleIssues; 4.6 row 10: it closes the rule)", cBad.length === 2, cBad);

console.log("--- 6. the classes and the miss (2.7)");
check("classes: self/origin/cause now; action/source/roll/weapon/damage roll; target/user target; action:targets roll; action:tier target",
  FA.termClass("self:bloodied") === "now" && FA.termClass({ equals: ["cause:ap", 3] }) === "now" && FA.termClass("action:trait:melee") === "roll" && FA.termClass("target:is:origin") === "target"
  && FA.termClass("action:targets:origin") === "roll" && FA.termClass({ atLeast: ["action:tier", 2] }) === "target" && FA.termClass({ or: ["self:bloodied", "target:bloodied"] }) === "target" && FA.termClass("self:sees:origin") === "now");
const miss = FA.testWhen(["target:bloodied", "action:trait:melee", "self:strained"], new FA.FactSet("R1", { self: { uuid: "a", strained: false }, target: { uuid: "b", bloodied: false }, action: { traits: new Set() } }));
check("several misses: the first in the order now, roll, target, with its words", miss.answer === "fails" && miss.miss.class === "now" && miss.miss.words === "while they're Strained", miss);
check("the words of a not", FA.termWords({ not: "self:bloodied" }) === "while they aren't Bloodied" && FA.termWords("action:trait:melee") === "with a [Melee] Action");

console.log("--- 7. the stored when (v0.0.750: the compiler is gone; every rule holds its terms)");
const shipped = K.ruleHosts().flatMap(h => h.system.rules.map((r, i) => [`${h.key}#${i}`, r]));
const issues = shipped.flatMap(([k, r]) => FA.whenIssues(r.when ?? []).map(x => [k, x]));
check(`${shipped.length} shipped rules hold valid terms only`, !issues.length, issues.slice(0, 4));
const book = K.bookRules().flatMap(b => b.rules.map((r, i) => [`${b.key}#${i}`, r]));
check(`${book.length} book/cards rules hold valid terms only`, !book.flatMap(([k, r]) => FA.whenIssues(r.when ?? [])).length, book.flatMap(([k, r]) => FA.whenIssues(r.when ?? []).map(x => [k, x])).slice(0, 4));
const ex = (n2, f) => (K.ruleHosts().find(h => h.name === n2).system.rules.find(f) ?? {}).when;
check("Prone's block: [Move] or Evade, except Crawl, Stand and Break Free (4.1)", JSON.stringify(ex("Prone", r => r.blocksActions))
  === JSON.stringify([{ or: ["action:trait:move", "action:name:evade"] }, { not: { or: ["action:name:crawl", "action:name:stand", "action:name:break-free"] } }]));
check("Unbound Mind: roll:save and source:trait:magical; Cornered: action:name:shove and self:bloodied; Fireblood: action:paid 2 or more, not a release, its own (v0.0.771); Unburnt: user:is:self (in sentence order)",
  JSON.stringify(ex("Unbound Mind", r => r.when)) === JSON.stringify(["roll:save", "source:trait:magical"]) && JSON.stringify(ex("Cornered", r => r.when)) === JSON.stringify(["action:name:shove", "self:bloodied"])
  && JSON.stringify(ex("Fireblood", r => r.when)) === JSON.stringify(["action:path:fire", "action:trait:spell", { atLeast: ["action:paid", 2] }, { not: "action:with-release" }, "user:is:self"]) && JSON.stringify(ex("Unburnt", r => r.when)) === JSON.stringify(["source:path:fire", "source:trait:spell", "user:is:self"]), [ex("Unbound Mind", r => r.when), ex("Cornered", r => r.when), ex("Fireblood", r => r.when), ex("Unburnt", r => r.when)]);
const bg = K.zoneHosts().find(h => /Burning Ground/.test(h.name));
check("Burning Ground's row: { equals: [cause:ap, 3] }", !bg || JSON.stringify(bg.system.zone.inside.map(r => r.when).filter(Boolean)).includes(JSON.stringify({ equals: ["cause:ap", 3] })), bg?.system.zone.inside);

console.log("--- 8. the resolver of a rule's own Effect: lazy, kept for one use");
let asked = 0;
globalThis.fromUuidSync = u => { asked++; return u === "Actor.g" ? { documentName: "Actor", ...gob } : null; };
const base = RQ.rollFacts(me, new Set(["__action", "strike"])), h1 = RQ.hostFacts(base, eff, null);
check("nothing is resolved before it is asked", asked === 0);
FA.testTerm("origin:bloodied", h1); FA.testTerm("origin:strained", h1);
check("the origin is resolved once for its use", asked === 1);
check("the same Effect in the same use is the same resolver", RQ.hostFacts(base, eff, null) === h1);
globalThis.fromUuidSync = () => null;

console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exit(1);
