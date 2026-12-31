import { turnsAuto } from "./autolevel.mjs";   // v0.1.54
import { turnEnder, atTurnEnd, turnEnding, markEnding, holdAtEnd, heldAtEnd } from "./turnend.mjs";   // v0.0.984: whose turn ended
import { placeOf, slotOf, turnAt } from "./places.mjs";   // v0.1.21: a slot is a place in the turn order
import { allEffects } from "./passives.mjs";
import { effectOff } from "./escalation.mjs";
import { rollFacts, againstFacts, forTarget, testRule, ruleHolds, hasTerms, namesOf, twinSeen } from "./rulequery.mjs";   // v0.0.750 (the Effect redesign, stage 5): the readers on the stored `when`
import { refreshKnown, registerStandingHooks, writesFor } from "./standing.mjs";
import { endedByUse } from "./bonus.mjs";
import { numberOf, formulaScope, rulesOfType, appliesOf, shadowed, effectRules, effectEnds, itemRules, itemEnds, grantsFromRules, enforceExclusivity, resolveHoverText, shortName, flagOf, effectValue, effectNumbers, effectOriginActor, guardRuleOf, effectGuardLeft, maxGuardOf } from "./rulequery.mjs";
import { openEffectSheet } from "./fxopen.mjs";
import { bumpExhausted, isExhaustedFx, exhaustedClick, heldModifiers } from "./sleep.mjs";
import { hoverOf, perFrame, deleteEffects, unset, esc, condPicHtml } from "./util.mjs";   // v0.0.361: perFrame
import { TWOD12 } from "./config.mjs";
import { combatantOf } from "./combat.mjs";
import { onceKey, onceBlocked, ignoredBy, ignoreHolds } from "./automation.mjs";
import { bbCount, bbKey, bbAmount, BB_NAMES, saveTurned } from "./calc.mjs";
import { bleedOf, bleedText, needsOrigin, hasBleed, sameLingeringKind, onlyLingering, attrsToSaveAttr } from "./condrules.mjs";   // v0.0.314 (pack AU)
import { rowReaches, diceAvg, normRule, normEnds, normIfAppliedAgain, capValue, givenValue, grantedValue, chosenBlock, replaceWhole, endsSentence, sentence, plainText, whyNotWords, whenText, eotWord, roundsSaid } from "./fxrules.mjs";
import { diceText } from "./formula.mjs";
import { toSlug, slugOf, termClass } from "./facts.mjs";   // v0.0.426: Lingering keeps the higher average
import { damageGuardEffects, higherGuardEndedIds } from "./guard.mjs";
const SOCKET = "system.twod12";
const F = "twod12";
let appliedSeq = 0;
/** v0.1.3 (the Effects review): when an Effect is put on, for "only N at a time" (rulequery.mjs enforceExclusivity): the server's time, the same for
 *  every client and after a reload; appliedSeq, this client's own count, orders those of one moment. */
const appliedNow = () => ({ appliedAt: globalThis.game?.time?.serverTime ?? Date.now(), appliedSeq: ++appliedSeq, appliedTime: appliedTimeNow() });

export const durationText = d => (eotWord(d?.until) ? eotWord(d.until) : d?.until === "fading" ? "Fading" : (d?.until === "rounds" ? roundsSaid(d.rounds) : d?.until === "sleep" ? "Until a Sleep" : ""));

/** v0.0.779 (the new Stacking, C10): how long an instance lasts, to compare two: nothing (over, v0.1.21: it goes with the turn that ends now), the end of a turn, its rounds, its next AP regained (v0.1.21: `regain`, a Slowed with no time of its own),
 *  else (an encounter, a Save, none) the longest. */
const endRank = x => (x?.over ? 0 : eotWord(x?.until) ? 0.5 : x?.regain ? 0.9 : x?.until === "rounds" || x?.until === "fading" ? Math.max(1, Number(x.rounds) || 1) : Infinity);
/**
 * Pure (v0.0.779, C10): does instance a cover b ({ value, until, rounds, nums })? Its value is at least b's and it ends no sooner: b would never apply.
 * v0.1.3: nor does it where one of b's numbers is higher (nums: rulequery.mjs effectNumbers; "2 + @origin.pow" by a stronger caster).
 * v0.1.36: a rule only one copy's Tier has counts too (effectNumbers: 0 where its cause fails it).
 * v0.0.938 (book, Chapter 2, Fading: "each keeps its own countdown and only the higher value applies at any moment"): a Fading one lasts as many
 * rounds as its value and loses 1 a round, so it covers a steady one only if it is still as high in that one's last round.
 */
export function covers(a, b) {
  const val = x => Number(x?.value) || 1, fades = x => x?.until === "fading", rank = x => (fades(x) ? val(x) : endRank(x));
  if (rank(a) < rank(b) || (b?.nums ?? []).some((n, i) => n !== null && (a?.nums?.[i] ?? n) < n)) return false;
  return (fades(a) && !fades(b) ? val(a) - (Math.ceil(rank(b)) - 1) : val(a)) >= val(b);
}

/**
 * Pure (v0.1.41; Lucas, 2026-12-31: "foundry shouldn't delete old conditions, but keep them in there by faded [...] so we also know its origin"): did the
 * same creature's same Action give both ({ origin, action })? Then the new one renews the old. A Condition from anyone or anything else is kept beside
 * it, each with its own giver and time; the one that doesn't apply is drawn faint (rulequery.mjs shadowed).
 */
export const sameGiver = (a, b) => String(a?.origin ?? "") === String(b?.origin ?? "") && String(a?.action ?? "") === String(b?.action ?? "");

/** Pure (v0.0.621): the name of what gave an Effect, from a card's title ("Smite: Critical" -> "Smite"; "Burning Ground [HT: Turn]" -> "Burning Ground"). */
export const srcNameOf = n => String(n ?? "").replace(/:\s*Critical$/i, "").replace(/\s*\[HT:[^\]]*\]\s*$/, "").trim();
/** Who applied the effect and when (used for Rounds expiry). */
export function originInfo(actorUuid) {
  const c = game.combat;
  const comb = c?.combatants.find(x => x.actor?.uuid === actorUuid);
  // v0.0.252 (Lucas; book, Chapter 2): a duration in rounds counts down at the end of the slot in which the effect was applied (the current combatant's), not the origin's
  // v0.1.21: a slot is a place in the order (places.mjs), so a tie has two; before the first round there is none (pendingSteps finds it once there is)
  const on = c?.started !== false, cur = on ? c?.combatant ?? null : null, at = x => (on ? slotOf(x) : null);
  return { actorUuid, combatantId: comb?.id ?? "", slot: at(comb), anchorCombatantId: cur?.id ?? comb?.id ?? "", anchorSlot: at(cur ?? comb), round: c?.round ?? null, turn: turnAt(c) ?? null };
}

/** Pure (v0.0.952; book, Overcast, Echo): the origin's part that gives what is applied more rounds; {}: none. */
/** Overcast's Safe on what an Action gives (book, Chapter 10): a Lingering it gives reaches its user's enemies only (createEffect). */
export const safeOnly = on => (on ? { safe: true } : {});
const sideOfUuid = uuid => { let d = null; try { d = uuid ? fromUuidSync(uuid) : null; } catch (e) { return null; } const a = d?.documentName === "Actor" ? d : d?.actor ?? null, t = d?.documentName === "Token" ? d : a?.token ?? a?.getActiveTokens?.()[0]?.document ?? a?.prototypeToken ?? null; return a ? { actor: a, side: Number(t?.disposition ?? 0) } : null; };
/** Safe: is this creature (an actor's or a token's uuid) spared by the damage of originUuid's Action: its user, or one on its side? */
export function safeSpares(originUuid, uuid) {
  const o = sideOfUuid(originUuid), t = sideOfUuid(uuid);
  return !!o && !!t && !rowReaches({ affects: "enemies" }, { originDisposition: o.side, disposition: t.side, isOrigin: t.actor === o.actor || t.actor.uuid === o.actor.uuid });
}
export const echoRounds = n => (Math.trunc(Number(n)) > 0 ? { extraRounds: Math.trunc(Number(n)) } : {});

/** The trait and Attribute slugs a rule's `when` names (its terms, inside an or). */
const namedSlugs = (when, out = new Set()) => {
  for (const t of when ?? []) {
    if (typeof t === "string") { const m = t.match(/^(?:action:trait|roll:attribute):(.+)$/); if (m) out.add(m[1]); }
    else if (Array.isArray(t?.or)) namedSlugs(t.or, out);
    else if (Array.isArray(t?.and)) namedSlugs(t.and, out);
  }
  return out;
};
/** Notes of the actor's effects that apply to rolls with this attribute (a note names its Attributes: no roll in hand). */
export function notesFor(actor, attrKey) {
  const out = [], k = toSlug("attribute", attrKey);
  for (const { rule, effect } of rulesOfType(actor, "rolls")) {
    const n = rule.showsNote;
    if (!n || !(n.title || n.text)) continue;
    if (namedSlugs(rule.when).has(k)) out.push({ name: shortName(effect.name), title: n.title || shortName(effect.name), text: n.text });
  }
  return out;
}

/** Predicate (the creature's own state's modifiers, derivedMods): all listed traits present, at least one of "any" (if given), none of "none". */
export const matches = (m, traits) => (m.all ?? []).every(t => traits.has(t))
  && (!(m.any?.length) || m.any.some(t => traits.has(t)))
  && !(m.none ?? m.not ?? []).some(t => traits.has(t));

/** v0.0.750 (the Effect redesign, stage 5): does a rule's `when` hold for this roll's things (the roll class: what is rolled or used)? */
export const rollPartHolds = (r, e, facts) => ruleHolds(r, facts, e, ["roll"]);
/** v0.0.749 (stage 4): why a rule's roll part misses ("only [Melee] Actions", "only their Shove"), or "" when it holds. */
export function rollPartWhy(r, e, facts) {
  const t = testRule(r, facts, e, ["roll"]);
  if (t.answer === "holds") return "";
  return t.answer !== "invalid" && JSON.stringify(t.miss?.term ?? "").includes("origin") && !e?.origin && !e?.passive ? "it names its origin and has none" : whyNotWords(r, t.miss, namesOf(e));   // 4.6 row 1
}
/** Does a rule test the target (its target-class terms: target, user, aim)? Tested once for each target (decision 6). */
const testsTarget = r => hasTerms(r, ["target"]);
/** The predicate a ledger line keeps (the roll dialog's fallback "why"): its roll's and target's terms in words. */
const predText = r => whenText((r.when ?? []).filter(t => termClass(t) !== "now")) || "Any roll";

/** The Empowered values that a creature's effects give to the damage of an Action with these traits: { empowered: [{ name, n }], enfeebled: [] }. */
export function damageSteps(actor, traits, target = null, { newAction = false, targets = null, ap = null } = {}) {
  const out = { empowered: [], enfeebled: [] };
  const empEffects = new Set();
  let facts = null;
  for (const { rule, effect } of rulesOfType(actor, "rolls", { target, newAction })) {
    if (rule.whoseRolls !== "theirs" || !rule.empowered) continue;
    facts ??= forTarget(rollFacts(actor, traits, { targets: targets?.map(t => t.uuid) ?? null, ap }), target);   // v0.1.3 (C13): action:targets, action:ap
    if (!ruleHolds(rule, facts, effect, ["roll", "target"])) continue;
    if (rule.empowered.amount > 0) {
      const sp = rule.nextRollOnly && rule.id ? { spend: `${effect.id}|${rule.id}` } : {};
      out.empowered.push({ name: shortName(effect.name), n: 1, inc: false, ...sp });
      empEffects.add(effect.id);
    }
  }
  for (const e of actor?.effects ?? []) {
    if (!e.disabled && !effectOff(actor, e) && e.statuses?.has?.("empowered") && !empEffects.has(e.id) && effectRules(e).length === 0) {
      out.empowered.push({ name: baseNameOf(e), n: 1 });
    }
  }
  return out;
}

/** A one-off effect from a @Boon button: N boons (banes when negative) on the creature's next matching roll, ending at the end of its turn or after some rounds.
 *  v0.1.55: next "save": its next Save; aim: only against that creature (vs:target); the amount is the Effect's value, so of two from one card the higher counts. */
export async function applyBoonEffect(actor, cfg, origin) {
  if (!actor.isOwner) return game.socket.emit(SOCKET, { type: "applyBoon", actorUuid: actor.uuid, cfg, origin });
  const n = Number(cfg.n) || 0;
  if (!n) return;
  const traits = cfg.traits ?? [];
  const save = cfg.next === "save", what = save ? "Save" : traits.length ? traits.map(t => TWOD12.traits[t] ?? t).join(" ") : "Roll", card = origin?.cause?.actionName ?? "";
  const bb = bbKey(cfg.bb);   // v0.0.301 (PACK BB): a named one; v0.0.780: "1 Bane (Pressure)", the name after the amount
  const given = cfg.name && !/\d\s+(?:boon|bane)/i.test(cfg.name) ? cfg.name : "";   // v0.1.55: the button's "gains 1 Boon" is no name: its card's ("Feint (Boon)")
  const name = given || (card && `${card} (${n < 0 ? "Bane" : "Boon"}) ${Math.abs(n)}`) || cfg.name || `${bbAmount(Math.abs(n), bb, n < 0 ? "Bane" : "Boon")} on the next ${what}`;
  const d = Number(cfg.rounds) > 0 ? { until: "rounds", rounds: Number(cfg.rounds) + (Number(origin?.extraRounds) || 0) } : { until: "endOfTurn", rounds: 1 };
  const own = combatantOf(actor);
  // v0.0.750 (stage 5): the new shapes (a `when` of its traits; Ends: theyRoll, their next roll of any kind, or theyUseAction with its traits)
  const tw = save ? ["roll:save"] : traits.map(t => `action:trait:${toSlug("trait", t)}`), rw = [...tw, ...(cfg.aim ? ["target:is:aim"] : [])], uw = [...tw, ...(cfg.aim ? ["action:targets:aim"] : [])];
  const rules = [normRule({ id: "boon", ruleType: "rolls", whoseRolls: "theirs", ...(rw.length ? { when: rw } : {}), boonsAndBanes: { ...(n > 0 ? { boons: 1 } : { banes: 1 }), timesValue: true, ...(bb ? { named: bb } : {}) } })];
  const ends = normEnds({ duration: d.until === "rounds" ? { until: "rounds", rounds: d.rounds } : { until: "endOfTurn" }, ...(save ? { theyRoll: { when: tw } } : cfg.next === "roll" && !uw.length ? { theyRoll: true } : uw.length ? { theyUseAction: { when: uw } } : {}) });
  await actor.createEmbeddedDocuments("ActiveEffect", [{
    name, img: n < 0 ? "icons/svg/downgrade.svg" : "icons/svg/upgrade.svg", origin: origin?.actorUuid ?? null, showIcon: 2,
    flags: { [F]: {
      duration: d, remaining: d.rounds, slotInit: slotOf(own), originSlot: origin?.slot ?? null,
      originCombatantId: origin?.combatantId ?? "", anchorSlot: origin?.anchorSlot ?? null, anchorCombatantId: origin?.anchorCombatantId ?? "", appliedRound: origin?.round ?? null, appliedTurn: origin?.turn ?? null, cause: causeFrom(origin),   // v0.1.41: its cause, as any Effect's
      description: "", rules, ends, ifAppliedAgain: {}, spent: [], value: Math.abs(n), ...(cfg.aim ? { aimUuid: cfg.aim } : {}), ...(cfg.slug ? { slug: `boon-${cfg.slug}` } : {})   // v0.0.781: its card's
    } }
  }]);
}


export { shortName };   // rulequery.mjs's: other modules read it from here

/**
 * Banes from the creature's own state. Exhausted N emits Banes via its own canonical ActiveEffect rule when present;
 * falls back to `system.exhausted` only if no Exhausted ActiveEffect with an `act` rule is present.
 */
