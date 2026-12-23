// Speed changes from `stats` rules of stat speed: "set: floor(speed/2)" replaces Speed, "inc"/"bonus" adds to it.
import { rulesOfType, shortName, hasTerms, ruleHolds, useFacts, effectOriginActor, setOutpacedReader, effectRules, effectEnds } from "./rulequery.mjs";
import { BASIC_ACTIONS } from "./basic-data.mjs";
import { actionSlugOf } from "./facts.mjs";
import { bonusTotal } from "./fxrules.mjs";
import { resolve, valuesOf } from "./formula.mjs";
import { isExhaustedFx } from "./sleep.mjs";

/** Evaluate a formula such as floor(speed/2), ceil(speed*0.5), min(speed, 3) or 2 (formula.mjs resolve; speed, walk and move are the Speed). Returns null when it cannot be read. */
export function evalSpeed(formula, speed, scope = {}) {
  if (!String(formula ?? "").trim()) return null;
  const r = resolve(formula, { vars: { speed, walk: speed, move: speed }, ...scope }, { missing: "fail" });
  return r.ok && Number.isFinite(Number(r.value)) ? r.value : null;   // v0.0.879: an origin that isn't there reads nothing (no cap)
}
/** v0.0.879 (E10, Borrowed Pace): the scope of a Speed rule's formula: its Effect's origin (@origin.speed, read now). */
const scopeOf = (r, e) => (/@origin\./.test(String(r.amount ?? "")) ? { origin: valuesOf(effectOriginActor(e)) } : {});
/** v0.0.879: a cap (countsAs atMost) is an override: the lower of the Speed and the cap. */
const capFormula = r => (r.countsAs === "atMost" ? `min(speed, ${r.amount})` : r.amount);

/** v0.0.772 (P2, C12): a Speed rule that names an Action ("+2 Speed when action:name:charge") counts only for that use (opts.event: its facts); standing, never. */
const forUse = (r, e, event) => !hasTerms(r, ["roll", "target"]) || (!!event && ruleHolds(r, event, e, ["roll", "target"]));

/** Named Speed modifiers active on `actor`, for Option A stat breakdown popovers: [{ name, delta, set }]. */
export function speedModParts(actor, base, opts = {}) {
  const base0 = Number(base) || 0, out = [], bon = [];
  let hasExhSpeedRule = false;
  // v0.0.778 (the new Stacking): the same effect counts once (rulesOfType); bonuses and penalties add up, a name to 2, the whole to 4 (a last part
  // says what a limit took)
  for (const { rule: r, effect: e, value } of rulesOfType(actor, "stats", { baseOnly: opts.baseOnly, event: opts.event })) {
    if (r.stat !== "speed" || !forUse(r, e, opts.event)) continue;
    const mode = r.countsAs === "setTo" || r.countsAs === "atMost" ? "override" : "add";
    if (isExhaustedFx(e)) hasExhSpeedRule = true;
    const nm = shortName(e?.name ?? "Effect").replace(/\s*\(.*\)\s*$/, "");
    const v = evalSpeed(capFormula(r), base0, scopeOf(r, e));
    if (v === null) continue;
    if (mode === "override") out.push({ name: nm, set: Math.max(0, Math.ceil(v - 1e-9)) });
    else { const d = Math.trunc(v * (r.timesValue ? value : 1)); if (d) { out.push({ name: nm, delta: d }); if (r.countsAs === "bonus") bon.push({ name: r.named || "", n: d }); } }
  }
  for (const c of bonusTotal(bon).cut) out.push({ name: c.name, delta: c.n });
  if (Number(opts.minus) > 0 && !hasExhSpeedRule) out.push({ name: "Exhausted", delta: -Number(opts.minus) });
  return out;
}

