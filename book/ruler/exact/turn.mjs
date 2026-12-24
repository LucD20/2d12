// A whole turn, exact: which Actions are legal together, what each deals after the ones before it, and the best turn there is.
// The rules are the book's (Chapter 2, Frequency and Linked Actions; Chapter 7, Strike); the numbers of a round are Foundry's own (roundrules.mjs).
//
// A play: { name, ap, frequency: "at-will" | "turn" | "round" | "encounter", traits, rolls, sure, gives, moves, still }
//   name: the card's; two Versions of it share the name, so its Frequency.
//   rolls: [{ roll: { kind: "odds" | "save", ... }, tiers, linked, traits, onCrit, times, worth }]. linked: a Linked Action's own roll (no repeat, no count).
//     onCrit: rolls a Critical adds. times: how many creatures the one roll hits. worth: what its riders are worth, { t1, t2, t3, crit, all }, apart from the damage.
//   gives: { to: [traits], boons: { t1, t2, t3 } or a number, lasts }: Boons on the user's next Action with all those traits (lasts: on every one of the turn).
//   moves: it moves you. still: it can't be used once you have moved.
import { STRIKES_PER_TURN, atWillRepeat } from "../../../foundry/twod12/module/roundrules.mjs";
import { dice, mean } from "./dist.mjs";
import { hit } from "./hit.mjs";
import { rollOdds, saveOdds } from "./roll.mjs";

const FREQUENCIES = ["at-will", "turn", "round", "encounter"];
const has = (list, all) => all.every(t => list.includes(t));

/** One roll with its extra Boons, and Doomed or Banes from a repeat: { odds, mean, worth }. */
const done = new Map();
function rolled(r, boons, rep) {
  const key = JSON.stringify([r, boons, rep]);
  if (!done.has(key)) done.set(key, work(r, boons, rep));
  return done.get(key);
}
function work(r, boons, rep) {
  const c = r.roll, own = c.kind === "save" ? c.own ?? {} : c;
  const more = { boons: (own.boons ?? 0) + boons, banes: (own.banes ?? 0) + rep.banes, favored: !!own.favored, doomed: !!(own.doomed || rep.doomed) };
  if (c.kind !== "save" && c.kind !== "odds") throw new Error(`a roll of no known kind: ${c.kind}`);
  const odds = c.kind === "save" ? saveOdds({ ...c, own: more }) : rollOdds({ ...c, ...more }), times = r.times ?? 1, w = r.worth ?? {};
  const extra = (r.onCrit ?? []).reduce((n, x) => n + rolled(x, 0, { banes: 0, doomed: false }).mean, 0);
  return { odds, mean: (hit({ odds, tiers: r.tiers }).mean + odds.crit * extra) * times, worth: (odds.t1 * (w.t1 ?? 0) + odds.t2 * (w.t2 ?? 0) + odds.t3 * (w.t3 ?? 0) + odds.crit * (w.crit ?? 0) + (w.all ?? 0)) * times };
}

/** What is pending, as [{ p, given: { card: { to, boons, lasts } } }]: the same card's Boon counts once, the higher (Chapter 2, Stacking). */
const START = { ap: 0, strikes: 0, repeats: 0, uses: {}, moved: false, pending: [{ p: 1, given: {} }] };
const merged = list => { const m = new Map(); for (const s of list) { const k = JSON.stringify([s.held ?? 0, Object.entries(s.given).sort()]), had = m.get(k); if (had) had.p += s.p; else m.set(k, { ...s }); } return [...m.values()]; };
const giving = (given, name, g, boons) => (boons > (given[name]?.boons ?? 0) ? { ...given, [name]: { to: g.to, boons, lasts: !!g.lasts } } : given);

