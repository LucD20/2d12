// Effects that add to the next matching action: Bonus Damage settings and "expires after an action with trait X is used".

import { hoverOf, deleteEffects } from "./util.mjs";
import { onceKey, onceBlocked, markOnce, markSpent } from "./automation.mjs";
import { rulesOfType, effectEnds, shortName, flagOf, rollFacts, useFactsOf, againstFacts, forTarget, testRule, ruleHolds, hostFacts, namesOf, diceOf, effectOriginActor, twinSeen } from "./rulequery.mjs";
import { whyNotWords } from "./fxrules.mjs";
import { testWhen } from "./facts.mjs";   // v0.0.750 (the Effect redesign, stage 5): the readers on the stored `when`

const tierList = ts => (ts?.length ? ts : [1, 2, 3]).map(t => Number(String(t).replace(/^t/, ""))).filter(n => [1, 2, 3].includes(n));

/**
 * v0.1.3 (C13): what a rule about a roll's damage knows of that roll, for one target. o is the reader's to give: target, targets (every creature the
 * roll is against), tier, ap (printed; else its version's), crit; what the reader can't say yet is unknown. against: the facts of the target's own rules
 * ("rolls against them"); without it, the roller's.
 */
function damageRollFacts(actor, traits, o = {}, { against = false, point = "R1" } = {}) {
  const at = o.targets ?? (o.target ? [o.target] : null), roll = { point, targets: at ? at.map(t => t?.uuid).filter(Boolean) : null, tier: o.tier ?? null, ap: o.ap ?? o.version?.ap ?? null, crit: o.crit };
  return against ? againstFacts(o.target, actor, traits, roll) : forTarget(rollFacts(actor, traits, roll), o.target ?? null);
}

/**
 * v0.0.852 (Lucas, 2026-12-18, M4; book, Chapter 4, Ignoring Guard): the Guard one target's damage from this roll ignores: the highest of the
 * roller's `rolls` rules with `ignoresGuard` that hold for that target ("all" beats any number; 0 when none). traits: the roll's (rollTraits, with
 * the Action's name); roll: { crit, tier, ap, targets } (damageRollFacts). Read by ccdamage.mjs for each row.
 */
export function guardIgnoredBy(actor, traits, target, roll = {}) {
  if (!actor || !target) return 0;
  let best = 0, facts = null;
  for (const { rule: r, effect: e } of rulesOfType(actor, "rolls", { target })) {
    if (r.whoseRolls !== "theirs" || r.ignoresGuard === undefined) continue;
    facts ??= damageRollFacts(actor, traits, { ...roll, target, crit: !!roll.crit }, { point: "R2" });
    if (!ruleHolds(r, facts, e, ["roll", "target"])) continue;
    if (r.ignoresGuard === "all") return "all";
    best = Math.max(best, Number(r.ignoresGuard) || 0);
  }
  return best;
}

/**
 * Bonus Damage settings of the actor's effects and passives that match the action's traits and the tier rolled.
 * v0.0.186: a passive's Bonus Damage works on every matching Action (an applied effect's is used up by its "Ends" traits);
 * "once per round" ones only while unused this turn-cycle (they carry `once`), "only against my marked target" ones only with that target,
 * and "[Mod]" in the damage is the Action's Modifier (opts.mod; nothing when it is 0 or less). opts.newAction (v0.0.951): the roll window of a new
 * Action, without the Effects that end when it starts. opts also says what the roll is (damageRollFacts: target, targets, ap, crit).
 * v0.0.343 (Open Season): and the target's Effects that add damage to Rolls made against it ("[Strike] Actions your allies make against them deal an
 * extra [V] 1d6 Pi"); "anyone but the origin": not the creature that put it there. Those say `against` and onActor (whose rule it is).
 */
