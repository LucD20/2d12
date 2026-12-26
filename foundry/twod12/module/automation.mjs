// General automation (v0.0.186, pack C-a): what an Effect's or a passive's settings can say beyond "boons, damage, Defense".
// Lucas's rule: a card is automated with settings anyone can see and edit on the item, never with code that tests its name.
//   Once per round: a Boons and Banes or a Bonus Damage setting counts only for the first matching Action of each turn-cycle
//     (from the start of the creature's turn to the start of its next one; for "against this creature", the turn-cycle of the creature that has it).
//   Only against my marked target: the creature an Action with "Marks the target" marked (Mark Quarry). The mark is the actor flag twod12.quarry.
//   Ignore a Bane: a Bane rule that matching Actions don't take (one range Bane less; the Engaged Banes).
//   Rally Points: each Rally Point heals more, for the creature and its allies within N squares.
import { actionSlugOf } from "./facts.mjs";   // v0.0.781: an "after they use" rule reads the Action's Rules name
import { turnCycleBlocked } from "./usage.mjs";
import { oneAtATime, deleteEffects } from "./util.mjs";
import { MOMENT_PAIRS, grantedValue, capValue } from "./fxrules.mjs";
import { resolve, valuesOf } from "./formula.mjs";
import { effectRules, spendableIds, rulesOfType, shortName, flagOf, afterActionRules, rollFacts, forTarget, againstFacts, ruleHolds, sameKey, effectOriginActor, momentFacts, triggerTest, hostFacts } from "./rulequery.mjs";
import { whenNames } from "./facts.mjs";
const F = "twod12";

/* ------------------------------------------------------------------ once per round */
const ownIndex = (c, actor) => c.turns.findIndex(x => x.actor === actor || (actor?.isToken && x.tokenId === actor.token?.id));
/** The key a setting's use is remembered under: the effect (or passive) id, the kind (m: modifier, b: bonus) and its index. */
// v0.0.779 (the new Stacking, C13): the key is the effect's (sameKey), not the instance's: two instances of one card are used once a round together
export const onceKey = (e, kind, i) => `${String(sameKey(e) || e.id).replace(/\./g, "_")}~${kind}${i}`;
/** Was this setting already used in the creature's current turn-cycle? (Out of combat: never.) */
export function onceBlocked(actor, key) {
  const c = globalThis.game?.combat;
  if (!c?.started || !actor) return false;
  const at = (actor.getFlag?.(F, "fxOnce") ?? {})[key];
  return turnCycleBlocked(c.round, c.turn, ownIndex(c, actor), at);
}
/** v0.0.678 (E8): the creatures a once-a-round use was against this turn-cycle ([] when unused or unknown). */
export function onceTargets(actor, key) {
  if (!onceBlocked(actor, key)) return [];
  const at = (actor.getFlag?.(F, "fxOnce") ?? {})[key];
  return Array.isArray(at) ? at.slice(2).filter(Boolean) : [];
}
/**
 * Pure (v0.0.678, E8; the Scoundrel's Low Blow: "You can use Dirty Fighting a second time this round on this Action, if its target isn't the creature
 * you used it on first", on a Bloodied/Strained target): may a once-a-round bonus already used be used again on this target? againNames: the
 * Features a basicLine rule names (againOf, lower case); name: the bonus's Feature; targetHurt: the target Bloodied or Strained before the roll;
 * firstTargets: the creatures the first use was against; secondUsed: the second use already spent.
 */
/** Pure (v0.0.686, the audit A4): does a target in this state meet a rule's target state ("bloodied...", "strained...", "either...", "": no
 *  requirement)? st: { bloodied, strained }. */
export const stateMet = (state, st = {}) => { const g = String(state ?? ""); return /^bloodied/.test(g) ? !!st.bloodied : /^strained/.test(g) ? !!st.strained : /^either/.test(g) ? !!(st.bloodied || st.strained) : true; };
export const againAllowed = ({ againNames, name, targetUuid, targetHurt, firstTargets = [], secondUsed = false }) =>
  !!againNames?.has?.(String(name ?? "").toLowerCase()) && !!targetUuid && !!targetHurt && !secondUsed && !(firstTargets ?? []).includes(targetUuid);
/** Remember that these settings were used now (only in combat; only an owner can write it). */
// v0.0.678 (E8, Low Blow): vs { key: [target uuids] }: the creatures each use was against, kept after the round and turn ([round, turn, ...uuids])
export async function markOnce(actor, keys, vs = {}) {
  const c = globalThis.game?.combat;
  const list = [...new Set(keys ?? [])];
  if (!c?.started || !actor || !list.length) return;
  if (!actor.isOwner) return game.socket?.emit("system.twod12", { type: "markOnce", actorUuid: actor.uuid, keys: list, vs });   // the GM writes it (damage.mjs)
  const now = foundry.utils.deepClone(actor.getFlag(F, "fxOnce") ?? {});
  for (const k of list) now[k] = [c.round, c.turn, ...((vs ?? {})[k] ?? [])];
  await actor.setFlag(F, "fxOnce", now);
}

/**
 * v0.0.323 (PACK EFFECT-SHEET, "Next one only"): these rules ("effectId|ruleId") were used: each is spent on its effect (greyed in the editor, never offered
 * again), and the effect ends when every rule that can be spent is spent (fxrules.mjs allSpent). Only an owner writes it (else the GM, damage.mjs).
 */
export async function markSpent(actor, keys) {
  const list = [...new Set(keys ?? [])].filter(Boolean);
  if (!actor || !list.length) return;
  if (!actor.isOwner) return game.socket?.emit("system.twod12", { type: "markSpent", actorUuid: actor.uuid, keys: list });
  const byFx = new Map();
  for (const k of list) { const [eid, rid] = String(k).split("|"); if (!byFx.has(eid)) byFx.set(eid, []); byFx.get(eid).push(rid); }
  // v0.0.779 (the new Stacking, C13; Lucas, Q8): a rule spent on one instance is spent on every instance of the same effect (the same card used twice
  // gives its next-roll Boon once: the highest instance counted, rulesOfType)
  for (const [eid, rids] of [...byFx]) {
    const e = actor.effects?.get?.(eid), k = e ? sameKey(e) : "";
    if (k) for (const x of actor.effects ?? []) if (x.id !== eid && sameKey(x) === k) byFx.set(x.id, [...new Set([...(byFx.get(x.id) ?? []), ...rids])]);
  }
  for (const [eid, rids] of byFx) {
    const e = actor.effects?.get?.(eid);
    if (!e) continue;   // a Feature's passive: nothing to spend
    const spent = [...new Set([...(flagOf(e, "spent") ?? []), ...rids])], all = spendableIds(effectRules(e));
    if (all.length && all.every(r => spent.includes(r))) await e.delete();
    else await e.setFlag(F, "spent", spent);
  }
}

