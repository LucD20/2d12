// Run with: node tools/tests/run.mjs (or node tools/tests/t423.mjs)
// v0.0.649 (the roll dialog, option D, step 5; Lucas, 2026-12-04, the form approved): fxrules.mjs gateWhyNot says why a rule's gate is closed, for
// each gate option; ruleActive is its negation and equals the old ruleActive (a frozen copy here) on every rule of the compendium, under every
// context tried; the opt-in options exist and default off; a dropped rule is drawn as "Doesn't apply" and not sent in fx (v0.0.652: unless switched on by hand, t426).
globalThis.foundry ??= { utils: {} };
const ROOTURL = new URL("../../", import.meta.url).href;
const F = await import(ROOTURL + "module/fxrules.mjs");
const RD = await import(ROOTURL + "module/rolldlg.mjs");
const C = await import(ROOTURL + "tools/content.mjs");
const fs = await import("node:fs");
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
// v0.0.750 (the Effect redesign, stage 5): the gate is gone; a rule's `when` is tested over a point's facts (facts.mjs testWhen) and its first
// missing term says why (fxrules.mjs whyNotWords). The frozen copy of the old ruleActive went with the gate.
const FA = await import(ROOTURL + "module/facts.mjs");
console.log("--- each term, missing, in words");
const self = o => ({ uuid: "Actor.me", bloodied: false, strained: false, escalation: 1, movedSinceStrike: false, leftSquare: true, condition: k => (o.conds ?? []).includes(k) ? true : 0, effect: () => 0, ...o });
const cases = [
  [{ atLeast: ["self:escalation", 2] }, {}], ["self:bloodied", {}], ["self:strained", {}], ["target:bloodied", {}], ["target:strained", {}],
  ["self:moved-since-strike", {}], [{ not: "self:left-square" }, {}], ["self:condition:hidden", {}], [{ not: "self:condition:prone" }, { conds: ["prone"] }]
];
for (const [term, o] of cases) {
  const facts = new FA.FactSet("R2", { self: self(o), target: self({ uuid: "Actor.orc" }) }, { fills: ["self", "target"] });
  const r = { ruleType: "rolls", whoseRolls: "theirs", when: [term] }, t = FA.testWhen(r.when, facts);
  console.log(`  ${JSON.stringify(term)}: "${t.miss ? F.whyNotWords(r, t.miss, { originName: "Ogre Chieftain" }) : ""}" | ${t.answer}`);
}
const open = new FA.FactSet("R1", { self: self({ escalation: 3 }) }, { fills: ["self"] });
console.log("a term that holds says nothing:", FA.testWhen([{ atLeast: ["self:escalation", 2] }], open).answer, "| no `when`:", FA.testWhen([], open).answer);

console.log("--- every shipped rule's `when` reads (no invalid term)");
const rules = [];
const take = d => { for (const r of d?.system?.rules ?? []) rules.push(r); for (const e of d?.effects ?? []) for (const r of e?.system?.rules ?? []) rules.push(r); };
for (const d of C.docs) take(d);
for (const a of C.actors ?? []) for (const it of a.items ?? []) take(it);
const bad = rules.filter(r => (r.when ?? []).length && FA.testWhen(r.when, new FA.FactSet("S", {}, { fills: [] })).answer === "invalid");
console.log("rules:", rules.length > 50, "| with a when:", rules.some(r => (r.when ?? []).length), "| invalid:", bad.length);

console.log("--- the opt-in options");
console.log("rulesOfKind withInactive, off by default:", /if \(!opts\.withInactive\) return;[\s\S]*?inactive: true, why/.test(src("module/rulequery.mjs")));
console.log("modifierList withDropped, off by default:", src("module/effects.mjs").includes("export function modifierList(actor, traits, targetActors = [], from = null, { withDropped = false, newAction = false, ap = null } = {})"));
const callers = ["module/actions.mjs", "module/inline.mjs", "module/cardview.mjs", "module/rollinput.mjs"].map(f => `${f.split("/")[1]}:${(src(f).match(/withDropped: true/g) ?? []).length}`);
console.log("only the roll dialog and the Check window ask (v0.0.653: actions.mjs askRoll for the Check window):", callers.join(" "));

console.log("--- a dropped rule in the dialog: drawn, never sent");
const v = { ap: 1, cost: "1 AP", traits: [], meta: { vs: "AD" }, tiers: { 1: { parts: [] }, 2: { parts: [] }, 3: { parts: [] } } };
const inp = { name: "Smite", ap: 1, versions: [v], roll: { mod: 2, name: "Signature" }, creatures: [{ uuid: "orc", name: "Orc Warrior", def: "AD", dc: 13 }],
  chips: [{ id: "fx1:0", fx: "fx1:0", scope: "shared", row: "banes", kind: "bane", n: 1, label: "Daunted", start: "na", why: "you don't see Ogre Chieftain now", where: "on you" }] };
const st = RD.newState(inp); st.fold["g:roll"] = true; RD.toggleChip(st, inp.chips[0]);
const line = RD.ledger(inp, st)[0].lines[0];
console.log("line:", line.state, "|", line.text, "| not a button:", /<div class="rd-line na"><div class="rd-ltog">/.test(RD.dialogHtml(inp, st)), "| sent:", RD.result(inp, st).fx.includes("fx1:0"));
