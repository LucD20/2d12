// Run with: node tools/tests/run.mjs t740 (build the packs first)
// v0.1.FX (Effects review M7, M3a, H6, H18, R15, C19, R18): a rule, a trigger or an ending written right that nothing ever runs is said, with what to do
// instead; its neighbour that works has no issue; the editor doesn't offer it. (That a fact can be known where it is read: t738.)
import { homebrew } from "./_homebrew.mjs";
import { check, done } from "./checklist/_kit.mjs";

const { R, K } = await homebrew();
const X = await K.mod("fxlines"), FS = await K.mod("fxsheet"), RX = await K.mod("fxreaction");
const isn = (l, r, host = "effect") => { const i = R.ruleIssues(r, { host }); check(`${l}\n       ${i.join("\n       ")}`, i.length === 1, i); };
const ok = (l, r, host = "effect") => { const i = R.ruleIssues(r, { host }); check(`${l}: nothing`, !i.length, i); };
const fx = { effect: { name: "Flow" } }, at = (moment, does, o = {}) => ({ ruleType: "atMoment", moment, does, ...o }), gr = (moment, o = {}) => ({ ruleType: "grants", moment, ...o }), rolls = (whoseRolls, o) => ({ ruleType: "rolls", whoseRolls, ...o });
const own = { when: ["user:is:self"] }, marked = { when: ["target:mark:marked", "target:becomes:down"] };

console.log("--- 1. a moment and what it does (M7): each pair nothing runs, and every pair that runs");
isn("turnEnd gives an Effect", at("turnEnd", "givesEffect", { ...fx, ...own }));
isn("turnStart deals damage", at("turnStart", "damage", { dice: "1d6", pool: "B", ...own }));
const EXTRA = { givesEffect: { ...fx }, damage: { dice: "1d6", pool: "B" }, postsMessage: { message: { text: "Up" } }, raisesEscalation: {}, copiesApplied: {} };
const WHEN = { "stateChange postsMessage": marked, effectGain: { when: ["target:is:origin", "applied:condition:prone"] }, encounterStart: {}, stateChange: { when: ["target:becomes:down"] }, "actionRoll raisesEscalation": { when: ["user:enemy"] } };
for (const [m, list] of Object.entries(R.MOMENT_PAIRS)) for (const d of list) ok(`${m}, ${d}`, at(m, d, { ...EXTRA[d], ...(WHEN[`${m} ${d}`] ?? WHEN[m] ?? own) }));

console.log("--- 2. a grant at a moment (M3a)");
isn("an Effect at a state change", gr("stateChange", { ...fx, when: ["target:mark:marked"] }));
isn("an Action at damage", gr("damage", { action: { name: "Leap" }, actionAs: "uses", ...own }));
ok("the Uses of an Action at the start of a turn", gr("turnStart", { action: { name: "Leap" }, actionAs: "uses", ...own }));
ok("an Effect at damage", gr("damage", { ...fx, ...own }));
const opts = r => [...String(FS.FIELDS.grants.moment(r)).matchAll(/data-v="([^"]*)"/g)].map(m => m[1]);
check("the editor: with an Effect no state change, with an Action no damage; the one chosen stays", !opts({ ruleType: "grants", ...fx }).includes("stateChange") && opts({ ruleType: "grants", ...fx }).includes("damage") && !opts({ ruleType: "grants", action: { name: "Leap" } }).includes("damage") && opts(gr("stateChange", fx)).includes("stateChange"), [opts({ ruleType: "grants", ...fx }), opts({ ruleType: "grants", action: { name: "Leap" } }), opts(gr("stateChange", fx))]);

console.log("--- 3. a Reaction's or a Feature's moment nothing opens (H6)");
const tr = (moment, kind) => R.triggerIssues({ moment }, { kind });
for (const [m, k] of [["turnStart", "trigger"], ["encounterStart", "trigger"], ["turnStart", "interrupt"], ["turnEnd", "interrupt"], ["save", "trigger"], ["forcedMovement", "trigger"], ["effectGain", "trigger"], ["actionUse", "trigger"]]) check(`${k} at ${m}\n       ${tr(m, k).join("\n       ")}`, tr(m, k).length === 1, tr(m, k));
for (const [m, k] of [["turnEnd", "trigger"], ["damage", "trigger"], ["damage", "interrupt"], ["movement", "interrupt"], ["movement", "trigger"], ["actionRoll", "trigger"], ["actionUse", "interrupt"], ["save", "interrupt"], ["effectGain", "interrupt"], ["stateChange", "trigger"]]) check(`${k} at ${m}: nothing`, !tr(m, k).length, tr(m, k));
const offers = moment => { const h = String(RX.TRIGGER_FIELDS["trigger.moment"]?.({ reactionKind: "trigger", trigger: { moment } }) ?? RX.TRIGGER_FIELDS.moment({ reactionKind: "trigger", trigger: { moment } })); return ["turnStart", "encounterStart", "turnEnd", "save"].filter(k => h.includes(`"${k}"`)); };
check("the editor's list leaves the two out; one already chosen stays", offers("damage").join() === "turnEnd,save" && offers("turnStart").includes("turnStart") && !offers("turnStart").includes("encounterStart"), [offers("damage"), offers("turnStart")]);