/* ------------------------------------------------------------------ the marked target */
export const markOf = actor => actor?.getFlag?.(F, "quarry") ?? null;
const tokenUuids = a => new Set([...(a?.isToken && a.token ? [a.token.uuid] : []), ...(a?.getActiveTokens?.() ?? []).map(t => t.document?.uuid)].filter(Boolean));
/** Is this creature (an actor, or a token) the one `actor` marked? */
export function isMarked(actor, target) {
  const m = markOf(actor);
  if (!m || !target) return false;
  if (target.document?.uuid || target.documentName === "Token") return m.uuid === (target.document?.uuid ?? target.uuid);
  return tokenUuids(target).has(m.uuid);
}

/* ------------------------------------------------------------------ Ignore a Bane */
// v0.0.750 (stage 5): a `rolls` rule's ignores { lowCover, mediumCover, highCover, oneCoverLevel, rangeBanes: one | all, engagedBane, engagedTargetBane,
// conditions }, and raisesOwnCover
const ignMatchesRule = (r, rule) => {
  const ign = r.ignores ?? {};
  if (rule === "rangeBane") return ign.rangeBanes === "one" || ign.rangeBanes === "all";
  if (rule === "engagedSelf") return !!ign.engagedBane;
  if (rule === "engagedTarget") return !!ign.engagedTargetBane;
  if (rule === "coverLower") return !!ign.oneCoverLevel;
  if (rule === "coverHigher") return !!r.raisesOwnCover;
  return (ign.conditions ?? []).includes(rule);
};
const listOfTargets = t => (Array.isArray(t) ? t : [t]).filter(Boolean);
/** The facts an "ignore" rule is read over: the roll's set (rollsource.mjs rollTraits, or the Action's traits) and whom it is against. */
const ignoreFacts = (actor, traits, target, opts = {}) => rollFacts(actor, traits, { ...opts, targets: listOfTargets(target).map(t => t.uuid).filter(Boolean) });
/** A rule's roll and target terms over the roll's facts. v0.1.FX (R10, C6): target: the creature the roll is against, or several (what is ignored is one Bane
 *  of the roll they share, so the rule must hold for each); none: a term about the target closes the rule. */
export const ignoreHolds = (r, e, facts, target = null) => { const ts = listOfTargets(target); return (ts.length ? ts : [null]).every(t => ruleHolds(r, t ? forTarget(facts, t) : facts, e, ["roll", "target"])); };

/** The names of what lets this creature ignore a Bane rule for an Action with these traits ([] when nothing does). target: ignoreHolds'. */
export function ignoredBy(actor, rule, traits, target = null) {
  const out = [], seen = new Set();
  out.all = false;   // v0.0.323 (PACK EFFECT-SHEET): one of them ignores ALL the range Banes
  let facts = null;
  for (const { rule: r, effect: e } of rulesOfType(actor, "rolls")) {
    if (r.whoseRolls !== "theirs" || !ignMatchesRule(r, rule)) continue;
    if (!ignoreHolds(r, e, facts ??= ignoreFacts(actor, traits, target), target)) continue;
    if (!seen.has(e)) { seen.add(e); out.push(shortName(e.name)); }
    if (rule === "rangeBane" && r.ignores.rangeBanes === "all") out.all = true;
  }
  return out;
}

/**
 * v0.0.863 (Lucas, 2026-12-18, "Build E1 to E3"; Mind Needle's Strained line: "the target's Cover against your allies' Actions is reduced by 1 level"):
 * the names of the target's own Effects that lower its Cover by one level against this roller (a `rolls` rule whoseRolls "againstThem" with
 * ignores.oneCoverLevel, its `when` read on the roll against the bearer: rulequery.mjs againstFacts).
 */
export function coverLoweredOn(bearer, roller, traits) {
  const out = [], seen = new Set();
  if (!bearer) return out;
  let facts = null;
  for (const { rule: r, effect: e } of rulesOfType(bearer, "rolls", { target: roller })) {
    if (r.whoseRolls !== "againstThem" || !r.ignores?.oneCoverLevel) continue;
    if (!ruleHolds(r, facts ??= againstFacts(bearer, roller, traits), e, ["roll", "target"])) continue;
    if (!seen.has(e)) { seen.add(e); out.push(shortName(e.name)); }
  }
  return out;
}

const COVER_KEY = { low: "lowCover", medium: "mediumCover", high: "highCover" };
/** v0.0.266 (Lucas, Aim): the names of what lets the creature's matching Actions ignore this cover level ("low", "medium", "high"). */
/** v0.0.862 (Mind Needle: an Action's own rule, `action:name:<its slug>`): `name`, the Action's name, so its own rules can hold. target: ignoreHolds'. */
export function coverIgnored(actor, level, traits, grantEffectId = null, name = "", target = null) {
  const out = [], seen = new Set();
  let facts = null;
  for (const { rule: r, effect: e } of rulesOfType(actor, "rolls")) {
    if (r.whoseRolls !== "theirs" || !r.ignores?.[COVER_KEY[level]]) continue;
    // v0.0.270 (Lucas, Aim): an effect that grants a use keeps its other settings for that use: on another roll they don't count
    if ((flagOf(e, "grants") ?? []).some(g => g.left > 0) && e.id !== grantEffectId) continue;
    if (!ignoreHolds(r, e, facts ??= ignoreFacts(actor, traits, target, { name }), target)) continue;
    if (!seen.has(e)) { seen.add(e); out.push(shortName(e.name)); }
  }
  return out;
}