export function collectBonuses(actor, traits, tier, opts = {}) {
  const t = opts.target ?? null, o = { ...opts, tier };
  return [...extraDamageOf(actor, false, rulesOfType(actor, "rolls", { target: opts.target, newAction: !!opts.newAction }), () => damageRollFacts(actor, traits, o), o),
    ...(t ? extraDamageOf(t, true, rulesOfType(t, "rolls", { target: actor }), () => damageRollFacts(actor, traits, o, { against: true }), o) : [])];
}
/**
 * v0.1.3 (C14): the extra damage of one creature's rules on a roll: the roller's own ("theirs"), or with `against` the target's ("againstThem"). Both
 * read the same: the names in its dice, [Mod], [Boons], [D], the Action's own pool and subtype, "the next one only" (spend) and "once a round". The
 * one difference is once a round: the roller's own is chosen after the roll (once: splitOnce holds it apart); one a target's rule adds comes by itself
 * the first time (onceOn), and useTheirs marks it on that target.
 */
function extraDamageOf(bearer, against, rules, factsOf, opts) {
  const out = [], again = twinSeen(), { tier } = opts, weapon = opts.weapon === null ? {} : opts.weapon;   // null: a roll with no weapon, so [D] adds nothing (not given: a preview, its words)
  let facts = null;   // v0.0.747: the roll's facts for this target, built once (its `when`: the roll's terms and the target's)
  for (const { rule: r, effect: e, index: i, twin } of rules) {
    if (r.whoseRolls !== (against ? "againstThem" : "theirs") || !r.extraDamage) continue;
    if (!ruleHolds(r, facts ??= factsOf(), e, ["roll", "target"])) continue;   // against: made by its origin or not (a rule naming its origin with none is off: 4.6 row 1)
    if (again({ twin })) continue;
    let once = r.oncePer === "round" ? onceKey(e, "b", i) : "";
    // v0.0.678 (E8, Low Blow): a once-a-round bonus already used may be used a second time when opts.again(once, name) says so (its own key, #2)
    // v0.0.764 (Lucas, the damage window: "never prevent a toggle, just a warning"): opts.keepUsed keeps one already used, marked used (held apart)
    let used = false;
    if (once && onceBlocked(bearer, once)) { if (against) continue; if (opts.again?.(once, shortName(e.name))) once = `${once}#2`; else if (opts.keepUsed) used = true; else continue; }
    for (const d of r.extraDamage) {
      if (!tierList(d.tiers).includes(tier)) continue;
      const dmg = dieDamage(boonsDamage(modDamage(diceOf(d.dice, { actor: bearer, effect: e }), opts.mod), opts.boons), weapon, tier);
      if (dmg === null) continue;
      // v0.0.863 (E2, Feed on Misery: "deals damage on the Tier rolled ... same pool and subtype as the spell"): asAction takes the first damage
      // of the Version's Tier (opts.version); with none on that Tier it adds nothing; without a Version (a preview) it shows as it is
      let pool = d.pool || "B", sub = d.subtype || "";
      if (d.asAction && opts.version) {
        const inst = (opts.version[`t${tier}`] ?? []).find(x => x?.useW || x?.useD || String(x?.dice ?? "").trim() || x?.useAt);
        if (!inst) continue;
        pool = inst.pool === "M" ? "M" : "B"; sub = inst.subtype || (inst.useW ? "W" : "");
      }
      out.push({
        ...(r.nextRollOnly && r.id ? { spend: `${e.id}|${r.id}` } : {}), ...(hasBoonsToken(d.dice) ? { perBoon: true, dmgKey: d.dice } : hasDieToken(d.dice) ? { dmgKey: d.dice } : {}),
        effectId: e.id, effect: shortName(e.name), dmg, pool, sub, text: d.text || "", fxUuid: d.effect?.uuid || "",
        hover: hoverOf(flagOf(e, "hover"), flagOf(e, "description")), srcUuid: e.srcUuid || flagOf(e, "effectUuid") || e.uuid || "",
        ...(against ? { against: true, onActor: bearer.uuid, ...(once ? { onceOn: once } : {}) } : { ...(once ? { once } : {}), ...(used ? { used: true } : {}), ...(once && r.oneTarget ? { oneTarget: true } : {}) })
      });
    }
  }
  return out;
}
/**
 * v0.1.3 (C14): a roll against this creature took the damage its own rules add: "the next one only" is spent and "once a round" is used, on it (the GM
 * writes it when the roller doesn't own it: markSpent, markOnce). Two rolls in the same instant can both read it as not used yet.
 */
