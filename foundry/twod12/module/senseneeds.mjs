// v0.0.682 (Lucas, 2026-12-05: "I think senses will need to be hardcoded, as I think each will have its own rule [...] heat sense, life sense, blood
// sense, thought sense, magic sense"; his answer to the proposal: "Do your proposal"): what a sense needs of a creature to perceive it, one entry
// each. A sense itself stays data (its name, range, how it perceives, its need: system.senses.list); the code a new sense brings is only its need's
// test, written here once, when the first sense that needs it is made, then picked from the Senses window's list by any sense after it.
// Pure: a test reads a context senses.mjs builds (c.observer, c.target the tokens, c.targetActor, c.sameGround(), c.thickWall(): lazy, Foundry's).
//   label  the window's words ("Only a creature that ..."); short the schema's choice label
//   mode   which look the map gives a creature perceived this way (senses.mjs SENSE_MODES: "ground" the pink waves, "heat" an orange glow, "none" a pale
//          blue outline); a new need picks one of these or brings its own look there
//   test   (c) => true when the target meets the need (the range and the creature's Unsensed are checked before, for every sense)
export const SENSE_NEEDS = {
  none: { label: "Any creature", short: "Nothing", mode: "none", test: () => true },
  // the book, Chapter 3: a creature that gives off no heat (the Senses window's box) isn't perceived by a sense that needs heat
  heat: { label: "Gives off heat", short: "Heat", mode: "heat", test: c => !c.targetActor?.system?.senses?.noHeat },
  // v0.0.669 "your ground" (Rules Every Sense Follows); v0.0.525 (B3-077) no thick wall between
  ground: { label: "On its ground", short: "Same ground", mode: "ground", test: c => c.sameGround() && !c.thickWall() }
};
/** The window's choices: { id: label }. */
export const needLabels = () => Object.fromEntries(Object.entries(SENSE_NEEDS).map(([k, n]) => [k, n.label]));
/** The schema's choices: { id: short }. */
export const needChoices = () => Object.fromEntries(Object.entries(SENSE_NEEDS).map(([k, n]) => [k, n.short]));
/** Which map look a need gives (an unknown need: none). */
export const needMode = id => SENSE_NEEDS[id || "none"]?.mode ?? "none";
/** Does the target meet the need? An unknown need (a sense saved before its need was made) perceives nothing, so nothing is shown that no rule allows. */
export function meetsNeed(id, c) {
  const n = SENSE_NEEDS[id || "none"];
  if (!n) return false;
  try { return !!n.test(c); } catch (e) { return false; }
}
