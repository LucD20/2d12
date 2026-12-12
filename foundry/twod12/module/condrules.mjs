import { firstName } from "./util.mjs";   // v0.0.530: Shake Off's result card
import { rulesOfKind, effectRules, effectEnds, itemRules, itemEnds, flagOf, useFacts, testPart, shortName } from "./rulequery.mjs";
import { blockWhy } from "./fxrules.mjs";
// Pack 2 (v0.0.606, Effects Unification): pure condition & rule helpers reading canonical `rules[]` and `ends` directly.
// No Foundry globals required: tests load it directly.

/**
 * Does a Boons and Banes modifier with "vsOrigin" count against these targets? "not": targets that don't include the origin; "only": the origin
 * among them. v0.0.532 (Lucas, playtest 11: "When an ability targets multiple people and the taunted source is included, it shouldnt apply"; book,
 * Chapter 8, Taunted: "An Action whose targets include that creature takes no Bane from Taunted"): "not" was "one target other than the origin".
 */
export function originOk(m, originUuid, targetUuids = []) {
  const v = m?.vsOrigin || (m?.vs === "origin" ? "only" : m?.vs === "notorigin" ? "not" : "");
  if (!v) return true;
  const list = (targetUuids ?? []).filter(Boolean);
  if (!list.length) return false;   // no target (a Check, a Save): Provoked's Banes are on Actions against a creature
  if (!originUuid) return v === "not";
  return v === "not" ? !list.includes(originUuid) : list.includes(originUuid);
}

/** Does a roll with these traits match a modifier's Attributes (none listed: every roll)? A Save or Check carries its Attribute as a trait. */
export const attrsOk = (m, traits) => !(m?.attrs?.length) || m.attrs.some(a => traits?.has?.(a));

/** Dazed N: how many AP are lost now (at most what the creature has) and how many from the AP it regains next. */
export function dazeSplit(have, value) {
  const v = Math.max(0, Math.trunc(Number(value)) || 0), h = Math.max(0, Math.trunc(Number(have)) || 0);
  const now = Math.min(h, v);
  return { now, rest: v - now };
}

/** Can this creature use Reactions? true while an active `limit` rule sets `noReactions: "all"`. */
export function reactionsOff(actor) {
  return rulesOfKind(actor, "limit").some(x => x.rule.noReactions === "all");
}
/** v0.0.749 (stage 4, the words table): why this creature can't use a Reaction ("Staggered: they can't use a Reaction"), or "". */
export function reactionsOffWhy(actor) {
  const x = rulesOfKind(actor, "limit").find(y => y.rule.noReactions === "all");
  return x ? blockWhy(x.rule, shortName(x.effect?.name ?? ""), { reaction: true }) : "";
}
/** v0.0.749 (stage 4): why this use is blocked ("Immobilized: they can't use [Move] Actions or Evade"), or "". A use: as blockingEffect's. */
export function useBlockedWhy(actor, use = {}) {
  let f = null;
  for (const { rule: r, effect: fx } of rulesOfKind(actor, "limit")) {
    if (!r.blockActions?.on) continue;
    if (testPart(r, "block", f ??= useFacts(actor, use.traits ?? new Set(), { basicKey: use.basicKey ?? "", name: use.name ?? "", freq: use.freq ?? "" }), fx).answer === "holds") return blockWhy(r, shortName(fx.name));
  }
  return "";
}
/** v0.0.734 (the Effects audit; Light Step, Never the Same Way Twice): the active Effect that makes this creature trigger no enemy Reactions for this
 *  moment, or null: `noActionReactions` silences every moment its Actions cause (an Advance is an Action, so its movement too), `noMoveReactions`
 *  only its movement (`move`). */
export function quietBy(actor, move = false) {
  if (!actor) return null;
  return rulesOfKind(actor, "limit").find(x => x.rule.noActionReactions || (move && x.rule.noMoveReactions))?.effect ?? null;
}
/** v0.0.498 (Pass 3, Feint Critical): is this creature blocked from using Reactions against `targetUuid` (until EoT)? */
export function reactionsOffVs(actor, targetUuid) {
  if (!targetUuid) return false;
  return rulesOfKind(actor, "limit").some(x => x.rule.noReactions === "vsOrigin" && x.origin === targetUuid);
}

/**
 * The Scoundrel's Foundry pass (E1): the Effect whose `limit` rule blocks this use, or null. A use is { traits (a Set), basicKey, name, freq }:
 * blocked by one of its traits, its Basic Action or its Frequency (Staggered (Round): a Round Reaction too), unless the rule excepts it.
 */
export function blockingEffect(actor, { traits = new Set(), basicKey = "", name = "", freq = "" } = {}) {
  // v0.0.747 (the Effect redesign, stage 3): the rule's compiled block (a trait, a Basic Action or a Frequency, less its exceptions) over the use's facts
  let f = null;
  for (const { rule: r, effect: fx } of rulesOfKind(actor, "limit")) {
    if (!r.blockActions?.on) continue;
    if (testPart(r, "block", f ??= useFacts(actor, traits, { basicKey, name, freq }), fx).answer === "holds") return fx;
  }
  return null;
}