export async function useTheirs(target, bonuses) {
  const theirs = (bonuses ?? []).filter(b => b.against);
  if (!target || !theirs.length) return;
  await markOnce(target, theirs.map(b => b.onceOn).filter(Boolean));
  await markSpent(target, theirs.map(b => b.spend).filter(Boolean));
}
/**
 * v0.0.864 (Lucas, 2026-12-19, "Build E4 and E6"; E6, Frays of Sleep): what makes this creature's damage lower on this roll: its `rolls` rules
 * (whoseRolls "theirs") with lessDamage whose roll terms hold. [{ effect, dice, by: who gave the Effect }]; actions.mjs rollDamage rolls each once and takes it off the damage.
 * v0.1.3: roll: what the roll is (damageRollFacts); "once a round" gives its key (once), and roll.kept are the keys this same damage used already
 * (it is rolled again).
 */
export function collectLessDamage(actor, traits, roll = {}) {
  const out = [];
  let facts = null;
  for (const { rule: r, effect: e, index: i } of rulesOfType(actor, "rolls", { target: roll.target ?? null })) {
    if (r.whoseRolls !== "theirs" || !r.lessDamage?.dice) continue;
    if (!ruleHolds(r, facts ??= damageRollFacts(actor, traits, roll), e, ["roll", "target"])) continue;
    const once = r.oncePer === "round" ? onceKey(e, "l", i) : "";
    if (once && onceBlocked(actor, once) && !roll.kept?.includes(once)) continue;
    const by = effectOriginActor(e);
    out.push({ effect: shortName(e.name), dice: diceOf(r.lessDamage.dice, { actor, effect: e }), ...(by && by !== actor ? { by: by.uuid } : {}), ...(once ? { once } : {}) });
  }
  return out;
}
/** v0.0.864 (E6): take `amount` off these damage components, the largest first, none below 0 (so the whole is at least 0). Pure; returns new components. */
export function lowerDamage(comps, amount) {
  let left = Math.max(0, Number(amount) || 0);
  const out = comps.map(c => ({ ...c }));
  for (const c of [...out].sort((a, b) => (Number(b.total) || 0) - (Number(a.total) || 0))) {
    if (left <= 0) break;
    const t = Math.max(0, Number(c.total) || 0), cut = Math.min(t, left);
    if (cut) { c.total = t - cut; c.lessBy = (c.lessBy ?? 0) + cut; left -= cut; }
  }
  return out;
}

/**
 * v0.0.292 (PACK ROLL-DIALOG): the Bonus Damage of the creature's effects and Passives that does NOT apply to this roll, with the reason, for the
 * roll dialog's "n/a" chips ("Not this time: Word of Radiance is not a Strike") and its "already used this round" chips (off).
 * label(k): a trait's name. roll: what is known of it (damageRollFacts). [{ effect, why, used, dmg, sub, pool, tiers, srcUuid }]
 */
export function bonusesNotNow(actor, traits, roll = {}) {
  // v0.0.749 (stage 4): the reason in the dictionary's words ("only with a Light weapon", "only [Strike] Actions"), from the term that misses
  const out = [];
  let facts = null;
  for (const { rule: r, effect: e, index: i } of rulesOfType(actor, "rolls")) {
    if (r.whoseRolls !== "theirs" || !r.extraDamage) continue;
    facts ??= damageRollFacts(actor, traits, roll);
    const t = testRule(r, facts, e, ["roll"]), off = t.answer !== "holds";   // v0.0.750: the rule's roll terms
    const once = r.oncePer === "round" ? onceKey(e, "b", i) : "";
    for (const d of r.extraDamage) {
      const base = { effect: shortName(e.name), dmg: d.dice ? diceOf(d.dice, { actor, effect: e }) : "", sub: d.subtype || "", pool: d.pool || "B", tiers: tierList(d.tiers), srcUuid: e.srcUuid || flagOf(e, "effectUuid") || e.uuid || "" };
      if (off) { out.push({ ...base, why: whyNotWords(r, t.miss, namesOf(e)) }); continue; }
      if (once && onceBlocked(actor, once)) out.push({ ...base, used: true, why: "used once this round already" });
    }
  }
  return out;
}

