// Speed changes from canonical `value` (`stat === "speed"`) rules: "set: floor(speed/2)" replaces Speed, "inc"/"bonus" adds to it.
import { rulesOfKind, shortName } from "./rulequery.mjs";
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

/** Named Speed modifiers active on `actor`, for Option A stat breakdown popovers: [{ name, delta, set }]. */
export function speedModParts(actor, base, opts = {}) {
  const base0 = Number(base) || 0, out = [], seen = new Set();
  let hasExhSpeedRule = false;
  for (const { rule: r, effect: e, value } of rulesOfKind(actor, "value", { baseOnly: opts.baseOnly })) {
    if (r.stat !== "speed") continue;
    const mode = r.mode === "set" ? "override" : "add";
    const key = `${mode}|${String(r.val).replace(/\s+/g, "").toLowerCase()}|${r.byValue ? value : ""}|${r.min}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (isExhaustedFx(e)) hasExhSpeedRule = true;
    const nm = shortName(e?.name ?? "Effect").replace(/\s*\(.*\)\s*$/, "");
    const v = evalSpeed(r.val, base0);
    if (v === null) continue;
    if (mode === "override") out.push({ name: nm, set: Math.max(0, Math.ceil(v - 1e-9)) });
    else { const d = Math.trunc(v * (r.byValue ? value : 1)); if (d) out.push({ name: nm, delta: d }); }
  }
  if (Number(opts.minus) > 0 && !hasExhSpeedRule) out.push({ name: "Exhausted", delta: -Number(opts.minus) });
  return out;
}

/** The Speed after the actor's effects: increases first; then the lower of the Speed with its reductions (Exhausted, Strained: opts.minus) and the
 *  Speed halved (overrides) — they don't stack (v0.0.631); never below 0 (rounded up).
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
  // v0.0.631 (Lucas, playtest 25: "1sq movement is too big", then "A"; the book, Chapter 3, Changes to your Speed): increases first; halving and a
  // reduction don't stack: the Speed with its reductions and the Speed halved (after the increases only) are both worked out, the lower applies.
  // (v0.0.431 halved after every change: Speed 5, Strained and Hindered gave 1; now 2.)
  const base0 = speed;
  let up = speed;
  const downs = [];
  for (const m of mods.filter(x => x.mode !== "override" && x.kind !== "bonus")) {
    const v = evalSpeed(m.formula, base0);
    if (v === null) continue;
    if (v * m.mult >= 0) up += v * m.mult; else downs.push({ v: v * m.mult, min: m.min });
  }
  const bon = mods.filter(x => x.mode !== "override" && x.kind === "bonus").map(m => ({ name: m.name || "", n: (evalSpeed(m.formula, base0) ?? 0) * m.mult }));
  if (bon.length) { const t = bonusTotal(bon); if (t >= 0) up += t; else downs.push({ v: t }); }
  let reduced = up;
  for (const d of downs) { reduced += d.v; if (d.min !== "" && d.min !== undefined && d.min !== null) reduced = Math.max(Number(d.min), reduced); }
  if (Number(opts.minus) > 0 && !hasExhSpeedRule) reduced = Math.max(1, reduced - Number(opts.minus));
  speed = Math.max(0, reduced);
  const overrides = mods.filter(x => x.mode === "override");
  if (overrides.length) {
    let halved = Math.max(0, Math.ceil(up - 1e-9));
    for (const m of overrides) { const v = evalSpeed(m.formula, halved); if (v !== null) halved = v; }
    speed = Math.min(speed, halved);
  }
  return Math.max(0, Math.ceil(speed - 1e-9));
}
