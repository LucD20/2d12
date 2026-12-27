// Flanking (see Flanking in the rules):
//  - A creature threatens every enemy within the NORMAL Range of its melee weapon (Reach above 1 added; a Long weapon not adjacent ones) for as long as it
//    wields it (Fists only with Brawler: they are Non-threatening); an NPC within the Distance of its melee Basic attack.
//    It needs Line of Effect to the enemy (v0.0.975). An Unconscious creature threatens no one.
//  - The core rework batch 4 (Lucas, 2026-11-25; book, Chapter 3): two creatures flank an enemy when both threaten it and they stand on opposite sides
//    of it (roundrules.mjs oppositeSides: within 45° of the line from one through the enemy's center). A flanker gains a flat 1 Field Boon on its [Melee]
//    Actions against that enemy; an ally of that enemy that threatens the flanker cancels it (roundrules.mjs flankBoon). Was: 1 per other flanker, up to 2.
import { tokenDistance } from "./light.mjs";
import { hasLoE } from "./cover.mjs";
import { flankBoon, flankPartners } from "./roundrules.mjs";
import { activeWeapons, hasProp, weaponThreatens } from "./fists.mjs";
import { weaponRanges, rangeEnds, npcBasics, chargeAttacks } from "./weaponrange.mjs";
import { rulesOfType, ruleHolds, useFactsOf, forTarget } from "./rulequery.mjs";
import { flankDeniedOn } from "./automation.mjs";

const num = v => Number(v) || 0;
/** v0.0.678 (E5): does this creature flank with any ally that threatens the creature (a `rolls` rule's flanksWithAnyAlly: Gang Up)? v0.1.3 (R10, C6): its
 *  `when` is asked of the roll: traits (the roll's set; null: no roll in hand, the overlay's) and target (its actor); a term nobody can say closes it. */
export const flanksWithAny = (actor, traits = null, target = null) => {
  let facts = null;
  const holds = x => ruleHolds(x.rule, facts ??= forTarget(useFactsOf(actor, null, { roll: true, traits, targets: target?.uuid ? [target.uuid] : null }), target), x.effect, ["roll", "target"]);
  try { return !!actor && rulesOfType(actor, "rolls").some(x => x.rule.whoseRolls === "theirs" && x.rule.flanksWithAnyAlly && holds(x)); } catch (e) { return false; }
};
/** A token's squares ({ i, j }), from its position and size (no canvas needed: the tests' tokens work). */
export function cellsOf(t) {
  const d = t?.document ?? t, gs = globalThis.canvas?.grid?.size ?? 100, i0 = Math.round((Number(d?.y) || 0) / gs), j0 = Math.round((Number(d?.x) || 0) / gs);
  const w = Math.max(1, Math.round(Number(d?.width) || 1)), h = Math.max(1, Math.round(Number(d?.height) || 1)), out = [];
  for (let di = 0; di < h; di++) for (let dj = 0; dj < w; dj++) out.push({ i: i0 + di, j: j0 + dj });
  return out;
}

/**
 * Which squares this creature threatens: { min, max } in squares (max 0: no one). A Melee weapon in hand threatens up to the NORMAL number of its melee
 * Range (Reach above 1 added; the far range doesn't count), and a Long weapon not adjacent creatures (min 2). Fists count only with a feature such as Brawler
 * (they are Non-threatening). An NPC threatens with its melee Basic attacks alone, at the Distance on their cards (the audit, F1-010; book, Bestiary,
 * Threatening). Any source that threatens adjacent squares makes min 1.
 */
export function threatProfile(actor, drawn = null) {   // drawn (v0.0.986): the weapon its Setup draws before the roll (Darting Blade), counted as held
  if (!actor || actor.statuses?.has?.("unconscious") || actor.statuses?.has?.("dead")) return { min: 1, max: 0 };
  const base = Math.max(1, num(actor.system?.reach) || 1);
  let best = 0, min = Infinity;
  if (actor.type === "npc") {
    for (const a of chargeAttacks({ npcAttacks: npcBasics(actor), reach: base })) {
      const it = actor.items.get(a.actionId), w = actor.items.get(it?.getFlag?.("twod12", "weaponId") ?? "");
      best = Math.max(best, a.normal); min = Math.min(min, w && hasProp(w, "long") ? 2 : 1);
    }
    return { min: Number.isFinite(min) ? min : 1, max: best };
  }
  for (const w of new Set([...activeWeapons(actor), ...(drawn ? [drawn] : [])])) {
    if (!hasProp(w, "melee") || !weaponThreatens(actor, w)) continue;   // a Non-threatening weapon doesn't threaten (Fists), unless a feature says otherwise (Brawler)
    const r = weaponRanges(w, base), n = rangeEnds(r.melee).normal;
    if (n <= 0) continue;
    best = Math.max(best, n); min = Math.min(min, r.long ? 2 : 1);
  }
  return { min: Number.isFinite(min) ? min : 1, max: best };
}

