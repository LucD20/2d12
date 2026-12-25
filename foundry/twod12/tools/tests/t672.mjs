// Run with: node tools/tests/run.mjs t672 (build the packs first)
// v0.1.FX (the Effects review, R25): one endsWithEncounter (rulequery.mjs). There were two, joined by "or" where an encounter ends (escalation.mjs
// resetAfterCombat), and the second never read "Doesn't end at the end of the encounter": a homebrew curse with no duration, with that switch on,
// was deleted after each fight. The switch is asked first now. Everything else ends as it did.
import { homebrew } from "./_homebrew.mjs";
import { check, done } from "./checklist/_kit.mjs";

const H = await homebrew(), { K } = H, ESC = await K.mod("escalation");
const c = K.actor("Kaela (level 1)"), foe = K.actor("Orc Warrior"), cond = { isCondition: true }, rounds = { ends: { duration: { until: "rounds", rounds: 3 } } };
const list = {
  // [name, its fields, is it there after the encounter?]
  curse: ["Provoked", { ...cond, keepsAfterEncounter: true }, true],
  curseRounds: ["HB Long Curse", { ...rounds, keepsAfterEncounter: true }, true],
  bare: ["Daunted", cond, false],
  rounds: ["HB Three Rounds", rounds, false],
  scene: ["HB For the Encounter", { ends: { duration: { until: "endOfEncounter" } } }, false],
  save: ["Hindered", { ...cond, ends: { save: { attribute: "body", dc: 15, rolled: "endOfTurn" } } }, true],   // a Save ends it, not the clock
  feature: ["HB No Duration", {}, true]   // not a Condition: it says nothing of time
};
const put = {};
for (const [k, [name, sys]] of Object.entries(list)) put[k] = await H.put(c, H.effect(name, [], sys), foe);
check("a homebrew Condition has its status", ["curse", "bare", "save"].every(k => put[k].statuses.size === 1), Object.fromEntries(Object.entries(put).map(([k, e]) => [k, [...e.statuses]])));
const comb = K.combat(c, foe);
await ESC.resetAfterCombat(comb);
for (const [k, [name, sys, stays]] of Object.entries(list)) check(`${name}${sys.keepsAfterEncounter ? " (it doesn't end with the encounter)" : ""}: ${stays ? "stays" : "gone"}`, !!c.effects.get(put[k].id) === stays);
done();
