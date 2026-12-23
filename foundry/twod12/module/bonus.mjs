// Effects that add to the next matching action: Bonus Damage settings and "expires after an action with trait X is used".

import { hoverOf, deleteEffects } from "./util.mjs";
import { onceKey, onceBlocked } from "./automation.mjs";
import { rulesOfType, effectEnds, shortName, flagOf, rollFacts, againstFacts, forTarget, testRule, ruleHolds, hostFacts, namesOf } from "./rulequery.mjs";
import { whyNotWords } from "./fxrules.mjs";
import { testWhen } from "./facts.mjs";   // v0.0.750 (the Effect redesign, stage 5): the readers on the stored `when`

const tierList = ts => (ts?.length ? ts : [1, 2, 3]).map(t => Number(String(t).replace(/^t/, ""))).filter(n => [1, 2, 3].includes(n));

/**
 * v0.0.852 (Lucas, 2026-12-18, M4; book, Chapter 4, Ignoring Guard): the Guard one target's damage from this roll ignores: the highest of the
 * roller's `rolls` rules with `ignoresGuard` that hold for that target ("all" beats any number; 0 when none). traits: the roll's (rollTraits, with
 * the Action's name); crit: the roll's Critical (roll:critical). Read by ccdamage.mjs for each row.
 */
export function guardIgnoredBy(actor, traits, target, { crit = false } = {}) {
  if (!actor || !target) return 0;
  let best = 0, facts = null;
  for (const { rule: r, effect: e } of rulesOfType(actor, "rolls", { target })) {
    if (r.whoseRolls !== "theirs" || r.ignoresGuard === undefined) continue;
    if (!facts) { const f = forTarget(rollFacts(actor, traits, { point: "R2" }), target); facts = f.with({ roll: { ...(f.get("roll") ?? {}), critical: !!crit } }); }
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
 * Action, without the Effects that end when it starts.
 */
export function collectBonuses(actor, traits, tier, opts = {}) {
  const out = [];
  let facts = null;   // v0.0.747: the roll's facts for this target, built once (its `when`: the roll's terms and the target's)
  for (const { rule: r, effect: e, index: i } of rulesOfType(actor, "rolls", { target: opts.target, newAction: !!opts.newAction })) {
    if (r.whoseRolls !== "theirs" || !r.extraDamage) continue;
    if (!facts) { facts = forTarget(rollFacts(actor, traits), opts.target ?? null); if (opts.crit !== undefined) facts = facts.with({ roll: { ...(facts.get("roll") ?? {}), critical: !!opts.crit } }); }   // v0.0.853: after the roll, its Critical (Vicious)
    if (!ruleHolds(r, facts, e, ["roll", "target"])) continue;
    let once = r.oncePer === "round" ? onceKey(e, "b", i) : "";
    // v0.0.678 (E8, Low Blow): a once-a-round bonus already used may be used a second time when opts.again(once, name) says so (its own key, #2)
    // v0.0.764 (Lucas, the damage window: "never prevent a toggle, just a warning"): opts.keepUsed keeps one already used, marked used (held apart)
    let used = false;
    if (once && onceBlocked(actor, once)) { if (opts.again?.(once, shortName(e.name))) once = `${once}#2`; else if (opts.keepUsed) used = true; else continue; }
    for (const d of r.extraDamage) {
      if (!tierList(d.tiers).includes(tier)) continue;
      const perBoon = hasBoonsToken(d.dice);
      const dmg = dieDamage(boonsDamage(modDamage(d.dice || "", opts.mod), opts.boons), opts.weapon, tier);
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
        ...(r.nextRollOnly && r.id ? { spend: `${e.id}|${r.id}` } : {}), ...(perBoon ? { perBoon: true, dmgKey: d.dice } : {}),
        effectId: e.id, effect: shortName(e.name), dmg, pool, sub, text: d.text || "", fxUuid: d.effect?.uuid || "",
        hover: hoverOf(flagOf(e, "hover"), flagOf(e, "description")), srcUuid: e.srcUuid || flagOf(e, "effectUuid") || e.uuid || "",
        ...(once ? { once } : {}), ...(used ? { used: true } : {})
      });
    }
  }
  // v0.0.343 (Open Season): the target's effects that add damage to Rolls made against it ("[Strike] Actions your allies make against them deal an
  // extra [V] 1d6 Pi"); "anyone but the origin": not the creature that put it there
  const t = opts.target ?? null;
  let fAg = null;
  for (const { rule: r, effect: e } of t ? rulesOfType(t, "rolls", { target: actor }) : []) {
    if (r.whoseRolls !== "againstThem" || !r.extraDamage) continue;
    fAg ??= againstFacts(t, actor, traits);
    if (!ruleHolds(r, fAg, e, ["roll", "target"])) continue;   // made by its origin or not (a rule naming its origin with none is off: 4.6 row 1)
    for (const d of r.extraDamage) {
      if (!tierList(d.tiers).includes(tier)) continue;
      const dmg = modDamage(d.dice || "", opts.mod);
      if (dmg === null) continue;
      out.push({ effectId: e.id, effect: shortName(e.name), dmg, pool: d.pool || "B", sub: d.subtype || "", text: d.text || "", fxUuid: d.effect?.uuid || "", against: true, onActor: t.uuid });
    }
  }
  return out;
}
/**
 * v0.0.864 (Lucas, 2026-12-19, "Build E4 and E6"; E6, Frays of Sleep): what makes this creature's damage lower on this roll: its `rolls` rules
 * (whoseRolls "theirs") with lessDamage whose roll terms hold. [{ effect, dice }]; actions.mjs rollDamage rolls each once and takes it off the damage.
 */
