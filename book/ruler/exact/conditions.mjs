// What a Condition is worth, exact where it can be: the victim's best turn is rebuilt with the Condition on it, and the difference is its price.
// On a PC the price is in Health the party loses. On a creature it is in PC damage: what you would have to deal instead.
// Both need the fight around them, so each price is a range, from the turn or the attackers it matters least to, to the one it matters most to.
import { hit } from "./hit.mjs";
import { rollOdds, saveOdds } from "./roll.mjs";
import { bestTurn } from "./turn.mjs";
import { breakFree, linger } from "./drop.mjs";
import { STANDARD, plainPlays, standardPlays } from "./verdict.mjs";

/** Lucas's bands, each by the book's own line-up of Standards against four PCs (Chapter 14: 19, 38, 63). left: turns a Lingering gained halfway through still has [judgment]. */
export const FIGHTS = [["Easy", 2, 1], ["Normal", 3, 2], ["Deadly", 4, 3]].map(([name, standards, left]) => ({ name, standards, left }));
export const PCS = 4;
const bumped = (c, x) => { const add = o => ({ ...o, boons: (o.boons ?? 0) + (x.boons ?? 0), banes: (o.banes ?? 0) + (x.banes ?? 0), favored: !!(o.favored || x.favored), doomed: !!(o.doomed || x.doomed) }); return c.kind === "save" ? { ...c, own: add(c.own ?? {}) } : add(c); };
/** Plays with something on their rolls. only: the traits an Action needs for it to count (none: every roll). */
export const under = (plays, x, only = []) => plays.map(p => ({ ...p, rolls: p.rolls.map(r => (only.every(t => (r.traits ?? p.traits).includes(t)) ? { ...r, roll: bumped(r.roll, x) } : r)) }));

/** The two sides: each its turns (a way to start, its plays), the Attribute it saves with, and its Actions' plays. */
export function sides(live, notes, { weapon = "Longsword", save = 1 } = {}) {
  const p = plainPlays(live, notes, weapon), pc = [p.attack, p.advance], std = standardPlays().map(x => ({ ...x, traits: x.name === "Advance" ? x.traits : ["strike", "melee"] }));
  const cases = [["standing", pc, "any"], ...(p.charge ? [["charging", [...pc, p.charge], "any"]] : []), ["must move", pc, "move"], ...(p.charge ? [["must Charge to reach", [...pc, p.charge], "move"]] : [])];
  return { pc: { name: "PC", save, melee: !!p.charge, turns: cases.map(([name, plays, start]) => ({ name, plays, start })) }, npc: { name: "Standard", save, melee: true, turns: [{ name: "standing", plays: std, start: "any" }, { name: "must move", plays: std, start: "move" }] } };
}
const best = (t, ap = 4, plays = t.plays) => bestTurn({ ap, plays, start: t.start })?.mean ?? 0;

/**
 * The exchange. Kills come one at a time, so on average half the Standards and half a one more are standing. 1 damage a PC doesn't deal keeps each of
 * them alive for 1 / (the party's damage a round) longer: that many points of Health the party loses. Raw dice on both sides.
 */
export function exchange(side, fight) {
  const enemy = best(side.npc.turns[1]), party = PCS * best(side.pc.turns[0]);
  return ((fight.standards + 1) / 2) * enemy / party;
}
/** How often a Standard the whole party strikes still has a turn: struck at a random moment of the time it takes to fall. The least a PC's Condition can count on. */
export function actsShare(side) {
  const rounds = 50 / (PCS * best(side.pc.turns[0]));
  return rounds <= 1 ? rounds / 2 : 1 - 1 / (2 * rounds);
}
/** What a round of attacks gains against the victim: [the least, the most]. On a PC: the Standards spread over the party, or all on it. On a creature: one PC strikes it, or all four. */
function attackers(side, victim, fight, x, only = []) {
  const t = victim === "pc" ? side.npc.turns[0] : side.pc.turns[0], gain = best({ ...t, plays: under(t.plays, x, only) }) - best(t), standing = (fight.standards + 1) / 2;
  return victim === "pc" ? [gain * standing / PCS, gain * standing] : [gain, gain * PCS];
}

/** What one turn of the victim loses, in its own damage, for each of its turns. */
const lostAP = k => t => best(t) - best(t, Math.max(0, 4 - k));
const onRolls = (x, only = []) => t => best(t) - best(t, 4, under(t.plays, x, only));
/** Immobilized: nothing when it can stay. When it must move, it uses Break Free until it is out, and turns that end held cost the same again. */
function heldLoss(victim, dc) {
  const f = breakFree({ mod: victim.save, dc, ap: 4 });
  return t => (t.start !== "move" ? 0 : (best(t) - f.free.reduce((n, p, i) => n + p * best(t, 3 - i), 0)) / (1 - f.never));
}
/** A Lingering: the best number of Shake Offs a turn, its damage and the AP together. swap: what 1 of the victim's own damage is worth beside 1 taken. */
function lingering(victim, dice, turns, swap) {
  return t => Math.min(...[0, 1, 2, 3, 4].map(tries => { const l = linger({ dice, save: victim.save, turns, tries }); return l.damage + swap * l.turns * l.used.reduce((n, p, i) => n + p * (best(t) - best(t, 4 - i)), 0); }));
}

