// Pack 3 (v0.0.607, Effects Unification): retired FeatureData.hooks and activeHooks.
// Queries canonical rules via rulequery.mjs (modact, act with gate.turnMove / filter.basic) and keeps turn/move state tracking.
import { effectEnds, effectRules, rulesOfKind, turnNowKey, rollFacts, testPart } from "./rulequery.mjs";
import { lineState } from "./fxrules.mjs";
export { lineState };   // v0.0.614: the card line a Basic Action line rule writes into (its gate's Target state)
import { deleteEffects } from "./util.mjs";   // v0.0.614: only the effects still there

/** Pure: does a gated rule work at this Escalation (rung 0: always)? */
export const hookOn = (rung, escalation) => !rung || (Number(escalation) || 0) >= rung;
/** Effective AP cost of an Action Version after canonical `modact` (`apCost`) rules. */
export function effectiveAp(actor, item, v) {
  const it = item?.system ?? {}, ap = Number(v?.ap ?? v) || 0;
  const basic = item?.getFlag?.("twod12", "basic") ?? item?.flags?.twod12?.basic ?? "";
  const hit = rulesOfKind(actor, "modact").find(({ rule: r }) => r.mode === "apCost"
    && (r.markKind ? r.markKind === it.markKind : (!!r.targetBasic && r.targetBasic === basic))
    && Number(r.fromAp) === ap);
  return hit ? Math.max(0, Number(hit.rule.toAp) || 0) : ap;
}
/** Canonical `modact` (`basicLine`) rules targeting a Basic Action (default: basicWeaponAttack). */
export function basicLineRules(actor, basicKey = "basicWeaponAttack") {
  return rulesOfKind(actor, "modact", { targetAsLine: true })
    .filter(({ rule: r }) => r.mode === "basicLine" && (!r.targetBasic || r.targetBasic === basicKey))
    .map(({ rule, effect }) => ({ rule, item: effect }));
}
/** Parse `spendDice` (e.g. "2dE") count on a `basicLine` rule. */
export const spendDeCount = rule => {
  const m = String(rule?.spendDice ?? "").match(/^\s*(\d+)\s*dE\b/i);
  return m ? Math.max(1, Number(m[1]) || 0) : 0;
};
/** Total extra Evade squares from canonical `modact` (`evadeMore`) rules. */
export function evadeBonus(actor) {
  return rulesOfKind(actor, "modact")
    .filter(({ rule: r }) => r.mode === "evadeMore")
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
/** The roll dialog's chips for canonical `act` rules gated on `turnMove` `movedSinceStrike` (Shifting Aim). */
export async function strikeHookChipsFor(actor, traits) {
  const now = turnNowKey(globalThis.game?.combat);
  const movedNow = !!(now && movedThisTurn(actor?.getFlag?.(F, "moveState"), now));
  const out = [];
  let f = null;
  // v0.0.749 (stage 4, the words table): a matching roll with no move since the last Strike shows the chip n/a, with its reason ("na")
  for (const { rule: r, effect: e, inactive, why } of rulesOfKind(actor, "act", { movedSinceStrike: movedNow, withInactive: true })) {
    if (r.dir !== "by" || !r.bb?.on || !(r.bb.boons > 0)) continue;
    if (r.gate.turnMove !== "movedSinceStrike") continue;
    if (testPart(r, "filter", f ??= rollFacts(actor, traits), e).answer !== "holds") continue;   // v0.0.747: the compiled filter
    out.push({ name: e.name, boons: Math.max(1, Number(r.bb.boons) || 1), field: r.bb.name === "field", why: inactive ? why : "you have left your square since your last Strike this turn", ...(inactive ? { na: why } : {}) });
  }
  return out;
}
/**
 * Canonical `act` rules targeting a specific Basic Action via `filter.basic` (e.g. Cornered: Shove while Bloodied).
 * Gate conditions (`selfState`, `minEsc`, etc.) are evaluated directly by `rulesOfKind`.
 */
export function stateBoonChips(actor, item) {
  const key = item?.getFlag?.(F, "basic") ?? item?.flags?.[F]?.basic ?? "";
  if (!key) return [];
  const traits = item?.system?.traits;
  const WORD = { bloodied: "Bloodied", strained: "Strained" };
  return rulesOfKind(actor, "act")
    .filter(({ rule: r }) => r.dir === "by" && r.bb?.on && r.bb.boons > 0 && r.filter?.basic === key && testPart(r, "filter", rollFacts(actor, traits ?? [], { basicKey: key })).answer === "holds")
    .map(({ rule: r, effect: e }) => ({
      name: e.name,
      boons: Math.max(1, Math.trunc(Number(r.bb.boons)) || 1),
      field: r.bb.name === "field",
      why: WORD[r.gate?.selfState] ? `while it is ${WORD[r.gate.selfState]}` : "on this Action"
    }));
}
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
  const gone = [...actor.effects].filter(e => effectEnds(e).leave.on || effectRules(e).some(r => r.kind === "core" && r.behavior === "cornerPeek")).map(e => e.id);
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
