// Exact distributions of damage: a Map from a whole number to its chance. Never an average: Guard, halving, overkill and ticks are wrong on one.
import { withEscalationDie } from "../../../foundry/twod12/module/roundrules.mjs";

const TINY = 1e-18;
export const point = n => new Map([[n, 1]]);

/** Two independent amounts added (sign -1: the second taken away). */
export function add(a, b, sign = 1) {
  const out = new Map();
  for (const [x, p] of a) for (const [y, q] of b) if (p * q > TINY) out.set(x + sign * y, (out.get(x + sign * y) ?? 0) + p * q);
  return out;
}

/** Each amount changed by f. */
export function mapped(d, f) {
  const out = new Map();
  for (const [x, p] of d) { const y = f(x); out.set(y, (out.get(y) ?? 0) + p); }
  return out;
}

/** Several distributions, each with its weight: [[weight, dist], ...]. */
export function mixed(parts) {
  const out = new Map();
  for (const [w, d] of parts) for (const [x, p] of d) if (w * p > 0) out.set(x, (out.get(x) ?? 0) + w * p);
  return out;
}

export const mean = d => { let s = 0; for (const [x, p] of d) s += x * p; return s; };
export const chance = (d, test) => { let s = 0; for (const [x, p] of d) if (test(x)) s += p; return s; };

const DIE = new Map();
/** One die. Exploding (Chapter 1, Exploding Dice): its highest face counts as one less and is rolled again, as often as it shows. */
export function die(sides, explodes) {
  const key = `${sides}${explodes ? "!" : ""}`;
  if (DIE.has(key)) return DIE.get(key);
  if (!(sides >= 2)) throw new Error(`a die needs two sides or more: d${sides}`);
  const out = new Map(), last = explodes ? sides - 1 : sides;
  for (let base = 0, p = 1 / sides; p > TINY; base += sides - 1, p /= sides) {
    for (let f = 1; f <= last; f++) out.set(base + f, (out.get(base + f) ?? 0) + p);
    if (!explodes) break;
  }
  DIE.set(key, out);
  return out;
}

/** "4 + 1d6!", "2d4", "1dE" (with esc, the Escalation): its distribution, never below 0. Anything else in the text is an error, never a silent 0. */
export function dice(expr, { esc = null } = {}) {
  let s = String(expr ?? "").replace(/\u2212/g, "-").replace(/\s+/g, "");
  if (/dE/.test(s)) {
    if (esc === null) throw new Error(`"${expr}" has an Escalation die and no Escalation was given`);
    s = withEscalationDie(s, esc);
  }
  if (!/^[+-]?(\d+d\d+!?|\d+)([+-](\d+d\d+!?|\d+))*$/.test(s)) throw new Error(`can't read the damage "${expr}"`);
  let out = point(0);
  for (const [, sign, n, sides, ex, flat] of s.matchAll(/([+-]?)(?:(\d+)d(\d+)(!?)|(\d+))/g)) {
    const k = sign === "-" ? -1 : 1;
    if (flat !== undefined) out = add(out, point(Number(flat)), k);
    else for (let i = 0; i < Number(n); i++) out = add(out, die(Number(sides), ex === "!"), k);
  }
  return mapped(out, x => Math.max(0, x));
}
