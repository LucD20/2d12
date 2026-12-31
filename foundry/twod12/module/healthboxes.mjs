// The three boxes of Health (book, Chapter 4, Health Pool, Losing Health, Rally Points): Vigor, Resolve and Grit. Pure: every place that reads or
// writes Health asks here. The damage record stays by type (Vigor or Resolve, Lethal or Nonlethal); what is left of each box is worked out from it:
// a type's damage lowers its own box, then Grit, then the other box.
const nn = v => Math.max(0, Math.trunc(Number(v)) || 0);
export const BUCKET_KEYS = ["bodyLethal", "bodyNonlethal", "mindLethal", "mindNonlethal"];

/** A third of each, rounded down, goes into Grit (the last step of the Health line). */
export function gritSplit(vigor, resolve) {
  const v = nn(vigor), r = nn(resolve), a = Math.floor(v / 3), b = Math.floor(r / 3);
  return { vigor: v - a, resolve: r - b, grit: a + b };
}
/** A creature's boxes at full, from its system data. */
export const boxesOf = s => ({ v: nn(s?.bdt), r: nn(s?.mdt), g: nn(s?.grit), fr: nn(s?.mdtFull ?? s?.mdt) });
/** Exhausted (book, Chapter 8): Resolve is this much lower for each of its value (Grit stays). */
export const EXHAUSTED_RESOLVE = 3;

/** What is left of each box after `vd` Vigor damage and `rd` Resolve damage. { v, g, r, all } */
export function boxesLeft(box, vd, rd) {
  const V = nn(box?.v), R = nn(box?.r), G = nn(box?.g), a = nn(vd), b = nn(rd);
  const overV = Math.max(0, a - V), overR = Math.max(0, b - R), all = Math.max(0, V + R + G - a - b);
  if (!all) return { v: 0, g: 0, r: 0, all: 0 };
  return { v: Math.max(0, V - a - Math.max(0, overR - G)), g: Math.max(0, G - overV - overR), r: Math.max(0, R - b - Math.max(0, overV - G)), all };
}
const sums = d => ({ vd: nn(d?.bodyLethal) + nn(d?.bodyNonlethal), rd: nn(d?.mindLethal) + nn(d?.mindNonlethal), nl: nn(d?.bodyNonlethal) + nn(d?.mindNonlethal) });
/** The same, from a damage record. */
export const leftOf = (box, damage) => { const { vd, rd } = sums(damage); return boxesLeft(box, vd, rd); };

/** What a change did to each part of the record. A heal can move what is left from one type to the other (Grit's loss goes with the type that ran out):
 *  a part that rose while the total fell is no damage, and the heal is shown whole on the parts that fell. */
export function changeOf(was, now) {
  const d = Object.fromEntries(BUCKET_KEYS.map(k => [k, nn(now?.[k]) - nn(was?.[k])]));
  if (BUCKET_KEYS.reduce((n, k) => n + d[k], 0) >= 0) return d;
  let rose = 0; for (const k of BUCKET_KEYS) if (d[k] > 0) { rose += d[k]; d[k] = 0; }
  for (const k of BUCKET_KEYS) if (d[k] < 0) { const x = Math.min(rose, -d[k]); d[k] += x; rose -= x; }
  return d;
}

/** The states of these totals: Vigor at 0, Resolve at 0, everything at 0. A creature with no Vigor or no Resolve of its own (an NPC built so; fr: its
 *  Resolve before Exhausted) never has that state. */
export function statesOf(box, vd, rd) {
  const pool = nn(box?.v) + nn(box?.r) + nn(box?.g), l = boxesLeft(box, vd, rd);
  return { bloodied: nn(box?.v) > 0 && l.v <= 0, strained: nn(box?.fr ?? box?.r) > 0 && l.r <= 0, down: pool > 0 && l.all <= 0 };
}

/**
 * Which of Vigor ("B") and Resolve ("M") ran out first: "T" when damage of both types took both to 0 at once, "" while neither is at 0. One that rose
 * above 0 and ran out again counts from the last time. was, now: { bloodied, strained }; dealt: { v, r }, what this change added of each type.
 */
export function firstOut(prev, was, now, dealt = {}) {
  if (!now.bloodied && !now.strained) return "";
  if (now.bloodied !== now.strained) return now.bloodied ? "B" : "M";
  if (was.bloodied && was.strained) return prev || "T";
  if (was.bloodied !== was.strained) return was.bloodied ? "B" : "M";
  const v = Number(dealt.v) > 0, r = Number(dealt.r) > 0;
  return v && !r ? "B" : r && !v ? "M" : "T";
}

/** The most a heal can do: what each box has lost, what is past 0 and how much of all of it is Nonlethal. */
export function lostOf(box, damage) {
  const { vd, rd, nl } = sums(damage), l = boxesLeft(box, vd, rd), pool = nn(box.v) + nn(box.r) + nn(box.g);
  return { v: nn(box.v) - l.v, g: nn(box.g) - l.g, r: nn(box.r) - l.r, past: Math.max(0, vd + rd - pool), all: vd + rd, nl };
}

