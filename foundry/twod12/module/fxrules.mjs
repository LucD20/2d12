// v0.0.323 PACK EFFECT-SHEET (Lucas's design: foundry/mockups/effect-sheet-brief.md, the approved look effect-rules-mockups.html, "Prototype C").
// The pure model of the Details tab's rules: no Foundry here, the tests load it.
//   - the rule kinds, their defaults and a normalizer (numbers clamped, unknown traits dropped);
//   - the Action filter ("Has all of / Has one of / But not") in the book's notation;
//   - migrate: the old settings (and the effect's own fields) -> rules and Ends (every effect, Feature and Talent, on load);
//   - compile: rules and Ends -> the old settings and fields every module already reads (appliedflags.mjs, passives, auras, zones, mastery,
//     Bleed, the Escalation blocks...), so nothing that worked stops working; the new behaviors are new fields on those settings;
//   - the sentences (the pane's colored one and the hover card's plain one), the list labels, the part summaries, the Ends sentence;
//   - formulas: numbers, + - * / x ÷, ( ), floor( ), ceil( ), dice, @origin.<name> and @target.<name>.
// A rule: { id, kind, ...its fields }. The view (fxsheet.mjs) draws them; the item sheet saves { rules, ends } and the compiled fields together.
import { TWOD12 } from "./config.mjs";
import { SUBS as SUB_INK } from "./chatcards.mjs";
import { SENSE_NEEDS } from "./senseneeds.mjs";