/**
 * v0.0.678 (E3; Lucas: "a [Boons] token in the dice string"; the Scoundrel's Dirty Fighting: "[R] 1d4! Ps more for each Boon that counts on its roll
 * (against each target, its own Boons). With no Boon that counts, you can't use it."): "[Boons]" in a Bonus Damage is the number of Boons that count
 * on this target's roll (its Boons left after the Banes cancel them). "[Boons]d4!" with 2 is "2d4!"; with 0 (or less) it is null (not dealt, and a
 * once-a-round use isn't spent). boons undefined (the dialog, before the roll): the words "1d4! a Boon".
 */
const hasDieToken = dmg => /\[d\]/i.test(String(dmg ?? ""));   // v0.1.3: "1[D]" before the roll is "1d8!" after it: its key stays the written one
export const hasBoonsToken = dmg => /\[boons\]/i.test(String(dmg ?? ""));
export function boonsDamage(dmg, boons) {
  if (dmg === null) return null;
  const s = String(dmg ?? "");
  if (!hasBoonsToken(s)) return s;
  if (boons === undefined || boons === null) return s.replace(/\[boons\]\s*(d\d+!?)/gi, "1$1 a Boon").replace(/\[boons\]/gi, "1 a Boon");
  const n = Math.trunc(Number(boons)) || 0;
  return n > 0 ? s.replace(/\[boons\]/gi, String(n)) : null;
}
/** Pure (v0.0.678, E3): the Boons that count on a roll (its own Boons left after the Banes; a check result's bo / ba). */
export const countedBoons = chk => Math.max(0, (Number(chk?.bo) || 0) - (Number(chk?.ba) || 0));
/** Pure (v0.0.853, Vicious; book, Weapon Damage): "N[D]" in a Bonus Damage is the weapon's die on this Tier, rolled N times ("1[D]" with a
 *  Tier of 9 + 1d8! is "1d8!"). With no weapon given (the words before the roll) it stays "1[D]"; a Tier with no die adds nothing (null when the
 *  damage is only [D]). */
export function dieDamage(dmg, weapon, tier) {
  if (dmg === null || !weapon || !/\[d\]/i.test(String(dmg))) return dmg;
  const d = weapon.system?.damage?.[`t${tier}`], f = n => { const c = d?.die ? (Number(d.count) || 0) * n : 0; return c > 0 ? `${c}${d.die}!` : ""; };
  const out = String(dmg).replace(/(\d*)\s*\[d\]/gi, (m, n) => f(Math.max(1, Number(n) || 1)) || "0");
  return /^\s*(?:0\s*\+?\s*)*$/.test(out.replace(/\+\s*0\b/g, "")) ? null : out.replace(/\s*\+\s*0\b/g, "").replace(/^0\s*\+\s*/, "");
}
/** "[Mod]" in a Bonus Damage is the Action's Modifier: "[Mod]" with +3 is "3", "1d6 + [Mod]" is "1d6 + 3". null: it is only [Mod] and the Modifier is 0 or less (no damage). */
export function modDamage(dmg, mod) {
  const s = String(dmg ?? "");
  if (!/\[mod\]/i.test(s)) return s;
  const m = Math.trunc(Number(mod)) || 0;
  if (/^\s*\[mod\]\s*$/i.test(s)) return m > 0 ? String(m) : null;
  return s.replace(/\[mod\]/gi, String(m)).replace(/\+\s*-/g, "- ");
}

/**
 * Pure (Lucas, 2026-12-07, playtest 28: "After the roll, proceed"; book, Dirty Fighting, record S14): a once-a-round extra damage is chosen after
 * the roll, before its damage is rolled. The roll keeps those bonuses apart (held) instead of adding them: list -> { now, held }.
 */