/**
 * A heal of `total`: the damage past 0 first, then Grit, then Vigor and Resolve as chosen (toVigor: how much of what reaches those two goes to Vigor;
 * without it, evenly: the lower share first). nonlethal: how much of the healing removes Nonlethal damage (without it, Lethal goes first).
 * Returns { damage: the new record, healed, past, grit, vigor, resolve, nonlethal, free: what was there to split }.
 */
export function healBoxes(box, damage, total, { toVigor = null, nonlethal = null } = {}) {
  const lost = lostOf(box, damage), n = Math.min(nn(total), lost.all), { vd } = sums(damage);
  if (!n) return { damage: Object.fromEntries(BUCKET_KEYS.map(k => [k, nn(damage?.[k])])), healed: 0, past: 0, grit: 0, vigor: 0, resolve: 0, nonlethal: 0, free: 0 };   // nothing healed: the record as it was
  let left = n;
  const past = Math.min(left, lost.past); left -= past;
  const grit = Math.min(left, lost.g); left -= grit;
  const free = Math.min(left, lost.v + lost.r);
  let vigor;
  if (toVigor === null || toVigor === undefined) {
    let a = lost.v, b = lost.r; vigor = 0;
    for (let k = 0; k < free; k++) { if (b <= 0 || (a > 0 && a / Math.max(1, nn(box.v)) >= b / Math.max(1, nn(box.r)))) { a--; vigor++; } else b--; }
  } else vigor = nn(toVigor);
  vigor = Math.max(free - lost.r, Math.min(vigor, lost.v, free));
  const resolve = free - vigor, V = lost.v - vigor, R = lost.r - resolve, G = lost.g - grit, still = lost.past - past;
  // the record again: Grit's loss stands with the type that ran out (the share it had, when both did); damage still past 0 as Vigor or Resolve, as it came
  const outV = V >= nn(box.v), outR = R >= nn(box.r), extra = G + still, over = Math.max(0, vd - nn(box.v));
  const mine = outV && outR ? Math.min(over, extra) : outV ? extra : 0, nv = V + mine, nr = R + extra - mine;
  const nlGone = Math.max(Math.max(0, n - (lost.all - lost.nl)), Math.min(nonlethal === null || nonlethal === undefined ? 0 : nn(nonlethal), n, lost.nl)), NL = lost.nl - nlGone;
  const bodyN = Math.max(NL - nr, Math.min(nn(damage?.bodyNonlethal), nv, NL)), mindN = NL - bodyN;
  return { damage: { bodyLethal: nv - bodyN, bodyNonlethal: bodyN, mindLethal: nr - mindN, mindNonlethal: mindN }, healed: n, past, grit, vigor, resolve, nonlethal: nlGone, free };
}

/**
 * A number typed for one box (the Token HUD, the sheet): "-5" is 5 damage of its type, "+5" a heal of 5 (Grit first, then this box), "12" what is to be
 * left in it. pool: "body", "mind" or "grit" (a heal only, or a number above what is left). Returns the new record, or null when nothing changes.
 */
export function boxTyped(text, box, damage, pool, { nonlethal = false } = {}) {
  const m = String(text ?? "").trim().replace(/\s+/g, "").match(/^([+\-=\u2212]?)(\d+)$/);
  if (!m) return null;
  const n = Number(m[2]), l = leftOf(box, damage), lost = lostOf(box, damage), now = pool === "body" ? l.v : pool === "mind" ? l.r : l.g, max = pool === "body" ? nn(box.v) : pool === "mind" ? nn(box.r) : nn(box.g);
  const heal = k => { const h = healBoxes(box, damage, k, { toVigor: pool === "body" ? lost.v : pool === "mind" ? 0 : null }); return h.healed ? h.damage : null; };
  if (m[1] === "+") return heal(n);
  let hurt = n;
  if (m[1] === "" || m[1] === "=") {
    const want = Math.min(n, max);
    if (want === now) return null;
    if (want > now) return heal(lost.past + (pool === "grit" ? 0 : lost.g) + want - now);
    hurt = now - want;
  }
  if (!hurt || pool === "grit") return null;
  const k = `${pool}${nonlethal ? "Nonlethal" : "Lethal"}`, next = Object.fromEntries(BUCKET_KEYS.map(b => [b, nn(damage?.[b])]));
  next[k] += hurt;
  return next;
}

/** Pure (book, Going Down): is the Nonlethal damage equal to or higher than the full Grit (never the Grit left)? nonlethal, grit: the creature's numbers. */
export const nonlethalFull = s => nn(s?.nonlethal) > 0 && nn(s?.nonlethal) >= nn(s?.grit);