const COV_LABEL = ["No cover", "Low cover", "Medium cover", "High cover"];
/** Pure: shift a target's Cover up (Keep Low: only when it already has Cover, capped at High = 3) and/or down (Find the Gap: floored at 0). Total Cover (noLoE) never changes. */
export function adjustCover(cov, { lower = 0, higher = 0 } = {}) {
  if (!cov || cov.noLoE) return cov;
  const base = Number(cov.banes ?? cov.level ?? 0) || 0;
  if (base <= 0) return cov;
  const raised = Math.min(3, base + Math.max(0, Number(higher) || 0));
  const next = Math.max(0, raised - Math.max(0, Number(lower) || 0));
  if (next === base) return cov;
  return { ...cov, level: next, banes: next, label: COV_LABEL[next] ?? "" };
}

/* ------------------------------------------------------------------ Rally Points */
/**
 * A number from a formula with the creature's Modifiers: "power + 2", "signature", "ceil(level/2)", "@origin.pow + 1" (the creature is the origin).
 * Rounded toward 0; null when it can't be read. (formula.mjs resolve: "Modifier" is dropped, [Mod] is the Signature Modifier.)
 */
export function evalStat(formula, actor) {
  const s = actor?.system ?? {};
  const vars = { power: s.powerMod, weapon: s.weaponMod, signature: s.signatureMod, body: s.attributes?.body, mind: s.attributes?.mind, appeal: s.attributes?.appeal, instinct: s.attributes?.instinct, level: s.level };
  for (const k of Object.keys(vars)) vars[k] = Number(vars[k]) || 0;
  const src = String(formula ?? "").replace(/\s*modifier\b/gi, "").replace(/\[mod\]/gi, "signature");
  if (!src.trim()) return null;
  const me = valuesOf(actor), r = resolve(src, { vars, self: me, origin: me, target: me }, { round: "trunc", missing: "zero" });
  return r.ok ? r.value : null;
}

/**
 * The extra healing each Rally Point of `actor` gets: the highest of its own Rally settings and those of allies (same disposition) within their range.
 * near(source, actor) says whether the source's creature is within N squares. Returns { name, source, bonus } or null.
 */
export async function rallyBonusFor(actor) {
  let near = () => false, mine = null;
  if (typeof canvas !== "undefined" && canvas?.ready) {
    const { squaresBetween } = await import("./distance.mjs");
    mine = actor.getActiveTokens?.()[0] ?? null;
    near = (t, n) => !!mine && t.document?.disposition === mine.document?.disposition && squaresBetween(t, mine) <= n;
  }
  const holders = [{ a: actor, token: mine, self: true }];
  if (typeof canvas !== "undefined" && canvas?.ready) for (const t of canvas.tokens?.placeables ?? []) if (t.actor && t.actor !== actor) holders.push({ a: t.actor, token: t, self: false });
  let best = null;
  for (const h of holders) {
    for (const { rule: r, effect: e } of rulesOfType(h.a, "stats")) {
      if (r.stat !== "rally") continue;
      if (!h.self && !(r.alliesWithin > 0 && near(h.token, r.alliesWithin))) continue;
      const bonus = evalStat(r.amount, h.a);
      if (!bonus || bonus <= 0) continue;
      if (!best || bonus > best.bonus) best = { name: h.a.name, source: String(e.name ?? ""), bonus };
    }
  }
  return best;
}

/* ------------------------------------------------------------------ v0.1.FX (the Effects review, R31): "at a moment, do this" */
/**
 * THE CONTRACT of a moment's reader: the function that runs a creature's rules when something happens (an `atMoment` rule, or a `grants` rule with a
 * moment). It has these parts, and does the rest itself (the chat line, the flag its stamps are kept in):
 *   1. it says what happened: rulequery.mjs momentFacts(moment, { who, the targets, the Action, the damage... }). A fact it doesn't say is unknown,
 *      and closes the rule that asks for it: say all you have in hand;
 *   2. momentRules: the creature's rules that run now;
 *   3. onceOk, stampOnce: "once a turn", "once an encounter";
 *   4. giveFromRule: the rule's Effect, with its value.
 * Only the pairs of fxrules.mjs MOMENT_PAIRS (a moment and what is done at it) run: a new one is a line there and its reader.
 */
/** What a rule does at its moment ("": nothing to run: no Effect picked, or a grant of an Action, which is asked: messagesFor). */
const doesOf = r => { const does = r.ruleType === "grants" ? "givesEffect" : r.does; return does === "givesEffect" && !r.effect?.uuid ? "" : does; };
/**
 * Pure: the rules of `bearer` that do `does` at `moment` and whose whole `when` holds over mf (momentFacts), read once for each target. Each is
 * rulesOfType's entry, with `targets`: the ones it holds for, as the reader gave them ([] when the moment names none). mayFire: what isn't known yet
 * counts as holding (the roll window, before the roll).
 */
export function momentRules(bearer, moment, does, mf, { mayFire = false } = {}) {
  if (!bearer || !MOMENT_PAIRS[moment]?.includes(does)) return [];
  const runs = (x, targets) => { const a = triggerTest(x.rule.when, { facts: hostFacts(mf.facts, x.effect, x.rule), targets }).answer; return a === "holds" || (mayFire && a === "unknown"); };
  return ["atMoment", "grants"].flatMap(type => rulesOfType(bearer, type)).filter(x => x.rule.moment === moment && doesOf(x.rule) === does)
    .map(x => ({ ...x, targets: mf.targets.filter(t => runs(x, [t])).map(t => t.party ?? { actor: t.actor }) }))
    .filter(x => (mf.targets.length ? x.targets.length : runs(x, [])));
}
const turnNow = c => (c?.started && c?.id ? `${c.id}:${c.round}:${c.turn ?? 0}` : "");
/** Pure: what a rule's "once" is counted in now: the encounter ("once an encounter") or the turn in progress; "": there is none. */
const onceNow = (rule, combat) => (rule.oncePer === "encounter" ? (combat?.started ? String(combat.id ?? "") : "") : turnNow(combat));
/** Pure: may a rule run now? kept: its reader's stamps, { key: stamp, or { at: stamp } }. With no turn or encounter to count in, a "once" waits. */
export function onceOk(rule, kept, key, combat) {
  if (!rule.oncePer) return true;
  const now = onceNow(rule, combat), was = kept?.[key];
  return !!now && (was?.at ?? was) !== now;
}
/** Pure: writes in `kept` that a rule with a "once" ran now (extra: what the reader keeps beside the stamp). */
export const stampOnce = (rule, kept, key, combat, extra = null) => { if (rule.oncePer) kept[key] = extra ? { at: onceNow(rule, combat), ...extra } : onceNow(rule, combat); };
/** Pure: the value a rule gives its Effect on a creature that has `now` of it (0: it doesn't have it); undefined: the rule says none, or the Effect has none. */
export const valueFromRule = (rule, fx, to, now = 0) => (rule.effectValue && fx?.system?.hasValue ? capValue(grantedValue(rule, now, { level: to?.system?.level }), fx.system.maxValue) : undefined);   // v0.0.616: the Effect's own cap too
/**
 * Gives a rule's Effect to a creature its user owns (another's: effects.mjs applyEffects, with valueFromRule). A rule that says a value: the one it
 * has is set to it, and keeps its duration; renew: it is put on again with it, and its duration starts again. A rule that says none: put on again,
 * as any Effect. over, extra: createEffect's. Returns { changed, value }.
 */