export function splitOnce(list) {
  const now = [], held = [];
  for (const b of list ?? []) (b?.once ? held : now).push(b);
  return { now, held };
}
/**
 * Pure: the once-a-round extras the roll held apart, as the damage window offers them (actions.mjs damageInput): one for each once key, in the
 * order first seen, with each target's own amount ("": none for it). One used already stays (bonus.used): the window warns, it never prevents
 * (v0.0.764). rows: [{ uuid, held: [bonus] }] -> [{ once, bonus, per: { uuid: dmg } }].
 */
export function extraChoices(rows) {
  const out = new Map();
  for (const r of rows ?? []) for (const b of r?.held ?? []) {
    if (!b?.once) continue;
    if (!out.has(b.once)) out.set(b.once, { once: b.once, bonus: b, per: Object.fromEntries(rows.map(x => [x.uuid, ""])) });
    out.get(b.once).per[r.uuid] = b.dmg ?? "";
  }
  return [...out.values()];
}
/** Pure: one target's bonuses for a damage roll made with the extras chosen (the once keys picked). to: chosenTo's, for the ones of one target. */
export const withChosen = (r, chosen = [], to = {}) => [...(r?.bonuses ?? []), ...(r?.held ?? []).filter(b => chosen.includes(b.once) && (!to[b.once] || to[b.once] === r.uuid))];
/**
 * v0.1.43 (a rule's `oneTarget`; Lucas, 2026-12-31: "Add it yes"): which target takes each chosen extra that goes to one: { [once key]: uuid }. want:
 * the ones picked; one not picked, or no longer among the creatures it fits (a Retarget), is the first that it fits. Pure. rows: [{ uuid, tier, held }].
 */
export function chosenTo(rows, chosen = [], want = {}) {
  const out = {};
  for (const k of chosen) {
    const fit = (rows ?? []).filter(r => r.tier !== 0 && (r.held ?? []).some(b => b.once === k && b.oneTarget)).map(r => r.uuid);
    if (fit.length) out[k] = fit.includes(want?.[k]) ? want[k] : fit[0];
  }
  return out;
}

/** "(T2/T3)" for a list of tiers; nothing when it is all of them. */

/**
 * Delete the effects that end when an action with one of these traits is used. `use`: this is an Action's use (useAction, a Move Action), not a
 * Save or a Check; an Ends "they use an Action" with no filter ("any Action") is met only by one. v0.0.736 (Lucas, Never the Same Way Twice):
 * an Ends with `after` lasts through that Action: the first match arms it (flags.twod12.ends.action.armed) instead, and endArmed deletes it
 * once that Action is over (its user starts another Action; its turn ending is its time Ends).
 * v0.1.3 (H10): used: what the use is, as useFactsOf reads it ({ item, version, paid, reaction, weapon... }), and its roll's tier and crit.
 * rollOnly: a roll that is no use of an Action (a Save, a Check, the Check of a card's chip, which carries its Action's name and traits): only
 * "their next roll" is asked, so the chip of an Action already used doesn't count as a second use of it.
 */
export async function expireOnUse(actor, traits, keep = new Set(), { rolled = false, targetUuids = null, use = false, rollOnly = false, ...used } = {}) {
  const arm = [];
  let facts = null;   // v0.0.747: the use's facts, built once; each ending on its stored `when` (actionEndHolds)
  const gone = [...actor.effects].filter(e => !keep.has(e.id)).filter(e => {
    const all = effectEnds(e), en = rollOnly ? { ...all, theyUseAction: null } : all;
    if (!en.theyUseAction && !en.theyRoll) return false;
    facts ??= endFacts(actor, traits, { ...used, targets: targetUuids });
    if (!actionEndHolds(en, facts, { rolled, use }, e)) return false;
    const u = en.theyUseAction;
    if (u && typeof u === "object" && u.lastsThroughIt && !en.theyRoll) { if (!u.inProgress) arm.push(e); return false; }
    return true;
  }).map(e => e.id);   // v0.0.458: theyRoll, the next roll of any kind (an Action's roll, a Save, a Check: rolled)
  for (const e of arm) { try { const en = flagOf(e, "ends") ?? {}; await e.setFlag("twod12", "ends", { ...en, theyUseAction: { ...(en.theyUseAction ?? {}), inProgress: true } }); } catch (err) { console.warn("twod12 | arm an Effect's end", err); } }
  if (gone.length) await deleteEffects(actor, gone);
  return gone.length;
}
/**
 * v0.0.750 (the Effect redesign, stage 5): does this use or roll meet an Effect's ending (normalized ends)? theyUseAction: true (an Action's use,
 * never a Save or a Check) or its `when` over the use (U2); theyRoll: true (its next roll of any kind) or its `when` over the roll (R2). The creature
 * it is aimed at is `action:targets:aim` (flags.twod12.aimUuid). facts: the use's (rulequery.mjs rollFacts, with its targets); e: the Effect.
 */