console.log("--- 4. a state change (H18, R15, C19): which mark, and only that it goes Down");
isn("a message with no mark", at("stateChange", "postsMessage", { message: { text: "Up" }, when: ["target:becomes:down"] }));
isn("a message when the marked creature becomes Bloodied", at("stateChange", "postsMessage", { message: { text: "Up" }, when: ["target:mark:marked", "target:becomes:bloodied"] }));
isn("a message by who did it", at("stateChange", "postsMessage", { message: { text: "Up" }, when: ["target:mark:marked", "user:ally"] }));
ok("a message when the marked creature goes Down", at("stateChange", "postsMessage", { message: { text: "Up" }, ...marked }));
isn("their Escalation rises when they themselves go Down", at("stateChange", "raisesEscalation", { when: ["target:is:self"] }));
ok("their Escalation rises when an enemy within 5 goes Down", at("stateChange", "raisesEscalation", { when: ["target:enemy", "target:becomes:down", { atMost: ["target:distance", 5] }] }));

console.log("--- 5. \"once\" and \"the next roll\" where nothing counts them (R18)");
isn("once a turn, at damage", at("damage", "givesEffect", { ...fx, oncePer: "turn", ...own }));
isn("Empowered once a round", rolls("theirs", { empowered: {}, oncePer: "round" }));
isn("a Boon and Empowered once a round: a warning", rolls("theirs", { boonsAndBanes: { boons: 1 }, empowered: {}, oncePer: "round" }));
isn("ignores Low cover on the next roll", rolls("theirs", { ignores: { lowCover: true }, nextRollOnly: true }));
isn("a toll once an encounter", { ruleType: "changesAction", what: "toll", ap: 1, orSquares: 1, oncePer: "encounter", when: ["action:name:charge"] });
for (const [l, r] of [["a Boon once a round", rolls("theirs", { boonsAndBanes: { boons: 1 }, oncePer: "round" })], ["less damage once a round", rolls("theirs", { lessDamage: { dice: "1d6" }, oncePer: "round" })], ["Empowered on the next roll", rolls("theirs", { empowered: {}, nextRollOnly: true })], ["an Effect once a turn, after an Action", at("actionUse", "givesEffect", { ...fx, oncePer: "turn", ...own })]]) ok(l, r);
check("the editor: a toll's \"once\" is a turn's only", (h => h.includes('"turn"') && !h.includes('"encounter"'))(String(FS.FIELDS.changesAction.oncePer({ ruleType: "changesAction", what: "toll" }))) && String(FS.FIELDS.changesAction.oncePer({ ruleType: "changesAction", what: "surgeCost" })).includes('"encounter"'));

console.log("--- 6. a part of a `rolls` rule nobody reads on that side");
isn("rolls against them are Empowered", rolls("againstThem", { empowered: {} }));
isn("rolls against them ignore Low cover", rolls("againstThem", { ignores: { lowCover: true } }));
ok("rolls against them count its Cover one level lower", rolls("againstThem", { ignores: { oneCoverLevel: true } }));