export async function giveFromRule(rule, fx, to, origin, { renew = false, over = null, extra = {} } = {}) {
  const { createEffect, setValued } = await import("./effects.mjs");
  const have = [...(to.effects ?? [])].find(x => !x.disabled && flagOf(x, "effectUuid") === fx.uuid) ?? null;
  const now = have ? Math.max(0, Math.trunc(Number(flagOf(have, "value"))) || 0) : 0, value = valueFromRule(rule, fx, to, now), changed = !have || (value !== undefined && value !== now);
  if (have && value !== undefined && !renew) { if (changed) await setValued(have, value); }
  else await createEffect(to, fx, origin, value === undefined ? over : { ...over, value }, extra);
  return { changed, value };
}

/* ------------------------------------------------------------------ v0.0.187: an Effect each turn */
/** v0.0.750 (stage 5): does a rule ask for an Escalation (a passive's rung: passives.mjs adds the term when it reads it)? */
export const escalationRung = r => Math.max(0, ...(r?.when ?? []).map(t => (Array.isArray(t?.atLeast) && t.atLeast[0] === "self:escalation" ? Number(t.atLeast[1]) || 0 : 0)));
const turnStartEffectUuids = (actor, { gatedOnly = false } = {}) => {
  const out = [];
  for (const { rule: r } of rulesOfType(actor, "atMoment")) {
    if (r.moment !== "turnStart" || r.does !== "givesEffect" || !r.effect?.uuid) continue;
    if (gatedOnly && !(escalationRung(r) > 0)) continue;
    out.push(r.effect.uuid);
  }
  for (const { rule: r } of rulesOfType(actor, "grants")) {
    if (!r.effect?.uuid || r.moment !== "turnStart") continue;
    if (gatedOnly && !(escalationRung(r) > 0)) continue;
    out.push(r.effect.uuid);
  }
  return out;
};

/**
 * The start of a creature's turn (the active GM): each "Effect each turn" setting of its Features, Talents and effects that works now
 * (its Escalation minimum met) gives it that Effect again, replacing the old copy (Killer's Focus: a Bonus Damage used up by the next
 * [Projectile, Strike, Weapon] Action). It ends with the encounter. The player can remove or switch it off like any applied effect.
 */
// v0.0.373 (STYLE-2, Lucas saw Aveline with two Radiant Zeal effects): the turn's start and the Escalation reaching a rung can give the same
// Effect at the same moment; each read "none yet" and both created one. They now run one after the other for a creature, so the second sees
// (and replaces, or skips) the first's.
export async function applyTurnStartEffects(actor) { return oneAtATime(actor, () => turnStartEffects(actor)); }
async function turnStartEffects(actor) {
  if (!actor) return 0;
  const { createEffect, originInfo } = await import("./effects.mjs");
  let n = 0;
  const given = [];
  for (const fxUuid of turnStartEffectUuids(actor)) {
    const item = await fromUuid(fxUuid);
    if (item?.type !== "effect") continue;
    await createEffect(actor, item, { ...originInfo(actor.uuid), escalation: true }, null, { turnStart: true });
    given.push(fxUuid);
    n++;
  }
  // v0.0.194: when each was given (the Escalation block reads it: given this turn-cycle and gone = "Used"; still there = "Ready").
  const c = globalThis.game?.combat;
  if (given.length && c?.started && actor.isOwner) {
    const at = foundry.utils.deepClone(actor.getFlag(F, "tsGiven") ?? {});
    for (const u of given) at[tsKey(u)] = [c.round, c.turn];
    await actor.setFlag(F, "tsGiven", at);
  }
  return n;
}
/**
 * v0.0.249 (Lucas): a rung Passive's effect comes as soon as the Escalation reaches its rung, not only at the start of the creature's turn:
 * the "Effect each turn" settings whose minimum is met now and whose Effect the creature doesn't carry yet are given (in an encounter only).
 */
