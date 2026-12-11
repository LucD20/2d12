// Effects that add to the next matching action: Bonus Damage settings and "expires after an action with trait X is used".

import { hoverOf, deleteEffects } from "./util.mjs";
import { onceKey, onceBlocked } from "./automation.mjs";
import { rulesOfKind, effectEnds, shortName, flagOf, rollFacts, againstFacts, forTarget, testPart, hostFacts } from "./rulequery.mjs";
import { compileEndsAction } from "./fxrules.mjs";
import { testWhen } from "./facts.mjs";   // v0.0.747 (the Effect redesign, stage 3): the readers on the compiled terms

const tierList = ts => (ts?.length ? ts : [1, 2, 3]).map(t => Number(String(t).replace(/^t/, ""))).filter(n => [1, 2, 3].includes(n));

/**
 * Bonus Damage settings of the actor's effects and passives that match the action's traits and the tier rolled.
 * v0.0.186: a passive's Bonus Damage works on every matching Action (an applied effect's is used up by its "Ends" traits);
 * "once per round" ones only while unused this turn-cycle (they carry `once`), "only against my marked target" ones only with that target,
 * and "[Mod]" in the damage is the Action's Modifier (opts.mod; nothing when it is 0 or less).
 */
export function collectBonuses(actor, traits, tier, opts = {}) {
  const out = [];
  let facts = null;   // v0.0.747: the roll's facts for this target, built once (its filter and its vs on the compiled terms)
  for (const { rule: r, effect: e, index: i } of rulesOfKind(actor, "act", { target: opts.target })) {
    if (r.dir !== "by" || !r.dmg?.on) continue;
    facts ??= forTarget(rollFacts(actor, traits), opts.target ?? null);
    if (testPart(r, "filter", facts, e).answer !== "holds") continue;
    if (r.vs === "marked" && testPart(r, "vs", facts, e).answer !== "holds") continue;
    let once = r.uses === "round" ? onceKey(e, "b", i) : "";
    // v0.0.678 (E8, Low Blow): a once-a-round bonus already used may be used a second time when opts.again(once, name) says so (its own key, #2)
    if (once && onceBlocked(actor, once)) { if (opts.again?.(once, shortName(e.name))) once = `${once}#2`; else continue; }
    for (const d of r.dmg.list ?? []) {
      if (!tierList(d.tiers).includes(tier)) continue;
      const perBoon = hasBoonsToken(d.dice);
      const dmg = boonsDamage(modDamage(d.dice || "", opts.mod), opts.boons);
      if (dmg === null) continue;
      out.push({
        ...(r.uses === "next" && r.id ? { spend: `${e.id}|${r.id}` } : {}), ...(perBoon ? { perBoon: true, dmgKey: d.dice } : {}),
        effectId: e.id, effect: shortName(e.name), dmg, pool: d.pool || "B", sub: d.sub || "", text: d.text || "", fxUuid: d.fx || "",
        hover: hoverOf(flagOf(e, "hover"), flagOf(e, "description")), srcUuid: e.srcUuid || flagOf(e, "effectUuid") || e.uuid || "",
        ...(once ? { once } : {})
      });
    }
  }
  // v0.0.343 (Open Season): the target's effects that add damage to Rolls made against it ("[Strike] Actions your allies make against them deal an
  // extra [V] 1d6 Pi"); "anyone but the origin": not the creature that put it there
  const t = opts.target ?? null;
  let fAg = null;
  for (const { rule: r, effect: e } of t ? rulesOfKind(t, "act", { target: actor }) : []) {
    if (r.dir !== "against" || !r.dmg?.on) continue;
    fAg ??= againstFacts(t, actor, traits);
    if (testPart(r, ["filter", "vs"], fAg, e).answer !== "holds") continue;   // vs: made by its origin or not (a rule naming its origin with none is off: 4.6 row 1)
    for (const d of r.dmg.list ?? []) {
      if (!tierList(d.tiers).includes(tier)) continue;
      const dmg = modDamage(d.dice || "", opts.mod);
      if (dmg === null) continue;
      out.push({ effectId: e.id, effect: shortName(e.name), dmg, pool: d.pool || "B", sub: d.sub || "", text: d.text || "", fxUuid: d.fx || "", against: true, onActor: t.uuid });
    }
  }
  return out;
}
/** Pure (v0.0.343): does a target's "against" Bonus Damage apply? traits: the Action's (a Set); origin: the effect's origin uuid; by: the attacker's. */
export function againstOk(m, traits, tier, origin, by) {
  const all = m.filter?.all ?? m.all ?? [], any = m.filter?.any ?? m.any ?? [], not = m.filter?.not ?? m.none ?? [];
  if (!all.every(x => traits.has(x)) || (any.length && !any.some(x => traits.has(x))) || not.some(x => traits.has(x))) return false;
  if (!tierList(m.tiers).includes(tier)) return false;
  const vs = m.vs ?? (m.vsOrigin === "not" ? "notorigin" : m.vsOrigin === "only" ? "origin" : "any");
  if (vs === "notorigin" && origin && origin === by) return false;
  if (vs === "origin" && origin !== by) return false;
  return true;
}

/**
 * v0.0.292 (PACK ROLL-DIALOG): the Bonus Damage of the creature's effects and Passives that does NOT apply to this roll, with the reason, for the
 * roll dialog's "n/a" chips ("Not this time: Word of Radiance is not a Strike") and its "already used this round" chips (off).
 * label(k): a trait's name. [{ effect, why, used, dmg, sub, pool, tiers, srcUuid }]
 */
