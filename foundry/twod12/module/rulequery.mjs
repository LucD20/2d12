// Pack 2 (v0.0.606, Effects Unification): single pure runtime query layer over the ten rule types (`rules[]`, by `ruleType`),
// `ends` and `ifAppliedAgain`. Replaces legacy `appliedflags.mjs` fan-out across all runtime readers.
// Pure module (no Foundry globals required; tests load it directly).
import { TYPES, normRule, normRules, normEnds, normIfAppliedAgain, hoverCardText, plainText, whyNotWords, MOMENT_LIST, COVER_GIVEN_LEVEL, setOriginView, eotWord } from "./fxrules.mjs";
import { allEffects, isBaseSource, isGearSource, wornArmorOf } from "./passives.mjs";
import { effectOff, escalationOf, seesOrigin, isSpent, onSolidGround, mapGate } from "./escalation.mjs";
import { deleteEffects } from "./util.mjs";
import { resolve, diceText, valuesOf } from "./formula.mjs";
import { hasNamed } from "./refs.mjs";   // v0.0.614: only the effects still there
import { askedStretches, FactSet, slugOf, toSlug, toKey, testWhen, causeOf, givenBy, termClass, termSubjects, parseFact, actionSlugOf } from "./facts.mjs";   // v0.0.746 (the Effect redesign, stage 2): the fact builders below
import { TWOD12, parseSpellRanks, effectiveActionTraits, effectiveFrequency } from "./config.mjs";
import { BASIC_ACTIONS } from "./basic-data.mjs";
import { circleOf, actorMagicRanks } from "./magic.mjs";   // v0.1.37: action:circle
import { turnAt } from "./places.mjs";   // v0.1.21: the turn, whatever its index in the order now

const F = "twod12";

export const flagOf = (e, k) => e?.getFlag?.(F, k) ?? e?.flags?.[F]?.[k];
export const shortName = n => String(n ?? "").replace(/^\s*Effect:\s*/i, "");
export const effectValue = e => Math.max(1, Math.trunc(Number(flagOf(e, "value"))) || 1);
/**
 * v0.0.778 (the new Stacking; book, Chapter 2, Stacking: "the same effect doesn't stack"): which effect a source is, whoever gives it. Pure. An
 * applied Effect: its card's slug (flags.slug, P1; else its name's) with what tells two apart: its aim, its chosen type, a Lingering's subtype
 * ("stackSeparately": its own id, never the same). A passive: its host type and its item's slug (two of the same item count once). A built-in
 * source (Bulky, a category's rules): its id. v0.0.982: a card whose Tiers last differently has one Effect for each, named "(1 round)" and "(2
 * rounds)": they are one effect, so the length in the name isn't part of the key (Frays of Sleep on a Tier 1, then a Tier 2, took its damage off twice).
 */
export function sameKey(e) {
  if (!e) return "";
  if (e.builtIn) return `bi:${e.id}`;
  if (e.passive) return `it:${e.itemType ?? ""}:${slugOf(e.slug || shortName(e.name))}`;
  if (normIfAppliedAgain(flagOf(e, "ifAppliedAgain") ?? {}).stacking === "stackSeparately") return `id:${e.id}`;
  const name = String(flagOf(e, "baseName") ?? e.name ?? "").replace(/\s+\d+\s*$/, "");
  const bleed = flagOf(e, "bleed")?.sub ?? effectRules(e).find(r => r.ruleType === "atMoment" && r.moment === "turnEnd" && r.does === "damage" && String(r.dice ?? "").trim())?.subtype ?? "";
  const slug = String(flagOf(e, "slug") || slugOf(shortName(name))).replace(/-\d+-rounds?$/, "");
  if (!slug) return "";   // nameless (a stand-in): never the same as another
  // v0.0.957: Hindered and Hindered 2 are told apart (one halves, one reduces: neither covers the other)
  const plain = flagOf(e, "source")?.valueOptional && flagOf(e, "value") == null ? "|plain" : "";
  // v0.1.55: an Effect on the Action a Reaction answers can be shared by cards ("Thrown Off (Banes)": Eclipse, Mirror Flicker): each card's is its own effect
  const by = effectEnds(e)?.answeredActionOver ? `|by:${slugOf(flagOf(e, "cause")?.actionName ?? "")}` : "";
  return `fx:${slug}${by}|${flagOf(e, "aimUuid") ?? ""}|${flagOf(e, "chosenLabel") ?? ""}|${String(bleed).trim().toLowerCase()}${plain}`;
}
/** How long an instance still lasts, to break a tie between two of one effect (the one that ends last applies): none, an encounter, a Save: the longest. Pure. */
const endsAt = e => {
  if (e?.passive) return Infinity;
  const d = flagOf(e, "duration") ?? {};
  if (d.until === "rounds" || d.until === "fading") return Number(flagOf(e, "remaining") ?? d.rounds) || 1;
  if (eotWord(d.until)) return 0.5;
  return Infinity;
};
/**
 * v0.1.3 (book, Chapter 2, Stacking: "only the highest value applies"): the size of the number each rule of an effect gives where its amount is a
 * formula with a name ("2 + @origin.pow": two casters give two numbers); null for a rule with a plain number (its copies differ by their value
 * only), for dice, and for a Speed that is set or capped (a higher number isn't more of it). names: numberOf's.
 * v0.1.36 (Frays of Sleep: a Tier 2 copy ended the Tier 1 copy and its Bane): a rule that asks what gave it ("on a Tier 1") is 0 in a copy whose own
 * cause fails it, and 1 (or its number) in one whose cause holds, so a copy without it neither covers nor applies over the one that has it.
 */
export const effectNumbers = (rules, { value = 1, ...names } = {}) => (rules ?? []).map(r => {
  const asks = (r?.when ?? []).filter(t => { const s = termSubjects(t); return s.size === 1 && s.has("cause") && !JSON.stringify(t).includes("cause:valued"); });
  const gated = asks.length ? (testWhen(asks, rowFacts(names.cause ?? causeFlagOf(names.effect))).answer === "fails" ? 0 : 1) : null;
  if (gated === 0) return 0;
  if (typeof r?.amount !== "string" || !/[a-z]/i.test(r.amount) || r.countsAs === "setTo" || r.countsAs === "atMost") return gated;
  const n = numberOf(r.amount, { ...names, value, fallback: NaN });
  return Number.isFinite(n) ? Math.abs(n) * (r.timesValue ? value : 1) : gated;
});
/** v0.0.779 (the new Stacking): is instance a of an effect the one that applies over b? Its number is higher (effectNumbers; `index`: one rule's), else
 *  its value is, or it is equal and it ends later. actor: the bearer. */
function applies(a, b, actor = null, index = null) {
  const nums = e => { const rs = effectRules(e); return effectNumbers(index === null ? rs : [rs[index]], { actor, effect: e, value: effectValue(e) }); };
  const na = nums(a), nb = nums(b), i = na.findIndex((n, j) => n !== null && (nb[j] ?? null) !== null && n !== nb[j]);
  if (i >= 0) return na[i] > nb[i];
  return effectValue(a) > effectValue(b) || (effectValue(a) === effectValue(b) && endsAt(a) > endsAt(b));
}
/**
 * v0.1.5 (Lucas, the Effects review, 18; book, Chapter 2, Stacking: "an effect that names its origin counts once for each origin"): is this rule about
 * the creature that gave it, so that two origins' instances both hold ("no Reactions against its origin", "1 Bane against its origin")? A now term
 * ("while they see its origin") is already answered when the instances are compared, and a number (@origin.pow) is one number: those count once.
 */
export const aboutOrigin = r => (r?.ruleType === "limits" && (!!r.cantReactToOrigin || !!r.movement)) || (r?.ruleType === "coreBehavior" && r.behavior === "heldInReach")
  || (r?.when ?? []).some(t => termClass(t) !== "now" && /:origin"/.test(JSON.stringify(t)));
/** v0.1.5: for a reader that adds rules up: has this rule's effect already counted from another origin on this roll (`scope`: against this target)?
 *  `twin` (sameOnce) names the rules two origins' instances share. */
export function twinSeen() {
  const seen = new Set();
  return (x, scope = "") => { if (!x?.twin) return false; const k = `${x.twin}|${scope}`; if (seen.has(k)) return true; seen.add(k); return false; };
}
/** v0.0.779 (C14): of several instances of one effect, the one that applies (the first on a tie); null for none. */
export const appliesOf = (list, actor = null) => (list ?? []).reduce((b, e) => (!b || applies(e, b, actor) ? e : b), null);
/**
 * v0.0.779 (C15; Lucas, Q6): the applied Effects of a creature that don't apply because another instance of the same effect does: Map(id -> the
 * reason, "Vulnerable 2 applies"). The dock draws them off, the token shows one icon, the end-of-turn Save is rolled for the one that applies. Pure.
 */
export function shadowed(actor) {
  const out = new Map(), groups = new Map();
  for (const e of activeEntries(actor)) {
    if (e.passive) continue;
    const k = sameKey(e), at = k && effectRules(e).some(aboutOrigin) ? `${k}@${e.origin ?? ""}` : k;   // v0.1.5: one a creature
    if (k) groups.set(at, [...(groups.get(at) ?? []), e]);
  }
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    const b = appliesOf(list, actor);
    for (const e of list) if (e !== b) out.set(e.id, b.name === e.name ? `the other ${b.name} applies` : `${b.name} applies`);
  }
  return out;
}
/**
 * v0.0.778 (the new Stacking): "the same effect counts once". Among the active entries of one effect (sameKey) and one rule (its index on its
 * card: the copies share it), the instance with the highest number or value counts (applies; a tie: the one that ends last, then the first); the
 * others are dropped, or marked inactive with the reason (withInactive). A rule that holds on one instance only stays from it (only entries whose now
 * terms hold are compared). v0.1.3: a rule about its own weapon or its chosen Action (weapon:is:host, action:chosen:host) is one rule for each: a
 * roll is made with one of two identical daggers, so only one of the two holds. v0.1.5: a rule about its origin (aboutOrigin) is one for each origin:
 * both stay, marked `twin` with the higher first, and what adds rules up counts one of them on one roll (twinSeen). One Map pass.
 */