export async function applyReachedEffects(actor) { return oneAtATime(actor, () => reachedEffects(actor)); }
async function reachedEffects(actor) {
  if (!actor || !globalThis.game?.combat?.started) return 0;
  const { createEffect, originInfo } = await import("./effects.mjs");
  const has = u => actor.effects.some(x => x.getFlag(F, "effectUuid") === u);
  let n = 0;
  for (const fxUuid of turnStartEffectUuids(actor, { gatedOnly: true })) {
    if (has(fxUuid)) continue;
    const item = await fromUuid(fxUuid);
    if (item?.type !== "effect") continue;
    await createEffect(actor, item, { ...originInfo(actor.uuid), escalation: true }, null, { turnStart: true });
    n++;
  }
  return n;
}
export const tsKey = uuid => String(uuid).replace(/\./g, "_");
/** v0.0.323 (PACK EFFECT-SHEET): "Grants: an Effect, at the start of each encounter": given when the encounter starts (the active GM). */
export async function applyEncounterStartEffects(actor) {
  if (!actor) return 0;
  const { createEffect, originInfo } = await import("./effects.mjs");
  const uuids = [];
  for (const { rule: r } of rulesOfType(actor, "atMoment")) if (r.moment === "encounterStart" && r.does === "givesEffect" && r.effect?.uuid) uuids.push(r.effect.uuid);
  for (const { rule: r } of rulesOfType(actor, "grants")) if (r.effect?.uuid && r.moment === "encounterStart") uuids.push(r.effect.uuid);
  let n = 0;
  for (const fxUuid of uuids) {
    const item = await fromUuid(fxUuid);
    if (item?.type !== "effect") continue;
    await createEffect(actor, item, originInfo(actor.uuid));
    n++;
  }
  return n;
}
/* ------------------------------------------------------------------ v0.0.612: "After it uses an Action" (Sorcerer S31) */
/** Pure: was a "once a turn" rule already answered in the turn in progress? at: what the actor's flag afterOnce holds for the rule. */
export const afterOnceBlocked = (at, turnKey) => !!turnKey && at === turnKey;
/**
 * An Action was used (actions.mjs useAction; the user who used it): every active `moment` rule "after it uses an Action" that the use answers (its
 * traits, the AP it cost: the rule's `when`, read by rulequery.mjs ruleHolds) runs its "Grant Effect": the creature gains the Effect; one with a value is set or raised
 * (fxrules.mjs grantedValue: by `val`, at most `valMax`). "Once a turn": the first answering use of the turn in progress counts, even when the value
 * is already at its most; outside an encounter such a rule waits (there is no turn). released: a release went into this Action (blood.mjs): a rule
 * with "not when a release went into it" doesn't answer, and its once-a-turn isn't spent. Returns [{ name, value }] for what changed.
 */
export async function applyAfterActionMoments(actor, item, ap = 0, { released = false, combat = globalThis.game?.combat, traits = null, moved = null } = {}) {
  if (!actor || !item) return [];
  const basicKey = item.getFlag?.(F, "basic") ?? item.flags?.[F]?.basic ?? "";
  // v0.0.747 (final-spec 4.6 row 12): the use's traits (the weapon's mode too) when the caller has them, else the item's
  const hits = afterActionRules(actor, { traits: traits ?? item.system?.traits ?? [], ap, basicKey, released, moved, name: actionSlugOf(item), ranks: item.system?.ranks ?? "" }).filter(x => x.rule.does === "givesEffect" && x.rule.effect?.uuid);   // the "Gives an Effect" is what this trigger runs
  if (!hits.length) return [];
  const now = turnNow(combat), out = [];
  let once = null;
  for (const { rule: r, effect: e, index } of hits) {
    if (r.oncePer === "turn") {
      if (!now) continue;
      once ??= { ...(actor.getFlag?.(F, "afterOnce") ?? {}) };
      const key = onceKey(e, "a", index);
      if (afterOnceBlocked(once[key], now)) continue;
      once[key] = now;
    }
    let fx = null; try { fx = await fromUuid(r.effect.uuid); } catch (err) { fx = null; }
    if (fx?.type !== "effect") continue;
    const { createEffect, originInfo, setValued } = await import("./effects.mjs");
    const have = [...(actor.effects ?? [])].find(x => !x.disabled && flagOf(x, "effectUuid") === fx.uuid) ?? null;
    let value, changed = false;
    if (fx.system?.hasValue && !(fx.system.valueOptional && !r.effectValue)) {
      const cur = have ? Math.max(0, Math.trunc(Number(flagOf(have, "value"))) || 0) : 0;
      value = capValue(grantedValue(r, cur), fx.system?.maxValue);   // v0.0.616: the Effect's own cap too
      if (have && value !== cur) { await setValued(have, value); changed = true; }
      else if (!have) { await createEffect(actor, fx, originInfo(actor.uuid), { value }); changed = true; }
    } else { await createEffect(actor, fx, originInfo(actor.uuid)); changed = !have; }
    if (!changed) continue;
    out.push({ name: fx.name, value });
    try {
      const { sysLine } = await import("./sysmsg.mjs"), src = shortName(e.name);
      const what = `<b>${escHtml(fx.name)}${value !== undefined ? ` ${value}` : ""}</b>`;
      await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-circle-plus", `${src && src !== fx.name ? `<b>${escHtml(src)}</b>: ` : ""}<b>${escHtml(actor.name)}</b> has ${what} (after ${escHtml(item.name)}).`, "fxm") });
    } catch (err) { console.warn("twod12 | after an Action", err); }
  }
  if (once && actor.isOwner) await actor.setFlag(F, "afterOnce", once);
  return out;
}

/**
 * v0.0.971 (Lucas, 2026-12-24: "When this Action rolls: Tier 1 or 2: Give -> Effect to Target: tokenid"; Follow-Through): the roller's own `atMoment`
 * actionRoll rules that give an Effect. Pure: each rule with the targets it holds for, its `when` read once for each (its own Tier: action:tier).
 * targets: [{ actor, side, tier, ... }]; action: { traits, name, paid }.
 */
export function rollMomentHits(actor, targets, action = {}) {
  const list = (targets ?? []).filter(t => t?.actor && Number(t.tier) > 0);
  if (!actor || !list.length) return [];
  let mf = null;
  return rulesOfType(actor, "atMoment").filter(x => x.rule.moment === "actionRoll" && x.rule.does === "givesEffect" && x.rule.effect?.uuid && (x.rule.when ?? []).includes("user:is:self")).map(x => {
    mf ??= momentFacts("actionRoll", { self: actor, user: { actor }, targets: list, action });
    const facts = hostFacts(mf.facts, x.effect, x.rule);
    return { ...x, targets: list.filter((t, i) => triggerTest(x.rule.when, { facts, targets: [mf.targets[i]] }).answer === "holds") };
  }).filter(x => x.targets.length);
}
/**
 * Gives what those rules give, once the Action's card is out and its own use has ended what it ends (actions.mjs useAction). givesTo "target": each
 * creature the rule holds for; none: the roller, once, `against` "target" storing the creature (aimUuid; several: the player picks one). Once a turn
 * is kept with the card (flags.twod12.rollOnce), so a retarget of that card (again) takes back what it gave and reads the new Tiers. Returns what it
 * gave: [{ name, to, against }].
 */
