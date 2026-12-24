// Pack 3 (v0.0.607, Effects Unification): retired FeatureData.hooks and activeHooks.
// Queries rules via rulequery.mjs (changesAction: apCost, actionLine, evadeSquares) and keeps turn/move state tracking.
import { actionSlugOf, termSubjects, toSlug, toKey } from "./facts.mjs";
import { TWOD12 } from "./config.mjs";   // v0.0.771 (P1, C8 + C9): the name rules know an Action by
import { effectEnds, effectRules, rulesOfType, turnNowKey, useFacts, ruleHolds, numberOf, shortName, itemIdMarks, rollFacts, forTarget } from "./rulequery.mjs";
import { rollSource, signatureInstead, signatureChoiceKey, listedDefenses, rollTraits } from "./rollsource.mjs";
import { onceKey, afterOnceBlocked } from "./automation.mjs";
/** v0.0.750 (stage 5): the card line a Basic Action line rule writes into (its `cardLine` key, decision 3). */
export const lineState = r => r?.cardLine ?? "";
import { deleteEffects } from "./util.mjs";   // v0.0.614: only the effects still there

/** Pure: does a gated rule work at this Escalation (rung 0: always)? */
export const hookOn = (rung, escalation) => !rung || (Number(escalation) || 0) >= rung;
/** Effective AP cost of an Action Version after `changesAction` (what: apCost) rules: their `when` (the Action's name, its printed AP) over its use. */
export function effectiveAp(actor, item, v) {
  const ap = Number(v?.ap ?? v) || 0;
  const basic = item?.getFlag?.("twod12", "basic") ?? item?.flags?.twod12?.basic ?? "";
  let f = null;
  const hit = rulesOfType(actor, "changesAction").find(({ rule: r, effect: e }) => r.what === "apCost" && (r.when ?? []).length
    && ruleHolds(r, f ??= useFacts(actor, item?.system?.traits ?? [], { basicKey: basic, name: actionSlugOf(item), ap }), e, ["roll", "target"]));
  return hit ? Math.max(0, Number(hit.rule.toAp) || 0) : ap;
}
/** v0.0.772 (P2, X2): the Surge a creature starts an encounter with: `base` changed by its `stats` surgeStart rules (Draining), never below 0, and the
 *  Surge log's words ("Encounter start (−1 Draining)"). Returns { surge, why }. */
export function startSurgeOf(actor, base) {
  const hits = rulesOfType(actor, "stats").filter(x => x.rule.stat === "surgeStart").map(x => ({ n: Math.trunc(numberOf(x.rule.amount, { actor, effect: x.effect })) || 0, name: shortName(x.effect?.name ?? "") })).filter(x => x.n);
  const sum = hits.reduce((t, x) => t + x.n, 0);
  return { surge: Math.max(0, (Number(base) || 0) + sum), why: hits.length ? `Encounter start (${hits.map(x => `${x.n < 0 ? "\u2212" : "+"}${Math.abs(x.n)} ${x.name}`).join(", ")})` : "Encounter start" };
}
/** v0.0.873 (E12, Brutish Grip; Lucas, 2026-12-19, "Yes"): the Modifiers this Action may roll instead of its own, from the `changesAction`
 *  rollChoice rules its use answers (["signature"] or []). */
export const rollChoicesFor = (actor, item) => [...new Set(useRules(actor, item, "rollChoice").filter(x => !x.rule.defense).map(x => x.rule.modifier || "signature"))];
/** v0.0.939 (book, Chapter 19, the Weaponmaster's Basic Attack: "Bloodied: You may roll against the target's Instinct DC instead of its Armor
 *  Defense"): the other Defenses this Action may roll against, from its rollChoice rules with a `defense`, when they hold for every one of these
 *  creatures (their state before the roll). ["instinct"] or []; no creature: none. */
