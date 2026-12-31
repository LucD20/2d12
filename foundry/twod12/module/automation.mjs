// General automation (v0.0.186, pack C-a): what an Effect's or a passive's settings can say beyond "boons, damage, Defense".
// Lucas's rule: a card is automated with settings anyone can see and edit on the item, never with code that tests its name.
//   Once per round: a Boons and Banes or a Bonus Damage setting counts only for the first matching Action of each turn-cycle
//     (from the start of the creature's turn to the start of its next one; for "against this creature", the turn-cycle of the creature that has it).
//   Only against my marked target: the creature an Action with "Marks the target" marked (Mark Quarry). The mark is the actor flag twod12.quarry.
//   Ignore a Bane: a Bane rule that matching Actions don't take (one range Bane less; the Engaged Banes).
//   Rally Points: each Rally Point heals more, for the creature and its allies within N squares.
import { giveFx, holdRule } from "./byhand.mjs";   // v0.1.52
import { conditionsAuto, turnsAuto } from "./autolevel.mjs";
import { onceKey, onceOf, onceOk, stampOnce, writeOnce } from "./once.mjs";   // v0.1.8: one place for every "once"
import { turnAt } from "./places.mjs";   // v0.1.21: the turn, whatever its index in the order now
export { onceKey, onceBlocked, onceTargets, markOnce, ownIndex } from "./once.mjs";
import { oneAtATime, deleteEffects } from "./util.mjs";
import { MOMENT_PAIRS, asksEach, hitBack, grantedValue, capValue } from "./fxrules.mjs";
import { resolve, valuesOf } from "./formula.mjs";
import { effectRules, spendableIds, rulesOfType, shortName, flagOf, rollFacts, forTarget, againstFacts, ruleHolds, sameKey, effectOriginActor, momentFacts, triggerTest, hostFacts, diceOf } from "./rulequery.mjs";
const F = "twod12";

/* ------------------------------------------------------------------ once per round */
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
/**
 * v0.0.323 (PACK EFFECT-SHEET, "Next one only"): these rules ("effectId|ruleId") were used: each is spent on its effect (greyed in the editor, never offered
 * again), and the effect ends when every rule that can be spent is spent (rulequery.mjs spendableIds). Only an owner writes it (else the GM, damage.mjs).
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
// v0.0.750 (stage 5): a `rolls` rule's ignores { lowCover, mediumCover, highCover, oneCoverLevel, rangeBanes: one | far | all, engagedBane, engagedTargetBane, flankingBoon (on Rolls against them),
// conditions }, and raisesOwnCover
const ignMatchesRule = (r, rule) => {
  const ign = r.ignores ?? {};
  if (rule === "rangeBane") return !!ign.rangeBanes;
  if (rule === "engagedSelf") return !!ign.engagedBane;
  if (rule === "engagedTarget") return !!ign.engagedTargetBane;
  if (rule === "coverLower") return !!ign.oneCoverLevel;
  if (rule === "coverHigher") return !!r.raisesOwnCover;
  return (ign.conditions ?? []).includes(rule);
};
const listOfTargets = t => (Array.isArray(t) ? t : [t]).filter(Boolean);
/** The facts an "ignore" rule is read over: the roll's set (rollsource.mjs rollTraits, or the Action's traits) and whom it is against. */
const ignoreFacts = (actor, traits, target, opts = {}) => rollFacts(actor, traits, { ...opts, targets: listOfTargets(target).map(t => t.uuid).filter(Boolean) });
/** A rule's roll and target terms over the roll's facts. v0.1.3 (R10, C6): target: the creature the roll is against, or several (what is ignored is one Bane
 *  of the roll they share, so the rule must hold for each); none: a term about the target closes the rule. */
export const ignoreHolds = (r, e, facts, target = null) => { const ts = listOfTargets(target); return (ts.length ? ts : [null]).every(t => ruleHolds(r, t ? forTarget(facts, t) : facts, e, ["roll", "target"])); };

/** The names of what lets this creature ignore a Bane rule for an Action with these traits ([] when nothing does). target: ignoreHolds'; roll: what else
 *  the reader knows of it (eventOf: ap). */