export async function applyRollMoments(actor, item, targets, { traits = [], ap = 0, msg = null, extraRounds = {}, again = false, combat = globalThis.game?.combat } = {}) {
  if (!actor || !item) return [];
  const { applyEffects, createEffect, originInfo } = await import("./effects.mjs");
  const msgId = msg?.id ?? "";
  let once = actor.getFlag?.(F, "rollOnce") ?? {};
  if (again && msgId) {
    const holders = new Map([[actor.uuid, actor], ...(globalThis.canvas?.tokens?.placeables ?? []).filter(t => t.actor).map(t => [t.actor.uuid, t.actor])]);
    for (const a of holders.values()) { const ids = [...(a.effects ?? [])].filter(e => flagOf(e, "fromRoll") === msgId).map(e => e.id); if (ids.length && a.isOwner) await deleteEffects(a, ids); }
    once = Object.fromEntries(Object.entries(once).map(([k, v]) => [k, v?.msg === msgId ? null : v]));   // null, not gone: a flag's update merges
  }
  const hits = rollMomentHits(actor, targets, { traits: [...traits], name: actionSlugOf(item), ranks: item.system?.ranks ?? "", paid: ap });
  const out = [], now = turnNow(combat), kept = { ...once };
  for (const { rule: r, effect: e, index, targets: on } of hits) {
    const at = r.oncePer === "encounter" ? (combat?.started ? combat.id : "") : now, key = onceKey(e, "r", index);
    if (r.oncePer && (!at || kept[key]?.at === at)) continue;   // as an actionUse rule: with no turn, "once a turn" waits
    let fx = null; try { fx = await fromUuid(r.effect.uuid); } catch (err) { fx = null; }
    if (fx?.type !== "effect") continue;
    const cause = tier => ({ actionName: item.name, ap, traits: [...traits], tier }), extra = { fromRoll: msgId };
    if (r.givesTo === "target") {
      for (const t of on) { await applyEffects([fx.uuid], [t.uuid ?? t.actor.uuid], { ...originInfo(actor.uuid), ...extraRounds, cause: cause(t.tier) }, { toTarget: true, fromRoll: msgId }); out.push({ name: fx.name, to: t.name, against: "" }); }
    } else {
      let one = on[0];
      if (r.against && on.length > 1) {
        const { pickTarget } = await import("./pickbar.mjs"), gives = shortName(fx.name), from = shortName(e.name);   // v0.0.987: in the HUD
        one = await pickTarget(on.map(t => ({ ...t, uuid: t.uuid ?? t.actor.uuid, actorUuid: t.actor.uuid })), { name: from, text: gives === from ? "Against which target?" : `${gives} against which target?` });
        if (!one) continue;
      }
      await createEffect(actor, fx, { ...originInfo(actor.uuid), ...extraRounds, cause: cause(one.tier) }, { ...(r.against ? { aim: one.actor.uuid } : {}), ...extra });
      out.push({ name: fx.name, to: "", against: r.against ? one.name : "" });
    }
    if (r.oncePer) kept[key] = { at, msg: msgId };
  }
  if (actor.isOwner && (again || Object.keys(kept).some(k => kept[k] !== once[k]))) await actor.setFlag(F, "rollOnce", kept);
  return out;
}

/**
 * v0.0.788 (Lucas, "Approve all"; Heat Shimmer): the actionUse moment's damage. Once the Action is used (actions.mjs useAction, after its card),
 * each active `atMoment` actionUse rule with does "damage" that answers the use (afterActionRules: its `when`, action:moved-user given by
 * actions.mjs movesUser) deals its damage to the user on the damage path every indirect damage takes (a Lingering's: inline.mjs rollParts and
 * ccdamage.mjs postCcDamage), from its Effect's origin with the traits of what gave it (its cause). "Once a turn" as the Effect's gain. Returns how many.
 */
export async function applyAfterActionDamage(actor, item, ap = 0, { released = false, combat = globalThis.game?.combat, traits = null, moved = null } = {}) {
  if (!actor || !item) return 0;
  const basicKey = item.getFlag?.(F, "basic") ?? item.flags?.[F]?.basic ?? "";
  const hits = afterActionRules(actor, { traits: traits ?? item.system?.traits ?? [], ap, basicKey, released, moved, name: actionSlugOf(item), ranks: item.system?.ranks ?? "" }).filter(x => x.rule.does === "damage" && String(x.rule.dice ?? "").trim());
  if (!hits.length) return 0;
  const now = turnNow(combat), tok = actor.token?.object ?? actor.getActiveTokens?.()[0] ?? null;
  let once = null, n = 0;
  for (const { rule: r, effect: e, index } of hits) {
    if (r.oncePer === "turn") {
      if (!now) continue;
      once ??= { ...(actor.getFlag?.(F, "afterOnce") ?? {}) };
      const key = onceKey(e, "d", index);
      if (afterOnceBlocked(once[key], now)) continue;
      once[key] = now;
    }
    try {
      const { parseParts, rollParts } = await import("./inline.mjs"), { postCcDamage } = await import("./ccdamage.mjs");
      const parts = parseParts(`[${r.pool === "M" ? "R" : "V"}] ${r.dice}${r.subtype ? ` ${r.subtype}` : ""}`);
      if (!parts.damage.length) continue;
      const { comps, rolls } = await rollParts(parts.damage, false);
      const src = shortName(e.name);
      await postCcDamage({ indirect: true, actor: effectOriginActor(e) ?? actor, title: `${src}: after ${item.name}`, groups: [{ tier: 0, comps, fx: [], riders: [] }], targets: tok ? [{ uuid: tok.document.uuid, name: tok.name, tier: 0, g: 0 }] : [], rolls, originUuid: e.origin ?? "", noNl: true, traits: flagOf(e, "cause")?.traits ?? [] });
      n++;
    } catch (err) { console.warn("twod12 | damage after an Action", err); }
  }
  if (once && actor.isOwner) await actor.setFlag(F, "afterOnce", once);
  return n;
}

