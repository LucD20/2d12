// Speed changes from `stats` rules of stat speed: "set to" halves it (floor(speed/2)) or sets it (8), "at most" limits it, an increase or a bonus adds to it.
import { rulesOfType, shortName, hasTerms, ruleHolds, useFactsOf, basicActionOf, effectOriginActor, setOutpacedReader, effectRules, formulaScope } from "./rulequery.mjs";
import { BASIC_ACTIONS } from "./basic-data.mjs";
import { bonusTotal } from "./fxrules.mjs";
import { resolve, valuesOf } from "./formula.mjs";
import { isExhaustedFx } from "./sleep.mjs";

/** Evaluate a formula such as floor(speed/2), ceil(speed*0.5), min(speed, 3) or 2 (formula.mjs resolve; speed, walk and move are the Speed). Returns null when it cannot be read. */
export function evalSpeed(formula, speed, scope = {}) {
  if (!String(formula ?? "").trim()) return null;
  const r = resolve(formula, { vars: { speed, walk: speed, move: speed }, ...scope }, { missing: "fail" });
  return r.ok && Number.isFinite(Number(r.value)) ? r.value : null;   // v0.0.879: an origin that isn't there reads nothing (no cap)
}
/**
 * v0.1.3 (the Effects review): the names a Speed rule's formula reads, those of every other number (rulequery.mjs formulaScope: the bearer's, @origin.,
 * @value, @cause., has( )), its own Speed being the one worked out here. v0.0.879 (E10, Borrowed Pace): an origin that isn't there reads nothing.
 */
function scopeOf(actor, e, amount, speed) {
  if (!/[a-z]/i.test(String(amount ?? ""))) return {};
  const s = formulaScope({ actor, effect: e });
  Object.assign(s.self, { speed, walk: speed, move: speed });
  if (e?.origin && !effectOriginActor(e)) s.origin = valuesOf(null);
  return s;
}
/** v0.1.5: does a "set to" formula read the creature's own Speed ("floor(speed/2)": a halving)? Without it, it sets the Speed ("8", "@origin.speed"). */
const readsSpeed = f => /(^|[^.\w]|@self\.|@target\.)(speed|walk|move)\b/i.test(String(f ?? ""));

/** v0.0.772 (P2, C12): a Speed rule that names an Action ("+2 Speed when action:name:charge") counts only for that use (opts.event: its facts); standing, never. */
const forUse = (r, e, event) => !hasTerms(r, ["roll", "target"]) || (!!event && ruleHolds(r, event, e, ["roll", "target"]));

const hasMin = m => m !== "" && m !== undefined && m !== null;
/**
 * The Speed rules of a creature read once (v0.1.3: the number and its breakdown were two readings that disagreed): { speed, parts: [{ name, delta, set }] };
 * the parts add up to the Speed (a `set` is a halving or a cap: the lower of the two counts). The book, Chapter 3, Changes to your Speed: increases
 * first; then the lower of the Speed with its reductions (Exhausted, Strained: opts.minus) and the Speed halved (overrides): they don't stack
 * (v0.0.631); never below 0 (rounded up). opts.strained: 1 of opts.minus is Strained's (the part's name).
 */