export function ignoredBy(actor, rule, traits, target = null, roll = {}) {
  const out = [], seen = new Set();
  out.all = false; out.one = false;   // v0.0.323 (PACK EFFECT-SHEET): one of them ignores ALL the range Banes
  let facts = null;
  for (const { rule: r, effect: e } of rulesOfType(actor, "rolls")) {
    if (r.whoseRolls !== "theirs" || !ignMatchesRule(r, rule)) continue;
    if (!ignoreHolds(r, e, facts ??= ignoreFacts(actor, traits, target, roll), target)) continue;
    if (!seen.has(e)) { seen.add(e); out.push(shortName(e.name)); }
    if (rule === "rangeBane") { if (r.ignores.rangeBanes === "all") out.all = true; if (r.ignores.rangeBanes === "one") out.one = true; }
  }
  return out;
}
/** Pure: the range Banes left in a band (distance.mjs rangeBand) with what ignores them: all of them; one ("one"); the far range's alone ("far": the maximum range keeps its 2). */
export const rangeBanesLeft = (band, less) => (!band?.banes || band.out ? 0 : less?.all ? 0 : Math.max(0, band.banes - (less?.one || (less?.length && band.band === 1) ? 1 : 0)));

/**
 * v0.0.863 (Lucas, 2026-12-18, "Build E1 to E3"; Mind Needle's Strained line: "the target's Cover against your allies' Actions is reduced by 1 level"):
 * the names of the target's own Effects that lower its Cover by one level against this roller (a `rolls` rule whoseRolls "againstThem" with
 * ignores.oneCoverLevel, its `when` read on the roll against the bearer: rulequery.mjs againstFacts).
 */
