// Pack 2 (v0.0.606, Effects Unification): single pure runtime query layer over canonical 10-kind `rules[]`,
// `ends`, and `lifecycle`. Replaces legacy `appliedflags.mjs` fan-out across all runtime readers.
// Pure module (no Foundry globals required; tests load it directly).
import { KINDS, normRule, normEnds, normLifecycle, gateWhyNot, hoverCardText, plainText, contextFacts } from "./fxrules.mjs";
import { allEffects, isBaseSource } from "./passives.mjs";
import { effectOff, escalationOf, seesOrigin, isSpent } from "./escalation.mjs";
import { deleteEffects } from "./util.mjs";
import { resolve, valuesOf } from "./formula.mjs";
import { hasNamed } from "./refs.mjs";   // v0.0.614: only the effects still there
import { FactSet, slugOf, toSlug, toKey, testWhen, causeOf } from "./facts.mjs";   // v0.0.746 (the Effect redesign, stage 2): the fact builders below
import { compileWhen } from "./fxrules.mjs";
import { TWOD12 } from "./config.mjs";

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
const NORMED = new WeakMap();
export function effectRules(e) {
  if (!e) return [];
  if (Array.isArray(e.rules)) return e.rules;
  const r = flagOf(e, "rules");
  if (!Array.isArray(r)) return [];
  // v0.0.747: normalized once for the stored array (Foundry replaces it on an update), so a rule's compiled `when` is kept (final-spec 2.5)
  const hit = NORMED.get(r);
  if (hit && hit.n === r.length && hit.src.every((x, i) => x === r[i])) return hit.rules;
  const rules = r.map(normRule);
  NORMED.set(r, { n: r.length, src: [...r], rules });
  return rules;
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
  // v0.0.747 (the Effect redesign, stage 3): a rule's gate is its compiled terms (fxrules.mjs compileWhen), tested over the bearer's facts (and
  // opts.target's) with its own Effect's (hostFacts: origin, cause, aim, sees), built once for this call. A gate that names its origin on an Effect
  // with none is off (final-spec 4.6 row 1); a term that can't be read closes its rule (row 10). The words stay gateWhyNot's until stage 4.
  const out = [];
  let facts = null, oldCtx = null;
  const factsNow = () => (facts ??= gateFacts(actor, opts));
  for (const e of activeEntries(actor, opts)) {
    const rs = effectRules(e), val = effectValue(e), base = isBaseSource(e), context = contextOf(e);
    rs.forEach((rule, index) => {
      if (rule.kind !== kind) return;
      const gate = compileWhen(rule, opts.targetAsLine ? { asLine: true } : undefined).gate;
      if (opts.baseOnly && (gate.length || !base)) return;
      if (rule.kind === "act" && rule.uses === "next" && isSpent(e, { spend: true, ruleId: rule.id })) return;
      const origin = rule.gate?.origin || e.origin || "";
      const t = gate.length ? testWhen(gate, hostFacts(factsNow(), e, rule)) : null;
      if (t && t.answer !== "holds") {
        if (!opts.withInactive) return;
        // v0.0.649 (the roll dialog, option D, step 5): opt-in, the rules the gate drops come back marked, with the reason
        const sees = !rule.gate?.sees || seesOrigin(actor, rule.gate.origin ? { origin: rule.gate.origin } : e);
        oldCtx ??= factsOf(actor, opts);
        const why = gateWhyNot(rule, { ...oldCtx, ...(context && Object.keys(context).length ? { has: new Set([...oldCtx.has, ...contextFacts(context)]), num: oldCtx.num } : {}), seesOrigin: sees, originName: sees ? "" : originNameOf(origin) })
          || (t.answer === "invalid" ? `it can't be read: ${t.miss?.words ?? ""}` : t.miss?.term && JSON.stringify(t.miss.term).includes("origin") && !origin ? "it names its origin and has none" : t.miss?.words ?? "");
        out.push({ rule, effect: e, source: e, value: val, origin, isBase: false, index, inactive: true, why, context });
        return;
      }
      out.push({ rule, effect: e, source: e, value: val, origin, isBase: base && !gate.length, index, context });
    });
  }
  return out;
}
/** The facts a gate is tested against (v0.0.747): the bearer (its turn: opts.movedSinceStrike / stayedThisTurn win) and opts.target. */
function gateFacts(actor, opts = {}) {
  const turn = opts.movedSinceStrike !== undefined || opts.stayedThisTurn !== undefined ? turnOf(actor, opts) : null;
  return new FactSet("R1", { self: creatureView(actor, { bearer: actor, turn }), target: opts.target ? creatureView(opts.target, { bearer: actor }) : null }, { fills: ["self", "target"] });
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
  // v0.0.747 (the Effect redesign, stage 3): the rule's compiled filter and minAp over the use's facts (U2: what it paid)
  let f = null;
  return rulesOfKind(actor, "moment").filter(x => x.rule.trigger === "afterAction" && testPart(x.rule, ["filter", "minAp"], f ??= useFacts(actor, use.traits ?? [], { basicKey: use.basicKey ?? "", paid: Number(use.ap) || 0, released: !!use.released, point: "U2" }), x.effect).answer === "holds");
}
/**
 * v0.0.612 (Sorcerer S31, Unburnt): the active Resistance / Weakness / Immunity rules of a creature. src: the damage in hand, { originUuid (its source
 * creature), traits (its source Action's) }: a rule limited to the bearer's own Actions (`own`) counts only for that damage (fxrules.mjs resistApplies);
 * with no src (the sheet's lines) it is left out.
 */