export function rollAgainstFor(actor, item, targets = []) {
  const list = (targets ?? []).filter(Boolean), it = item?.system ?? {};
  if (!list.length) return [];
  let f = null;
  const facts = () => (f ??= rollFacts(actor, rollTraits(it.traits ?? [], rollSource(actor?.system ?? {}, it), actionSlugOf(item), it.ranks ?? "")));
  return [...new Set(rulesOfType(actor, "changesAction").filter(({ rule: r, effect: e }) => r.what === "rollChoice" && r.defense && r.defense !== "lowest" && list.every(t => ruleHolds(r, forTarget(facts(), t), e, ["roll", "target"]))).map(x => x.rule.defense))];
}
/** v0.0.976 (Lucas: "Add lowest Defense"; Quick Study): does this Action roll against this creature's lowest Defense (a rollChoice rule with `lowest`)? */
export function rollsLowest(actor, item, target) {
  if (!target) return false;
  const rules = rulesOfType(actor, "changesAction").filter(({ rule: r }) => r.what === "rollChoice" && r.defense === "lowest");
  if (!rules.length) return false;
  const it = item?.system ?? {}, f = forTarget(rollFacts(actor, rollTraits(it.traits ?? [], rollSource(actor?.system ?? {}, it), actionSlugOf(item), it.ranks ?? "")), target);
  return rules.some(({ rule: r, effect: e }) => ruleHolds(r, f, e, ["roll", "target"]));
}
/** The key of that choice on its Roll button ("defense:instinct"). */
export const againstKey = defense => `defense:${defense}`;
/** v0.0.873/874: the `changesAction` rules of one `what` a use of this item answers (its traits, name and ids: action:chosen:host). [{ rule, effect, index }] */
function useRules(actor, item, what, { newAction = false } = {}) {
  const basicKey = item?.getFlag?.("twod12", "basic") ?? item?.flags?.twod12?.basic ?? "";
  const f = useFacts(actor, [...(item?.system?.traits ?? []), ...itemIdMarks(item)], { basicKey, name: actionSlugOf(item), ranks: item?.system?.ranks ?? "", ap: 0 });
  return rulesOfType(actor, "changesAction", { event: f, newAction }).filter(({ rule: r, effect: e }) => r.what === what && ruleHolds(r, f, e, ["roll", "target"]));
}
/** v0.0.874 (E13, Combat Hallmark: "You use your Signature Modifier for its rolls and DCs"): what a use of this item rolls. An `always` rollChoice rule:
 *  the Signature roll (the Defense: pref's, else the first the Action lists); a rollChoice rule and a Signature pick (E12): that; else rollSource. */
export function rollSourceFor(actor, item, pref = "", targets = null) {   // targets (v0.0.939): the creatures aimed at, for a choice of another Defense
  const s = actor?.system ?? {}, it = item?.system ?? {};
  const other = /^defense:(\w+)$/.exec(String(pref ?? ""))?.[1] ?? "";
  if (other) { const src = rollSourceFor(actor, item, ""); return targets && rollAgainstFor(actor, item, targets).includes(other) ? { ...src, against: other } : src; }
  let hits = [];
  try { hits = useRules(actor, item, "rollChoice").filter(x => !x.rule.defense); } catch (e) { console.warn("twod12 | rollChoice", e); }
  if (hits.some(x => x.rule.always)) { const x = signatureInstead(s, it, /^signature/.test(pref) ? pref : signatureChoiceKey(listedDefenses(it)[0])); if (x) return { ...x, always: true }; }
  if (hits.length) { const x = signatureInstead(s, it, pref); if (x) return x; }
  return rollSource(s, it, pref);
}
/** v0.0.874 (E13, Combat Hallmark's Daily): the once-a-day choice a use of this item may make before rolling: { options, name, key, now } (key and now:
 *  the actor's flag afterOnce, renewed by a Rest's restCount), or null (no rule, or already used since the last Rest). */
export function useOptionFor(actor, item) {
  let hits = [];
  try { hits = useRules(actor, item, "useOption"); } catch (e) { console.warn("twod12 | useOption", e); return null; }
  const once = actor?.getFlag?.("twod12", "afterOnce") ?? actor?.flags?.twod12?.afterOnce ?? {};
  const now = `rest-${Number(actor?.getFlag?.("twod12", "restCount") ?? actor?.flags?.twod12?.restCount) || 0}`;
  for (const { rule: r, effect: e, index } of hits) {
    const key = onceKey(e, "d", index);
    if (afterOnceBlocked(once[key], now)) continue;
    return { options: r.options ?? ["unfailing", "apLess"], name: shortName(e?.name ?? ""), key, now };
  }
  return null;
}
/** v0.0.875 (E7): the `changesAction` distance and traits rules a use of this item answers: { distance: [rules], gains, loses } (split.mjs changedView). opts.newAction (v0.0.951):
 *  a use about to start, without the Effects that end when it does (Weapon Infusion (Thrown) already used). */