export function derivedMods(actor) {
  const out = [];
  if ((actor?.itemTypes?.weapon ?? []).some(w => w.system.wielded && w.system.traits?.has?.("twohanded") && (w.system.hands ?? 1) < 2)) out.push({ id: "syn:onehand", name: "Two-handed weapon in one hand", boons: 0, banes: 3, all: ["strike", "weapon", "__twohanded"], any: [], none: [] });
  const exh = Math.max(0, Math.trunc(Number(actor?.system?.exhaustedNow ?? actor?.system?.exhausted ?? 0)) || 0);   // v0.0.881: a card's Exhausted too
  const hasExhRule = exh > 0 && [...(actor?.effects ?? [])].some(e => !e.disabled && isExhaustedFx(e) && effectRules(e).some(r => r.ruleType === "rolls" && r.boonsAndBanes));
  if (exh && !hasExhRule) out.push({ id: "syn:exh", name: `Exhausted ${exh}`, boons: 0, banes: exh, all: [], any: [], none: [] });
  return out;
}

const onceText = r => (r.oncePer === "round" ? " (once a round)" : "");
export const bbOf = m => bbKey(m?.boonsAndBanes?.named ?? m?.bb?.name ?? m?.bb);   // v0.0.741: Prone's rules name their b/b Field (no name check)
const bbText = (m, e) => { const k = bbOf(m, e); return k ? ` (${BB_NAMES[k]})` : ""; };
const kOf = (byValue, e) => (byValue ? effectValue(e) : 1);
/**
 * v0.0.747 (final-spec decision 5b, 4.6 row 7; book, Chapter 1): a saver's "rolls against them" rules at a Save Action, turned around. Each rule
 * that holds for the Save Action used against it (its traits, its user) gives the saver's Save the other side: a Boon becomes a Bane of the same
 * name and number, a Bane a Boon, Favored Doomed and Doomed Favored. The same effect counts once (rulesOfType: Vulnerable's highest). Returns modifierList entries.
 */
export function saveTurnAround(saver, user, actionTraits = []) {
  if (!saver) return [];
  const traits = new Set([...(actionTraits ?? [])].filter(t => !/^__(?!path:|school:|circle:)/.test(String(t))));
  const f = againstFacts(saver, user ?? null, traits);
  const out = [];
  for (const { rule: r, effect: e, index: i } of rulesOfType(saver, "rolls", { target: user ?? null })) {
    const bb = r.boonsAndBanes;
    if (r.whoseRolls !== "againstThem" || !bb || !(bb.boons || bb.banes || bb.favored || bb.doomed)) continue;
    if (!ruleHolds(r, f, e, ["roll", "target"])) continue;
    const k = kOf(bb.timesValue, e);
    out.push({ id: `turn|${e.id}:${i}`, name: shortName(e.name), boons: (Number(bb.banes) || 0) * k, banes: (Number(bb.boons) || 0) * k,
      ...(bb.doomed ? { favored: true } : {}), ...(bb.favored ? { doomed: true } : {}), bb: bbOf(r, e), match: true, turned: true,
      text: ruleText(r, e), where: "on you", lasts: lastsOf(e) });
  }
  return out;
}
/**
 * v0.1.37 (Veiled Cast: "or its targets take 1 Bane (Pressure) on their Saves"): what the user's own rules give the Saves against their [Save] Action
 * (`rolls` savesAgainstThem), as saveRowMods takes a saver's modifiers. Read once, as the Action is used, before what ends on that use is gone; the Save
 * card keeps it (cfg.userGives), so a new target has it too, and an area's later Saves what isn't for one use alone (v0.1.39, once: this use ends its Effect). traits: the Action's (rollTraits); opts: ap, targets (creatures).
 */
export function savesAgainst(user, traits, opts = {}) {
  if (!user) return [];
  const f = rollFacts(user, traits, { ...opts, targets: opts.targets?.map(t => t.uuid) ?? null }), out = [];
  const ending = endedByUse(user, traits, { ...opts, targets: opts.targets?.map(t => t.uuid) ?? null });
  for (const { rule: r, effect: e, index: i } of rulesOfType(user, "rolls", { event: f })) {
    const bb = r.boonsAndBanes;
    if (r.whoseRolls !== "savesAgainstThem" || !bb || !ruleHolds(r, f, e)) continue;
    const k = kOf(bb.timesValue, e);
    out.push({ id: `user|${e.id}:${i}`, name: shortName(e.name), boons: (Number(bb.boons) || 0) * k, banes: (Number(bb.banes) || 0) * k, ...(bb.favored ? { favored: true } : {}), ...(bb.doomed ? { doomed: true } : {}),
      bb: bbOf(r, e), match: true, text: ruleText(r, e), where: `from ${user.name}`, lasts: "", ...(ending.has(e.id) ? { once: true } : {}) });
  }
  return out;
}
const condNamesOf = e => {
  const s = new Set([...(e?.statuses ?? [])].map(x => String(x).toLowerCase()));
  const bn = shortName(flagOf(e, "baseName") ?? e?.name ?? "").trim().toLowerCase().replace(/\s+\d+\s*$/, "").replace(/\s*\(.*\)\s*$/, "");
  if (bn) s.add(bn);
  return s;
};

/**
 * v0.0.647 (the roll dialog, option D, step 3): what a ledger line says under its name: the rule's own sentence, where it sits ("on you", "on Orc
 * Warrior") and how long it lasts ("EoT", "2 rounds"). Never a hover: the dialog writes it.
 */
const lastsOf = e => {
  const d = e?.flags?.twod12?.duration ?? {}, left = e?.flags?.twod12?.remaining;
  if (eotWord(d.until)) return eotWord(d.until);
  if (d.until === "fading") return "Fading";
  if (d.until === "endOfEncounter") return "EoE";
  if (d.until === "sleep") return "until a Sleep";
  if (d.until === "rounds") return roundsSaid(left ?? d.rounds ?? 1);
  return "";
};
const ruleText = (r, e) => { try { return plainText(sentence(r, { host: "effect", originName: e?.origin ? "its origin" : "" })); } catch { return ""; } };
// v0.0.649 (the roll dialog, option D, step 5): opt-in { withDropped }: what the list skips today comes back with match: false and naWhy (a rule
// whose gate is closed, once a round and used, a Condition another rule ignores, one aimed at another creature); only the roll dialog asks
// (rollinput.mjs), with newAction (v0.0.951: the window of a new Action leaves out what ends when it starts, rulequery.mjs activeEntries); resolveModifiers, the cards and the Save card keep today's list, so a dropped rule is drawn and counted only when the player switches it on by hand (v0.0.652, the chip's force)
export function modifierList(actor, traits, targetActors = [], from = null, { withDropped = false, newAction = false, ap = null } = {}) {
  const out = [], again = twinSeen();   // v0.1.5: the same effect from two origins, once on one roll
  // v0.0.750 (the Effect redesign, stage 5): the roll's facts, built once (rulequery.mjs rollFacts); each rule's `when` read at its point: its now
  // terms by rulesOfType, its roll's terms over the roll, its target's terms once for each target (decision 6: Hide (Tier 3)'s Bane goes on the
  // line of the target that is its origin). A rule that names an Action (Cornered) or a creature (Feint's Boon) the roll misses shows an n/a chip
  // with its reason (4.6 row 8). Shifting Aim's "moved since its last Strike" and Cornered's Shove are read here too (no hooks.mjs chips).
  const tUuids = (targetActors ?? []).map(t => t?.uuid).filter(Boolean);
  // v0.1.3: ap, the printed AP of the Version the roll is for ("1 Boon with Actions of 2 AP or more"); a Save or a Check has none
  const fBy = rollFacts(actor, traits, { from, targets: tUuids, ap }), fNoFrom = rollFacts(actor, traits, { targets: tUuids, ap });
  for (const m of derivedMods(actor)) out.push({ id: m.id, name: m.name, boons: m.boons, banes: m.banes, bb: bbKey(m.bb), match: matches(m, traits), predicate: "", where: "on you" });
  // The conditions a rule ignores for this roll (rolls: ignores.conditions)
  const ignoredConds = new Set();
  if (ignoredBy(actor, "daunted", traits, targetActors, { ap }).length > 0) ignoredConds.add("daunted");
  for (const { rule, effect } of rulesOfType(actor, "rolls")) {
    if (rule.whoseRolls === "theirs" && rule.ignores?.conditions?.length && ignoreHolds(rule, effect, fNoFrom, targetActors)) {   // v0.1.3 (R10): against these creatures
      for (const c of rule.ignores.conditions) ignoredConds.add(String(c).toLowerCase());
    }
  }
  const dropped = [];
  const lineOf = (r, e, i, extra = {}) => {
    const bb = r.boonsAndBanes, k = kOf(bb.timesValue, e);
    return { id: `${e.id}:${i}`, name: shortName(e.name), boons: (Number(bb.boons) || 0) * k, banes: (Number(bb.banes) || 0) * k,
      ...(bb.favored ? { favored: true } : {}), ...(bb.doomed ? { doomed: true } : {}), bb: bbOf(r, e), ...extra };
  };
  for (const { rule: r, effect: e, index: i, inactive, why, twin } of rulesOfType(actor, "rolls", { withInactive: withDropped, event: fBy, newAction })) {   // v0.0.772 (P2, C6): the roll's facts, for a drawback switch limited to it
    const bb = r.boonsAndBanes;
    if (r.whoseRolls !== "theirs" || !bb || !(bb.boons || bb.banes || bb.favored || bb.doomed)) continue;
    const drop = (naWhy, used = false) => { if (withDropped) dropped.push({ r, e, i, naWhy, used }); };
    if (inactive) { drop(why); continue; }
    if (ignoredConds.size && [...condNamesOf(e)].some(c => ignoredConds.has(c))) { drop(`one of your rules ignores ${shortName(e.name)} for this Action`); continue; }
    const once = r.oncePer === "round" ? onceKey(e, "m", i) : "";
    if (once && onceBlocked(actor, once)) { drop("used once this round already", true); continue; }
    const match = rollPartHolds(r, e, fBy);
    if (match && !testsTarget(r) && again({ twin })) continue;
    const base = lineOf(r, e, i, {
      match, predicate: predText(r) + onceText(r) + bbText(r, e),
      text: ruleText(r, e), where: "on you", lasts: lastsOf(e),
      ...(once ? { once, onceActor: actor.uuid } : {}),
      ...(r.nextRollOnly && r.id ? { spend: `${e.id}|${r.id}`, spendActor: actor.uuid } : {})
    });
    if (!match) base.naWhy = rollPartWhy(r, e, fBy);   // v0.0.749 (stage 4): "only [Strike] Actions", "only their Shove" (4.6 rows 8, 9)
    if (!testsTarget(r)) { out.push(base); continue; }
    // decision 6: the target's terms once for each target; none holds: an n/a line with the first target's reason
    let miss = null;
    const hit = targetActors.filter(t => { if (!t) return false; const x = testRule(r, forTarget(fBy, t), e, ["target"]); if (x.answer !== "holds") miss ??= x; return x.answer === "holds"; });
    for (const t of hit) if (!match || !again({ twin }, t.uuid)) out.push({ ...base, id: `${t.uuid}|${e.id}:${i}`, name: base.name.includes(`(${t.name})`) ? base.name : `${base.name} (${t.name})`, predicate: `Against ${t.name}: ${base.predicate}` });
    if (!hit.length) {
      const m = miss ?? testRule(r, forTarget(fBy, null), e, ["target"]);
      const naWhy = m.answer !== "invalid" && JSON.stringify(m.miss?.term ?? "").includes("origin") && !e.origin ? "it names its origin and has none" : whyNotWords(r, m.miss, namesOf(e));
      if (withDropped || (r.when ?? []).some(t => JSON.stringify(t).includes(":aim"))) out.push({ ...base, match: false, naWhy });   // 4.6 row 8
    }
  }
  for (const { r, e, i, naWhy, used } of dropped) out.push(lineOf(r, e, i, { match: false, naWhy, ...(used ? { used } : {}), dropped: true, predicate: "", text: ruleText(r, e), where: "on you", lasts: lastsOf(e) }));
  // Effects on the target that change rolls made against it (Prone, Vulnerable, etc.)
  for (const t of targetActors) {
    const fAg = againstFacts(t, actor, traits, { ap, targets: tUuids });
    for (const { rule: r, effect: e, index: i, inactive, why, twin } of rulesOfType(t, "rolls", { target: actor, withInactive: withDropped })) {
      const bb = r.boonsAndBanes;
      if (r.whoseRolls !== "againstThem" || !bb || !(bb.boons || bb.banes || bb.favored || bb.doomed)) continue;
      if (inactive) {
        out.push(lineOf(r, e, i, { id: `${t.uuid}|${e.id}:${i}`, name: `${shortName(e.name)} (${t.name})`, match: false, naWhy: why, dropped: true, predicate: "", text: ruleText(r, e), where: `on ${t.name}`, lasts: lastsOf(e) }));
        continue;
      }
      const once = r.oncePer === "round" ? onceKey(e, "m", i) : "";
      if (once && onceBlocked(t, once)) continue;
      // v0.0.809 (the auto test armor-almain on v0.0.807: Almain Rivet missing when Durgan isn't flanked): a rule on the target whose terms don't hold
      // is an n/a line with its reason when the window asks for them (withDropped), as the roller's own rules are
      if (testsTarget(r) && !ruleHolds(r, fAg, e, ["target"])) {
        if (withDropped) { const m = testRule(r, fAg, e, ["target"]); out.push(lineOf(r, e, i, { id: `${t.uuid}|${e.id}:${i}`, name: `${shortName(e.name)} (${t.name})`, match: false, naWhy: whyNotWords(r, m.miss, namesOf(e)), predicate: "", text: ruleText(r, e), where: `on ${t.name}`, lasts: lastsOf(e) })); }
        continue;
      }
      const match = rollPartHolds(r, e, fAg);
      if (match && again({ twin }, t.uuid)) continue;
      out.push(lineOf(r, e, i, {
        ...(r.nextRollOnly && r.id ? { spend: `${e.id}|${r.id}`, spendActor: t.uuid } : {}),
        id: `${t.uuid}|${e.id}:${i}`,
        name: `${shortName(e.name)} (${t.name})`,
        match,
        ...(match ? {} : { naWhy: rollPartWhy(r, e, fAg) }),   // v0.0.749 (stage 4): "only [Melee] Actions" on the target's line
        predicate: `Against ${t.name}: ${predText(r)}${onceText(r)}${bbText(r, e)}`,
        text: ruleText(r, e), where: `on ${t.name}`, lasts: lastsOf(e),
        ...(once ? { once, onceActor: t.uuid } : {})
      }));
    }
  }
  return out;
}

/** The map's modifiers that are about one target, not about you (rollinput.mjs: that creature's box); with several targets their ids name it ("syn:cover|<actor uuid>"). */
export const ONE_TARGET_SYN = new Set(["cover", "obscured", "obscured-you", "range", "long", "engaged-target", "flanking", "hidden", "hidden-you", "hidden-na", "obscured-na"]);
const synKind = id => (String(id).startsWith("syn:") ? String(id).slice(4).split("|")[0] : "");
/**
 * v0.0.962 (book, Chapter 1, Save Actions): is this modifier of a roll the target's side? Its Cover and its "rolls against them" rules change only its
 * own Save (saveTurnAround, saveRowMods add them there), and v0.0.980 (Lucas: "saves targeting specific creature is"): how you perceive it is yours, turned around as your other Banes. The rest is yours, one target's or everyone's
 * (a rule of yours that asks about the target, Flanking, range).
 */
export function theirSideOfSave(actor, id) {
  const k = synKind(id);
  if (k) return k === "cover";
  const [owner, rest] = String(id).includes("|") ? String(id).split("|") : [null, String(id)];
  if (!owner) return false;
  const [eid, idx] = rest.split(":"), find = a => allEffects(a).find(e => e.id === eid) ?? a?.effects?.get?.(eid) ?? null;
  let holder = null; try { holder = fromUuidSync(owner); } catch (e) { /* none */ }
  return effectRules(find(holder?.actor ?? holder) ?? find(actor))?.[Number(idx)]?.whoseRolls === "againstThem";
}
/**
 * What a Save Action's user gives the Saves (calc.mjs saveTurned), without the target's side: { boons, favored } for every target, and by: the targets
 * for whom it differs ([{ uuid, boons, favored }], their token's uuid), because one of your own modifiers counts against them alone.
 * targets: [{ uuid, actorUuid }]; hand: what the roll window adds for all ({ boons, banes, favored, doomed }).
 */