export function sameOnce(out, withInactive = false, actor = null) {
  const best = new Map(), twins = new Map();
  const hostOf = ({ rule, effect: e }) => { const h = e.hostWeaponId || e.hostChosenId; return h && /"(weapon:is|action:chosen):host"/.test(JSON.stringify(rule?.when ?? [])) ? h : ""; };
  out.forEach((x, i) => {
    const key = x.inactive ? "" : sameKey(x.effect);
    if (!key) { best.set(i, i); return; }
    const rule = `${key}#${x.index}#${hostOf(x)}`, k = !x.effect.passive && aboutOrigin(x.rule) ? `${rule}@${x.origin ?? ""}` : rule, b = best.get(k);
    if (k !== rule) twins.set(rule, (twins.get(rule) ?? new Set()).add(k));
    if (b === undefined) { best.set(k, i); return; }
    if (applies(x.effect, out[b].effect, actor, x.index)) best.set(k, i);
  });
  for (const [rule, ks] of twins) {
    if (ks.size < 2) continue;
    const at = [...ks].map(k => best.get(k)).sort((a, b) => a - b), byRank = at.map(i => out[i]).sort((a, b) => (applies(a.effect, b.effect, actor, a.index) ? -1 : applies(b.effect, a.effect, actor, a.index) ? 1 : 0));
    at.forEach((i, n) => { out[i] = { ...byRank[n], twin: rule }; });
  }
  if (best.size === out.length) return out;
  const keep = new Set(best.values()), res = [];
  out.forEach((x, i) => {
    if (x.inactive || keep.has(i)) res.push(x);
    else if (withInactive) res.push({ ...x, inactive: true, same: true, why: "the same effect counts once" });
  });
  return res;
}

/** The creature that gave an applied effect (its `origin` uuid), or null. Pure but for fromUuidSync when Foundry has it. */
export function effectOriginActor(e) {
  try { const d = e?.origin ? globalThis.fromUuidSync?.(e.origin) : null; return d?.documentName === "Actor" ? d : d?.actor ?? null; } catch (err) { return null; }
}
/** v0.0.750 (the Effect redesign, stage 5): what gave an applied Effect (effects.mjs createEffect, flags.twod12.cause): { originUuid, actionName, tier, ap, traits }; {} for a passive. */
export const causeFlagOf = e => { const c = flagOf(e, "cause"); return c && typeof c === "object" ? c : {}; };
/**
 * The names a rule's formula reads (formula.mjs resolve's scope). actor: the bearer (@target., @self. and bare names); origin: the creature that gave
 * it (default: the effect's origin, else the bearer); value: @value (default: the effect's value); cause: @cause.k (default: the effect's cause);
 * circle: @circle, how high a Circle this spell can try to Counter (v0.1.37: a Reaction's trigger alone; counter.mjs).
 */
export function formulaScope({ actor = null, effect = null, origin, value, cause, circle } = {}) {
  const me = valuesOf(actor), o = origin === undefined ? (effectOriginActor(effect) ?? actor) : (origin ?? actor);
  return { self: me, target: me, origin: o === actor ? me : valuesOf(o), value: value ?? (effect ? effectValue(effect) : 1), circle, cause: cause ?? causeFlagOf(effect), has: name => hasNamed(actor, name) };
}
/** The number a rule's formula gives (formulaScope's names), rounded toward 0; `fallback` when the formula can't be read. */
export function numberOf(formula, { round = "trunc", fallback = 0, ...names } = {}) {
  const r = resolve(String(formula ?? ""), formulaScope(names), { round, missing: "zero" });
  return r.ok ? r.value : fallback;
}
/**
 * v0.1.3 (H5): a rule's damage with its names as numbers, the dice kept ("(@value)d4" with Rage 3: "3d4"); what each name means is numberOf's, so
 * @target. is the bearer. [Mod], [W], [D] and [Boons] stay for who rolls it. A name that can't be read makes it "0"; a text with no name that this
 * reader doesn't know ("2d6kh1") goes to the roller as it is written.
 */
export function diceOf(dice, of = {}) {
  const src = String(dice ?? "").trim(), r = diceText(src, formulaScope(of), { marks: true });
  if (!r.ok) return src.includes("@") ? "0" : src;
  const n = resolve(r.value);   // no dice left in it ("1 + 3"): one number
  return src && n.ok ? String(n.value) : r.value;
}

/** Extract normalized rules from an Item's system data (an item without `rules` has none). */
export function itemRules(sys) {   // callers may pass the host type: every host reads the same `rules[]`
  return normRules(sys?.rules);
}

/** Extract normalized Ends from an Item's system data (none: nothing ends it). */
export const itemEnds = sys => normEnds(sys?.ends && typeof sys.ends === "object" ? sys.ends : {});

/** The normalized rules of an applied ActiveEffect or a passive source (normalized once for the stored array: Foundry replaces it on an update). */
const NORMED = new WeakMap();
export function effectRules(e) {
  if (!e) return [];
  if (Array.isArray(e.rules)) return e.rules;
  const r = flagOf(e, "rules");
  if (!Array.isArray(r)) return [];
  const hit = NORMED.get(r);
  if (hit && hit.n === r.length && hit.src.every((x, i) => x === r[i])) return hit.rules;
  const rules = normRules(r);
  NORMED.set(r, { n: r.length, src: [...r], rules });
  return rules;
}

/** The normalized Ends of an applied ActiveEffect. */
export function effectEnds(e) {
  const en = e ? flagOf(e, "ends") : null;
  return normEnds(en && typeof en === "object" ? en : {});
}

/** The normalized "if it's applied again" of an applied ActiveEffect. */
export const effectIfAppliedAgain = e => normIfAppliedAgain(flagOf(e, "ifAppliedAgain") ?? {});

/** The ids of the rules that are spent by their next roll (nextRollOnly). */
export const spendableIds = rules => [...new Set((rules ?? []).map(normRule).filter(r => r.ruleType === "rolls" && r.nextRollOnly && r.id).map(r => r.id))];

const RIDER_ON = rd => (rd.onCritical ? "crit" : rd.tiers.length === 3 ? "all" : rd.tiers.join() === "2,3" ? "t2" : rd.tiers.join() === "3" ? "t3" : rd.tiers.join() === "1,2,3" ? "t1" : rd.tiers.length ? `t${Math.min(...rd.tiers)}` : "");
/** The granted uses of an applied ActiveEffect (its `grants` rules that give an Action to use while it lasts). */
export function grantsFromRules(rules) {
  const out = [];
  for (const r of (rules ?? []).map(normRule)) {
    if (r.ruleType !== "grants" || !r.action || r.moment || r.actionAs !== "uses") continue;
    const spec = r.action.name || r.action.uuid;
    if (!spec) continue;
    const [a, b] = r.tierRiders ?? [];
    const n = r.useCount || 1;
    out.push({
      spec, count: n, left: n, ap: r.apCost || 0,
      boons: r.boonsAndBanes?.boons || 0, banes: r.boonsAndBanes?.banes || 0,
      distinct: !!r.distinctTargets, wait: !!r.askOnHud,
      ...(r.damageSubtype ? { sub: r.damageSubtype } : {}), ...(r.withCauseWeapon ? { causeWeapon: true } : {}),   // v0.0.880 (Hammer Then Beak)
      on: a ? RIDER_ON({ tiers: a.tiers ?? [], onCritical: a.onCritical }) : "", text: String(a?.text ?? "").trim(),
      on2: b ? RIDER_ON({ tiers: b.tiers ?? [], onCritical: b.onCritical }) : "", text2: String(b?.text ?? "").trim(),
      used: []
    });
  }
  return out;
}