export function bonusesNotNow(actor, traits, { label = k => k, name = "this Action" } = {}) {
  const out = [];
  const tl = k => (k === "__twohanded" ? "Two-handed weapon" : k === "__light" ? "Light weapon" : label(k));
  let facts = null;
  for (const { rule: r, effect: e, index: i } of rulesOfKind(actor, "act")) {
    if (r.dir !== "by" || !r.dmg?.on) continue;
    facts ??= rollFacts(actor, traits);
    const f = r.filter ?? { all: [], any: [], not: [] }, off = testPart(r, "filter", facts, e).answer !== "holds";   // v0.0.747: the compiled filter; its words as before (stage 4)
    const miss = off ? (f.all ?? []).filter(t => !traits.has(t)) : [], anyMiss = off && f.any?.length && !f.any.some(t => traits.has(t)), bad = off ? (f.not ?? []).filter(t => traits.has(t)) : [];
    const once = r.uses === "round" ? onceKey(e, "b", i) : "";
    for (const d of r.dmg.list ?? []) {
      const base = { effect: shortName(e.name), dmg: d.dice || "", sub: d.sub || "", pool: d.pool || "B", tiers: tierList(d.tiers), srcUuid: e.srcUuid || flagOf(e, "effectUuid") || e.uuid || "" };
      if (off) {
        const why = miss.includes("__twohanded") ? "it needs a Two-handed weapon" : miss.includes("__light") ? "it needs a Light weapon"
          : miss.length ? `${name} is not ${miss.filter(t => !String(t).startsWith("__")).map(t => `a ${tl(t)}`).join(" or ") || "the right kind of Action"}`
            : anyMiss ? `${name} is not ${f.any.map(t => `a ${tl(t)}`).join(" or ")}` : `${name} is a ${bad.map(tl).join(", ")}`;
        out.push({ ...base, why });
        continue;
      }
      if (once && onceBlocked(actor, once)) out.push({ ...base, used: true, why: "already used this round" });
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
  for (const r of results ?? []) for (const b of r?.held ?? []) if (b?.once && !out.has(b.once) && !spent(b.once)) out.set(b.once, { once: b.once, effect: b.effect, label: `+ ${b.effect}` });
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
  let facts = null;   // v0.0.747: the use's facts, built once; each Ends on its compiled terms (actionEndHolds)
  const gone = [...actor.effects].filter(e => !keep.has(e.id)).filter(e => {
    const act = effectEnds(e).action;
    if (!act?.on) return false;
    facts ??= rollFacts(actor, traits, { targets: targetUuids });
    if (!actionEndHolds(act, facts, { rolled, use }, e)) return false;
    if (act.after) { if (!act.armed) arm.push(e); return false; }
    return true;
  }).map(e => e.id);   // v0.0.458: "__roll", the next roll of any kind (an Action's roll, a Save, a Check: rolled)
  for (const e of arm) { try { const en = flagOf(e, "ends") ?? {}; await e.setFlag("twod12", "ends", { ...en, action: { ...(en.action ?? {}), armed: true } }); } catch (err) { console.warn("twod12 | arm an Effect's end", err); } }
  if (gone.length) await deleteEffects(actor, gone);
  return gone.length;
}
/** Pure: does this use meet an Ends "they use an Action" (normalized ends.action)? */
export function actionEndMatches(act, traits, { rolled = false, targetUuids = null, use = false } = {}) {
  const all = act.filter?.all ?? [], any = act.filter?.any ?? [], not = act.filter?.not ?? [];
  if (!all.length && !any.length && !not.length) return !!use;   // v0.0.736: "any Action": an Action's use, never a Save or a Check
  if (act.targetUuid && (!targetUuids || !targetUuids.includes(act.targetUuid))) return false;
  if (rolled && (all.includes("__roll") || any.includes("__roll"))) return true;
  const has = t => (t === "__roll" ? rolled : traits.has(t));
  return all.every(has) && (!any.length || any.some(has)) && !not.some(t => traits.has(t));
}
/**
 * v0.0.747 (the Effect redesign, stage 3): actionEndMatches on the compiled terms (fxrules.mjs compileEndsAction): "use" (no filter: an Action's
 * use), "roll" (its next roll of any kind), "leave" (an event of its own: hooks.mjs), or the filter's terms; the creature it is aimed at is
 * `action:targets:aim`. facts: the use's (rulequery.mjs rollFacts, with its targets); e: the Effect (its own facts).
 */
export function actionEndHolds(act, facts, { rolled = false, use = false } = {}, e = null) {
  const c = compileEndsAction(act);
  if (c.kind === "use") return !!use;
  if (c.kind === "leave") return false;
  if (c.kind === "roll" && !rolled) return false;
  if (!c.when.length) return true;
  const f = e ? hostFacts(facts, e, act.targetUuid ? { targetUuid: act.targetUuid } : null) : facts.with({ aim: act.targetUuid ? { uuid: act.targetUuid } : null });
  return testWhen(c.when, act.targetUuid ? f.with({ aim: { uuid: act.targetUuid } }) : f).answer === "holds";
}
/** v0.0.736: the start of a creature's new Action: its armed Effects (an Ends with `after` whose Action was used) end; how many. */
export async function endArmed(actor) {
  const ids = [...(actor?.effects ?? [])].filter(e => effectEnds(e).action?.armed).map(e => e.id);
  if (ids.length) await deleteEffects(actor, ids);
  return ids.length;
}
