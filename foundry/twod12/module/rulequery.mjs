// Pack 2 (v0.0.606, Effects Unification): single pure runtime query layer over canonical 10-kind `rules[]`,
// `ends`, and `lifecycle`. Replaces legacy `appliedflags.mjs` fan-out across all runtime readers.
// Pure module (no Foundry globals required; tests load it directly).
import { KINDS, normRule, normEnds, normLifecycle, normGate, hasGate, ruleActive, gateWhyNot, hoverCardText, plainText, afterActionMatches, resistApplies, contextFacts } from "./fxrules.mjs";
import { allEffects, isBaseSource } from "./passives.mjs";
import { effectOff, escalationOf, seesOrigin, isSpent } from "./escalation.mjs";
import { deleteEffects } from "./util.mjs";
import { resolve, valuesOf } from "./formula.mjs";
import { hasNamed } from "./refs.mjs";   // v0.0.614: only the effects still there

const F = "twod12";

export const flagOf = (e, k) => e?.getFlag?.(F, k) ?? e?.flags?.[F]?.[k];
export const shortName = n => String(n ?? "").replace(/^\s*Effect:\s*/i, "");
export const effectValue = e => Math.max(1, Math.trunc(Number(flagOf(e, "value"))) || 1);

/** The creature that gave an applied effect (its `origin` uuid), or null. Pure but for fromUuidSync when Foundry has it. */
export function effectOriginActor(e) {
  try { const d = e?.origin ? globalThis.fromUuidSync?.(e.origin) : null; return d?.documentName === "Actor" ? d : d?.actor ?? null; } catch (err) { return null; }
}
/** v0.0.742 (the Effects engine, Stage 6): what gave an applied Effect (effects.mjs createEffect): { origin, action, tier, ap, traits }; {} for a passive. */
export const contextOf = e => { const c = flagOf(e, "context"); return c && typeof c === "object" ? c : {}; };
/**
 * v0.0.739 (the Effects engine, Stage 3): the number a rule's formula gives (formula.mjs resolve). actor: the bearer (@target., @self. and bare names);
 * origin: the creature that gave it (default: the effect's origin, else the bearer); value: @value (default: the effect's value); context: @context.k
 * (default: the effect's context, v0.0.742).
 * Rounded toward 0; `fallback` when the formula can't be read.
 */
export function numberOf(formula, { actor = null, effect = null, origin, value, context, round = "trunc", fallback = 0 } = {}) {
  const me = valuesOf(actor), o = origin === undefined ? (effectOriginActor(effect) ?? actor) : (origin ?? actor);
  const scope = { self: me, target: me, origin: o === actor ? me : valuesOf(o), value: value ?? (effect ? effectValue(effect) : 1), context: context ?? contextOf(effect), has: name => hasNamed(actor, name) };
  const r = resolve(String(formula ?? ""), scope, { round, missing: "zero" });
  return r.ok ? r.value : fallback;
}

/** Extract canonical normalized rules from an Item's system data (an item without `rules` has none). */
export function itemRules(sys) {   // callers may pass the host type: every host reads the same `rules[]`
  if (!Array.isArray(sys?.rules)) return [];
  return sys.rules.map(r => normRule(typeof r?.toObject === "function" ? r.toObject() : r));
}

/** Extract canonical normalized Ends from an Item's system data (none: nothing ends it). */
export const itemEnds = sys => normEnds(sys?.ends && typeof sys.ends === "object" ? sys.ends : {});

/** Return the canonical normalized rules array for an applied ActiveEffect or passive source. */
export function effectRules(e) {
  if (!e) return [];
  if (Array.isArray(e.rules)) return e.rules;
  const r = flagOf(e, "rules");
  return Array.isArray(r) ? r.map(normRule) : [];
}

/** Return canonical normalized Ends for an applied ActiveEffect. */
export function effectEnds(e) {
  const en = e ? flagOf(e, "ends") : null;
  return normEnds(en && typeof en === "object" ? en : {});
}

/** Return canonical normalized lifecycle for an applied ActiveEffect. */
export const effectLifecycle = e => normLifecycle(flagOf(e, "lifecycle") ?? {});

/** Return rule IDs that can be spent ("Next one only") from a rule list. */
export const spendableIds = rules => [...new Set((rules ?? []).map(normRule).filter(r => r.kind === "act" && r.uses === "next" && r.id).map(r => r.id))];