/** The key of the turn in progress (null: no started combat). Pure. */
export const turnNowKey = combat => (combat?.started ? `${combat.id}:${combat.round}:${turnAt(combat)}` : null);
/** The creature's movement this turn (flag moveState, hooks.mjs): { moved (since its last [Strike]), left (its square) }; a state of another turn is none. */
export const moveStateNow = (ms, key) => ({ moved: !!key && ms?.key === key && !!ms.moved, left: !!key && ms?.key === key && !!ms.left });
/** All active sources (applied ActiveEffects + host-gated Item passives) for `actor`. */
export function activeEntries(actor, opts = {}) {
  const out = [];
  for (const e of allEffects(actor)) {
    if (e?.disabled || effectOff(actor, e)) continue;
    if (opts.baseOnly && !isGearSource(e) && !isBaseSource(e)) continue;
    if (opts.newAction && effectEnds(e)?.theyUseAction?.inProgress) continue;
    out.push(e);
  }
  return out;
}

/** A rule's origin's name for the words ("you don't see Ogre Chieftain now"); "" when it can't be read (no Foundry, a deleted creature). */
const originNameOf = uuid => { try { const d = uuid && globalThis.fromUuidSync?.(uuid); return d?.name ?? d?.actor?.name ?? ""; } catch { return ""; } };
/** The names a rule's words use on its own Effect: { originName, aimName }. */
export const namesOf = e => ({ originName: originNameOf(e?.origin) || "its origin", aimName: originNameOf(flagOf(e, "aimUuid")) });
/** Does a term (or a list) name its origin? */
const namesOrigin = t => JSON.stringify(t ?? null).includes("origin");
/** v0.1.3: a `stats` rule may ask the very fact its reader answers ("+1 Speed while it wears no armor" is read to find the material): the creatures
 *  whose material or Resistances are being read now. Asked again inside, the answer is their armor or their own line only, so it ends: the rules
 *  that ask the fact don't count toward it. */
const materialBusy = new Set(), resistBusy = new Map();
/**
 * v0.0.851 (Lucas, 2026-12-18, M2 and M3; book, Chapter 15, Armor Materials; Chapter 14, Natural Armor): the material a creature wears: its worn
 * armor's (PC or NPC), else a `stats` material rule's (Natural Armor: "a creature that wears no armor"), else "none". Read by the fact X:material.
 */
export function materialOf(actor) {
  if (!actor) return null;
  const { worn } = wornArmorOf(actor);
  if (worn) return worn.system?.material || "cloth";
  if (materialBusy.has(actor)) return "none";
  materialBusy.add(actor);
  try {
    const nat = rulesOfType(actor, "stats").find(x => x.rule.stat === "material" && x.rule.material);
    return nat ? nat.rule.material : "none";
  } finally { materialBusy.delete(actor); }
}
/**
 * v0.0.869 (E15, Heat Haze; book, Chapter 3, Cover: a creature in the way gives Low cover): the cover level a creature gives when it is in the way:
 * Low (1), or the highest of its `stats` coverGiven rules' coverLevel (Medium 2, High 3). Read by cover.mjs for each creature in the way.
 */
export function coverGivenBy(actor) {
  if (!actor) return 1;
  let lv = 1;
  for (const { rule: r } of rulesOfType(actor, "stats")) if (r.stat === "coverGiven") lv = Math.max(lv, COVER_GIVEN_LEVEL[r.coverLevel] ?? 1);
  return lv;
}
/**
 * v0.0.750 (the Effect redesign, stage 5): every active rule of `type` across `actor`'s applied Effects and item passives, with its `when`'s now
 * terms (self, origin, cause: final-spec 2.7) tested over the bearer's facts and its own Effect's (hostFacts). The roll's and the target's terms are
 * each reader's, at its point (testRule). A `when` that names its origin on an Effect with none is off (4.6 row 1); a term that can't be read
 * closes its rule (row 10). opts: target (its facts, for opts.classes that ask it), classes (default ["now"]), baseOnly, withInactive (the rules
 * the test drops come back marked, with the reason in the dictionary's words), movedSinceStrike / stayedThisTurn (the turn, as the roll dialog
 * has it), newAction (v0.0.951: for an Action about to start, without the Effects that end when it does: lastsThroughIt, in progress; bonus.mjs
 * endArmed). Returns [{ rule, effect, source, value, origin, isBase, index, cause }].
 */
export function rulesOfType(actor, type, opts = {}) {
  const out = [], classes = opts.classes ?? ["now"];
  let facts = null;
  const factsNow = () => (facts ??= gateFacts(actor, opts));
  const entries = activeEntries(actor, opts);
  const off = entries.some(e => e.drawback) ? drawbacksOff(entries, factsNow, opts.event ?? null) : null;
  for (const e of entries) {
    if (off?.has(e.drawback)) {   // v0.0.772 (P2, C4): a drawback switched off ("Noisy doesn't apply"); the roll window's n/a line says why
      if (opts.withInactive) effectRules(e).forEach((rule, index) => { if (rule.ruleType === type) out.push({ rule, effect: e, source: e, value: 1, origin: "", isBase: false, index, inactive: true, why: `${shortName(off.get(e.drawback))}: ${e.name} doesn't apply`, cause: null }); });
      continue;
    }
    const rs = effectRules(e), val = effectValue(e), base = isBaseSource(e), cause = causeFlagOf(e);
    rs.forEach((rule, index) => {
      if (rule.ruleType !== type) return;
      const now = (rule.when ?? []).filter(t => classes.includes(termClass(t)));
      const anyNow = (rule.when ?? []).some(t => termClass(t) === "now");
      if (opts.baseOnly && !isGearSource(e) && (anyNow || !base)) return;   // v0.0.948: worn and wielded items are always part of it
      if (rule.ruleType === "rolls" && rule.nextRollOnly && isSpent(e, { spend: true, ruleId: rule.id })) return;
      const origin = e.origin || "";
      const t = now.length ? testWhen(now, hostFacts(factsNow(), e, rule)) : null;
      if (t && t.answer !== "holds") {
        if (!opts.withInactive) return;
        const why = t.answer !== "invalid" && namesOrigin(t.miss?.term) && !origin && !e.passive ? "it names its origin and has none" : whyNotWords(rule, t.miss, namesOf(e));
        out.push({ rule, effect: e, source: e, value: val, origin, isBase: false, index, inactive: true, why, cause });
        return;
      }
      out.push({ rule, effect: e, source: e, value: val, origin, isBase: base && !anyNow, index, cause });
    });
  }
  return sameOnce(out, !!opts.withInactive, actor);   // v0.0.778: the same effect counts once (its highest instance)
}
/**
 * v0.0.772 (P2, C4; Lucas: "a rule can be off 'when ...'"): the armor drawbacks the active `limits` ignoresDrawbacks rules switch off: Map(key ->
 * the name of the source that switches it). A switch's now terms are tested as any rule's; its roll and Action terms over `event` (the reader's
 * FactSet: a roll, a use); with such terms and no event it is closed (the drawback applies: the sheet's Speed keeps Bulky). Read from the entries
 * directly (never through rulesOfType: no loop); a drawback source never switches one.
 */
function drawbacksOff(entries, factsNow, event) {
  const off = new Map();
  for (const e of entries) {
    if (e.drawback) continue;
    for (const rule of effectRules(e)) {
      if (rule.ruleType !== "limits" || !rule.ignoresDrawbacks?.length) continue;
      const now = (rule.when ?? []).filter(t => termClass(t) === "now");
      if (now.length && testWhen(now, hostFacts(factsNow(), e, rule)).answer !== "holds") continue;
      if (now.length < (rule.when ?? []).length && !(event && testRule(rule, event, e, ["roll", "target"]).answer === "holds")) continue;
      for (const k of rule.ignoresDrawbacks) if (!off.has(k)) off.set(k, e.name ?? "");
    }
  }
  return off;
}
/** The facts the now terms are tested against: the bearer (its turn: opts.movedSinceStrike / stayedThisTurn win) and opts.target. */
function gateFacts(actor, opts = {}) {
  const turn = opts.movedSinceStrike !== undefined || opts.stayedThisTurn !== undefined ? turnOf(actor, opts) : null;
  return standingFacts(actor, "S", { turn }).with({ target: opts.target ? creatureView(opts.target, { bearer: actor }) : null });
}
/** The test of a rule's `when` at a reader's point (its classes, default all) over that point's facts, with its own Effect's (hostFacts). */
export function testRule(rule, facts, e = null, classes = null) {
  return testWhen(rule?.when ?? [], hostFacts(facts, e, rule), classes ? { classes } : undefined);
}
/** Does a rule's `when` hold at a reader's point (testRule)? */
export const ruleHolds = (rule, facts, e = null, classes = null) => testRule(rule, facts, e, classes).answer === "holds";
/** v0.0.857 (the Picks, Raven's Beak): does a `when` hold for this target of the actor's Action (R1, forTarget)? An Action's Requirement on its target. */
export const targetMeets = (actor, target, traits, when) => testWhen(when ?? [], forTarget(rollFacts(actor, traits), target)).answer === "holds";
/** Does a rule's `when` have terms of these classes? */
export const hasTerms = (rule, classes) => (rule?.when ?? []).some(t => classes.includes(termClass(t)));

