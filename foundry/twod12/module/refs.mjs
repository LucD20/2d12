// v0.0.739: the names table (REFERENCES) and the formula reader live in formula.mjs (one resolver); this file keeps hasNamed and evalExpr.
import { REFERENCES, resolve, valuesOf } from "./formula.mjs";
export { REFERENCES };

const norm = s => String(s ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
/** True when the creature has an item (Talent, Feature, Action...) or an effect with this name ("Battering Charge", spaces and case don't matter). */
export function hasNamed(actor, name) {
  const n = norm(name);
  if (!n) return false;
  const base = s => norm(String(s).replace(/\s*\(.*\)\s*$/, ""));
  return [...(actor?.items ?? []), ...(actor?.effects ?? [])].some(x => norm(x.name) === n || base(x.name) === n);
}

/**
 * Evaluate "walk/2", "body+1", "3", "speed+2*has(Battering Charge)", "floor(speed/2)", "min(speed, 3)" for an actor (formula.mjs resolve: bare names
 * are the creature's own). A result with a fraction is rounded up (use floor(...) to round down), never below 0. Returns null when it cannot be read.
 */
export function evalExpr(expr, actor, vars = null) {   // v0.0.772 (P2, C5): vars replace some of the creature's values (the Speed for one use)
  if (!String(expr ?? "").trim()) return null;
  const r = resolve(expr, { self: { ...valuesOf(actor), ...(vars ?? {}) }, has: name => hasNamed(actor, name) }, { round: "ceil", min: 0, missing: "fail" });
  return r.ok ? r.value : null;
}