/** The Speed after the actor's effects: increases first; then the lower of the Speed with its reductions (Exhausted, Strained: opts.minus) and the
 *  Speed halved (overrides) — they don't stack (v0.0.631); never below 0 (rounded up).
 *  opts.newAction (v0.0.942): the Speed of an Action about to start, without the Effects that end when it does (lastsThroughIt, in progress).
 *  opts.baseOnly: only always-on passives. opts.event (v0.0.772, P2): the facts of one Action's use (speedFor). */
export function applySpeedMods(actor, base, opts = {}) {
  let speed = Number(base) || 0;
  const mods = [];
  let hasExhSpeedRule = false;
  // v0.0.778 (the new Stacking): the same effect counts once (rulesOfType keeps its highest instance; the old skip of rules of the same shape is gone)
  for (const { rule: r, effect: e, value } of rulesOfType(actor, "stats", { baseOnly: opts.baseOnly, event: opts.event })) {
    if (r.stat !== "speed" || !forUse(r, e, opts.event)) continue;
    if (r.countsAs === "atMost" && opts.free) continue;   // v0.0.879 (E10): a creature's Speed before any cap (freeSpeed)
    if (opts.newAction && e && effectEnds(e)?.theyUseAction?.inProgress) continue;   // v0.0.942 (n876): it ends when the next Action starts (bonus.mjs endArmed)
    if (e && opts.without?.has(e.id)) continue;   // v0.0.943: the Effects an earlier Advance of the same move ends (bonus.mjs endedByUse)
    const mode = r.countsAs === "setTo" || r.countsAs === "atMost" ? "override" : "add";
    if (isExhaustedFx(e)) hasExhSpeedRule = true;
    mods.push({ mode, kind: r.countsAs === "bonus" ? "bonus" : "inc", name: r.named || "", formula: capFormula(r), scope: scopeOf(r, e), mult: r.timesValue ? value : 1, min: r.minimum ?? "" });
  }
  // v0.0.631 (Lucas, playtest 25: "1sq movement is too big", then "A"; the book, Chapter 3, Changes to your Speed): increases first; halving and a
  // reduction don't stack: the Speed with its reductions and the Speed halved (after the increases only) are both worked out, the lower applies.
  // (v0.0.431 halved after every change: Speed 5, Strained and Hindered gave 1; now 2.)
  const base0 = speed;
  let up = speed;
  const downs = [];
  for (const m of mods.filter(x => x.mode !== "override" && x.kind !== "bonus")) {
    const v = evalSpeed(m.formula, base0, m.scope);
    if (v === null) continue;
    if (v * m.mult >= 0) up += v * m.mult; else downs.push({ v: v * m.mult, min: m.min });
  }
  const bon = mods.filter(x => x.mode !== "override" && x.kind === "bonus").map(m => ({ name: m.name || "", n: (evalSpeed(m.formula, base0, m.scope) ?? 0) * m.mult }));
  if (bon.length) {
    // v0.0.778: a name to 2, the whole to 4. v0.0.781 (book, Chapter 3: "Add every increase first"): the bonuses go before the halving, the
    // penalties with the reductions (Durgan, Speed 6, +2 and Bulky, Hindered: 8 halved is 4, not 7 halved)
    let pos = bonusTotal(bon.filter(b => b.n > 0)).total, neg = bonusTotal(bon.filter(b => b.n < 0)).total;
    if (pos + neg > 4) pos = 4 - neg; else if (pos + neg < -4) neg = -4 - pos;
    up += pos; if (neg) downs.push({ v: neg });
  }
  let reduced = up;
  for (const d of downs) { reduced += d.v; if (d.min !== "" && d.min !== undefined && d.min !== null) reduced = Math.max(Number(d.min), reduced); }
  if (Number(opts.minus) > 0 && !hasExhSpeedRule) reduced = Math.max(1, reduced - Number(opts.minus));
  speed = Math.max(0, reduced);
  const overrides = mods.filter(x => x.mode === "override");
  if (overrides.length) {
    // v0.0.778 (book, Chapter 3: "several effects that halve your Speed halve it once"): each is worked out from the Speed after its increases, the
    // lowest counts (never one halving of another)
    const from = Math.max(0, Math.ceil(up - 1e-9));
    for (const m of overrides) { const v = evalSpeed(m.formula, from, m.scope); if (v !== null) speed = Math.min(speed, v); }
  }
  return Math.max(0, Math.ceil(speed - 1e-9));
}