export function saveUserSide(actor, ids, extra = [], targets = [], hand = {}) {
  const mine = (ids ?? []).filter(id => !theirSideOfSave(actor, id));
  const ownerOf = id => { const s = String(id); return s.includes("|") ? s.split("|")[s.startsWith("syn:") ? 1 : 0] : ONE_TARGET_SYN.has(synKind(s)) ? "one" : null; };
  const turn = list => { const f = resolveModifiers(actor, list, extra); return saveTurned(f.boons + (hand.boons ?? 0), f.banes + (hand.banes ?? 0), !!f.favored || !!hand.favored, !!f.doomed || !!hand.doomed); };
  const all = turn(mine.filter(id => ownerOf(id) === null));
  const by = targets.map(t => ({ uuid: t.uuid, ...turn(mine.filter(id => [null, "one", t.actorUuid].includes(ownerOf(id)))) })).filter(x => x.boons !== all.boons || x.favored !== all.favored);
  return { ...all, by };
}

/** The name of the creature an Effect is aimed at (its uuid), for an n/a chip's reason; "the creature it is aimed at" when it can't be read. */
const aimName = uuid => { try { const d = uuid && globalThis.fromUuidSync?.(uuid); return d?.name ?? d?.actor?.name ?? "the creature it is aimed at"; } catch { return "the creature it is aimed at"; } };
/** v0.0.186: the "once per round" modifiers that were in this roll (selected in the dialog) are used: remembered on the creature that has them. */
export async function useOnceModifiers(actor, traits, targetActors = [], from = null, selected = []) {
  const ids = new Set((Array.isArray(selected) ? selected : [selected]).filter(Boolean).map(String));
  const byActor = new Map([actor, ...targetActors].filter(Boolean).map(a => [a.uuid, a]));
  const keys = new Map(), spends = new Map();
  // Collect both once-per-round and Next-one-only spend keys in a single pass before mutating either.
  for (const m of modifierList(actor, traits, targetActors, from)) {
    if (!ids.has(String(m.id))) continue;
    if (m.once) { if (!keys.has(m.onceActor)) keys.set(m.onceActor, []); keys.get(m.onceActor).push(m.once); }
    if (m.spend) { if (!spends.has(m.spendActor)) spends.set(m.spendActor, []); spends.get(m.spendActor).push(m.spend); }
  }
  const { markOnce, markSpent } = await import("./automation.mjs");
  for (const [uuid, list] of keys) { const a = byActor.get(uuid); if (a) await markOnce(a, list); }
  for (const [uuid, list] of spends) { const a = byActor.get(uuid); if (a) await markSpent(a, list); }
}

/** Sum of the chosen modifiers ("effectId:ruleIndex" ids). */
export function resolveModifiers(actor, ids, extra = []) {
  const sources = [];
  let favored = false, doomed = false;
  const favBy = [], doomBy = [];
  for (const id of ids ?? []) {
    if (/^(?:syn:|turn\||user\|)/.test(String(id))) {   // v0.1.24: a saver's rule turned around (saveTurnAround) has its Boons and Banes on the other side already
      const m = [...derivedMods(actor), ...extra].find(x => x.id === id);
      if (m) {
        sources.push({ name: m.name, boons: m.boons ?? 0, banes: m.banes ?? 0, bb: bbKey(m.bb) });
        if (m.favored) { favored = true; favBy.push(m.name); }
        if (m.doomed) { doomed = true; doomBy.push(m.name); }
      }
      continue;
    }
    const [owner, rest] = id.includes("|") ? id.split("|") : [null, id];
    const [eid, idx] = rest.split(":");
    const holder = owner ? (typeof fromUuidSync === "function" ? fromUuidSync(owner) : null) : actor;
    const findIn = a => a?.effects?.get?.(eid) ?? (String(eid).startsWith("passive-") ? allEffects(a).find(x => x.id === eid) : null);
    const e = findIn(holder) ?? (owner ? findIn(actor) : null);
    const r = effectRules(e)?.[Number(idx)];
    const bb = r?.ruleType === "rolls" ? r.boonsAndBanes : null;
    if (!bb) continue;
    const k = kOf(bb.timesValue, e);
    sources.push({ name: shortName(e.name), boons: (Number(bb.boons) || 0) * k, banes: (Number(bb.banes) || 0) * k, bb: bbOf(r, e) });
    if (bb.favored) { favored = true; favBy.push(shortName(e.name)); }
    if (bb.doomed) { doomed = true; doomBy.push(shortName(e.name)); }
  }
  const n = bbCount(sources);
  return { boons: n.boons, banes: n.banes, sources, groups: n.groups, favored, doomed, favBy, doomBy };
}

/** The radius (in squares, from the token's center) of a light of size N around a creature whose token is `half` squares wide from its center (lightradius.mjs draws it so). */
export const lightRadius = (n, half = 0.5) => (Number(n) > 0 ? Number(n) + half : 0);

const lightRuleOf = rules => (rules ?? []).find(r => r.ruleType === "senses" && r.light)?.light ?? null;
/**
 * Pure: several lights ({ bright, dim }, dim the squares past the bright ones) as the one a token can shed; null for none. The book, Chapter 3, Light:
 * "Light never makes a square darker: where several lights reach, use the brightest one.": the most Bright, its Dim out to the farthest reach of any.
 */
export function brightestLight(lights) {
  const on = [...(lights ?? [])].filter(l => Number(l?.bright) > 0 || Number(l?.dim) > 0), bright = l => Number(l.bright) || 0, reach = l => bright(l) + (Number(l.dim) || 0);
  if (!on.length) return null;
  const best = on.sort((a, b) => bright(b) - bright(a) || reach(b) - reach(a))[0];
  return { ...best, dim: Math.max(...on.map(reach)) - bright(best) };
}
const lightRuns = new Map();
/**
 * v0.1.3 (the Effects review): a creature's tokens show the brightest light its rules shed now, or their own again when none does. The token's own
 * light is kept on the token (flags.twod12.ownLight), written when the first light comes and cleared when the last one goes, so the order in which
 * they end doesn't matter; the token's light changed by hand meanwhile is overwritten. Called when anything its rules ask changes
 * (standing.mjs, v0.1.8: an Effect's, a Feature's, a worn or held item's); one after another for a creature, each reading its Effects as they are then.
 */
export function refreshLight(actor) {
  if (!actor) return Promise.resolve();
  const key = actor.uuid ?? actor, run = (lightRuns.get(key) ?? Promise.resolve()).then(() => refreshLightNow(actor)).catch(e => console.warn("twod12 | token light", e));
  lightRuns.set(key, run);
  run.then(() => { if (lightRuns.get(key) === run) lightRuns.delete(key); });
  return run;
}
/** The tokens whose light follows its rules: the scene on view, and one lit on another scene (found by its flag). */
export function lightTokens(actor) {
  const here = actor.getActiveTokens?.(false, true) ?? [];
  return [...here, ...(actor.getDependentTokens?.({ linked: true }) ?? []).filter(td => !here.includes(td) && td.getFlag?.(F, "ownLight"))];
}
async function refreshLightNow(actor) {
  for (const td of lightTokens(actor)) {
    const own = td.getFlag?.(F, "ownLight") ?? null, dist = td.parent?.grid?.distance ?? canvas.scene?.grid?.distance ?? 1;
    const light = brightestLight(rulesOfType(td.actor ?? actor, "senses").map(x => x.rule.light));
    if (light) {
      const bright = Number(light.bright) || 0, alpha = Number.isFinite(Number(light.alpha)) ? Math.min(1, Math.max(0, Number(light.alpha))) : 0.5, l = td.light ?? {};
      await td.update({ "light.bright": bright * dist, "light.dim": (bright + (Number(light.dim) || 0)) * dist, "light.color": light.color || null, "light.alpha": alpha,
        "light.animation.type": light.animation?.type || null, "light.animation.speed": Number(light.animation?.speed) || 5, "light.animation.intensity": Number(light.animation?.intensity) || 5,
        ...(own ? {} : { [`flags.${F}.ownLight`]: { bright: l.bright ?? 0, dim: l.dim ?? 0, color: l.color ?? null, alpha: l.alpha ?? 0.5, animation: { type: l.animation?.type ?? null, speed: l.animation?.speed ?? 5, intensity: l.animation?.intensity ?? 5 } } }) });
    } else if (own) {
      await td.update({ "light.bright": own.bright, "light.dim": own.dim, "light.color": own.color, "light.alpha": own.alpha,
        "light.animation.type": own.animation?.type ?? null, "light.animation.speed": own.animation?.speed ?? 5, "light.animation.intensity": own.animation?.intensity ?? 5, ...unset(`flags.${F}.ownLight`) });
    }
  }
}

/** v0.0.317 (Lucas): an effect that needs an origin is named with it, "Daunted (Ogre)": the HUD's card, the sheet and the chips say of whom. */
export function withOriginName(name, sys, originUuid, actor = null) {
  if (!needsOrigin(sys) || !originUuid || originUuid === actor?.uuid) return name;
  let who = ""; try { who = globalThis.fromUuidSync?.(originUuid)?.name ?? ""; } catch (e) { who = ""; }
  return who ? `${name} (${who})` : name;
}

/** Apply `@Condition[lingering|...]` overrides onto `rules[]` (an atMoment turnEnd damage) and `ends.save`. Pure. */
export function applyBleedOverride(rules, ends, b) {
  if (!b) return { rules, ends };
  let patched = false;
  const nextRules = rules.map(r => {
    if (!patched && r.ruleType === "atMoment" && r.moment === "turnEnd" && r.does === "damage") {
      patched = true;
      const o = { ...r, ...(b.dmg ? { dice: String(b.dmg) } : {}) };
      if (b.pool !== undefined && b.pool !== "") o.pool = b.pool;
      if (b.sub !== undefined) { if (b.sub) o.subtype = b.sub; else delete o.subtype; }
      return normRule(o);
    }
    return r;
  });
  if (!patched) nextRules.push(normRule({ id: "ling", ruleType: "atMoment", moment: "turnEnd", when: ["user:is:self"], does: "damage", dice: String(b.dmg || "1"), ...(b.pool ? { pool: b.pool } : {}), ...(b.sub ? { subtype: b.sub } : {}) }));
  const sv = ends.save ?? {};
  const nextEnds = normEnds({
    ...ends,
    save: {
      attribute: b.attrs?.length ? attrsToSaveAttr(b.attrs) : (sv.attribute ?? "body"),
      dc: Number(b.dc) ? Number(b.dc) : (sv.dc ?? 13),
      rolled: sv.rolled ?? "withShakeOff",
      onTier2: sv.onTier2 ?? "halvedAndEnds"
    }
  });
  return { rules: nextRules, ends: nextEnds };
}

/** v0.0.424 (Lucas, Chapter 8): does the effect the creature has count as "the same one again" (its duration and value kept)? Always, but for a
 *  condition with a source given by a different creature: then the new one replaces it. Pure. */
export const sameSourceKeeps = (sys, have, originUuid) => !needsOrigin(sys) || String(have?.origin ?? "") === String(originUuid ?? "");
/**
 * v0.0.742 (the Effects engine, Stage 6): an applied Effect's cause (v0.0.750: was its context), from what its sender passed: origin.cause =
 * { actionName, tier, ap, traits } (the Action that gave it, the Tier it got on this creature, the Version's AP, its traits); the action falls
 * back to srcName and the traits to the origin's. Stored on the applied Effect (flags.twod12.cause); its rules read it (cause:* facts, @cause.k). Pure.
 */
export function causeFrom(origin) {
  const iter = x => !!x && typeof x !== "string" && typeof x[Symbol.iterator] === "function";
  const c = origin?.cause ?? {}, n = v => (v === null || v === undefined || v === "" || !Number.isFinite(Number(v)) ? null : Math.trunc(Number(v)));
  const tier = n(c.tier);
  return { originUuid: String(origin?.actorUuid ?? ""), actionName: srcNameOf(c.actionName ?? origin?.srcName), tier: tier > 0 ? Math.min(3, tier) : 0, ap: n(c.ap),
    traits: [...new Set([...(iter(c.traits) ? c.traits : iter(origin?.traits) ? origin.traits : [])].map(String).filter(Boolean))],
    ...(c.answers ? { answers: String(c.answers) } : {}) };   // v0.1.34: whose Action the Reaction that gave it answered
}
/** v0.0.750 (stage 5): does an Effect's rule or ending name its aim (the creature it is aimed at: flags.twod12.aimUuid)? */
export const namesAim = (rules, ends = {}) => JSON.stringify([rules ?? [], ends ?? {}]).includes(":aim\"");
/**
 * v0.0.772 (stage 7c; proposal section 4.3): what an Effect being put on is, for the moment effectGain (the `applied` subject): its Condition (a
 * slug, with its value on a valued one), its Effect slug, and how long it lasts in rounds (until the end of a turn, 1 round or none of its own: 1;
 * a Zone's or an Aura's (while inside, Q6), the encounter's or a Save's: 99).
 */
export function gainView(item, over = null, extra = {}) {
  const s = item?.system ?? {}, ends = itemEnds(s);
  const d = over?.duration ?? ends.duration ?? null;
  const inside = !!(extra.zoneFrom || extra.auraFrom);
  const rounds = inside || ["endOfEncounter", "sleep"].includes(d?.until) || (!d && ends.save) ? 99 : d?.until === "rounds" || d?.until === "fading" ? Math.max(1, Number(d.rounds) || 1) : 1;
  const slug = slugOf(item?.system?.slug || shortName(item?.name ?? "")), given = givenValue(s, over?.value), value = given ?? true;
  const cond = s.isCondition ? toSlug("condition", slug) : "";
  return { name: given !== undefined ? `${item.name} ${given}` : item?.name ?? "", condition: c => (cond && (c === cond || c === "any") ? value : false), effect: e => e === slug, rounds };
}
/** v0.0.772: the Interrupts of effectGain on these Effects (Push Through), before any is put on; the indices of those that aren't put on. */
async function askGain(actor, list, origin) {
  if (!globalThis.game?.combat?.started || !list.length) return new Set();
  try {
    const M = await import("./moment.mjs");
    return await M.effectGainMoment(actor, list.map(x => gainView(x.item, x.over, x.extra)), { by: origin?.actorUuid ?? "", traits: origin?.cause?.traits ?? [], direct: !list[0].extra?.zoneFrom && !list[0].extra?.auraFrom && !list[0].extra?.turnStart });
  } catch (e) { console.warn("twod12 | effectGain", e); return new Set(); }
}
/**
 * v0.0.871 (the book, Chapter 2, Toggle: "Using its Action again switches it off instead. Switching it off costs nothing"): the Effects of a
 * Version that are Toggles (ifAppliedAgain.toggles) its user already has from itself are switched off; true when one was. useAction asks it
 * before anything is paid or asked.
 */
