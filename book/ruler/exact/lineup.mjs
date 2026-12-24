// A fight as a count: how many turns the enemies get before the party has dropped them, and so what the party's Health pays. Exact.
// What it leaves out, on purpose: PCs who go Down, the map, Reactions, healing, Guard and riders. The SIM is for those.
import { add, dice } from "./dist.mjs";
import { hit } from "./hit.mjs";
import { rollOdds, saveOdds } from "./roll.mjs";

/* ------------------------------------------------------------------ who goes first */
const TWO = (() => { const d = dice("1d12!"); return [...add(d, d)].sort((a, b) => a[0] - b[0]); })();
/** The highest roll of a side: a Map from the total, then the higher Modifier (the first tie-break), to its chance. */
function highest(mods) {
  const keys = [...new Set(mods.flatMap(m => TWO.map(([x]) => (x + m) * 1000 + m)))].sort((a, b) => a - b), at = m => { const by = new Map(TWO.map(([x, p]) => [(x + m) * 1000 + m, p])); return by; }, all = mods.map(at), sofar = mods.map(() => 0), out = new Map();
  let below = 0;
  for (const k of keys) { all.forEach((by, i) => { sofar[i] += by.get(k) ?? 0; }); const now = sofar.reduce((n, p) => n * p, 1); if (now > below) out.set(k, now - below); below = now; }
  return out;
}
/** The chance the PCs' side goes first: the highest roll, then the higher Modifier, then the PCs (Chapter 2, Initiative). A squad rolls once. */
export function goFirst({ pcs, enemies }) {
  if (!pcs.length || !enemies.length) throw new Error("each side needs a roll");
  const a = [...highest(pcs)], b = [...highest(enemies)]; let s = 0;
  for (const [x, p] of a) for (const [y, q] of b) if (x >= y) s += p * q;
  return s;
}

/* ------------------------------------------------------------------ the count */
const oddsOf = c => (c.kind === "save" ? saveOdds(c) : rollOdds(c));
/** The zipper's places in a round: ["p", 0], ["e", 0]... from the side that goes first. An empty place is skipped, so it isn't listed. */
export function zipper(pcs, places, pcsFirst) {
  const out = [];
  for (let i = 0; i < Math.max(pcs, places); i++) for (const side of pcsFirst ? ["p", "e"] : ["e", "p"]) if (i < (side === "p" ? pcs : places)) out.push([side, i]);
  return out;
}
/** Enemies as places: each alone, or a squad. [[indexes]] */
const placesOf = enemies => { const by = new Map(); enemies.forEach((e, i) => { const k = e.squad ? `s${e.squad}` : `#${i}`; by.set(k, [...(by.get(k) ?? []), i]); }); return [...by.values()]; };

/**
 * enemies, in the order they are killed: [{ health or ticks, damage: its turn, once: more on its first turn, squad, turn: [{ roll, tiers }] the PC's rolls against it }].
 * Which enemy has which place is random and has nothing to do with the kill order. next: the other reading, where a side sends its next living creature.
 * Returns { turns: [each enemy's], any: [the chance it has a turn at all], damage, rounds: the PC rounds until the last one drops }.
 */