/**
 * v0.0.879 (E10, Borrowed Pace's Special): is `other` faster than `me`? Its Speed before any cap (atMost) against mine; while it is read, the fact
 * self:outpaced reads no (so my own rules it gates don't count in my Speed, and the two never feed each other).
 */
let outpacing = false;
export function outpacedBy(me, other) {
  if (outpacing || !me?.system || !other?.system) return false;
  outpacing = true;
  try {
    const mine = applySpeedMods(me, me.system.speed, { minus: Number(me.system.speedMinus) || 0 });
    const theirs = applySpeedMods(other, other.system.speed, { minus: Number(other.system.speedMinus) || 0, free: true });
    return theirs > mine;
  } finally { outpacing = false; }
}
setOutpacedReader(outpacedBy);
/** v0.0.879 (E10): the creatures whose Speed reads this one's (an Effect it gave that reads @origin., or one aimed at it), or that it reads. */
export function speedLinked(actor, all) {
  const u = actor?.uuid;
  if (!u) return [];
  const reads = e => { const rs = effectRules(e); return rs.some(r => r?.ruleType === "stats" && r.stat === "speed" && (/@origin\./.test(String(r.amount ?? "")) || JSON.stringify(r.when ?? []).includes(":aim"))); };
  const ties = (a, b) => [...(a?.effects ?? [])].some(e => reads(e) && (e.origin === b.uuid || e.flags?.twod12?.aimUuid === b.uuid));
  return (all ?? []).filter(a => a && a.uuid !== u && (ties(a, actor) || ties(actor, a)));
}
/** v0.0.879: when a creature's Effects or Speed change, the creatures linked to it by a Speed rule work theirs out again (each client). */
export function registerSpeedLinks() {
  const again = doc => {
    const actor = doc?.documentName === "Actor" ? doc : doc?.parent?.documentName === "Actor" ? doc.parent : null;
    if (!actor || !globalThis.canvas?.ready) return;
    const all = [...new Set((canvas.tokens?.placeables ?? []).map(t => t.actor).filter(Boolean))];
    for (const a of speedLinked(actor, all)) { try { a.reset(); a.render?.(false); } catch (e) { /* gone */ } }
  };
  for (const h of ["createActiveEffect", "updateActiveEffect", "deleteActiveEffect", "updateActor"]) Hooks.on(h, again);
}
/**
 * v0.0.772 (P2, C5): a creature's Speed for one Action's use: the standing Speed (system.moveSpeed) read again with the use's facts, so a Speed rule
 * or a drawback switch that names the Action counts ("Bulky doesn't apply when they Charge"). event: a FactSet (rulequery.mjs useFacts); none: the
 * standing Speed. The reductions are the data's (system.speedMinus: Exhausted, Strained).
 */
/** v0.0.781: a creature's Speed for one of the Basic Actions (key: advance, safeMovement, crawl): speedFor with that Action's facts (a dragged
 *  Advance, Evade's label, Crawl's warning), so a rule that names it counts. */
export function basicSpeed(actor, key, opts = {}) {
  const b = BASIC_ACTIONS[key];
  return speedFor(actor, b ? useFacts(actor, b.traits ?? [], { basicKey: key, name: actionSlugOf({ flags: { twod12: { basic: key } } }) }) : null, opts);
}
export function speedFor(actor, event = null, opts = {}) {
  const s = actor?.system ?? {}, standing = Number(s.moveSpeed ?? s.speed) || 0;
  if (!event || s.speed === undefined) return standing;
  return applySpeedMods(actor, s.speed, { minus: Number(s.speedMinus) || 0, event, newAction: !!opts.newAction, without: opts.without ?? null });
}