function readSpeed(actor, base, opts = {}) {
  const base0 = Number(base) || 0, downs = [], caps = [], sets = [], ups = [];
  let parts = [], bon = [], inc = 0, hasExhSpeedRule = false;
  // v0.0.778 (the new Stacking): the same effect counts once (rulesOfType keeps its highest instance)
  for (const { rule: r, effect: e, value } of rulesOfType(actor, "stats", { baseOnly: opts.baseOnly, event: opts.event, newAction: !!opts.newAction })) {
    if (r.stat !== "speed" || !forUse(r, e, opts.event)) continue;
    if (r.countsAs === "atMost" && opts.free) continue;   // v0.0.879 (E10): a creature's Speed before any cap (freeSpeed)
    if (e && opts.without?.has(e.id)) continue;   // v0.0.943: the Effects an earlier Advance of the same move ends (bonus.mjs endedByUse)
    if (isExhaustedFx(e)) hasExhSpeedRule = true;
    const part = { name: shortName(e?.name ?? "Effect").replace(/\s*\(.*\)\s*$/, "") };
    if (r.countsAs === "setTo") { (readsSpeed(r.amount) ? caps : sets).push({ formula: r.amount, e, part }); continue; }
    if (r.countsAs === "atMost") { caps.push({ formula: `min(speed, ${r.amount})`, e, part }); continue; }
    const n = evalSpeed(r.amount, base0, scopeOf(actor, e, r.amount, base0)), v = (n ?? 0) * (r.timesValue ? value : 1), bonus = r.countsAs === "bonus";
    const d = bonus ? Math.trunc(v) : Math.ceil(v - 1e-9);
    if (!d) continue;
    parts.push(Object.assign(part, { delta: d }));
    if (d > 0) ups.push(part);
    if (bonus) bon.push({ name: r.named || "", n: d, min: r.minimum });
    else if (d > 0) inc += d; else downs.push({ v: d, min: r.minimum });
  }
  // v0.1.5 (Lucas, the Effects review, 19; book, Chapter 3): "your Speed becomes 8" takes the place of the Speed and its increases, up or down; reductions,
  // halving and limits still apply to it. Of two, the lower
  let start = base0;
  const set = sets.map(m => ({ m, v: evalSpeed(m.formula, base0, scopeOf(actor, m.e, m.formula, base0)) })).filter(x => x.v !== null).sort((x, y) => x.v - y.v)[0];
  if (set) {
    start = Math.max(0, Math.ceil(set.v - 1e-9)); inc = 0; bon = bon.filter(b => b.n < 0);
    parts = [Object.assign(set.m.part, { set: start }), ...parts.filter(p => !ups.includes(p))];
  }
  // v0.0.778 (book, Chapter 2, Stacking): bonuses and penalties add up, a name to 2, the whole to 4, an Item's outside the 4 (bonusTotal: one total,
  // v0.1.3). v0.0.781 (book, Chapter 3: "Add every increase to your Speed first"): the total is split, its bonuses before the halving and its
  // penalties with the reductions (Durgan, Speed 6, +2 and Bulky, Hindered: 8 halved is 4, not 7 halved); a limit takes from the side it cuts
  const all = bonusTotal(bon), side = f => bonusTotal(bon.filter(f), Infinity).total;
  const pos = Math.min(all.total - side(b => b.n < 0), side(b => b.n > 0));
  let neg = all.total - pos;
  const up = start + inc + pos;
  for (const b of bon) if (b.n < 0 && neg < 0) { const v = Math.max(b.n, neg); neg -= v; downs.push({ v, min: b.min }); }
  for (const c of all.cut) parts.push({ name: c.name, delta: c.n });
  let reduced = up;
  const lower = (v, min, name) => {   // by v, but not under `min`: a part says what the minimum gave back
    const to = Math.max(min, reduced + v);
    if (to > reduced + v) parts.push({ name: `minimum ${name}`, delta: to - reduced - v });
    reduced = to;
  };
  for (const d of downs) lower(d.v, hasMin(d.min) ? Math.min(Number(d.min), reduced) : -Infinity, d.min);   // v0.0.957: a minimum never raises a Speed already under it
  const minus = hasExhSpeedRule ? 0 : Math.max(0, Number(opts.minus) || 0), strained = minus && opts.strained ? 1 : 0;
  if (minus > strained) parts.push({ name: "Exhausted", delta: strained - minus });
  if (strained) parts.push({ name: "Strained", delta: -1 });
  if (minus) lower(-minus, Math.min(1, reduced), 1);   // v0.1.5: a Speed set to 0 stays 0
  lower(0, 0, 0);
  let speed = reduced;
  // v0.0.778 (book, Chapter 3: "several effects that halve your Speed halve it once"): each is worked out from the Speed after its increases, the
  // lowest counts (never one halving of another), as of two limits (v0.1.5)
  const from = Math.max(0, up);
  for (const m of caps) { const v = evalSpeed(m.formula, from, scopeOf(actor, m.e, m.formula, from)); if (v !== null) { m.part.set = Math.max(0, Math.ceil(v - 1e-9)); parts.push(m.part); speed = Math.min(speed, v); } }
  return { speed: Math.max(0, Math.ceil(speed - 1e-9)), parts };
}
/** Named Speed modifiers active on `actor`, for Option A stat breakdown popovers: [{ name, delta, set }] (readSpeed; opts as applySpeedMods). */
export const speedModParts = (actor, base, opts = {}) => readSpeed(actor, base, opts).parts;
/** The Speed after the actor's effects (readSpeed).
 *  opts.newAction (v0.0.942): the Speed of an Action about to start, without the Effects that end when it does (lastsThroughIt, in progress).
 *  opts.baseOnly: only always-on passives. opts.event (v0.0.772, P2): the facts of one Action's use (speedFor). */
export const applySpeedMods = (actor, base, opts = {}) => readSpeed(actor, base, opts).speed;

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
  return speedFor(actor, b ? useFactsOf(actor, basicActionOf(actor, key), { basicKey: key }) : null, opts);
}
export function speedFor(actor, event = null, opts = {}) {
  const s = actor?.system ?? {}, standing = Number(s.moveSpeed ?? s.speed) || 0;
  if (!event || s.speed === undefined) return standing;
  return applySpeedMods(actor, s.speed, { minus: Number(s.speedMinus) || 0, event, newAction: !!opts.newAction, without: opts.without ?? null });
}
