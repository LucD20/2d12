// Run with: node tools/tests/run.mjs t674 (build the packs first)
// v0.1.FX (the Effects review, R21): at the end of a turn the Effects with "regain less, ends once it took its AP" end (combat.mjs regainAtTurnEnd):
// only the ones that took AP this turn. A homebrew "regain 1 less while Bloodied" on a healthy creature that is also Slowed took nothing and was
// deleted with the Slowed. Two Slowed from two creatures (one counts, the other is covered) still both end.
import { homebrew } from "./_homebrew.mjs";
import { fight, endTurn } from "./checklist/_b-table.mjs";
import { check, done } from "./checklist/_kit.mjs";

const H = await homebrew(), { K, rule } = H;
const c = K.actor("Kaela (level 1)"), a = K.actor("Orc Warrior"), b = K.actor("Orc Warrior", { name: "Orc 2" }), slow = K.item("Slowed", "conditions"), long = { duration: { until: "endOfEncounter" } };
const comb = await fight(K, [c, a, b], { hooks: true });
const gated = await H.put(c, H.effect("HB Open Wound", [rule("actionPoints", { how: "regainsLess", amount: 1, endsAtTurnEnd: true, when: ["self:bloodied"] })], { ends: long }), a);
const one = await H.put(c, slow, a, { value: 1, duration: { until: "rounds", rounds: 1 } }), two = await H.put(c, slow, b, { value: 2, duration: { until: "endOfTurn" } });
check("two Slowed and the wound are on it", [gated, one, two].every(e => e && c.effects.get(e.id)) && one.id !== two.id, c.effects.map(e => e.name));
await endTurn(comb);
check("it regained 2 (the higher Slowed, 2; the wound nothing)", comb.combatants.contents[0].getFlag("twod12", "ap") === 2, comb.combatants.contents[0].getFlag("twod12", "ap"));
check("both Slowed are gone", !c.effects.some(e => e.name.startsWith("Slowed")), c.effects.map(e => e.name));
check("the wound, which took nothing, is still there", !!c.effects.get(gated.id), c.effects.map(e => e.name));
done();