/**
 * v0.0.632 (I4, Lucas 2026-12-03, steps 1 and 3): the Actions the creature is offered now, for the HUD's Situational tab: each active `grants`
 * rule whose action is an offer (Prone: Stand and Crawl), and Shake Off for each applied Effect whose Ends is a Save rolled with Shake Off.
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
  for (const { rule: r, effect: e } of rulesOfType(actor, "grants", opts)) {
    if (!r.action || r.actionAs !== "offer" || r.moment) continue;
    add(String(r.action.name ?? "").trim(), String(r.action.uuid ?? "").trim(), e);
  }
  for (const e of activeEntries(actor, opts)) {
    if (e?.passive) continue;   // an applied Effect, not an item's passive
    if (effectEnds(e).save?.rolled === "withShakeOff") add("Shake Off", "", e);
  }
  return [...out.values()];
}

const RW = { resistance: 1, weakness: 1, immunity: 1 };
/**
 * v0.0.612 (Sorcerer S31, Unburnt): the active Resistance / Weakness / Immunity rules of a creature. src: the damage in hand, { originUuid (its source
 * creature), traits (its source Action's), tier, pools, subtypes }: a rule whose `when` asks the damage (D) counts only for that damage; with no damage in hand it is left out.
 */
/** v0.0.887 (Ashfall): does the creature have a Resistance or an Immunity of this subtype (its slug: "fire"): its own line or a stats rule. */
export function resistsOf(actor, slug) {
  for (const m of String(actor?.system?.dmgMods ?? "").matchAll(/\b(?:Resistance|Resist|Immunity|Immune)\s+([A-Za-z]+)/gi)) if (slugOf(m[1]) === slug || toSlug("subtype", m[1]) === slug) return true;
  const busy = resistBusy.get(actor) ?? new Set();
  if (busy.has(slug)) return false;   // materialBusy: asked again for the same subtype while it is being answered
  resistBusy.set(actor, busy.add(slug));
  try { return resistRulesFor(actor).some(x => (x.rule.stat === "resistance" || x.rule.stat === "immunity") && toSlug("subtype", x.rule.subtype) === slug); }
  finally { busy.delete(slug); if (!busy.size) resistBusy.delete(actor); }
}
export function resistRulesFor(actor, src = null) {
  let f = null;
  const again = twinSeen();
  return rulesOfType(actor, "stats").filter(x => RW[x.rule.stat] && x.rule.subtype && (!hasTerms(x.rule, ["roll", "target"]) || (!!src && ruleHolds(x.rule, f ??= damageFacts(actor, src), x.effect, ["roll", "target"]))) && !again(x));
}

/** A card's Exhausted (the Condition's rule), not the Sleep counter's. */
export const isCardExhausted = e => e?.flags?.twod12?.counter !== "exhausted" && effectRules(e).some(r => r.ruleType === "coreBehavior" && r.behavior === "exhaustedSleep");
/** v0.0.881 (Lucas, 2026-12-19: Exhausted "Condition for everyone"): the Exhausted value that applies: the highest of the Sleep counter
 *  (system.exhausted, a PC's) and the Exhausted Conditions a card gave (each with its own value and duration; book, Chapter 8: only the highest applies). */
export function exhaustedNowOf(actor, counter = 0) {
  let n = Math.max(0, Math.trunc(Number(counter)) || 0);
  for (const e of actor?.effects ?? []) {
    // the Condition's rule (coreBehavior exhaustedSleep), not its status (t498); the Sleep counter (sleep.mjs) is system.exhausted
    if (e.disabled || !isCardExhausted(e)) continue;
    n = Math.max(n, Math.trunc(Number(e.flags?.twod12?.value)) || 1);
  }
  return n;
}

/** Does `actor` have an active `coreBehavior` (e.g. "heldInReach", "forcedMoveLock", "lowPosture", "cornerPeek", "exhaustedSleep")? */
export function hasCore(actor, behavior) {
  return rulesOfType(actor, "coreBehavior").some(x => x.rule.behavior === behavior);
}

/** The first `stats` rule of Guard on an Effect item or ActiveEffect (or null). */
export function guardRuleOf(doc) {
  const rules = doc?.system ? itemRules(doc.system, doc.type || "effect") : effectRules(doc);
  return rules.find(r => r.ruleType === "stats" && r.stat === "guard") ?? null;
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

/** v0.0.426 (book, Chapter 8: "a condition written with no duration lasts until the end of the encounter"): an applied Condition (a status from a
 *  Condition item) with no duration, no Save to end it and no parent Effect. The health states are Foundry's own statuses with no item: never. */
const HEALTH_STATES = new Set(["dying", "shattered", "unconscious", "dead", "bloodied", "strained", "desperate"]);
const bareConditionEnds = (e, en = effectEnds(e)) => { const st = [...(e?.statuses ?? [])]; return en.duration?.until === "endOfEncounter" || (!en.duration && !!flagOf(e, "effectUuid") && st.length > 0 && !st.some(s => HEALTH_STATES.has(s)) && !flagOf(e, "linkedTo") && !en.save); };
/**
 * Pure (v0.0.611): does an ActiveEffect end when an encounter ends? Every effect measured in combat time (end of turn, rounds, Fading, end of
 * encounter), a Condition with no duration, Guard, Lingering, or `fromEscalation` ends with the encounter, UNLESS it keeps after the encounter (flag
 * keepsAfterEncounter, from its item: asked first, v0.1.3) or it is a Wound / the Sleep counter of Exhausted. Effects measured outside combat stay.
 */
export function endsWithEncounter(effect) {
  if (!effect || flagOf(effect, "keepsAfterEncounter")) return false;
  if (bareConditionEnds(effect)) return true;
  if (flagOf(effect, "wound") || flagOf(effect, "counter") === "exhausted" || (effect.statuses?.has?.("exhausted") && flagOf(effect, "value") == null)) return false;   // v0.0.881: the Sleep counter (or a bare status) stays; a card's Exhausted (2 rounds, a value) ends with the encounter
  const ends = effectEnds(effect);
  const until = flagOf(effect, "duration")?.until || ends.duration?.until || "";
  if (["endOfTurn", "endOfOriginTurn", "rounds", "fading", "endOfEncounter"].includes(until)) return true;
  if (effectGuardLeft(effect) > 0 || guardRuleOf(effect)) return true;
  if (flagOf(effect, "fromEscalation")) return true;
  if (effectRules(effect).some(r => r.ruleType === "atMoment" && r.moment === "turnEnd" && r.does === "damage")) return true;
  return false;
}

/** Pure Buff / Debuff / Neutral classifier computed directly from an effect's `rules[]`. */
export function effectPolarity(effect) {
  let buff = 0, debuff = 0;
  for (const r of effectRules(effect)) {   // each type says which way it leans (fxrules.mjs TYPES)
    const p = TYPES[r?.ruleType]?.polarity?.(r);
    if (p) { buff += p.buff; debuff += p.debuff; }
  }
  if (buff > 0 && debuff === 0) return "buff";
  if (debuff > 0 && buff === 0) return "debuff";
  if (debuff > buff) return "debuff";
  if (buff > debuff) return "buff";
  return "neutral";
}

/**
 * v0.0.939 (Lucas, 2026-12-23, "Build the extensions"; book, Chapter 2, Negative Effects): is this applied Effect negative for its bearer? A Condition is,
 * but Empowered and Quickened; an Effect is when it is marked so (its `negative`: "read what the effect says"); a one-off with no source (an
 * @Boon button's Banes) by which way its rules lean.
 */
const GOOD_CONDITIONS = new Set(["empowered", "quickened"]);
export function isNegative(e) {
  const src = flagOf(e, "source");
  if (src?.isCondition) return !GOOD_CONDITIONS.has(slugOf(shortName(e.name).replace(/\s*\([^)]*\)\s*$/, "").replace(/\s+\d+\s*$/, "")));
  return src ? !!src.negative : effectPolarity(e) === "debuff";
}
/** v0.0.939 (book, Chapter 20, Single Gate): a caster's ranks as they count for the stretches of this spell: `ranks` { paths, schools } with the `stats`
 *  overcastRank rules its use answers (a rule that names a Path or a School raises only that one) added (from an Affinity on: a `self:affinity` term, v0.1.63); never for the
 *  spell's own requirements. Returns { paths, schools }. */
export function overcastRanks(actor, item, ranks) {
  const out = { paths: { ...(ranks?.paths ?? {}) }, schools: { ...(ranks?.schools ?? {}) } };
  const f = useFactsOf(actor, item);
  for (const { rule: r, effect: e } of rulesOfType(actor, "stats", { event: f })) {
    if (r.stat !== "overcastRank" || !ruleHolds(r, f, e, ["roll", "target"])) continue;
    const n = Math.trunc(Number(r.amount)) || 0;
    const named = fam => (r.when ?? []).flatMap(t => (typeof t === "string" ? [t] : Array.isArray(t?.or) ? t.or.filter(x => typeof x === "string") : [])).map(t => parseFact(t)).filter(t => t?.family?.key === fam).map(t => toKey(fam.slice(7), t.value) || t.value);
    const P = named("action:path"), S = named("action:school");
    for (const [set, only, other] of [[out.paths, P, S], [out.schools, S, P]]) {
      if (!only.length && other.length) continue;
      for (const k of Object.keys(set)) if ((!only.length || only.includes(k)) && (Number(ranks[set === out.paths ? "paths" : "schools"]?.[k]) || 0) >= 1) set[k] = (Number(set[k]) || 0) + n;
    }
  }
  return out;
}
/**
 * Enforce `ifAppliedAgain.exclusiveGroup` + `exclusiveGroupMax` per origin before creating a new effect.
 * Deletes oldest matching active effects across `actors` (defaults to combat/scene actors + targetActor) when at/over the max; one on a creature
 * this user doesn't own (v0.1.3: a player's earlier spell on a foe) is deleted by the GM (damage.mjs deleteEffect).
 * use (v0.0.937, [Woven]): { action, slug, round, turn } of what is being put on: the Effects the same use of that Action gave to other
 * creatures are one spell, never ended (Borrowed Pace gives one to its target and one to its caster). v0.0.951: never one on targetActor itself: a
 * use gives a creature one Effect of a group, so that one is an earlier use's (Channel Elements twice in a turn: the first Gate ends).
 * Returns the list of deleted `{ actor, id }` entries.
 */