export function count({ pcs, first = 0.5, next = false, enemies }) {
  if (!(pcs > 0) || !enemies.length) throw new Error("it needs PCs and enemies");
  const n = enemies.length, rolls = enemies[0].turn.length, places = placesOf(enemies), m = places.length;
  const blows = enemies.map(e => { if (e.turn.length !== rolls) throw new Error("every enemy needs as many rolls against it"); return e.turn.map(r => { const h = hit({ odds: oddsOf(r.roll), tiers: r.tiers, target: e.target ?? {} }); if (e.ticks) return h.ticks.map((p, t) => [t, p]).filter(([, p]) => p > 0);
    const capped = new Map(); for (const [x, p] of h.dist) { const y = Math.min(x, e.health); capped.set(y, (capped.get(y) ?? 0) + p); } return [...capped]; }); });   // more than its Health is the same as all of it
  enemies.forEach((e, i) => { if (!(e.ticks || e.health) || blows[i].every(b => b.every(([x]) => x <= 0))) throw new Error(`enemy ${i + 1} can never be dropped`); });
  const full = i => enemies[i].ticks || enemies[i].health, turns = enemies.map(() => 0), any = enemies.map(() => 0);
  /** One PC's turn on a state { target: Map(left -> chance) }. */
  const strike = now => { for (let r = 0; r < rolls; r++) { const to = enemies.map(() => new Map()); now.forEach((left, i) => { for (const [h, p] of left) for (const [x, q] of blows[i][r]) { const y = h - x, w = p * q; if (y > 0) to[i].set(y, (to[i].get(y) ?? 0) + w); else if (i + 1 < n) to[i + 1].set(full(i + 1), (to[i + 1].get(full(i + 1)) ?? 0) + w); } }); now = to; } return now; };
  const total = now => now.map(left => { let s = 0; for (const p of left.values()) s += p; return s; });
  const start = () => enemies.map((_, i) => (i ? new Map() : new Map([[full(0), 1]])));
  let rounds = 0;
  if (!next) {
    // the kills depend only on how many PC turns have passed: up[t][i] = the chance enemy i is still up after t of them
    const up = []; for (let now = start(); ; now = strike(now)) { let s = 0; const row = total(now).map(p => (s += p)); up.push(row); if (s < 1e-13) break; if (up.length > 4000) throw new Error("it never ends"); }
    const alive = (t, i) => (up[t] ? up[t][i] : 0);
    for (let r = 0; r * pcs < up.length; r++) rounds += alive(r * pcs, n - 1);
    for (const [pcsFirst, w] of [[true, first], [false, 1 - first]]) {
      if (w <= 0) continue;
      const order = zipper(pcs, m, pcsFirst); let passed = 0;
      for (const [side, j] of order) {
        if (side === "p") { passed++; continue; }
        for (let r = 0; r * pcs + passed < up.length; r++) for (let i = 0; i < n; i++) turns[i] += w / m * alive(r * pcs + passed, i);
        for (let i = 0; i < n; i++) any[i] += w / m * alive(passed, i);
      }
    }
  } else {
    // the state also needs who has acted this round: a mask of places. The order is drawn as it is needed; a new draw each round changes no average
    const all = (1 << m) - 1, upPlace = (i, mask) => places.map((p, k) => [p, k]).filter(([p, k]) => !(mask >> k & 1) && p.some(e => e >= i));
    for (const [pcsFirst, w] of [[true, first], [false, 1 - first]]) {
      if (w <= 0) continue;
      const order = zipper(pcs, m, pcsFirst); let states = new Map([["0|0", start()]]), alive = 1;   // key: acted this round | has ever acted
      const sum = () => [...states.values()].reduce((s, now) => s + total(now).reduce((x, p) => x + p, 0), 0);
      for (let round = 0; alive > 1e-12; round++) {
        if (round > 1000) throw new Error("it never ends");
        rounds += w * alive;
        const merged = new Map(); for (const [k, now] of states) { const ever = k.split("|")[1], at = merged.get(`0|${ever}`); merged.set(`0|${ever}`, at ? at.map((left, i) => { const o = new Map(left); for (const [h, p] of now[i]) o.set(h, (o.get(h) ?? 0) + p); return o; }) : now); } states = merged;
        for (const [side] of order) {
          if (side === "p") { for (const [k, now] of states) states.set(k, strike(now)); continue; }
          const to = new Map(), put = (k, i, left, share) => { if (!to.has(k)) to.set(k, enemies.map(() => new Map())); const at = to.get(k)[i]; for (const [h, p] of left) if (p * share > 1e-17) at.set(h, (at.get(h) ?? 0) + p * share); };
          for (const [k, now] of states) { const [mask, ever] = k.split("|").map(Number); now.forEach((left, i) => {
            if (!left.size) return; const can = upPlace(i, mask); let p = 0; for (const x of left.values()) p += x;
            if (!can.length) { put(k, i, left, 1); return; }
            for (const [who, j] of can) { for (const e of who) if (e >= i) { turns[e] += w * p / can.length; if (!(ever >> e & 1)) any[e] += w * p / can.length; } put(`${(mask | 1 << j) & all}|${who.reduce((x, e) => (e >= i ? x | 1 << e : x), ever)}`, i, left, 1 / can.length); }
          }); }
          states = to;
        }
        alive = sum();
      }
    }
  }
  return { turns, any, rounds, damage: enemies.reduce((s, e, i) => s + turns[i] * e.damage + any[i] * (e.once ?? 0), 0) };
}
/** Every order of kinds that differ: [[index, ...]], for a list of names. */
export function orders(names) {
  const out = [], go = (left, done) => { if (!left.length) { out.push(done); return; } const seen = new Set(); left.forEach((i, k) => { if (seen.has(names[i])) return; seen.add(names[i]); go([...left.slice(0, k), ...left.slice(k + 1)], [...done, i]); }); };
  go(names.map((_, i) => i), []); return out;
}