export async function toggleOff(actor, version) {
  const uuids = [...new Set((version?.fx?.all ?? []).map(u => u?.uuid).filter(Boolean))];
  if (!actor || !uuids.length) return false;
  const off = [];
  for (const u of uuids) {
    let it = null; try { it = await fromUuid(u); } catch (e) { it = null; }
    if (!it || !normIfAppliedAgain(it.system?.ifAppliedAgain).toggles) continue;
    off.push(...actor.effects.filter(e => e.getFlag(F, "effectUuid") === u && String(e.origin ?? "") === actor.uuid).map(e => e.id));
  }
  if (!off.length) return false;
  await deleteEffects(actor, off);
  return true;
}
export async function createEffect(actor, item, origin, over = null, extra = {}) {
  const s = item.system;
  if (origin?.safe && (hasBleed(s) || over?.bleed) && safeSpares(origin.actorUuid, actor.uuid)) return;   // Safe
  // v0.0.871 (the book, Chapter 2, Toggle): a Toggle applied again by the same origin: the one it has ends instead (nothing is put on)
  if (normIfAppliedAgain(s.ifAppliedAgain).toggles && origin?.actorUuid) {
    const mine = actor.effects.filter(e => e.getFlag(F, "effectUuid") === item.uuid && String(e.origin ?? "") === String(origin.actorUuid));
    if (mine.length) { await deleteEffects(actor, mine.map(e => e.id)); return; }
  }
  // v0.0.772 (stage 7c): asked once before it is put on (applyEffects asks for all of an Action's at once: gainAsked); a linked one is its parent's
  if (!over?.gainAsked && !extra.linkedTo && (await askGain(actor, [{ item, over, extra }], origin)).size) return;
  let rules = itemRules(s, "effect");
  let ends = itemEnds(s);
  const again = normIfAppliedAgain(s.ifAppliedAgain);
  if (over?.bleed) ({ rules, ends } = applyBleedOverride(rules, ends, over.bleed));
  if (over?.endWhenUnthreatened) ends = normEnds({ ...ends, originStopsThreatening: true });
  // the Scoundrel's Foundry pass (Chapter 8, Staggered (X)): a limit "chosen when applied" takes its type (over.x; Reactions when none is given);
  // each type is a separate condition, with its own duration
  const chosen = chosenBlock(rules, over?.x);
  rules = chosen.rules;
  // v0.0.750 (stage 5; was v0.0.678's "vs. the target"): an Effect that names its aim takes the creature from the Action's target (over.aim)
  const aimUuid = over?.aim && namesAim(rules, ends) ? String(over.aim) : "";

  let olds = actor.effects.filter(e => e.getFlag(F, "effectUuid") === item.uuid);
  if (s.valueOptional) olds = olds.filter(e => (e.getFlag(F, "value") != null) === (givenValue(s, over?.value) !== undefined));   // v0.0.957: Hindered and Hindered 2 are kept side by side
  if (chosen.label) olds = olds.filter(e => (e.getFlag(F, "chosenLabel") ?? "Reactions") === chosen.label);
  // v0.0.686 (the audit, A1: Feint on A then on B took A's Boon away): an aimed Effect is the same one again only against the same creature
  if (aimUuid) olds = olds.filter(e => (e.getFlag(F, "aimUuid") ?? "") === aimUuid);
  const isBleed = hasBleed(s) || !!over?.bleed;
  const newBleed = isBleed ? bleedOf({ flags: { [F]: { rules, ends } } }) : null;
  // v0.1.24 (book, Chapter 8, Several Lingerings): two Lingerings of one subtype are the same kind whatever gave them (Ash Catches, a card's Lingering)
  if (newBleed && onlyLingering(rules)) olds = [...olds, ...actor.effects.filter(e => e.getFlag(F, "effectUuid") !== item.uuid && !e.disabled && bleedOf(e) && onlyLingering(effectRules(e)))];
  if (newBleed && (again.stacking === "onePerSubtype" || isBleed)) olds = olds.filter(e => sameLingeringKind(bleedOf(e), newBleed));
  if (again.stacking === "stackSeparately") olds = [];
  // v0.1.5 (Lucas, the Effects review, 18): an Effect about its origin is one for each creature that gives it, each with its own time. A Condition with a
  // source comes from one source at a time (Chapter 8: the new one replaces it, `keeps` below)
  // v0.1.43 (Lucas, 2026-12-31: "Multiple creatures can hold one creature no?"; Chapter 8, Several holders): a hold is one for each holder too
  const hold = rules.some(r => r.ruleType === "coreBehavior" && r.behavior === "heldInReach");
  if ((!s.isCondition || hold) && again.stacking !== "replace" && needsOrigin(s)) olds = olds.filter(e => sameSourceKeeps(s, e, origin?.actorUuid));
  // v0.0.779 (the new Stacking, C11, C12): an instance tied to its source (an Aura's or a Zone's, while inside; a linked one, while its parent lasts)
  // is never covered and covers nothing: each source keeps its own, rulesOfType counts one (two allies' same aura no longer delete each other's,
  // and a second parent's linked condition no longer leaves with the first parent). A new linked one is still covered by an untied one.
  const tied = e => !!(e.getFlag(F, "auraFrom") || e.getFlag(F, "zoneFrom") || e.getFlag(F, "linkedTo"));
  olds = extra.auraFrom || extra.zoneFrom ? [] : olds.filter(e => !tied(e));

  // v0.0.750 (stage 5): the applied duration { until, rounds } (final-spec 2.2), the same words as ends.duration
  const d = over?.duration ? { until: over.duration.until, rounds: over.duration.rounds ?? 1 }
    : (ends.duration ? { until: ends.duration.until, rounds: ends.duration.rounds ?? 1 } : { until: "", rounds: 1 });
  let value = givenValue(s, over?.value);
  if (d.until === "fading" && value === undefined) Object.assign(d, { until: "rounds", rounds: 1 });   // v0.0.601: Fading needs a value to fade; without one, 1 round
  if (Number(origin?.extraRounds) > 0 && d.until === "rounds") d.rounds = (Number(d.rounds) || 1) + Math.trunc(Number(origin.extraRounds));
  const keeps = e => again.stacking !== "replace" && sameSourceKeeps(s, e, origin?.actorUuid);
  // v0.1.3: with its formulas' numbers (a Guard's is what is left of it: a weaker caster's new Guard still helps once the stronger one's is used)
  const numsOf = e => { const rs = effectRules(e); return effectNumbers(rs, { actor, effect: e, value: effectValue(e) }).map((n, i) => (n !== null && rs[i].stat === "guard" ? effectGuardLeft(e) : n)); };
  // v0.1.21 (the audit, R1-006; Chapter 2: "An EoT effect you gain in these steps lasts until the end of your next turn"): an old one of the turn that ends now covers nothing
  const goesNow = e => ({ endOfTurn: turnEnding(combatantOf(actor)?.id), endOfOriginTurn: turnEnding(e.getFlag(F, "originCombatantId")) })[e.getFlag(F, "duration")?.until] ?? false;
  const regain = (until, rs) => !until && rs.some(r => r.ruleType === "actionPoints" && r.how === "regainsLess" && r.endsAtTurnEnd);   // v0.1.21 (F1-005): so it doesn't cover one of 2 rounds
  const instOf = e => ({ regain: regain(e.getFlag(F, "duration")?.until, effectRules(e)), value: Number(e.getFlag(F, "value")) || 1, over: goesNow(e), until: e.getFlag(F, "duration")?.until ?? "", rounds: Number(e.getFlag(F, "remaining")) || 1, nums: numsOf(e) });

  if (s.isCondition && origin?.actorUuid && !extra.auraFrom && !extra.zoneFrom) (await import("./affected.mjs")).noteAffected({ by: origin.actorUuid, action: causeFrom(origin).actionName, target: actor, how: "condition" });   // v0.1.35
  if (value !== undefined) value = capValue(value, s.maxValue);   // v0.0.616: its cap
  let old = olds.map(e => e.id);
  if (d.until === "fading") d.rounds = value;   // it lasts as many rounds as its value
  if (newBleed) {
    if (olds.length) {
      const avg = b => diceAvg(String(b?.dmg ?? "").replace(/!/g, ""));
      const now = Math.max(...olds.map(e => avg(bleedOf(e)) ?? -1)), next = avg(newBleed);
      if (next !== null && now >= next) return;
    }
  } else {
    // v0.0.779 (the new Stacking, C10; book, Chapter 2: each keeps its own duration, the highest applies): an instance it has that covers the new one
    // (a value at least as high, ending no sooner): nothing is made; the ones the new one covers go; the others stay, each with its own clock. A
    // condition with a source from another source, or "Always replace": the new one replaces them.
    const from = origin?.actorUuid ? effectOriginActor({ origin: origin.actorUuid }) : null;
    const now = { regain: regain(d.until, rules), value: value ?? 1, until: d.until, rounds: d.rounds, nums: effectNumbers(rules, { actor, origin: from, value: value ?? 1, cause: causeFrom(origin) }), ...(over?.duration?.lasts ?? {}) };
    // v0.1.41: a Condition from another giver or Action neither covers nor is covered: both stay. One that takes its AP the moment it is gained (Dazed) is
    // compared with all of them: a weaker one takes nothing more
    const atOnce = rules.some(r => r.ruleType === "actionPoints" && r.how === "losesNow"), me = { origin: origin?.actorUuid, action: causeFrom(origin).actionName };
    // a second Action of the same holder renews its hold (held.mjs, hands.mjs let go of one). v0.1.55: so does an Effect on the answered Action (rulequery.mjs sameKey)
    const beside = e => (s.isCondition || ends?.answeredActionOver) && !atOnce && !hold && keeps(e) && !sameGiver({ origin: e.origin, action: e.getFlag(F, "cause")?.actionName }, me);
    olds = olds.filter(e => !beside(e));
    // v0.1.49: one of its group at a time (Held Magic's [Woven]): the same source's new one ends the earlier one, so that one covers nothing
    const renewed = e => !!again.exclusiveGroup && (again.exclusiveGroupMax || 1) === 1 && !!origin?.actorUuid && e.origin === origin.actorUuid;
    const same = olds.filter(e => keeps(e) && !renewed(e));
    // v0.0.781: a tie renews (the new one replaces it, Guard and all), except a new linked one: an own instance as strong keeps it (t84)
    if (same.some(e => covers(instOf(e), now) && (extra.linkedTo || !covers(now, instOf(e))))) return;
    old = olds.filter(e => !keeps(e) || renewed(e) || covers(now, instOf(e))).map(e => e.id);
  }
  { const e2 = { ...ends }; delete e2.duration; if (d.until) e2.duration = d.until === "rounds" ? { until: "rounds", rounds: d.rounds } : { until: d.until }; ends = normEnds(e2); }
  if (old.length) await deleteEffects(actor, old);
  if (again.exclusiveGroup && origin?.actorUuid) await enforceExclusivity(actor, origin.actorUuid, again, { excludeIds: new Set(old), use: { action: causeFrom(origin).actionName, slug: slugOf(item.system?.slug || shortName(item.name)), round: origin?.round ?? null, turn: origin?.turn ?? null } });

  const sid = shortName(item.name).trim().toLowerCase();
  const baseId = sid.replace(/\s*\(.*\)\s*$/, "");
  const statuses = (CONFIG.statusEffects ?? []).some(e => e.id === sid) ? [sid] : ((CONFIG.statusEffects ?? []).some(e => e.id === baseId) ? [baseId] : []);
  const statusIcon = statuses.length ? (CONFIG.statusEffects ?? []).find(e => e.id === statuses[0])?.img : "";
  const effectImg = (statusIcon?.startsWith("systems/twod12/icons/conditions/") && (!item.img || /^(icons\/svg|systems\/twod12\/icons\/cards)\//.test(String(item.img)))) ? statusIcon : item.img;
  const own = combatantOf(actor);
  const slotInit = slotOf(own);
  const grants = grantsFromRules(rules);
  // v0.0.880 (Hammer Then Beak): a grant made "with the weapon of the Action that applied this effect": that Action's weapon (its weaponId flag), now
  if (grants.some(g => g.causeWeapon) && origin?.actorUuid) {
    try {
      const by = await fromUuid(origin.actorUuid), oa = by?.documentName === "Actor" ? by : by?.actor, nm = causeFrom(origin).actionName;
      const wid = nm ? oa?.items?.find?.(i => i.type === "action" && i.name === nm)?.getFlag?.(F, "weaponId") : "";
      if (wid) for (const g of grants) if (g.causeWeapon) g.weaponId = wid;
    } catch (e) { console.warn("twod12 | the cause's weapon", e); }
  }
  const hover = resolveHoverText({ ...s, rules, ends }, origin?.actorUuid ?? "");
  const isImmob = rules.some(r => r.ruleType === "coreBehavior" && r.behavior === "forcedMoveLock") || statuses.includes("immobilized");
  const guardRule = rules.find(r => r.ruleType === "stats" && r.stat === "guard") ?? null;
  let guardLeft;
  if (guardRule) {
    if (Number.isFinite(Number(over?.guardValue))) {
      guardLeft = Math.max(0, Math.floor(Number(over.guardValue)));
    } else {
      let oActor = actor;
      if (origin?.actorUuid) { try { const d = fromUuidSync?.(origin.actorUuid); oActor = d?.documentName === "Actor" ? d : (d?.actor ?? actor); } catch (e) { /* use actor */ } }
      const rawF = String(guardRule.amount ?? "0"), names = { actor, origin: oActor, value: value ?? 1, cause: causeFrom(origin) };   // v0.1.3 (H5): the same names with dice and without
      if (/d\d+/i.test(rawF)) {
        const ev = diceText(rawF, formulaScope(names));
        if (ev.ok && String(ev.value).trim()) {
          const { bookRoll } = await import("./explode.mjs");
          const r = await bookRoll(String(ev.value)).evaluate();
          guardLeft = Math.max(0, Math.floor(Number(r.total) || 0));
        } else guardLeft = 0;
      } else {
        guardLeft = Math.max(0, Math.floor(numberOf(rawF, { ...names, round: "none" })));
      }
    }
  }
  const sourceCopy = { rules, ends, ifAppliedAgain: again, description: s.description ?? "", hoverText: s.hoverText ?? "", autoHover: s.autoHover ?? "", hasValue: !!s.hasValue, ...(s.valueOptional ? { valueOptional: true } : {}), isCondition: !!s.isCondition, ...(s.negative ? { negative: true } : {}), appliedToUser: !!s.appliedToUser, where: s.where || "onCreature", zone: s.zone ?? {}, automation: s.automation ?? "", automationNote: s.automationNote ?? "" };
  const made = (await actor.createEmbeddedDocuments("ActiveEffect", [{
    name: value !== undefined ? `${item.name} ${value}` : (over?.bleed ? bleedText(newBleed) : withOriginName(chosen.label ? `${item.name} (${chosen.label})` : item.name, s, origin?.actorUuid, actor)), img: effectImg, origin: origin?.actorUuid ?? null, showIcon: 2, statuses,
    flags: { [F]: {
      ...extra, effectUuid: item.uuid, slug: slugOf(item.system?.slug || shortName(item.name)),   /* v0.0.771 (C9): its slug field first */ ...(chosen.label ? { chosenLabel: chosen.label } : {}),
      duration: { until: d.until, rounds: d.rounds }, remaining: d.rounds,
      ...(value !== undefined ? { value, baseName: item.name, ...(Number(s.maxValue) > 0 ? { maxValue: Math.trunc(Number(s.maxValue)) } : {}) } : {}),
      ...(guardLeft !== undefined ? { guardLeft, guardMax: guardLeft } : {}),
      ...(aimUuid ? { aimUuid } : {}), ...(over?.fromRoll ? { fromRoll: String(over.fromRoll) } : {}), ...(s.keepsAfterEncounter ? { keepsAfterEncounter: true } : {}),
      slotInit, originSlot: origin?.slot ?? null,
      originCombatantId: origin?.combatantId ?? "", anchorSlot: origin?.anchorSlot ?? null, anchorCombatantId: origin?.anchorCombatantId ?? "", appliedRound: origin?.round ?? null, appliedTurn: origin?.turn ?? null,
      rules, ends, ifAppliedAgain: again, ...(grants.length ? { grants } : {}), spent: [], hover, description: s.description ?? "", source: sourceCopy,
      fromEscalation: !!origin?.escalation, ...appliedNow(),
      cause: causeFrom(origin),   // v0.0.742 (the Effects engine, Stage 6; v0.0.750: was context): what gave it, for its rules (cause:* facts, @cause.k)
      ...(srcNameOf(origin?.srcName) ? { srcName: srcNameOf(origin.srcName) } : {}),   // v0.0.621 (the Effect dock's hover card, "From Orc Shaman · Hex"): the Action that gave it
      ...(origin?.actorUuid && Number.isFinite(origin?.mod) ? { actionDc: 11 + origin.mod } : isImmob ? { actionDc: TWOD12.baseDC } : {})   // v0.1.0: on every Effect an Action gave, not only Immobilized (Rouse rolls against it)
    } }
  }]))?.[0];
  if (made && lightRuleOf(rules)) await refreshLight(actor);
  if (made) await createLinked(actor, item, made, origin, d, rules);
  if (made) await createRiders(actor, item, made, origin, d, rules);
  if (made && writesFor(game.user?.id) && rules.some(r => r.ruleType === "grants" && r.action)) await refreshKnown(actor);   // v0.1.8: else the GM's client does, on its hook
  if (made && guardLeft > 0) {
    await expireHigherGuard(actor, guardLeft, { excludeId: made.id });
    await syncActorGuard(actor);
  }
  if (made) { try { await (await import("./effectcopy.mjs")).afterEffectGained(actor, item, origin, over, extra); } catch (e) { console.warn("twod12 | effectGain copies", e); } }   // v0.0.879 (E10, Borrowed Pace)
  return made;
}

/* ------------------------------------------------------------------ v0.0.610: per-source Guard Effects */
/** Sync `actor.system.guard` to the highest remaining Guard across all active Guard Effects on `actor`. */
export async function syncActorGuard(actor) {
  if (!actor || !actor.isOwner) return 0;
  const max = maxGuardOf(actor);
  if ((Number(actor.system?.guard) || 0) !== max) await actor.update({ "system.guard": max });
  return max;
}

/** Delete any active Effects on `actor` with `ends.theyGainHigherGuard` whose remaining Guard is strictly lower than `gainedValue`. */
export async function expireHigherGuard(actor, gainedValue, { excludeId = "" } = {}) {
  if (!actor || !(Number(gainedValue) > 0)) return [];
  const list = [...(actor.effects ?? [])].filter(e => !e.disabled).map(e => ({
    id: e.id,
    guardLeft: effectGuardLeft(e),
    higherGuard: !!effectEnds(e).theyGainHigherGuard
  }));
  const gone = higherGuardEndedIds(list, gainedValue, excludeId);
  if (gone.length && actor.isOwner) await deleteEffects(actor, gone);
  return gone;
}

/**
 * Grant a per-source Guard Effect on `actor` (used by @Guard, Action Guard, Aura/Zone Guard, and manual sheet Guard +).
 * Replaces an existing Guard Effect from the same source only if the new value is higher (or `forceReplace` is set).
 * Always checks `expireHigherGuard` and syncs `actor.system.guard` to the highest active Guard Effect.
 */
export async function grantGuardEffect(actor, value, { name = "Guard", img = "icons/svg/shield.svg", originUuid = null, duration = { until: "endOfEncounter", rounds: 1 }, higherGuard = false, effectUuid = "", forceReplace = false } = {}) {
  const val = Math.max(0, Math.floor(Number(value) || 0));
  if (!actor || val <= 0) return null;
  if (!actor.isOwner) {
    game.socket?.emit(SOCKET, { type: "applyGuard", actorUuid: actor.uuid, value: val, name, img, originUuid, duration, higherGuard, effectUuid, forceReplace });
    return null;
  }
  const srcKey = effectUuid || `guard:${String(name || "Guard").trim().toLowerCase()}`;
  const olds = [...(actor.effects ?? [])].filter(e => !e.disabled && (e.getFlag?.(F, "guardSource") === srcKey || (effectUuid && e.getFlag?.(F, "effectUuid") === effectUuid)));
  const bestOld = Math.max(0, ...olds.map(effectGuardLeft));
  if (!forceReplace && olds.length && bestOld >= val) {
    await expireHigherGuard(actor, val);
    await syncActorGuard(actor);
    return olds[0];
  }
  // v0.0.802 (Lucas: "Giving Guard through the sheet shows +Guard and -Guard at the same time"): a higher Guard from the same source updates its Effect
  // in place, so the map reads one "+N Guard", not the old Effect's removal and the new one's creation
  const keep = olds[0] ?? null;
  if (olds.length > 1) await deleteEffects(actor, olds.slice(1).map(e => e.id));
  const rules = [normRule({ id: "r1", ruleType: "stats", stat: "guard", amount: val })];
  const d = duration?.until ? { until: duration.until, rounds: duration.rounds ?? 1 } : { until: "endOfEncounter", rounds: 1 };
  const ends = normEnds({ duration: d.until === "rounds" ? { until: "rounds", rounds: d.rounds } : { until: d.until }, ...(higherGuard ? { theyGainHigherGuard: true } : {}) });
  const hover = resolveHoverText({ rules, ends }, originUuid ?? "");
  const sourceCopy = { rules, ends, ifAppliedAgain: {}, description: "", hoverText: hover, autoHover: hover, hasValue: false, isCondition: false, appliedToUser: false, where: "onCreature", zone: {}, automation: "gold", automationNote: "" };
  if (keep) {
    await keep.update({ name: String(name || "Guard"), img, origin: originUuid ?? keep.origin ?? null, [`flags.${F}`]: { guardSource: srcKey, guardLeft: val, guardMax: val, duration: d, remaining: d.rounds,
      rules, ends, hover, source: sourceCopy, spent: [], ...appliedNow() } });
    await expireHigherGuard(actor, val, { excludeId: keep.id });
    await syncActorGuard(actor);
    return keep;
  }
  const made = (await actor.createEmbeddedDocuments("ActiveEffect", [{
    name: String(name || "Guard"), img, origin: originUuid ?? null, showIcon: 2, statuses: [],
    flags: { [F]: {
      guardSource: srcKey, guardLeft: val, guardMax: val,
      ...(effectUuid ? { effectUuid } : {}),
      duration: d, remaining: d.rounds,
      rules, ends, ifAppliedAgain: {}, spent: [], hover, description: "", source: sourceCopy,
      ...appliedNow()
    } }
  }]))?.[0] ?? null;
  await expireHigherGuard(actor, val, { excludeId: made?.id ?? "" });
  await syncActorGuard(actor);
  return made;
}

/**
 * Reduce every active Guard Effect on `actor` by `taken` (all Guard damage).
 * Deletes any Guard Effect that reaches <= 0 and updates `flags.twod12.guardLeft` on survivors.
 * Returns `{ hadEffects, maxLeft, deleted, updates }`.
 */
export async function applyGuardDamage(actor, taken) {
  const dmg = Math.max(0, Math.floor(Number(taken) || 0));
  const active = [...(actor?.effects ?? [])].filter(e => !e.disabled && effectGuardLeft(e) > 0);
  if (!active.length) return { hadEffects: false, maxLeft: Math.max(0, (Number(actor?.system?.guard) || 0) - dmg), deleted: [], updates: [] };
  const res = damageGuardEffects(active.map(e => ({ id: e.id, guardLeft: effectGuardLeft(e) })), dmg);
  if (actor.isOwner) {
    if (res.deleted.length) await deleteEffects(actor, res.deleted);
    if (res.updates.length) await actor.updateEmbeddedDocuments("ActiveEffect", res.updates.map(u => ({ _id: u.id, [`flags.${F}.guardLeft`]: u.guardLeft })));
  }
  return { hadEffects: true, ...res };
}

/** v0.0.249 (Lucas, inline Actions): an Action by uuid or by name: the creature's own, the world's, then the compendium's. */
export async function findAction(spec, actor = null) {
  const s = String(spec ?? "").trim();
  if (!s) return null;
  if (/^(Item|Actor|Compendium)\./.test(s)) { try { const d = await fromUuid(s); return d?.type === "action" ? d : null; } catch (e) { return null; } }
  const low = s.toLowerCase();
  const own = actor?.items?.find(i => i.type === "action" && i.name.toLowerCase() === low && !i.getFlag(F, "inlineOf"));
  if (own) return own;
  const world = game.items?.find(i => i.type === "action" && i.name.toLowerCase() === low);
  if (world) return world;
  for (const pack of game.packs ?? []) {
    if (pack.documentName !== "Item") continue;
    const hit = pack.index.find(e => e.type === "action" && String(e.name).toLowerCase() === low);
    if (hit) { try { return await pack.getDocument(hit._id); } catch (e) { /* next pack */ } }
  }
  return null;
}
/** The value a `grants` rule gives its Effect on a creature that has `now` of it (fxrules.mjs grantedValue); undefined: none. */
const grantValue = (r, actor, now = 0) => (!r.effectValue ? undefined : grantedValue(r, now, { level: actor.system?.level }));
/**
 * v0.1.3: how long an Effect another one brings lasts: as long as it. The same rounds; under a Fading one no clock of its own (its value would run
 * down first and end it early): it leaves with it. `lasts`: that time in rounds, for createEffect to compare it with an instance the creature has.
 */
const linkedTime = d => (d?.until === "fading" ? { until: "", rounds: 1, lasts: { until: "rounds", rounds: d.rounds } } : d);
/**
 * The Effects an Effect brings ([{ rule, cond }]: a `grants` rule with no moment and what it names), which end with it. v0.0.779 (the new Stacking,
 * C12): each parent brings its own (it was skipped when the creature had one: it lost it when the first parent ended); `raise`: "increase your
 * Slowed value by 1" raises the instance that applies instead of making one. v0.1.3: the extra round of an Echo is already in the parent's rounds.
 */
async function createChildren(actor, item, parent, origin, duration, list, { raise = false } = {}) {
  const from = origin?.extraRounds ? { ...origin, extraRounds: 0 } : origin;
  for (const { rule, cond } of list) {
    if (!cond || cond.uuid === item.uuid) continue;
    const value = grantValue(rule, actor);
    const have = raise && value !== undefined && rule.effectValue?.how === "raiseBy" ? appliesOf(actor.effects.filter(x => x.getFlag(F, "effectUuid") === cond.uuid && !x.disabled && (!cond.system?.valueOptional || isValued(x)))) : null;
    if (have && sameSourceKeeps(cond.system, have, origin?.actorUuid)) {
      await setValued(have, grantValue(rule, actor, have.getFlag(F, "value")));
      continue;
    }
    await createEffect(actor, cond, from, { duration: linkedTime(duration), ...(value !== undefined ? { value } : {}) }, { linkedTo: parent.id });
  }
}
/** The `grants` rules with no moment whose Effect passes `test`, each with what `find` answers for it. */
const broughtBy = async (rules, test, find) => {
  const out = [];
  for (const rule of rules) if (rule.ruleType === "grants" && rule.effect && !rule.moment && test(rule.effect)) out.push({ rule, cond: await find(rule.effect) });
  return out;
};
/** The rider effects (`grants` rules with an Effect, no moment, and its uuid) end with the parent effect. */
export async function createRiders(actor, item, parent, origin, duration, rulesIn = null) {
  await createChildren(actor, item, parent, origin, duration, await broughtBy(rulesIn ?? itemRules(item.system, "effect"), x => !!x.uuid, x => fromUuid(x.uuid).catch(() => null)), { raise: true });
}
/** Name-linked conditions (`grants` rules with an Effect by name only, no moment) end with the parent effect. */
async function createLinked(actor, item, parent, origin, duration, rulesIn = null) {
  await createChildren(actor, item, parent, origin, duration, await broughtBy(rulesIn ?? itemRules(item.system, "effect"), x => !x.uuid && !!x.name, x => conditionItem(x.name)));
}

/** Apply effect items to target tokens (through the GM when the user does not own the target). */
/** Pure: an Effect whose Where is "On the map" (a Zone's): it goes on the floor, not on a creature. */
export const isMapEffect = item => item?.type === "effect" && item?.system?.where === "onMap";
export async function applyEffects(effectUuids, targetUuids, origin, over = null) {
  const toActor = async uuid => { const d = await fromUuid(uuid); return d?.documentName === "Actor" ? d : d?.actor; };
  // v0.0.772 (stage 7c): grouped by target, so the Effects one Action gives a creature are held together at effectGain (Push Through: one of them)
  const byTarget = new Map();
  for (const eu of effectUuids) {   // v0.1.63: a uuid, or { uuid, duration } (rulequery.mjs fxGift)
    const item = await fromUuid(eu?.uuid ?? eu);
    if (!item) continue;
    // v0.0.613 (playtest 24, B12: Crack the Ground's floor landed on Durgan): an Effect placed on the map is the area's (its Zone), never a creature's
    if (isMapEffect(item)) continue;
    const targets = item.system.appliedToUser && !over?.toTarget ? (origin?.actorUuid ? [origin.actorUuid] : []) : targetUuids;
    let o = eu?.duration ? { ...(over ?? {}), duration: eu.duration } : over;
    // v0.0.678 (E10; v0.0.750: its aim): an Effect applied to its user is aimed at the Action's (first) target
    if (item.system.appliedToUser && !o?.toTarget && targetUuids?.length && !o?.aim) { const t0 = await toActor(targetUuids[0]).catch(() => null); if (t0?.uuid && t0.uuid !== origin?.actorUuid) o = { ...(o ?? {}), aim: t0.uuid }; }
    for (const tu of targets) { if (!byTarget.has(tu)) byTarget.set(tu, []); byTarget.get(tu).push({ eu, item, over: o }); }
  }
  for (const [tu, list] of byTarget) {
    const actor = await toActor(tu);
    if (!actor) continue;
    if (!actor.isOwner) { game.socket.emit(SOCKET, { type: "applyEffects", effectUuids: list.map(x => x.eu), targetUuids: [tu], origin, over }); continue; }
    const prevented = await askGain(actor, list.map(x => ({ item: x.item, over: x.over, extra: {} })), origin);
    for (const [k, x] of list.entries()) if (!prevented.has(k)) await createEffect(actor, x.item, origin, { ...(x.over ?? {}), gainAsked: true });
  }
}

/**
 * Pure (v0.0.343): what the end of a turn does to one effect's duration. flags: the effect's twod12 flags; ended: the combatant whose turn ended
 * { id, initiative (v0.1.21: its slot, places.mjs slotOf), tokenId, actorUuid } (null: none); prior: { round, turn (places.mjs turnAt) }; me: the affected creature { uuid, tokenId, combatantId }.
 * EoT: ends at the end of the slot the creature was in when it was applied (no slot: the creature's own turn). Rounds: counts down at the end of
 * the slot in which it was applied (older effects: the origin's), skipping that first turn. Returns "end", "tick" or null.
 */
const DUR_KEYS = ["duration", "remaining", "value", "slotInit", "originSlot", "originCombatantId", "anchorSlot", "anchorCombatantId", "appliedRound", "appliedTurn", "lastTick"];
const REGION_DUR_KEYS = ["remaining", "anchorSlot", "anchorCombatantId", "appliedRound", "appliedTurn", "lastTick"];
export function durationStep(flags, ended, prior, me) {
  const dur = flags?.duration?.until ? flags.duration : (/\(EoT\)\s*$/i.test(String(flags?.effectName ?? "")) ? { until: "endOfTurn" } : null);
  if (!dur?.until || !ended) return null;
  const has = v => v !== null && v !== undefined && v !== "";
  if (dur.until === "endOfTurn") {
    const mine = (me?.combatantId && ended.id === me.combatantId) || (me?.tokenId && ended.tokenId === me.tokenId) || (me?.uuid && ended.actorUuid === me.uuid) || (!!me?.ref && ended.ref === me.ref);
    // v0.0.613 (playtest 24, B7: Guttering Glance's Half-Blinded (EoT) on Sylwen ended at the end of the wisp's turn; Chapter 2: an EoT gained on
    // another's turn lasts until the end of your next turn): a creature in the combat is matched by its own combatant, never by an initiative
    // number another creature can hold (a tie, a swap, a changed roll); a frozen turn (it swapped away) doesn't end it
    if (me?.combatantId && ended.id) return ended.id === me.combatantId && !ended.frozen ? "end" : null;
    // v0.0.433 (the Bestiary: "A Minion's EoT effects end at the end of its own turn"): in a slot several creatures share (a squad, a tie), its own turn
    if (has(flags.slotInit)) {
      if (ended.initiative !== null && Number(ended.initiative) === Number(flags.slotInit) && (!ended.shared || mine)) return "end";
      // v0.0.493: if the creature's own non-frozen turn ended (e.g. initiative changed or slot shifted), never orphan its EoT effect
      if (mine && !ended.frozen) return "end";
      return null;
    }
    return mine ? "end" : null;
  }
  // v0.1.21 (F2-002; Chapter 7, Feint: "until the end of your turn"): it ends with its origin's turn; one that swapped away has its turn still to end
  if (dur.until === "endOfOriginTurn") return ended.id && ended.id === flags.originCombatantId && !ended.frozen ? "end" : null;
  // v0.0.601 (Chapter 2, Fading): a Fading condition counts down on the same clock, its value as its rounds left
  if (dur.until !== "rounds" && dur.until !== "fading") return null;
  const oslot = has(flags.anchorSlot) ? flags.anchorSlot : flags.originSlot;
  // v0.0.433: a slot several creatures share counts down once, at the end of its last creature's turn ("after the last of them")
  const mine = has(oslot) ? ended.initiative !== null && Number(ended.initiative) === Number(oslot) && ended.lastOfSlot !== false : (flags.anchorCombatantId || flags.originCombatantId || "") === ended.id;
  if (!mine) return null;
  if (flags.appliedRound === prior?.round && (has(oslot) || flags.appliedTurn === prior?.turn || ended.shared)) return null;   // the slot it was applied in (a shared one: the whole slot, v0.0.433); v0.1.21: its first end that round, whatever place its creature has by then
  if (flags.lastTick === prior?.round) return null;
  const rem = (dur.until === "fading" ? Number(flags.value ?? flags.remaining ?? dur.rounds) : (flags.remaining ?? dur.rounds)) - 1;
  return rem <= 0 ? "end" : "tick";
}
const takesTurns = c => !(c.isDefeated || c.defeated);
const numbered = v => v !== null && v !== undefined && v !== "";
/**
 * v0.1.3 (the Effects review; Chapter 2: "Each place in the turn order, empty or not, is an initiative slot"): the slots nobody acts in (their
 * creature is Defeated, or it left the combat) that are over once this turn ends. Pure. Returns slot => the last round in which it was over, null
 * when somebody acts in it or it is still to come. prior: { round, combatantId } of the turn that ends; while the combat is still on it (the Turn
 * Breakdown asks before), the next creature that acts is the one that will follow.
 */
export function emptySlotsOver(combat, prior) {
  const turns = [...(combat?.turns ?? [])], acting = turns.filter(takesTurns);
  let next = combat?.combatant ?? null, round = Number(combat?.round);
  if (next && next.id === prior?.combatantId && round === Number(prior.round)) {
    next = turns.slice(turns.findIndex(c => c.id === next.id) + 1).find(takesTurns);
    if (!next) { next = acting[0]; round++; }
  }
  if (!next || !prior || !(round >= Number(prior.round))) return () => null;   // no turn ended, or the GM went back a round
  const from = slotOf(next) ?? -Infinity;
  return slot => (!numbered(slot) || acting.some(c => slotOf(c) === Number(slot)) ? null
    : Number(slot) > from ? round : round > Number(prior.round) ? round - 1 : null);
}
/** v0.0.601: the rounds (Fading: the value) an effect has left after this count. Pure. */
export const leftAfterTick = fl => (fl?.duration?.until === "fading" ? Number(fl.value ?? fl.remaining ?? fl.duration.rounds) : Number(fl?.remaining ?? fl?.duration?.rounds)) - 1;
/** v0.0.601: the write of one count: Fading lowers the value too, and the name with it ("Vulnerable 2" becomes "Vulnerable 1"). Pure. */
export function tickUpdate(fl, rem, round, baseName = "") {
  const u = { [`flags.${F}.remaining`]: rem, [`flags.${F}.lastTick`]: round };
  if (fl?.duration?.until === "fading") { u[`flags.${F}.value`] = rem; if (baseName) u.name = `${baseName} ${rem}`; }
  return u;
}

export function registerEffectHooks() {
  registerStandingHooks();   // v0.1.8: the Actions it knows and the light it sheds
  // An effect that brought other conditions with it takes them away when it goes (removed by hand, from the HUD, or ended).
  Hooks.on("deleteActiveEffect", (fx, options, userId) => {
    try {
      if (userId !== game.user?.id || !fx.parent?.effects) return;
      const ids = fx.parent.effects.filter(x => x.getFlag?.(F, "linkedTo") === fx.id).map(x => x.id);
      if (ids.length) deleteEffects(fx.parent, ids, { twod12Cascade: true }).catch(() => {});
    } catch (err) { console.warn("twod12 | linked conditions", err); }
  });
  // Drag an Effect item from the sidebar onto a token to apply it.
  Hooks.on("dropCanvasData", (cv, data) => {
    if (data?.type !== "Item" || !data.uuid) return;
    const item = fromUuidSync(data.uuid);
    if (item?.type !== "effect") return;
    // v0.0.329 (Lucas: "effects can't be placed on the map"): an Effect whose Where is "On the map" is placed as a Zone where it is dropped
    if (item.system?.where === "onMap") { import("./zone.mjs").then(m => m.placeZoneItem(item)); return false; }
    const hits = canvas.tokens.placeables.filter(t => t.visible && t.bounds.contains(data.x, data.y));
    const token = hits[hits.length - 1];
    if (!token) return;
    const src = canvas.tokens.controlled[0]?.actor ?? game.user.character ?? token.actor;
    applyEffects([item.uuid], [token.document.uuid], originInfo(src.uuid)).then(() => ui.notifications.info(`${item.name} applied to ${token.name}.`));
    return false;
  });
  Hooks.on("deleteActiveEffect", (effect, options, userId) => {
    if (effect.parent?.documentName === "Actor" && effect.parent.isOwner && (Number(effect.getFlag?.(F, "guardLeft")) > 0 || guardRuleOf(effect))) syncActorGuard(effect.parent).catch(() => {});
  });
  Hooks.on("updateActiveEffect", (effect, change, options, userId) => {
    if (effect.parent?.documentName === "Actor" && effect.parent.isOwner && (change?.disabled !== undefined || change?.flags?.[F]?.guardLeft !== undefined) && (Number(effect.getFlag?.(F, "guardLeft")) > 0 || guardRuleOf(effect))) {
      syncActorGuard(effect.parent).catch(() => {});
    }
  });
  Hooks.on("updateWorldTime", (worldTime, dt) => { if (game.user?.isActiveGM) clockRounds(worldTime, dt); });   // v0.1.5
  // EoT ends with the affected creature's turn; Rounds count down at the end of the origin's turn.
  Hooks.on("combatTurnChange", async (combat, prior) => {
    if (!game.user.isActiveGM) return;
    const ended = turnEnder(combat, prior);
    const done = [], endedIds = new Set();
    // v0.0.343 (Lucas, playtest 4: Frightened (1 round) and Vulnerable (EoT) didn't end): each effect is done on its own (one error no longer stops
    // the others), and the creature is matched by its combatant, token or uuid, not by object identity (durationStep, tested in t233)
    const when = { ...prior };   // read after waits, when the hook's own may name a later turn
    const all = pendingSteps(combat, ended, prior);
    // v0.0.939 (book, Chapter 10, Held Magic): the [Sustained] spells whose AP this turn didn't pay wait for the AP it regains (sustain.mjs)
    let due = [], waits = new Set(), steps = [];
    const ready = (async () => {
      try { due = (await import("./sustain.mjs")).dueAtTurnEnd(combat, ended, prior); } catch (e) { console.warn("twod12 | Sustained", e); }
      waits = new Set(due.flatMap(g => g.docs)); steps = all.filter(x => !waits.has(x.doc));
      for (const x of steps) if (x.step === "end" && x.doc?.id) endedIds.add(x.doc.id);
    })();
    const apply = async x => {
      // v0.0.616 (Lucas, checklist v0.0.615: "the duration of Vulnerable 1 on Goblin Sneak … does not exist"): an effect ended earlier in this loop
      // (with its parent: Grabbed's Immobilized and Vulnerable 1) or meanwhile is skipped, not updated
      if (gone(x.doc)) return;
      // v0.0.814 (the smite-light recipe: "ActiveEffect … does not exist" on Afterglow's Vulnerable 1): a linked condition whose parent this loop just
      // ends is deleted with it (the deleteActiveEffect hook), maybe not yet gone here: it is left to that hook, whichever comes first
      if (endedIds.has(x.doc.getFlag?.(F, "linkedTo"))) { done.push({ ...x, step: "end" }); return; }
      try {
        if (x.step === "end") await x.doc.delete();
        // v0.0.361 (PACK PERF, D31): one write with both flags (it was two, each firing every effect hook and a sheet redraw)
        else if (x.fading) await x.doc.update(tickUpdate({ duration: { until: "fading" } }, x.rem, x.round ?? when.round, baseNameOf(x.doc)));   // v0.0.601: its value too
        else await x.doc.update({ [`flags.${F}.remaining`]: x.rem, [`flags.${F}.lastTick`]: x.round ?? when.round });
        done.push(x);
      } catch (err) { console.warn(`twod12 | the duration of ${x.doc?.name} on ${x.on}`, err); }
    };
    // v0.1.21 (the audit, R1-006; Chapter 2, The End of Your Turn): found now, so what is gained in these steps isn't among them; the EoT ones go after the turn's
    // Check and damage, the counts of rounds after its AP (turnend.mjs)
    const due1 = async x => {   // v0.1.54: "Turn start and end" off: what ends now waits on the End of Turn card; the counts go on
      if (x.step !== "end" || turnsAuto()) return apply(x);
      if (!gone(x.doc) && !endedIds.has(x.doc.getFlag?.(F, "linkedTo"))) holdAtEnd(prior, (await import("./byhand.mjs")).endJob(x));
    };
    const counts = x => { const d = x.doc?.getFlag?.(F, "duration"); return ["rounds", "fading"].includes(d?.until ?? (d?.type && d.expire !== "eot" ? "rounds" : "")); };
    markEnding(ended?.id, true);
    const parts = [atTurnEnd(prior, "effects", async () => { await ready; for (const x of steps) if (!counts(x)) await due1(x); }).finally(() => markEnding(ended?.id, false)),
      atTurnEnd(prior, "rounds", async () => { await ready; for (const x of steps) if (counts(x)) await due1(x); })];
    await Promise.all(parts);
    // v0.0.362 (Lucas: the Turn Breakdown): one line "End of X's Turn" in the chat, unfolding into that turn's breakdown with what ticked and ended
    // v0.0.595 (playtest 19): after the regain of the AP (combat.mjs endOfTurn), which keeps the turn's log for this line (it wiped it before)
    try { if (ended) { await (await import("./combat.mjs")).turnEndSettled(combat); const { postTurnEnd } = await import("./turndock.mjs"); const card = await postTurnEnd(combat, ended, done.map(x => ({ name: x.name, on: x.on, step: x.step, rem: x.rem, ...(x.fading ? { fading: true } : {}) })), when); await (await import("./byhand.mjs")).postHeld(card, heldAtEnd(prior)); } else await (await import("./byhand.mjs")).postHeld(null, heldAtEnd(prior)); } catch (err) { console.warn("twod12 | End of turn", err); }
    if (due.length) try { await (await import("./combat.mjs")).turnEndSettled(combat); await (await import("./sustain.mjs")).askSustain(ended, due, all.filter(x => waits.has(x.doc)), when, apply); } catch (err) { console.warn("twod12 | Sustained", err); }   // v0.0.939
  });
}

/** v0.0.616: is this document no longer in its parent's collection (deleted)? Pure on a Document. */
export const gone = doc => !!doc?.id && typeof doc?.collection?.has === "function" && !doc.collection.has(doc.id);
/**
 * v0.0.362: what ticks or ends when this combatant's turn ends: [{ doc, name, on, step: "tick" | "end", rem, round? }] (effects on every creature of the
 * combat and the scene, then the kept areas with a duration). Read only: the durations hook applies them; the Turn Breakdown shows them before.
 * prior: { round, turn, combatantId } of the turn that ends.
 */
export function pendingSteps(combat, ended, prior) {
  const out = [];
  if (!combat) return out;
  const acting = uuid => (uuid ? combat.combatants.find?.(c => (c.actor?.uuid === uuid) && slotOf(c) !== null) ?? null : null);
  // v0.1.5 (Lucas, the Effects review, 14; book, Chapter 2, Rounds): one gained outside an encounter has no slot: its rounds count at its origin's, the
  // bearer's own when its origin isn't in the encounter
  const placed = (fl, origin, bearer) => {
    if (fl.duration?.until === "endOfOriginTurn") {   // v0.1.21: its origin acts no more (Defeated, gone from the combat): it ends with the turn that ends now
      const o = combat.combatants.find?.(c => c.id === fl.originCombatantId) ?? acting(origin);
      return { ...fl, originCombatantId: (o && takesTurns(o) ? o : ended)?.id ?? "" };
    }
    if (!["rounds", "fading"].includes(fl.duration?.until) || numbered(fl.anchorSlot) || numbered(fl.originSlot)) return fl;
    const given = [fl.anchorCombatantId, fl.originCombatantId].map(id => id && combat.combatants.find?.(c => c.id === id)).find(Boolean);
    if (given) return placeOf(given) === null ? fl : { ...fl, anchorSlot: placeOf(given) };   // v0.1.21: given before the first round: its giver's place, though it acts no more
    const at = acting(origin) ?? acting(bearer);
    return at ? { ...fl, anchorSlot: slotOf(at), appliedRound: null, appliedTurn: null } : fl;
  };
  // v0.0.343: one actor per uuid (an unlinked token's combatant and its scene token can be two objects for the same creature: the second one
  // deleted an effect the first had already ended, and that error stopped the loop)
  const actors = new Map();
  for (const c of combat.combatants) if (c.actor) actors.set(c.actor.uuid, c.actor);
  for (const td of canvas?.scene?.tokens ?? []) if (td.actor && !actors.has(td.actor.uuid)) actors.set(td.actor.uuid, td.actor);
  // v0.0.433 (the Bestiary audit: a Minions' squad shares one Initiative): shared = another combatant has the same Initiative; lastOfSlot = no
  // combatant after this one in the turn order has it (the slot ends with its last creature)
  // v0.1.3: a Defeated one takes no turn, so the slot ends with its last creature that does
  // v0.1.21 (the rulebook audit, F1-004; Chapter 2, Places): the slot is the creature's place, which only a squad shares: two tied creatures have one each
  const turns = combat.turns ?? [], at = turns.findIndex(c => c.id === ended?.id), slotNow = slotOf(ended), same = c => slotNow !== null && slotOf(c) === slotNow;
  const endInfo = ended && { id: ended.id, initiative: slotNow, tokenId: ended.tokenId ?? "", actorUuid: ended.actor?.uuid ?? "", ref: ended.actor ?? null,
    shared: turns.some(c => c.id !== ended.id && same(c)), lastOfSlot: at < 0 || !turns.slice(at + 1).some(c => same(c) && takesTurns(c)), frozen: !!ended.getFlag?.(F, "frozen") };
  const short = n => String(n ?? "").replace(/\s*\(.*\)\s*$/, "");
  // v0.1.3: a count at the end of the turn that ended, or at the end of a slot nobody acts in, passed over on the way to the next turn: { step, round (when it is not
  // the ended turn's: the first slots of the next round) }. Its first end (the slot it was applied in) and a second count of one round are left out as for any slot
  const over = emptySlotsOver(combat, prior), endPrior = placeOf(ended) === null ? prior : { ...prior, turn: turnAt(combat, ended) };   // appliedTurn is a turnAt
  const count = (fl, me) => {
    const step = durationStep(fl, endInfo, endPrior, me);
    if (step || !["rounds", "fading"].includes(fl.duration?.until)) return step ? { step } : null;
    const slot = numbered(fl.anchorSlot) ? fl.anchorSlot : fl.originSlot, round = over(slot);
    const late = round === null ? null : durationStep(fl, { id: "", initiative: slot, shared: true, lastOfSlot: true }, { round }, null);
    return late ? { step: late, ...(round !== prior.round ? { round } : {}) } : null;
  };
  for (const actor of actors.values()) {
    for (const e of [...actor.effects]) {
      if (typeof actor.effects.has === "function" && !actor.effects.has(e.id)) continue;   // gone with its parent (a linked condition)
      try {
        const fl = { ...Object.fromEntries(DUR_KEYS.map(k => [k, e.getFlag(F, k)])), effectName: e.name };
        let cid = ""; try { cid = combatantOf(actor, combat)?.id ?? ""; } catch (err) { /* no combatant */ }
        const at = count(placed(fl, e.origin, actor.uuid), { uuid: actor.uuid ?? "", tokenId: actor.isToken ? actor.token?.id ?? "" : "", combatantId: cid, ref: actor });
        if (at) out.push({ doc: e, name: e.name, on: short(actor.name), ...at, rem: at.step === "tick" ? leftAfterTick(fl) : 0, ...(fl.duration?.until === "fading" ? { fading: true } : {}) });
        // v0.0.688 (playtest 26: OW3's Hindered (EoT) outlived its turns): an EoT effect on the creature whose turn ended that doesn't end says why
        else if (fl.duration?.until === "endOfTurn" && endInfo && (actor === endInfo.ref || (actor.isToken && actor.token?.id === endInfo.tokenId))) console.warn(`[twod12 EoT] ${e.name} on ${actor.name} did not end: its combatant ${cid || "(none)"}, the turn ${endInfo.id}${endInfo.frozen ? " (frozen)" : ""}, slotInit ${fl.slotInit ?? "-"}`);
        else if (!fl.duration?.until && /\(EoT\)/.test(e.name ?? "") && endInfo && actor === endInfo.ref) console.warn(`[twod12 EoT] ${e.name} on ${actor.name} has no duration flag`);
      } catch (err) { console.warn(`twod12 | the duration of ${e?.name} on ${actor?.name}`, err); }
    }
  }
  // Kept template areas with a duration. They start when placed (reactions included):
  // "expire:eot" ends at the end of the origin's turn; otherwise the rounds count down at the end of the
  // turn that was current when the area was placed, skipping that first turn.
  for (const reg of [...(canvas?.scene?.regions ?? [])]) {
    const dur = reg.getFlag(F, "duration");
    if (!dur?.type) continue;
    const name = short(reg.name || reg.getFlag(F, "zone")?.name || "Area");
    // v0.1.3 (the Effects review): the same clock as an Effect's (durationStep). Its rounds count at the slot it was placed in, never at its origin's
    const eot = dur.expire === "eot", fl = { ...Object.fromEntries((eot ? ["originCombatantId"] : REGION_DUR_KEYS).map(k => [k, reg.getFlag(F, k)])), duration: eot ? { until: "endOfTurn" } : { until: "rounds", rounds: dur.rounds } };
    const at = count(placed(fl, reg.getFlag(F, "zone")?.originUuid, ""), { combatantId: fl.originCombatantId });
    if (at) out.push({ doc: reg, name, on: "", ...at, rem: at.step === "tick" ? leftAfterTick(fl) : 0 });
  }
  return out;
}

/* ------------------------------------------------------------------ v0.1.5: rounds outside an encounter (book, Chapter 2, Rounds: 10 seconds each) */
const appliedTimeNow = () => Number(globalThis.game?.time?.worldTime) || 0;
/** Pure: how many rounds pass when the world's clock moves dt seconds to `now`, for what began at `from`: each full 10 seconds of its own time. */
export function roundsPassed(now, dt, from = 0, seconds = Number(globalThis.CONFIG?.time?.roundTime) || 10) {
  const t = Number(now) || 0, d = Number(dt) || 0, a = Number(from) || 0;
  return d > 0 ? Math.max(0, Math.floor((t - a) / seconds) - Math.floor(Math.max(0, t - d - a) / seconds)) : 0;
}
/** Pure: what `n` rounds do to an effect that lasts `fl.duration`: { step: "end" }, { step: "tick", rem }, or null (it has another end). */
export function passRounds(fl, n) {
  const until = fl?.duration?.until;
  if (!(n > 0) || !["rounds", "fading", "endOfTurn", "endOfOriginTurn"].includes(until)) return null;
  if (eotWord(until)) return { step: "end" };
  const rem = leftAfterTick(fl) + 1 - n;
  return rem > 0 ? { step: "tick", rem } : { step: "end" };
}
/** The clock moved outside an encounter: every creature's effects in rounds, and the areas', lose the rounds that passed. While an encounter runs, its
 *  turns count them (its own 10 seconds a round move this clock too). One move at a time: each reads what the last one left. */
let clockQueue = Promise.resolve();
export function clockRounds(worldTime, dt) {
  if (!(Number(dt) > 0) || game.combat?.started) return clockQueue;
  return (clockQueue = clockQueue.then(() => takeRounds(Number(worldTime), Number(dt))).catch(err => console.warn("twod12 | rounds on the clock", err)));
}
async function takeRounds(worldTime, dt) {
  const actors = new Map([...(game.actors ?? [])].map(a => [a.uuid, a])), scenes = new Set([...(game.scenes ?? []), canvas?.scene].filter(Boolean));
  for (const sc of scenes) for (const td of sc.tokens ?? []) if (td.actor && !actors.has(td.actor.uuid)) actors.set(td.actor.uuid, td.actor);
  const docs = [...[...actors.values()].flatMap(a => [...(a.effects ?? [])].map(e => ({ doc: e, fl: Object.fromEntries(DUR_KEYS.map(k => [k, e.getFlag?.(F, k)])) }))),
    ...[...scenes].flatMap(sc => [...(sc.regions ?? [])]).map(r => { const d = r.getFlag?.(F, "duration"); return { doc: r, fl: { remaining: r.getFlag?.(F, "remaining"), duration: d?.type ? { until: d.expire === "eot" ? "endOfTurn" : "rounds", rounds: d.rounds } : null } }; })];
  for (const { doc, fl } of docs) {
    const p = passRounds(fl, roundsPassed(worldTime, dt, doc.getFlag?.(F, "appliedTime")));
    if (!p || gone(doc)) continue;
    try { await (p.step === "end" ? doc.delete() : doc.update(tickUpdate(fl, p.rem, null, fl.duration.until === "fading" ? baseNameOf(doc) : ""))); }
    catch (err) { console.warn(`twod12 | the duration of ${doc?.name}`, err); }
  }
}

/* Effects panel next to the sidebar: hover for info, click for details, right-click to remove. */
let panel;
function currentActor() {
  const t = canvas.tokens?.controlled ?? [];
  return t.length === 1 ? t[0].actor : (game.user.character ?? null);
}
function positionPanel() {
  const sb = document.getElementById("sidebar");
  if (!panel || !sb) return;
  const r = sb.getBoundingClientRect();
  panel.style.right = `${Math.max(8, window.innerWidth - r.left + 8)}px`;
  panel.style.top = `${Math.max(8, r.top + 8)}px`;
}
/**
 * Pure (v0.0.621, Lucas picked mockup effect-dock-tip B; he asked for this hover text): the Effect dock's hover card, a small stat block.
 * f: { name, left (the short time left), text, off (v0.0.779: why it doesn't apply, "Vulnerable 2 applies"), guard ("4 of 6 left"), ends, from, act
 * (the Action), withName (the Effect that brought it), controls }.
 */
export function dockTipHtml(f = {}) {
  const ln = (k, w, muted = "") => (w ? `<div class="ft-ln"><span class="k">${esc(k)}</span><span class="w">${esc(w)}${muted ? ` <span>· ${esc(muted)}</span>` : ""}</span></div>` : "");
  return `<div class="ft-hd"><span class="nm">${esc(f.name ?? "")}</span>${f.left ? `<span class="left">${esc(f.left)}</span>` : ""}</div>`
    + (f.text ? `<div class="ft-tx">${esc(f.text)}</div>` : "")
    + (f.off ? ln("Off", f.off) : "") + ln("Guard", f.guard) + ln("Ends", f.ends) + ln("From", f.from, f.act) + ln("With", f.withName, f.withName ? "leaves with it" : "")
    + (f.controls ? `<div class="ft-ctl">${esc(f.controls)}</div>` : "");
}
/** Pure (v0.0.621): "Lasts 1 round, or until ..." -> "1 round, or until ..." for the card's Ends line; "" when it lasts until removed. */
export const endsLine = sentence => { const t = String(sentence ?? "").replace(/^Lasts\s+/, "").replace(/\.$/, "").trim(); return /^until removed$/i.test(t) ? "" : t.charAt(0).toUpperCase() + t.slice(1); };
/** Pure (v0.0.631, Lucas, playtest 25: "Hindered says 'lasts until removed' even when it has a turn limit"): the Ends line of an Effect applied
 *  with a duration (a condition's "(EoT)", "(2 rounds)") whose own item has no end: "" for none. */
export const durEndsLine = d => (d?.until === "endOfTurn" ? "At the end of the turn (EoT)" : d?.until === "endOfOriginTurn" ? "At the end of its origin's turn" : d?.until === "rounds" ? `After ${roundsSaid(Number(d.rounds) || 1)}` : d?.until === "sleep" ? "When its origin completes a Sleep" : d?.until === "fading" ? "Fading" : d?.until === "endOfEncounter" ? "At the end of the encounter" : "");
/** v0.0.742: the dock card's "From" Action: its name (srcName, else the cause's), with the Tier it got when the cause has one ("Feint, Tier 3"). */
export function actOf(e) {
  const c = e?.getFlag?.(F, "cause") ?? e?.flags?.[F]?.cause ?? {}, nm = e?.getFlag?.(F, "srcName") ?? e?.flags?.[F]?.srcName ?? c.actionName ?? "";
  return nm && Number(c.tier) > 0 ? `${nm}, Tier ${Number(c.tier)}` : nm;
}
function dockTipOf(e, actor) {
  const counter = isExhaustedFx(e) && actor?.type === "character", valued = isValued(e);
  const name = valued ? `${baseNameOf(e)} ${Number(e.getFlag(F, "value")) || 1}` : counter && actor.system.exhausted > 0 ? `${e.name} ${actor.system.exhausted}` : e.name;
  const by = e.origin ? (e.origin === actor?.uuid ? "Yourself" : (fromUuidSync(e.origin)?.name ?? "")) : "";
  const d = e.getFlag(F, "duration") ?? {}, rem = e.getFlag(F, "remaining");
  const left = d.until === "rounds" ? `${roundsSaid(rem ?? d.rounds ?? 1)} left` : durationText(d) || "";
  const gl = effectGuardLeft(e), gm = Number(e.getFlag(F, "guardMax")) || 0;
  const parent = e.getFlag(F, "linkedTo") ? actor?.effects?.get?.(e.getFlag(F, "linkedTo")) : null;
  let ends = "";
  try { const en = effectEnds(e); ends = endsLine(endsSentence(en, { originName: by && by !== "Yourself" ? by : "", aimName: e?.getFlag?.(F, "aimUuid") ? aimName(e.getFlag(F, "aimUuid")) : "" })); } catch (err) { ends = ""; }   // v0.0.749: "whose targets include Goblin A"
  // v0.0.635 (the checklist on v0.0.634, hindered-ends-line: "on the tooltip is still there"): the text's own "Lasts ..." sentence goes; the Ends line says it
  const text = String(hoverOf(e.getFlag(F, "hover"), e.getFlag(F, "description") ?? e.description) ?? "").replace(/\s*Lasts [^.]*\.\s*$/, "").trim();
  return dockTipHtml({ name, left, text, off: shadowed(actor).get(e.id) ?? "", guard: gl > 0 ? (gm > gl ? `${gl} of ${gm} left` : `${gl} left`) : "",
    ends: ends || durEndsLine(d) || (parent ? "" : "Until removed"), from: by, act: actOf(e), withName: parent?.name ?? "",
    controls: valued || counter ? "Click: +1 · Right-click: −1 · Shift+click: settings · Ctrl+click: remove" : "Click: open · Right-click: remove" });
}
let tipEl = null;
function showDockTip(iconEl) {
  const actor = currentActor(), fx = actor?.effects?.get?.(iconEl?.dataset?.effectId);
  if (!fx) return hideDockTip();
  if (!tipEl) { tipEl = document.createElement("div"); tipEl.id = "twod12-fxtip"; tipEl.className = "twod12-fxtip"; tipEl.setAttribute("role", "tooltip"); document.body.appendChild(tipEl); }
  tipEl.innerHTML = dockTipOf(fx, actor);
  tipEl.style.display = "block";
  const r = iconEl.getBoundingClientRect(), h = tipEl.offsetHeight, w = tipEl.offsetWidth;
  tipEl.style.left = `${Math.max(8, r.left - 8 - w)}px`;   // left of the dock, 8 px from the icons
  tipEl.style.top = `${Math.max(8, Math.min(r.top, window.innerHeight - h - 8))}px`;   // its top on the icon's, slid up to stay on screen
}
function hideDockTip() { if (tipEl) tipEl.style.display = "none"; }
/** Is this effect on the creature the panel shows (an effect on one of its items counts)? */
function panelShows(effect) {
  const shown = currentActor();
  if (!shown) return false;
  const p = effect?.parent, a = p?.documentName === "Actor" ? p : p?.parent;
  return !a || a === shown || (!!a.uuid && a.uuid === shown.uuid);
}
function renderPanel() {
  if (!panel) return;
  hideDockTip();
  const actor = currentActor();
  panel.innerHTML = "";
  if (actor) {
    // v0.0.258 (Lucas): a condition another effect brought (linkedTo) sits right under that effect, a chain between the two icons
    const shown = actor.effects.filter(e => !e.disabled), order = [], off = shadowed(actor);   // v0.0.779 (Q6): an instance that doesn't apply is drawn off
    for (const e of shown) if (!e.getFlag(F, "linkedTo") || !shown.some(p => p.id === e.getFlag(F, "linkedTo"))) order.push(e, ...shown.filter(c => c.getFlag(F, "linkedTo") === e.id));
    for (const e of order) {
      if (e.getFlag(F, "linkedTo") && shown.some(p => p.id === e.getFlag(F, "linkedTo"))) {
        const link = document.createElement("div");
        link.className = "fx-chain";
        link.innerHTML = `<span class="fx-chainline"></span><i class="fa-solid fa-link"></i>`;
        link.setAttribute("aria-label", `Brought by ${shown.find(p => p.id === e.getFlag(F, "linkedTo")).name}: it leaves with it`);
        panel.appendChild(link);
      }
      const el = document.createElement("div");
      el.className = `fx-icon${e.getFlag(F, "linkedTo") && shown.some(p => p.id === e.getFlag(F, "linkedTo")) ? " fx-linked" : ""}${off.has(e.id) ? " fx-off" : ""}`;
      el.dataset.effectId = e.id;
      const img = e.img;
      el.innerHTML = `${condPicHtml(img)}${isExhaustedFx(e) && actor.type === "character" && actor.system.exhausted > 0 ? `<span class="fx-val">${actor.system.exhausted}</span>` : ""}`;
      if (isValued(e)) el.innerHTML = `${condPicHtml(img)}<span class="fx-val">${Number(e.getFlag(F, "value")) || 1}</span>`;
      // v0.0.616 (Lucas, checklist v0.0.615 fx-guard-effects / pt24-mantle: "on the dock (next to the chat), the number still not there"): a Guard
      // Effect shows its Guard left, as the HUD and the Turn dock do (v0.0.614)
      else { const gl = effectGuardLeft(e); if (gl > 0) el.innerHTML = `${condPicHtml(img)}<span class="fx-val">${gl}</span>`; }
      // v0.0.673 (Lucas's checklist on v0.0.672: "put what is between () in the effect dock, like the value, a bigger box"): Staggered's type
      const tag = e.getFlag(F, "chosenLabel");
      if (tag) el.insertAdjacentHTML("beforeend", `<span class="fx-val fx-tag">${esc(String(tag).replace(/^\[|\]$/g, ""))}</span>`);
      el.setAttribute("aria-label", e.name);   // v0.0.421 (the audit): a picture only: its name for screen readers (the hover card went in v0.0.420)
      panel.appendChild(el);
    }
  }
  positionPanel();
}
export function setupPanel() {
  panel = document.createElement("div");
  panel.id = "twod12-effects";
  document.body.appendChild(panel);
  // v0.0.361 (PACK PERF, D32): drawn at most once a frame, and an effect's change only when it is on the creature shown (it was any actor's)
  const draw = perFrame(renderPanel);
  for (const h of ["controlToken", "canvasReady", "collapseSidebar", "renderSidebar"]) Hooks.on(h, draw);
  for (const h of ["createActiveEffect", "deleteActiveEffect", "updateActiveEffect"]) Hooks.on(h, effect => { if (panelShows(effect)) draw(); });
  window.addEventListener("resize", positionPanel);
  const sb = document.getElementById("sidebar");
  if (sb && window.ResizeObserver) new ResizeObserver(perFrame(positionPanel)).observe(sb);
  // (v0.0.421: the hover card on pointerover went with the tooltip review; v0.0.621: back as Lucas's mockup B, asked for: dockTipHtml)
  panel.addEventListener("pointerover", ev => { const el = ev.target.closest?.(".fx-icon[data-effect-id]"); if (el) showDockTip(el); });
  panel.addEventListener("pointerout", ev => { const el = ev.target.closest?.(".fx-icon[data-effect-id]"); if (el && !el.contains(ev.relatedTarget)) hideDockTip(); });
  panel.addEventListener("click", () => hideDockTip(), true);
  panel.addEventListener("contextmenu", async ev => {
    const el = ev.target.closest("[data-effect-id]");
    if (!el) return;
    ev.preventDefault();
    const actor = currentActor();
    await lowerEffect(actor, actor?.effects.get(el.dataset.effectId));
  });
  panel.addEventListener("click", ev => {
    const el = ev.target.closest("[data-effect-id]");
    const actor = currentActor(), fx = el ? actor?.effects.get(el.dataset.effectId) : null;
    if (isExhaustedFx(fx) && actor.type === "character") { exhaustedClick(actor, fx, { shift: ev.shiftKey, ctrl: ev.ctrlKey || ev.metaKey }); return; }   // click: +1; Shift: settings; Ctrl: remove
    if (isValued(fx)) { valuedClick(fx, { shift: ev.shiftKey, ctrl: ev.ctrlKey || ev.metaKey }); return; }   // click: +1; Shift: settings; Ctrl: remove
    if (el) openEffectSheet(fx);
  });
  renderPanel();
  setTimeout(positionPanel, 500);
}


/**
 * A condition by name (hindered, immobilized, prone...): the Effect item with that name is applied (with the given duration instead of its own),
 * or, when there is no such item, just the status. dur: { until: "endOfTurn" } or { until: "rounds", rounds: N } or null.
 */
/** The Effect item (the world's, or the system's compendium) with a condition's name, or null. */
export async function conditionItem(cond) {
  const id00 = String(cond).trim().toLowerCase(), id = COND_ALIAS[id00] ?? id00;
  let item = game.items.find(i => i.type === "effect" && shortName(i.name).trim().toLowerCase() === id);
  if (!item) {   // the system's Conditions compendium, then its Effects
    for (const key of ["twod12.conditions", "twod12.effects"]) {
      const pack = game.packs?.get(key);
      const entry = pack ? (await pack.getIndex()).find(x => shortName(x.name).trim().toLowerCase() === id) : null;
      item = entry ? await pack.getDocument(entry._id) : null;
      if (item) break;
    }
  }
  return item;
}

/** The core rework E1 (2026-11-21): an old card's or chip's Frightened finds Daunted; v0.0.945: its Bleed finds Lingering. */
export const COND_ALIAS = { frightened: "daunted", bleed: "lingering" };

/** A condition with a value on a creature (Empowered 2): the value is kept on its effect. */
export const isValued = fx => !!fx && fx.getFlag?.(F, "value") != null && !isExhaustedFx(fx);
/** The condition's own name, without its value ("Enfeebled" for the effect "Enfeebled 2"). */
export const baseNameOf = fx => fx.getFlag?.(F, "baseName") ?? shortName(fx.name).replace(/\s+\d+\s*$/, "");
/**
 * Set the value of a condition: the effect is renamed with it ("Enfeebled 2"), which is what makes the floating text on the token work like Exhausted's
 * ("+ Enfeebled 2" floating up when it is raised, "\u2212 Enfeebled 1" sliding down when it is lowered, "\u2212 Enfeebled" when it goes).
 */
export async function setValued(fx, v0) {
  const v = capValue(v0, fx.getFlag?.(F, "maxValue"));   // v0.0.616: never past its cap (the pill's clicks, the grants, the rules)
  if (v === Number(fx.getFlag?.(F, "value"))) return;
  await fx.update({ name: `${baseNameOf(fx)} ${v}`, [`flags.${F}.value`]: v });
}
/**
 * v0.0.992 (the condition strip, condstrip.mjs): what is written on an applied Effect of `item` to make it what createEffect would have made with
 * `over` (its value, how long it lasts, what a chosen one names), in place: no new Effect, so nothing it does when it goes on happens twice. The
 * Effects it brought (linkedTo) end with it. -> { own, linked }: the updates of the Effect and of each linked one's flags. Pure.
 */
export function amendData(item, fx, over = {}) {
  const s = item.system, chosen = chosenBlock(itemRules(s, "effect"), over.x);
  let value = givenValue(s, over.value);
  if (value !== undefined) value = capValue(value, s.maxValue);
  const d = { until: over.duration?.until ?? "", rounds: Math.max(1, Number(over.duration?.rounds) || 1) };
  if (d.until === "fading") { if (value === undefined) Object.assign(d, { until: "rounds", rounds: 1 }); else d.rounds = value; }
  const timed = (ends, t = d) => { const e = { ...ends }; delete e.duration; if (t.until) e.duration = t.until === "rounds" ? { until: "rounds", rounds: t.rounds } : { until: t.until }; return normEnds(e); };
  const ends = timed(itemEnds(s)), k = x => `flags.${F}.${x}`, origin = String(fx.origin ?? "");
  const own = {
    name: value !== undefined ? `${item.name} ${value}` : withOriginName(chosen.label ? `${item.name} (${chosen.label})` : item.name, s, origin, fx.parent),
    ...(value !== undefined ? { [k("value")]: value, [k("baseName")]: item.name } : unset(k("value"))),
    ...(chosen.label ? { [k("chosenLabel")]: chosen.label } : {}),
    [k("duration")]: { ...d }, [k("remaining")]: d.rounds, [k("ends")]: replaceWhole(ends), [k("rules")]: chosen.rules,
    [k("source.rules")]: chosen.rules, [k("source.ends")]: replaceWhole(ends), [k("hover")]: resolveHoverText({ ...s, rules: chosen.rules, ends }, origin)
  };
  const ld = linkedTime(d);   // v0.1.3: as createChildren gives it
  return { own, linked: e => ({ [k("duration")]: { until: ld.until, rounds: ld.rounds }, [k("remaining")]: ld.rounds, [k("ends")]: replaceWhole(timed(effectEnds(e), ld)) }) };
}
export async function amendEffect(fx, item, over = {}) {
  const { own, linked } = amendData(item, fx, over);
  await fx.update(own);
  for (const e of [...(fx.parent?.effects ?? [])].filter(x => x.getFlag?.(F, "linkedTo") === fx.id)) await e.update(linked(e));
  return fx;
}
/** Raise or lower the value; at 0 the condition goes. */
export async function bumpValued(fx, delta) {
  const v = (Number(fx.getFlag(F, "value")) || 0) + delta;
  if (v <= 0) await fx.delete(); else await setValued(fx, v);
}
/** v0.0.956 (Lucas: "Right click should remove the condition if the value is at its minimum or if it doesnt have a value"): a right-click on an applied
 *  effect, the same in the dock beside the chat, on the sheet and in the HUD: a value goes down by 1; at 1, or without a value, the effect goes. */
export async function lowerEffect(actor, fx) {
  if (!fx) return;
  if (!actor?.isOwner) return void globalThis.ui?.notifications?.warn?.("You can't remove effects from this character.");
  if (isExhaustedFx(fx) && actor.type === "character") return void (await bumpExhausted(actor, -1));
  if (isValued(fx)) return void (await bumpValued(fx, -1));
  await deleteEffects(actor, [fx.id]);
}
function valuedClick(fx, { shift, ctrl }) {
  if (ctrl) return fx.delete();
  if (shift) return openEffectSheet(fx);
  return bumpValued(fx, 1);
}

/** Bare statuses that are NOT Condition items (health states, stealth markers). All other Conditions MUST apply a Condition item. */
const BARE_STATUSES = new Set(["bloodied", "strained", "desperate", "dying", "shattered", "unconscious", "dead", "hidden", "obscured", "unsensed"]);   // v0.0.881: Exhausted is a Condition item

export async function applyCondition(cond, actors, dur, origin, value = null, extra = {}) {   // extra (v0.0.314): { bleed } (a card's Bleed values), { endWhenUnthreatened }
  const id = String(cond).trim().toLowerCase();
  const item = await conditionItem(id);
  for (const actor of actors) {
    if (item) {
      await applyEffects([item.uuid], [actor.uuid], origin, dur || value || extra?.bleed || extra?.endWhenUnthreatened || extra?.x ? { ...(dur ? { duration: dur } : {}), ...(value ? { value } : {}), ...(extra?.bleed ? { bleed: extra.bleed } : {}), ...(extra?.endWhenUnthreatened ? { endWhenUnthreatened: true } : {}), ...(extra?.x ? { x: extra.x } : {}) } : null);   // v0.0.250: a value (Enfeebled 1)
    } else if (!BARE_STATUSES.has(id)) {
      ui.notifications?.warn?.(`No Condition item found for "${cond}" (world or Conditions compendium).`);
    } else if (actor.isOwner) {
      await actor.toggleStatusEffect(id, { active: true });
    } else {
      game.socket.emit(SOCKET, { type: "applyCondition", cond: id, actorUuid: actor.uuid, dur, origin });
    }
  }
  return !!item;
}


/**
 * Foundry's condition grid (the Token HUD) makes a bare status: an icon with none of the system's rules. For every Condition, switching it ON from
 * the HUD strictly applies its Condition item (world overrides compendium); only Health States, Stealth markers, and Exhausted fall through to bare
 * Foundry statuses. Switching OFF is Foundry's own.
 */
export function wrapConditions(proto, deps = {}) {
  const inner = proto?.toggleStatusEffect;
  if (typeof inner !== "function" || inner.twod12Conditions) return false;
  const find = deps.find ?? conditionItem, apply = deps.apply ?? applyEffects;
  const wrapped = async function (statusId, options = {}) {
    if ((statusId === "exhausted" && this.type === "character") || options?.twod12Raw) return inner.call(this, statusId, options);   // v0.0.881: a PC's HUD click is the Sleep counter (sleep.mjs); an NPC's applies the Condition
    if (statusId === "dead" && options?.overlay) return inner.call(this, statusId, { ...options, overlay: false });
    // A condition with a value that is already on (Empowered 2): a click is +1 (Shift: settings, Ctrl: remove) and a right-click (Foundry passes overlay: true) is -1, whatever `active` says.
    const valued = appliesOf([...(this.effects ?? [])].filter(x => x.statuses?.has?.(statusId) && isValued(x) && !x.disabled));   // v0.0.779 (C14): the instance that applies
    if (valued) {
      if (this.isOwner) { if (options?.overlay) await bumpValued(valued, -1); else await valuedClick(valued, heldModifiers()); }
      try { globalThis.canvas?.hud?.token?.render?.(); } catch (e) { /* no HUD open */ }
      return this.effects.find(x => x.statuses?.has?.(statusId)) ?? false;
    }
    const has = !!this.statuses?.has?.(statusId);
    if (has && options?.overlay) return inner.call(this, statusId, { active: false });   // v0.0.956 (Lucas): a right-click takes a condition without a value off (Foundry's overlay did nothing)
    // the Scoundrel's Foundry pass (Lucas, 2026-12-05): a condition whose type is chosen (Staggered (X)) already on: a click adds another type (the
    // window again), a right-click takes them off
    if (has && !options?.overlay && options?.active !== false) { const it0 = await find(statusId); if (itemRules(it0?.system, "effect").some(r => r.ruleType === "limits" && r.chosenWhenApplied)) options = { ...options, twod12Add: true }; }
    const want = options?.active ?? !has;
    // switching off, or already on: Foundry's own; v0.0.530 (hq-lingering): twod12Add applies the Effect again (a second Lingering)
    if (!want || (has && !options?.twod12Add)) return inner.call(this, statusId, options);
    const item = await find(statusId);
    if (!item) {
      if (BARE_STATUSES.has(statusId)) return inner.call(this, statusId, options);
      ui.notifications?.warn?.(`No Condition item found for "${statusId}" (world or Conditions compendium).`);
      return false;
    }
    if (item.system?.hasValue && options?.overlay) return false;             // a right-click on a condition it doesn't have: nothing to lower
    // v0.0.315 (Lucas): Daunted, Provoked, Grabbed ask their origin (a token on the map); Bleed asks its damage (a window). Cancel: nothing.
    // v0.0.992 (Lucas: design C of apply-condition): it goes on at once with its defaults, then its strip corrects it (condstrip.mjs)
    const ask = deps.ask ?? (async (it, a, o) => (await import("./conditions.mjs")).askApply(it, a, o));
    const asked = await ask(item, this, { add: has });
    if (!asked) return false;
    const over = { ...(item.system?.hasValue && !item.system.valueOptional ? { value: 1 } : {}), ...(asked.over ?? {}) };
    const before = new Set([...(this.effects ?? [])].map(x => x.id));
    await apply([item.uuid], [this.uuid], originInfo(asked.origin ?? this.uuid), Object.keys(over).length ? over : null);   // a condition with a value starts at 1
    const made = [...(this.effects ?? [])].find(x => !before.has(x.id) && x.getFlag?.(F, "effectUuid") === item.uuid);
    if (made && !deps.ask) { try { (await import("./condstrip.mjs")).openStrip(this, made, item); } catch (e) { console.warn("twod12 | the condition strip", e); } }
    return this.effects.find(x => x.statuses?.has?.(statusId)) ?? false;
  };
  wrapped.twod12Conditions = true;
  proto.toggleStatusEffect = wrapped;
  return true;
}

/**
 * World Effects with the same name as an Effect of the system's compendium. A condition applied from a card or the HUD uses the world's Effect first,
 * so an old copy keeps its old rules after the system is updated. Returns [{ name, uuid, differs: [fields that are not the same] }] and tells you.
 */
export async function shadowedEffects() {
  const packs = ["twod12.conditions", "twod12.effects"].map(k => game.packs?.get(k)).filter(Boolean);
  if (!packs.length) return [];
  const indexes = await Promise.all(packs.map(async p => [p, await p.getIndex()])), norm = v => JSON.stringify(v ?? ""), out = [];
  for (const w of game.items.filter(i => i.type === "effect")) {
    const same = x => shortName(x.name).trim().toLowerCase() === shortName(w.name).trim().toLowerCase();
    const hit = indexes.map(([p, idx]) => [p, idx.find(same)]).find(([p, entry]) => entry);
    if (!hit) continue;
    const c = await hit[0].getDocument(hit[1]._id);
    out.push({ name: w.name, uuid: w.uuid, differs: ["description", "rules", "ends", "ifAppliedAgain", "appliedToUser", "hasValue", "valueOptional", "maxValue", "isCondition", "negative", "where", "zone", "keepsAfterEncounter"].filter(k => norm(w.system[k]) !== norm(c.system[k])) });
  }
  console.table(out.map(o => ({ name: o.name, uuid: o.uuid, differs: o.differs.join(", ") || "(same)" })));
  const old = out.filter(o => o.differs.length);
  ui.notifications.info(
    old.length
      ? `${old.length} world Effect${old.length === 1 ? " differs" : "s differ"} from the compendium and ${old.length === 1 ? "is" : "are"} used instead of it: ${old.map(o => `${o.name} (${o.differs.join(", ")})`).join("; ")}. Delete them, or edit them, to use the system's.`
      : out.length
        ? "The world's Effects with a compendium name are the same as the compendium's."
        : "No world Effect shadows the compendium."
  );
  return out;
}