export function actionEndHolds(en, facts, { rolled = false, use = false } = {}, e = null) {
  const holds = when => testWhen(when, e ? hostFacts(facts, e) : facts).answer === "holds";
  const u = en?.theyUseAction, r = en?.theyRoll;
  if (u === true && use) return true;
  if (u && typeof u === "object" && (u.when ?? []).length && holds(u.when)) return true;
  if (u && typeof u === "object" && !(u.when ?? []).length && use) return true;
  if (r === true && rolled) return true;
  if (r && typeof r === "object" && rolled && holds(r.when ?? [])) return true;
  return false;
}
/** The facts an ending is asked over: the whole of the Action when the caller has it (useFactsOf), else its traits (a Save, a Check). */
const endFacts = (actor, traits, { item = null, ...o }) => (item ? useFactsOf(actor, item, { ...o, traits, roll: true }) : rollFacts(actor, traits, o));
/** v0.0.943: the ids of the Effects that one use of an Action with these traits ends (at once, or once it is over): they count for that use alone.
 *  used (v0.1.3): what the use is, as expireOnUse's. */
export function endedByUse(actor, traits, used = {}) {
  const mine = [...(actor?.effects ?? [])].filter(e => effectEnds(e).theyUseAction);
  if (!mine.length) return new Set();
  const facts = endFacts(actor, traits, used);
  return new Set(mine.filter(e => actionEndHolds({ theyUseAction: effectEnds(e).theyUseAction }, facts, { use: true }, e)).map(e => e.id));
}
/** Pure (v0.1.34): which of these Effects end once an Action of this creature is over (`answeredActionOver`; cause.answers: whose Action the Reaction
 *  that gave it answered). uuid "": a turn ended, and with it any Action: all of them. */
export const answeredOver = (effects, uuid = "") => [...(effects ?? [])].filter(e => { if (!effectEnds(e).answeredActionOver) return false; const by = flagOf(e, "cause")?.answers ?? ""; return !uuid || !by || by === uuid; }).map(e => e.id);
/** v0.1.34: an Action of this creature is over (it starts another), or a turn is: the Effects that answered it end, on whoever has them. */
export async function endAnswered(uuid = "") {
  const all = new Map();
  for (const a of [...(globalThis.canvas?.tokens?.placeables ?? []).map(t => t.actor), ...(globalThis.game?.combat?.turns ?? []).map(c => c.actor)]) if (a?.uuid) all.set(a.uuid, a);
  for (const a of all.values()) {
    const ids = answeredOver(a.effects, uuid);
    if (!ids.length) continue;
    if (a.isOwner) await deleteEffects(a, ids);
    else for (const effectId of ids) globalThis.game?.socket?.emit("system.twod12", { type: "deleteEffect", actorUuid: a.uuid, effectId });
  }
}
/** v0.0.736: the start of a creature's new Action: its armed Effects (an Ends with `after` whose Action was used) end; how many. */
export async function endArmed(actor) {
  const ids = [...(actor?.effects ?? [])].filter(e => effectEnds(e).theyUseAction?.inProgress).map(e => e.id);
  if (ids.length) await deleteEffects(actor, ids);
  if (actor?.uuid) await endAnswered(actor.uuid);
  return ids.length;
}
