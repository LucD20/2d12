// The places in the turn order (book, Chapter 2, Initiative: Places, Swapping Initiative; Rounds and Durations; Chapter 14, Squads). Pure, no imports:
// combat.mjs writes the places, and every rule that asks "which slot" or "which turn" reads them here.
//
// - A place is a NUMBER on the combatant (flags.twod12.place), given when the first round begins and kept: the higher one acts first, as Initiative does.
//   Two creatures share one only as a squad (a tie doesn't). A swap trades the two numbers. A number nobody holds is an empty place: nobody acts in it,
//   and durations in rounds still count on it (effects.mjs emptySlotsOver).
// - flags.twod12.home is the place a fallen creature (Unconscious while Down) goes back to; while it is set, `place` is where they wait.
// - The Combat's flags.twod12.places says whose each whole number is: { sides (the groups, in the order they take turns), each (places a group), last }.
// - A combat with no places (not begun, or a stand-in of the tests) is read by its Initiative and its index, as before.
const F = "twod12";
const read = (c, k) => c?.getFlag?.(F, k) ?? c?.flags?.[F]?.[k];
const num = v => (v === null || v === undefined || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));

export const placeOf = c => num(read(c, "place"));
export const homeOf = c => num(read(c, "home"));
/** The initiative slot a creature acts in: its place, else (no places yet) its Initiative. */
export const slotOf = c => placeOf(c) ?? num(c?.initiative);

/**
 * When a creature's turn comes in the round: a number that grows from the first turn to the last. The key of "this turn" and "since your last turn"
 * (Frequency, once a turn, Hazardous Terrain's turn-cycle...). It is not the index in the order: that one moves when a creature falls and changes
 * place. Members of a squad share a place, so each adds its order in the squad (init.sqOrder, which one that falls doesn't change for the others). c left out: the creature whose turn it is.
 */
export function turnAt(combat, c = combat?.combatant) {
  const turns = combat?.turns ?? [], p = placeOf(c);
  if (p === null) return c && c !== combat?.combatant ? turns.indexOf(c) : combat?.turn ?? null;
  const sq = num(read(c, "init")?.sqOrder);
  return 1000 - p + (sq ?? Math.max(0, turns.filter(x => placeOf(x) === p).findIndex(x => x.id === c.id))) / 1000;
}
/** The round and the turn, as one key; "": no combat. */
export const turnStamp = combat => (combat ? `${combat.round}:${turnAt(combat)}` : "");
/** turnAt of the turn a change of turn ended (the hook's prior state). */
export const turnAtPrior = (combat, prior) => { const c = combat?.combatants?.get?.(prior?.combatantId); return placeOf(c) === null ? prior?.turn ?? null : turnAt(combat, c); };
/** turnAt of an actor's own turn; -1: it has none. */
export function ownTurnAt(combat, actor) {
  const turns = combat?.turns ?? [], i = turns.findIndex(x => (actor && x.actor === actor) || (actor?.isToken && x.tokenId === actor.token?.id));
  return i < 0 || placeOf(turns[i]) === null ? i : turnAt(combat, turns[i]);
}

/** The first places: slots, the whole order's ([] for an empty place), then the ones that go last, one each. { at: Map(id -> place), layout }. */
export function layOut(slots, sides = [], last = []) {
  const at = new Map(), n = slots.length + last.length;
  slots.forEach((s, i) => s.forEach(c => at.set(c.id, n - i)));
  last.forEach((c, i) => at.set(c.id, last.length - i));
  return { at, layout: { sides: [...sides], each: sides.length ? slots.length / sides.length : 0, last: last.length } };
}
/** The group a whole place belongs to; null: none (made during the fight, or one that goes last). */
export function sideOfPlace(layout, p) {
  const { sides = [], each = 0, last = 0 } = layout ?? {}, i = sides.length * each + last - p;
  return Number.isInteger(p) && i >= 0 && i < sides.length * each ? sides[i % sides.length] : null;
}
/** A new place just before p: between it and the place before it, empty or not. taken: every number in use (places and homes). */
export const justBefore = (p, taken = []) => (p + Math.min(Math.floor(p) + 1, ...taken.filter(x => x > p))) / 2;
/**
 * Where a creature that gets back up acts: its old place, or, when another creature took it, the next empty place of its group (round to the first ones
 * after the last). taken: the places the others act in or go back to, its squad's left out. No empty place left: just before its old one.
 */
export function wayBack(home, side, layout, taken = []) {
  if (!taken.includes(home)) return home;
  const { sides = [], each = 0, last = 0 } = layout ?? {}, free = [];
  for (let p = sides.length * each + last; p > last; p--) if (sideOfPlace(layout, p) === side && !taken.includes(p)) free.push(p);
  return free.find(p => p < home) ?? free[0] ?? justBefore(home, taken);
}
/** The place of a creature that joins, or rolls again, once the fight has begun: before the first of its group ({ place, initiative, attr }) that rolled lower, else after everyone. */
export function placeByRoll({ initiative, attr = 0 }, mates, taken = []) {
  const next = [...mates].sort((a, b) => b.place - a.place).find(m => m.initiative < initiative || (m.initiative === initiative && m.attr < attr));
  return next ? justBefore(next.place, taken) : taken.length ? Math.ceil(Math.min(...taken)) - 1 : 1;
}