const RIDER_ON = rd => (rd.crit ? "crit" : rd.tiers.length === 3 ? "all" : rd.tiers.join() === "2,3" ? "t2" : rd.tiers.join() === "3" ? "t3" : rd.tiers.join() === "1,2,3" ? "t1" : rd.tiers.length ? `t${Math.min(...rd.tiers)}` : "");
/** Build mutable granted-use runtime entries from canonical `grant` rules (used when applying/syncing an ActiveEffect). */
export function grantsFromRules(rules) {
  const out = [];
  for (const r of (rules ?? []).map(normRule)) {
    if (r.kind !== "grant" || r.itemType !== "action" || r.when !== "lasts" || r.amode !== "uses") continue;
    const spec = r.itemName || r.item;
    if (!spec) continue;
    const [a, b] = r.riders ?? [];
    out.push({
      spec, count: r.uses || 1, left: r.uses || 1, ap: r.ap || 0,
      boons: r.bbk === "boons" ? (r.bbn || 0) : 0, banes: r.bbk === "banes" ? (r.bbn || 0) : 0,
      distinct: !!r.distinct, wait: !!r.wait,
      on: a ? RIDER_ON(a) : "", text: String(a?.text ?? "").trim(),
      on2: b ? RIDER_ON(b) : "", text2: String(b?.text ?? "").trim(),
      used: []
    });
  }
  return out;
}

/** The key of the turn in progress (null: no started combat). Pure. */
export const turnNowKey = combat => (combat?.started ? `${combat.id}:${combat.round}:${combat.turn}` : null);
/** The creature's movement this turn (flag moveState, hooks.mjs): { moved (since its last [Strike]), left (its square) }; a state of another turn is none. */
export const moveStateNow = (ms, key) => ({ moved: !!key && ms?.key === key && !!ms.moved, left: !!key && ms?.key === key && !!ms.left });
/** A fact set that reads self:core:* only when asked (the core rules, read without their own gates: a core rule's gate can't ask for a core fact). */
class Facts extends Set {
  constructor(items, lazy) { super(items); this.lazy = lazy; }
  fill() { const l = this.lazy; this.lazy = null; if (l) for (const k of l()) super.add(k); }
  has(k) { if (this.lazy && String(k).startsWith("self:core:")) this.fill(); return super.has(k); }
  [Symbol.iterator]() { this.fill(); return super[Symbol.iterator](); }
  values() { this.fill(); return super.values(); }
}
/**
 * v0.0.740 (the Effects engine, Stage 4): the facts a rule's gate is tested against (fxrules.mjs gateTerms / predTest): { has, num } (the facts:
 * fxrules.mjs, "facts and one predicate"). opts: target (its state and Conditions), seesOrigin (default true; rulesOfKind tests it per rule),
 * movedSinceStrike / stayedThisTurn (default: the moveState flag in the turn in progress), traits and basic (the Action in hand), targetAsLine.
 * The old context's keys (escalation, selfBloodied, statuses, effectNames...) stay readable on it.
 */
export function factsOf(actor, opts = {}) {
  const names = new Set();
  for (const x of actor?.effects ?? []) if (!x.disabled && x.name) names.add(shortName(x.name));
  const now = turnNowKey(globalThis.game?.combat), ms = moveStateNow(actor?.getFlag?.(F, "moveState") ?? actor?.flags?.[F]?.moveState, now);
  const moved = opts.movedSinceStrike ?? ms.moved, stayed = opts.stayedThisTurn ?? (!!now && !ms.left);
  const has = [], add = (on, k) => { if (on) has.push(k); }, list = x => (typeof x?.[Symbol.iterator] === "function" ? x : []);
  add(opts.seesOrigin !== false, "self:sees:origin");
  add(!!actor?.system?.bloodied, "self:state:bloodied"); add(!!actor?.system?.strained, "self:state:strained");
  add(!!opts.target?.system?.bloodied, "target:state:bloodied"); add(!!opts.target?.system?.strained, "target:state:strained");
  add(!!moved, "self:turn:movedSinceStrike"); add(!!stayed, "self:turn:stayed");
  for (const st of list(actor?.statuses)) has.push(`self:cond:${String(st).toLowerCase()}`);
  for (const st of list(opts.target?.statuses)) has.push(`target:cond:${String(st).toLowerCase()}`);
  for (const n of names) has.push(`self:effect:${n.toLowerCase()}`);
  for (const t of list(opts.traits)) has.push(`action:trait:${t}`);
  if (opts.basic) has.push(`action:basic:${opts.basic}`);
  has.push(...contextFacts(opts.context));   // v0.0.742: one applied Effect's context, when the caller tests that Effect's rules
  const core = () => activeEntries(actor).flatMap(e => effectRules(e).filter(r => r.kind === "core" && r.behavior).map(r => `self:core:${r.behavior}`));
  const f = { has: new Facts(has, core), num: new Map([["esc", escalationOf(actor) ?? 0]]), targetAsLine: !!opts.targetAsLine };
  const on = k => () => f.has.has(k);
  return Object.defineProperties(f, {
    escalation: { get: () => f.num.get("esc"), enumerable: true },
    seesOrigin: { get: on("self:sees:origin"), enumerable: true },
    selfBloodied: { get: on("self:state:bloodied"), enumerable: true }, selfStrained: { get: on("self:state:strained"), enumerable: true },
    targetBloodied: { get: on("target:state:bloodied"), enumerable: true }, targetStrained: { get: on("target:state:strained"), enumerable: true },
    movedSinceStrike: { get: on("self:turn:movedSinceStrike"), enumerable: true }, stayedThisTurn: { get: on("self:turn:stayed"), enumerable: true },
    statuses: { get: () => actor?.statuses, enumerable: true }, effectNames: { get: () => names, enumerable: true }
  });
}

