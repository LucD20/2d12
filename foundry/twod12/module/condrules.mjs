import { firstName } from "./util.mjs";   // v0.0.530: Shake Off's result card
import { rulesOfType, effectRules, effectEnds, itemRules, itemEnds, flagOf, useFactsOf, ruleHolds, shortName, effectOriginActor, diceOf } from "./rulequery.mjs";
import { blockWhy, hasEventTerms } from "./fxrules.mjs";
import { whenNames } from "./facts.mjs";
// Pack 2 (v0.0.606, Effects Unification): pure condition & rule helpers reading canonical `rules[]` and `ends` directly.
// No Foundry globals required: tests load it directly.

/** Dazed N: how many AP are lost now (at most what the creature has) and how many from the AP it regains next. */
export function dazeSplit(have, value) {
  const v = Math.max(0, Math.trunc(Number(value)) || 0), h = Math.max(0, Math.trunc(Number(have)) || 0);
  const now = Math.min(h, v);
  return { now, rest: v - now };
}

/**
 * The first active `limits` rule that stops this use ({ rule, effect }), or null: its whole `when` over the use's facts (U1). v0.1.3 (the Effects
 * review, C5, R33): one loop for Actions and Reactions. use: { item (the Action), and what useFactsOf takes: traits (the weapon's mode among them),
 * version, ap, reaction ... }. test: which blocks to read.
 */
function blockOf(actor, use, test = () => true) {
  let f = null;
  return rulesOfType(actor, "limits").find(({ rule: r, effect: e }) => r.blocksActions && test(r) && ruleHolds(r, f ??= useFactsOf(actor, use.item ?? null, use), e, ["roll", "target"])) ?? null;
}
/**
 * v0.0.749 (stage 4, the words table): why this creature can't use a Reaction ("Staggered: they can't use a Reaction"), or "": a block that names
 * Reactions. use: the Reaction (as blockOf's); none: a block of every Reaction (nothing else is known of it, so any other term closes the rule).
 */
export function reactionsOffWhy(actor, use = null) {
  const x = blockOf(actor, { ...(use ?? {}), reaction: true }, r => whenNames(r.when ?? [], "action:reaction"));
  return x ? blockWhy(x.rule, shortName(x.effect?.name ?? "")) : "";
}
/** v0.0.749 (stage 4): why this use is blocked ("Immobilized: they can't use [Move] Actions or Evade"), or "": by one of its traits, its name, its
 *  Frequency (Staggered (Round): a Round Reaction too), its AP... unless the rule excepts it. use: as blockOf's. */
export function useBlockedWhy(actor, use = {}) {
  const x = blockOf(actor, use);
  return x ? blockWhy(x.rule, shortName(x.effect?.name ?? "")) : "";
}
/** v0.0.734 (the Effects audit; Light Step, Never the Same Way Twice): the active Effect that makes this creature trigger no enemy Reactions for this
 *  moment, or null: `noActionReactions` silences every moment its Actions cause (an Advance is an Action, so its movement too), `noMoveReactions`
 *  only its movement (`move`). F2-006: a movement rule that names an Action (Light Step: Advance) holds only for its movement; advance: this one is an Advance. */
export function quietBy(actor, move = false, advance = false) {
  if (!actor) return null;
  return rulesOfType(actor, "limits").find(x => x.rule.actionsTriggerNoReactions || (move && x.rule.movementTriggersNoReactions && (!hasEventTerms(x.rule) || (advance && ruleHolds(x.rule, useFactsOf(actor, null, { name: "advance" }), x.effect)))))?.effect ?? null;
}
/** v0.0.498 (Pass 3, Feint Critical): is this creature blocked from using Reactions against `targetUuid` (until EoT)? */
export function reactionsOffVs(actor, targetUuid) {
  if (!targetUuid) return false;
  return rulesOfType(actor, "limits").some(x => x.rule.cantReactToOrigin && x.origin === targetUuid);
}

/** Bleed's pool: the one it writes, else Vigor for Body / Instinct and Resolve for Mind / Appeal (both kinds: Vigor). */
export function bleedPool(pool, attrs = []) {
  if (pool === "B" || pool === "M") return pool;
  const a = new Set(attrs ?? []);
  return (a.has("mind") || a.has("appeal")) && !a.has("body") && !a.has("instinct") ? "M" : "B";
}
const AB = { body: "Bo", mind: "Mi", appeal: "Ap", instinct: "In" };
/** "Lingering [R] 1d6 Ho (Mi/Ap)", "Lingering [V] 2 (Bo/In; DC 15)": the book's notation (v0.0.414: Bleed is renamed Lingering; its key too since v0.0.945). */
export function bleedText(b) {
  const pool = bleedPool(b?.pool, b?.attrs), attrs = (b?.attrs ?? []).map(a => AB[a] ?? a).join("/") || "Bo/In";
  const dc = Number(b?.dc) && Number(b.dc) !== 13 ? `; DC ${b.dc}` : "";
  return `Lingering [${pool === "M" ? "R" : "V"}] ${b?.dmg ?? ""}${b?.sub ? ` ${b.sub}` : ""} (${attrs}${dc})`;
}
/** Pure (v0.0.597): a Lingering without its word, for a line already titled Lingering (the HUD's Situational tab): "[V] 1d6 Ho (Bo/In)". */
export const lingeringTag = b => bleedText(b).replace(/^Lingering\s+/, "");