export function resistRulesFor(actor, src = null) {
  // v0.0.747 (the Effect redesign, stage 3): a rule's `own` part over the damage's facts (D); with no damage in hand an `own` rule is left out
  let f = null;
  return rulesOfKind(actor, "value").filter(x => x.rule.stat === "resist" && x.rule.rwSub && (!x.rule.own?.on || (!!src && testPart(x.rule, "own", f ??= damageFacts(actor, src), x.effect).answer === "holds")));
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

/* ------------------------------------------------------------------ the fact builders (v0.0.746, the Effect redesign, stage 2) */
// One builder a reading point (final-spec.md 2.5), each declaring the subjects it fills (facts.mjs POINTS); a resolver for the facts of a rule's own
// Effect (origin, cause, aim, self:sees:origin: lazy, kept for one use). Nothing here reads a rule: the readers (stage 3) ask facts.mjs testWhen.
const ATTR_KEYS = () => Object.keys(TWOD12.attributes ?? {});
const listOf = x => (x instanceof Set ? [...x] : Array.isArray(x) ? x : x && typeof x[Symbol.iterator] === "function" ? [...x] : []);
const tokenUuidsOf = a => new Set([a?.uuid, ...(a?.isToken && a.token ? [a.token.uuid] : []), ...(a?.getActiveTokens?.() ?? []).map(t => t.document?.uuid)].filter(Boolean));
/** The turn state of a creature: null outside a turn (facts.mjs: unknown), else { moved, left, own }. */
function turnOf(actor, opts = {}) {
  const combat = globalThis.game?.combat, now = turnNowKey(combat);
  if (!now) return { moved: opts.movedSinceStrike ?? null, left: opts.stayedThisTurn === undefined ? null : !opts.stayedThisTurn, own: null };
  const ms = moveStateNow(actor?.getFlag?.(F, "moveState") ?? actor?.flags?.[F]?.moveState, now);
  const mine = [...(combat?.combatants ?? [])].find(c => c?.actor?.uuid === actor?.uuid);
  return { moved: opts.movedSinceStrike ?? ms.moved, left: opts.stayedThisTurn === undefined ? ms.left : !opts.stayedThisTurn, own: mine ? combat.combatant?.id === mine.id : null };
}
/**
 * A creature as the facts see it (facts.mjs FactSet): its Health State, its Conditions (a valued one answers its value), its applied Effects that
 * aren't Conditions (by the slug of their name and of their base name: "Rimebrand (2)" is rimebrand-2 and rimebrand), its Escalation (null: none),
 * its turn, and, seen from `bearer`, the bearer's marks on it. Every part is read when first asked.
 */
export function creatureView(actor, { bearer = null, turn = null } = {}) {
  if (!actor) return null;
  let conds = null, fx = null, tr = turn;
  const condMap = () => {
    if (conds) return conds;
    conds = new Map();
    for (const st of listOf(actor.statuses)) conds.set(String(st).toLowerCase(), true);
    for (const e of actor.effects ?? []) {
      if (e?.disabled) continue;
      const v = Number(flagOf(e, "value"));
      for (const st of listOf(e.statuses)) if (v > 0) conds.set(String(st).toLowerCase(), Math.max(Number(conds.get(st)) || 0, v));
    }
    return conds;
  };
  const fxSet = () => {
    if (fx) return fx;
    fx = new Set();
    for (const e of actor.effects ?? []) {
      if (e?.disabled || !e?.name || listOf(e.statuses).length) continue;
      const n = shortName(e.name);
      fx.add(slugOf(n)); fx.add(slugOf(n.replace(/\s*\([^)]*\)\s*$/, "").replace(/\s+\d+\s*$/, "")));
    }
    return fx;
  };
  const turnNow = () => (tr ??= turnOf(actor));
  const uuids = () => tokenUuidsOf(actor);
  return {
    actor, uuid: actor.uuid ?? null,
    get bloodied() { return !!actor.system?.bloodied; },
    get strained() { return !!actor.system?.strained; },
    condition: slug => { const m = condMap(); return m.get(toKey("condition", slug) || slug) ?? m.get(slug) ?? 0; },
    effect: slug => fxSet().has(slug),
    get escalation() { return escalationOf(actor); },
    get movedSinceStrike() { return turnNow().moved; },
    get leftSquare() { return turnNow().left; },
    get ownTurn() { return turnNow().own; },
    mark: slug => {
      if (!bearer) return null;
      const q = bearer.getFlag?.(F, "quarry") ?? bearer.flags?.[F]?.quarry ?? null;
      const m = slug === "marked" ? q : slug === "judge" ? (q?.kind === "judge" ? q : null) : (bearer.getFlag?.(F, "marks") ?? bearer.flags?.[F]?.marks ?? {})[slug] ?? null;
      return !!m?.uuid && uuids().has(m.uuid);
    },
    tag: slug => { const t = actor.system?.tags; return !!t && listOf(t).some(x => slugOf(x) === slug); },
    distance: null
  };
}
/**
 * The event's things from a roll's or a use's trait set (rollsource.mjs rollTraits, a Save's or a Check's markers): { action, roll, weapon, source }.
 * A Save, or a Check that is no Action's, has no `action`; a use with no roll (use: true) has no `roll`. opts: basicKey, name (the Action's),
 * from (the traits of the Action a Save comes from), ap (printed), paid, freq, reaction, released, targets (uuids).
 */
