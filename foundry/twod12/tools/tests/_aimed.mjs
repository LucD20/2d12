// An aimed, valued Effect item for the tests of createEffect and what reads it: the shape of Feint's Boon while it was an Effect item (v0.0.683 to v0.1.49; a
// @Boon with vs:target since v0.1.55). No card has it.
export const AIMED = { _id: "testaimedboon000", name: "Feint (Boon)", type: "effect", img: "icons/svg/daze.svg", effects: [], flags: {}, system: {
  description: "<p>Your next [Strike] Action against the creature you feinted this turn has 1 Boon (2 Boons on a Tier 3: the value).</p>",
  rules: [{ id: "r1", ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1, timesValue: true }, when: ["action:trait:strike", "target:is:aim"] }],
  ends: { duration: { until: "endOfTurn" }, theyUseAction: { when: ["action:trait:strike", "action:targets:aim"] } }, ifAppliedAgain: {},
  hoverText: "Boons equal to its value on your next [Strike] Action against the target (EoT).", hasValue: true, appliedToUser: true } };
