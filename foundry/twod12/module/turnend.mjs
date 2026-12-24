// v0.0.984: whose turn ended at a turn change, answered once for every rule that happens at the end of a turn (the AP, Lingering, a Save to end an
// effect, durations, Hazardous Terrain, Hide, blood stacks, Dying). Each read the hook's prior state by itself, so a swap counted as the end of
// the turn of the creature that swapped away, and a prior state that already showed the new creature gave that creature an end at its start
// (Lucas, 2026-12-24: "Lingering triggered at the start and end of turn"); only the AP were guarded. combat.mjs exports the pure ones too.
const F = "twod12";

/** v0.0.582: the combatant the hook's prior state names: its combatant id, else its token, else its place in the turns. */
export function endedCombatant(combat, prior) {
  return combat?.combatants?.get?.(prior?.combatantId)
    ?? (prior?.tokenId ? [...(combat?.combatants ?? [])].find(c => c.tokenId === prior.tokenId) : null)
    ?? (Number.isInteger(prior?.turn) ? combat?.turns?.[prior.turn] ?? null : null);
}
/**
 * v0.0.582 (playtest 13: the safety net caught the Ogre Chieftain, last in round 1, at its round 2 start). Pure: the creatures whose turn started
 * (apTurn) and is over (not the current creature, unless it is the one that just ended) but never regained its AP (apRegained), leaving out
 * one that swapped away (frozen: its turn waits). currentId: the creature whose turn begins now; endedId: the one whose turn just ended.
 */
export function missedRegainIds(entries, currentId, endedId = null) {
  return (entries ?? []).filter(x => x.apTurn && x.apRegained !== x.apTurn && !x.frozen && (x.id !== currentId || x.id === endedId)).map(x => x.id);
}
/** v0.0.584. Pure: when the hook's prior state shows the creature whose turn begins, the creature whose turn ended is the one other creature whose
 *  turn started and never regained (missedRegainIds); null when there is none or more than one (then the safety net, regainMissed, handles them). */
export function endedFromOpen(entries, currentId) {
  const open = missedRegainIds(entries, currentId, null);
  return open.length === 1 ? open[0] : null;
}
/** What the pure functions read of each combatant. */
export const turnEntries = combat => [...(combat?.combatants ?? [])].map(c => ({ id: c.id, apTurn: c.getFlag?.(F, "apTurn"), apRegained: c.getFlag?.(F, "apRegained"), frozen: !!c.getFlag?.(F, "frozen") }));

const seen = new WeakMap();   // the hook's prior state -> the answer, while its handlers run (the regain writes the flags this reads)
/**
 * The combatant whose turn ended, or null when no turn did: a creature that swapped away (frozen: its turn waits), or a prior state that names the
 * creature whose turn begins while no other turn is open. A creature alone in the fight ends its own turn when the round changes. Ask it before
 * anything is awaited in the hook.
 */
export function turnEnder(combat, prior) {
  if (prior && seen.has(prior)) return seen.get(prior);
  let c = endedCombatant(combat, prior) ?? null;
  const cur = combat?.combatant ?? null;
  if (c && cur && c.id === cur.id) {
    const open = endedFromOpen(turnEntries(combat), cur.id), own = c.getFlag?.(F, "apTurn");
    if (open) c = combat.combatants.get(open) ?? null;
    else if (!own || own === `${combat.round}:${c.id}` || c.getFlag(F, "apRegained") === own) c = null;
  }
  if (c?.getFlag?.(F, "frozen")) c = null;
  if (prior) { seen.set(prior, c); setTimeout(() => seen.delete(prior), 0); }
  return c;
}