const saveAttrToList = attr => (attr === "betterOfBodyInstinct" ? ["body", "instinct"] : attr === "betterOfMindAppeal" ? ["mind", "appeal"] : attr ? [attr] : ["body", "instinct"]);
export const attrsToSaveAttr = attrs => {
  const s = new Set(attrs ?? []);
  if (s.has("mind") && s.has("appeal")) return "betterOfMindAppeal";
  if (s.has("body") && s.has("instinct")) return "betterOfBodyInstinct";
  return [...s][0] ?? "betterOfBodyInstinct";
};
const isBleedRule = r => r.ruleType === "atMoment" && r.moment === "turnEnd" && r.does === "damage";

/** The DC of a Save against "its origin's", for Shake Off and the turn's end (v0.1.3: one number). v0.1.5 (Lucas, the Effects review, 16; book, Chapter 1,
 *  Action DC): the Action DC of the Action that gave the Effect (flags.twod12.actionDc: 11 + the Modifier it used); 13 with no Action behind it. An Action
 *  whose Modifier wasn't passed on (an Effect a rule gave after it): 11 + the origin's highest Modifier. */
export function originDc(e, origin = effectOriginActor(e)) {
  const given = Number(flagOf(e, "actionDc"));
  if (given > 0) return given;
  if (!origin || !flagOf(e, "cause")?.actionName) return 13;
  const s = origin?.system ?? {};
  return 11 + Math.max(Number(s.powerMod ?? s.magicMod) || 0, Number(s.weaponMod) || 0, Number(s.signatureMod) || 0);
}
/** The Lingering (turn-end damage moment) of an applied effect, read directly from its canonical `moment` rule + `ends.save`. */
export function bleedOf(e) {
  const over = flagOf(e, "bleed") ?? null;
  const rs = effectRules(e);
  const mom = rs.find(r => isBleedRule(r) && String(r.dice ?? "").trim());
  if (!mom && !over) return null;
  const ends = effectEnds(e);
  const sv = ends.save;
  const base = {
    dmg: String(mom?.dice ?? "1").trim(),
    pool: mom?.pool || "",
    sub: mom?.subtype || "",
    attrs: sv ? saveAttrToList(sv.attribute) : ["body", "instinct"],
    dc: sv?.dc === "origin" ? originDc(e) : sv && typeof sv.dc === "number" ? (Number(sv.dc) || 13) : 13
  };
  for (const [k, v] of Object.entries(over ?? {})) if (v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && !v.length)) base[k] = v;
  return base;
}

/**
 * v0.1.3 (R8): the damage this creature's Effects deal at the end of its turn: [{ effect, b }], one for each turn-end rule that is on now, b as bleedOf
 * gives it (one Effect stays one Lingering for Shake Off, its Save and "Several Lingerings"). The names in the dice are numbers (diceOf: "@value",
 * "1d4 + @origin.pow"). What was chosen when it was put on (flags.twod12.bleed) is its first rule's; a Lingering written only as that flag (no rule)
 * is on. v0.0.747 (final-spec 4.6 row 11): each rule is read with its test (rulesOfType: its `when`, the Effect on).
 */
export function turnEndDamageOf(actor, effects) {
  const written = r => isBleedRule(r) && !!String(r.dice ?? "").trim(), on = rulesOfType(actor, "atMoment").filter(x => written(x.rule)), out = [];
  for (const e of effects ?? []) {
    const b = bleedOf(e), first = effectRules(e).findIndex(written);
    if (!b) continue;
    const list = first < 0 ? [b] : on.filter(x => x.effect === e || (!!e?.id && x.effect?.id === e.id)).map(x => (x.index === first ? b : { ...b, dmg: x.rule.dice, pool: x.rule.pool || "", sub: x.rule.subtype || "" }));
    out.push(...list.map(one => ({ effect: e, b: { ...one, dmg: diceOf(one.dmg, { actor, effect: e }) } })));
  }
  return out;
}

/** v0.1.8 (Lucas, the Effects review, 6): the same from what isn't an Effect: a Feature, a worn or held item ("you take 1d6 at the end of each of your
 *  turns"). It is no Lingering: nothing ends it but losing its item. [{ effect (the host), b: { dmg, pool, sub }, passive: true }]. */
export const turnEndPassives = actor => rulesOfType(actor, "atMoment").filter(({ rule: r, effect: e }) => isBleedRule(r) && !!String(r.dice ?? "").trim() && String(e?.id ?? "").startsWith("passive-"))
  .map(({ rule: r, effect: e }) => ({ effect: e, passive: true, b: { dmg: diceOf(r.dice, { actor, effect: e }), pool: r.pool || "", sub: r.subtype || "", attrs: ["body", "instinct"] } }));