{ // Reviewer B: a note is shown on the Attributes its `when` names (effects.mjs notesFor): with none it is shown on no roll
  const note = o => rolls("theirs", { showsNote: { title: "Mind your step", text: "x" }, ...o }), E = await K.mod("effects"), H2 = await homebrew(), a = K.actor("Kaela (level 1)");
  isn("a note that names no Attribute", note({})); isn("a note with a standing term only", note({ when: ["self:own-turn"] }));
  ok("a note on Body rolls", note({ when: ["roll:attribute:body"] })); ok("a note on Body or Mind rolls", note({ when: [{ or: ["roll:attribute:body", "roll:attribute:mind"] }] }));
  const shown = async r => { const e = await H2.put(a, H2.effect("HB Note", [{ id: "n1", ...r }])), n = ["body", "mind"].map(k => E.notesFor(a, k).length).join(); await e.delete(); return n; };
  check("in play: none on a Body or a Mind roll; with Body named, on the Body roll alone", await shown(note({})) === "0,0" && await shown(note({ when: ["roll:attribute:body"] })) === "1,0", [await shown(note({})), await shown(note({ when: ["roll:attribute:body"] }))]);
}
isn("a note, not on Body rolls", rolls("theirs", { showsNote: { title: "Mind your step", text: "x" }, when: ["roll:attribute:mind", { not: "roll:attribute:body" }] }));
isn("extra damage to a target within 2 squares", rolls("theirs", { extraDamage: [{ dice: "1d6", pool: "B", tiers: [1, 2, 3] }], when: [{ atMost: ["target:distance", 2] }] }));
isn("it ignores the range Bane with Actions of 2 AP or more", rolls("theirs", { ignores: { rangeBanes: "all" }, when: [{ atLeast: ["action:ap", 2] }] }));
console.log("--- 7. a `when` nobody reads, and AP lost from a passive");
isn("AP lost now, with a when", { ruleType: "actionPoints", how: "losesNow", amount: 1, when: ["self:bloodied"] });
isn("AP lost now, on a Feature", { ruleType: "actionPoints", how: "losesNow", amount: 1 }, "feature");
ok("AP lost now", { ruleType: "actionPoints", how: "losesNow", amount: 1 });
const burn = at("turnEnd", "damage", { dice: "1d6", pool: "B", ...own }), leash = { ruleType: "limits", movement: { direction: "awayFromOrigin", is: "notAllowed" } };
isn("damage at a turn's end, on a Feature", burn, "feature"); ok("damage at a turn's end, on an Effect", burn);
isn("can't move away from its origin, on a Feature", leash, "feature"); ok("the same, on an Effect", leash);
isn("a limit about its origin, on a Talent", { ruleType: "limits", cantReactToOrigin: true }, "talent");
ok("a limit about its origin, on an Effect", { ruleType: "limits", cantReactToOrigin: true });
isn("an Action's text changed, no Action named", { ruleType: "changesAction", what: "actionText", effectsText: "x" });

console.log("--- 8. a fact about the item with the rule: on that item only");
const wpn = rolls("theirs", { boonsAndBanes: { boons: 1 }, when: ["weapon:is:host"] }), chosen = rolls("theirs", { boonsAndBanes: { boons: 1 }, when: ["action:chosen:host"] });
isn("with this weapon, on an Effect", wpn); ok("with this weapon, on a weapon", wpn, "weapon");
isn("with the chosen Talent, on a Talent", chosen, "talent"); ok("with the chosen Talent, on a Feature", chosen, "feature");

console.log("--- 9. an ending its host never reads");
const ends = (e, where) => R.itemIssues({ rules: [], ends: e, where }, { host: "effect" });
for (const [l, e, where, n] of [["a Save, on the map", { save: { attribute: "body", dc: 13 } }, "onMap", 1], ["placed again, on a creature", { originPlacesAgain: true }, "onCreature", 1], ["a Save, on a creature", { save: { attribute: "body", dc: 13 } }, "onCreature", 0], ["placed again, on the map", { originPlacesAgain: true }, "onMap", 0]]) check(`${l}: ${ends(e, where).join("; ") || "nothing"}`, ends(e, where).length === n, ends(e, where));

console.log("--- 10. \"+ Only when…\" leaves out what its reader never knows");
const fams = (r, host = "effect") => new Set(X.familiesFor(r, { host }).slots.flatMap(s => s.fams.map(f => f.key)));
const use = fams(at("actionUse", "givesEffect", { ...fx, ...own })), res = fams({ ruleType: "stats", stat: "resistance", subtype: "Fi", amount: 5 }), toll = fams({ ruleType: "changesAction", what: "toll", ap: 1, orSquares: 1 });
check("after an Action: no target", ![...use].some(k => k.startsWith("target:")) && use.has("action:ap"), [...use].filter(k => k.startsWith("target:")));
check("a Resistance: who acts, not the target (it is the target)", res.has("user:tag") && !res.has("target:tag"));
check("a toll: no Path, no Reaction; the Action's name", !toll.has("action:path") && !toll.has("action:reaction") && toll.has("action:name"));
check("with this weapon: on a weapon only", !fams(wpn).has("weapon:is") && fams(wpn, "weapon").has("weapon:is"));
done();