/** All active sources (applied ActiveEffects + host-gated Item passives) for `actor`. */
export function activeEntries(actor, opts = {}) {
  const out = [];
  for (const e of allEffects(actor)) {
    if (e?.disabled || effectOff(actor, e)) continue;
    if (opts.baseOnly && !isBaseSource(e)) continue;
    out.push(e);
  }
  return out;
}

/**
 * Query every active canonical rule of `kind` across `actor`'s applied effects and item passives.
 * Evaluates each rule's shared `gate` (minEsc, seesOrigin, self/target state, turnMove, hasCond/lacksCond) and spent state.
 * Returns [{ rule, effect, source, value, origin, isBase, index, context }] (context: contextOf(effect), v0.0.742).
 */
/** A rule's origin's name for the words ("you don't see Ogre Chieftain now"); "" when it can't be read (no Foundry, a deleted creature). */
const originNameOf = uuid => { try { const d = uuid && globalThis.fromUuidSync?.(uuid); return d?.name ?? d?.actor?.name ?? ""; } catch { return ""; } };
export function rulesOfKind(actor, kind, opts = {}) {
  const out = [], baseCtx = factsOf(actor, opts);
  for (const e of activeEntries(actor, opts)) {
    const rs = effectRules(e), val = effectValue(e), base = isBaseSource(e), context = contextOf(e);
    // v0.0.742 (the Effects engine, Stage 6): a rule's `when` may name its own Effect's context (context:tier:3); those facts join the bearer's
    let cf = null;
    const factsFor = g => { if (!g.when.length) return baseCtx; if (!cf) { const extra = contextFacts(context); cf = extra.length ? { ...baseCtx, has: new Set([...baseCtx.has, ...extra]) } : baseCtx; } return cf; };
    rs.forEach((rule, index) => {
      if (rule.kind !== kind) return;
      if (opts.baseOnly && (hasGate(rule.gate) || !base)) return;
      if (rule.kind === "act" && rule.uses === "next" && isSpent(e, { spend: true, ruleId: rule.id })) return;
      const g = normGate(rule.gate, rule);
      const sees = g.sees ? seesOrigin(actor, g.origin ? { origin: g.origin } : e) : true;
      // v0.0.649 (the roll dialog, option D, step 5): opt-in, the rules the gate drops come back marked, with the reason (the roll dialog's
      // "Doesn't apply: ..."); every other caller gets today's list
      if (opts.withInactive) {
        const why = gateWhyNot(rule, { ...factsFor(g), seesOrigin: sees, originName: sees ? "" : originNameOf(g.origin || e.origin) });
        if (why) { out.push({ rule, effect: e, source: e, value: val, origin: g.origin || e.origin || "", isBase: false, index, inactive: true, why, context }); return; }
      } else if (!ruleActive(rule, { ...factsFor(g), seesOrigin: sees })) return;
      out.push({ rule, effect: e, source: e, value: val, origin: g.origin || e.origin || "", isBase: base && !hasGate(g), index, context });
    });
  }
  return out;
}

/**
 * v0.0.632 (I4, Lucas 2026-12-03, steps 1 and 3): the Actions the creature is offered now, for the HUD's Situational tab: each active `grant`
 * rule with `amode: "offers"` (Prone: Stand and Crawl), and Shake Off for each applied Effect whose Ends is a Shake Off Save (implied, no rule).
 * One entry an Action, whatever offers it: [{ key, uuid, name, causes: [{ name, kind }] }], in the order first offered. Pure over the actor.
 */