const T = () => TWOD12;
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, Math.trunc(Number(n)) || 0));
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const andJoin = a => (a.length < 2 ? (a[0] ?? "") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`);
const orJoin = a => (a.length < 2 ? (a[0] ?? "") : `${a.slice(0, -1).join(", ")} or ${a.at(-1)}`);
const cap = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const plural = (n, w) => `${n} ${w}${Number(n) === 1 ? "" : "s"}`;
let seq = 0;
export const newRuleId = () => `r${Date.now().toString(36)}${(seq++).toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;

/* ------------------------------------------------------------------ the kinds */
/**
 * Pack 1 (v0.0.605, Effects Unification): 10 canonical rule kinds across 4 menu groups.
 * Legacy kinds (weap, esc, uses, light, move, zone, bleed, builtin, raw) remain readable in Pack 1
 * until Pack 2/3 cuts all runtime modules and compendium docs over to the 10 canonical kinds.
 */
export const RULE_KINDS = {
  act:    { title: "On matching Rolls", tile: "±", cls: "bb", group: "Rolls & Combat" },
  value:  { title: "Changes a value", tile: "V", cls: "rule", group: "Rolls & Combat" },
  ap:     { title: "AP & Economy", tile: "P", cls: "esc", group: "Rolls & Combat" },
  moment: { title: "At a Moment / Turn Tick", tile: "T", cls: "esc", group: "Triggers & Grants" },
  grant:  { title: "Grants an Effect or Action", tile: "G", cls: "cond", group: "Triggers & Grants" },
  modact: { title: "Modifies an Action / Weapons", tile: "W", cls: "wp", group: "Triggers & Grants" },
  limit:  { title: "Limits & Movement", tile: "M", cls: "rule", group: "Limits & Senses" },
  sense:  { title: "Senses & Light", tile: "S", cls: "lt", group: "Limits & Senses" },
  aura:   { title: "Aura", tile: "A", cls: "au", group: "World & Core" },
  core:   { title: "Core Engine Behavior", tile: "C", cls: "tk", group: "World & Core" },
  // Pack 1 legacy aliases (excluded from "+ Add rule"; upgraded in Pack 2/3)
  weap:    { title: "Weapons (properties, Mastery)", tile: "W", cls: "wp", legacy: true },
  esc:     { title: "Escalation hook", tile: "E", cls: "esc", legacy: true },
  uses:    { title: "More uses of a Frequency", tile: "U", cls: "esc", legacy: true },
  light:   { title: "Light", tile: "L", cls: "lt", legacy: true },
  move:    { title: "Movement limit", tile: "M", cls: "rule", legacy: true },
  zone:    { title: "Zone (old layout)", tile: "Z", cls: "au", legacy: true },
  bleed:   { title: "Lingering (condition)", tile: "B", cls: "tk", legacy: true },
  builtin: { title: "Condition rule", tile: "C", cls: "cond", legacy: true },
  raw:     { title: "Old setting", tile: "?", cls: "rule", legacy: true }
};
export const ADD_MENU = [
  ["Rolls & Combat", ["act", "value", "ap"]],
  ["Triggers & Grants", ["moment", "grant", "modact"]],
  ["Limits & Senses", ["limit", "sense"]],
  ["World & Core", ["aura", "core"]]
];

/** The 5 irreducible spatial/subsystem engine behaviors attachable via the `core` rule kind (v0.0.725: hazardRescue retired; Imperiled ends when its
 *  creature leaves its square, the `ends.leave` option). */
export const CORE_BEHAVIORS = {
  heldInReach:    { label: "Held in Reach (Grabbed)", sentence: "Held by the origin (occupies one hand; ends if out of Reach; only the origin can Force Move or Reposition them).", help: "Used by Grabbed: tracks hand occupancy, adds Release grip, enforces Reach, and lets only the holder Force Move or Reposition the target." },
  forcedMoveLock: { label: "Forced-Move DC Contest (Immobilized)", sentence: "Hard to move: unrolled Forced Movement fails; rolled or Save Actions must beat this effect's Action DC; Break Free removes it.", help: "Used by Immobilized: stamps the applying Action's DC on creation, contests Forced Movement before Steadiness, and allows Break Free to end it." },
  lowPosture:     { label: "Low Posture (Prone)", sentence: "Gives no Cover to other creatures, can be passed through without Collision, and ends when they Stand.", help: "Used by Prone: removes creature Cover, allows pass-through without Collision, and lets Stand end the effect." },
  cornerPeek:     { label: "Corner Peek (Leaning)", sentence: "Calculates Cover from a chosen corner and lowers their own Cover by 1 level (Total becomes High).", help: "Used by Leaning: draws corner dots, nudges the token visually, and measures Cover from the chosen corner." },
  exhaustedSleep: { label: "Resolve Drain & Sleep Loop (Exhausted)", sentence: "Lowers Resolve by 4 times its value (ignoring the 1/3 floor and Rally baseline); at 0 Resolve, triggers the 12-hour Mind Save and Sleep loop.", help: "Used by Exhausted: syncs with the character's Exhausted level, drains Resolve, and runs the 0-Resolve Sleep Save loop." }
};

/* ------------------------------------------------------------------ the Action filter */
/** The filter picker's groups: the trait groups (TWOD12.traitGroups), the Roll group with the roll kinds Save, Check and Attack (by roll kind, Chapter 1). */
export function filterGroups() {
  const tg = T().traitGroups ?? [];
  return tg.map(g => {
    let keys = g.traits.filter(k => k !== "save");
    if (g.key === "roll") keys = [...keys, "__save", "__check", "__attack", "__attr"];
    if (g.key === "requires") keys = [...keys, "__twohanded", "__light"];   // v0.0.678 (E4, Dirty Fighting): "with a Light weapon"
    return { key: g.key, label: g.label, traits: keys.sort((a, b) => traitLabel(a).localeCompare(traitLabel(b))) };
  });
}
/** A filter trait's name: "Strike", "Save" (the roll kind), "Smite" (an Action by name). */
export function traitLabel(k) {
  const s = String(k ?? "");
  if (s.startsWith("__name:")) return cap(s.slice(7).replace(/-/g, " "));
  if (s.startsWith("__skill:")) return `${T().skills?.[s.slice(8)]?.label ?? cap(s.slice(8))} Checks`;
  if (s === "__leave") return "Leaving its square";   // pack TALENTS-PT
  if (s === "__roll") return "Any roll";
  if (s === "save") return "Save";
  return T().traits?.[s] ?? T().rollKinds?.[s] ?? s;
}
/** The group of a trait (its color): roll, requires, kind, damage, keywords. */
export function traitGroup(k) {
  const s = String(k ?? "");
  if (["__save", "__check", "__attack", "__attr"].includes(s)) return "roll";
  if (s === "__twohanded" || s === "__light") return "requires";
  return (T().traitGroups ?? []).find(g => g.traits.includes(s))?.key ?? "keywords";
}
// pack TALENTS-PT: "__leave" (it ends when the creature leaves its square: stillness.mjs) and "__roll" (its next roll of any kind, v0.0.458) are kept too
const known = k => typeof k === "string" && k && (k in (T().traits ?? {}) || k in (T().rollKinds ?? {}) || k.startsWith("__name:") || k.startsWith("__skill:") || k === "__leave" || k === "__roll");
/** A filter with known traits only, each in one line (all wins over any, any over not). */
export function normFilter(f = {}) {
  const all = [...new Set((f.all ?? []).filter(known))], any = [...new Set((f.any ?? []).filter(known))].filter(k => !all.includes(k));
  const not = [...new Set((f.not ?? f.none ?? []).filter(known))].filter(k => !all.includes(k) && !any.includes(k));
  const basic = String(f.basic ?? "").trim();
  return basic ? { all, any, not, basic } : { all, any, not };
}
/** The book's notation: "[Melee, Strike] Actions, not [Divine]"; "[Strike] Actions that are [Melee] or [Ranged]"; "" = any Action. */
export function filterText(f) {
  const { all, any, not, basic } = normFilter(f), br = a => a.map(k => `[${traitLabel(k)}]`);
  let s = basic ? `${cap(basic.replace(/([A-Z])/g, " $1").trim())}` : "";
  if (all.length) s = s ? `${s} (${all.map(traitLabel).join(", ")})` : `[${all.map(traitLabel).join(", ")}] Actions`;
  if (any.length) s = `${s ? `${s} that are ` : "Actions that are "}${orJoin(br(any))}`;
  if (not.length) s = `${s || "Actions"}, not ${orJoin(br(not))}`;
  return s;
}
/** Does a roll with these traits match the filter? (the same test as effects.mjs matches). */
export const filterMatches = (f, traits, basicKey = "") => {
  const { all, any, not, basic } = normFilter(f), has = k => traits?.has?.(k) ?? false;
  if (basic && basic !== basicKey) return false;
  return all.every(has) && (!any.length || any.some(has)) && !not.some(has);
};

/**
 * v0.0.612 (Sorcerer S31; EFFECTS-PROTOCOL step 3): does a `moment` rule with the trigger "afterAction" answer this use of an Action?
 * use: { traits (a Set or a list), ap (what the use cost), basicKey }. Pure.
 */
export function afterActionMatches(rIn, { traits = [], ap = 0, basicKey = "" } = {}) {
  const r = rIn?.kind === "moment" && rIn.trigger === "afterAction" && rIn.filter ? rIn : normRule(rIn);
  if (r.kind !== "moment" || r.trigger !== "afterAction") return false;
  if ((Number(ap) || 0) < (Number(r.minAp) || 0)) return false;
  return filterMatches(r.filter, traits instanceof Set ? traits : new Set(traits ?? []), basicKey);
}
/**
 * The value a valued Effect has after an "afterAction" rule grants it. now: the value the creature has (0: it doesn't have the Effect). "set": the
 * higher of the two; "increase": raised by `val`; `valMax` (0: no cap) is the most the rule gives (a value already above it stays). Pure.
 */
/** v0.0.616 (Lucas: "Value on details tab needs a limit"): a valued Effect's value under its own cap (`valueMax`, 0: no cap). Pure. */
export const capValue = (v, max) => { const n = Math.trunc(Number(v)) || 0, cap = Math.max(0, Math.trunc(Number(max)) || 0); return cap > 0 ? Math.min(n, cap) : n; };
export function grantedValue(rIn, now = 0) {
  const r = rIn ?? {}, have = Math.max(0, Math.trunc(Number(now)) || 0), n = Math.max(1, Math.trunc(Number(r.val)) || 1), cap = Math.max(0, Math.trunc(Number(r.valMax)) || 0);
  const v = r.valMode === "increase" ? have + n : Math.max(have, n);
  return cap > 0 ? Math.min(v, Math.max(have, cap)) : v;
}
/**
 * v0.0.612 (Sorcerer S31, Unburnt): does a Resistance / Weakness / Immunity rule count for this damage? A rule limited to the bearer's own Actions
 * (`own.on`) counts only when the damage's source is the bearer (src.own) and the source Action has every trait of `own.traits`. src null: the
 * creature's lines with no damage in hand (its sheet): a limited rule isn't one of them. Pure.
 */
export function resistApplies(rIn, src = null) {
  const o = rIn?.own;
  if (!o?.on) return true;
  if (!src?.own) return false;
  const tr = src.traits instanceof Set ? src.traits : new Set(src.traits ?? []);
  return (o.traits ?? []).every(k => tr.has(k));
}

/* ------------------------------------------------------------------ formulas */
const REF_NAMES = { pow: "Power Modifier", wpn: "Arms Modifier", sig: "Signature Modifier", body: "Body", mind: "Mind", appeal: "Appeal", instinct: "Instinct", stage: "Stage" };
/** "@origin.pow + 2" -> "the origin's Power Modifier + 2" (sentences). */
export const formulaWords = t => String(t ?? "").replace(/@(origin|target)\.(\w+)/g, (m, w, k) => `the ${w}'s ${REF_NAMES[k] ?? k}`).replace(/\*/g, "×").replace(/\//g, "÷");
/** The old formula names (power, weapon...: the creature's own) -> the new syntax. */
export function migrateFormula(t) {
  const map = { power: "pow", magic: "pow", weapon: "wpn", signature: "sig", body: "body", mind: "mind", appeal: "appeal", instinct: "instinct" };
  return String(t ?? "").replace(/(?<![@.\w])(power|magic|weapon|signature|body|mind|appeal|instinct)\b/g, (m, k) => `@target.${map[k]}`);
}
/** The new syntax -> the old names the readers know (rally.mjs). The origin's values are read as the creature's own there (a passive's origin is its owner). */
export const oldFormula = t => String(t ?? "").replace(/@(?:origin|target)\.(pow|wpn|sig|body|mind|appeal|instinct)\b/g, (m, k) => ({ pow: "power", wpn: "weapon", sig: "signature" }[k] ?? k));
/**
 * Check and evaluate a formula. vals: { origin: { pow, ... }, target: { ... } }. dice: true keeps dice ("1d6 + 3" after the refs are numbers).
 * Returns { ok, value (a number, or the text with numbers when dice), error }. An invalid formula counts as 0.
 */
export function evalFormula(text, vals = {}, { dice = false } = {}) {
  const src = String(text ?? "").trim();
  if (!src) return { ok: true, value: dice ? "" : 0, error: "" };
  let bad = "";
  const subst = src.replace(/@(origin|target)\.(\w+)/g, (m, w, k) => { if (!(k in REF_NAMES)) { bad = `unknown name ${k}`; return "0"; } const v = Number(vals?.[w]?.[k]); return String(Number.isFinite(v) ? v : 0); });
  if (bad) return { ok: false, value: dice ? "0" : 0, error: bad };
  const norm = subst.replace(/[×x](?=\s*[\d(@])/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
  if (dice) {
    if (!/^[\d\s+\-*/().d!]*$/i.test(norm.replace(/floor|ceil/g, "")) || /d\s*d/i.test(norm) || /(?<!\d)!/.test(norm)) return { ok: false, value: "0", error: "not a damage formula" };
    return { ok: true, value: norm.replace(/\s+/g, " "), error: "" };
  }
  if (/\d\s*d\s*\d/i.test(norm)) return { ok: false, value: 0, error: "dice are only for damage" };
  if (!/^[\d\s+\-*/().]*$/.test(norm.replace(/\b(floor|ceil)\b/g, ""))) return { ok: false, value: 0, error: "only numbers, + − × ÷, ( ), floor( ), ceil( ), @origin and @target" };
  try {
    const v = Function("floor", "ceil", `"use strict"; return (${norm.replace(/\bfloor\b/g, "floor").replace(/\bceil\b/g, "ceil") || 0});`)(Math.floor, Math.ceil);
    return Number.isFinite(v) ? { ok: true, value: v, error: "" } : { ok: false, value: 0, error: "not a number" };
  } catch (e) { return { ok: false, value: 0, error: "it doesn't read as a formula" }; }
}
const isNum = t => /^\s*[+-]?\d+\s*$/.test(String(t ?? ""));
/** The values a formula reads from a creature (@origin.x, @target.x): its Modifiers, Attributes and Stage. */
export function refValues(actor) {
  const s = actor?.system ?? {}, a = s.attributes ?? {};
  return { pow: Number(s.powerMod ?? s.magicMod) || 0, wpn: Number(s.weaponMod) || 0, sig: Number(s.signatureMod) || 0, body: Number(a.body) || 0, mind: Number(a.mind) || 0,
    appeal: Number(a.appeal) || 0, instinct: Number(a.instinct) || 0, stage: Number.isFinite(Number(s.stage)) && s.stage !== undefined && s.stage !== null ? Number(s.stage) : 0 };   // v0.0.407: Stages 0 to 3
}

/* ------------------------------------------------------------------ shared "When it works" gate & lifecycle */
export const GATE_STATES = { "": "Any state", bloodied: "Bloodied", strained: "Strained" };
export const GATE_TURN_MOVES = { "": "Any turn state", movedSinceStrike: "Moved since last Strike this turn", stayedThisTurn: "Hasn't left square this turn", alternatedStrike: "Alternated Melee / Ranged Strike" };

/** v0.0.614: the gate's Target state options (the Basic Action line's State moved here). */
/**
 * Pure (Chapter 8, Staggered (X)): a "chosen when applied" limit filled in: x is "reactions", a Frequency ("round", "encounter") or a trait key.
 * Returns { rules, label } ("Reactions", "Round", "[Spell]"); rules without a chosen limit come back as they are (label "").
 */
export function chosenBlock(rules = [], x = "reactions") {
  const k = String(x ?? "").trim().toLowerCase() || "reactions";
  if (!rules.some(r => r.kind === "limit" && r.chosen)) return { rules, label: "" };
  const label = k === "reactions" ? "Reactions" : BLOCK_FREQS[k] ?? `[${traitLabel(k)}]`;
  const out = rules.map(r => {
    if (r.kind !== "limit" || !r.chosen) return r;
    const b = { ...(r.blockActions ?? {}), on: k !== "reactions", traits: [], basic: [], exceptBasic: [], freqs: [] };
    if (BLOCK_FREQS[k]) b.freqs = [k]; else if (k !== "reactions") b.traits = [k];
    return normRule({ ...r, chosen: false, chosenX: k, noReactions: k === "reactions" ? "all" : "", blockActions: b });
  });
  return { rules: out, label };
}
/** The types a chosen limit offers (the condition window): Reactions, the Frequencies, then the traits. */
export const chosenOptions = () => [["reactions", "Reactions"], ...Object.entries(BLOCK_FREQS), ...Object.entries(T().traits ?? {}).filter(([k]) => !k.startsWith("__")).map(([k, l]) => [k, `[${l}]`])];

/** E1: the Frequencies a `limit` rule's blockActions can name (book, Chapter 8, Staggered (X)). */
export const BLOCK_FREQS = { round: "Round", encounter: "Encounter" };
// v0.0.678 (E9, Low Blow; book, Chapter 2: one "Bloodied/Strained:" line): either state, after the roll or before it
export const TARGET_STATES = { bloodied: "Bloodied", strained: "Strained", bloodiedBefore: "Bloodied before the roll", strainedBefore: "Strained before the roll", either: "Bloodied/Strained", eitherBefore: "Bloodied/Strained before the roll" };
const TARGET_CLAUSE = { bloodied: "against a Bloodied target", strained: "against a Strained target", bloodiedBefore: "against a target already Bloodied when you roll", strainedBefore: "against a target already Strained when you roll", either: "against a Bloodied or Strained target", eitherBefore: "against a target already Bloodied or Strained when you roll" };
/** v0.0.614: the card line a Basic Action line rule writes into ("strained", "strainedBefore", ...): its gate's Target state. */
export const lineState = r => normGate(r?.gate, r ?? {}).targetState;
/** Shared optional "When it works" conditional gate on every rule. Syncs with legacy top-level minEsc / sees / origin. */
export function normGate(g = {}, r = {}) {
  const src = g && typeof g === "object" ? g : {};
  const maxEsc = Number(T().escalationMax) || 6;
  const minEsc = clamp(src.minEsc ?? r.minEsc ?? 0, 0, maxEsc);
  const sees = !!(src.sees ?? r.sees);
  const origin = String(src.origin ?? r.origin ?? "");
  const selfState = ["", "bloodied", "strained"].includes(src.selfState) ? src.selfState : "";
  // v0.0.614 (Lucas: "Yes, move State to the gate"): the Basic Action line's own State is the gate's Target state; "Before" = the target was
  // already Bloodied / Strained when the roll is made (Steady Draw), which is what the gate checks anyway (it reads the target before the roll)
  const legacy = r?.kind === "modact" && TARGET_STATES[r?.state] ? r.state : "";
  const targetState = TARGET_STATES[src.targetState] ? src.targetState : legacy;
  const turnMove = ["", "movedSinceStrike", "stayedThisTurn", "alternatedStrike"].includes(src.turnMove) ? src.turnMove : "";
  const hasCond = String(src.hasCond ?? "").trim();
  const lacksCond = String(src.lacksCond ?? "").trim();
  return { minEsc, sees, origin, selfState, targetState, turnMove, hasCond, lacksCond };
}
export const hasGate = gIn => {
  const g = normGate(gIn);
  return !!(g.minEsc || g.sees || g.selfState || g.targetState || g.turnMove || g.hasCond || g.lacksCond);
};
export function gateSummary(gIn, ctx = {}) {
  const g = normGate(gIn), bits = [];
  if (g.minEsc) bits.push(`Esc ${g.minEsc}+`);
  if (g.sees) bits.push(`sees ${g.origin ? (ctx.names?.[g.origin] ?? ORIGIN(ctx)) : ORIGIN(ctx)}`);
  if (g.selfState) bits.push(`while ${cap(g.selfState)}`);
  if (g.targetState) bits.push(`vs ${TARGET_STATES[g.targetState] ?? cap(g.targetState)}`);
  if (g.turnMove) bits.push({ movedSinceStrike: "moved since Strike", stayedThisTurn: "stayed in square", alternatedStrike: "alternated Strike" }[g.turnMove]);
  if (g.hasCond) bits.push(`has ${g.hasCond}`);
  if (g.lacksCond) bits.push(`not ${g.lacksCond}`);
  return bits.join(" · ") || "Always";
}
export function gateClause(gIn, ctx = {}) {
  const g = normGate(gIn), parts = [];
  if (g.selfState) parts.push(`while ${cap(g.selfState)}`);
  if (g.targetState) parts.push(TARGET_CLAUSE[g.targetState] ?? `against a ${cap(g.targetState)} target`);
  if (g.turnMove === "movedSinceStrike") parts.push("after moving since their last Strike this turn");
  else if (g.turnMove === "stayedThisTurn") parts.push("while they haven't left their square this turn");
  else if (g.turnMove === "alternatedStrike") parts.push("after alternating Melee and Ranged Strikes this turn");
  if (g.hasCond) parts.push(`while they have ${g.hasCond}`);
  if (g.lacksCond) parts.push(`while they don't have ${g.lacksCond}`);
  return parts.length ? `, ${andJoin(parts)}` : "";
}
/**
 * Pure runtime evaluator for a rule's shared `gate`.
 * ctx: { escalation, seesOrigin (bool), selfBloodied, selfStrained, targetBloodied, targetStrained,
 *        movedSinceStrike, stayedThisTurn, alternatedStrike, statuses (Set<string>), effectNames (Set<string>) }
 */
/**
 * v0.0.649 (the roll dialog, option D, step 5; Lucas, 2026-12-04: "All default, go", the form approved): why a rule's gate is closed now, in words, or
 * "" when it works. The same tests as ruleActive, in the same order (ruleActive is its negation, so the two can't drift). ctx as ruleActive's, plus
 * originName (the creature the rule's "sees" names) for the words.
 */
export function gateWhyNot(ruleIn, ctx = {}) {
  const r = ruleIn?.gate ? ruleIn : normRule(ruleIn);
  const g = normGate(r.gate, r);
  if (g.minEsc > 0 && (Number(ctx.escalation) || 0) < g.minEsc) return `your Escalation is ${Number(ctx.escalation) || 0} (it works at ${g.minEsc} or more)`;
  if (g.sees && ctx.seesOrigin === false) return `you don't see ${ctx.originName || "its origin"} now`;
  if (g.selfState === "bloodied" && !ctx.selfBloodied) return "it works while you are Bloodied";
  if (g.selfState === "strained" && !ctx.selfStrained) return "it works while you are Strained";
  // v0.0.614: a Basic Action line's Target state is the card line it writes (the card says "Strained: ..."), not a test: its query passes targetAsLine
  if (!ctx.targetAsLine && /^bloodied/.test(g.targetState) && !ctx.targetBloodied) return "the target isn't Bloodied";
  if (!ctx.targetAsLine && /^strained/.test(g.targetState) && !ctx.targetStrained) return "the target isn't Strained";
  if (!ctx.targetAsLine && /^either/.test(g.targetState) && !ctx.targetBloodied && !ctx.targetStrained) return "the target isn't Bloodied or Strained";
  if (g.turnMove === "movedSinceStrike" && !ctx.movedSinceStrike) return "you haven't moved since your last Strike this turn";
  if (g.turnMove === "stayedThisTurn" && !ctx.stayedThisTurn) return "you left your square this turn";
  if (g.turnMove === "alternatedStrike" && !ctx.alternatedStrike) return "you haven't alternated Melee and Ranged Strikes this turn";
  const hasC = nm => {
    const k = nm.toLowerCase();
    if (ctx.statuses?.has?.(k)) return true;
    for (const n of ctx.effectNames ?? []) if (String(n).toLowerCase().startsWith(k)) return true;
    return false;
  };
  if (g.hasCond && !hasC(g.hasCond)) return `it works while you have ${g.hasCond}`;
  if (g.lacksCond && hasC(g.lacksCond)) return `it doesn't work while you have ${g.lacksCond}`;
  return "";
}
export const ruleActive = (ruleIn, ctx = {}) => !gateWhyNot(ruleIn, ctx);

/** Effect lifecycle: stacking mode, exclusivity group + cap, and schema-ready sustainAp (Magic). */
export const STACKING_MODES = { default: "Default (keep higher & longer)", perSubtype: "Separate per damage subtype (Lingering)", separate: "Stack separately", replace: "Always replace" };
export function normLifecycle(lc = {}) {
  const x = lc && typeof lc === "object" ? lc : {};
  const stacking = x.stacking in STACKING_MODES ? x.stacking : "default";
  const exclusiveGroup = String(x.exclusiveGroup ?? "").trim();
  const exclusiveMax = clamp(x.exclusiveMax ?? 1, 1, 20);
  const sustainAp = clamp(x.sustainAp ?? 0, 0, 4);
  return { stacking, exclusiveGroup, exclusiveMax, sustainAp };
}
export function lifecycleSummary(lcIn) {
  const lc = normLifecycle(lcIn), bits = [];
  if (lc.stacking !== "default") bits.push(STACKING_MODES[lc.stacking].split(" (")[0]);
  if (lc.exclusiveGroup) bits.push(`Max ${lc.exclusiveMax} in "${lc.exclusiveGroup}"`);
  if (lc.sustainAp > 0) bits.push(`Sustain ${lc.sustainAp} AP`);
  return bits.join(" · ") || "Default";
}

/* ------------------------------------------------------------------ defaults and the normalizer */
const dmgEntry = (o = {}) => ({ dice: "1d4", pool: "B", sub: "", tiers: [1, 2, 3], fx: "", fxName: "", text: "", ...o });
const DEFAULTS = {
  act: () => ({ dir: "by", filter: { all: [], any: [], not: [] }, attrs: [], from: [], vs: "any", targetUuid: "", uses: "every", sees: false, origin: "",
    bb: { on: false, boons: 0, banes: 0, favored: false, doomed: false, name: "", byValue: false }, emp: { on: false, mode: "set", emp: 1, enf: 0 },
    dmg: { on: false, list: [dmgEntry()] }, ign: { on: false, low: false, medium: false, high: false, range: "none", engaged: false, engagedTarget: false, coverLower: false, coverHigher: false, daunted: false, ignoreCond: [], flankAny: false },
    note: { on: false, title: "", text: "" } }),
  value: () => ({ stat: "defense", which: "all", val: "1", stype: "all", mode: "bonus", name: "", vs: "any", tags: [], byValue: false, min: "", sees: false, origin: "", rally: "@origin.pow + 2", rallyRange: 0, rw: "resist", rwSub: "", rwVal: 1, freqWhich: "round" }),
  ap: () => ({ mode: "turnStart", amount: "1", byValue: false, maxDelta: true, carryToRegain: false, endAfterSpend: false }),
  moment: () => ({ trigger: "turnEnd", do: "damage", dmg: "1d6", pool: "B", sub: "", formula: "1d4", fx: "", fxName: "", range: 0, dmgPool: "any", dmgSub: "", dmgTag: "",
    msg: { to: "owners", text: "" },   // v0.0.634 (I4 slice 3): a message is text only; an Action at a moment is a grant (its question) or a Reaction
    // v0.0.612 (Sorcerer S31, the trigger "afterAction"; kept on a rule only while that is its trigger): the Action's filter, its least AP, once a turn,
    // and how a valued Effect is granted (set / increase by `val`, at most `valMax`, 0 = no cap; not when a release went into the Action)
    filter: { all: [], any: [], not: [] }, minAp: 0, oncePerTurn: false, valMode: "set", val: 1, valMax: 0, notOnRelease: false }),
  grant: () => ({ item: "", itemName: "", itemType: "", valued: false, src: "", val: 1, valMode: "set", origin: "", when: "lasts", amode: "has", uses: 1, ap: 0, bbn: 0, bbk: "boons", distinct: false, wait: false, asR: false,
    riders: [], pool: "any", sub: "", tag: "", msg: { on: false, to: "owners", text: "" } }),
  modact: () => ({ mode: "mastery", targetBasic: "basicWeaponAttack", lineText: "", extraD: 0, extraDTier: 3, spendAp: 0, spendPer: "encounter", spendDice: "", spendTiers: [2, 3],
    markKind: "", fromAp: 1, toAp: 0, squares: 1, weapon: "fists", gl: "loses", prop: "nonthreatening", mprop: "projectile", mval: 3, spec: "", whenUse: "always", critical: "", effects: "" }),
  limit: () => ({ chosen: false, noReactions: "", blockActions: { on: false, traits: [], basic: [], exceptBasic: [], freqs: [] }, blockDrag: false, moveDir: "", moveHow: "difficult", allTerrainDifficult: false, passCreatures: false, noCreatureDt: false, noConsumables: false, sees: false, origin: "" }),
  sense: () => ({ sight: "", perceiveShift: 0, shiftWho: "enemies", shiftExcludeOrigin: true, light: { on: false, bright: 1, dim: 2, color: "#ffd27a", alpha: 0.5, anim: "", aspeed: 5, aint: 5 } }),
  aura: () => ({ size: "2", inside: insideDefault({ carry: { on: true, self: true } }), show: true, outline: "", fill: "" }),   // v0.0.327 (PACK ZONE): per-row Who
  core: () => ({ behavior: "lowPosture" }),
  // Legacy Pack 1 aliases
  weap: () => ({ mode: "prop", weapon: "fists", wprop: "thrown", gl: "loses", prop: "nonthreatening", mprop: "projectile", mval: 3 }),
  esc: () => ({ trig: "allyState", n: 5 }),
  uses: () => ({ which: "round" }),
  light: () => ({ bright: 1, dim: 2, color: "#ffd27a", alpha: 0.5, anim: "", aspeed: 5, aint: 5 }),
  move: () => ({ dirm: "closer", how: "cant", sees: false, origin: "" }),
  zone: () => ({ setting: { type: "zone", zoneWho: "allies", zoneHeal: "", fxUuid: "" } }),
  bleed: () => ({ setting: { type: "bleed", dmg: "1", dmgPool: "", dmgSub: "", attrs: ["body", "instinct"], bleedDc: 13 } }),
  builtin: () => ({ which: "noReactions" }),
  raw: () => ({ setting: { type: "note" } })
};
const deepMerge = (base, o) => { const out = { ...base }; for (const [k, v] of Object.entries(o ?? {})) out[k] = v && typeof v === "object" && !Array.isArray(v) && base[k] && typeof base[k] === "object" && !Array.isArray(base[k]) ? deepMerge(base[k], v) : v; return out; };
/** A new rule of a kind, with its defaults. */
export const defaultRule = (kind, o = {}) => normRule({ id: newRuleId(), kind, ...o });
const tiersOf = t => [...new Set((Array.isArray(t) ? t : []).map(Number).filter(n => [1, 2, 3].includes(n)))].sort();
const AFTER_ACTION_FIELDS = ["filter", "minAp", "oncePerTurn", "valMode", "val", "valMax", "notOnRelease"];   // a `moment` rule's fields that only its trigger "afterAction" reads
const subOk = s => (s && s in (T().subtypes ?? {}) ? s : "");
/** The rule with every field, numbers clamped, unknown traits dropped. */
export function normRule(r) {
  const kind = RULE_KINDS[r?.kind] ? r.kind : "raw";
  const x = deepMerge(DEFAULTS[kind](), r ?? {});
  x.kind = kind; x.id = String(r?.id || newRuleId());
  x.gate = normGate(r?.gate, r ?? {});
  // Keep top-level minEsc, sees, origin synced with gate for backward compatibility
  x.minEsc = x.gate.minEsc;
  if ("sees" in x) x.sees = x.gate.sees;
  if ("origin" in x) x.origin = x.gate.origin;
  if (kind === "act") {
    x.dir = x.dir === "against" ? "against" : "by"; x.filter = normFilter(x.filter); x.from = [...new Set((x.from ?? []).filter(known))]; x.attrs = (x.attrs ?? []).filter(a => a in T().attributes);
    x.vs = ["any", "origin", "marked", "notorigin", "target"].includes(x.vs) ? x.vs : "any"; x.targetUuid = String(x.targetUuid ?? "");
    x.uses = ["every", "round", "next"].includes(x.uses) ? x.uses : "every";
    x.bb.boons = clamp(x.bb.boons, 0, 5); x.bb.banes = clamp(x.bb.banes, 0, 5); x.bb.favored = !!x.bb.favored; x.bb.doomed = !!x.bb.doomed;
    x.bb.name = ["field", "pressure", "support"].includes(x.bb.name) ? x.bb.name : "";
    x.emp.mode = x.emp.mode === "inc" ? "inc" : "set"; x.emp.emp = clamp(r?.emp?.emp ?? (x.emp.on ? 1 : 0), 0, 5); x.emp.enf = clamp(r?.emp?.enf ?? 0, 0, 5);
    x.dmg.list = (x.dmg.list?.length ? x.dmg.list : [dmgEntry()]).map(d => ({ ...dmgEntry(d), pool: d.pool === "M" ? "M" : "B", sub: d.sub === "W" ? "W" : subOk(d.sub), tiers: tiersOf(d.tiers ?? [1, 2, 3]) }));   // v0.0.345: "W" = the weapon's subtype
    x.ign.range = ["none", "one", "all"].includes(x.ign.range) ? x.ign.range : "none";
    const ic = [...new Set((x.ign.ignoreCond ?? []).map(s => String(s).trim().toLowerCase()).filter(Boolean))];
    if (x.ign.daunted && !ic.includes("daunted")) ic.push("daunted");
    x.ign.ignoreCond = ic; x.ign.daunted = ic.includes("daunted");
    x.ign.flankAny = !!x.ign.flankAny;   // v0.0.678 (E5, Gang Up): you flank with any ally who threatens the creature (flanking.mjs)
  } else if (kind === "value") {
    const legacySteady = r?.stat === "steadiness";
    x.stat = ["defense", "speed", "rally", "resist", "uses", "guard", "attribute"].includes(x.stat) ? x.stat : "defense";
    // the Scoundrel's Foundry pass (E2; Chapter 8, Riled, Winded): the Attributes it changes; kept on the rule only for that stat
    if (x.stat === "attribute") x.attrs = [...new Set((r?.attrs ?? []).filter(a => a in (T().attributes ?? {})))]; else delete x.attrs; x.mode = ["bonus", "inc", "set"].includes(x.mode) ? x.mode : "bonus";
    x.name = ["field", "pressure", "support"].includes(x.name) ? x.name : ""; x.which = legacySteady ? "steadiness" : (x.which in T().defenseKinds ? x.which : "all");
    x.vs = ["any", "origin", "marked"].includes(x.vs) ? x.vs : "any"; x.val = String(x.val ?? "0");
    x.tags = [...new Set((x.tags ?? []).map(s => String(s).trim().toLowerCase()).filter(Boolean))];
    x.byValue = !!x.byValue; x.min = x.min === "" || x.min === null || x.min === undefined ? "" : clamp(x.min, 0, 30);
    x.rwVal = isNum(x.rwVal) ? clamp(x.rwVal, 0, 99) : String(x.rwVal ?? "1").trim() || 1; x.rwSub = subOk(x.rwSub);   // v0.0.324: a number or a formula
    x.rw = ["resist", "weak", "immune"].includes(x.rw) ? x.rw : "resist"; x.rallyRange = clamp(x.rallyRange, 0, 99);
    x.freqWhich = x.freqWhich === "encounter" ? "encounter" : "round";
    // v0.0.612 (Sorcerer S31, Unburnt): a Resistance / Weakness / Immunity only against the damage of the bearer's own Actions with all of these traits
    // (none: any of its Actions); the field stays on the rule only while it is on
    const own = { on: !!r?.own?.on, traits: [...new Set((r?.own?.traits ?? []).filter(k => typeof k === "string" && k in (T().traits ?? {})))] };
    if (x.stat === "resist" && own.on) x.own = own; else delete x.own;
  } else if (kind === "ap") {
    x.mode = ["turnStart", "regain", "loseNow"].includes(x.mode) ? x.mode : "turnStart";
    x.amount = String(x.amount ?? "1");
    x.byValue = !!x.byValue; x.maxDelta = !!x.maxDelta; x.carryToRegain = !!x.carryToRegain; x.endAfterSpend = !!x.endAfterSpend;
  } else if (kind === "moment") {
    x.trigger = ["turnStart", "turnEnd", "encStart", "onDamage", "markDown", "allyState", "damagedDown", "onReaction", "afterAction", "enemyStrikeMiss"].includes(x.trigger) ? x.trigger : "turnEnd";
    x.do = ["damage", "heal", "guard", "grantEffect", "message", "escalation"].includes(x.do) ? x.do : "damage";
    x.dmg = String(x.dmg ?? "1d6"); x.pool = ["", "B", "M"].includes(x.pool) ? x.pool : "B"; x.sub = subOk(x.sub);
    x.formula = String(x.formula ?? "1d4"); x.fx = String(x.fx ?? ""); x.fxName = String(x.fxName ?? "");
    x.range = clamp(x.range, 0, 30);
    x.dmgPool = ["any", "B", "M"].includes(x.dmgPool) ? x.dmgPool : "any"; x.dmgSub = subOk(x.dmgSub); x.dmgTag = String(x.dmgTag ?? "").trim();
    x.msg = { to: x.msg?.to === "all" ? "all" : "owners", text: String(x.msg?.text ?? "") };   // v0.0.634 (I4 slice 3): no Action button
    if (r?.once) x.once = String(r.once); else delete x.once;
    if (x.trigger === "afterAction") {   // v0.0.612 (Sorcerer S31): "after it uses a [Fire, Spell] Action of 2 AP or more, once a turn"
      x.filter = normFilter(x.filter); x.minAp = clamp(x.minAp, 0, 4); x.oncePerTurn = !!x.oncePerTurn;
      x.valMode = x.valMode === "increase" ? "increase" : "set"; x.val = clamp(x.val || 1, 1, 20); x.valMax = clamp(x.valMax, 0, 20); x.notOnRelease = !!x.notOnRelease;
    } else for (const k of AFTER_ACTION_FIELDS) delete x[k];
  } else if (kind === "grant") {
    x.val = clamp(x.val, 0, 20); x.uses = clamp(x.uses, 1, 20); x.ap = clamp(x.ap, 0, 4); x.bbn = clamp(x.bbn, 0, 5); x.bbk = x.bbk === "banes" ? "banes" : "boons";
    x.valMode = ["set", "increase", "halfLevel"].includes(x.valMode) ? x.valMode : "set";
    const okWhen = x.itemType === "action" ? ["lasts", "turn", "enc", "markDown"] : ["lasts", "turn", "enc", "damage", "markDown"];
    if (!okWhen.includes(x.when)) x.when = "lasts";
    // v0.0.632 (I4, Lucas's steps 1 and 5): "offers", an Action the creature already has shown in the HUD's Situational tab while the rule works
    // (Prone: Stand and Crawl); only "while it lasts" (a moment's offer is a grant of uses, which asks its question)
    x.amode = x.amode === "uses" ? "uses" : (x.amode === "offers" && x.itemType === "action" && x.when === "lasts") ? "offers" : "has"; x.pool = ["any", "B", "M"].includes(x.pool) ? x.pool : "any"; x.sub = subOk(x.sub);
    x.wait = !!x.wait; x.asR = !!x.asR;
    x.riders = (x.riders ?? []).slice(0, 2).map(rd => ({ tiers: tiersOf(rd.tiers ?? [3]), does: rd.does === "half" ? "half" : "text", text: String(rd.text ?? ""), crit: !!rd.crit }));
    x.msg.to = ["owners", "all"].includes(x.msg.to) ? x.msg.to : "owners";
  } else if (kind === "modact") {
    x.mode = ["basicLine", "apCost", "evadeMore", "weaponProp", "mastery", "actionText"].includes(x.mode) ? x.mode : "mastery";
    x.targetBasic = String(x.targetBasic ?? "basicWeaponAttack");
    delete x.state;   // v0.0.614: moved to the gate's Target state (normGate reads an old one)
    x.againOf = String(x.againOf ?? "").trim();   // v0.0.678 (E8, Low Blow): a Feature whose once-a-round extra damage can be used a second time, on another target
    x.lineText = String(x.lineText ?? ""); x.extraD = clamp(x.extraD, 0, 4); x.extraDTier = clamp(x.extraDTier || 3, 1, 3);
    x.spendAp = clamp(x.spendAp, 0, 4); x.spendPer = x.spendPer === "round" ? "round" : "encounter";
    x.spendDice = String(x.spendDice ?? ""); x.spendTiers = tiersOf(x.spendTiers ?? [2, 3]);
    x.markKind = String(x.markKind ?? ""); x.fromAp = clamp(x.fromAp, 0, 4); x.toAp = clamp(x.toAp, 0, 4);
    x.squares = clamp(x.squares || 1, 1, 10);
    x.weapon = ["fists", "all"].includes(x.weapon) ? x.weapon : "fists"; x.gl = x.gl === "gains" ? "gains" : "loses";
    x.prop = x.prop in (T().removableProps ?? {}) || x.prop in (T().weaponTraits ?? {}) ? x.prop : "nonthreatening";
    x.mprop = x.mprop in (T().weaponTraits ?? {}) ? x.mprop : "projectile"; x.mval = clamp(x.mval, 0, 15);
    x.spec = String(x.spec ?? ""); x.whenUse = x.whenUse === "outOfTurn" ? "outOfTurn" : "always";
    x.critical = String(x.critical ?? ""); x.effects = String(x.effects ?? "");
  } else if (kind === "limit") {
    x.noReactions = ["", "all", "vsOrigin"].includes(x.noReactions) ? x.noReactions : "";
    // the Scoundrel's Foundry pass (Chapter 8, Staggered (X)): what it blocks is chosen when it is applied (Reactions, a Frequency or a trait):
    // createEffect fills it in with chosenBlock (the condition window's type, a card's x:)
    x.chosen = !!x.chosen; if (x.chosenX) x.chosenX = String(x.chosenX); else delete x.chosenX;
    x.blockActions = {
      on: !!x.blockActions?.on,
      traits: [...new Set((x.blockActions?.traits ?? []).filter(known))],
      basic: [...new Set((x.blockActions?.basic ?? []).map(String).filter(Boolean))],
      exceptBasic: [...new Set((x.blockActions?.exceptBasic ?? []).map(String).filter(Boolean))],
      // the Scoundrel's Foundry pass (E1; book, Chapter 8, Staggered (Round)): the Frequencies it blocks, a Reaction of that Frequency included
      freqs: [...new Set((x.blockActions?.freqs ?? []).map(String).filter(f => BLOCK_FREQS[f]))]
    };
    x.blockDrag = !!x.blockDrag;
    x.moveDir = ["", "closer", "away"].includes(x.moveDir) ? x.moveDir : "";
    x.moveHow = x.moveHow === "cant" ? "cant" : "difficult";
    x.allTerrainDifficult = !!x.allTerrainDifficult; x.passCreatures = !!x.passCreatures; x.noCreatureDt = !!x.noCreatureDt; x.noConsumables = !!x.noConsumables;
    if (r?.ignoreDifficultTerrain) x.ignoreDifficultTerrain = true; else delete x.ignoreDifficultTerrain;
    if (r?.noMoveReactions) x.noMoveReactions = true; else delete x.noMoveReactions;
    if (r?.noActionReactions) x.noActionReactions = true; else delete x.noActionReactions;
  } else if (kind === "sense") {
    x.sight = ["", "none", "obscured"].includes(x.sight) ? x.sight : "";
    x.perceiveShift = clamp(x.perceiveShift, -1, 1);
    x.shiftWho = ["enemies", "allies", "all"].includes(x.shiftWho) ? x.shiftWho : "enemies";
    x.shiftExcludeOrigin = x.shiftExcludeOrigin !== false;
    const lt = x.light ?? {};
    x.light = { on: !!lt.on, bright: clamp(lt.bright ?? 1, 0, 30), dim: clamp(lt.dim ?? 2, 0, 30), color: String(lt.color || "#ffd27a"), alpha: Math.min(1, Math.max(0, Number(lt.alpha ?? 0.5) || 0)), anim: String(lt.anim ?? ""), aspeed: clamp(lt.aspeed ?? 5, 0, 10), aint: clamp(lt.aint ?? 5, 0, 10) };
    // v0.0.734 (the Effects audit): the sense keeps its need (senseneeds.mjs: Stone-Sense's "ground"; none: any creature)
    if (r?.grant?.name && r?.grant?.gives) x.grant = { name: String(r.grant.name), gives: String(r.grant.gives), range: clamp(r.grant.range, 0, 99), note: String(r.grant.note ?? ""), needs: String(r.grant.needs || "none") }; else delete x.grant;
  } else if (kind === "core") {
    x.behavior = x.behavior in CORE_BEHAVIORS ? x.behavior : "lowPosture";
  } else if (kind === "weap") {
    x.mode = x.mode === "mastery" ? "mastery" : "prop"; x.weapon = ["fists", "all"].includes(x.weapon) ? x.weapon : "fists"; x.gl = "loses";
    x.prop = x.prop in (T().removableProps ?? {}) ? x.prop : "nonthreatening"; x.mprop = x.mprop in (T().weaponTraits ?? {}) ? x.mprop : "projectile"; x.mval = clamp(x.mval, 0, 15);
  } else if (kind === "esc") { x.trig = x.trig in (T().escHookWhen ?? {}) ? x.trig : "allyState"; x.n = clamp(x.n, 0, 30); }
  else if (kind === "uses") x.which = x.which === "encounter" ? "encounter" : "round";
  else if (kind === "aura") {
    x.size = String(x.size ?? "1") || "1";
    // v0.0.327 (PACK ZONE): the Aura's one Affects and "And this creature itself" became each row's Who (an older rule: its Carries row gets them)
    if (!r?.inside) x.inside = insideDefault({ carry: { on: r?.carry?.on ?? true, who: ["allies", "enemies", "all"].includes(r?.aff) ? r.aff : "allies", self: r?.self ?? true, fx: r?.carry?.fx ?? "", fxName: r?.carry?.fxName ?? "" } });
    x.inside = normInside(r?.inside ?? x.inside); delete x.aff; delete x.self; delete x.carry;
  }
  else if (kind === "light") { x.bright = clamp(x.bright, 0, 30); x.dim = clamp(x.dim, 0, 30); x.alpha = Math.min(1, Math.max(0, Number(x.alpha) || 0)); x.aspeed = clamp(x.aspeed, 0, 10); x.aint = clamp(x.aint, 0, 10); }
  else if (kind === "move") { x.dirm = x.dirm === "away" ? "away" : "closer"; x.how = x.how === "difficult" ? "difficult" : "cant"; }
  else if (kind === "builtin") x.which = ["noReactions", "loseAp"].includes(x.which) ? x.which : "noReactions";
  return x;
}

/** Pure upgrade helper (used in Pack 2/3): converts any legacy rule kind into its canonical 10-kind equivalent. */
export function upgradeRule(rIn) {
  const r = normRule(rIn);
  const base = { id: r.id, gate: r.gate };
  if (r.kind === "weap") return normRule({ ...base, kind: "modact", mode: r.mode === "mastery" ? "mastery" : "weaponProp", weapon: r.weapon, gl: r.gl, prop: r.prop, mprop: r.mprop, mval: r.mval });
  if (r.kind === "esc") return normRule({ ...base, kind: "moment", trigger: r.trig, do: "escalation", range: r.n });
  if (r.kind === "uses") return normRule({ ...base, kind: "value", stat: "uses", freqWhich: r.which });
  if (r.kind === "light") return normRule({ ...base, kind: "sense", light: { on: true, bright: r.bright, dim: r.dim, color: r.color, alpha: r.alpha, anim: r.anim, aspeed: r.aspeed, aint: r.aint } });
  if (r.kind === "move") return normRule({ ...base, kind: "limit", moveDir: r.dirm, moveHow: r.how });
  if (r.kind === "bleed") { const b = r.setting ?? {}; return normRule({ ...base, kind: "moment", trigger: "turnEnd", do: "damage", dmg: b.dmg || "1", pool: b.dmgPool || "", sub: b.dmgSub || "" }); }
  if (r.kind === "builtin") return r.which === "noReactions"
    ? normRule({ ...base, kind: "limit", noReactions: "all" })
    : normRule({ ...base, kind: "ap", mode: "loseNow", amount: "1", byValue: true, maxDelta: false, carryToRegain: true });
  return r;
}

/** Ends with every field (Pack 1 adds originState, leave, unthreatened, and Shake Off Save mode). */
export function normEnds(e = {}) {
  const x = deepMerge({
    time: { on: false, mode: "rounds", rounds: 1 },
    save: { on: false, attr: "body", dc: "13", dcValue: 15, when: "eot", t2: "eot" },
    down: { on: false },
    originState: { on: false, states: ["down"] },
    action: { on: false, filter: { all: [], any: [], not: [] }, targetUuid: "" },
    leave: { on: false },
    unthreatened: { on: false },
    higherGuard: { on: false },
    keepAfterCombat: false,
    someone: { on: false, who: "origin", ap: 1 },   // a Zone's "Someone uses an Action" (v0.0.327)
    recast: { on: false }   // a Zone: its origin placing it again ends the earlier one (v0.0.604, Burning Ground)
  }, e);
  x.time.mode = ["eot", "rounds", "fading", "encounter"].includes(x.time.mode) ? x.time.mode : "rounds"; x.time.rounds = clamp(x.time.rounds, 1, 99);
  x.save.attr = ["body", "mind", "appeal", "instinct", "bodyinstinct", "mindappeal"].includes(x.save.attr) ? x.save.attr : "body";
  x.save.dc = ["13", "origin", "set"].includes(String(x.save.dc)) ? String(x.save.dc) : "13"; x.save.dcValue = clamp(x.save.dcValue, 1, 40);
  x.save.when = ["eot", "interact", "shakeOff"].includes(x.save.when) ? x.save.when : "eot";
  x.save.t2 = ["none", "eot", "ends", "halfEnd"].includes(x.save.t2) ? x.save.t2 : "eot";
  // Sync down.on <-> originState (so existing data with down.on:true enables originState["down"])
  const stIn = [...new Set((x.originState?.states ?? ["down"]).filter(s => ["down", "bloodied", "strained"].includes(s)))];
  if (e?.originState !== undefined) {
    x.originState = { on: !!x.originState.on, states: stIn.length ? stIn : ["down"] };
    x.down = { on: x.originState.on && x.originState.states.includes("down") };
  } else {
    x.down = { on: !!x.down.on };
    x.originState = { on: x.down.on, states: stIn.length ? stIn : ["down"] };
  }
  x.action = x.action.targetUuid ? { on: !!x.action.on, filter: normFilter(x.action.filter), targetUuid: String(x.action.targetUuid) } : { on: !!x.action.on, filter: normFilter(x.action.filter) };
  x.leave = { on: !!x.leave.on };
  x.unthreatened = { on: !!x.unthreatened.on };
  x.higherGuard = { on: !!x.higherGuard.on };
  x.keepAfterCombat = !!x.keepAfterCombat;
  x.someone = { on: !!x.someone.on, who: x.someone.who === "reach" ? "reach" : "origin", ap: clamp(x.someone.ap, 0, 3) };
  x.recast = { on: !!x.recast?.on };
  return x;
}

/* ------------------------------------------------------------------ migrate: old settings -> rules */
const tierNums = t => tiersOf([...(t ?? [])].map(k => Number(String(k).replace(/^t/, ""))));
const filterOf = x => normFilter({ all: [...(x.all ?? []), ...(x.predicate ? [x.predicate] : [])], any: [...(x.any ?? [])], not: [...(x.none ?? [])] });
const IGN = { rangeBane: { range: "one" }, engagedSelf: { engaged: true }, engagedTarget: { engagedTarget: true }, coverLower: { coverLower: true }, coverHigher: { coverHigher: true }, daunted: { daunted: true } };
/** Old "On [t3]" choices -> tiers. */
const onTiers = on => ({ t1: [1, 2, 3], t2: [2, 3], t3: [3], all: [1, 2, 3], crit: [] }[on] ?? []);
/**
 * The rules of an item from its old settings and fields. sys: the item's system (plain data). host: "effect", "feature", "talent".
 * Returns { rules, ends, notes: [what could not be converted cleanly] }.
 */
export function migrate(sys, host = "effect") {
  const out = [], notes = [];
  let k = 0;   // stable ids: the same old settings give the same rules on every load
  const add = (kind, o) => out.push(normRule({ id: `m${k++}`, kind, ...o }));
  const seen = !!sys?.whileSeen;
  for (const raw of sys?.settings ?? []) {
    const x = raw ?? {}, minEsc = Math.max(0, Number(x.minEscalation) || 0), base = { minEsc };
    const vs = x.vsMarked ? "marked" : x.vsOrigin === "only" ? "origin" : x.vsOrigin === "not" ? "notorigin" : "any";
    switch (x.type) {
      case "boonbane": {
        const f = filterOf(x), attrs = [...(x.attrs ?? [])];
        let extraAttrs = [];
        if (attrs.length) { if (!f.any.length) f.any = attrs.length === 1 ? [] : attrs; if (attrs.length === 1 && !f.any.length) f.all = [...new Set([...f.all, attrs[0]])]; else if (f.any.join() !== attrs.join()) extraAttrs = attrs; }
        add("act", { ...base, dir: x.against ? "against" : "by", filter: f, attrs: extraAttrs, from: [...(x.from ?? [])], vs, uses: x.oncePerRound ? "round" : "every", sees: seen, bb: { on: true, boons: x.boons || 0, banes: x.banes || 0, name: x.bbName || "", byValue: !!x.byValue } });
        if (extraAttrs.length) notes.push(`${x.type}: its Attributes and its "any of" traits both kept (the filter has one "one of" line)`);
        break;
      }
      case "damagestep": add("act", { ...base, filter: filterOf(x), vs, sees: seen, emp: { on: true, mode: "set", emp: x.empowered || 0, enf: x.enfeebled || 0 } }); break;
      case "bonusdamage":
        add("act", { ...base, dir: x.against ? "against" : "by", filter: filterOf(x), vs, uses: x.oncePerRound ? "round" : "every", sees: seen, dmg: { on: true, list: [dmgEntry({ dice: x.dmg ?? "", pool: x.dmgPool === "M" ? "M" : "B", sub: x.dmgSub || "", tiers: tierNums(x.tiers).length ? tierNums(x.tiers) : [1, 2, 3], fx: x.fxUuid || "", text: x.text || "" })] } });
        break;
      case "ignore": add("act", { ...base, filter: filterOf(x), ign: { on: true, ...(x.ignoreRule === "rangeBane" && x.rangeAll ? { range: "all" } : (IGN[x.ignoreRule] ?? { range: "one" })) } }); break;
      case "cover": { const lv = new Set(x.coverLevels ?? []); add("act", { ...base, filter: filterOf(x), ign: { on: true, low: lv.has("low"), medium: lv.has("medium"), high: lv.has("high") } }); break; }
      case "note": { const a = [...(x.attrs ?? [])]; add("act", { ...base, filter: { all: a.length === 1 ? a : [], any: a.length > 1 ? a : [], not: [] }, note: { on: true, title: x.title || "", text: x.text || "" } }); break; }
      case "defense": add("value", { ...base, stat: "defense", which: x.defKind || "all", val: x.valFormula || String(Math.trunc(Number(x.defValue)) || 0), mode: "bonus", name: x.defName || "", sees: seen }); break;
      case "speed": add("value", { ...base, stat: "speed", val: String(x.speedFormula ?? "0"), mode: x.speedMode === "override" ? "set" : "inc", sees: seen }); break;
      case "rally": add("value", { ...base, stat: "rally", rally: migrateFormula(x.rallyBonus || "0"), rallyRange: x.rallyRange || 0 });
        if (Number(x.rallyRange) > 0) notes.push(`Rally Points for allies within ${x.rallyRange}: kept as before (not turned into an Aura)`); break;
      case "resist": add("value", { ...base, stat: "resist", rw: x.rwKind || "resist", rwSub: x.dmgSub || "", rwVal: x.valFormula || (x.rwValue ?? 1) }); break;
      case "inline": add("grant", { ...base, item: x.inlineAction || "", itemName: /^(Compendium|Item|Actor)\./.test(x.inlineAction ?? "") ? "" : (x.inlineAction || ""), itemType: "action", when: "lasts", amode: "has" }); break;
      case "grant": {
        const riders = [];
        const on1 = x.grantOn || x.halfOn || (x.halfT3 ? "t3" : "");
        if (on1) riders.push({ tiers: onTiers(on1), crit: on1 === "crit", does: (x.grantDo || "half") === "half" ? "half" : "text", text: x.grantText || "" });
        if (x.grantOn2) riders.push({ tiers: onTiers(x.grantOn2), crit: x.grantOn2 === "crit", does: x.grantDo2 === "half" ? "half" : "text", text: x.grantText2 || "" });
        add("grant", { ...base, item: "", itemName: x.grantAction || "", itemType: "action", when: "lasts", amode: "uses", uses: x.grantCount || 1, ap: x.grantAp || 0, bbn: x.boons || x.banes || 0, bbk: x.banes && !x.boons ? "banes" : "boons", distinct: !!x.grantDistinct, wait: !!x.grantWait, riders });
        break;
      }
      case "ondamage": add("grant", { ...base, item: x.fxUuid || "", itemType: "effect", when: "damage", sub: x.trigSub || "", tag: x.trigTag || "" }); break;
      case "turnstart": add("grant", { ...base, item: x.fxUuid || "", itemType: "effect", when: "turn" }); break;
      case "encstart": add("grant", { ...base, item: x.fxUuid || "", itemType: "effect", when: "enc" }); break;
      case "move": add("move", { ...base, dirm: x.text === "away" ? "away" : "closer", how: x.moveHow === "difficult" ? "difficult" : "cant", sees: !!x.seen || seen }); break;
      case "message": add("grant", { ...base, item: "", itemName: x.msgAction || "", itemType: x.msgAction ? "action" : "", when: x.msgWhen === "turn" ? "turn" : x.msgWhen === "markDown" ? "markDown" : "enc", amode: "uses", uses: 1, ap: x.msgAp || 0, ...(x.msgReaction ? { asR: true } : {}), msg: { on: true, to: x.msgTo || "owners", text: x.text || "" } }); break;
      case "weaponprop": add("weap", { ...base, mode: "prop", weapon: x.wpWhich || "fists", gl: "loses", prop: x.wpProp || "nonthreatening" }); break;
      case "mastery": add("weap", { ...base, mode: "mastery", mprop: x.mstTrait || "projectile", mval: x.mstValue ?? 3 }); break;
      case "eschook": add("esc", { ...base, trig: x.hookWhen || "allyState", n: x.hookRange ?? 5 }); break;
      case "freqmore": add("uses", { ...base, which: x.fmWhich || "round" }); break;
      case "aura": add("aura", { ...base, size: x.sizeFormula || String(x.auraSize || 1), inside: x.areaRows?.carry ? x.areaRows : insideDefault({ carry: { on: !!x.fxUuid, who: x.auraWho || "allies", self: !!x.auraSelf, fx: x.fxUuid || "" } }), show: x.auraShow !== false, outline: x.auraOutline || "", fill: x.auraFill || "" }); break;
      case "light": add("light", { ...base, bright: x.bright || 0, dim: Math.max(0, (Number(x.dim) || 0) - (Number(x.bright) || 0)), color: x.color || "#ffd27a", alpha: x.lightAlpha ?? 0.5, anim: x.lightAnim || "", aspeed: x.lightSpeed ?? 5, aint: x.lightIntensity ?? 5 }); break;
      case "zone": add("zone", { ...base, setting: { ...x } }); break;
      case "bleed": add("bleed", { ...base, setting: { ...x } }); break;
      default: add("raw", { ...base, setting: { ...x } }); notes.push(`a "${x.type}" setting kept as it was`);
    }
  }
  // the effect's own fields
  if (sys?.noReactions) add("builtin", { which: "noReactions" });
  if (sys?.loseAp) add("builtin", { which: "loseAp" });
  for (const c of sys?.conditions ?? []) add("grant", { item: c.uuid || "", itemName: c.name || "", itemType: "effect", valued: !!c.valued, val: c.value ?? 1, valMode: c.mode || "set", when: "lasts" });
  for (const nm of String(sys?.linked ?? "").split(",").map(s => s.trim()).filter(Boolean)) add("grant", { item: "", itemName: nm, itemType: "effect", when: "lasts" });
  // Frightened's "can't willingly move closer" was only its hover text: no rule from it (the content update writes it)
  const d = sys?.duration ?? {}, ex = [...(sys?.expireOn ?? [])];
  const ends = normEnds({ time: { on: !!d.type, mode: d.type || "rounds", rounds: d.rounds || 1 }, down: { on: !!sys?.endsWithOrigin }, save: sys?.saveEnd ?? {},
    action: { on: ex.length > 0, filter: sys?.expireAll ? { all: ex } : (ex.length === 1 ? { all: ex } : { any: ex }) } });
  return { rules: out, ends, notes };
}

/* ------------------------------------------------------------------ compile: rules -> the old settings and fields */
export const blankSetting = type => ({ type, attrs: [], title: "", text: "", bright: 0, dim: 0, color: "", lightAlpha: 0.5, lightAnim: "", lightSpeed: 5, lightIntensity: 5, boons: 0, banes: 0, bbName: "",
  empowered: 0, enfeebled: 0, byValue: false, predicate: "", all: [], any: [], none: [], from: [], dmg: "", dmgPool: "B", dmgSub: "", tiers: ["t1", "t2", "t3"], fxUuid: "", against: false,
  speedMode: "add", speedFormula: "", grantAction: "", grantCount: 1, grantAp: 0, grantDistinct: false, grantWait: false, halfT3: false, grantOn: "", grantDo: "half", grantText: "", halfOn: "", grantOn2: "", grantDo2: "text", grantText2: "",
  coverLevels: [], zoneWho: "allies", zoneHeal: "", inlineAction: "", defKind: "all", defValue: 1, minEscalation: 0, auraSize: 1, auraWho: "allies", auraSelf: false, auraOutline: "", auraFill: "",
  valFormula: "", trigSub: "", trigTag: "", oncePerRound: false, vsMarked: false, ignoreRule: "rangeBane", rallyBonus: "", rallyRange: 0, msgWhen: "encounter", msgTo: "owners", msgAction: "", msgAp: 0,
  moveHow: "cant", wpWhich: "fists", wpProp: "nonthreatening", mstTrait: "projectile", mstValue: 3, hookWhen: "allyState", hookRange: 5, vsOrigin: "", bleedDc: 13, rwKind: "resist", rwValue: 1, fmWhich: "round",
  // v0.0.323: the new fields the readers learn (see each module)
  ruleId: "", spend: false, seen: false, empMode: "set", defMode: "bonus", defName: "", sizeFormula: "", trigPool: "", auraShow: true, rangeAll: false });
const RIDER_ON = rd => (rd.crit ? "crit" : rd.tiers.length === 3 ? "all" : rd.tiers.join() === "2,3" ? "t2" : rd.tiers.join() === "3" ? "t3" : rd.tiers.join() === "1,2,3" ? "t1" : rd.tiers.length ? `t${Math.min(...rd.tiers)}` : "");
/**
 * What the rules and Ends become: { settings, conditions, linked, duration, expireOn, expireAll, endsWithOrigin, whileSeen, noReactions, loseAp, saveEnd }.
 * whileSeen: on when every rule that can have "While they see the origin" has it (the old effect-wide rule, Frightened); otherwise each setting carries its own
 * `seen` (the readers check it). host: "effect", "feature", "talent" (a passive keeps each rule's Escalation minimum).
 */
export function compile(rulesIn, endsIn, host = "effect") {
  const rules = (rulesIn ?? []).map(normRule), ends = normEnds(endsIn);
  const settings = [], conditions = [], linked = [];
  let noReactions = false, loseAp = false;
  const seeable = rules.filter(r => ["act", "value", "move", "limit"].includes(r.kind) && !(r.kind === "value" && ["rally", "resist", "uses"].includes(r.stat)));
  const whileSeen = seeable.length > 0 && seeable.every(r => r.sees);
  const S = (r, type, o) => settings.push({ ...blankSetting(type), ruleId: r.id, minEscalation: host === "effect" ? 0 : r.minEsc, seen: !whileSeen && !!r.sees, ...o });
  for (const r of rules) {
    switch (r.kind) {
      case "act": {
        const f = { all: [...r.filter.all], any: [...r.filter.any], none: [...r.filter.not], attrs: [...r.attrs], from: [...r.from] };
        const lim = { vsMarked: r.vs === "marked", vsOrigin: r.vs === "origin" ? "only" : r.vs === "notorigin" ? "not" : "", oncePerRound: r.uses === "round", spend: r.uses === "next" };
        if (r.bb.on && (r.bb.boons || r.bb.banes || r.bb.favored || r.bb.doomed)) {
          const boons = r.bb.favored ? Math.max(5, r.bb.boons) : r.bb.boons;
          const banes = r.bb.doomed ? Math.max(5, r.bb.banes) : r.bb.banes;
          S(r, "boonbane", { ...f, ...lim, boons, banes, bbName: r.bb.name, byValue: r.bb.byValue, against: r.dir === "against" });
        }
        // v0.0.343 (Open Season: "[Strike] Actions your allies make against them deal an extra [V] 1d6 Pi"): extra damage on Rolls made against them too
        if (r.dmg.on) for (const d of r.dmg.list) if (String(d.dice).trim() || d.fx || d.text) S(r, "bonusdamage", { ...f, vsMarked: lim.vsMarked, vsOrigin: lim.vsOrigin, oncePerRound: lim.oncePerRound, spend: lim.spend, dmg: oldFormula(d.dice), dmgPool: d.pool, dmgSub: d.sub, tiers: d.tiers.map(t => `t${t}`), fxUuid: d.fx, text: d.text, against: r.dir === "against" });
        if (r.dir === "by") {
          if (r.emp.on && (r.emp.emp || r.emp.enf)) S(r, "damagestep", { ...f, vsMarked: lim.vsMarked, spend: lim.spend, empowered: r.emp.emp, enfeebled: r.emp.enf, empMode: r.emp.mode });
          if (r.ign.on) {
            const lv = ["low", "medium", "high"].filter(k => r.ign[k]);
            if (lv.length) S(r, "cover", { ...f, coverLevels: lv });
            if (r.ign.range !== "none") S(r, "ignore", { ...f, ignoreRule: "rangeBane", rangeAll: r.ign.range === "all" });
            if (r.ign.engaged) S(r, "ignore", { ...f, ignoreRule: "engagedSelf" });
            if (r.ign.engagedTarget) S(r, "ignore", { ...f, ignoreRule: "engagedTarget" });
            if (r.ign.coverLower) S(r, "ignore", { ...f, ignoreRule: "coverLower" });
            if (r.ign.coverHigher) S(r, "ignore", { ...f, ignoreRule: "coverHigher" });
            if (r.ign.daunted || (r.ign.ignoreCond ?? []).includes("daunted")) S(r, "ignore", { ...f, ignoreRule: "daunted" });
          }
        }
        if (r.note.on && (r.note.title || r.note.text)) S(r, "note", { attrs: [...new Set([...r.filter.all, ...r.filter.any, ...r.attrs].filter(k => k in T().attributes))], all: f.all, any: f.any, none: f.none, title: r.note.title, text: r.note.text });
        break;
      }
      case "value":
        if (r.stat === "defense") S(r, "defense", { defKind: r.which, defValue: isNum(r.val) ? Math.trunc(Number(r.val)) : 0, valFormula: isNum(r.val) ? "" : r.val, defMode: r.mode, defName: r.mode === "bonus" ? r.name : "", vsMarked: r.vs === "marked", vsOrigin: r.vs === "origin" ? "only" : "" });
        else if (r.stat === "speed") S(r, "speed", { speedMode: r.mode === "set" ? "override" : "add", speedFormula: oldFormula(r.val), defMode: r.mode, defName: r.mode === "bonus" ? r.name : "" });
        else if (r.stat === "rally") S(r, "rally", { rallyBonus: oldFormula(r.rally), rallyRange: r.rallyRange });
        else if (r.stat === "resist" && r.rwSub) S(r, "resist", { rwKind: r.rw, dmgSub: r.rwSub, rwValue: r.rw === "immune" ? 0 : (isNum(r.rwVal) ? Number(r.rwVal) : 0), valFormula: r.rw !== "immune" && !isNum(r.rwVal) ? String(r.rwVal) : "" });
        else if (r.stat === "uses") S(r, "freqmore", { fmWhich: r.freqWhich });
        break;
      case "ap":
        if (r.mode === "loseNow" && r.byValue) loseAp = true;
        break;
      case "moment":
        if (r.do === "escalation") S(r, "eschook", { hookWhen: r.trigger in (T().escHookWhen ?? {}) ? r.trigger : "allyState", hookRange: r.range });
        else if (r.do === "damage" && r.trigger === "turnEnd") S(r, "bleed", { dmg: r.dmg, dmgPool: r.pool, dmgSub: r.sub });
        else if (r.do === "grantEffect" && r.fx) {
          if (r.trigger === "turnStart") S(r, "turnstart", { fxUuid: r.fx });
          else if (r.trigger === "encStart") S(r, "encstart", { fxUuid: r.fx });
          else if (r.trigger === "onDamage") S(r, "ondamage", { fxUuid: r.fx, trigSub: r.dmgSub, trigTag: r.dmgTag, trigPool: r.dmgPool === "any" ? "" : r.dmgPool });
        } else if (r.do === "message") {
          S(r, "message", { msgWhen: r.trigger === "turnStart" ? "turn" : r.trigger === "markDown" ? "markDown" : "encounter", msgTo: r.msg.to, text: r.msg.text });
        }
        break;
      case "grant": {
        const name = r.itemName || "", ref = r.item || "";
        if (r.itemType === "effect") {
          if (r.when === "lasts") { if (ref) conditions.push({ uuid: ref, name, value: r.val || 1, valued: !!r.valued, mode: r.valMode }); else if (name) linked.push(name); }
          else if (r.when === "turn") S(r, "turnstart", { fxUuid: ref });
          else if (r.when === "damage") S(r, "ondamage", { fxUuid: ref, trigSub: r.sub, trigTag: r.tag, trigPool: r.pool === "any" ? "" : r.pool });
          else if (r.when === "enc") S(r, "encstart", { fxUuid: ref });
          if (r.when !== "lasts" && r.msg.on) S(r, "message", { msgWhen: r.when === "turn" ? "turn" : r.when === "markDown" ? "markDown" : "encounter", msgTo: r.msg.to, text: r.msg.text });
        } else {
          const spec = name || ref;
          if (r.amode === "offers") { /* v0.0.632: an offer compiles to nothing (the HUD reads it: rulequery.mjs offersOf) */ }
          else if (r.when === "lasts" && r.amode === "has") S(r, "inline", { inlineAction: ref || name });
          else if (r.when === "lasts") {
            const [a, b] = r.riders;
            S(r, "grant", { grantAction: spec, grantCount: r.uses, grantAp: r.ap, boons: r.bbk === "boons" ? r.bbn : 0, banes: r.bbk === "banes" ? r.bbn : 0, grantDistinct: r.distinct, grantWait: !!r.wait,
              grantOn: a ? RIDER_ON(a) : "", grantDo: a?.does ?? "half", grantText: a?.text ?? "", grantOn2: b ? RIDER_ON(b) : "", grantDo2: b?.does ?? "text", grantText2: b?.text ?? "" });
          } else S(r, "message", { msgWhen: r.when === "turn" ? "turn" : r.when === "markDown" ? "markDown" : "encounter", msgTo: r.msg.to, text: r.msg.on ? r.msg.text : "", msgAction: spec, msgAp: r.ap, ...(r.asR ? { msgReaction: true } : {}) });
        }
        break;
      }
      case "modact":
        if (r.mode === "mastery") S(r, "mastery", { mstTrait: r.mprop, mstValue: r.mval });
        else if (r.mode === "weaponProp") S(r, "weaponprop", { wpWhich: r.weapon, wpProp: r.prop });
        break;
      case "limit":
        if (r.noReactions === "all") noReactions = true;
        if (r.moveDir) settings.push({ ...blankSetting("move"), ruleId: r.id, seen: !!r.sees, text: r.moveDir, moveHow: r.moveHow });
        break;
      case "sense":
        if (r.light?.on) S(r, "light", { bright: r.light.bright, dim: r.light.bright + r.light.dim, color: r.light.color, lightAlpha: r.light.alpha, lightAnim: r.light.anim, lightSpeed: r.light.aspeed, lightIntensity: r.light.aint });
        break;
      case "core": break;
      case "weap": if (r.mode === "mastery") S(r, "mastery", { mstTrait: r.mprop, mstValue: r.mval }); else S(r, "weaponprop", { wpWhich: r.weapon, wpProp: r.prop }); break;
      case "esc": S(r, "eschook", { hookWhen: r.trig, hookRange: r.n }); break;
      case "uses": S(r, "freqmore", { fmWhich: r.which }); break;
      case "aura": { const c = r.inside.carry;   // the Carries row is the Aura setting the readers know (aura.mjs); every row goes along (areaRows: Heals, Hazard, Difficult Terrain, Guard, carries[])
        S(r, "aura", { auraSize: isNum(r.size) ? Math.max(1, Math.trunc(Number(r.size))) : 1, sizeFormula: isNum(r.size) ? "" : r.size, auraWho: c.who, auraSelf: c.self, fxUuid: c.on ? c.fx : "", auraOutline: r.outline, auraFill: r.fill, auraShow: r.show, areaRows: r.inside }); break; }
      case "light": S(r, "light", { bright: r.bright, dim: r.bright + r.dim, color: r.color, lightAlpha: r.alpha, lightAnim: r.anim, lightSpeed: r.aspeed, lightIntensity: r.aint }); break;
      case "move": settings.push({ ...blankSetting("move"), ruleId: r.id, seen: !!r.sees, text: r.dirm, moveHow: r.how }); break;
      case "zone": case "bleed": case "raw": settings.push({ ...blankSetting(r.setting?.type || "note"), ...r.setting, ruleId: r.id, minEscalation: host === "effect" ? 0 : r.minEsc }); break;
      case "builtin": if (r.which === "noReactions") noReactions = true; else loseAp = true; break;
    }
  }
  const ex = [...ends.action.filter.all, ...ends.action.filter.any];
  const expireOn = [...(ends.action.on ? ex : []), ...(ends.leave.on && !(ends.action.on && ex.includes("__leave")) ? ["__leave"] : [])];
  return {
    settings, conditions, linked: linked.join(", "), noReactions, loseAp, whileSeen,
    duration: ends.time.on ? { type: ends.time.mode, rounds: ends.time.rounds } : { type: "", rounds: ends.time.rounds },
    expireOn, expireAll: ends.action.on && ends.action.filter.all.length > 1 && !ends.action.filter.any.length && !ends.leave.on,
    endsWithOrigin: ends.down.on, saveEnd: ends.save.on ? { ...ends.save, on: true } : { on: false }
  };
}

/* ------------------------------------------------------------------ the sentences */
// The sentence is built with marks the pane colors and the hover card strips: ⟦b:1 Bane⟧ ⟦o:2 Boons⟧ ⟦e:Empowered 1⟧ ⟦n:Enfeebled 1⟧ ⟦t:Strike⟧ ⟦x:Divine⟧ (a "not"
// trait) ⟦d:V:1d6 [V]⟧ ⟦s:Ho⟧ ⟦a:a name⟧ ⟦h:HT: Entering, Turn⟧.
const SUB = s => (s === "W" ? "(the weapon's subtype)" : T().subtypes?.[s] ?? s);
const POOL = p => (p === "M" ? "R" : "V");
const tiersT = t => (t.length === 3 || !t.length ? "" : ` on ${t.map(x => `T${x}`).join("/")}`);
const bbWord = (n, name, w) => `${n} ${name ? `${cap(name)} ` : ""}${w}${n === 1 ? "" : "s"}`;
const trChips = (keys, not = false) => keys.map(k => `⟦${not ? "x" : "t"}:${traitLabel(k)}⟧`);
const basicLabel = k => ({ basicWeaponAttack: "Basic Attack", weaponAttack: "Weapon Attack", charge: "Charge", fists: "Fists", reload: "Reload", advance: "Advance", evade: "Evade", tumble: "Tumble", sneak: "Sneak", crawl: "Crawl", stand: "Stand", breakFree: "Break Free", shove: "Shove", trip: "Trip", haul: "Haul", relocate: "Relocate", demoralize: "Demoralize", feint: "Feint", steelYourself: "Steel Yourself", tend: "Tend", aid: "Aid", hide: "Hide", seek: "Seek", pointOut: "Point Out", interact: "Interact", shakeOff: "Shake Off", regrip: "Regrip", release: "Release", lean: "Lean" }[k] ?? cap(String(k ?? "").replace(/([A-Z])/g, " $1").trim()));
function filterMarked(f) {
  const { all, any, not, basic } = normFilter(f);
  const br = (keys, n) => trChips(keys, n).map(c => `[${c}]`);
  let s = basic ? `⟦a:${basicLabel(basic)}⟧` : "";
  if (all.length) s = s ? `${s} ([${trChips(all).join(", ")}])` : `[${trChips(all).join(", ")}] Actions`;
  if (any.length) s = `${s ? `${s} that are ` : "Actions that are "}${orJoin(br(any))}`;
  if (not.length) s = `${s || "Actions"}, not ${orJoin(br(not, true))}`;
  return s;
}
const dmgPhrase = d => (!String(d.dice).trim() ? "" : `⟦d:${POOL(d.pool)}:${formulaWords(d.dice)} [${POOL(d.pool)}]⟧${d.sub && d.sub !== "W" ? ` ⟦s:${d.sub}⟧` : ""} damage${d.sub === "W" ? " (the same subtype as the weapon)" : ""}${tiersT(d.tiers)}`);
/** The payload of an "On matching Rolls" rule: ["1 Boon", "Empowered +1", "ignore Low cover", ...]. */
function payload(r, withDmg = true) {
  const p = [];
  if (r.bb.on) {
    if (r.bb.favored) p.push("⟦o:Favored⟧");
    if (r.bb.doomed) p.push("⟦b:Doomed⟧");
    if (r.bb.boons) p.push(`⟦o:${bbWord(r.bb.boons, r.bb.name, "Boon")}⟧`);
    if (r.bb.banes) p.push(`⟦b:${bbWord(r.bb.banes, r.bb.name, "Bane")}⟧`);
    if (r.bb.byValue) p.push("(times its value)");
    if (!r.bb.favored && r.bb.boons - r.bb.banes >= 5) p.push("(⟦o:Favored⟧)");
    if (!r.bb.doomed && r.bb.banes - r.bb.boons >= 5) p.push("(⟦b:Doomed⟧)");
  }
  if (r.dir === "by" && r.emp.on) {
    const pl = r.emp.mode === "inc" ? "+" : "";
    if (r.emp.emp) p.push(`⟦e:Empowered ${pl}${r.emp.emp}⟧`);
    if (r.emp.enf) p.push(`⟦n:Enfeebled ${pl}${r.emp.enf}⟧`);
  }
  if (r.dir === "by" && r.ign.on) {
    const c = ["low", "medium", "high"].filter(k => r.ign[k]).map(cap), x = [];
    if (c.length) x.push(`${andJoin(c)} cover`);
    if (r.ign.range !== "none") x.push(r.ign.range === "one" ? "one range Bane" : "all range Banes");
    if (r.ign.engaged) x.push("the Engaged Bane");
    if (r.ign.engagedTarget) x.push("the Bane for a target Engaged with someone else");
    if (r.ign.coverLower) x.push("one level of each target's Cover");
    const conds = r.ign.ignoreCond?.length ? r.ign.ignoreCond : (r.ign.daunted ? ["daunted"] : []);
    for (const cn of conds) x.push(`the ${cap(cn)} condition`);
    if (x.length) p.push(`ignore ${andJoin(x)}`);
    if (r.ign.coverHigher) p.push("raise your Cover by one level, up to High");
    if (r.ign.flankAny) p.push("flank a creature with any ally who threatens it, wherever the ally stands (you must threaten it too)");
  }
  if (r.note.on && r.note.title) p.push(`show the note ⟦a:${r.note.title}⟧`);
  if (withDmg && r.dmg.on && r.dmg.list.some(d => String(d.dice).trim())) p.push(`an extra ${andJoin(r.dmg.list.map(dmgPhrase).filter(Boolean))}`);
  return p.filter(x => !/^\(/.test(x)).length ? p.reduce((a, x) => (/^\(/.test(x) && a.length ? [...a.slice(0, -1), `${a.at(-1)} ${x}`] : [...a, x]), []) : [];
}
const VS_WORD = (vs, who, targetName = "") => (vs === "origin" ? `⟦a:${who}⟧` : vs === "notorigin" ? `anyone but ⟦a:${who}⟧` : vs === "target" ? `⟦a:${targetName || "the target"}⟧` : "the creature it marked");
const actScope = (r, lower = false) => {
  let sc = r.dir === "by" ? (r.uses === "next" ? "Their next Roll" : "Their Rolls") : (r.uses === "next" ? "The next Roll against them" : "Rolls against them");
  if (lower) sc = sc.charAt(0).toLowerCase() + sc.slice(1);
  const f = filterMarked(r.filter);
  if (f) sc += ` with ${f}`;
  if (r.from.length) sc += ` against ${orJoin(r.from.map(k => `[⟦t:${traitLabel(k)}⟧]`))} Actions`;
  if (r.attrs.length) sc += ` (${orJoin(r.attrs.map(a => T().attributes[a]))} Rolls only)`;
  return sc;
};
const ORIGIN = o => o?.originName || "the origin";
const MOMENT_TRIG = (r, who) => ({
  turnStart: "At the start of each of its turns",
  turnEnd: "At the end of each of its turns",
  encStart: "At the start of each encounter",
  onDamage: `When it deals ${r.dmgPool === "any" ? "" : `⟦d:${POOL(r.dmgPool)}:[${POOL(r.dmgPool)}]⟧ `}${r.dmgSub ? `⟦s:${r.dmgSub}⟧ ` : ""}damage to ${r.dmgTag ? `a creature with the Tag ${r.dmgTag}` : "a creature"}`,
  markDown: "When the creature it marked goes Down",
  allyState: `When an ally${Number(r.range) > 0 ? ` within ${r.range} squares` : ""} becomes Bloodied or goes Down`,
  damagedDown: "When an enemy it has damaged goes Down",
  onReaction: "When it uses a Reaction",
  afterAction: `After it uses ${afterActionOne(r.filter)}${Number(r.minAp) > 0 ? ` that costs ${r.minAp} AP or more` : ""}${r.oncePerTurn ? " (once a turn)" : ""}`,
  enemyStrikeMiss: "When an enemy misses it with a Strike"
}[r.trigger] ?? "At the trigger");
/** v0.0.659 (the Class sheet's Escalation hook line): a moment rule's trigger in words ("When an ally becomes Bloodied or goes Down"). */
export const momentTrigText = r => MOMENT_TRIG(r ?? {}, "");
/** "a [⟦t:Fire⟧, ⟦t:Spell⟧] Action" (the trait chips kept), "any Action". */
const afterActionOne = f => {
  const t = (f ? filterMarked(f) : "").replace(/ Actions\b/, " Action").replace(/^Actions that are/, "Action that is").replace(/^Actions, not/, "Action, not");
  return t ? `${/^\[?[AEIOU]/i.test(plainText(t)) ? "an" : "a"} ${t}` : "any Action";
};
/**
 * One rule's sentence, with the marks (⟦…⟧). ctx: { originName (the rule's or the effect's origin), names: { uuid: name } (dropped items),
 * host }. The pane colors it (sentenceHtml), the hover card strips it (plainText).
 */
export function sentence(rIn, ctx = {}) {
  const r = normRule(rIn), who = r.origin ? (ctx.names?.[r.origin] ?? ORIGIN(ctx)) : ORIGIN(ctx);
  const nm = u => ctx.names?.[u] || "";
  const esc0 = r.minEsc && ctx.host && ctx.host !== "effect" ? ` (while its Escalation is ${r.minEsc} or more)` : "";
  const gc = gateClause(r.gate, ctx);
  switch (r.kind) {
    case "act": {
      const p = payload(r);
      if (!p.length) return "Does nothing yet: switch on a part below.";
      let sc = actScope(r);
      if (r.vs !== "any") sc += `${r.dir === "by" ? " against " : " made by "}${VS_WORD(r.vs, who, nm(r.targetUuid))}`;
      if (r.uses === "round") sc += ", once a round";   // v0.0.680 (Lucas on Dirty Fighting: the player picks when): was "the first each round"
      if (r.sees) sc += `, while they see ⟦a:${who}⟧`;
      let s = `${sc}${gc}${esc0}: ${andJoin(p)}`;
      if (r.dmg.on) for (const d of r.dmg.list) { if (d.fx) s += `; the target gains ⟦a:${nm(d.fx) || d.fxName || "an Effect"}⟧${tiersT(d.tiers)}`; if (d.text) s += `; ${tiersT(d.tiers).trim() || "on any tier"}: ${d.text}`; }
      return `${s}.`;
    }
    case "move": return `${moveWords(r, `⟦a:${who}⟧`)}${r.sees ? `, while they see ⟦a:${who}⟧` : ""}${gc}.`;
    case "value": {
      if (r.stat === "attribute") {   // E2 (Chapter 8, Riled): "Mind and Appeal are 1 lower (times its value)"
        const n = Math.trunc(Number(r.val)) || 0, names = (r.attrs ?? []).map(a => T().attributes?.[a] ?? a);
        if (!names.length) return "Choose the Attributes below.";
        return `${andJoin(names)} ${names.length > 1 ? "are" : "is"} ${Math.abs(n)} ${n < 0 ? "lower" : "higher"}${r.byValue ? " (times its value)" : ""}, for everything ${names.length > 1 ? "they set" : "it sets"}${gc}${esc0}.`;
      }
      if (r.stat === "guard") return isNum(r.val) ? `Grants ⟦a:Guard ${r.val}⟧${gc}${esc0}.` : `Grants ⟦a:Guard⟧ equal to ${formulaWords(r.val)}${gc}${esc0}.`;
      if (r.stat === "uses") return `${cap(T().freqMore?.[r.freqWhich] ?? "")}${gc}${esc0}.`;
      if (r.stat === "rally") return `Each Rally Point heals ${formulaWords(r.rally)} more${r.rallyRange ? `, for this creature and its allies within ${r.rallyRange} squares` : ""}${gc}${esc0}.`;
      if (r.stat === "resist") {   // v0.0.325: a formula reads "Resist N Fire, N equal to the origin's Power Modifier"
        if (!r.rwSub) return "Choose a damage type below.";
        // v0.0.612 (Unburnt): limited to the damage of the bearer's own Actions with these traits
        const ownT = r.own?.on ? `, only against the damage of its own ${r.own.traits.length ? `[${trChips(r.own.traits).join(", ")}] ` : ""}Actions` : "";
        if (r.rw === "immune") return `Has ⟦a:Immune ${SUB(r.rwSub)}⟧${ownT}${gc}${esc0}.`;
        const w = r.rw === "weak" ? "Weak" : "Resist";
        return isNum(r.rwVal) ? `Has ⟦a:${w} ${r.rwVal} ${SUB(r.rwSub)}⟧${ownT}${gc}${esc0}.` : `Has ⟦a:${w} N ${SUB(r.rwSub)}⟧, N equal to ${formulaWords(r.rwVal)}${ownT}${gc}${esc0}.`;
      }
      const what = r.stat === "defense" ? (r.which === "all" ? "every Defense" : ({ armor: "Armor Defense", ward: "Ward Defense", steadiness: "Steadiness" }[r.which] ?? `Defense ${T().defenseKinds[r.which]}`)) : (r.stype === "all" ? "every Speed" : `${cap(r.stype)} Speed`);
      const amt = formulaWords(r.val), n = Number(r.val), sign = !isNum(r.val) || n >= 0 ? "+" : "";
      let s = r.mode === "set" ? `${cap(what)} becomes ${amt}` : r.mode === "inc" ? `${isNum(r.val) && n < 0 ? `Decrease ${what} by ${Math.abs(n)}` : `Increase ${what} by ${amt}`}`
        : isNum(r.val) ? `⟦o:${sign}${amt} ${r.name ? `${cap(r.name)} ` : ""}bonus⟧ to ${what}` : `⟦o:A ${r.name ? `${cap(r.name)} ` : ""}bonus⟧ to ${what} equal to ${formulaWords(r.val)}`;   // v0.0.325: a formula reads in words
      if (r.mode === "bonus" && isNum(r.val) && n < 0) s = `⟦b:${amt} ${r.name ? `${cap(r.name)} ` : ""}penalty⟧ to ${what}`;
      if (r.stat === "speed" && r.byValue) s += " (times its value)";
      if (r.stat === "speed" && r.min !== "") s += ` (minimum ${r.min})`;
      if (r.stat === "defense" && r.vs !== "any") s += ` against ${VS_WORD(r.vs, who)}`;
      if (r.stat === "defense" && r.tags.length) s += ` against ${orJoin(r.tags.map(cap))} creatures`;
      if (r.sees) s += `, while they see ⟦a:${who}⟧`;
      return `${s}${gc}${esc0}.`;
    }
    case "ap": {
      const amt = formulaWords(r.amount), n = Number(r.amount), neg = isNum(r.amount) && n < 0;
      const signed = `${!neg && isNum(r.amount) && n > 0 ? "+" : ""}${amt} AP`;
      const mark = neg ? `⟦b:${signed}⟧` : `⟦o:${signed}⟧`;
      let s = "";
      if (r.mode === "loseNow") s = `Loses ${r.byValue ? "its value in" : amt} AP immediately${r.carryToRegain ? " (any remainder reduces its next turn's AP)" : ""}; then it ends`;
      else if (r.mode === "regain") s = `Regains ${mark}${r.byValue ? " (times its value)" : ""} at the end of its turn${r.maxDelta ? " (changes Max AP)" : ""}${r.endAfterSpend ? "; ends after it spends AP" : ""}`;
      else s = `Starts each turn with ${mark}${r.byValue ? " (times its value)" : ""}${r.maxDelta ? " (changes Max AP)" : ""}`;
      return `${s}${gc}${esc0}.`;
    }
    case "moment": {
      const trig = MOMENT_TRIG(r, who);
      let act = "";
      if (r.do === "damage") {
        const p = r.pool || "B";
        act = `takes ⟦d:${POOL(p)}:${formulaWords(r.dmg)}${r.pool ? ` [${POOL(p)}]` : ""}⟧${r.sub ? ` ⟦s:${r.sub}⟧` : ""} damage`;
      } else if (r.do === "heal") act = `heals ${formulaWords(r.formula)}`;
      else if (r.do === "guard") act = `gains Guard equal to ${formulaWords(r.formula)}`;
      else if (r.do === "grantEffect") {
        const target = r.trigger === "onDamage" ? "that creature" : "it";
        act = `${target} gains ⟦a:${nm(r.fx) || r.fxName || "an Effect"}⟧`;
        if (r.trigger === "afterAction") {   // v0.0.612: a valued Effect's value, its cap, and "not when a release went into it"
          if (r.valMode === "increase") act += `, its value raised by ${r.val}`; else if (r.val > 1) act += ` ${r.val}`;
          if (r.valMax > 0) act += ` (at most ${r.valMax})`;
          if (r.notOnRelease) act += ", unless a release went into that Action";
        }
      } else if (r.do === "message") {
        act = `posts “${r.msg.text || "…"}” to ${r.msg.to === "all" ? "everyone" : "its owners and the GM"}`;
      } else if (r.do === "escalation") act = "once an encounter, its Escalation rises by 1";
      return `${trig}${gc}: ${act}${esc0}.`;
    }
    case "grant": {
      const name = nm(r.item) || r.itemName || (r.item ? (r.itemType === "action" ? "an Action" : "an Effect") : "");
      if (!name && !r.msg.on) return "Drop an Effect or an Action below.";
      const W = { lasts: "", turn: "At the start of each of its turns, ", enc: "At the start of each encounter, ", markDown: "When the creature it marked goes Down, ", damage: "" }[r.when] ?? "";
      let s = "";
      if (!name) s = `${W}it posts a message`;
      else if (r.itemType === "action") {
        if (r.amode === "has" && r.when === "lasts") s = `Has the Action ⟦a:${name}⟧ while this effect lasts`;
        else if (r.amode === "offers") s = `Offers ⟦a:${name}⟧ in the Situational tab while this effect lasts (an Action the creature has)`;
        else {
          s = `${W}${W ? "it can" : "Can"} use ⟦a:${name}⟧ ${r.uses === 1 ? "once" : `${r.uses} times`} for ${r.ap ? `${r.ap} AP` : "0 AP"}`;
          if (r.bbn) s += `, with ${r.bbk === "boons" ? `⟦o:${plural(r.bbn, "Boon")}⟧` : `⟦b:${plural(r.bbn, "Bane")}⟧`}`;
          if (r.distinct) s += ", a different creature each time";
          if (r.wait) s += " (waits on HUD)";
          for (const rd of r.riders) s += `; ${rd.crit ? "on a Critical" : (tiersT(rd.tiers).trim() || "on any tier")}, ${rd.does === "half" ? "the target's next damage is halved" : (rd.text || "…")}`;
        }
      } else {
        const label = `⟦a:${name}${r.valued ? ` ${r.val}` : ""}${r.src ? ` ${r.src} ${who}` : ""}⟧`;
        if (r.when === "damage") s = `When it deals ${r.pool === "any" ? "" : `⟦d:${POOL(r.pool)}:[${POOL(r.pool)}]⟧ `}${r.sub ? `⟦s:${r.sub}⟧ ` : ""}damage to ${r.tag ? `a creature with the Tag ${r.tag}` : "a creature"}, that creature gains ${label}`;
        else if (W) s = `${W}it gains ${label}`;
        else s = `Is ${label}`;
        if (r.valMode === "increase" && r.when === "lasts") s += " (raising the value it has)";
        if (r.valMode === "halfLevel") s += " (half its level, rounded up)";
      }
      if (r.msg.on && r.when !== "lasts") s += `; posts “${r.msg.text || "…"}” to ${r.msg.to === "all" ? "everyone" : "its owners and the GM"}`;
      return `${s}${gc}${esc0}.`;
    }
    case "modact": {
      let s = "";
      if (r.mode === "weaponProp") s = `${r.weapon === "fists" ? "Its Fists" : "Its weapons"} ${r.gl === "gains" ? "gain" : "don't have"} the property ⟦a:${T().removableProps?.[r.prop] ?? T().weaponTraits?.[r.prop] ?? r.prop}⟧`;
      else if (r.mode === "mastery") s = `Choose one weapon with the property ⟦a:${T().weaponTraits?.[r.mprop] ?? r.mprop}⟧: it starts at ${r.mval} Mastery`;
      else if (r.mode === "evadeMore") s = `Evade moves +${plural(r.squares, "square")}`;
      else if (r.mode === "apCost") s = `⟦a:${r.spec || basicLabel(r.targetBasic)}⟧${r.markKind ? ` (${r.markKind})` : ""} costs ${r.toAp} AP instead of ${r.fromAp} AP`;
      else if (r.mode === "basicLine") {
        const line = String(r.lineText ?? "").replace(/@[A-Za-z]+\[[^\]]*\]\{([^}]*)\}/g, "$1").replace(/@[A-Za-z]+\[([^\]]*)\]/g, "$1").replace(/\.+$/, "").trim();
        const bits = [line, r.againOf && !line ? `${r.againOf} a second time this round, against another target` : "", r.extraD ? `+${r.extraD}[D] on T${r.extraDTier}` : "", r.spendAp ? `spend ${r.spendAp} AP (1/${r.spendPer}) for +${r.spendDice || "dice"}` : ""].filter(Boolean);
        s = `Adds to ⟦a:${basicLabel(r.targetBasic)}⟧: ${bits.join("; ") || "…"}`;   // v0.0.614: its state is the gate's clause
      } else {
        const bits = [r.critical ? `Critical: ${r.critical}` : "", r.effects].filter(Boolean);
        s = `Modifies ⟦a:${r.spec || "matching Actions"}⟧${r.whenUse === "outOfTurn" ? " (out of turn)" : ""}: ${bits.join("; ") || "…"}`;
      }
      return `${s}${gc}${esc0}.`;
    }
    case "limit": {
      const parts = [];
      if (r.chosen) parts.push("Can't use what it names, chosen when it is applied: Reactions, a Frequency or a trait");
      if (r.noReactions === "all") parts.push("Can't use Reactions");
      else if (r.noReactions === "vsOrigin") parts.push(`Can't use Reactions triggered by ⟦a:${who}⟧`);
      if (r.blockActions.on) {
        const what = [...(r.blockActions.freqs ?? []).map(k => BLOCK_FREQS[k]), ...r.blockActions.traits.map(k => `[⟦t:${traitLabel(k)}⟧]`), ...r.blockActions.basic.map(k => `⟦a:${basicLabel(k)}⟧`)];
        const exc = r.blockActions.exceptBasic.length ? ` (except ${orJoin(r.blockActions.exceptBasic.map(k => `⟦a:${basicLabel(k)}⟧`))})` : "";
        parts.push(`Can't use ${what.length ? `${orJoin(what)} Actions` : "Actions"}${exc}`);
      }
      if (r.blockDrag) parts.push("Can't willingly move");
      if (r.moveDir) parts.push(moveWords({ dirm: r.moveDir, how: r.moveHow }, `⟦a:${who}⟧`));
      if (r.allTerrainDifficult) parts.push("All terrain is Difficult Terrain");
      if (r.passCreatures) parts.push("Can move through other creatures' spaces without Collision");
      if (r.noCreatureDt) parts.push("Moving through creatures' spaces is not Difficult Terrain");
      if (r.noConsumables) parts.push("Can't use consumables");
      // v0.0.734 (the Effects audit): v0.0.703's options had no sentence (their hover read "Does nothing yet")
      if (r.ignoreDifficultTerrain) parts.push("Ignores Difficult Terrain");
      if (r.noMoveReactions) parts.push("Its movement doesn't trigger enemies' Reactions");
      if (r.noActionReactions) parts.push("Its Actions don't trigger enemies' Reactions");
      if (!parts.length) return "Does nothing yet: switch on a limit below.";
      return `${parts.join("; ")}${r.sees ? `, while they see ⟦a:${who}⟧` : ""}${gc}${esc0}.`;
    }
    case "sense": {
      const parts = [];
      if (r.sight === "none") parts.push("Can't see (all creatures are Unsensed by sight)");
      else if (r.sight === "obscured") parts.push("All creatures are at least Obscured to its sight");
      if (r.perceiveShift) parts.push(`${WHO[r.shiftWho] || "Enemies"}${r.shiftExcludeOrigin ? ` (except ⟦a:${who}⟧)` : ""} perceive it ${r.perceiveShift > 0 ? "1 step better" : "1 step worse"}`);
      if (r.grant?.name) parts.push(`Has ⟦a:${r.grant.name}⟧ (${r.grant.range} sq.): perceives creatures as ${cap(r.grant.gives)}${r.grant.needs && r.grant.needs !== "none" ? ` (${String(SENSE_NEEDS[r.grant.needs]?.short ?? r.grant.needs).toLowerCase()})` : ""}`);   // v0.0.734
      if (r.light.on) parts.push(`Sheds Bright light in a ${r.light.bright} Emanation and Dim light ${r.light.dim} squares further`);
      if (!parts.length) return "Does nothing yet: switch on a sense or light setting below.";
      return `${parts.join("; ")}${gc}${esc0}.`;
    }
    case "core": return `${CORE_BEHAVIORS[r.behavior]?.sentence ?? "Core behavior."}${gc ? ` (${gc.slice(2)})` : ""}${esc0}`;
    case "weap":
      if (r.mode === "prop") return `${r.weapon === "fists" ? "Its Fists don't" : "Its weapons don't"} have the property ⟦a:${T().removableProps?.[r.prop] ?? r.prop}⟧${esc0}.`;
      return `Choose one weapon with the property ⟦a:${T().weaponTraits?.[r.mprop] ?? r.mprop}⟧: it starts at ${r.mval} Mastery${esc0}.`;
    case "esc": return `Once an encounter, when ${(T().escHookWhen?.[r.trig] ?? "").replace(/^An /, "an ").replace(/^The /, "the ").replace(" within N squares", Number(r.n) > 0 ? ` within ${r.n} squares` : "").replace(" N ", ` ${r.n} `)}: its Escalation rises by 1${esc0}.`;   // v0.0.409: 0 squares = any ally (Kindled Wrath)
    case "uses": return `${cap(T().freqMore?.[r.which] ?? "")}${esc0}.`;
    case "aura": {
      const sz = isNum(r.size) ? r.size.trim() : `(equal to ${formulaWords(r.size)})`;
      const x = insideSentences(r.inside, { ...ctx, selfName: "this creature", names: ctx.names });
      return `Aura ${sz}: ${x.join(" ") || "…"}${gc}${esc0}`.replace(/\.?$/, ".");
    }
    case "light": return `Sheds Bright light in a ${r.bright} Emanation and Dim light ${r.dim} squares further${esc0}.`;
    case "zone": return `A Zone (the placed area) for ${r.setting?.zoneWho === "enemies" ? "enemies" : r.setting?.zoneWho === "all" ? "everyone" : "allies"} inside it${r.setting?.fxUuid ? `: they carry ⟦a:${nm(r.setting.fxUuid) || "an Effect"}⟧` : ""}${String(r.setting?.zoneHeal ?? "").trim() ? `; they heal ${r.setting.zoneHeal} at the start of their turns` : ""}.`;
    case "bleed": { const b = r.setting ?? {}; return `At the end of each of its turns, it takes ⟦d:${b.dmgPool === "M" ? "R" : "V"}:${b.dmg || "1"}⟧${b.dmgSub ? ` ⟦s:${b.dmgSub}⟧` : ""} damage; Interact and a Save (DC ${b.bleedDc || 13}) end it.`; }
    case "builtin": return r.which === "noReactions" ? "Can't use Reactions." : "Loses its value in AP, now (the rest from its next turn's AP); then it ends.";
    case "raw": return `An older setting (${r.setting?.type ?? "?"}), kept as it was.`;
  }
  return "";
}
/** The plain text (the hover card, the list labels): the marks stripped. */
export const plainText = t => String(t ?? "").replace(/⟦h:([^⟧]+)⟧/g, "[$1]").replace(/⟦d:[VR]:([^⟧]+)⟧/g, "$1").replace(/⟦s:([^⟧]+)⟧/g, (m, s) => SUB(s)).replace(/⟦[a-z]:([^⟧]+)⟧/g, "$1").replace(/\s+/g, " ").trim();
/** The pane's colored sentence (HTML): Boons blue, Banes red, traits as chips, damage in its pool's color, the subtype in full in its color, names bold. */
export function sentenceHtml(t) {
  // the chips stand for the book's brackets: "[⟦t:Melee⟧, ⟦t:Strike⟧]" is two chips
  let h = esc(String(t ?? "").replace(/\[((?:⟦[tx]:[^⟧]+⟧(?:, )?)+)\]/g, (m, inner) => inner.replace(/⟧, ⟦/g, "⟧⟦")));
  h = h.replace(/⟦d:([VR]):([^⟧]+)⟧/g, (m, p, x) => `<span class="fr-d${p.toLowerCase()}">${x}</span>`)
    .replace(/⟦s:([^⟧]+)⟧/g, (m, s) => `<span class="fr-sub" style="color:${esc(SUB_INK[s]?.[1] ?? "inherit")}">${esc(SUB(s))}</span>`)
    .replace(/⟦o:([^⟧]+)⟧/g, '<span class="fr-bo">$1</span>').replace(/⟦b:([^⟧]+)⟧/g, '<span class="fr-bn">$1</span>')
    .replace(/⟦e:([^⟧]+)⟧/g, '<span class="fr-bo">$1</span>').replace(/⟦n:([^⟧]+)⟧/g, '<span class="fr-bn">$1</span>')
    .replace(/⟦t:([^⟧]+)⟧/g, (m, x) => `<span class="fr-chip g-${traitGroupByLabel(x)}">${x}</span>`).replace(/⟦x:([^⟧]+)⟧/g, '<span class="fr-chip no">$1</span>')
    .replace(/⟦h:([^⟧]+)⟧/g, '<span class="fr-bn">[$1]</span>').replace(/⟦a:([^⟧]+)⟧/g, "<b>$1</b>");
  return h;
}
const traitGroupByLabel = label => { for (const g of filterGroups()) for (const k of g.traits) if (traitLabel(k) === label) return g.key; return "keywords"; };

/** The list's short label: "1 Bane", "1 Boon, Empowered +1", "+1d6 Holy, +1d4 Psychic", "Has Beacon's Step", "Aura 2: Beacon's Ward". */
export function ruleLabel(rIn, ctx = {}) {
  const r = normRule(rIn), nm = u => ctx.names?.[u] || "";
  let t = "";
  switch (r.kind) {
    case "act": { const p = payload(r, false).map(plainText); if (r.dmg.on) p.push(...r.dmg.list.map(d => `+${formulaWords(d.dice).replace(/the origin's /g, "")}${d.sub ? ` ${SUB(d.sub)}` : ""}`)); t = p.join(", ") || "(empty)"; break; }
    case "grant": {
      const name = nm(r.item) || r.itemName;
      if (!name) { t = r.msg.on ? "Message" : "Grants (empty)"; break; }
      const w = { lasts: "", turn: "Each turn: ", enc: "Each encounter: ", damage: "On damage: ", markDown: "Mark Down: " }[r.when] ?? "";
      t = r.itemType === "action" ? `${w}${r.amode === "offers" ? "Offers " : r.amode === "has" && r.when === "lasts" ? "Has " : "use of "}${name}` : `${w}${name}${r.valued ? ` ${r.val}` : ""}`;
      break;
    }
    case "value":
      if (r.stat === "guard") t = `Guard ${formulaWords(r.val).replace(/the origin's /g, "")}`;
      else if (r.stat === "uses") t = r.freqWhich === "encounter" ? "Own Encounter Actions a second time" : "Own Round Actions twice per turn-cycle";
      else t = r.stat === "rally" ? "Rally Points heal more" : plainText(sentence(r, ctx)).replace(/\.$/, "").replace(/, while.*/, "").replace(/, only against the damage of its own (.*)$/, " (own $1)").replace(/^Has /, "");
      break;
    case "ap": {
      const n = Number(r.amount), sign = isNum(r.amount) && n > 0 ? "+" : "";
      t = r.mode === "loseNow" ? `Lose ${r.byValue ? "value in" : r.amount} AP now` : `${r.mode === "regain" ? "Regain" : "Turn start"} ${sign}${r.amount} AP${r.byValue ? " × value" : ""}`;
      break;
    }
    case "moment": {
      const tr = { turnStart: "Turn start", turnEnd: "Turn end", encStart: "Encounter", onDamage: "On damage", markDown: "Mark Down", allyState: "Ally Bloodied/Down", damagedDown: "Damaged Down", onReaction: "On Reaction", afterAction: "After an Action", enemyStrikeMiss: "Enemy Strike miss" }[r.trigger] ?? r.trigger;
      const up = r.trigger === "afterAction" && r.do === "grantEffect" ? (r.valMode === "increase" ? ` +${r.val}` : r.val > 1 ? ` ${r.val}` : "") : "";
      const act = r.do === "damage" ? `${r.dmg}${r.sub ? ` ${SUB(r.sub)}` : ""}` : r.do === "heal" ? `Heal ${r.formula}` : r.do === "guard" ? `Guard ${r.formula}` : r.do === "grantEffect" ? `${nm(r.fx) || r.fxName || "(empty)"}${up}` : r.do === "escalation" ? "Escalation +1" : "Message";
      t = `${tr}: ${act}`;
      break;
    }
    case "modact":
      if (r.mode === "weaponProp") t = `${r.weapon === "fists" ? "Fists" : "Weapons"} ${r.gl === "gains" ? "gain" : "lose"} ${T().removableProps?.[r.prop] ?? T().weaponTraits?.[r.prop] ?? r.prop}`;
      else if (r.mode === "mastery") t = `Starting Mastery ${r.mval}`;
      else if (r.mode === "evadeMore") t = `Evade +${plural(r.squares, "square")}`;
      else if (r.mode === "apCost") t = `${r.spec || basicLabel(r.targetBasic)} (${r.toAp} AP)`;
      else if (r.mode === "basicLine") t = `${basicLabel(r.targetBasic)}${lineState(r) ? ` (${TARGET_STATES[lineState(r)]})` : ""}`;
      else t = `Modify ${r.spec || "Action"}`;
      break;
    case "limit": {
      const bits = [];
      if (r.noReactions) bits.push(r.noReactions === "vsOrigin" ? "No Reactions vs origin" : "No Reactions");
      if (r.blockActions.on) bits.push("Blocks Actions");
      if (r.blockDrag) bits.push("Can't move");
      if (r.moveDir) bits.push(r.moveHow === "difficult" ? `${cap(r.moveDir)}: Difficult Terrain` : `Can't move ${r.moveDir}`);
      if (r.allTerrainDifficult) bits.push("All Difficult Terrain");
      if (r.ignoreDifficultTerrain) bits.push("Ignores Difficult Terrain");
      if (r.passCreatures) bits.push("Pass through creatures");
      if (r.noCreatureDt) bits.push("No creature DT");
      if (r.noConsumables) bits.push("No consumables");
      if (r.noMoveReactions) bits.push("No Move Reactions");
      if (r.noActionReactions) bits.push("No Action Reactions");
      t = bits.join(", ") || "(empty)";
      break;
    }
    case "sense": {
      const bits = [];
      if (r.sight === "none") bits.push("Blinded (no sight)");
      else if (r.sight === "obscured") bits.push("Sight Obscured");
      if (r.perceiveShift) bits.push(`Perceived ${r.perceiveShift > 0 ? "+1" : "-1"} step`);
      if (r.light.on) bits.push(`Light ${r.light.bright} / ${r.light.dim}`);
      if (r.grant?.name) bits.push(`${r.grant.name}${r.grant.range ? ` ${r.grant.range} sq` : ""}`);
      t = bits.join(", ") || "(empty)";
      break;
    }
    case "core": t = CORE_BEHAVIORS[r.behavior]?.label ?? r.behavior; break;
    case "esc": t = `Escalation +1: ${r.trig === "markDown" ? "mark Down" : "ally Bloodied / Down"}`; break;
    case "uses": t = r.which === "encounter" ? "Own Encounter Actions a second time" : "Own Round Actions twice per turn-cycle"; break;
    case "aura": {
      const carries = r.inside.carries.filter(c => c.on).map(c => nm(c.fx) || c.fxName || "(empty)");
      const bits = [...carries, r.inside.heal.on ? `heal ${r.inside.heal.formula}` : "", r.inside.guard.on ? `guard ${r.inside.guard.formula}` : "", r.inside.ht.on ? `HT ${r.inside.ht.list.map(d => `${d.dice}${d.sub ? ` ${SUB(d.sub)}` : ""}`).join(" + ")}` : "", r.inside.diff.on ? "Difficult" : ""].filter(Boolean);
      t = `Aura ${String(r.size).replace(/@origin\./g, "")}: ${bits.join(" + ") || "(empty)"}`;
      break;
    }
    case "weap": t = r.mode === "prop" ? `${r.weapon === "fists" ? "Fists" : "Weapons"} lose ${T().removableProps?.[r.prop] ?? r.prop}` : `Starting Mastery ${r.mval}`; break;
    case "light": t = `Light ${r.bright} / ${r.dim}`; break;
    case "move": t = r.how === "difficult" ? (r.dirm === "closer" ? "Closer: Difficult Terrain" : "Away: Difficult Terrain") : r.dirm === "closer" ? "Can't move closer" : "Can't move away"; break;
    case "zone": t = "Zone (old layout)"; break;
    case "bleed": t = `Lingering ${r.setting?.dmg ?? ""}`.trim(); break;
    case "builtin": t = r.which === "noReactions" ? "No Reactions" : "Loses its value in AP"; break;
    default: t = `Old setting: ${r.setting?.type ?? "?"}`;
  }
  return cap(t);
}
/** A part row's summary (On matching Rolls): "1 Boon", "Empowered +1", "+1d6 Holy, +1d4 Psychic", "Low cover and one range Bane", the note's title. */
export function partSummary(rIn, key) {
  const r = normRule(rIn);
  if (!r[key]?.on) return "off";
  const only = { ...r, bb: { ...r.bb, on: key === "bb" }, emp: { ...r.emp, on: key === "emp" }, ign: { ...r.ign, on: key === "ign" }, note: { ...r.note, on: key === "note" }, dmg: { ...r.dmg, on: false } };
  if (key === "dmg") return r.dmg.list.map(d => `+${formulaWords(d.dice).replace(/the origin's /g, "")}${d.sub ? ` ${SUB(d.sub)}` : ""}`).join(", ");
  if (key === "note") return r.note.title || "(no title)";
  const t = andJoin(payload(only, false).map(plainText));
  return (key === "ign" ? t.replace(/^ignore /, "") : t) || "(nothing yet)";
}

/* ------------------------------------------------------------------ Ends */
const SAVE_ATTR = { body: "Body", mind: "Mind", appeal: "Appeal", instinct: "Instinct", bodyinstinct: "Body / Instinct", mindappeal: "Mind / Appeal" };
const SAVE_WHEN = { eot: "end of turn", interact: "Interact", shakeOff: "Shake Off" };
const ORIGIN_STATE_W = { down: "goes Down", bloodied: "becomes Bloodied", strained: "becomes Strained" };
const an = w => (/^[AEIOU]/i.test(String(w).replace(/^\[/, "")) ? "an" : "a");
/** "a [Strike] Action", "an [Area] Action that is ...", "any Action". */
const leaves = f => (f?.all ?? []).length === 1 && f.all[0] === "__leave" && !(f.any ?? []).length;   // pack TALENTS-PT: "it ends when you leave your square" (Take Aim)
const actionOne = f => { if (leaves(f)) return "leaving its square"; const t = filterText(f); return t ? `${an(t)} ${t.replace(/ Actions\b/, " Action").replace(/^Actions that are/, "Action that is").replace(/^Actions, not/, "Action, not")}` : "any Action"; };
/** Each Ends row's summary: "1 round" / "EoT" / "EoE"; "Appeal, DC 13, end of turn"; the origin's name; "a [Strike] Action". */
export function endsSummaries(eIn, ctx = {}) {
  const e = normEnds(eIn);
  const dc = e.save.dc === "13" ? "DC 13" : e.save.dc === "origin" ? "the origin's DC" : `DC ${e.save.dcValue}`;
  const osStates = e.originState.states;
  const osText = e.originState.on ? (osStates.length === 1 && osStates[0] === "down" ? ORIGIN(ctx) : `${ORIGIN(ctx)} (${osStates.map(cap).join(" / ")})`) : "off";
  const out = {
    time: e.time.on ? (e.time.mode === "eot" ? "EoT" : e.time.mode === "encounter" ? "EoE" : e.time.mode === "fading" ? "Fading" : plural(e.time.rounds, "round")) : "off",   // v0.0.602: Fading   // v0.0.476 (Lucas: "EoE", never spelled out beside it)
    save: e.save.on ? `${SAVE_ATTR[e.save.attr]}, ${dc}, ${SAVE_WHEN[e.save.when] ?? "end of turn"}` : "off",
    down: osText,
    action: e.action.on ? actionOne(e.action.filter) : "off"
  };
  if (e.leave.on) out.leave = "leaves square";
  if (e.unthreatened.on) out.unthreatened = `not threatened by ${ORIGIN(ctx)}`;
  if (e.higherGuard.on) out.higherGuard = "higher Guard";
  return out;
}
/** "Lasts 1 round, or until an Appeal Save (DC 13) at the end of their turn ends it, or until Ogre Chieftain goes Down." Nothing ticked: "Lasts until removed." */
export function endsSentence(eIn, ctx = {}) {
  const e = normEnds(eIn), x = [];
  if (e.time.on) x.push(e.time.mode === "eot" ? "until the end of their turn" : e.time.mode === "encounter" ? "until EoE" : e.time.mode === "fading" ? "Fading (its value falls by 1 each round, ending at 0)" : plural(e.time.rounds, "round"));
  if (e.save.on) {
    const dc = e.save.dc === "13" ? "DC 13" : e.save.dc === "origin" ? "the origin's DC" : `DC ${e.save.dcValue}`;
    const save = e.save.attr.length > 8 ? `a Save with the better of ${SAVE_ATTR[e.save.attr]}` : `${an(SAVE_ATTR[e.save.attr])} ${SAVE_ATTR[e.save.attr]} Save`;
    const when = e.save.when === "eot" ? "at the end of their turn" : e.save.when === "shakeOff" ? "with Shake Off (1 AP)" : "with Interact (1 AP)";
    x.push(`until ${save} (${dc}) ${when} ends it`);
  }
  if (e.originState.on) x.push(`until ${ORIGIN(ctx)} ${orJoin(e.originState.states.map(s => ORIGIN_STATE_W[s] ?? s))}`);
  if (e.action.on) x.push(leaves(e.action.filter) ? "until they leave their square" : `until they use ${actionOne(e.action.filter)}`);
  if (e.leave.on) x.push("until they leave their square");
  if (e.unthreatened.on) x.push(`until ${ORIGIN(ctx)} no longer threatens them`);
  if (e.higherGuard.on) x.push("until they gain a higher Guard");
  if (!x.length) return "Lasts until removed.";
  return `Lasts ${x.join(", or ")}.`;
}

/* ------------------------------------------------------------------ v0.0.327 PACK ZONE: what an area does inside (Aura and Zone share it) */
// Five rows, each with its own Who (allies / enemies / everyone, judged from the origin's side: a neutral counts as an enemy) and "self" (the origin,
// or the Aura's creature: never its own ally, only through this switch). Repeatable carries[] synced bidirectionally with carry/carry2.
export const WHO = { allies: "Allies", enemies: "Enemies", all: "Everyone" };
const whoOk = w => (["allies", "enemies", "all"].includes(w) ? w : "allies");
const normCarryEntry = (c = {}, fallbackWho = "allies") => ({ on: !!c?.on, who: whoOk(c?.who ?? fallbackWho), self: !!c?.self, fx: String(c?.fx ?? ""), fxName: String(c?.fxName ?? "") });
export const insideDefault = (o = {}) => normInside(deepMerge({
  carry: { on: false, who: "allies", self: false, fx: "", fxName: "" },
  carry2: { on: false, who: "enemies", self: false, fx: "", fxName: "" },   // v0.0.351: a second Effect (Covering Fire: the enemies' Bane and the allies' Defense)
  heal: { on: false, who: "allies", self: true, formula: "1d4" },
  guard: { on: false, who: "allies", self: false, formula: "@origin.pow" },
  ht: { on: false, who: "all", self: false, entering: true, turn: true, movement: false, list: [{ dice: "1d6", pool: "B", sub: "" }], gives: { on: false, fx: "", fxName: "" } },
  diff: { on: false, who: "all", self: false }
}, o));
export function normInside(x0) {
  // v0.0.409 (pack F2, Consecrated Ground): guard, Guard at the start of each of their turns inside (its formula: @origin.pow)
  const raw = x0 ?? {};
  const x = deepMerge({ carry: {}, carry2: { who: "enemies" }, heal: {}, ht: { gives: {} }, diff: {}, guard: {} }, raw);
  for (const k of ["carry", "carry2", "heal", "ht", "diff", "guard"]) { x[k].on = !!x[k].on; x[k].self = !!x[k].self; }
  x.guard.who = whoOk(x.guard.who); x.guard.formula = String(x.guard.formula ?? "@origin.pow");
  x.heal.who = whoOk(x.heal.who); x.ht.who = ["allies", "enemies", "all"].includes(x.ht.who) ? x.ht.who : "all"; x.diff.who = ["allies", "enemies", "all"].includes(x.diff.who) ? x.diff.who : "all";
  x.heal.formula = String(x.heal.formula ?? "1d4");
  const rawList = Array.isArray(raw.ht?.list) ? raw.ht.list : (raw.ht?.note || raw.ht?.save ? [] : [{ dice: "1d6", pool: "B", sub: "" }]);
  x.ht.list = rawList.map(d => ({ dice: String(d.dice ?? "1"), pool: d.pool === "M" ? "M" : "B", sub: d.sub === "W" ? "W" : subOk(d.sub) }));
  if (raw.ht?.note) x.ht.note = String(raw.ht.note);
  if (raw.ht?.save) x.ht.save = raw.ht.save;
  if (raw.ht?.point) x.ht.point = raw.ht.point;
  if (raw.ht?.appearHandled) x.ht.appearHandled = true;
  x.ht.gives = { on: !!x.ht.gives?.on, fx: String(x.ht.gives?.fx ?? ""), fxName: String(x.ht.gives?.fxName ?? "") };
  for (const k of ["entering", "turn", "movement"]) x.ht[k] = !!x.ht[k];
  // Sync repeatable carries[] with carry (slot 0) and carry2 (slot 1)
  if (Array.isArray(raw.carries) && raw.carry === undefined && raw.carry2 === undefined) {
    const list = raw.carries.map((c, i) => normCarryEntry({ on: c?.on !== false, ...c }, i === 1 ? "enemies" : "allies"));
    x.carry = list[0] ? { ...list[0] } : normCarryEntry({}, "allies");
    x.carry2 = list[1] ? { ...list[1] } : normCarryEntry({}, "enemies");
    x.carries = list;
  } else {
    x.carry = normCarryEntry(x.carry, "allies");
    x.carry2 = normCarryEntry(x.carry2, "enemies");
    const extra = Array.isArray(raw.carries) ? raw.carries.slice(2).map(c => normCarryEntry({ on: c?.on !== false, ...c }, "allies")) : [];
    if (extra.length) x.carries = [{ ...x.carry }, { ...x.carry2 }, ...extra];
    else if (x.carry2.on || x.carry2.fx) x.carries = [{ ...x.carry }, { ...x.carry2 }];
    else if (x.carry.on || x.carry.fx) x.carries = [{ ...x.carry }];
    else x.carries = [];
  }
  return x;
}
export const insideActive = i => !!(i && ((i.carries ?? []).some(c => c?.on && c.fx) || (i.carry?.on && i.carry.fx) || (i.carry2?.on && i.carry2.fx) || i.heal?.on || i.ht?.on || i.diff?.on || i.guard?.on));
/** The patterns of a Hazard row: none ticked = Entering and Turn (Chapter 3). */
export const htPatterns = ht => { const l = ["entering", "turn", "movement"].filter(k => ht?.[k]); return l.length ? l : ["entering", "turn"]; };
const PAT = { entering: "Entering", turn: "Turn", movement: "Movement" };
/** The plain average of a dice formula ("1d4" 2.5, "2d6 + 1" 8), or null for anything else (a formula with names). */
export function diceAvg(f) {
  const s = String(f ?? "").replace(/\s+/g, "");
  if (!/^(\d*d\d+|\d+)([+-](\d*d\d+|\d+))*$/i.test(s)) return null;
  let t = 0;
  for (const m of s.matchAll(/([+-]?)(\d*)d(\d+)|([+-]?)(\d+)(?!d)/gi)) {
    if (m[3]) t += (m[1] === "-" ? -1 : 1) * (Number(m[2]) || 1) * (Number(m[3]) + 1) / 2;
    else if (m[5]) t += (m[4] === "-" ? -1 : 1) * Number(m[5]);
  }
  return Math.round(t * 10) / 10;
}
/** "Allies inside, and Nari," / "Creatures inside" (selfName: the origin's name, or "this creature" on an Aura). */
const whoInside = (row, selfName) => `${{ allies: "Allies", enemies: "Enemies", all: "Creatures" }[row.who]} inside${row.self ? `, and ${selfName},` : ""}`;
/** The rows' sentences (Aura and Zone). */
export function insideSentences(insideIn, ctx = {}) {
  const x = normInside(insideIn), me = ctx.selfName || ctx.originName || "the origin", nm = u => ctx.names?.[u] || "";
  const out = [];
  for (const c of x.carries) if (c.on) out.push(`${whoInside(c, me)} gain ⟦a:${nm(c.fx) || c.fxName || "…"}⟧.`);
  if (x.heal.on) out.push(`${whoInside(x.heal, me)} heal ${formulaWords(x.heal.formula)} at the start of each of their turns.`);
  if (x.ht.on) {
    const d = x.ht.list.filter(e => String(e.dice).trim()).map(e => `⟦d:${POOL(e.pool)}:${formulaWords(e.dice)} [${POOL(e.pool)}]⟧${e.sub ? ` ⟦s:${e.sub}⟧` : ""}`);
    const gives = x.ht.gives.on ? (nm(x.ht.gives.fx) || x.ht.gives.fxName) : "";
    const what = [d.length ? `take ${andJoin(d)} damage` : "", gives ? `gain ⟦a:${gives}⟧` : ""].filter(Boolean);
    out.push(`⟦h:HT: ${htPatterns(x.ht).map(k => PAT[k]).join(", ")}⟧ ${whoInside(x.ht, me)} ${andJoin(what) || "…"}.`);
  }
  if (x.diff.on) {
    const w = x.diff.who === "all" ? (x.diff.self ? "every creature" : `every creature but ${me}`) : `${x.diff.who}${x.diff.self ? ` and ${me}` : ""}`;
    out.push(`Its squares are Difficult Terrain for ${w}.`);
  }
  if (x.guard.on) out.push(`${whoInside(x.guard, me)} gain Guard equal to ${formulaWords(x.guard.formula)} at the start of each of their turns.`);
  return out;
}
/** A part row's summary: "Enemies · Consecrated", "Allies · 1d4 (avg 2.5) a turn", "Everyone · Entering, Turn · 1d8 Fire", "Enemies". */
export function insideSummary(insideIn, key, ctx = {}) {
  const x = normInside(insideIn), r = x[key];
  if (key === "carries") {
    const on = x.carries.filter(c => c.on);
    return on.length ? on.map(c => `${WHO[c.who]} · ${ctx.names?.[c.fx] || c.fxName || "(none dropped)"}`).join(" ; ") : "off";
  }
  if (!r?.on) return "off";
  const w = WHO[r.who];
  if (key === "carry" || key === "carry2") return `${w} · ${ctx.names?.[r.fx] || r.fxName || "(none dropped)"}`;
  if (key === "heal" || key === "guard") { const a = diceAvg(r.formula); return `${w} · ${r.formula}${a !== null ? ` (avg ${a})` : ""} a turn`; }
  if (key === "ht") return `${w} · ${htPatterns(r).map(k => PAT[k]).join(", ")} · ${r.list.map(d => `${d.dice}${d.sub ? ` ${SUB(d.sub)}` : ""}`).join(" + ")}`;
  return w;
}
/** Pure: does a row reach this creature? side: the origin's disposition; me: is it the origin (the Aura's creature) itself. A neutral counts as an enemy. */
export function rowReaches(row, { originDisposition = 1, disposition = 0, isOrigin = false } = {}) {
  if (!row?.on) return false;
  if (isOrigin) return !!row.self;
  const ally = Number(disposition) === Number(originDisposition);
  return row.who === "all" || (row.who === "allies" && ally) || (row.who === "enemies" && !ally);
}

/** A placed Zone's rows: its own (rows), or a v0.0.261 Zone's rules ([{ who, fxUuid, heal }]) read as rows. */
export function zoneRows(zone) {
  if (zone?.rows) return normInside(zone.rows);
  const carries = (zone?.rules ?? []).filter(r => r.fxUuid), carry = carries[0], carry2 = carries[1], heal = (zone?.rules ?? []).find(r => String(r.heal ?? "").trim());
  return normInside({ carry: carry ? { on: true, who: carry.who, self: false, fx: carry.fxUuid } : {}, carry2: carry2 ? { on: true, who: carry2.who, self: false, fx: carry2.fxUuid } : {}, heal: heal ? { on: true, who: heal.who, self: false, formula: heal.heal } : {} });
}
/** Hazard (Chapter 3): may this pattern hit now? Entering and Turn share the creature's turn-cycle limit (at: the last such hit [round, turn]); Movement has none. */
// v0.0.431 (Lucas, 2026-11-18, the book audit Q16: "HT should only trigger once per turn or round"): every pattern, Movement too, counts against the
//   one hit per turn-cycle (pattern is kept for the callers).
/** v0.0.619 (Lucas, 2026-12-03, on pt24-bg-back: "A"; the book, Chapter 3, "Once per turn-cycle, counted from the hit"): an [HT] area that affected
 *  a creature at (round r, turn t) can't affect it again until (r + 1, t), the same turn of the next round, whoever's turn it was. Was the
 *  creature's own turn-cycle (usage.mjs turnCycleBlocked, still the Round Frequency's), which let an area that appeared just before the creature's
 *  turn hit it again in that turn. A hit recorded after now (the round moved back) is stale. `own` is no longer read. Pure. */
export function htMayHit(pattern, at, { round, turn } = {}) {
  if (!at) return true;
  const [r, t] = at.map(n => Math.trunc(Number(n)) || 0), R = Math.trunc(Number(round)) || 0, T = Math.trunc(Number(turn)) || 0;
  if (r > R || (r === R && t > T)) return true;
  return R > r + 1 || (R === r + 1 && T >= t);
}
/** The areas a creature enters (now in, not before). */
export const entered = (before, now) => [...now].filter(k => !before.has(k));

/* ------------------------------------------------------------------ v0.0.327 PACK ZONE: the Zone (an effect placed on the map) */
export const zoneDefault = () => ({ src: "action", shape: "emanation", size: "2", inside: insideDefault({ carry: { on: true, who: "enemies" } }), show: true, outline: "", fill: "" });
export function normZone(z0) {
  const z = deepMerge(zoneDefault(), z0 ?? {});
  z.src = z.src === "here" ? "here" : "action"; z.shape = ["emanation", "burst", "line", "trail"].includes(z.shape) ? z.shape : "emanation"; z.size = String(z.size ?? "2") || "2";
  z.inside = normInside(z0?.inside ?? z.inside); z.show = z.show !== false;
  return z;
}
const SHAPE = { emanation: "Emanation", burst: "Burst", line: "Line", trail: "Trail" };   // v0.0.613 (book, Chapter 3, Trail; Sorcerer S32): a Trail
/** "2 Emanation", "2 / 3 Emanation" (the card's), "Line 4", "(equal to the origin's Power Modifier) Burst". action: { area } when "From the Action". */
export function zoneAreaText(zIn, action = null) {
  const z = normZone(zIn);
  if (z.src === "action" && action?.area) return action.area;
  if (z.shape === "trail") return "The Trail (the squares its origin left during its movement)";   // v0.0.613: its size is the movement's length
  const n = isNum(z.size) ? z.size.trim() : `(equal to ${formulaWords(z.size)})`;
  return z.shape === "line" ? `Line ${n}` : `${n} ${SHAPE[z.shape]}`;
}
/** The Zone's own sentences (the tip, the hover card on the map, the chips): "2 / 3 Emanation. Enemies inside gain Consecrated. Allies inside heal 1d4..." */
export function zoneSentence(zIn, ctx = {}) {
  const z = normZone(zIn);
  return [`${zoneAreaText(z, ctx.action)}.`, ...insideSentences(z.inside, ctx)].join(" ");
}
/** A Zone's Ends: Time (Rounds or This encounter, no EoT), Origin goes Down, Someone uses an Action ({ on, who: "origin" | "reach", ap }); no Save, no bearer's Action. */
export function zoneEndsSentence(eIn, ctx = {}) {
  const e = normEnds(eIn), x = [], o = ORIGIN(ctx);
  if (e.time.on) x.push(e.time.mode === "encounter" ? "until EoE" : plural(e.time.rounds, "round"));   // a Zone's Fading is Rounds (no value)
  if (e.originState.on) x.push(`until ${o} ${orJoin(e.originState.states.map(s => ORIGIN_STATE_W[s] ?? s))}`);
  if (e.someone.on) x.push(`until ${o}${e.someone.who === "reach" ? " (or a creature within Reach of it)" : ""} ends it with an Action (${e.someone.ap} AP)`);
  if (e.recast.on) x.push(`until ${o} places it again`);   // v0.0.604
  return x.length ? `Lasts ${x.join(", or ")}.` : "Lasts until removed.";
}
/** The squares of the preview (Set here): a grid of N x N around the center; Emanation N = (2N+1)² around a square; Burst N = squares whose center is within
 *  N of a corner (1 -> 4, 2 -> 12); Line N from the center to the right. Returns { n, cells: Set("x,y") } on a (2·k+1)² grid (k = 5). */
export function previewCells(shape, size, k = 5) {
  const n = Math.max(1, Math.min(k, Math.trunc(Number(size)) || 2)), cells = new Set(), N = 2 * k + 1;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let on = false;
    if (shape === "burst") { const dx = x + 0.5 - k, dy = y + 0.5 - k; on = Math.hypot(dx, dy) <= n + 1e-9; }
    else if (shape === "line") on = y === k && x > k && x <= k + n;
    else if (shape === "trail") on = (y === k && x >= k - 2 && x <= k) || (y === k - 1 && x > k && x <= k + 2);   // v0.0.613: a Trail, drawn as a walk
    else on = Math.max(Math.abs(x - k), Math.abs(y - k)) <= n;
    if (on) cells.add(`${x},${y}`);
  }
  return { n, cells, N };
}
/**
 * v0.0.327: lift the old Zone (the "zone" settings, or the legacy "Zone (old layout)" rules) into the effect's Zone: where "map", each setting's
 * who to its rows (a dropped Effect -> Carries an Effect; a heal -> Heals, "self" off as the old block); the rest of the rules stay. Idempotent.
 * sys: { rules, where, zone }. Returns { where, zone, rules, lifted }.
 */
export function liftZone(sys) {
  const rules = (sys?.rules ?? []).map(r => (typeof r?.toObject === "function" ? r.toObject() : r));
  const old = rules.filter(r => r?.kind === "zone");
  if (!old.length) return { where: sys?.where === "map" ? "map" : "creature", zone: normZone(sys?.zone), rules, lifted: false };
  const z = normZone(sys?.where === "map" ? sys.zone : { src: "action", inside: insideDefault() });
  for (const r of old) {
    const st = r.setting ?? {}, who = whoOk(st.zoneWho);
    if (st.fxUuid && !z.inside.carry.fx) z.inside.carry = { ...z.inside.carry, on: true, who, self: false, fx: st.fxUuid };
    else if (st.fxUuid && !z.inside.carry2?.fx && st.fxUuid !== z.inside.carry.fx) z.inside.carry2 = { ...(z.inside.carry2 ?? {}), on: true, who, self: false, fx: st.fxUuid };   // v0.0.351: the second one was dropped
    if (String(st.zoneHeal ?? "").trim() && !(sys?.where === "map" && z.inside.heal.on)) z.inside.heal = { ...z.inside.heal, on: true, who, self: false, formula: String(st.zoneHeal).trim() };
  }
  return { where: "map", zone: normZone(z), rules: rules.filter(r => r?.kind !== "zone"), lifted: true };
}

/* ------------------------------------------------------------------ the hover card */
/**
 * The hover card's text, built from the rules and Ends (plain, no colors). NEW: rules that share "While they see {origin}" with the same origin are
 * written once: "While they see Ogre Chieftain: 1 Bane on their Rolls and they can't willingly move closer to it."
 */
/** A rule that does nothing yet (a new one): left out of the hover card. */
export function isEmptyRule(rIn) {
  const r = normRule(rIn);
  if (r.kind === "act") return !payload(r).length;
  if (r.kind === "grant") return !(r.item || r.itemName || r.msg.on);
  if (r.kind === "value") return (r.stat === "resist" && !r.rwSub) || (r.stat === "guard" && !String(r.val ?? "").trim());
  if (r.kind === "aura") return !insideActive(r.inside);
  if (r.kind === "limit") return !(r.chosen || r.noReactions || r.blockActions.on || r.blockDrag || r.moveDir || r.allTerrainDifficult || r.ignoreDifficultTerrain || r.passCreatures || r.noCreatureDt || r.noConsumables || r.noMoveReactions || r.noActionReactions);
  if (r.kind === "sense") return !(r.sight || r.perceiveShift || r.light.on || r.grant?.name);
  if (r.kind === "moment") return r.do === "grantEffect" && !r.fx && !r.fxName;
  return r.kind === "raw";
}
export function hoverCardText(rulesIn, endsIn, ctx = {}) {
  const rules = (rulesIn ?? []).map(normRule).filter(r => !isEmptyRule(r));
  const groups = new Map(), out = [];
  for (const r of rules) {
    const mergeMove = r.kind === "move" || (r.kind === "limit" && r.moveDir && !r.noReactions && !r.blockActions.on && !r.blockDrag && !r.allTerrainDifficult && !r.passCreatures && !r.noCreatureDt && !r.noConsumables && !r.ignoreDifficultTerrain && !r.noMoveReactions && !r.noActionReactions);
    if (r.sees && (r.kind === "act" || mergeMove)) { const k = r.origin || ""; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); }
    else out.push(plainText(sentence(r, ctx)));
  }
  const g = [...groups.entries()].map(([k, rs]) => {
    const who = k ? (ctx.names?.[k] ?? ORIGIN(ctx)) : ORIGIN(ctx);
    if (rs.length === 1) return plainText(sentence(rs[0], ctx));
    const lite = rs.map(r => {
      if (r.kind === "move" || r.kind === "limit") {
        const mv = r.kind === "move" ? r : { dirm: r.moveDir, how: r.moveHow };
        return mv.how === "difficult" ? `${lowFirst(moveWords(mv, "it"))} for them` : `they ${lowFirst(moveWords(mv, "it"))}`;
      }
      return `${andJoin(payload(r).map(plainText))} on ${actScope(r, true)}${r.vs !== "any" ? `${r.dir === "by" ? " against " : " made by "}${plainText(VS_WORD(r.vs, who))}` : ""}${r.uses === "round" ? ", once a round" : ""}`;
    });
    return `While they see ${who}: ${andJoin(lite)}.`;
  });
  const body = [...g, ...out].filter(Boolean).join(" ");
  return `${body}${body ? " " : ""}${endsSentence(endsIn, ctx)}`.trim();
}

/* ------------------------------------------------------------------ spent rules (NEW: "Next one only") */
/** Rules that can be spent ("Next one only"); the others are passive. */
export const spendable = r => normRule(r).kind === "act" && normRule(r).uses === "next";
/** NEW: the effect ends when every spendable rule is spent (an effect with no spendable rule never ends this way). */
export const allSpent = (rules, spent = []) => { const s = (rules ?? []).filter(spendable); return s.length > 0 && s.every(r => (spent ?? []).includes(normRule(r).id)); };

/** NEW, the Movement limit (move.mjs): does a willing move from `before` to `after` squares away from the origin break it? */
/** v0.0.345: a Movement limit in words: "Can't willingly move closer to X" or "Moving closer to X is Difficult Terrain". */
const moveWords = (r, who) => (r.how === "difficult" ? `Moving ${r.dirm === "closer" ? "closer to" : "away from"} ${who} is Difficult Terrain` : `Can't willingly move ${r.dirm === "closer" ? "closer to" : "away from"} ${who}`);
const lowFirst = s => s.charAt(0).toLowerCase() + s.slice(1);
export const moveLimitBreaks = (dir, before, after) => (dir === "away" ? after > before : after < before);

/* ------------------------------------------------------------------ named bonuses (NEW, the book's Stacking) */
/**
 * The total of a value's bonuses: { name, n } each ("" = unnamed). Different names add; the same name keeps the highest; an unnamed bonus never adds to
 * another bonus, so the unnamed highest counts only when it beats the named ones together. Penalties (n < 0): the worst one counts, as before.
 */
export function bonusTotal(list = []) {
  const pos = list.filter(b => Number(b.n) > 0), neg = list.filter(b => Number(b.n) < 0);
  const named = new Map();
  let unnamed = 0;
  for (const b of pos) { const n = Math.trunc(Number(b.n)); if (b.name) named.set(b.name, Math.max(named.get(b.name) ?? 0, n)); else unnamed = Math.max(unnamed, n); }
  const namedSum = [...named.values()].reduce((a, n) => a + n, 0);
  return Math.max(unnamed, namedSum) + Math.min(0, ...neg.map(b => Math.trunc(Number(b.n))));
}