export const NOT_PRICED = {
  hindered: "a map: whether the victim still arrives", pushed: "a map", pulled: "a map", slid: "a map", reposition: "a map", evade: "a map",
  "staggered (reactions)": "which Reaction it stops", winded: "who rolls against its Body or Instinct", riled: "who rolls against its Mind or Appeal"
};
/** One Condition: { lost(victim, fight): damage it doesn't deal, by turn; extra(fight): Health it loses; taken: what its attackers gain }. */
function parts(key, n, dice, dc) {
  switch (key) {
    case "dazed": case "slowed": return { lost: () => lostAP(n) };
    case "pressed": return { lost: () => onRolls({ banes: Math.min(2, n) }, ["strike"]) };   // Banes (Pressure): 2 at most
    case "daunted": return { lost: () => onRolls({ banes: 1 }), note: "its Bane; not the Difficult Terrain" };
    case "provoked": return { lost: () => onRolls({ banes: n }), choice: true, note: "nothing when it strikes the one who provoked it" };
    case "exhausted": return { lost: () => onRolls({ banes: n }), lasts: true, sure: 4 * n, note: "for the rest of the fight; not the Speed" };
    case "blinded": return { lost: () => onRolls({ doomed: true }), taken: { favored: true }, note: "not the Difficult Terrain; [Visual] Actions can't reach it, which helps it" };
    case "deafened": return { lost: () => onRolls({ banes: 1 }), choice: true, note: "the most is a caster whose every Action is [Incanted], the least a creature with none; not the unseen creatures it no longer hears, nor its immunity to [Auditory] Actions" };
    case "half-blinded": return { lost: () => onRolls({ banes: 1 }), taken: { boons: 1 }, note: "against a Clear victim's attackers, nothing else in the way" };
    case "imperiled": return { lost: () => onRolls({ doomed: true }), taken: { boons: 3 }, note: "for a round; not the way out" };
    case "vulnerable": return { taken: { boons: n } };
    case "immobilized": return { lost: v => heldLoss(v, dc) };
    case "grabbed": return { lost: v => heldLoss(v, dc), taken: { boons: 1 }, note: "for a round, then Break Free if it must move" };
    case "prone": return { lost: () => t => Math.min(lostAP(1)(t), t.start === "move" ? Infinity : onRolls({ banes: 1 }, ["melee"])(t)), taken: { boons: 1 }, only: ["melee"], note: "melee attackers, for a round; then it Stands, or fights on the ground if that costs less (the next round's attackers not counted)" };
    case "staggered (round)": return { lost: () => t => best(t) - best(t, 4, t.plays.filter(p => p.frequency !== "round")) };
    case "lingering": return { lingering: dice };
    default: return null;
  }
}
/**
 * A Condition's price in one fight: { pc: { low, high }, npc: { low, high }, note }, or null when it needs something the Ruler doesn't have (NOT_PRICED).
 * on "pc": Health the party loses. on "npc": PC damage. acts: the least chance a creature has a turn under it (actsShare).
 */
export function worthOf(side, key, { n = 1, dice = "", dc = 13, fight = FIGHTS[1] } = {}) {
  const p = parts(key, n, dice, dc); if (!p) return null;
  const E = exchange(side, fight), acts = actsShare(side), out = { note: p.note ?? "" };
  for (const on of ["pc", "npc"]) {
    const v = side[on], toUnit = on === "pc" ? E : 1 / E, least = on === "pc" ? 1 : acts;
    const lost = v.turns.map(t => (p.lingering ? lingering(v, p.lingering, fight.left, toUnit)(t) : p.lost ? p.lost(v)(t) * (p.lasts ? fight.left : 1) * toUnit : 0));
    const taken = p.taken ? attackers(side, on, fight, p.taken, p.only) : [0, 0];
    out[on] = { low: (p.choice ? 0 : Math.min(...lost)) * least + taken[0] + (p.sure ?? 0), high: Math.max(...lost) + taken[1] + (p.sure ?? 0), turns: v.turns.map((t, i) => [t.name, lost[i]]) };
  }
  return out;
}
/** What helps its owner: a PC's own damage more, for each of its turns. */
export function helps(side, key, n = 1) {
  return side.pc.turns.map(t => [t.name, key === "quickened" ? best(t, 4 + n) - best(t) : key === "boon" ? best(t, 4, under(t.plays, { boons: n })) - best(t) : null]);
}
/** Single rolls: what a Boon is on each of the reference Strikes. */
export function oneBoon(side) {
  const at = (tiers, x = {}) => hit({ odds: rollOdds({ mod: 2, dc: 13, ...x }), tiers }).mean, ls = side.pc.turns[0].plays[0].rolls[0].tiers;
  return [["a Standard's Basic attack", STANDARD.basic], ["a Standard's Round Action", STANDARD.round], ["a Basic Attack", ls]].map(([n, t]) => [n, at(t, { boons: 1 }) - at(t), at(t) - at(t, { doomed: true })]);
}
/**
 * A Technique's share over the Basic Attack with the model's prices in place of the decided ones: { low, high, kept }. The creature side, in one fight.
 * kept: riders the model can't price, left at the decided price at both ends.
 */
export function modelled(side, row, fight = FIGHTS[1]) {
  const h = row.creatures[2] ?? row.creatures[1], r = row.plays.rolls[0], times = r?.times ?? 1, o = r && (r.roll.kind === "save" ? saveOdds(r.roll) : rollOdds(r.roll)), out = { low: h.use, high: h.use, kept: [], changed: [] };
  for (const i of row.riders.items) {
    if (!i.is) continue;
    const w = worthOf(side, i.is.key, { ...i.is, fight }), p = (i.at === "all" ? 1 : o[i.at]) * times;
    if (!w) { out.kept.push(i.name); continue; }
    out.low += p * (w.npc.low - i.worth); out.high += p * (w.npc.high - i.worth); out.changed.push(i.name);
  }
  return { ...out, low: out.low / row.baseUse - 1, high: out.high / row.baseUse - 1 };
}
