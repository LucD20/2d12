// A creature in three numbers: the damage of its turn, how long it takes to drop, and its once-a-fight extra. They stand beside the book's CV.
import { TARGET, priceCard } from "./cards.mjs";
import { NPC_DEFAULTS, NPC_RANKS } from "./foundry.mjs";
import { drop } from "./drop.mjs";
import { bestTurn } from "./turn.mjs";
import { STANDARD, plainPlays, playsOf } from "./verdict.mjs";

const V = d => [{ pool: "V", sub: "Sl", dice: d }], MINOR = { t1: [], t2: V("1d10"), t3: V("1 + 1d12"), crit: V("1d10!") };   // the Critical row: every live Minor enemy's
const move = { name: "Advance", ap: 1, frequency: "at-will", traits: ["move"], rolls: [], moves: true };
/**
 * Chapter 14's ranks at their default, with its reference Round Actions as dice: "about 15 / 23½, or 11 / 17 to each of up to two" and, for a Grunt,
 * "11½ / 18, or 5½ / 9½". A Minion has a Basic attack only. An Elite's Encounter Action, "about twice" the Round Action to several, isn't one card: it is left out.
 */
const REFERENCE = { minion: { basic: MINOR }, grunt: { basic: MINOR, one: [V("6 + 1d10"), V("11 + 1d12!")], two: [V("1d10"), V("3 + 1d12")] },
  standard: { basic: STANDARD.basic, one: [STANDARD.round.t2, STANDARD.round.t3], two: [V("5 + 1d10!"), V("10 + 1d12!")] } };
REFERENCE.elite = REFERENCE.standard;

/** The Actions of a rank's default on n creatures, as plays. */
function rankPlays(rank, n, target) {
  const R = REFERENCE[rank], roll = { kind: "odds", mod: NPC_DEFAULTS.arms, dc: target.dc }, two = n > 1 && R.two, list = [{ name: "Basic attack", ap: 1, frequency: "at-will", traits: ["strike"], rolls: [{ roll, tiers: R.basic }] }];
  if (R.one) { const [t2, t3] = two ? R.two : R.one; list.push({ name: "Round Action", ap: 2, frequency: "round", traits: ["strike"], rolls: [{ roll, tiers: { t1: [], t2, t3, crit: [] }, times: two ? 2 : 1 }] }); }
  return { plays: [...list, move], once: [], left: [], asks: [] };
}
/** A live creature's Actions on n creatures: { plays, once: its Encounter Actions, left: [what isn't in its turn, why] }. */
function cardPlays(name, n, { live, notes, prices, target }) {
  const out = { plays: [], once: [], left: [], asks: [] };
  for (const card of live.cards.filter(c => c.npc === name)) {
    if (card.type !== "action") { out.left.push([card.name, "a Feature"]); continue; }
    if (card.system.reaction) continue;
    const list = playsOf(card, { live, notes, prices, target, creatures: n }).map(x => x.play);
    if (!list.some(p => p.rolls.some(r => Object.values(r.tiers).some(t => t.length) || Object.values(r.worth ?? {}).some(Boolean)))) { out.left.push([card.name, "nothing in it has a price"]); continue; }
    const ask = String(card.system.requirements ?? "").replace(/@\w+\[[^\]]*\](?:\{([^}]*)\})?/g, "$1"); if (ask) out.asks.push([card.name, ask]);
    (card.system.frequency === "encounter" ? out.once : out.plays).push(...list);
  }
  out.plays.push(move);   // last: a turn that gains nothing from it doesn't list it
  return out;
}
/** Its Reactions: { name, ap, each: damage each time, frequency, note }. */
function reactionsOf(name, { live, notes, target }) {
  return live.cards.filter(c => c.npc === name && c.type === "action" && c.system.reaction).map(card => {
    const p = priceCard(card, { live, notes, target }), rows = p.rows.filter(r => r.one > 0);
    return { name: card.name, ap: card.system.versions[0].ap, frequency: card.system.frequency, each: rows.length ? Math.max(...rows.map(r => r.one)) : null, why: p.why };
  });
}

/** The sheet: a live creature by its name, or a rank's default by the rank's. weapon: the PC's who strikes it. */
export function creature(name, src, { target = TARGET, weapon = "Longsword" } = {}) {
  const rank = NPC_RANKS[name.toLowerCase()] ? name.toLowerCase() : "", live = src.live, c = rank ? null : live.creatures[name];
  if (!rank && (!c || c.object)) throw new Error(`no creature called "${name}"`);
  const R = NPC_RANKS[rank || c.role], me = c ?? { role: rank, ad: NPC_DEFAULTS.ad, wd: NPC_DEFAULTS.wd, vigor: R.vigor, resolve: R.resolve, ticks: R.ticks ?? 0, cv: R.cv, mods: "" };
  const ap = ["minion", "grunt"].includes(me.role) ? 3 : 4, health = me.vigor + me.resolve, out = { name: rank ? `${R.label} (the rank's default)` : name, rank: R.label, cv: me.cv, ap, health, ticks: me.ticks, ad: me.ad, wd: me.wd, mods: me.mods, sets: {}, turns: [], once: [], reactions: rank ? [] : reactionsOf(name, { ...src, target }), left: [] };
  const names = (b, plays) => b.script.map(i => plays[i].name);
  for (const n of [1, 2, 3]) {
    const { plays, once, left, asks } = rank ? rankPlays(rank, n, target) : cardPlays(name, n, { ...src, target }); out.left = left; out.asks = asks;
    const bare = p => ({ ...p, worth: 0, rolls: p.rolls.map(r => ({ ...r, worth: {} })) }), dry = plays.map(bare); out.sets[n] = { plays: dry, once: once.map(bare) };
    for (const [where, start] of [["standing", "any"], ["must move", "move"]]) {
      // its damage: the turn that deals the most, riders apart; with them: the turn that is worth the most when they count
      const b = bestTurn({ ap, plays: dry, start }), less = bestTurn({ ap: ap - 1, plays: dry, start }), r = bestTurn({ ap, plays, start });
      out.turns.push({ n, where, damage: b.mean, script: names(b, plays), ap: b.mean - less.mean, whole: r.mean + r.worth, wholeScript: names(r, plays) });
      // once a fight, net of what the same AP would have done: the best turn with it, less the best without
      for (const p of once) {
        const all = [...dry, bare(p)], w = bestTurn({ ap, plays: all, start, must: p.name });
        out.once.push({ name: p.name, ap: p.ap, n, where, use: use(p), net: w && w.mean - b.mean, script: w ? names(w, all) : [] });
      }
    }
  }
  const strike = dc => { const a = plainPlays(live, src.notes, weapon, { target: { ...target, dc } }).attack.rolls[0], again = { ...a, roll: { ...a.roll, doomed: true } }; return [a, again, again]; };
  out.falls = [["Armor Defense", me.ad], ["Ward Defense", me.wd]].map(([d, dc]) => ({ against: d, dc, ...drop({ ...(me.ticks ? { ticks: me.ticks } : { health }), turn: strike(dc) }) }));
  out.weapon = weapon;
  return out;
}
/** One use alone: damage, all its targets. */
const use = p => bestTurn({ ap: 99, plays: [{ ...p, frequency: "encounter" }], must: p.name }).mean;
/** Every creature with a sheet: the four ranks, then the live ones. */
export const creatures = live => [...Object.keys(NPC_RANKS), ...Object.keys(live.creatures).filter(n => !live.creatures[n].object)];
