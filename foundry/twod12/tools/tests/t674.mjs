// Run with: node tools/tests/run.mjs t674 (build the packs first)
// v0.1.3 (the Effects review, R21): at the end of a turn the Effects with "regain less, ends once it took its AP" end (combat.mjs regainAtTurnEnd):
// only the ones that took AP this turn. A homebrew "regain 1 less while Bloodied" on a healthy creature that is also Slowed took nothing and was
// deleted with the Slowed. Two Slowed from two creatures (one counts, the other is covered) still both end, but one given for a time of its own.
import { homebrew } from "./_homebrew.mjs";
import { fight, endTurn } from "./checklist/_b-table.mjs";
import { check, done } from "./checklist/_kit.mjs";

const H = await homebrew(), { K, rule } = H;
const c = K.actor("Kaela (level 1)"), a = K.actor("Orc Warrior"), b = K.actor("Orc Warrior", { name: "Orc 2" }), slow = K.item("Slowed", "conditions"), long = { duration: { until: "endOfEncounter" } };
const comb = await fight(K, [c, a, b], { hooks: true });
const gated = await H.put(c, H.effect("HB Open Wound", [rule("actionPoints", { how: "regainsLess", amount: 1, endsAtTurnEnd: true, when: ["self:bloodied"] })], { ends: long }), a);
const one = await H.put(c, slow, a, { value: 2 }), two = await H.put(c, slow, b, { value: 1, duration: { until: "rounds", rounds: 2 } });
check("two Slowed and the wound are on it", [gated, one, two].every(e => e && c.effects.get(e.id)) && one.id !== two.id, c.effects.map(e => e.name));
await endTurn(comb);
check("it regained 2 (the higher Slowed, 2; the wound nothing)", comb.combatants.contents[0].getFlag("twod12", "ap") === 2, comb.combatants.contents[0].getFlag("twod12", "ap"));
check("the Slowed with no time of its own is gone; the lower one, of 2 rounds, stays (v0.1.21, the rulebook audit, F1-005)", !c.effects.get(one.id) && !!c.effects.get(two.id), c.effects.map(e => e.name));
check("the wound, which took nothing, is still there", !!c.effects.get(gated.id), c.effects.map(e => e.name));
done();