export function collectLessDamage(actor, traits, target = null) {
  const out = [];
  let facts = null;
  for (const { rule: r, effect: e } of rulesOfType(actor, "rolls", { target })) {
    if (r.whoseRolls !== "theirs" || !r.lessDamage?.dice) continue;
    facts ??= forTarget(rollFacts(actor, traits), target);
    if (!ruleHolds(r, facts, e, ["roll", "target"])) continue;
    out.push({ effect: shortName(e.name), dice: r.lessDamage.dice });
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
 * label(k): a trait's name. [{ effect, why, used, dmg, sub, pool, tiers, srcUuid }]
 */
export function bonusesNotNow(actor, traits) {
  // v0.0.749 (stage 4): the reason in the dictionary's words ("only with a Light weapon", "only [Strike] Actions"), from the term that misses
  const out = [];
  let facts = null;
  for (const { rule: r, effect: e, index: i } of rulesOfType(actor, "rolls")) {
    if (r.whoseRolls !== "theirs" || !r.extraDamage) continue;
    facts ??= rollFacts(actor, traits);
    const t = testRule(r, facts, e, ["roll"]), off = t.answer !== "holds";   // v0.0.750: the rule's roll terms
    const once = r.oncePer === "round" ? onceKey(e, "b", i) : "";
    for (const d of r.extraDamage) {
      const base = { effect: shortName(e.name), dmg: d.dice || "", sub: d.subtype || "", pool: d.pool || "B", tiers: tierList(d.tiers), srcUuid: e.srcUuid || flagOf(e, "effectUuid") || e.uuid || "" };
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
 * Pure: the card's extra damage buttons, one per once-a-round bonus held on any target and still unspent (spent(onceKey) says it is),
 * in the order first seen; its label is the rule's source name ("+ Dirty Fighting"). results: [{ held: [bonus] }].
 */
export function extraChoices(results, spent = () => false) {
  const out = new Map();
  for (const r of results ?? []) for (const b of r?.held ?? []) if (b?.once && !b.used && !out.has(b.once) && !spent(b.once)) out.set(b.once, { once: b.once, effect: b.effect, label: `+ ${b.effect}` });
  return [...out.values()];
}
/** Pure: one target's bonuses for a damage roll made with the extras chosen (the once keys picked). */
export const withChosen = (r, chosen = []) => [...(r?.bonuses ?? []), ...(r?.held ?? []).filter(b => chosen.includes(b.once))];

/** "(T2/T3)" for a list of tiers; nothing when it is all of them. */

/**
 * Delete the effects that end when an action with one of these traits is used. `use`: this is an Action's use (useAction, a Move Action), not a
 * Save or a Check; an Ends "they use an Action" with no filter ("any Action") is met only by one. v0.0.736 (Lucas, Never the Same Way Twice):
 * an Ends with `after` lasts through that Action: the first match arms it (flags.twod12.ends.action.armed) instead, and endArmed deletes it
 * once that Action is over (its user starts another Action; its turn ending is its time Ends).
 */
export async function expireOnUse(actor, traits, keep = new Set(), { rolled = false, targetUuids = null, use = false } = {}) {
  const arm = [];
  let facts = null;   // v0.0.747: the use's facts, built once; each ending on its stored `when` (actionEndHolds)
  const gone = [...actor.effects].filter(e => !keep.has(e.id)).filter(e => {
    const en = effectEnds(e);
    if (!en.theyUseAction && !en.theyRoll) return false;
    facts ??= rollFacts(actor, traits, { targets: targetUuids });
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
/** v0.0.943: the ids of the Effects that one use of an Action with these traits ends (at once, or once it is over): they count for that use alone. */
export function endedByUse(actor, traits) {
  const mine = [...(actor?.effects ?? [])].filter(e => effectEnds(e).theyUseAction);
  if (!mine.length) return new Set();
  const facts = rollFacts(actor, traits, {});
  return new Set(mine.filter(e => actionEndHolds({ theyUseAction: effectEnds(e).theyUseAction }, facts, { use: true }, e)).map(e => e.id));
}
/** v0.0.736: the start of a creature's new Action: its armed Effects (an Ends with `after` whose Action was used) end; how many. */
export async function endArmed(actor) {
  const ids = [...(actor?.effects ?? [])].filter(e => effectEnds(e).theyUseAction?.inProgress).map(e => e.id);
  if (ids.length) await deleteEffects(actor, ids);
  return ids.length;
}