/** v0.1.5 (Lucas, the Effects review, 15; book, Chapter 8, Lingering: "Shake Off can also end an effect that isn't a Lingering, when the effect says so"): what
 *  Shake Off rolls against this Effect: { attrs, dc, onTier2, label, lingering }; null when it can't end it. A Lingering: its own (bleedOf). */
export function shakenOf(e) {
  const b = bleedOf(e), sv = effectEnds(e).save;
  if (b) return { attrs: b.attrs, dc: Number(b.dc) || 13, onTier2: "halvedAndEnds", label: bleedText(b), lingering: true };
  if (sv?.rolled !== "withShakeOff") return null;
  return { attrs: saveAttrToList(sv.attribute), dc: sv.dc === "origin" ? originDc(e) : Number(sv.dc) || 13, onTier2: sv.onTier2, label: shortName(e.name ?? "Effect"), lingering: false };
}
/** v0.1.3: what Shake Off is written for among these Effects: `lings` [{ b (bleedOf), id }], the Lingerings; `others` [{ id, name, b }], an Effect
 *  whose Ends is a Save rolled with Shake Off and that is no Lingering (offersOf reads the same key). Pure. */
export function shakeOffsOf(effects) {
  const lings = [], others = [];
  for (const e of effects ?? []) {
    const b = bleedOf(e);
    if (b) lings.push({ b, id: e.id });
    else if (effectEnds(e).save?.rolled === "withShakeOff") others.push({ id: e.id, name: shortName(e.name ?? "Condition").replace(/\s*\([^)]*\)\s*$/, ""), b: shakenOf(e) });
  }
  return { lings, others };
}

/** Pure (v0.0.521; the cleanup audit, B2-066; book, Chapter 8, Several Lingerings): two Lingerings are the same kind when their subtype is (none and
 *  none too): then the higher average stays; of different subtypes they run together. */
export const sameLingeringKind = (a, b) => String(a?.sub ?? "").trim().toLowerCase() === String(b?.sub ?? "").trim().toLowerCase();
/** Pure (v0.1.24): rules that are a Lingering and nothing else: such an Effect can end whole for a stronger one. */
export const onlyLingering = rules => (rules ?? []).every(isBleedRule);
/** Parse "mi/ap", "Bo/In", "body" into Attribute keys. */
export function parseAttrs(s) {
  const map = { bo: "body", mi: "mind", ap: "appeal", in: "instinct", body: "body", mind: "mind", appeal: "appeal", instinct: "instinct" };
  return String(s ?? "").toLowerCase().split(/[\/,\s]+/).map(x => map[x]).filter(Boolean);
}

/** Does an Effect item need an origin to work (Daunted, Provoked, Grabbed, etc.)? Read directly from canonical rules & ends. */
export function needsOrigin(sys) {
  if (sys?.userIsOrigin) return true;
  const rs = itemRules(sys, "effect"), en = itemEnds(sys);
  if (en.originBecomes?.length || en.originStopsThreatening) return true;
  return rs.some(r => JSON.stringify(r.when ?? []).includes("origin") || (r.ruleType === "limits" && (!!r.movement || r.cantReactToOrigin)) || (r.ruleType === "coreBehavior" && r.behavior === "heldInReach"));
}

/** Does an Effect item have a Lingering (turn-end damage) moment rule (the HUD asks its damage)? */
export const hasBleed = sys => itemRules(sys, "effect").some(isBleedRule);

/** v0.0.315: an effect's origin as the Details tab shows it: the creature's name and its token's id (an unlinked token's actor names its token). */
export function originView(uuid) {
  const u = String(uuid ?? "");
  if (!u) return { name: "", token: "", uuid: "" };
  let doc = null; try { doc = globalThis.fromUuidSync?.(u) ?? null; } catch (e) { doc = null; }
  const actor = doc?.documentName === "Actor" ? doc : doc?.actor ?? null;
  const tok = /Token\.([A-Za-z0-9]+)/.exec(u)?.[1] ?? actor?.getActiveTokens?.()[0]?.id ?? "";
  return { name: actor?.name ?? doc?.name ?? "(not found)", token: tok, uuid: u };
}

const escH = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/**
 * Pure (v0.0.530): the Save's result card names the creature by its first name, once, in the
 * lead ("Durgan: Body Save 7 vs. DC 13: Tier 1"); the text says what happens to the Lingering.
 */
export function shakeOffCardParts({ name = "", attr = "", total = 0, dc = 13, tier = 1, lingering = "Lingering", what = "none" } = {}) {
  const tierWord = ["", "Tier 1", "Tier 2", "Tier 3"][tier] ?? "";
  const L = String(lingering ?? "Lingering"), lt = L ? L[0].toUpperCase() + L.slice(1) : "The Lingering";
  return {
    lead: `${escH(firstName(name))}: ${escH(attr)} Save <b>${total}</b> vs. DC ${dc}: <b>${tierWord}</b>`,
    text: `${escH(lt)} ${what === "ends" ? "ends." : what === "half" ? "takes half its damage at the end of the current turn, then it ends." : "goes on (no effect)."}`
  };
}