export const coverLoweredOn = (bearer, roller, traits) => ignoredAgainst(bearer, roller, traits, "oneCoverLevel");
/** v0.1.22 (the audit, F2-001; book, Chapter 15): the names of the target's own Effects that give this roller no Boon from flanking it (ignores.flankingBoon). */
export const flankDeniedOn = (bearer, roller, traits) => ignoredAgainst(bearer, roller, traits, "flankingBoon");
function ignoredAgainst(bearer, roller, traits, key) {
  const out = [], seen = new Set();
  if (!bearer) return out;
  let facts = null;
  for (const { rule: r, effect: e } of rulesOfType(bearer, "rolls", { target: roller })) {
    if (r.whoseRolls !== "againstThem" || !r.ignores?.[key]) continue;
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

/* ------------------------------------------------------------------ v0.1.3 (the Effects review, R31): "at a moment, do this" */
/**
 * THE CONTRACT of a moment's reader: the function that runs a creature's rules when something happens (an `atMoment` rule).
 * It has these parts, and does the rest itself (the chat line):
 *   1. it says what happened: rulequery.mjs momentFacts(moment, { who, the targets, the Action, the damage... }). A fact it doesn't say is unknown,
 *      and closes the rule that asks for it: say all you have in hand;
 *   2. momentRules: the creature's rules that run now;
 *   3. once.mjs onceOk, stampOnce, writeOnce: "once a turn", "once an encounter";
 *   4. giveFromRule: the rule's Effect, with its value.
 * Only the pairs of fxrules.mjs MOMENT_PAIRS (a moment and what is done at it) run: a new one is a line there and its reader.
 */
/** What a rule does at its moment ("": nothing to run yet: no Effect or Action picked, a message with no text). */
const doesOf = r => ((r.does === "givesEffect" && !r.effect?.uuid) || (r.does === "offersAction" && !r.action?.name) || (r.does === "postsMessage" && !String(r.message?.text ?? "").trim()) ? "" : r.does);
/**
 * Pure: the rules of `bearer` that do `does` at `moment` and whose whole `when` holds over mf (momentFacts), read once for each target. Each is
 * rulesOfType's entry, with `targets`: the ones it holds for, as the reader gave them ([] when the moment names none). mayFire: what isn't known yet
 * counts as holding (the roll window, before the roll). A rule with `anyTarget` ("if one of the targets is...") that holds for one is about them all.
 */
export function momentRules(bearer, moment, does, mf, { mayFire = false } = {}) {
  if (!bearer || !MOMENT_PAIRS[moment]?.includes(does)) return [];
  const runs = (x, targets) => { const a = triggerTest(x.rule.when, { facts: hostFacts(mf.facts, x.effect, x.rule), targets }).answer; return a === "holds" || (mayFire && a === "unknown"); };
  return rulesOfType(bearer, "atMoment").filter(x => x.rule.moment === moment && doesOf(x.rule) === does)
    .map(x => ({ ...x, targets: mf.targets.filter(t => runs(x, [t])).map(partyOfView) }))
    .filter(x => (mf.targets.length ? x.targets.length : runs(x, []))).map(x => (x.rule.anyTarget ? { ...x, targets: mf.targets.map(partyOfView) } : x));
}
const partyOfView = t => t.party ?? { actor: t.actor };
/** Pure (v0.1.8; Lucas, the Effects review, 21; book, Chapter 1, Several Targets): how many times a rule does what it says: once for each target that
 *  fits when it asks something of its targets, else once. x: a momentRules entry. */
export const timesOf = x => (asksEach(x.rule) && !x.rule.anyTarget ? Math.max(1, x.targets.length) : 1);
/** Pure: the value a rule gives its Effect on a creature that has `now` of it (0: it doesn't have it); undefined: the rule says none, or the Effect has none. */
export const valueFromRule = (rule, fx, to, now = 0) => (rule.effectValue && fx?.system?.hasValue ? capValue(grantedValue(rule, now, { level: to?.system?.level }), fx.system.maxValue) : undefined);   // v0.0.616: the Effect's own cap too
/**
 * Gives a rule's Effect to a creature its user owns (another's: effects.mjs applyEffects, with valueFromRule). A rule that says a value: the one it
 * has is set to it, and keeps its duration; renew: it is put on again with it, and its duration starts again. A rule that says none: put on again,
 * as any Effect. over, extra: createEffect's (over.aim: the one it has against that creature). Returns { changed, value, raised, was }: raised, the
 * Effect it had, when only its value was set, from `was`.
 */
export async function giveFromRule(rule, fx, to, origin, { renew = false, over = null, extra = {} } = {}) {
  const { createEffect, setValued } = await import("./effects.mjs");
  const have = [...(to.effects ?? [])].find(x => !x.disabled && flagOf(x, "effectUuid") === fx.uuid && (!over?.aim || ["", over.aim].includes(flagOf(x, "aimUuid") ?? ""))) ?? null;
  const now = have ? Math.max(0, Math.trunc(Number(flagOf(have, "value"))) || 0) : 0, value = valueFromRule(rule, fx, to, now), changed = !have || (value !== undefined && value !== now);
  const set = !!have && value !== undefined && !renew;
  if (!set) await createEffect(to, fx, origin, value === undefined ? over : { ...over, value }, extra);
  else if (changed) await setValued(have, value);
  return { changed, value, raised: set && changed ? have : null, was: now };
}

/** A creature gives itself a rule's Effect, `times` times (a raise adds up). A rule that says no value: an Effect that always has one is at least 1. */
export async function giveOwn(rule, fx, to, origin, times = 1) {
  const r = rule.effectValue || fx.system?.valueOptional ? rule : { ...rule, effectValue: { how: "raiseTo", amount: 1 } };
  let out = null;
  for (let k = 0; k < Math.max(1, times); k++) { const got = await giveFromRule(r, fx, to, origin); out = out ? { ...got, changed: out.changed || got.changed } : got; }
  return out;
}
/** The chat's line of an Effect a rule gave: "<b>Source</b>: <b>Name</b> has <b>Effect 1</b> (after Fire Bolt)." */
export async function gainLine(actor, e, fx, value, why, name = actor.name) {
  try {
    const { sysLine } = await import("./sysmsg.mjs"), src = shortName(e.name);
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-circle-plus", `${src && src !== fx.name ? `<b>${escHtml(src)}</b>: ` : ""}<b>${escHtml(name)}</b> has <b>${escHtml(fx.name)}${value !== undefined ? ` ${value}` : ""}</b> (${escHtml(why)}).`, "fxm") });
  } catch (err) { console.warn("twod12 | an Effect's line", err); }
}

/* ------------------------------------------------------------------ v0.0.187: an Effect each turn */
/** v0.0.750 (stage 5): does a rule ask for an Escalation (a passive's rung: passives.mjs adds the term when it reads it)? */
export const escalationRung = r => Math.max(0, ...(r?.when ?? []).map(t => (Array.isArray(t?.atLeast) && t.atLeast[0] === "self:escalation" ? Number(t.atLeast[1]) || 0 : 0)));
/** The creature's rules that give an Effect when its turn starts, or when an encounter does. */
const startRules = (actor, moment, does = "givesEffect") => momentRules(actor, moment, does, momentFacts(moment, { self: actor, user: { actor } }));
/** Gives the creature the Effect of each of those rules, its duration started again (giveFromRule). Returns the uuids of what it gave. */
async function giveAtStart(actor, rules, { origin = {}, extra = {}, hold = false } = {}) {
  const { originInfo } = await import("./effects.mjs"), given = [];
  for (const { rule, effect } of rules) {
    const fx = await fromUuid(rule.effect.uuid);
    if (fx?.type !== "effect") continue;
    if (hold || !conditionsAuto()) await holdRule(rule, fx, actor, { ...originInfo(actor.uuid), ...origin }, { e: effect, opts: { renew: true, extra } });
    else await giveFromRule(rule, fx, actor, { ...originInfo(actor.uuid), ...origin }, { renew: true, extra });
    given.push(rule.effect.uuid);
  }
  return given;
}
const TURN_START = { origin: { escalation: true }, extra: { turnStart: true } };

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
  const given = await giveAtStart(actor, startRules(actor, "turnStart"), { ...TURN_START, hold: !turnsAuto() });
  // v0.0.194: when each was given (the Escalation block reads it: given this turn-cycle and gone = "Used"; still there = "Ready").
  const c = globalThis.game?.combat;
  if (given.length && c?.started && actor.isOwner) {
    const at = foundry.utils.deepClone(actor.getFlag(F, "tsGiven") ?? {});
    for (const u of given) at[tsKey(u)] = [c.round, turnAt(c)];
    await actor.setFlag(F, "tsGiven", at);
  }
  return given.length;
}
/**
 * v0.0.249 (Lucas): a rung Passive's effect comes as soon as the Escalation reaches its rung, not only at the start of the creature's turn:
 * the "Effect each turn" settings whose minimum is met now and whose Effect the creature doesn't carry yet are given (in an encounter only).
 */
export async function applyReachedEffects(actor) { return oneAtATime(actor, () => reachedEffects(actor)); }
async function reachedEffects(actor) {
  if (!actor || !globalThis.game?.combat?.started) return 0;
  const lacks = u => !actor.effects.some(x => x.getFlag(F, "effectUuid") === u), rules = startRules(actor, "turnStart").filter(x => escalationRung(x.rule) > 0);
  let n = 0;
  for (const x of rules) if (lacks(x.rule.effect.uuid)) n += (await giveAtStart(actor, [x], TURN_START)).length;   // one at a time: two rules may give one Effect
  return n;
}
export const tsKey = uuid => String(uuid).replace(/\./g, "_");
/** v0.0.323 (PACK EFFECT-SHEET): "Grants: an Effect, at the start of each encounter": given when the encounter starts (the active GM). */
export async function applyEncounterStartEffects(actor) { return actor ? (await giveAtStart(actor, startRules(actor, "encounterStart"))).length : 0; }
/* ------------------------------------------------------------------ v0.0.612: "After it uses an Action" (Sorcerer S31) */
/**
 * The creature's own rules that do `does` after it uses an Action. item: the Action; use: what else is known of the use, as rulequery.mjs useFactsOf
 * reads it ({ traits, paid, released, moved, ap, weapon, reaction... }). on (v0.1.8): its targets, [{ actor, uuid, name, side, distance }], each asked by itself.
 */
export const afterUseRules = (actor, item, does, { on = [], ...use } = {}) => momentRules(actor, "actionUse", does, momentFacts("actionUse", { self: actor, user: { actor }, targets: on, action: { item, ...use }, weapon: use.weapon }));
/**
 * An Action was used (actions.mjs useAction; the user who used it): every active `moment` rule "after it uses an Action" that the use answers
 * (afterUseRules) runs its "Grant Effect": the creature gains the Effect; one with a value is set or raised (giveFromRule), at most its cap.
 * "Once a turn": the first answering use of the turn in progress counts, even when the value is already at its most; outside an encounter such a
 * rule waits (there is no turn). ap: what the use cost. released: a release went into this Action (blood.mjs): a rule with "not when a release went
 * into it" doesn't answer, and its once-a-turn isn't spent. Returns [{ name, value }] for what changed.
 */
export async function applyAfterActionMoments(actor, item, ap = 0, { released = false, combat = globalThis.game?.combat, ...use } = {}) {
  if (!actor || !item) return [];
  const hits = afterUseRules(actor, item, "givesEffect", { ...use, released, paid: ap });
  if (!hits.length) return [];
  const { originInfo } = await import("./effects.mjs"), once = {}, out = [];
  for (const x of hits) {
    const { rule: r, effect: e, index } = x;
    const key = onceKey(e, "a", index);
    if (once[key] || !onceOk(r, actor, key, { combat })) continue;
    stampOnce(r, actor, once, key, { combat });
    let fx = null; try { fx = await fromUuid(r.effect.uuid); } catch (err) { fx = null; }
    if (fx?.type !== "effect") continue;
    if (r.givesTo === "target") {   // v0.1.8: each target it holds for gains it
      for (const t of x.targets) { const value = valueFromRule(r, fx, t.actor); if (!await giveFx([fx.uuid], [t.uuid ?? t.actor.uuid], originInfo(actor.uuid), { toTarget: true, ...(value === undefined ? {} : { value }) }, { lead: `<b>${escHtml(shortName(e.name))}</b>:` })) continue; out.push({ name: fx.name, value, to: t.name ?? t.actor.name }); await gainLine(actor, e, fx, value, `after ${item.name}`, t.name ?? t.actor.name); }
      continue;
    }
    if (!conditionsAuto()) { await holdRule(r, fx, actor, originInfo(actor.uuid), { times: r.effectValue?.how === "raiseBy" ? timesOf(x) : 1, why: `after ${item.name}`, e }); continue; }
    const got = await giveOwn(r, fx, actor, originInfo(actor.uuid), r.effectValue?.how === "raiseBy" ? timesOf(x) : 1);
    if (!got.changed) continue;
    out.push({ name: fx.name, value: got.value });
    await gainLine(actor, e, fx, got.value, `after ${item.name}`);
  }
  if (actor.isOwner) await writeOnce(actor, once);
  return out;
}

/** v0.1.35: the bearer's own rules that raise its Escalation after an Action (once an encounter: escalation.mjs). use: afterUseRules'; asked as the Action is
 *  used, and again as its results land, with the enemies it affected (affected.mjs). Returns the new Escalation, or null. */
export async function raiseAfterUse(actor, item, use = {}, { combat = globalThis.game?.combat } = {}) {
  if (!actor || !item || !combat?.started) return null;
  return raiseBy(actor, afterUseRules(actor, item, "raisesEscalation", use), combat);
}
/** v0.1.35: the bearer's own rules that raise its Escalation at its Action's roll. targets: [{ actor, tier, crit, side, distance }], each with its own Tier
 *  (a [Save] Action's: the Tier of that creature's Save). Pure: the rules that hold. */
export const ownRollRaises = (actor, item, targets, use = {}) => {
  const list = (targets ?? []).filter(t => t?.actor && t.actor.uuid !== actor?.uuid && Number(t.tier) > 0);
  return !actor || !list.length ? [] : momentRules(actor, "actionRoll", "raisesEscalation", momentFacts("actionRoll", { self: actor, user: { actor }, targets: list, action: { item, ...use }, weapon: use.weapon })).filter(x => (x.rule.when ?? []).includes("user:is:self"));
};
export async function raiseAtOwnRoll(actor, item, targets, use = {}, { combat = globalThis.game?.combat } = {}) {
  return combat?.started ? raiseBy(actor, ownRollRaises(actor, item, targets, use), combat) : null;
}
async function raiseBy(actor, hits, combat) {
  if (!hits.length) return null;
  return (await import("./escalation.mjs")).raiseEscalation(actor, "hook", { combat, label: shortName(hits[0].effect?.name ?? "") });
}

/**
 * v0.0.971 (Lucas, 2026-12-24: "When this Action rolls: Tier 1 or 2: Give -> Effect to Target: tokenid"; Follow-Through): the roller's own `atMoment`
 * actionRoll rules that give an Effect. Pure: each rule with the targets it holds for, its `when` read once for each (its own Tier and Critical).
 * targets: [{ actor, side, distance, tier, crit, ... }]; use: the Action, as rulequery.mjs useFactsOf reads it ({ item, traits, ap, weapon... }).
 */
export function rollMomentHits(actor, targets, use = {}) {
  const list = (targets ?? []).filter(t => t?.actor && Number(t.tier) > 0);
  if (!actor || !list.length) return [];
  return momentRules(actor, "actionRoll", "givesEffect", momentFacts("actionRoll", { self: actor, user: { actor }, targets: list, action: use, weapon: use.weapon })).filter(x => (x.rule.when ?? []).includes("user:is:self"));
}
/** What a roll gave is taken back when its card is retargeted: the Effects it put on go, the ones it only raised get their value back. */
async function takeBackRoll(actor, msgId) {
  const { setValued } = await import("./effects.mjs");
  const holders = new Map([[actor.uuid, actor], ...(globalThis.canvas?.tokens?.placeables ?? []).filter(t => t.actor).map(t => [t.actor.uuid, t.actor])]);
  for (const a of holders.values()) {
    if (!a.isOwner) continue;
    const list = [...(a.effects ?? [])], ids = list.filter(e => flagOf(e, "fromRoll") === msgId).map(e => e.id);
    if (ids.length) await deleteEffects(a, ids);
    for (const e of list.filter(e => flagOf(e, "raisedAtRoll")?.msg === msgId && !ids.includes(e.id))) { await setValued(e, flagOf(e, "raisedAtRoll").was); await e.unsetFlag(F, "raisedAtRoll"); }
  }
}
/**
 * Gives what those rules give, once the Action's card is out and its own use has ended what it ends (actions.mjs useAction). givesTo "target": each
 * creature the rule holds for; none: the roller, once, `against` "target" storing the creature (aimUuid; several: the player picks one). Once a turn
 * is kept with the card (once.mjs, its msg), so a retarget of that card (again) takes back what it gave and reads the new Tiers. use: what is
 * known of the roll beside the item (useFactsOf's), causeTraits: the traits the Effect's cause keeps (else the use's). Returns what it gave:
 * [{ name, value, to, against }].
 */
export async function applyRollMoments(actor, item, targets, { msg = null, extraRounds = {}, again = false, combat = globalThis.game?.combat, causeTraits = null, ...use } = {}) {
  if (!actor || !item) return [];
  const { originInfo } = await import("./effects.mjs");
  const msgId = msg?.id ?? "";
  const back = {};   // v0.1.8: what this card's roll had used, given back
  if (again && msgId) {
    await takeBackRoll(actor, msgId);
    for (const [k, v] of Object.entries(onceOf(actor))) if (v?.msg === msgId) back[k] = null;   // null, not gone: a flag's update merges
  }
  const out = [], kept = { ...onceOf(actor), ...back }, now = {}, asked = new Map();   // asked (v0.1.35): two rules with the same terms are about the same creature (Follow-Through, Battle Rhythm): asked once
  for (const x of rollMomentHits(actor, targets, { item, ...use })) {
    const { rule: r, effect: e, index, targets: on } = x;
    const key = onceKey(e, "r", index);
    if (!onceOk(r, actor, key, { combat, kept: { ...kept, ...now } })) continue;   // as an actionUse rule: with no turn, "once a turn" waits
    let fx = null; try { fx = await fromUuid(r.effect.uuid); } catch (err) { fx = null; }
    if (fx?.type !== "effect") continue;
    const from = t => ({ ...originInfo(actor.uuid), ...extraRounds, cause: { actionName: item.name, ap: use.ap ?? use.paid ?? 0, traits: [...(causeTraits ?? use.traits ?? [])], tier: t.tier } });
    if (r.givesTo === "target") {
      for (const t of on) { const value = valueFromRule(r, fx, t.actor); if (!await giveFx([fx.uuid], [t.uuid ?? t.actor.uuid], from(t), { toTarget: true, fromRoll: msgId, ...(value === undefined ? {} : { value }) }, { msg, lead: `<b>${escHtml(shortName(e.name))}</b>:` })) continue; out.push({ name: fx.name, value, to: t.name, against: "" }); }
    } else {
      let one = on[0];
      const same = JSON.stringify([r.when ?? [], on.map(t => t.actor.uuid)]);
      if (r.against && on.length > 1 && asked.has(same)) one = asked.get(same);
      else if (r.against && on.length > 1) {
        const { pickTarget } = await import("./pickbar.mjs"), gives = shortName(fx.name), by = shortName(e.name);   // v0.0.987: in the HUD
        one = await pickTarget(on.map(t => ({ ...t, uuid: t.uuid ?? t.actor.uuid, actorUuid: t.actor.uuid })), { name: by, text: gives === by ? "Against which target?" : `${gives} against which target?` });
        if (!one) continue;
      }
      let got = null;
      if (!conditionsAuto()) { await holdRule(r, fx, actor, from(one), { msg, e, opts: { over: { ...(r.against ? { aim: one.actor.uuid } : {}), fromRoll: msgId } } }); stampOnce(r, actor, now, key, { combat, msg: msgId }); continue; }
      for (let k = 0; k < (!r.against && r.effectValue?.how === "raiseBy" ? timesOf(x) : 1); k++) {   // v0.1.8: a raise adds up, once for each target that fits
        const g = await giveFromRule(r, fx, actor, from(one), { over: { ...(r.against ? { aim: one.actor.uuid } : {}), fromRoll: msgId } });
        if (g.raised && msgId && flagOf(g.raised, "raisedAtRoll")?.msg !== msgId) await g.raised.setFlag(F, "raisedAtRoll", { msg: msgId, was: g.was });
        got = { ...g, changed: g.changed || !!got?.changed };
      }
      if (got.changed || got.value === undefined) out.push({ name: fx.name, value: got.value, to: "", against: r.against ? one.name : "" });
    }
    stampOnce(r, actor, now, key, { combat, msg: msgId });
  }
  if (actor.isOwner) await writeOnce(actor, { ...back, ...now });
  return out;
}

/**
 * v0.0.788 (Lucas, "Approve all"; Heat Shimmer): the actionUse moment's damage. Once the Action is used (actions.mjs useAction, after its card),
 * each active `atMoment` actionUse rule with does "damage" that answers the use (afterUseRules: its `when`, action:moved-user given by
 * actions.mjs movesUser) deals its damage to the user on the damage path every indirect damage takes (ccdamage.mjs postRuleDamage), from its Effect's origin with the traits of what gave it (its cause). "Once a turn" as the Effect's gain. Returns how many.
 */
export async function applyAfterActionDamage(actor, item, ap = 0, { released = false, combat = globalThis.game?.combat, ...use } = {}) {
  if (!actor || !item) return 0;
  return dealHits(actor, afterUseRules(actor, item, "damage", { ...use, released, paid: ap }), () => actor, e => `${shortName(e.name)}: after ${item.name}`, combat);
}
/** Rolls the damage of these rules of a creature (momentRules entries; "once" kept), each on onOf(rule), dealt by the rule's origin (none: the bearer). Returns how many. */
async function dealHits(actor, hits, onOf, titleOf, combat) {
  const once = {};
  let n = 0;
  // the use is written before the damage is rolled (v0.1.70: two misses at the same moment dealt it twice), and taken back when nothing is rolled
  const take = (r, key) => oneAtATime(`${actor.uuid}~deal`, async () => {
    if (once[key] || !onceOk(r, actor, key, { combat })) return false;
    stampOnce(r, actor, once, key, { combat });
    if (once[key] && actor.isOwner) await writeOnce(actor, { [key]: once[key] });
    return true;
  });
  const giveBack = async key => { if (once[key]) { delete once[key]; if (actor.isOwner) await writeOnce(actor, { [key]: null }); } };
  for (const x of hits.filter(x => String(x.rule.dice ?? "").trim())) for (let k = 0; k < timesOf(x); k++) {   // v0.1.8: once for each target that fits
    const { rule: r, effect: e, index } = x, key = onceKey(e, "d", index);
    if (!await take(r, key)) continue;
    try {
      const { postRuleDamage } = await import("./ccdamage.mjs");
      if (!await postRuleDamage(onOf(r), { dice: diceOf(r.dice, { actor, effect: e }), pool: r.pool, subtype: r.subtype, by: effectOriginActor(e) ?? actor, title: titleOf(e), originUuid: e.origin ?? "", traits: flagOf(e, "cause")?.traits ?? [] })) { await giveBack(key); continue; }
      n++;
    } catch (err) { await giveBack(key); console.warn("twod12 | a rule's damage", err); }
  }
  return n;
}

/**
 * Pure (v0.0.703; v0.1.70: any `does`): the `atMoment` actionRoll rules of a creature that answer an Action's roll against it, not yet used (Swing and a
 * Miss: an enemy's [Strike] gets a Tier 1 against it). roll: { user (the Action's user), side, distance (the user seen from the target: states.mjs
 * seenBy), tier, crit, use (the Action: rulequery.mjs useFactsOf's) }.
 */
export function rollAgainstRules(bearer, does, { user = null, side = null, distance = null, tier = 0, crit, use = {} } = {}, combat = globalThis.game?.combat) {
  if (!bearer) return [];
  const mf = momentFacts("actionRoll", { self: bearer, user: user ? { actor: user, side, distance } : null, targets: [{ actor: bearer, tier: Number(tier) || null, crit }], action: use, weapon: use.weapon });
  return momentRules(bearer, "actionRoll", does, mf).map(x => ({ ...x, key: onceKey(x.effect, "d", x.index) })).filter(x => onceOk(x.rule, bearer, x.key, { combat }));
}
/**
 * v0.1.70: a creature's own rules answer a roll against it: its Escalation rises first, then its damage is rolled, with the new one (book, Swing and a
 * Miss). At 6 the raise does nothing and isn't used up; the damage has its own "once". A creature its user doesn't own: the GM does both, in that order.
 */
export async function answerRoll(bearer, user, roll, combat = globalThis.game?.combat) {
  const { escUsed, escalationOf, ESC_MAX } = await import("./escalation.mjs"), now = escalationOf(bearer);
  const raise = now === null || now >= ESC_MAX || escUsed(bearer, "hook", combat) ? [] : rollAgainstRules(bearer, "raisesEscalation", { ...roll, user }, combat), hits = rollAgainstRules(bearer, "damage", { ...roll, user }, combat);
  if (!raise.length && !hits.length) return;
  const label = raise.length ? `${bearer.name}: ${raise[0].effect?.name ?? "a roll against it"}` : "", keys = hits.map(x => x.key);
  if (bearer.isOwner === false) return void globalThis.game?.socket?.emit("system.twod12", { type: "answerRoll", actorUuid: bearer.uuid, userUuid: user.uuid, label, keys });
  return answerNow(bearer, user, { label, keys }, combat);
}
/** The same on the client that writes it (damage.mjs: the GM, for a player's roll): the rules are read again from the creature, by their keys. */
export async function answerNow(bearer, user, { label = "", keys = [] } = {}, combat = globalThis.game?.combat) {
  if (label) await (await import("./escalation.mjs")).raiseEscalation(bearer, "hook", { combat, label });
  const hits = rulesOfType(bearer, "atMoment").filter(x => hitBack(x.rule) && keys.includes(onceKey(x.effect, "d", x.index))).map(x => ({ ...x, targets: [] }));
  return dealHits(bearer, hits, r => (r.givesTo === "user" ? user : bearer), e => shortName(e.name), combat);
}

export { endsWithEncounter } from "./rulequery.mjs";   // v0.1.3: one answer (this file had its own, which never read "stays after the encounter")
/* ------------------------------------------------------------------ v0.0.207: Chat message */
const START = { encounter: "encounterStart", enc: "encounterStart", turn: "turnStart" };
const TO_OLD = { ownersAndGm: "owners", everyone: "all" };   // the chat's recipients (messageHtml's callers)
/** One rule's message or offer (a momentRules entry), as postMessages and the start stack read it: { when, source, text, action, ap, reaction, to, ask }. */
export const messageOf = ({ rule: r, effect: e }, when) => (r.does === "offersAction"
  ? { when, to: "owners", text: "", action: r.action.name, ap: Number(r.apCost) || 0, reaction: !!r.asReaction, source: shortName(e.name), ask: true }
  : { when, to: TO_OLD[r.message.to] ?? "owners", text: r.message.text, action: "", ap: 0, reaction: false, source: shortName(e.name) });
/** What a creature's rules say at its turn's start ("turn") or the encounter's ("encounter"): their messages, then the Actions they offer (v0.1.8: `atMoment`). */
export const messagesFor = (actor, when) => (START[when] ? ["postsMessage", "offersAction"].flatMap(does => startRules(actor, START[when], does)).map(x => messageOf(x, when)) : []);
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
  if (when === "state") return mark;   // v0.1.8: states.mjs says it ("Orc Warrior is Bloodied")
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
export async function postMessages(actor, when, opts = {}) {   // opts.list: the messages, when the caller has them (states.mjs)
  let list = opts.list ?? (actor ? messagesFor(actor, when) : []);
  if (!list.length) return 0;
  // v0.0.631 (playtest 25, I3: "Re-judge should also be in the situational tab"): as at the start of the encounter (startstack.mjs), an Action that
  // marks a creature offered when the creature it marked goes Down (Judge's 0R) is asked in its creature's Situational tab, not a chat card
  // v0.0.633 (I4 slice 2): a grant's Action (m.ask) is a question in the creature's Situational tab, at the start of its turn or when the creature it
  // marked goes Down (the start of the encounter's go through the start stack, startstack.mjs)
  if (when === "state" || when === "turn") {
    const { askAtStart } = await import("./encstart.mjs"), asked = [];
    list = list.filter(m => {
      const item = m.action ? actor.items?.find?.(i => i.type === "action" && i.name.toLowerCase() === String(m.action).trim().toLowerCase()) : null;
      if (item && m.ask) { if (!asked.some(x => x.item === item)) asked.push({ actor, item, ap: Number(m.ap) || 0, asR: m.ask ? !!m.reaction : null }); return false; }
      return true;
    });
    if (asked.length) { try { await askAtStart(game.combat, asked, { when: when === "turn" ? "turn" : "state", why: opts.said ?? "" }); } catch (e) { console.warn("twod12 | a moment's question", e); } }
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
    const triggerLine = triggerWhenLabel(when, { mark: opts.said ?? opts.mark ?? "" });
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

