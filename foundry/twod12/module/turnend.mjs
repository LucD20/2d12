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

/* ---- v0.1.21 (the rulebook audit, R1-006; book, Chapter 2, The End of Your Turn): the steps of a turn's end, in the book's order ----
 * Each rule keeps its own combatTurnChange hook, and gives its part here with its step: a part runs once every part of the steps before it is over.
 *   check: the Check of a Dying or Shattered creature (down.mjs)   damage: Lingering and HT, the Turn pattern (conditions.mjs, areafx.mjs)
 *   effects: the EoT Effects end (effects.mjs)                     ap: the AP come back (combat.mjs)     rounds: the durations in rounds count down
 * What a creature gains in these steps isn't part of them: an EoT Effect given now lasts until the end of its next turn (turnEnding, below). */
const STEPS = ["check", "damage", "effects", "ap", "rounds"];
const steps = new WeakMap();   // the hook's prior state -> { step: [promises] }
/** Runs one part of a turn's end at its step. Call it before anything is awaited in the hook. Returns the part's promise. No prior: at once. */
export function atTurnEnd(prior, step, run) {
  if (!prior) return Promise.resolve().then(run);
  if (!steps.has(prior)) { steps.set(prior, {}); setTimeout(() => steps.delete(prior), 0); }   // each turn change has its own, whatever object names it
  const all = steps.get(prior), before = STEPS.slice(0, STEPS.indexOf(step));
  const part = Promise.resolve()   // once every hook of this turn change has given its parts
    .then(async () => { for (const s of before) await Promise.allSettled(all[s] ?? []); })
    .then(run);
  (all[step] ??= []).push(part.catch(() => {}));
  return part;
}
/** v0.1.54 ("Turn start and end" off): what this turn's end would do, held for its End of Turn card (effects.mjs writes them there: byhand.mjs jobs). */
const held = new WeakMap();
export function holdAtEnd(prior, ...jobs) { if (prior && jobs.length) held.set(prior, [...(held.get(prior) ?? []), ...jobs]); }
export const heldAtEnd = prior => held.get(prior) ?? [];
const ending = new Set();
/** Is this combatant's turn ending now, its EoT Effects still to go? */
export const turnEnding = id => !!id && ending.has(id);
/** The time from the hook to its EoT Effects gone (effects.mjs). */
export function markEnding(id, on) { if (id) on ? ending.add(id) : ending.delete(id); }
/** Waits for p, but no longer than ms. */
export function atMost(p, ms) { let t; return Promise.race([Promise.resolve(p).catch(() => {}), new Promise(r => { t = setTimeout(r, ms); })]).finally(() => clearTimeout(t)); }