export function eventOf(traits, { basicKey = "", name = "", from = null, ap = null, paid = null, freq = "", reaction = false, released = false, targets = null, use = false } = {}) {
  const set = traits instanceof Set ? traits : new Set(listOf(traits));
  const save = set.has("__save"), check = set.has("__check"), isAction = set.has("__action") || (!save && !check);
  const attrs = ATTR_KEYS(), aT = TWOD12.actionTraits ?? {}, wT = TWOD12.weaponTraits ?? {};
  const atr = new Set(), props = new Set(), attributes = new Set();
  let nm = basicKey ? toSlug("name", basicKey) : name ? slugOf(name) : "", skill = "";
  for (const k of set) {
    const s = String(k);
    if (s.startsWith("__name:")) { if (!nm) nm = slugOf(s.slice(7)); continue; }
    if (s.startsWith("__skill:")) { skill = toSlug("skill", s.slice(8)); continue; }
    if (s === "__light") { props.add("light"); continue; }
    if (s === "__twohanded") { props.add("two-handed"); continue; }
    if (s.startsWith("__")) continue;
    if (attrs.includes(s)) attributes.add(toSlug("attribute", s));
    if (s in aT || attrs.includes(s)) atr.add(toSlug("trait", s));
    else if (s in wT) props.add(toSlug("property", s));
    else atr.add(slugOf(s));
  }
  const action = isAction ? { traits: atr, name: nm, ap, paid, frequency: freq ? toSlug("frequency", freq) : "", reaction: !!reaction, withRelease: !!released, targets: targets ? new Set(listOf(targets)) : null } : null;
  const weapon = isAction && (set.has("weapon") || props.size) ? { properties: props } : null;
  const roll = use ? null : { save, check, attributes, skill };
  const source = from ? { traits: new Set(listOf(from).filter(k => !String(k).startsWith("__")).map(k => toSlug("trait", k))) } : null;
  return { action, roll, weapon, source };
}
/**
 * R1 / R2: a roll's facts. actor: who rolls (self and user for its own rules); the event from its trait set (eventOf). The target is added for
 * each target by forTarget (2.7: a target term is tested once for each target).
 */
export function rollFacts(actor, traits, opts = {}) {
  const ev = eventOf(traits, opts), me = creatureView(actor, { bearer: actor, turn: opts.turn ?? null });
  return new FactSet(opts.point ?? "R1", { self: me, user: ev.roll?.save ? null : me, target: null, ...ev }, { fills: ["self", "user", "target", "action", "roll", "weapon", "source"], strict: !!opts.strict, formula: opts.formula ?? null });
}
/** The same roll's facts for one target (its view, seen from the roller). */
export const forTarget = (facts, t) => facts.with({ target: t ? creatureView(t, { bearer: facts.get("self")?.actor ?? null }) : null });
/**
 * R1 seen from a target's side: `bearer` has the rules ("rolls against them"), `roller` makes the roll. self is the bearer, user the roller, and the
 * bearer is the target (target:is:self holds; a property test on `target` is unknown: 2.4).
 */