/** How far this creature threatens, in squares (0: it threatens no one). */
export function threatReach(actor) {
  return threatProfile(actor).max;
}

/**
 * v0.0.302: who threatens whom on the map, once: { live, threatens(a, b), profile(t), enemies(a, b) }. Neutral creatures are nobody's enemy; hidden tokens and
 * tokens with no creature don't count.
 */
export function threatMap(tokens = canvas.tokens?.placeables ?? [], draw = null) {   // draw (v0.0.986): { id: a token, weapon: what its Setup draws before the roll }
  const side = t => Number(t.document?.disposition ?? 0);
  const live = tokens.filter(t => t.actor && !t.document?.hidden);
  const enemies = (a, b) => side(a) !== 0 && side(b) !== 0 && side(a) !== side(b);   // neutral creatures are nobody's enemy
  const prof = new Map(live.map(t => [t.id, threatProfile(t.actor, draw?.id === t.id ? draw.weapon : null)]));
  const loe = new Map(), sees = (a, b) => { const k = `${a.id}>${b.id}`; if (!loe.has(k)) loe.set(k, hasLoE(a, b)); return loe.get(k); };   // measured once a map
  const threatens = (a, b) => { if (a.id === b.id || !enemies(a, b)) return false; const p = prof.get(a.id); if (!p || p.max <= 0) return false; const d = tokenDistance(a, b); return d >= p.min && d <= p.max && sees(a, b); };
  return { live, enemies, threatens, sees, profile: t => prof.get(t.id) ?? { min: 1, max: 0 }, side };
}

/**
 * Flanking for one attack (the core rework batch 4): a flat 1 Field Boon on the attacker's [Melee] Actions against the target when another creature that
 * threatens it stands opposite the attacker; none when an ally of the target threatens the attacker. The attacker must threaten the target.
 * Returns { boons, raw (before the cancel), flankers (the partners opposite), cancelledBy (the target's allies that threaten the attacker), threatenedBy
 * (every creature that threatens the target), others (the other creatures that threaten it, opposite or not), and as tokens: flankerTokens, cancelTokens }.
 * traits: the roll's set, for a rule that names the Action (flanksWithAny).
 */
export function flankingFor(attacker, target, tokens = canvas.tokens?.placeables ?? [], tm = null, traits = null) {
  const { live, threatens } = tm ?? threatMap(tokens);
  const all = live.filter(a => threatens(a, target));
  if (!attacker || !threatens(attacker, target)) return { boons: 0, raw: 0, flankers: [], cancelledBy: [], threatenedBy: all.map(t => t.name), flankerTokens: [], cancelTokens: [], attackerThreatens: false };
  const others = all.filter(a => a.id !== attacker.id);
  // v0.0.678 (E5, Gang Up): an attacker whose rule says so flanks with any ally that threatens the target (roundrules.mjs flankPartners)
  const ac = cellsOf(attacker), tc = cellsOf(target), anyAlly = flanksWithAny(attacker.actor, traits, target.actor);
  const partners = flankPartners(ac, tc, others.map(o => ({ o, cells: cellsOf(o) })), anyAlly).map(x => x.o);
  const cancelledBy = live.filter(y => y.id !== target.id && threatens(y, attacker));
  const { raw, boons } = flankBoon(partners.length > 0, cancelledBy.length);   // the rule itself is in roundrules.mjs
  return { boons, raw, flankers: partners.map(t => t.name), others: others.map(t => t.name), cancelledBy: cancelledBy.map(t => t.name), threatenedBy: all.map(t => t.name), flankerTokens: partners, cancelTokens: cancelledBy, attackerThreatens: true };
}

/** Why a creature that "threatens no one" doesn't (for the overlay and the dialog): "no Melee weapon in hand", "Unconscious". */
export function noThreatWhy(actor) {
  if (!actor) return "no creature";
  if (actor.statuses?.has?.("unconscious") || actor.statuses?.has?.("dead")) return actor.statuses.has("dead") ? "dead" : "Unconscious";
  if (actor.type === "npc") return "no melee Basic attack";
  const held = activeWeapons(actor).filter(w => !hasProp(w, "barehanded"));
  if (held.some(w => hasProp(w, "melee") && !weaponThreatens(actor, w))) return "its weapon is Non-threatening";
  if (held.length) return `no Melee weapon in hand (${held.map(w => w.name).join(", ")})`;
  return "no Melee weapon in hand (Fists are Non-threatening)";
}

/**
 * v0.0.302 (Lucas tested v0.0.301: "Flank is not showing up at all"): when a [Melee] Action gets no Flanking, the dialog shows why, as an n/a chip:
 * you don't threaten the target, nobody else threatens it (and who stands next to it without threatening), or the target's allies cancel every Boon.
 * Returns the reason ("" never: there is always one).
 */
