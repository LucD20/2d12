// Speed changes from canonical `value` (`stat === "speed"`) rules: "set: floor(speed/2)" replaces Speed, "inc"/"bonus" adds to it.
import { rulesOfKind } from "./rulequery.mjs";
import { bonusTotal, oldFormula } from "./fxrules.mjs";
import { isExhaustedFx } from "./sleep.mjs";

/** Evaluate a formula such as floor(speed/2), ceil(speed*0.5), min(speed, 3) or 2. Returns null when it cannot be read. */
export function evalSpeed(formula, speed) {
  const src = String(oldFormula(formula ?? "")).toLowerCase().replace(/\s+/g, "");
  if (!src) return null;
  const expr = src.replace(/\b(speed|walk|move)\b/g, `(${speed})`).replace(/\b(floor|ceil|round|min|max|abs)\(/g, "Math.$1(");
  if (!/^[0-9+\-*/().,Mathfloorceilroundminxabs]+$/.test(expr)) return null;
  try { const v = Function(`"use strict";return (${expr})`)(); return Number.isFinite(v) ? v : null; } catch (e) { return null; }
}

/** The Speed after the actor's effects: additions, bonuses and Exhausted first, then overrides (halving), never below 0 (rounded up).
 *  opts.baseOnly: only always-on passives. */
export function applySpeedMods(actor, base, opts = {}) {
  let speed = Number(base) || 0;
  const mods = [];
  const seen = new Set();
  let hasExhSpeedRule = false;
  for (const { rule: r, effect: e, value } of rulesOfKind(actor, "value", { baseOnly: opts.baseOnly })) {
    if (r.stat !== "speed") continue;
    const mode = r.mode === "set" ? "override" : "add";
    const key = `${mode}|${String(r.val).replace(/\s+/g, "").toLowerCase()}|${r.byValue ? value : ""}|${r.min}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (isExhaustedFx(e)) hasExhSpeedRule = true;
    mods.push({ mode, kind: r.mode === "bonus" ? "bonus" : "inc", name: r.name || "", formula: r.val, mult: r.byValue ? value : 1, min: r.min });
  }
  // v0.0.431 (Chapter 3, Changes to your Speed): apply additions, bonuses, and Exhausted first, then overrides (Hindered's floor(speed/2)).
  const base0 = speed;
  for (const m of mods.filter(x => x.mode !== "override" && x.kind !== "bonus")) {
    const v = evalSpeed(m.formula, base0);
    if (v !== null) {
      speed += v * m.mult;
      if (m.min !== "" && m.min !== undefined && m.min !== null) speed = Math.max(Number(m.min), speed);
    }
  }
  const bon = mods.filter(x => x.mode !== "override" && x.kind === "bonus").map(m => ({ name: m.name || "", n: (evalSpeed(m.formula, base0) ?? 0) * m.mult }));
  if (bon.length) speed += bonusTotal(bon);
  if (Number(opts.minus) > 0 && !hasExhSpeedRule) speed = Math.max(1, speed - Number(opts.minus));
  speed = Math.max(0, speed);
  for (const m of mods.filter(x => x.mode === "override")) {
    const v = evalSpeed(m.formula, Math.max(0, Math.ceil(speed - 1e-9)));
    if (v !== null) speed = v;
  }
  return Math.max(0, Math.ceil(speed - 1e-9));
}