export async function enforceExclusivity(targetActor, originUuid, againIn, { actors = null, excludeIds = new Set(), use = null } = {}) {
  const lc = normIfAppliedAgain(againIn);
  if (!lc.exclusiveGroup || !originUuid) return [];
  const max = lc.exclusiveGroupMax || 1;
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
      if (effectIfAppliedAgain(e).exclusiveGroup !== lc.exclusiveGroup) continue;
      if (use?.action && a !== targetActor && flagOf(e, "cause")?.actionName === use.action && flagOf(e, "slug") !== use.slug && (flagOf(e, "appliedRound") ?? null) === (use.round ?? null) && (flagOf(e, "appliedTurn") ?? null) === (use.turn ?? null)) continue;
      matches.push({ actor: a, effect: e, at: Number(flagOf(e, "appliedAt")) || 0, seq: Number(flagOf(e, "appliedSeq")) || 0 });
    }
  }
  const over = matches.length - (max - 1);
  if (over <= 0) return [];
  matches.sort((a, b) => a.at - b.at || a.seq - b.seq);
  const removed = [];
  for (const m of matches.slice(0, over)) {
    try {
      if (m.actor.isOwner !== false) await deleteEffects(m.actor, [m.effect.id]);
      else globalThis.game?.socket?.emit("system.twod12", { type: "deleteEffect", actorUuid: m.actor.uuid, effectId: m.effect.id });
      removed.push({ actor: m.actor, id: m.effect.id });
    } catch (err) { console.warn("twod12 | exclusivity", err); }
  }
  return removed;
}

/** Resolve an effect's hover card text with `{origin}` filled in. */
export function resolveHoverText(sys, originUuid = "", names = {}) {
  let text = String(sys?.hoverText ?? "").trim() || String(sys?.autoHover ?? "").trim();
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
 * its turn, and, seen from `bearer`, the bearer's marks on it. giver: whose Actions "their [Witch] Actions" are, a uuid (the bearer's; in an area,
 * its origin's). Every part is read when first asked.
 */
export function creatureView(actor, { bearer = null, turn = null, giver = bearer?.uuid ?? "" } = {}) {
  if (!actor) return null;
  let conds = null, fx = null, ranks = null, tr = turn;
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
      const sl = flagOf(e, "slug"); if (sl) fx.add(String(sl));   // v0.0.771 (P1, C9): a renamed Effect keeps its slug (effects.mjs createEffect)
    }
    return fx;
  };
  const turnNow = () => (tr ??= turnOf(actor));
  const sideSet = {}; let side, dist;
  const sideNow = () => (side !== undefined ? side : (side = bearer && bearer !== actor ? mapGate("side", actor, bearer) : null));
  const uuids = () => tokenUuidsOf(actor);
  return {
    actor, uuid: actor.uuid ?? null,
    get bloodied() { return !!actor.system?.bloodied; },
    get strained() { return !!actor.system?.strained; },
    // v0.0.863 (E2): "any" is any applied Effect whose source is a Condition (Chapter 8), not Bloodied or Strained
    condition: slug => { if (slug === "any") return (actor.effects ?? []).some(e => !e?.disabled && !!flagOf(e, "source")?.isCondition); const m = condMap(); return m.get(toKey("condition", slug) || slug) ?? m.get(slug) ?? 0; },
    // v0.0.939: X:negative-effect: "any", or (v0.1.40) a trait: one that an Action of the giver with it gave; nobody to ask about: unknown
    negativeEffect: slug => (slug !== "any" && !giver ? null : [...(actor.effects ?? [])].some(e => !e?.disabled && isNegative(e) && (slug === "any" || givenBy(causeFlagOf(e), giver, slug)))),
    get guard() { return Math.max(0, Number(actor.system?.guard) || 0); },   // v0.0.863 (E1): X:guard
    affinity: slug => { ranks ??= actorMagicRanks(actor); const p = toKey("path", slug); return Number(p ? ranks.paths[p] : ranks.schools[toKey("school", slug)]) || 0; },   // v0.1.63
    effect: slug => fxSet().has(slug),
    get escalation() { return escalationOf(actor); },
    get movedSinceStrike() { return turnNow().moved; },
    get leftSquare() { return turnNow().left; },
    get ownTurn() { return turnNow().own; },
    get armor() { return wornArmorOf(actor).category; },   // v0.0.788: self:armor (passives.mjs wornArmorOf)
    get material() { return materialOf(actor); },   // v0.0.851 (M2): X:material
    get solidGround() { return onSolidGround(actor); },   // v0.0.788: self:solid-ground (null: unknown)
    get engaged() { return mapGate("engaged", actor); },   // v0.0.793 (P3): X:engaged, read on the map (null: unknown)
    get flanks() { return bearer && bearer !== actor ? mapGate("flanks", actor, bearer) : null; },   // v0.0.793 (P3): user:flanks, this creature flanks the bearer
    // v0.0.793: seen from the bearer, its side (user:ally / user:enemy on a roll against the bearer); a moment's party sets its own (momentFacts)
    // (read when first asked; a moment's party sets its own, momentFacts)
    get ally() { if (sideSet.ally !== undefined) return sideSet.ally; const s = sideNow(); return s === "ally" ? true : s === "enemy" ? false : null; },
    set ally(v) { sideSet.ally = v; },
    get enemy() { if (sideSet.enemy !== undefined) return sideSet.enemy; const s = sideNow(); return s === "enemy" ? true : s === "ally" ? false : null; },
    set enemy(v) { sideSet.enemy = v; },
    mark: slug => {
      if (!bearer) return null;
      const q = bearer.getFlag?.(F, "quarry") ?? bearer.flags?.[F]?.quarry ?? null;
      const m = slug === "marked" ? q : slug === "judge" ? (q?.kind === "judge" ? q : null) : (bearer.getFlag?.(F, "marks") ?? bearer.flags?.[F]?.marks ?? {})[slug] ?? null;
      return !!m?.uuid && uuids().has(m.uuid);
    },
    tag: slug => { const t = actor.system?.tags; return !!t && listOf(t).some(x => slugOf(x) === slug); },
    resists: slug => resistsOf(actor, slug),   // v0.0.887: X:resists
    // v0.1.8 (Lucas, the Effects review, 8): the squares from the bearer, measured when first asked (mapfacts.mjs); a moment's party sets its own
    get distance() { return dist !== undefined ? dist : (dist = bearer && bearer !== actor ? mapGate("distance", actor, bearer) : null); },
    set distance(v) { dist = v; }
  };
}
/**
 * The event's things from a roll's or a use's trait set (rollsource.mjs rollTraits, a Save's or a Check's markers): { action, roll, weapon, source }.
 * A Save or a Check that names no Action has no `action`; v0.0.771 (P1, C4): one that names its Action (a chip's roll: `__name:` and the card's
 * traits, rollsource.mjs chipTraits) has one (its name and traits; no weapon, no AP). A use with no roll (use: true) has no `roll`. opts: basicKey, name (the Action's),
 * from (the traits of the Action a Save comes from), ap (printed), paid, freq, reaction, released, targets (uuids), tier, crit; one not given is
 * unknown (v0.1.3). A reader that has the Action itself calls useFactsOf, which fills them.
 */