export { endsWithEncounter } from "./rulequery.mjs";   // v0.1.FX: one answer (this file had its own, which never read "stays after the encounter")
/* ------------------------------------------------------------------ v0.0.207: Chat message */
const MSG_MOMENT = { encounter: "encounterStart", enc: "encounterStart", turn: "turnStart", markDown: "stateChange" };
// v0.0.771 (stage 7b): "the creature it marked goes Down" is the stateChange moment with a mark term (fxrules.mjs momentTerms)
const atMsgMoment = (r, when, mom) => r.moment === mom && (when !== "markDown" || whenNames(r.when ?? [], "target:mark"));
const TO_OLD = { ownersAndGm: "owners", everyone: "all" };   // the chat's recipients (messageHtml's callers)
/**
 * The "Chat message" settings of a creature's Features, Talents and effects that work now, for one moment (TWOD12.messageMoments; was messageWhen until v0.0.745):
 * [{ source, text, action, ap, to }]. Marked Quarry: "At the start of an encounter" and "When the creature it marked goes Down".
 */
export function messagesFor(actor, when) {
  const out = [], mom = MSG_MOMENT[when] ?? when;
  for (const { rule: r, effect: e } of rulesOfType(actor, "atMoment")) {
    if (r.does !== "postsMessage" || !atMsgMoment(r, when, mom)) continue;
    if (!String(r.message?.text ?? "").trim()) continue;   // v0.0.634 (I4 slice 3): a message is text only
    out.push({ when, to: TO_OLD[r.message.to] ?? "owners", text: r.message.text || "", action: "", ap: 0, reaction: false, source: shortName(e.name) });
  }
  for (const { rule: r, effect: e } of rulesOfType(actor, "grants")) {
    if (!atMsgMoment(r, when, mom)) continue;
    // v0.0.633 (I4 slice 2, Lucas's step 5): a grant of an Action at a moment asks its question in the creature's Situational tab, at the cost of its
    // Uses fields (apCost, asReaction), with or without a message
    if (r.action?.name && r.actionAs !== "offer") { out.push({ when, to: "owners", text: r.message?.text || "", action: r.action.name, ap: Number(r.apCost) || 0, reaction: !!r.asReaction, source: shortName(e.name), ask: true }); continue; }
    if (!String(r.message?.text ?? "").trim()) continue;
    out.push({ when, to: TO_OLD[r.message.to] ?? "owners", text: r.message.text || "", action: "", ap: 0, reaction: false, source: shortName(e.name) });
  }
  return out;
}
const escHtml = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
/** One message as HTML before the buttons are made: "<b>Name</b>: text" ({name}, {mark} filled in) and a @Use button for the Action it offers. */
export function messageHtml(actor, m, { mark = "", withActor = false } = {}) {   // withActor (v0.0.345): the @Use names its creature
  const text = escHtml(m.text).replace(/\{name\}/g, `<b>${escHtml(actor?.name)}</b>`).replace(/\{mark\}/g, `<b>${escHtml(mark || "?")}</b>`);
  const clean = s => String(s).replace(/[[\]|]/g, " ").trim();
  // v0.0.525 (B3-022): a message whose use is a Reaction (Judge's 0R when its Judged creature goes Down): asreaction, and its cost in R
  const btn = m.action ? ` @Use[${clean(m.action)}|ap:${m.ap}|source:${clean(m.source)}${m.reaction ? "|asreaction:yes" : ""}${withActor && actor?.uuid ? `|actor:${actor.uuid}` : ""}|label:${clean(m.action)} (${m.ap}${m.reaction ? "R" : " AP"})]` : "";
  return `<b>${escHtml(actor?.name)}</b>: ${text}${btn}`;
}

/** Pure: human-readable trigger line for a Direction 3 trigger chat card. */
export function triggerWhenLabel(when, { mark = "" } = {}) {
  if (when === "encounter") return "Start of encounter";
  if (when === "markDown") return mark ? `${mark} went Down` : "Marked creature went Down";
  if (when === "turn") return "Start of turn";
  return "Triggered";
}

/**
 * Pure: Direction 3 Editorial Book trigger chat card (.twod12.chat.cc .cc-card) showing the Action's real description clamped to 3 lines
 * with .cc-fade, flat primary CTA + Skip, and in-place 1-line settled state once used or skipped.
 */
export function triggerCardHtml({ actorName = "", title = "", cost = "", isRx = false, triggerLine = "", descHtml = "", useHtml = "", inText = false, status = "open", settledText = "" } = {}) {
  if (status === "used" || status === "skipped") {
    const body = status === "used"
      ? `<span class="cc-ts-ok" aria-hidden="true">&#10003;</span><span><b>${escHtml(actorName)}</b>: ${settledText || escHtml(title)}</span>`
      : `<span><b>${escHtml(actorName)}</b> &middot; ${escHtml(title)} skipped</span>`;
    return `<div class="twod12 chat cc cc-trigger-settled ${status === "skipped" ? "skipped" : "used"}">${body}</div>`;
  }
  const margin = isRx ? "cc-m-rx" : "cc-m-gold";
  const costChip = cost ? `<span class="cc-cost${isRx ? " is-rx" : ""}">${escHtml(cost)}</span>` : "";
  const body = descHtml
    ? `<div class="cc-effect"><div class="cc-fade" data-trig-fade="1"><div class="cc-fade-in">${descHtml}</div><span class="cc-fade-more">More</span></div></div>`
    : "";
  const foot = useHtml || inText
    ? `<div class="cc-trigger-actions">${useHtml}<button type="button" class="ui-btn ui-btn-outline cc-trig-skip" data-trig-act="skip">Skip</button></div>`
    : `<div class="cc-trigger-actions"><button type="button" class="ui-btn ui-btn-outline cc-trig-skip" data-trig-act="skip">Dismiss</button></div>`;
  return `<div class="twod12 chat cc cc-trigger-card"><div class="cc-card ${margin}"><div class="cc-head"><span class="cc-name">${escHtml(title)}</span>${costChip}</div>${triggerLine ? `<div class="cc-trigger plain"><b>${escHtml(triggerLine)}</b></div>` : ""}${body}${foot}</div></div>`;
}

/**
 * v0.0.613 (playtest 24, I7: one button for one thing): does the card's text already carry this Action's button (an @Use of it) or an Apply chip
 * (@Mark, @Apply...)? Then the card shows no second button for it in its foot. Pure.
 */
