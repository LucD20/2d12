// Run with: node tools/tests/run.mjs (or node tools/tests/t508.mjs)
// v0.0.750 (the Effect redesign, stage 5; final-spec.md 2.5): "split this rule". A `when` may hold a term only if every part the rule has can read
// it at its point; else fxrules.mjs ruleIssues says "split this rule", and the same terms on two rules, one part each, pass.
import * as K from "./t501-corpus.mjs";
K.stubs();
globalThis.CONFIG.statusEffects = K.statusEffects();
const FR = await import(new URL("../../module/fxrules.mjs", import.meta.url).href);
const show = (label, r) => console.log(`${label}: points ${JSON.stringify(FR.rulePoints(r).map(p => `${p.part}@${p.point}`))} | ${JSON.stringify(FR.ruleIssues(r))}`);

console.log("--- a limit: blocksActions is read when an Action is chosen, passesThroughCreatures all the time");
show("both, with an Action term", { ruleType: "limits", blocksActions: true, passesThroughCreatures: true, when: ["action:trait:move"] });
show("split: blocksActions alone", { ruleType: "limits", blocksActions: true, when: ["action:trait:move"] });
show("split: passesThroughCreatures alone", { ruleType: "limits", passesThroughCreatures: true });
show("both, with a standing term only", { ruleType: "limits", blocksActions: true, passesThroughCreatures: true, when: ["self:bloodied"] });
console.log("--- a roll rule: boonsAndBanes when the roll is built (R1), extraDamage when it is resolved (R2)");
show("both, with a Tier term", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, extraDamage: [{ dice: "1d4", pool: "vigor" }], when: [{ equals: ["action:tier", 3] }] });
show("both, with a trait term", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, extraDamage: [{ dice: "1d4", pool: "vigor" }], when: ["action:trait:strike"] });
console.log("--- a stat: the sheet's number never counts a roll term; a Defense against one roll does");
show("speed with a roll term", { ruleType: "stats", stat: "speed", amount: 1, countsAs: "increase", when: ["action:trait:strike"] });
show("a Defense with a roller term", { ruleType: "stats", stat: "defense", defense: "armor", amount: 1, countsAs: "bonus", when: ["user:tag:profane"] });
console.log("--- itemIssues names the rule that needs splitting");
console.log(JSON.stringify(FR.itemIssues({ rules: [{ ruleType: "limits", blocksActions: true, passesThroughCreatures: true, when: ["action:trait:move"] }] })));