export function actionChangesFor(actor, item, opts = {}) {
  try {
    const t = useRules(actor, item, "traits", opts).map(x => x.rule);
    return { distance: useRules(actor, item, "distance", opts).map(x => x.rule), gains: [...new Set(t.flatMap(r => r.gains ?? []))], loses: [...new Set(t.flatMap(r => r.loses ?? []))] };
  } catch (e) { console.warn("twod12 | distance and traits rules", e); return null; }
}
/** Pure (v0.0.874): a Version's AP after "1 AP less": a Version of 2 AP or more, or a Reaction's (1R to 0R); else unchanged. */
export const apLessOf = (ap, reaction = false) => { const n = Math.max(0, Number(ap) || 0); return n >= 2 || (reaction && n >= 1) ? n - 1 : n; };
/** v0.0.772 (P2, X3): the Surge a use of an Action Version costs: its printed cost changed by the `changesAction` surgeCost rules its use answers
 *  (Heavy armor's Draining: the first [Spell] Action on each of the caster's turns, +1), never below 0. A once-a-turn (or -encounter) rule counts only
 *  if not yet used in the turn (or encounter) in progress, and never outside one. opts: basicKey, combat. Returns { cost, base, changes: [{ name, n }],
 *  stamps: { [onceKey]: key } (actions.mjs writes them to the flag afterOnce once the cost is paid). */
export function effectiveSurge(actor, item, version, { basicKey = item?.getFlag?.("twod12", "basic") ?? item?.flags?.twod12?.basic ?? "", combat = globalThis.game?.combat } = {}) {
  const base = Math.max(0, Math.trunc(Number(version?.surge ?? item?.system?.surgeCost ?? 0)) || 0);
  const once = actor?.getFlag?.("twod12", "afterOnce") ?? actor?.flags?.twod12?.afterOnce ?? {};
  const turn = turnNowKey(combat), enc = combat?.started ? String(combat.id ?? "") : "";
  const out = { cost: base, base, changes: [], stamps: {} };
  const f = useFacts(actor, item?.system?.traits ?? [], { basicKey, name: actionSlugOf(item), ranks: item?.system?.ranks ?? "", ap: Number(version?.ap ?? 0) || 0 });
  for (const { rule: r, effect: e, index } of rulesOfType(actor, "changesAction", { event: f })) {
    if (r.what !== "surgeCost" || !ruleHolds(r, f, e, ["roll", "target"])) continue;
    if (r.oncePer) {
      const now = r.oncePer === "turn" ? turn : enc, key = onceKey(e, "s", index);
      if (!now || afterOnceBlocked(once[key], now)) continue;
      out.stamps[key] = now;
    }
    const n = Math.trunc(Number(r.amount)) || 0;
    out.cost += n; out.changes.push({ name: shortName(e?.name ?? ""), n });
  }
  out.cost = Math.max(0, out.cost);
  return out;
}
/** v0.0.877 (E11, Battering Charge): the straight line of a use of this Action (the Charge) as its `changesAction` chargeLine rules change it:
 *  { min } (the fewest squares any rule asks, else null) and allowDt (one lets it cross Difficult Terrain). */
export function chargeLineFor(actor, item) {
  let hits = [];
  try { hits = useRules(actor, item, "chargeLine").map(x => x.rule); } catch (e) { console.warn("twod12 | chargeLine", e); }
  const mins = hits.map(r => Number(r.minSquares)).filter(n => n > 0);
  return { min: mins.length ? Math.min(...mins) : null, allowDt: hits.some(r => r.throughDifficult) };
}
/** v0.0.876 (E9, Crooked Step; Lucas, 2026-12-19: "The first Move action on their turn, they must use 1 extra AP or they fall prone after the first
 *  square and their Action ends"): the `changesAction` toll a movement of this Move Action owes now (asked once: a oncePer "turn" rule stamped this turn
 *  is paid). a = { traits, basicKey, name } of the Action the movement comes from (a drag: the Advance). Returns { rule, effect, key, now, name } or null. */