/** Bleed's pool: the one it writes, else Vigor for Body / Instinct and Resolve for Mind / Appeal (both kinds: Vigor). */
export function bleedPool(pool, attrs = []) {
  if (pool === "B" || pool === "M") return pool;
  const a = new Set(attrs ?? []);
  return (a.has("mind") || a.has("appeal")) && !a.has("body") && !a.has("instinct") ? "M" : "B";
}
const AB = { body: "Bo", mind: "Mi", appeal: "Ap", instinct: "In" };
/** "Lingering [R] 1d6 Ho (Mi/Ap)", "Lingering [V] 2 (Bo/In; DC 15)": the book's notation (v0.0.414: Bleed is renamed Lingering; the key stays bleed). */
export function bleedText(b) {
  const pool = bleedPool(b?.pool, b?.attrs), attrs = (b?.attrs ?? []).map(a => AB[a] ?? a).join("/") || "Bo/In";
  const dc = Number(b?.dc) && Number(b.dc) !== 13 ? `; DC ${b.dc}` : "";
  return `Lingering [${pool === "M" ? "R" : "V"}] ${b?.dmg ?? ""}${b?.sub ? ` ${b.sub}` : ""} (${attrs}${dc})`;
}
/** Pure (v0.0.597): a Lingering without its word, for a line already titled Lingering (the HUD's Situational tab): "[V] 1d6 Ho (Bo/In)". */
export const lingeringTag = b => bleedText(b).replace(/^Lingering\s+/, "");

const saveAttrToList = attr => (attr === "bodyinstinct" ? ["body", "instinct"] : attr === "mindappeal" ? ["mind", "appeal"] : attr ? [attr] : ["body", "instinct"]);
export const attrsToSaveAttr = attrs => {
  const s = new Set(attrs ?? []);
  if (s.has("mind") && s.has("appeal")) return "mindappeal";
  if (s.has("body") && s.has("instinct")) return "bodyinstinct";
  return [...s][0] ?? "bodyinstinct";
};

/**
 * v0.0.747 (final-spec 4.6 row 11): is this Lingering's turn-end damage on now? Its `moment` rule is read with its test (rulesOfKind: the gate, the
 * Effect on); a Lingering written only as a flag (no rule) is on. None ships a test today, so nothing changes.
 */
export function bleedLive(actor, e) {
  const has = effectRules(e).some(r => r.kind === "moment" && r.trigger === "turnEnd" && r.do === "damage" && String(r.dmg ?? "").trim());
  return !has || rulesOfKind(actor, "moment").some(x => (x.effect === e || (!!e?.id && x.effect?.id === e.id)) && x.rule.trigger === "turnEnd" && x.rule.do === "damage");
}
/** The Lingering (turn-end damage moment) of an applied effect, read directly from its canonical `moment` rule + `ends.save`. */
export function bleedOf(e) {
  const over = flagOf(e, "bleed") ?? null;
  const rs = effectRules(e);
  const mom = rs.find(r => r.kind === "moment" && r.trigger === "turnEnd" && r.do === "damage" && String(r.dmg ?? "").trim());
  if (!mom && !over) return null;
  const ends = effectEnds(e);
  const sv = ends.save;
  const base = {
    dmg: String(mom?.dmg ?? "1").trim(),
    pool: mom?.pool || "",
    sub: mom?.sub || "",
    attrs: sv?.on ? saveAttrToList(sv.attr) : ["body", "instinct"],
    dc: sv?.on && sv.dc === "set" ? (Number(sv.dcValue) || 13) : 13
  };
  for (const [k, v] of Object.entries(over ?? {})) if (v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && !v.length)) base[k] = v;
  return base;
}

/** Pure (v0.0.521; the cleanup audit, B2-066; book, Chapter 8, Several Lingerings): two Lingerings are the same kind when their subtype is (none and
 *  none too): then the higher average stays; of different subtypes they run together. */
export const sameLingeringKind = (a, b) => String(a?.sub ?? "").trim().toLowerCase() === String(b?.sub ?? "").trim().toLowerCase();
/** Parse "mi/ap", "Bo/In", "body" into Attribute keys. */
export function parseAttrs(s) {
  const map = { bo: "body", mi: "mind", ap: "appeal", in: "instinct", body: "body", mind: "mind", appeal: "appeal", instinct: "instinct" };
  return String(s ?? "").toLowerCase().split(/[\/,\s]+/).map(x => map[x]).filter(Boolean);
}

/** Does an Effect item need an origin to work (Daunted, Provoked, Grabbed, etc.)? Read directly from canonical rules & ends. */
export function needsOrigin(sys) {
  if (sys?.originFromUser) return true;
  const rs = itemRules(sys, "effect"), en = itemEnds(sys);
  if (en.originState.on || en.unthreatened.on) return true;
  return rs.some(r => r.gate?.sees || (r.kind === "act" && ["origin", "notorigin"].includes(r.vs)) || (r.kind === "limit" && (!!r.moveDir || r.noReactions === "vsOrigin")) || (r.kind === "core" && r.behavior === "heldInReach"));
}

/** Does an Effect item have a Lingering (turn-end damage) moment rule (the HUD asks its damage)? */
export const hasBleed = sys => itemRules(sys, "effect").some(r => r.kind === "moment" && r.trigger === "turnEnd" && r.do === "damage");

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