export function flankingWhyNot(attacker, target, tokens = canvas.tokens?.placeables ?? [], tm = threatMap(tokens), traits = null) {
  const f = flankingFor(attacker, target, tokens, tm, traits);
  if (!f.attackerThreatens) return tm.profile(attacker).max <= 0 ? `you threaten no one: ${noThreatWhy(attacker?.actor)}` : !tm.sees(attacker, target) ? `you have no Line of Effect to ${target.name}` : `you don't threaten ${target.name} from where you stand`;
  if (!f.flankers.length && f.others.length) return `${f.others.join(", ")} also threaten${f.others.length === 1 ? "s" : ""} ${target.name}, but not from their opposite side (within 45° of the line from you through them)`;
  if (!f.flankers.length) {
    const near = tm.live.filter(t => t.id !== attacker.id && t.id !== target.id && tm.enemies(t, target) && tokenDistance(t, target) <= 1);
    const why = near.map(t => `${t.name}: ${tm.profile(t).max <= 0 ? noThreatWhy(t.actor) : !tm.sees(t, target) ? "no Line of Effect to it" : "doesn't reach it"}`);
    return `no other creature threatens ${target.name}${why.length ? ` (${why.join("; ")})` : ""}`;
  }
  const by = f.boons ? flankDeniedOn(target.actor, attacker.actor, traits) : [];
  if (by.length) return `${target.name}'s ${by.join(", ")}: flanking gives no Boon against them`;
  return `${f.flankers.join(", ")} flank${f.flankers.length === 1 ? "s" : ""} ${target.name} with you, but ${f.cancelledBy.join(", ")} (${target.name}'s side) threaten${f.cancelledBy.length === 1 ? "s" : ""} you: the Boon is cancelled`;
}

/**
 * v0.0.302 (Lucas): the "Show flanking" overlay's model, pure: for every creature threatened by two or more enemies, a line from each flanker with its Boons,
 * and a dashed line from each creature that cancels one of them; a small note under every creature that threatens no one.
 * Returns { flanked: [{ target, flankers: [{ token, boons, raw, cancels: [token] }] }], idle: [{ token, why }] }.
 */
export function flankPicture(tokens = canvas.tokens?.placeables ?? []) {
  const tm = threatMap(tokens), flanked = [], idle = [];
  for (const t of tm.live) {
    const by = tm.live.filter(a => tm.threatens(a, t));
    if (by.length >= 2) flanked.push({ target: t, flankers: by.map(a => { const f = flankingFor(a, t, tokens, tm); return { token: a, boons: f.boons && flankDeniedOn(t.actor, a.actor, new Set(["melee"])).length ? 0 : f.boons, raw: f.raw, cancels: f.cancelTokens }; }) });
    if (tm.profile(t).max <= 0) idle.push({ token: t, why: noThreatWhy(t.actor) });
  }
  return { flanked, idle };
}

/**
 * The roll modifier for it (null when there is none). `tag` makes the id and the name specific to one target of a roll made at several.
 * v0.0.302: na: true gives, when there is no Flanking, an n/a chip that says why (the roll dialog folds it into "1 n/a").
 */
export function flankingMod(attacker, target, { tag = "", na = false, drawn = null, traits = null } = {}) {
  const tm = threatMap(undefined, drawn && attacker ? { id: attacker.id, weapon: drawn } : null), f = flankingFor(attacker, target, undefined, tm, traits);
  if (f.boons && flankDeniedOn(target.actor, attacker.actor, traits).length) f.boons = 0;   // still flanking, for every other rule (flankingFor)
  if (!f.boons && na) { const why = flankingWhyNot(attacker, target, undefined, tm, traits); return { id: tag ? `syn:flanking|${tag}` : "syn:flanking", name: tag ? `Flanking (${target.name})` : "Flanking", boons: 1, banes: 0, bb: "field", match: false, naWhy: why, predicate: `No Flanking: ${why}` }; }
  if (!f.boons) return null;
  const n = f.boons, c = f.cancelledBy;
  return { id: tag ? `syn:flanking|${tag}` : "syn:flanking", name: `Flanking${tag ? ` (${target.name})` : ""}`, boons: n,   // batch 4: a flat 1 (was "Flanking 2"); the chip's Field tag says the rest
    banes: 0, bb: "field", match: true,
    predicate: `${f.flankers.join(", ")} threaten${f.flankers.length === 1 ? "s" : ""} ${target.name} from their opposite side: 1 Boon (Field) (more flankers add nothing)${c.length ? `; ${c.join(", ")} (${target.name}'s side) threaten${c.length === 1 ? "s" : ""} you` : ""}` };
}