export function tollFor(actor, a = {}, { combat = globalThis.game?.combat } = {}) {
  if (!actor) return null;
  const once = actor.getFlag?.("twod12", "afterOnce") ?? actor.flags?.twod12?.afterOnce ?? {}, turn = turnNowKey(combat);
  const f = useFacts(actor, a.traits ?? ["move"], { basicKey: a.basicKey ?? "advance", name: a.name ?? "", ap: 0 });
  for (const { rule: r, effect: e, index } of rulesOfType(actor, "changesAction", { event: f })) {
    if (r.what !== "toll" || !ruleHolds(r, f, e, ["roll", "target"])) continue;
    const key = onceKey(e, "t", index);
    if (r.oncePer === "turn" && (!turn || afterOnceBlocked(once[key], turn))) continue;
    return { rule: r, effect: e, key: r.oncePer === "turn" ? key : "", now: turn, name: shortName(e?.name ?? "") };
  }
  return null;
}
/** v0.0.763 (Lucas: "Build it so a card line works on any Action"): the `changesAction` (what: actionLine) rules on this Action's card: their
 *  `when` names it (its name, its Basic Action, its traits); a rule with no `when` is on every Action's card. */
export function actionLineRules(actor, item, weapon = undefined) {   // weapon (v0.0.939, Steady Draw: a [Projectile, Ranged] Basic Attack): the one it uses (null: none); not given: unknown, a rule's weapon terms aren't asked (the card)
  if (!actor || !item) return [];
  const basicKey = item.getFlag?.("twod12", "basic") ?? item.flags?.twod12?.basic ?? "";
  const f = useFacts(actor, [...(item.system?.traits ?? []), ...(weapon?.system?.traits ?? []), ...itemIdMarks(item)], { basicKey, name: actionSlugOf(item) });   // v0.0.877: and its marks (action:via)
  // a trait the weapon would bring ([Projectile, Ranged]) reaches the Action with it
  const ofWeapon = t => termSubjects(t).has("weapon") || (typeof t === "string" && t.startsWith("action:trait:") && Object.keys(TWOD12.weaponTraits ?? {}).some(k => toSlug("trait", k) === t.slice(13)) && !item.system?.traits?.has?.(toKey("trait", t.slice(13)) || t.slice(13)));
  const asked = r => (weapon === undefined && (r.when ?? []).some(ofWeapon) ? { ...r, when: r.when.filter(t => !ofWeapon(t)) } : r);
  return rulesOfType(actor, "changesAction")
    .filter(({ rule: r, effect: e }) => r.what === "actionLine" && ruleHolds(asked(r), f, e, ["roll"]))
    .map(({ rule, effect }) => ({ rule, item: effect }));
}
/** Parse `spendForDice` (e.g. "2dE") count on a actionLine rule. */
export const spendDeCount = rule => {
  const m = String(rule?.spendForDice ?? "").match(/^\s*(\d+)\s*dE\b/i);
  return m ? Math.max(1, Number(m[1]) || 0) : 0;
};
/** Total extra Evade squares from `changesAction` (what: evadeSquares) rules. */
export function evadeBonus(actor) {
  return rulesOfType(actor, "changesAction")
    .filter(({ rule: r }) => r.what === "evadeSquares")
    .reduce((t, { rule: r }) => t + Math.max(1, Number(r.squares) || 1), 0);
}
/** Pure: does an Action's trait set have every trait of a list? */
export const hasTraits = (traits, need = []) => (need ?? []).every(t => traits?.has?.(t) ?? (traits ?? []).includes?.(t));

/* ---- turn movement & Strike state tracking (actor flags moveState / strikeState), read by the roll dialog's chips ---- */
const F = "twod12";
/** Pure: the state of this turn (a state of another turn is a fresh one). */
export const stateNow = (st, key) => (st && st.key === key ? st : { key, moved: false, left: false });
async function turnOf(actor) { try { const { turnKey } = await import("./explode.mjs"); return turnKey(game.combat, actor); } catch (e) { return null; } }
/**
 * Pure: the key of the turn in progress (null: no started combat; rulequery.mjs), and whether the creature moved during it with no [Strike] since
 * (flag moveState: { key, moved, left }; v0.0.740: `left`, it has left its square this turn, read by a gate's "stayed in square").
 */