export const causeName = e => String(e?.name ?? "").replace(/^\s*Effect:\s*/i, "").replace(/\s*\([^)]*\)\s*$/, "").trim();
const causeKind = e => (e?.passive ? ({ feature: "Feature", talent: "Talent", action: "Action", folk: "Folk", weapon: "Weapon", armor: "Armor", gear: "Gear" }[e.itemType] ?? "Feature")
  : (e?.statuses?.size || flagOf(e, "source")?.isCondition || e?.system?.isCondition ? "Condition" : "Effect"));
export function offersOf(actor, opts = {}) {
  const out = new Map();
  const add = (name, uuid, e) => {
    const key = String(name || uuid || "").trim().toLowerCase();
    if (!key) return;
    const o = out.get(key) ?? { key, uuid: uuid || "", name: name || "", causes: [] };
    if (!o.uuid && uuid) o.uuid = uuid;
    const c = { name: causeName(e), kind: causeKind(e) };
    if (c.name && !o.causes.some(x => x.name === c.name)) o.causes.push(c);
    out.set(key, o);
  };
  for (const { rule: r, effect: e } of rulesOfKind(actor, "grant", opts)) {
    if (r.itemType !== "action" || r.amode !== "offers" || r.when !== "lasts") continue;
    add(String(r.itemName ?? "").trim(), String(r.item ?? "").trim(), e);
  }
  for (const e of activeEntries(actor, opts)) {
    if (e?.passive) continue;   // an applied Effect, not an item's passive
    const en = effectEnds(e);
    if (en.save?.on && en.save.when === "shakeOff") add("Shake Off", "", e);
  }
  return [...out.values()];
}

/**
 * v0.0.612 (Sorcerer S31): the active `moment` rules with the trigger "afterAction" that answer this use of an Action
 * (use: { traits, ap, basicKey }; fxrules.mjs afterActionMatches). Returns rulesOfKind's entries.
 */
export function afterActionRules(actor, use = {}) {
  return rulesOfKind(actor, "moment").filter(x => x.rule.trigger === "afterAction" && afterActionMatches(x.rule, use));
}
/**
 * v0.0.612 (Sorcerer S31, Unburnt): the active Resistance / Weakness / Immunity rules of a creature. src: the damage in hand, { originUuid (its source
 * creature), traits (its source Action's) }: a rule limited to the bearer's own Actions (`own`) counts only for that damage (fxrules.mjs resistApplies);
 * with no src (the sheet's lines) it is left out.
 */
export function resistRulesFor(actor, src = null) {
  const s = src ? { own: !!src.originUuid && !!actor?.uuid && src.originUuid === actor.uuid, traits: src.traits ?? [] } : null;
  return rulesOfKind(actor, "value").filter(x => x.rule.stat === "resist" && x.rule.rwSub && resistApplies(x.rule, s));
}

/** Does `actor` have an active `core` engine behavior (e.g. "heldInReach", "forcedMoveLock", "lowPosture", "cornerPeek", "exhaustedSleep")? */
export function hasCore(actor, behavior) {
  return rulesOfKind(actor, "core").some(x => x.rule.behavior === behavior);
}

/** First canonical `value` rule with `stat === "guard"` on an Effect item or ActiveEffect (or null). */
export function guardRuleOf(doc) {
  const rules = doc?.system ? itemRules(doc.system, doc.type || "effect") : effectRules(doc);
  return rules.find(r => r.kind === "value" && r.stat === "guard") ?? null;
}

/** Remaining Guard value stored on an active Guard ActiveEffect (0 if disabled or not a Guard Effect). */
export function effectGuardLeft(effect) {
  if (!effect || effect.disabled) return 0;
  const v = Number(flagOf(effect, "guardLeft"));
  return Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}

/** Highest remaining Guard across all active Guard Effects on an actor (0 if none). */
export function maxGuardOf(actor) {
  let max = 0;
  for (const e of actor?.effects ?? []) {
    const v = effectGuardLeft(e);
    if (v > max) max = v;
  }
  return max;
}

/**
 * Pure (v0.0.611): does an ActiveEffect end when an encounter ends?
 * Every effect measured in combat time (EoT, rounds, Fading, EoE), Guard, Lingering, or `fromEscalation` ends with the encounter,
 * UNLESS `ends.keepAfterCombat` is checked (or it is a Wound / Exhausted). Effects measured outside combat stay.
 */