export function textHasButton(html, action = "") {
  const s = String(html ?? ""), want = String(action).trim().toLowerCase();
  for (const m of s.matchAll(/<a[^>]*data-twod12-inline="(\w+)"[^>]*>/g)) {
    if (m[1] !== "Use") { if (/^(Mark|Apply|Effect|Condition)$/.test(m[1])) return true; continue; }
    const cfg = /data-cfg="([^"]*)"/.exec(m[0]);
    let target = "";
    try { target = cfg ? JSON.parse(cfg[1].replace(/&quot;/g, '"').replace(/&amp;/g, "&")).target ?? "" : ""; } catch (e) { target = ""; }
    if (!want || String(target).trim().toLowerCase() === want) return true;
  }
  return false;
}

/** Pulls the real Action description from an actor's Action item for a trigger card, falling back to the reminder text. */
function actionDescFor(actor, m, opts = {}) {
  const actName = String(m?.action ?? "").trim().toLowerCase();
  const item = actName ? (actor?.items ?? []).find(i => i.type === "action" && String(i.name ?? "").trim().toLowerCase() === actName) : null;
  const raw = String(item?.system?.effect || item?.system?.description || item?.system?.summary || "").trim();
  if (raw) return raw;
  return escHtml(m?.text ?? "").replace(/\{name\}/g, `<b>${escHtml(actor?.name)}</b>`).replace(/\{mark\}/g, `<b>${escHtml(opts.mark || "?")}</b>`);
}

/** Post a creature's messages for this moment (the active GM calls it): Direction 3 Editorial trigger card, whispered to its owners unless "everyone". */
export async function postMessages(actor, when, opts = {}) {
  let list = actor ? messagesFor(actor, when) : [];
  if (!list.length) return 0;
  // v0.0.631 (playtest 25, I3: "Re-judge should also be in the situational tab"): as at the start of the encounter (startstack.mjs), an Action that
  // marks a creature offered when the creature it marked goes Down (Judge's 0R) is asked in its creature's Situational tab, not a chat card
  // v0.0.633 (I4 slice 2): a grant's Action (m.ask) is a question in the creature's Situational tab, at the start of its turn or when the creature it
  // marked goes Down (the start of the encounter's go through the start stack, startstack.mjs)
  if (when === "markDown" || when === "turn") {
    const { askAtStart } = await import("./encstart.mjs"), asked = [];
    list = list.filter(m => {
      const item = m.action ? actor.items?.find?.(i => i.type === "action" && i.name.toLowerCase() === String(m.action).trim().toLowerCase()) : null;
      if (item && m.ask) { if (!asked.some(x => x.item === item)) asked.push({ actor, item, ap: Number(m.ap) || 0, asR: m.ask ? !!m.reaction : null }); return false; }
      return true;
    });
    if (asked.length) { try { await askAtStart(game.combat, asked, { when: when === "turn" ? "turn" : "down" }); } catch (e) { console.warn("twod12 | a moment's question", e); } }
    if (!list.length) return asked.length;
  }
  const TE = foundry.applications?.ux?.TextEditor?.implementation;
  const clean = s => String(s).replace(/[[\]|]/g, " ").trim();
  for (const m of list) {
    const isRx = !!m.reaction;
    const cost = m.action ? `${Number(m.ap) || 0}${isRx ? "R" : " AP"}` : "";
    const rawUse = m.action ? `@Use[${clean(m.action)}|ap:${m.ap}|source:${clean(m.source)}${isRx ? "|asreaction:yes" : ""}|actor:${actor.uuid}|label:${clean(m.action)} (${cost})]` : "";
    const useHtml = rawUse && TE?.enrichHTML ? await TE.enrichHTML(rawUse) : rawUse;
    const rawDesc = actionDescFor(actor, m, opts);
    const descHtml = rawDesc && TE?.enrichHTML ? await TE.enrichHTML(rawDesc) : rawDesc;
    // v0.0.613 (I7): the text already has the button: no second one in the foot (Skip stays)
    const inText = !!m.action && textHasButton(descHtml, m.action);
    const title = m.action || m.source || "Triggered";
    const triggerLine = triggerWhenLabel(when, opts);
    const meta = { actorUuid: actor.uuid, actorName: actor.name, title, cost, isRx, triggerLine, when, mark: opts.mark ?? "", status: "open" };
    const content = triggerCardHtml({ actorName: actor.name, title, cost, isRx, triggerLine, descHtml, useHtml: inText ? "" : useHtml, inText, status: "open" });
    const whisper = m.to === "all" ? [] : game.users.filter(u => actor.testUserPermission?.(u, "OWNER")).map(u => u.id);
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), whisper, content, flags: { [F]: { action: { actorUuid: actor.uuid }, triggerCard: meta } } });
  }
  return list.length;
}

/** Chat hook: binds .cc-fade expand, Skip settle, and Use settle on Direction 3 trigger chat cards. */
export function bindTriggerCard(msg, html) {
  const meta = msg?.getFlag?.(F, "triggerCard");
  if (!meta || meta.status !== "open") return;
  const el = html instanceof HTMLElement ? html : html?.[0];
  if (!el?.querySelector) return;
  // v0.0.613 (playtest 24, B5: Judge's "the Judged creature went down" card, "clicking to see more does nothing"): the fade is opened by
  // twod12.mjs's document-wide .cc-fade handler; this card's own toggle ran first and that one closed it again in the same click
  const settle = async (status, settledText = "") => {
    const next = { ...meta, status };
    const content = triggerCardHtml({ ...next, settledText });
    try { await msg.update({ content, [`flags.${F}.triggerCard`]: next }); } catch (e) { /* non-owner */ }
    try { (await import("./mark.mjs")).clearMarkNudge?.(meta.actorUuid); } catch (e) { /* no canvas */ }
  };
  el.querySelector('[data-trig-act="skip"]')?.addEventListener("click", ev => {
    ev.preventDefault();
    settle("skipped");
  });
  // v0.0.613 (I7): the Use button, in the foot or in the text (the enriched @Use is an a[data-twod12-inline="Use"]: the old ".twod12-use" matched nothing,
  // so the card never settled on a use)
  el.querySelectorAll('.cc-trigger-actions a.twod12-use, .cc-trigger-actions button.twod12-use, a[data-twod12-inline="Use"]').forEach(b => b.addEventListener("click", () => {
    setTimeout(() => settle("used", `${escHtml(meta.title)} (${escHtml(meta.cost || "0 AP")})`), 150);
  }));
}