export { turnNowKey };
export const movedThisTurn = (ms, key) => !!key && ms?.key === key && !!ms.moved;
/** A Strike was used (actions.mjs): the turn's state goes on (not moved since its last Strike: Shifting Aim). */
export async function noteStrike(actor, traits) {
  try {
    if (!(traits?.has?.("strike") ?? (traits ?? []).includes?.("strike"))) return;
    const now = turnNowKey(globalThis.game?.combat);
    const ms = actor?.getFlag?.(F, "moveState");
    if (now && actor?.isOwner && movedThisTurn(ms, now)) await actor.setFlag(F, "moveState", { ...ms, key: now, moved: false });   // it still left its square
    const key = await turnOf(actor); if (!key || !actor?.isOwner) return;
    const st = stateNow(actor.getFlag(F, "strikeState"), key);
    await actor.setFlag(F, "strikeState", { ...st, moved: false });
  } catch (e) { console.warn("twod12 | strike state", e); }
}
/**
 * The creature has left its square (the active GM): its effects that last until it leaves its square end (Take Aim: expireOn "__leave"), and so
 * does Leaning (the core rework B12). Also called for a creature pushed into a wall right behind it, which counts as leaving its square though it
 * moved 0 squares (the core rework D7; move.mjs pushOne).
 */
export async function endLeaveEffects(actor) {
  if (!actor) return;
  // the core rework B12 (book, Chapter 3, Leaning): Leaning ends too when the creature leaves its square
  const gone = [...actor.effects].filter(e => effectEnds(e).theyLeaveSquare || effectRules(e).some(r => r.ruleType === "coreBehavior" && r.behavior === "cornerPeek")).map(e => e.id);
  if (gone.length) { const names = [...new Set(gone.map(id => actor.effects.get(id)?.name).filter(Boolean))]; await deleteEffects(actor, gone); try { const { sysLine } = await import("./sysmsg.mjs"); await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-person-walking", `<b>${actor.name.replace(/</g, "&lt;")}</b> leaves its square: ${names.map(n => `<b>${n.replace(/</g, "&lt;")}</b>`).join(", ")} ends.`, "fxm") }); } catch (e) { /* no line */ } }
}

/** The token moved (the active GM): its creature has left its square this turn (Shifting Aim). */
export function registerStrikeState() {
  Hooks.on("moveToken", async (doc, movement, operation) => {
    try {
      if (!game.user.isActiveGM) return;
      const actor = doc?.actor;
      if (!actor) return;
      // the core rework B12: Leaning's nudge toward a corner (lean.mjs) is not a move: it leaves nothing behind
      try { const { isLeanMove } = await import("./lean.mjs"); if (isLeanMove(movement, operation)) return; } catch (e) { /* no lean module */ }
      // pack TALENTS-PT (book, Chapter 3: a movement you must make; Ricochet's Setup "doesn't count as leaving your square"): a movement made while
      // the actor carries the flag stillMove (setup.mjs, a @Move with still:yes) leaves nothing behind; any other movement, by itself or forced by
      // another creature, ends its effects that last until it leaves its square (Take Aim: expireOn "__leave")
      if (actor.getFlag(F, "stillMove")) return;
      await endLeaveEffects(actor);
      // v0.0.525 (B3-026): Shifting Aim: it moved during the turn in progress, whoever's it is; v0.0.740: and it left its square (a gate's
      // "stayed in square"), for every creature
      const now = turnNowKey(game.combat), ms = actor.getFlag(F, "moveState");
      if (now && !(ms?.key === now && ms.moved && ms.left)) await actor.setFlag(F, "moveState", { key: now, moved: true, left: true });
      if (actor.type !== "character") return;   // v0.0.412: every character (Wounding Shot's Requirement reads it too)
      const key = await turnOf(actor); if (!key) return;
      const st = stateNow(actor.getFlag(F, "strikeState"), key);
      if (!st.moved || !st.left) await actor.setFlag(F, "strikeState", { ...st, moved: true, left: true });
    } catch (e) { console.warn("twod12 | Shifting Aim", e); }
  });
}

/** v0.0.412 (book, Wounding Shot: "You haven't left your square this turn"): has the creature left its square on its turn? (null: not its turn in a combat) */
export async function leftThisTurn(actor) {
  const key = await turnOf(actor);
  if (!key) return null;
  return !!stateNow(actor.getFlag?.(F, "strikeState"), key).left;
}
/** Pure: does a Requirement say "you haven't left your square this turn"? */
export const needsStayed = req => /haven.t left your square this turn/i.test(String(req ?? ""));
