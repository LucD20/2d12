// Speed changes from `stats` rules of stat speed: "set: floor(speed/2)" replaces Speed, "inc"/"bonus" adds to it.
import { rulesOfType, shortName, hasTerms, ruleHolds } from "./rulequery.mjs";
import { bonusTotal } from "./fxrules.mjs";
import { resolve } from "./formula.mjs";
import { isExhaustedFx } from "./sleep.mjs";

/** Evaluate a formula such as floor(speed/2), ceil(speed*0.5), min(speed, 3) or 2 (formula.mjs resolve; speed, walk and move are the Speed). Returns null when it cannot be read. */
export function evalSpeed(formula, speed) {
  if (!String(formula ?? "").trim()) return null;
  const r = resolve(formula, { vars: { speed, walk: speed, move: speed } }, { missing: "fail" });
  return r.ok ? r.value : null;
}

/** v0.0.772 (P2, C12): a Speed rule that names an Action ("+2 Speed when action:name:charge") counts only for that use (opts.event: its facts); standing, never. */
const forUse = (r, e, event) => !hasTerms(r, ["roll", "target"]) || (!!event && ruleHolds(r, event, e, ["roll", "target"]));

/** Named Speed modifiers active on `actor`, for Option A stat breakdown popovers: [{ name, delta, set }]. */
export function speedModParts(actor, base, opts = {}) {
  const base0 = Number(base) || 0, out = [], seen = new Set();
  let hasExhSpeedRule = false;
  for (const { rule: r, effect: e, value } of rulesOfType(actor, "stats", { baseOnly: opts.baseOnly, event: opts.event })) {
    if (r.stat !== "speed" || !forUse(r, e, opts.event)) continue;
    const mode = r.countsAs === "setTo" ? "override" : "add";
    const key = `${mode}|${String(r.amount).replace(/\s+/g, "").toLowerCase()}|${r.timesValue ? value : ""}|${r.minimum ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (isExhaustedFx(e)) hasExhSpeedRule = true;
    const nm = shortName(e?.name ?? "Effect").replace(/\s*\(.*\)\s*$/, "");
    const v = evalSpeed(r.amount, base0);
    if (v === null) continue;
    if (mode === "override") out.push({ name: nm, set: Math.max(0, Math.ceil(v - 1e-9)) });
    else { const d = Math.trunc(v * (r.timesValue ? value : 1)); if (d) out.push({ name: nm, delta: d }); }
  }
  if (Number(opts.minus) > 0 && !hasExhSpeedRule) out.push({ name: "Exhausted", delta: -Number(opts.minus) });
  return out;
}

/** The Speed after the actor's effects: increases first; then the lower of the Speed with its reductions (Exhausted, Strained: opts.minus) and the
 *  Speed halved (overrides) — they don't stack (v0.0.631); never below 0 (rounded up).
 *  opts.baseOnly: only always-on passives. opts.event (v0.0.772, P2): the facts of one Action's use (speedFor). */
export function applySpeedMods(actor, base, opts = {}) {
  let speed = Number(base) || 0;
  const mods = [];
  const seen = new Set();
  let hasExhSpeedRule = false;
  for (const { rule: r, effect: e, value } of rulesOfType(actor, "stats", { baseOnly: opts.baseOnly, event: opts.event })) {
    if (r.stat !== "speed" || !forUse(r, e, opts.event)) continue;
    const mode = r.countsAs === "setTo" ? "override" : "add";
    const key = `${mode}|${String(r.amount).replace(/\s+/g, "").toLowerCase()}|${r.timesValue ? value : ""}|${r.minimum ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (isExhaustedFx(e)) hasExhSpeedRule = true;
    mods.push({ mode, kind: r.countsAs === "bonus" ? "bonus" : "inc", name: r.named || "", formula: r.amount, mult: r.timesValue ? value : 1, min: r.minimum ?? "" });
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

/**
 * v0.0.772 (P2, C5): a creature's Speed for one Action's use: the standing Speed (system.moveSpeed) read again with the use's facts, so a Speed rule
 * or a drawback switch that names the Action counts ("Bulky doesn't apply when they Charge"). event: a FactSet (rulequery.mjs useFacts); none: the
 * standing Speed. The reductions are the data's (system.speedMinus: Exhausted, Strained).
 */
export function speedFor(actor, event = null) {
  const s = actor?.system ?? {}, standing = Number(s.moveSpeed ?? s.speed) || 0;
  if (!event || s.speed === undefined) return standing;
  return applySpeedMods(actor, s.speed, { minus: Number(s.speedMinus) || 0, event });
}