export function endsWithEncounter(effect) {
  if (!effect || flagOf(effect, "wound") || effect.statuses?.has?.("exhausted")) return false;
  const ends = effectEnds(effect);
  if (ends.keepAfterCombat) return false;
  const dType = flagOf(effect, "duration")?.type || (ends.time?.on ? ends.time.mode : "");
  if (["eot", "rounds", "fading", "encounter"].includes(dType)) return true;
  if (effectGuardLeft(effect) > 0 || guardRuleOf(effect)) return true;
  if (flagOf(effect, "fromEscalation")) return true;
  if (effectRules(effect).some(r => r.kind === "moment" && r.trigger === "turnEnd" && r.do === "damage")) return true;
  return false;
}

/** Pure Buff / Debuff / Neutral classifier computed directly from an effect's canonical `rules[]`. */
export function effectPolarity(effect) {
  let buff = 0, debuff = 0;
  for (const r of effectRules(effect)) {   // v0.0.737: each kind says which way it leans (fxrules.mjs KINDS)
    const p = KINDS[r?.kind]?.polarity(r);
    if (p) { buff += p.buff; debuff += p.debuff; }
  }
  if (buff > 0 && debuff === 0) return "buff";
  if (debuff > 0 && buff === 0) return "debuff";
  if (debuff > buff) return "debuff";
  if (buff > debuff) return "buff";
  return "neutral";
}

/**
 * Enforce `lifecycle.exclusiveGroup` + `exclusiveMax` per origin before creating a new effect.
 * Deletes oldest matching active effects across `actors` (defaults to combat/scene actors + targetActor) when at/over `exclusiveMax`.
 * Returns the list of deleted `{ actor, id }` entries.
 */
export async function enforceExclusivity(targetActor, originUuid, lifecycleIn, { actors = null, excludeIds = new Set() } = {}) {
  const lc = normLifecycle(lifecycleIn);
  if (!lc.exclusiveGroup || !originUuid) return [];
  const pool = new Set(actors ?? []);
  if (targetActor) pool.add(targetActor);
  if (!actors) {
    for (const c of globalThis.game?.combat?.combatants ?? []) if (c.actor) pool.add(c.actor);
    for (const td of globalThis.canvas?.scene?.tokens ?? []) if (td.actor) pool.add(td.actor);
  }
  const matches = [];
  for (const a of pool) {
    for (const e of a?.effects ?? []) {
      if (e.disabled || excludeIds.has(e.id)) continue;
      if (String(e.origin ?? "") !== String(originUuid)) continue;
      if (effectLifecycle(e).exclusiveGroup !== lc.exclusiveGroup) continue;
      matches.push({ actor: a, effect: e, seq: Number(flagOf(e, "appliedSeq")) || 0 });
    }
  }
  const over = matches.length - (lc.exclusiveMax - 1);
  if (over <= 0) return [];
  matches.sort((a, b) => a.seq - b.seq);
  const removed = [];
  for (const m of matches.slice(0, over)) {
    try {
      await deleteEffects(m.actor, [m.effect.id]);
      removed.push({ actor: m.actor, id: m.effect.id });
    } catch (err) { console.warn("twod12 | exclusivity", err); }
  }
  return removed;
}

/** Resolve an effect's hover card text with `{origin}` filled in. */
export function resolveHoverText(sys, originUuid = "", names = {}) {
  let text = String(sys?.hover ?? "").trim() || String(sys?.autoHover ?? "").trim();
  if (!text) {
    const rs = itemRules(sys, "effect"), en = itemEnds(sys);
    text = hoverCardText(rs, en, { originName: "{origin}", names, host: "effect" });
  }
  if (text.includes("{origin}")) {
    let who = ""; try { who = originUuid ? globalThis.fromUuidSync?.(originUuid)?.name ?? "" : ""; } catch (e) { who = ""; }
    text = text.replace(/\{origin\}/g, who || "its origin");
  }
  return plainText(text);
}

/** Short plain-text summary of what an Effect item or applied ActiveEffect does (replaces retired fxdetails.mjs). */
export function effectWhat(doc) {
  if (!doc) return "";
  const rules = doc.type ? itemRules(doc.system, doc.type) : effectRules(doc);
  if (!rules.length) return "";
  const ends = doc.type ? itemEnds(doc.system) : effectEnds(doc);
  return plainText(hoverCardText(rules, ends, { host: doc.type || "effect" })).replace(/\.$/, "");
}