export function againstFacts(bearer, roller, traits, opts = {}) {
  const ev = eventOf(traits, opts), me = creatureView(bearer, { bearer });
  return new FactSet(opts.point ?? "R1", { self: me, user: roller ? creatureView(roller, { bearer }) : null, target: me, ...ev }, { fills: ["self", "user", "target", "action", "roll", "weapon", "source"], strict: !!opts.strict });
}
/** U1 / U2: an Action's use (no roll). opts as eventOf, with use: true; U2 also knows what the use cost (paid) and its targets. */
export function useFacts(actor, traits, opts = {}) {
  const ev = eventOf(traits, { ...opts, use: true }), me = creatureView(actor, { bearer: actor });
  return new FactSet(opts.point ?? "U1", { self: me, user: me, action: ev.action, weapon: ev.weapon }, { fills: ["self", "user", "action", "weapon"], strict: !!opts.strict });
}
/** D (and C, with point "C": a state change damage caused): damage the bearer takes. src: { originUuid (who deals it), traits (the Action behind it), pools, subtypes }. */
export function damageFacts(actor, src = null, opts = {}) {
  const me = creatureView(actor, { bearer: actor });
  const user = src?.originUuid ? (src.originUuid === actor?.uuid ? me : { uuid: src.originUuid }) : null;
  const source = src ? { traits: new Set(listOf(src.traits).filter(k => !String(k).startsWith("__")).map(k => toSlug("trait", String(k).toLowerCase()))) } : null;
  const damage = src && (src.pools || src.subtypes) ? { pools: new Set(listOf(src.pools).map(p => toSlug("pool", p))), subtypes: new Set(listOf(src.subtypes).map(p => toSlug("subtype", p))) } : null;
  return new FactSet(opts.point ?? "D", { self: me, target: src ? me : null, user, source, damage }, { fills: ["self", "target", "user", "source", "damage"], strict: !!opts.strict });
}
/** S, T, N, A: the bearer alone (the sheet's number, a turn's start or end, an encounter's start, an Effect applied). */
export const standingFacts = (actor, point = "S", opts = {}) => new FactSet(point, { self: creatureView(actor, { bearer: actor, turn: opts.turn ?? null }) }, { fills: ["self"], strict: !!opts.strict });
export { causeOf };   // v0.0.747: moved to facts.mjs (insideFor, pure, reads it)
/** Z: a Zone's or an Aura's row: the creature it would affect (target) and what placed it (cause: zone.ctx or the Effect's context). */
export const rowFacts = (context, target = null, opts = {}) => new FactSet("Z", { target: target ? creatureView(target) : null, cause: causeOf(context), origin: opts.origin ? { uuid: opts.origin } : null, aim: null }, { fills: ["target", "cause", "origin", "aim"], strict: !!opts.strict });
/**
 * The facts of a rule's own Effect, over a point's facts: origin (its creature), cause (its context), aim (the creature it is aimed at) and
 * self:sees:origin, each resolved when first asked and kept for this use (one entry a Effect and aim in the point's facts). On a passive host they
 * don't exist (null). rule: for its aim (targetUuid) and a gate's own origin.
 */
export function hostFacts(facts, e, rule = null) {
  if (!e) return facts;
  const aimUuid = rule?.targetUuid || flagOf(e, "aimUuid") || "";
  const originUuid = rule?.gate?.origin || e.origin || "";
  const cache = (facts._hosts ??= new Map()), key = `${e.id ?? e.uuid ?? ""}|${aimUuid}|${originUuid}`;
  if (cache.has(key)) return cache.get(key);
  const self = facts.get("self");
  const out = facts.with({
    origin: e.passive ? null : () => (originUuid ? (originUuid === self?.uuid ? self : (() => { const a = effectOriginActor({ origin: originUuid }); return a ? { ...creatureView(a), uuid: originUuid } : { uuid: originUuid }; })()) : null),
    cause: e.passive ? null : () => causeOf(contextOf(e)),
    aim: aimUuid ? { uuid: aimUuid } : null
  }, { rel: { "self:sees:origin": () => (self?.actor ? seesOrigin(self.actor, rule?.gate?.origin ? { origin: rule.gate.origin } : e) : null) } });
  cache.set(key, out);
  return out;
}
/** The test of one part of a rule (compileWhen: gate, filter, from, attrs, vs, own, minAp, block, reactions) over a point's facts, with its Effect's. */
export function testPart(rule, parts, facts, e = null, o = {}) {
  const c = compileWhen(rule, o), list = (Array.isArray(parts) ? parts : [parts]).flatMap(p => c[p] ?? []);
  if (c.off) return { answer: "fails", miss: { term: null, class: "now", answer: "fails", words: c.off } };
  return testWhen(list, hostFacts(facts, e, rule), o);
}