/** Why a play can't be used now ("" when it can). */
export function refusal(state, play, ap) {
  if (!(ap > 0) || state.ap + play.ap > ap) return "ap";   // a turn that starts with 0 AP allows nothing (Chapter 2)
  if (play.traits.includes("strike") && state.strikes >= STRIKES_PER_TURN) return "strikes";
  if (play.frequency !== "at-will" && state.uses[play.name]) return "frequency";
  return play.still && state.moved ? "still" : "";
}
/** The state after a play, with what it dealt: { state, mean, worth }. */
function use(state, play) {
  const strike = play.traits.includes("strike"), atWill = play.frequency === "at-will", before = !atWill ? 0 : strike ? state.repeats : state.uses[play.name] ?? 0;
  const rep = atWillRepeat(before, strike), none = { doomed: false, banes: 0 };
  let pending = state.pending, dealt = (play.sure ?? []).reduce((n, d) => n + mean(dice(d.dice)), 0), worth = play.worth ?? 0;
  // A Boon for your next Action is that Action's: on each of its own rolls, and spent. Only a Linked roll in it: the first that fits takes it.
  const fits = g => has(play.traits, g.to), own = play.rolls.some(r => !r.linked), linkedFits = g => play.rolls.some(r => r.linked && has(r.traits ?? play.traits, g.to));
  pending = pending.map(s => {
    const all = Object.entries(s.given), mine = all.filter(([, g]) => fits(g)), held = own ? mine.reduce((n, [, g]) => n + g.boons, 0) : 0;
    return { p: s.p, held, given: Object.fromEntries(all.filter(([, g]) => g.lasts || !fits(g) || !own && linkedFits(g))) };
  });
  play.rolls.forEach((r, i) => {
    const traits = r.traits ?? play.traits, next = [];
    for (const s of pending) {
      const taken = r.linked ? Object.entries(s.given).filter(([, g]) => has(traits, g.to)) : [], boons = r.linked ? taken.reduce((n, [, g]) => n + g.boons, 0) : s.held;
      const x = rolled(r, boons, r.linked ? none : rep), given = r.linked ? Object.fromEntries(Object.entries(s.given).filter(([, g]) => g.lasts || !has(traits, g.to))) : s.given;
      dealt += s.p * x.mean; worth += s.p * x.worth;
      if (play.gives && i === 0) for (const t of ["t1", "t2", "t3"]) next.push({ p: s.p * x.odds[t], held: s.held, given: giving(given, play.name, play.gives, play.gives.boons[t] ?? 0) });
      else next.push({ p: s.p, held: s.held, given });
    }
    pending = merged(next);
  });
  // what an Action with no roll gives comes after what it spends
  if (play.gives && !play.rolls.length) pending = pending.map(s => ({ ...s, given: giving(s.given, play.name, play.gives, play.gives.boons) }));
  pending = merged(pending.map(({ p, given }) => ({ p, given })));
  return { mean: dealt, worth, state: { ap: state.ap + play.ap, strikes: state.strikes + (strike ? 1 : 0), repeats: state.repeats + (strike && atWill ? 1 : 0), uses: { ...state.uses, [play.name]: (state.uses[play.name] ?? 0) + 1 }, moved: state.moved || !!play.moves, pending } };
}

function checked(play) {
  if (!FREQUENCIES.includes(play.frequency)) throw new Error(`${play.name}: a Frequency the turn doesn't know: "${play.frequency}"`);
  if (!Number.isInteger(play.ap) || play.ap < 0) throw new Error(`${play.name}: its AP: ${play.ap}`);
  if (!play.ap && play.frequency === "at-will") throw new Error(`${play.name}: an At-will Action of 0 AP has no last use`);
  return play;
}
/** A turn as written: script: the plays' numbers, in order. { legal, why, mean, worth, parts }. */
export function turnOf({ ap, plays, script }) {
  plays.forEach(checked);
  let state = START, total = 0, worth = 0; const parts = [];
  for (const i of script) {
    if (!plays[i]) throw new Error(`the turn has no play number ${i}`);
    const why = refusal(state, plays[i], ap);
    if (why) return { legal: false, why };
    const x = use(state, plays[i]); state = x.state; total += x.mean; worth += x.worth; parts.push(x.mean);
  }
  return { legal: true, mean: total, worth, parts };
}
/**
 * The best legal turn, decided before the first roll: { mean, worth, script }, or null when none fits. start "move": the first Action must move you.
 * must: the name of a card that has to be in it. Riders count in the choice when the plays carry a worth.
 */
export function bestTurn({ ap, plays, start = "any", must = "" }) {
  plays.forEach(checked);
  let best = null;
  const go = (state, script, total, worth, there) => {
    if (there && (start !== "move" || script.length) && (!best || total + worth > best.mean + best.worth + 1e-9)) best = { mean: total, worth, script };
    plays.forEach((p, i) => {
      if (start === "move" && !script.length && !p.moves || refusal(state, p, ap)) return;
      const x = use(state, p);
      go(x.state, [...script, i], total + x.mean, worth + x.worth, there || p.name === must);
    });
  };
  go(START, [], 0, 0, !must);
  return best;
}
