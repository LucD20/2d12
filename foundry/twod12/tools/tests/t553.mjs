// Run with: node tools/tests/run.mjs (or node tools/tests/t553.mjs)
// v0.0.813 (the book, Chapters 7 and 8): Blinded Dooms every Roll of its bearer but Saves and the Rolls of [Unsighted] Actions (Break Free is
// Unsighted). Built in data: one `rolls` rule, `when: [{ not: roll:save }, { not: action:trait:unsighted }]`; the trait is a Keyword.
import * as K from "./t501-corpus.mjs";
K.stubs();
globalThis.CONFIG.statusEffects = K.statusEffects();
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const BD = await import(ROOTURL + "module/basic-data.mjs");
const CF = await import(ROOTURL + "module/config.mjs");
const C = await import(ROOTURL + "tools/content.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 400)}` : ""}`); };
const me = { id: "Sylwen", uuid: "Actor.Sylwen", name: "Sylwen", type: "character", effects: [], statuses: new Set(), items: [], itemTypes: {}, system: { escalation: 1, attributes: { body: 1, mind: 1, appeal: 0, instinct: 2 } }, flags: { twod12: {} }, getFlag(s, k) { return this.flags.twod12[k]; }, getActiveTokens: () => [] };
const noFx = { id: "e", name: "Blinded", origin: "", flags: { twod12: {} }, getFlag() { return undefined; } };

const blinded = C.docs.find(d => d.name === "Blinded" && d.type === "effect");
const rules = (blinded?.system?.rules ?? []).map(r => FR.normRule(r));
const doom = rules.find(r => r.ruleType === "rolls" && r.boonsAndBanes?.doomed);
check("Blinded has a rolls rule that Dooms", !!doom, rules);
check("the rule has no issue", doom && FR.ruleIssues(doom, { host: "effect" }).length === 0, doom && FR.ruleIssues(doom, { host: "effect" }));
const holds = traits => RQ.testRule(doom, RQ.rollFacts(me, new Set(traits)), noFx, ["roll"]).answer;
const bt = k => BD.BASIC_ACTIONS[k].traits;
const cases = [
  ["the Basic Attack (Doomed)", bt("basicWeaponAttack"), "holds"],
  ["Seek (Doomed)", bt("seek"), "holds"],
  ["an Athletics Check, no Action (Doomed)", ["body", "__check"], "holds"],
  ["a Body Save (not Doomed)", ["body", "__save"], "off"],
  ["Break Free (Unsighted: not Doomed)", bt("breakFree"), "off"],
];
for (const [label, traits, want] of cases) { const a = holds(traits); console.log(`  ${label}: ${a}`); check(label, want === "holds" ? a === "holds" : a !== "holds", a); }
check("Break Free carries [Unsighted]", bt("breakFree").includes("unsighted"));
check("Unsighted is an Action trait with a hover text, in Keywords", CF.TWOD12.actionTraits?.unsighted === "Unsighted" && !!CF.TWOD12.traitHelp?.unsighted && CF.TWOD12.traitGroups.find(g => g.key === "keywords")?.traits.includes("unsighted"));
if (fails) { console.log(`${fails} failed`); process.exit(1); }