function extractSpellMeta(list, ranks = "", extraPaths = null, extraSchools = null) {
  const paths = new Set(), schools = new Set();
  for (const k of listOf(list)) {
    const s = String(k);
    if (s.startsWith("__path:")) paths.add(toSlug("path", s.slice(7)));
    else if (s.startsWith("__school:")) schools.add(toSlug("school", s.slice(9)));
  }
  if (ranks) {
    const r = parseSpellRanks(ranks);
    for (const p of r.paths) paths.add(toSlug("path", p));
    for (const sc of r.schools) schools.add(toSlug("school", sc));
  }
  for (const p of listOf(extraPaths)) if (p) paths.add(toSlug("path", String(p)));
  for (const sc of listOf(extraSchools)) if (sc) schools.add(toSlug("school", String(sc)));
  return { paths, schools };
}
function addImpliedSpellTraits(set) {
  for (const t of effectiveActionTraits(set)) set.add(toSlug("trait", t));
  return set;
}
export function eventOf(traits, { basicKey = "", name = "", from = null, fromRanks = "", ranks = "", paths = null, schools = null, ap = null, paid = null, freq = null, reaction = null, released = null, targets = null, use = false, moved = null, overcast = null, rolls = null, damagedEnemies = null, affectedEnemies = null, tier = null, crit = null } = {}) {
  const set = traits instanceof Set ? traits : new Set(listOf(traits));
  const save = set.has("__save"), check = set.has("__check"), chip = (save || check) && !set.has("__action") && [...set].some(k => String(k).startsWith("__name:"));
  const isAction = set.has("__action") || (!save && !check) || chip;
  const attrs = ATTR_KEYS(), aT = TWOD12.actionTraits ?? {}, wT = TWOD12.weaponTraits ?? {};
  const atr = new Set(), props = new Set(), attributes = new Set();
  let nm = basicKey ? toSlug("name", basicKey) : name ? slugOf(name) : "", skill = "", weaponId = "";
  const ids = new Set();
  const stretches = new Set();   // v0.1.47: the numbers of its own Overcast stretches that count (magic.mjs stretchMarks)
  let via = "", circle = ranks ? circleOf(ranks) || null : null;   // v0.1.37: from what it writes, or the mark its roll carries (spellMarks); unknown when nobody says it
  for (const k of set) {
    const s = String(k);
    if (s.startsWith("__name:")) { if (!nm) nm = slugOf(s.slice(7)); continue; }
    if (s.startsWith("__skill:")) { skill = toSlug("skill", s.slice(8)); continue; }
    if (s === "__light") { props.add("light"); continue; }
    if (s === "__twohanded") { props.add("two-handed"); continue; }
    if (s.startsWith("__prop:")) { props.add(toSlug("property", s.slice(7))); continue; }   // v0.1.3: weaponMarks
    if (s.startsWith("__weapon:")) { weaponId = s.slice(9); continue; }
    if (s.startsWith("__circle:")) { circle ??= Number(s.slice(9)) || null; continue; }
    if (s.startsWith("__stretch:")) { stretches.add(s.slice(10)); continue; }
    if (s.startsWith("__via:")) { via = slugOf(s.slice(6)); continue; }   // v0.0.877 (E11): the Action whose card it was used from (action:via)
    if (s.startsWith("__id:")) { ids.add(s.slice(5)); continue; }   // v0.0.874: the item used and the Talent that gives it (action:chosen:host)   // v0.0.856: the weapon the roll is made with (weapon:is:host)
    if (s.startsWith("__")) continue;
    if (attrs.includes(s)) attributes.add(toSlug("attribute", s));
    if (s in aT || attrs.includes(s)) atr.add(toSlug("trait", s));
    else if (s in wT) props.add(toSlug("property", s));
    else atr.add(slugOf(s));
  }
  addImpliedSpellTraits(atr);
  const am = extractSpellMeta(set, ranks, paths, schools);
  const said = b => (b === null || b === undefined ? null : !!b);   // v0.1.3 (C4): what the reader doesn't say is unknown (null), never "no"
  const action = isAction ? { traits: atr, paths: am.paths, schools: am.schools, circle, name: nm, ap, paid, frequency: freq === null || freq === undefined ? null : freq ? toSlug("frequency", freq) : "", reaction: said(reaction), withRelease: said(released), targets: targets ? new Set(listOf(targets)) : null, tier, movedUser: said(moved), overcast: said(overcast), stretches: nm ? stretches : null, rolls: said(rolls), damagedEnemies, affectedEnemies, ids, via: via || (ids.size ? "" : null) } : null;   // v0.0.788: moved (action:moved-user), given at U2
  const weapon = isAction && !chip && (set.has("weapon") || props.size || weaponId) ? { properties: props, id: weaponId } : null;
  const roll = use ? null : { save, check, attributes, skill, critical: said(crit) };
  let source = null;
  if (from) {
    const str = addImpliedSpellTraits(new Set(listOf(from).filter(k => !String(k).startsWith("__")).map(k => toSlug("trait", k))));
    const sm = extractSpellMeta(from, fromRanks);
    source = { traits: str, paths: sm.paths, schools: sm.schools };
  }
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
/** v0.1.3 (H10): the same for one Action, from the Action itself: its name, Path, School, AP and the card it was used from (useFactsOf). */
export function againstUse(bearer, user, item, o = {}) {
  const f = useFactsOf(user, item, { ...o, roll: true });
  return againstFacts(bearer, user, o.traits ?? []).with({ action: f.get("action"), weapon: f.get("weapon"), roll: f.get("roll") });
}
/**
 * v0.0.793 (the armor pass, P4; Foot Combat Harness): the Size Rank a creature counts as for the Requirements of an Action made against it: its size
 * plus its `stats` sizeRank rules that hold against that Action (R1, againstFacts: user is the Action's user). traits: the Action's; name: its name; item: the Action, when it is at hand.
 */
export function sizeRankAgainst(target, user, traits = [], { name = "", basicKey = "", item = null } = {}) {
  let n = Number(target?.system?.size ?? 3);
  if (!Number.isFinite(n)) n = 3;
  let f = null;
  for (const { rule: r, effect: e } of rulesOfType(target, "stats")) {
    if (r.stat !== "sizeRank") continue;
    if (!ruleHolds(r, f ??= item ? againstUse(target, user ?? null, item, { traits, basicKey }) : againstFacts(target, user ?? null, traits, { name, basicKey }), e)) continue;
    n += Math.trunc(Number(numberOf(r.amount, { actor: target, effect: e })) || 0);
  }
  return n;
}
/** U1 / U2: an Action's use (no roll). opts as eventOf, with use: true; U2 also knows what the use cost (paid) and its targets. */
export function useFacts(actor, traits, opts = {}) {
  const ev = eventOf(traits, { ...opts, use: true }), me = creatureView(actor, { bearer: actor });
  const u2 = opts.point === "U2";   // v0.0.770: U2 names the use's targets (a Reaction's trigger); a rule of the bearer's own use reads none
  return new FactSet(opts.point ?? "U1", { self: me, user: me, action: ev.action, weapon: ev.weapon, ...(u2 ? { target: null } : {}) }, { fills: ["self", "user", "action", "weapon", ...(u2 ? ["target"] : [])], strict: !!opts.strict });
}
/** Pure (v0.1.42): does this Version have a roll or a Save: its user's roll, its [Save], or a Save its text asks for (a Check to get free of it is neither)? */
export const versionRolls = (s, v) => !v?.noTiers || !!(s?.traits?.has?.("save") ?? listOf(s?.traits).includes("save")) || asksSave(s, v);
/** v0.1.47: the marks of this Action's stretches that the creature's own rules ask about (action:stretch): ["__stretch:1"]. */
export const stretchesAsked = (actor, slug) => [...new Set(rulesOfType(actor, "rolls").filter(({ rule }) => JSON.stringify(rule.when ?? []).includes(`"action:name:${slug}"`)).flatMap(({ rule }) => askedStretches(rule.when)).map(n => `__stretch:${n}`))];
/** Pure (v0.1.44): does its text ask for a Save (a @Save chip)? */
export const asksSave = (s, v) => /@(?:Save|SaveCard)\[/.test([v?.effects, v?.after, v?.x1, v?.x2, v?.x3, s?.special, ...listOf(s?.lines).map(l => l?.text)].join(" "));
/**
 * v0.1.3 (the Effects review, C4): the facts of one Action, from the Action itself: of its use (U1, U2), or of its roll with o.roll (R1, R2). Every
 * reader that has the Action (or knows what is used) calls this one, so none forgets a fact. What useFacts / rollFacts answer: ruleHolds, forTarget.
 *
 * THE CONTRACT. Each fact is what `o` gives, else what the item says, else unknown:
 *   traits, weapon properties  o.traits (a use's or a roll's set, its marks included), else the item's
 *   circle                     o.ranks, else the item's, or the set's `__circle:` mark; 1 for a spell that writes no number
 *   path, school               o.ranks, else the item's, and the set's `__path:` / `__school:` marks
 *   name                       o.basicKey or o.name, else the item's (actionSlugOf)
 *   ap (printed)               o.ap, else o.version's, else the item's when it has one Version; several and none said: unknown
 *   frequency                  o.freq, else the item's (effectiveFrequency; "": it has none)
 *   reaction                   o.reaction, else is the item a Reaction
 *   chosen, via                the item's marks (itemIdMarks)
 *   weapon                     o.weapon (the item; null: none); a [Weapon] Action whose weapon isn't given: unknown (its own traits are still read)
 *   rolls                      o.rolls, else what the Version writes (versionRolls)
 *   paid, released, moved, targets, tier, crit   the use's own: only the reader can say them
 * Unknown is null, never 0, "" or false: those are answers (0 AP, no Frequency, not a Reaction). A term nobody can answer closes its rule, and so does
 * its `not` (facts.mjs testFact). item null: only what `o` says is known.
 */
export function useFactsOf(actor, item, o = {}) {
  const s = item?.system ?? {}, versions = listOf(s.versions), version = o.version ?? (versions.length === 1 ? versions[0] : null);
  const given = (v, own) => (v === undefined ? own : v), num = v => (v === null || v === undefined || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));
  const traits = o.traits ?? (item ? s.traits ?? [] : null), weapon = o.weapon ?? null;
  // the use's own set says its mode ([Melee] or [Ranged]: actions.mjs useTraitsOf); with none given, the weapon's stands for it. Its properties are marks
  const set = new Set([...listOf(traits), ...itemIdMarks(item), ...(o.traits == null ? listOf(weapon?.system?.traits) : []), ...weaponMarks(weapon)]);
  const facts = (o.roll ? rollFacts : useFacts)(actor, set, {
    ...o, basicKey: o.basicKey || (item?.getFlag?.(F, "basic") ?? item?.flags?.[F]?.basic ?? ""), name: o.name || (item ? actionSlugOf(item) : ""),
    ranks: given(o.ranks, s.ranks ?? ""), ap: num(given(o.ap, version?.ap)), freq: given(o.freq, item ? effectiveFrequency(s) : null), reaction: given(o.reaction, item ? !!s.reaction : null), rolls: given(o.rolls, item && version ? versionRolls(s, version) : null)
  });
  const a = facts.get("action"), w = facts.get("weapon");
  if (!a) return facts;   // a Save or a Check that names no Action
  // what the two builders can't tell from an empty set or name: nobody said it
  const action = { ...a, name: a.name || null, circle: a.circle ?? (item && (a.traits.has("spell") || a.traits.has("magical")) ? 1 : null), ...(traits === null ? { traits: null, paths: null, schools: null } : {}) };
  const unsaid = o.weapon === undefined && !w?.id && (traits === null || a.traits.has("weapon"));
  return facts.with({ action, ...(unsaid ? { weapon: { properties: new Set(), id: "", ...w, unsaid: true } } : {}) });
}
/**
 * v0.1.63 (Lucas: "As proposed"; the Out-of-Combat Spells' "Earth 3" lines): a Version with only the Effects it gives now: an `fx` entry with a `when`
 * (terms on the user and the Action, point U1) stays while it holds. Read as the Action is used,
 * and again at its damage roll for what the damage gives (actions.mjs).
 */
export function fxNow(actor, item, version, o = {}) {
  const lists = Object.entries(version?.fx ?? {}).filter(([, l]) => Array.isArray(l));
  if (!lists.some(([, l]) => l.some(x => x?.when?.length))) return version;
  const facts = useFactsOf(actor, item, { version, ...o });
  return { ...version, fx: Object.fromEntries(lists.map(([k, l]) => [k, l.filter(x => !x?.when?.length || testWhen(x.when, facts).answer === "holds")])) };
}
/** Pure (v0.1.63): an `fx` entry as applyEffects and giveFx take it: its uuid, or { uuid, duration } when it carries a length of its own. */
export const fxGift = x => (x?.duration?.until ? { uuid: x.uuid, duration: { until: x.duration.until, rounds: Number(x.duration.rounds) || 1 } } : x.uuid);
/** v0.1.3: a Basic Action by its key: the creature's own item, else the book's (basic-data.mjs), for the facts of a use that has no item at hand. */
export const basicActionOf = (actor, key) => listOf(actor?.items).find(i => i.type === "action" && (i.getFlag?.(F, "basic") ?? i.flags?.[F]?.basic) === key)
  ?? (BASIC_ACTIONS[key] ? { name: BASIC_ACTIONS[key].name, type: "action", system: BASIC_ACTIONS[key], flags: { [F]: { basic: key } } } : null);
/** D (and C, with point "C": a state change damage caused): damage the bearer takes. src: { originUuid (who deals it: its whole view since v0.1.3,
 *  built when first asked), traits (the Action behind it), tier (on this creature), pools, subtypes }. */
export function damageFacts(actor, src = null, opts = {}) {
  const me = creatureView(actor, { bearer: actor });
  const user = src?.originUuid ? (src.originUuid === actor?.uuid ? me : () => viewByUuid(src.originUuid, { bearer: actor })) : null;
  let source = null;
  if (src) {
    const str = addImpliedSpellTraits(new Set(listOf(src.traits).filter(k => !String(k).startsWith("__")).map(k => toSlug("trait", String(k).toLowerCase()))));
    const sm = extractSpellMeta(src.traits, src.ranks ?? "", src.paths ?? null, src.schools ?? null);
    source = { traits: str, paths: sm.paths, schools: sm.schools, tier: Number(src.tier) || null };
  }
  const damage = src && (src.pools || src.subtypes) ? { pools: new Set(listOf(src.pools).map(p => toSlug("pool", p))), subtypes: new Set(listOf(src.subtypes).map(p => toSlug("subtype", p))) } : null;
  return new FactSet(opts.point ?? "D", { self: me, target: src ? me : null, user, source, damage }, { fills: ["self", "target", "user", "source", "damage"], strict: !!opts.strict });
}
/**
 * v0.0.770 (the Effect redesign, stage 7): a moment's facts (fxrules.mjs MOMENT_LIST) seen by one creature, `self` (a Reaction's owner, a rule's
 * bearer). The caller measures (this layer stays pure): each party { actor, side ("ally" | "enemy" | null: itself or no side), distance (squares
 * from self; for a mover the square it leaves or enters), becomes (a Set: bloodied, strained, down; null: not known yet), marks (a Set of mark slugs:
 * a snapshot read before the mark ended; none: read live), tags (a Set of tag slugs: as this moment counts them; none: read live), tier, crit (an Action's roll on that target) }. ctx: { self, user, targets: [party],
 * action (v0.1.3: what useFactsOf reads: { item, version, traits, name, ranks, ap, paid, frequency, reaction, released, moved }), weapon (the item it is
 * used with; null: none; left out: unknown), roll, source { traits, direct, tier }, damage { pools, subtypes }, applied, rel { fact: () => bool }, formula }. Returns { facts, targets: [view] } (a target term is tested once for each target: triggerTest).
 */
export function momentFacts(moment, ctx = {}) {
  const m = MOMENT_LIST[moment], me = ctx.self ? creatureView(ctx.self, { bearer: ctx.self }) : null;
  if (me) me.distance = 0;
  const view = p => {
    if (!p?.actor) return null;
    const mine = !!ctx.self && p.actor.uuid === ctx.self.uuid;
    if (mine && !p.becomes && !p.tier && !p.marks && !p.tags) return me;
    const v = mine ? Object.create(me) : creatureView(p.actor, { bearer: ctx.self ?? null });
    v.ally = p.side === "ally" ? true : p.side === "enemy" ? false : null;
    v.enemy = p.side === "enemy" ? true : p.side === "ally" ? false : null;
    v.distance = Number.isFinite(Number(p.distance)) && p.distance !== null ? Number(p.distance) : null;
    v.becomes = p.becomes instanceof Set ? p.becomes : null;
    if (p.marks instanceof Set) v.mark = slug => p.marks.has(slug);
    if (p.tags instanceof Set) v.tag = slug => p.tags.has(slug);
    v.party = p;
    return v;
  };
  const roles = new Set(m?.roles ?? []);
  // v0.1.3 (C8): the Action's facts are the ones every reader gets (useFactsOf: what isn't said is unknown); each target's own Tier and Critical: triggerTest
  const a = ctx.action, who = (ctx.targets ?? []).map(t => t?.actor?.uuid).filter(Boolean);
  const use = roles.has("action") && a ? useFactsOf(ctx.user?.actor ?? ctx.self ?? null, a.item ?? null, { ...a, freq: a.freq ?? a.frequency, targets: who.length ? who : null, weapon: ctx.weapon, roll: roles.has("roll") }) : null;
  const action = use?.get("action") ?? null, rolled = use && roles.has("roll") ? use.get("roll") : null;
  const said = !!rolled && new Set(listOf(a.traits)).has("__action");   // a roll's own set (rollTraits) says its Attribute, or that it has none; the Action's traits alone don't
  const roll = ctx.roll ?? (rolled ? { ...rolled, attributes: said ? rolled.attributes : null } : null);
  const slugs = (list, fam) => new Set(listOf(list).filter(k => k && !String(k).startsWith("__")).map(k => toSlug(fam, String(k))));
  const sc = ctx.source;
  const sm = sc ? extractSpellMeta(sc.traits, sc.ranks ?? "", sc.paths ?? null, sc.schools ?? null) : null;
  const source = roles.has("source") && sc ? { traits: addImpliedSpellTraits(slugs(sc.traits, "trait")), paths: sm.paths, schools: sm.schools, direct: !!sc.direct, tier: Number(sc.tier) > 0 ? Number(sc.tier) : null } : null;
  const damage = roles.has("damage") && ctx.damage ? { pools: ctx.damage.pools ? new Set(listOf(ctx.damage.pools).map(p => toSlug("pool", p))) : null, subtypes: ctx.damage.subtypes ? new Set(listOf(ctx.damage.subtypes).map(p => toSlug("subtype", p))) : null } : null;   // v0.1.3: null: the damage in hand doesn't say its pools, or its types
  const subjects = { self: me, ...(roles.has("user") ? { user: view(ctx.user) } : {}), ...(roles.has("target") ? { target: null } : {}), ...(action ? { action } : roles.has("action") ? { action: null } : {}),
    ...(roles.has("source") ? { source } : {}), ...(roles.has("damage") ? { damage } : {}), ...(roles.has("weapon") ? { weapon: use?.get("weapon") ?? null } : {}), ...(roles.has("roll") ? { roll } : {}),
    ...(roles.has("applied") ? { applied: ctx.applied ?? null } : {}) };
  const facts = new FactSet(m?.point ?? "S", subjects, { fills: Object.keys(subjects), rel: ctx.rel ?? {}, formula: ctx.formula ?? null, strict: !!ctx.strict });
  return { facts, targets: (ctx.targets ?? []).map(view).filter(Boolean) };
}
/**
 * v0.0.770: a trigger's test over a moment's facts. A target term is tested once for each target (in the order given: nearest first); the first
 * target its `when` holds for is kept. { answer, miss, target (the view; null: the moment names none) }.
 */
export function triggerTest(when, mf, { rel = null } = {}) {
  const list = Array.isArray(when) ? when : [];
  if (!mf.targets.length) return { ...testWhen(list, mf.facts), target: null };
  let last = null;
  for (const t of mf.targets) {
    const act = mf.facts.get("action");
    const crit = t.party?.crit, roll = crit === undefined ? null : mf.facts.get("roll");   // v0.1.3 (C8): a Critical is each target's own too
    const f = mf.facts.with({ target: t, ...(act && t.party?.tier ? { action: { ...act, tier: Number(t.party.tier) } } : {}), ...(roll ? { roll: { ...roll, critical: !!crit } } : {}) }, { rel: rel ? rel(t) : {} });
    const r = testWhen(list, f);
    if (r.answer === "holds") return { ...r, target: t };
    last ??= { ...r, target: null };
  }
  return last;
}
/**
 * v0.0.783 ([Chain]; fxrules.mjs chainIssues): the facts of one link of a chain, its roll against its creature (R2, the actionRoll moment's): user,
 * target (with the link's Tier: action:tier) and the Action { traits, name, ap }. Pure over the actors given.
 * v0.0.784 (the Save kind; Lucas, Q4): roll { kind ("check" | "save"), attr, crit } is the link's roll: roll:critical reads its crit (performCheck's,
 * the roller's own: on a Save link, the saver's), roll:save / roll:check its kind. On a Save link the Tier is the saver's (Tier 1 the worst for it).
 */
export const chainLinkFacts = ({ user, target, tier, action = {}, roll = null }) => momentFacts("actionRoll", { self: user, user: user ? { actor: user } : null, targets: target ? [{ actor: target, tier }] : [], action,
  roll: roll ? { save: roll.kind === "save", check: roll.kind !== "save", critical: !!roll.crit, attributes: new Set(roll.attr ? [toSlug("attribute", roll.attr)] : []), skill: "" } : null });
let chainWarned = false;
/** v0.0.783: does a chain stop after this link (its `chainStops` hold over the link's facts)? Empty: never; a term it can't read: no (one warning). */
export function chainStopHolds(stops, mf) {
  const list = Array.isArray(stops) ? stops : [];
  if (!list.length || !mf) return false;
  const r = triggerTest(list, mf);
  if (r.answer === "unknown" && !chainWarned) { chainWarned = true; console.warn("twod12 | chainStops: a term can't be read after a link: the chain goes on", list); }
  return r.answer === "holds";
}
/** S, T, N, A: the bearer alone (the sheet's number, a turn's start or end, an encounter's start, an Effect applied). */
// v0.0.770: at T (a turn's start or end) the user is whose turn it is: a rule's bearer's own (its readers run on that turn)
export const standingFacts = (actor, point = "S", opts = {}) => { const me = creatureView(actor, { bearer: actor, turn: opts.turn ?? null }); return new FactSet(point, { self: me, ...(point === "T" ? { user: me } : {}) }, { fills: ["self", ...(point === "T" ? ["user"] : [])], strict: !!opts.strict }); };
export { causeOf };   // v0.0.747: moved to facts.mjs (insideFor, pure, reads it)
/** v0.1.3: a creature by its uuid as the facts see it (only its uuid when it is gone): a row's origin, who deals damage. */
const viewByUuid = (uuid, opts = {}) => creatureView(effectOriginActor({ origin: uuid }), opts) ?? { uuid };
setOriginView(uuid => viewByUuid(uuid, { giver: uuid }));   // v0.1.40: in an area, "their Actions" are its origin's
/** Z: a Zone's or an Aura's row: the creature it would affect (target), what placed it (cause: zone.ctx or the Effect's context) and its origin
 *  (opts.origin, a uuid: who placed the Zone, the creature the Aura belongs to). */
export const rowFacts = (cause, target = null, opts = {}) => new FactSet("Z", { target: target ? creatureView(target, { giver: opts.origin ?? "" }) : null, cause: causeOf(cause), origin: opts.origin ? () => viewByUuid(opts.origin, { giver: opts.origin }) : null, aim: null }, { fills: ["target", "cause", "origin", "aim"], strict: !!opts.strict });
/** v0.0.891 (Censer Smoke): does an Area's `when` (areaCfg.when, terms about the creature) let this creature in? Empty: yes; a term it can't read: no. */
export function areaTargetFits(when, actor, cause = null, origin = "") {
  const list = Array.isArray(when) ? when : [];
  if (!list.length) return true;
  return !!actor && testWhen(list, rowFacts(cause, actor, { origin })).answer === "holds";
}
/**
 * v0.1.3: what a roll's set says of the weapon it is made with: which one (weapon:is) and each of its properties (weapon:property), its own Melee or
 * Ranged too. They are marks, so none is read as a trait of the Action: a thrown Dirk is a Melee weapon in a [Ranged] Action (book, Chapter 15).
 */
export const weaponMarks = w => [...(w?.id ? [`__weapon:${w.id}`] : []), ...listOf(w?.system?.traits).map(k => (["light", "twohanded"].includes(k) ? `__${k}` : `__prop:${k}`))];
/** v0.0.874 (E13): the item marks a use carries (eventOf "__id:"): the Action's own id and the Talent that gives it (action:chosen:host). */
export const itemIdMarks = item => [...[item?.id, item?.getFlag?.("twod12", "talentId") ?? item?.flags?.twod12?.talentId].filter(Boolean).map(id => `__id:${id}`), ...(item?.viaAction ? [`__via:${item.viaAction}`] : [])];   // v0.0.877 (E11): and the Action whose card it was used from (split.mjs viaView)
/**
 * The facts of a rule's own Effect, over a point's facts: origin (its creature), cause (flags.twod12.cause), aim (flags.twod12.aimUuid) and
 * self:sees:origin, each resolved when first asked and kept for this use. On a passive host they don't exist (null).
 */
/** v0.0.879 (E10): the reader of self:outpaced (speedmods.mjs outpacedBy registers it: speedmods reads this module). */
let outpacedFn = null;
export const setOutpacedReader = f => { outpacedFn = f; };
export function hostFacts(facts, e, rule = null) {
  if (!e) return facts;
  const aimUuid = flagOf(e, "aimUuid") || "";
  const originUuid = e.origin || "";
  const cache = (facts._hosts ??= new Map()), key = `${e.id ?? e.uuid ?? ""}|${aimUuid}|${originUuid}|${flagOf(e, "value") != null}`;
  if (cache.has(key)) return cache.get(key);
  const self = facts.get("self"), w = facts.get("weapon"), act = e.hostChosenId ? facts.get("action") : null;
  const out = facts.with({
    ...(w && e.hostWeaponId ? { weapon: { ...w, hostId: e.hostWeaponId } } : {}),   // v0.0.856: weapon:is:host
    ...(act ? { action: { ...act, chosenId: e.hostChosenId } } : {}),   // v0.0.874: action:chosen:host
    origin: e.passive ? null : () => (originUuid ? (originUuid === self?.uuid ? self : (() => { const a = effectOriginActor({ origin: originUuid }); return a ? Object.defineProperty(Object.create(creatureView(a, { giver: self?.uuid ?? "" })), "uuid", { value: originUuid, enumerable: true }) : { uuid: originUuid }; })()) : null),   // v0.1.3: its view as it is (a spread read all of it each time, the material too)
    cause: e.passive ? null : () => ({ ...(causeOf(causeFlagOf(e)) ?? {}), valued: flagOf(e, "value") != null }),   // v0.0.957: cause:valued
    aim: aimUuid ? { uuid: aimUuid } : null
  }, { rel: { "self:sees:origin": () => (self?.actor ? seesOrigin(self.actor, e) : null),
    "self:outpaced:aim": () => { const a = aimUuid ? effectOriginActor({ origin: aimUuid }) : null; return self?.actor && a && outpacedFn ? outpacedFn(self.actor, a) : null; } } });   // v0.0.879 (E10)
  // v0.1.3 (H13): a number test against a formula ("their Guard is at least their level", "@value") is counted for the bearer and this Effect; one that can't be read stays unknown
  out.formula = facts.formula ?? (raw => (self?.actor ? numberOf(raw, { actor: self.actor, effect: e.passive ? null : e, fallback: null }) : null));
  cache.set(key, out);
  return out;
}
