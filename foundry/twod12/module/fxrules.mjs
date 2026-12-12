// v0.0.323 PACK EFFECT-SHEET (Lucas's design: foundry/mockups/effect-sheet-brief.md, the approved look effect-rules-mockups.html, "Prototype C").
// The pure model of the Details tab's rules: no Foundry here, the tests load it.
//   - the rule kinds, their defaults and a normalizer (numbers clamped, unknown traits dropped);
//   - the Action filter ("Has all of / Has one of / But not") in the book's notation;
//   - the sentences (the pane's colored one and the hover card's plain one), the list labels, the part summaries, the Ends sentence;
//   - formulas: numbers, + - * / x ÷, ( ), floor( ), ceil( ), dice, @origin.<name> and @target.<name>.
// A rule: { id, kind, ...its fields }. The view (fxsheet.mjs) draws them; the item sheet saves { rules, ends }; the runtime reads them (rulequery.mjs).
import { TWOD12 } from "./config.mjs";
import { SUBS as SUB_INK } from "./chatcards.mjs";
import { SENSE_NEEDS } from "./senseneeds.mjs";
import { REFERENCES, resolve, diceText, valuesOf } from "./formula.mjs";
import { toSlug, slugOf, FactSet, testWhen, causeOf, parseFact, slugLabel, termWords as factWords, whyWords } from "./facts.mjs";   // v0.0.746 (the Effect redesign, stage 2): compileWhen writes the dictionary's facts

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
/** Pack 1 (v0.0.605, Effects Unification): 10 canonical rule kinds across 4 menu groups (the legacy kinds were removed in the Effects cleanup). */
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
  core:   { title: "Core Engine Behavior", tile: "C", cls: "tk", group: "World & Core" }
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

/* ------------------------------------------------------------------ formulas (v0.0.739: read by formula.mjs, the one resolver) */
const REF_NAMES = { pow: "Power Modifier", wpn: "Arms Modifier", sig: "Signature Modifier", body: "Body", mind: "Mind", appeal: "Appeal", instinct: "Instinct", stage: "Stage" };
const refWord = k => REF_NAMES[k] ?? (REFERENCES[k] ? REFERENCES[k].label.replace(/\s*\(.*\)\s*$/, "") : k);
const CONTEXT_WORDS = { tier: "Tier", ap: "AP spent" };
/** "@origin.pow + 2" -> "the origin's Power Modifier + 2" (sentences); @self.k "its ...", @value "the value", @context.tier "the Tier". */
export const formulaWords = t => String(t ?? "").replace(/@(origin|target)\.(\w+)/g, (m, w, k) => `the ${w}'s ${refWord(k)}`).replace(/@self\.(\w+)/g, (m, k) => `its ${refWord(k)}`)
  .replace(/@value\b/g, "the value").replace(/@context\.(\w+)/g, (m, k) => `the ${CONTEXT_WORDS[k] ?? k}`).replace(/\*/g, "×").replace(/\//g, "÷");
/**
 * Check and evaluate a formula. vals: { origin: { pow, ... }, target: { ... }, self?, value?, context? }. dice: true keeps dice ("1d6 + 3" after the refs
 * are numbers). Returns { ok, value (a number, or the text with numbers when dice), error }. An invalid formula counts as 0. (formula.mjs resolve / diceText)
 */
export function evalFormula(text, vals = {}, { dice = false } = {}) {
  return dice ? diceText(text, vals) : resolve(text, vals ?? {}, { missing: "zero" });
}
const isNum = t => /^\s*[+-]?\d+\s*$/.test(String(t ?? ""));
/** The values a formula reads from a creature (@origin.x, @target.x): every name of the table (formula.mjs REFERENCES), 0 where it has none. */
export function refValues(actor) {
  const v = valuesOf(actor);
  for (const k of Object.keys(v)) if (!Number.isFinite(v[k])) v[k] = 0;
  return v;
}

/* ------------------------------------------------------------------ shared "When it works" gate & lifecycle */
export const GATE_STATES = { "": "Any state", bloodied: "Bloodied", strained: "Strained" };
export const GATE_TURN_MOVES = { "": "Any turn state", movedSinceStrike: "Moved since last Strike this turn", stayedThisTurn: "Hasn't left square this turn" };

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
    return normRule({ ...r, chosen: false, noReactions: k === "reactions" ? "all" : "", blockActions: b });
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
/* ------------------------------------------------------------------ facts and one predicate (v0.0.740, the engine: Stage 4) */
// A gate is tested against the bearer's facts: { has: Set<string>, num: Map<string, number> } (rulequery.mjs factsOf). The facts:
// self:state:bloodied|strained, self:cond:<status id>, self:effect:<name, lowercase>, self:core:<behavior>, self:sees:origin, self:turn:movedSinceStrike,
// self:turn:stayed, target:state:bloodied|strained, target:cond:<status id>, action:trait:<key>, action:basic:<key>, and the rule's own Effect's
// context (v0.0.742: context:tier:<n>, context:ap:<n>, context:trait:<key>; contextFacts); num: esc.
// A term (gate.when holds a list of them, all must hold): a fact, { not: term }, { any: [terms] }, { all: [terms] }, { gte|lte|eq: [num fact, n] }.
export const FACT_SEES = "self:sees:origin";
/**
 * v0.0.742 (the Effects engine, Stage 6): an applied Effect's context (flags.twod12.context, effects.mjs createEffect: the Action, its Tier and AP
 * and traits that gave it) as facts its own rules' `when` can name: context:tier:<n> (1 to 3), context:ap:<n>, context:trait:<key>. Pure.
 */
export function contextFacts(c) {
  if (!c || typeof c !== "object") return [];
  const out = [], tier = Math.trunc(Number(c.tier)), ap = c.ap === null || c.ap === undefined || c.ap === "" ? NaN : Math.trunc(Number(c.ap));
  if (tier > 0) out.push(`context:tier:${tier}`);
  if (Number.isFinite(ap)) out.push(`context:ap:${ap}`);
  for (const t of Array.isArray(c.traits) ? c.traits : []) if (t) out.push(`context:trait:${String(t).toLowerCase()}`);
  return out;
}
const NUM_OPS = ["gte", "lte", "eq"];
/** A gate term as stored, or null when it can't be read (a fact is "a:b" or "a:b:c"; a status id or an effect name is lowercase). */
export function normTerm(t) {
  if (typeof t === "string") { const s = t.trim(); return /^[a-z]+:[A-Za-z]+(:[^:]+)?$/.test(s) ? s : null; }
  if (!t || typeof t !== "object" || Array.isArray(t)) return null;
  if ("not" in t) { const n = normTerm(t.not); return n ? { not: n } : null; }
  for (const k of ["any", "all"]) if (Array.isArray(t[k])) { const l = t[k].map(normTerm).filter(Boolean); return l.length ? { [k]: l } : null; }
  for (const op of NUM_OPS) if (Array.isArray(t[op])) { const [f, n] = t[op]; const k = String(f ?? "").trim().toLowerCase(); return k && Number.isFinite(Number(n)) ? { [op]: [k, Number(n)] } : null; }
  return null;
}
export const normWhen = list => (Array.isArray(list) ? list.map(normTerm).filter(Boolean) : []);
/** Does a term hold for these facts? A term that can't be read holds never. */
export function predTest(term, facts) {
  if (typeof term === "string") return !!facts?.has?.has?.(term);
  if (!term || typeof term !== "object") return false;
  if (Array.isArray(term)) return term.every(t => predTest(t, facts));
  if ("not" in term) return !predTest(term.not, facts);
  if (Array.isArray(term.any)) return term.any.some(t => predTest(t, facts));
  if (Array.isArray(term.all)) return term.all.every(t => predTest(t, facts));
  for (const op of NUM_OPS) if (Array.isArray(term[op])) {
    const v = Number(facts?.num?.get?.(term[op][0])) || 0, n = Number(term[op][1]) || 0;
    return op === "gte" ? v >= n : op === "lte" ? v <= n : v === n;
  }
  return false;
}
/** The facts of a gate context written the old way ({ escalation, seesOrigin, selfBloodied, ..., statuses, effectNames }). */
export function factsFromCtx(ctx = {}) {
  const has = new Set(), num = new Map([["esc", Number(ctx.escalation) || 0]]);
  const on = (k, f) => { if (ctx[k]) has.add(f); };
  if (ctx.seesOrigin !== false) has.add(FACT_SEES);
  on("selfBloodied", "self:state:bloodied"); on("selfStrained", "self:state:strained");
  on("targetBloodied", "target:state:bloodied"); on("targetStrained", "target:state:strained");
  on("movedSinceStrike", "self:turn:movedSinceStrike"); on("stayedThisTurn", "self:turn:stayed");
  for (const s of ctx.statuses ?? []) has.add(`self:cond:${String(s).toLowerCase()}`);
  for (const n of ctx.effectNames ?? []) has.add(`self:effect:${String(n).toLowerCase()}`);
  return { has, num };
}
/** The facts a gate reads from a context: its own (rulequery.mjs factsOf) or built from the old keys; seesOrigin (per rule) always wins. */
function factsFor(ctx = {}) {
  const f = ctx?.has instanceof Set ? ctx : factsFromCtx(ctx), sees = ctx?.seesOrigin !== false;
  if (f.has.has(FACT_SEES) === sees) return f;
  const has = new Set(f.has); if (sees) has.add(FACT_SEES); else has.delete(FACT_SEES);
  return { has, num: f.num };
}
const condLabel = id => {
  const s = (globalThis.CONFIG?.statusEffects ?? []).find(x => x.id === id);
  const n = s?.name ?? s?.label;
  return n && !/^[A-Z_]+\./.test(n) ? n : String(id).split(/[-_ ]/).map(cap).join("-");
};
/** The words of each fact a `when` term names: why (it fails), sum (the gate's short summary), clause (the hover card), each with its negation. */
const W = (why, whyNot, sum, sumNot, clause, clauseNot) => ({ why, whyNot, sum, sumNot, clause, clauseNot });
export const FACT_WORDS = {
  "self:cond": W(x => `it works while you have ${x}`, x => `it doesn't work while you have ${x}`, x => `has ${x}`, x => `not ${x}`, x => `while they have ${x}`, x => `while they don't have ${x}`),
  "self:effect": W(x => `it works while you have ${x}`, x => `it doesn't work while you have ${x}`, x => `has ${x}`, x => `not ${x}`, x => `while they have ${x}`, x => `while they don't have ${x}`),
  "self:state": W(x => `it works while you are ${x}`, x => `it doesn't work while you are ${x}`, x => `while ${x}`, x => `not ${x}`, x => `while ${x}`, x => `while not ${x}`),
  "self:core": W(x => `it works while you have ${x}`, x => `it doesn't work while you have ${x}`, x => `has ${x}`, x => `not ${x}`, x => `while they have ${x}`, x => `while they don't have ${x}`),
  "self:sees": W(() => "you don't see its origin now", () => "you see its origin now", () => "sees origin", () => "doesn't see origin", () => "while they see its origin", () => "while they don't see its origin"),
  "self:turn": W(x => (x === "stayed" ? "you left your square this turn" : "you haven't moved since your last Strike this turn"),
    x => (x === "stayed" ? "you haven't left your square this turn" : "you moved since your last Strike this turn"),
    x => (x === "stayed" ? "stayed in square" : "moved since Strike"), x => (x === "stayed" ? "left square" : "no move since Strike"),
    x => (x === "stayed" ? "while they haven't left their square this turn" : "after moving since their last Strike this turn"),
    x => (x === "stayed" ? "once they have left their square this turn" : "while they haven't moved since their last Strike this turn")),
  "target:state": W(x => `the target isn't ${x}`, x => `the target is ${x}`, x => `vs ${x}`, x => `vs not ${x}`, x => `against a ${x} target`, x => `against a target that isn't ${x}`),
  "target:cond": W(x => `the target doesn't have ${x}`, x => `the target has ${x}`, x => `target has ${x}`, x => `target not ${x}`, x => `against a target with ${x}`, x => `against a target without ${x}`),
  "action:trait": W(x => `it works only with a [${x}] Action`, x => `it doesn't work with a [${x}] Action`, x => `[${x}] only`, x => `not [${x}]`, x => `on a [${x}] Action`, x => `on an Action that isn't [${x}]`),
  "context:tier": W(x => `it works only from a Tier ${x}`, x => `it doesn't work from a Tier ${x}`, x => `Tier ${x}`, x => `not Tier ${x}`, x => `when its Action got a Tier ${x}`, x => `when its Action didn't get a Tier ${x}`),
  "context:ap": W(x => `it works only from the ${x} AP Version`, x => `it doesn't work from the ${x} AP Version`, x => `${x} AP`, x => `not ${x} AP`, x => `when its Action was used for ${x} AP`, x => `when its Action wasn't used for ${x} AP`),
  "context:trait": W(x => `it works only from a [${x}] Action`, x => `it doesn't work from a [${x}] Action`, x => `from [${x}]`, x => `not from [${x}]`, x => `when a [${x}] Action gave it`, x => `when an Action that isn't [${x}] gave it`),
  "action:basic": W(x => `it works only with ${x}`, x => `it doesn't work with ${x}`, x => `${x} only`, x => `not ${x}`, x => `on ${x}`, x => `on any Action but ${x}`)
};
const NUM_WORDS = { esc: "Escalation" };
const factName = (pre, x) => (pre === "self:turn" || pre === "self:sees" ? x : pre.endsWith(":cond") ? condLabel(x) : pre === "self:core" ? (CORE_BEHAVIORS[x]?.label ?? x) : pre === "action:trait" || pre === "context:trait" ? (T().traits?.[x] ?? cap(x))
  : pre === "action:basic" ? basicLabel(x) : pre === "self:effect" ? x.split(" ").map(cap).join(" ") : cap(x));
/** The words of one term: mode "why" (it fails; facts given), "sum" or "clause". */
export function termWords(term, mode = "why", facts = null) {
  const neg = typeof term === "object" && term && "not" in term && typeof term.not === "string";
  const f = neg ? term.not : term;
  if (typeof f === "string") {
    const i = f.lastIndexOf(":"), pre = f.slice(0, i), x = f.slice(i + 1), w = FACT_WORDS[pre];
    if (!w) return mode === "why" ? `it needs ${neg ? "not " : ""}${f}` : `${neg ? "not " : ""}${f}`;
    return w[`${mode}${neg ? "Not" : ""}`](factName(pre, x));
  }
  if (!f || typeof f !== "object") return "";
  for (const op of NUM_OPS) if (Array.isArray(f[op])) {
    const [k, n] = f[op], nm = NUM_WORDS[k] ?? k, at = op === "gte" ? `${n} or more` : op === "lte" ? `${n} or less` : `${n}`;
    if (mode === "why") return `your ${nm} is ${Number(facts?.num?.get?.(k)) || 0} (it works at ${at})`;
    return mode === "sum" ? `${nm === "Escalation" ? "Esc" : nm} ${op === "gte" ? `${n}+` : op === "lte" ? `${n}-` : n}` : `while ${nm} is ${at}`;
  }
  if (Array.isArray(f.any)) return mode === "why" ? `it needs one of: ${f.any.map(t => termWords(t, "sum")).join("; ")}` : (mode === "sum" ? f.any.map(t => termWords(t, "sum")).join(" or ") : orJoin(f.any.map(t => termWords(t, "clause"))));
  if (Array.isArray(f.all)) {
    if (mode === "why") { const bad = f.all.find(t => !predTest(t, facts)); return bad ? termWords(bad, "why", facts) : ""; }
    return mode === "sum" ? f.all.map(t => termWords(t, "sum")).join(" · ") : andJoin(f.all.map(t => termWords(t, "clause")));
  }
  if ("not" in f) return mode === "why" ? `it doesn't work ${termWords(f.not, "clause")}` : `not (${termWords(f.not, mode)})`;
  return "";
}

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
  const turnMove = ["", "movedSinceStrike", "stayedThisTurn"].includes(src.turnMove) ? src.turnMove : "";
  const hasCond = String(src.hasCond ?? "").trim();
  const lacksCond = String(src.lacksCond ?? "").trim();
  const when = normWhen(src.when);   // v0.0.740: more terms, all must hold (facts and one predicate)
  const out = { minEsc, sees, origin, selfState, targetState, turnMove, hasCond, lacksCond, when };
  // v0.0.746: the terms normWhen drops (it can't read them) are kept aside, so compileWhen closes the rule (4.6 row 10) instead of opening it
  const bad = Array.isArray(src.when) ? src.when.filter(t => !normTerm(t)) : [];
  if (bad.length) DROPPED.set(out, bad);
  return out;
}
export const hasGate = gIn => {
  const g = normGate(gIn);
  return !!(g.minEsc || g.sees || g.selfState || g.targetState || g.turnMove || g.hasCond || g.lacksCond || g.when.length);
};
export function gateSummary(gIn, ctx = {}) {
  const g = normGate(gIn), bits = [];
  if (g.minEsc) bits.push(`Esc ${g.minEsc}+`);
  if (g.sees) bits.push(`sees ${g.origin ? (ctx.names?.[g.origin] ?? ORIGIN(ctx)) : ORIGIN(ctx)}`);
  if (g.selfState) bits.push(`while ${cap(g.selfState)}`);
  if (g.targetState) bits.push(`vs ${TARGET_STATES[g.targetState] ?? cap(g.targetState)}`);
  if (g.turnMove) bits.push({ movedSinceStrike: "moved since Strike", stayedThisTurn: "stayed in square" }[g.turnMove]);
  if (g.hasCond) bits.push(`has ${g.hasCond}`);
  if (g.lacksCond) bits.push(`not ${g.lacksCond}`);
  for (const t of g.when) bits.push(termWords(t, "sum"));
  return bits.join(" · ") || "Always";
}
export function gateClause(gIn, ctx = {}) {
  const g = normGate(gIn), parts = [];
  if (g.selfState) parts.push(`while ${cap(g.selfState)}`);
  if (g.targetState) parts.push(TARGET_CLAUSE[g.targetState] ?? `against a ${cap(g.targetState)} target`);
  if (g.turnMove === "movedSinceStrike") parts.push("after moving since their last Strike this turn");
  else if (g.turnMove === "stayedThisTurn") parts.push("while they haven't left their square this turn");
  if (g.hasCond) parts.push(`while they have ${g.hasCond}`);
  if (g.lacksCond) parts.push(`while they don't have ${g.lacksCond}`);
  for (const t of g.when) parts.push(termWords(t, "clause"));
  return parts.length ? `, ${andJoin(parts)}` : "";
}
/**
 * v0.0.740 (the engine, Stage 4): a gate compiled to its tests, in the order they are checked: the typed fields first (today's order and words), then
 * each `when` term. Each: { test(facts), why(facts, ctx) }; ctx gives originName and targetAsLine (a Basic Action line's Target state is the card
 * line it writes, not a test: v0.0.614).
 */
export function gateTerms(gIn, r = {}) {
  const g = normGate(gIn, r), out = [], esc = f => Number(f.num?.get?.("esc")) || 0;
  const add = (test, why) => out.push({ test, why });
  if (g.minEsc > 0) add(f => esc(f) >= g.minEsc, f => `your Escalation is ${esc(f)} (it works at ${g.minEsc} or more)`);
  if (g.sees) add(f => f.has.has(FACT_SEES), (f, ctx) => `you don't see ${ctx?.originName || "its origin"} now`);
  if (g.selfState === "bloodied") add(f => f.has.has("self:state:bloodied"), () => "it works while you are Bloodied");
  if (g.selfState === "strained") add(f => f.has.has("self:state:strained"), () => "it works while you are Strained");
  const line = ctx => !!ctx?.targetAsLine, tb = f => f.has.has("target:state:bloodied"), ts = f => f.has.has("target:state:strained");
  if (/^bloodied/.test(g.targetState)) add((f, ctx) => line(ctx) || tb(f), () => "the target isn't Bloodied");
  if (/^strained/.test(g.targetState)) add((f, ctx) => line(ctx) || ts(f), () => "the target isn't Strained");
  if (/^either/.test(g.targetState)) add((f, ctx) => line(ctx) || tb(f) || ts(f), () => "the target isn't Bloodied or Strained");
  if (g.turnMove === "movedSinceStrike") add(f => f.has.has("self:turn:movedSinceStrike"), () => "you haven't moved since your last Strike this turn");
  if (g.turnMove === "stayedThisTurn") add(f => f.has.has("self:turn:stayed"), () => "you left your square this turn");
  // has / lacks a Condition: its status, or an applied effect whose name starts with it ("Rimebrand" matches "Rimebrand (2)")
  const hasC = (f, nm) => {
    const k = nm.toLowerCase();
    if (f.has.has(`self:cond:${k}`)) return true;
    for (const x of f.has) if (x.startsWith(`self:effect:${k}`)) return true;
    return false;
  };
  if (g.hasCond) add(f => hasC(f, g.hasCond), () => `it works while you have ${g.hasCond}`);
  if (g.lacksCond) add(f => !hasC(f, g.lacksCond), () => `it doesn't work while you have ${g.lacksCond}`);
  for (const t of g.when) add(f => predTest(t, f), f => termWords(t, "why", f));
  return out;
}
/**
 * v0.0.649 (the roll dialog, option D, step 5; Lucas, 2026-12-04: "All default, go", the form approved): why a rule's gate is closed now, in words, or
 * "" when it works. ruleActive is its negation, so the two can't drift. ctx: the bearer's facts (rulequery.mjs factsOf) or the old keys
 * ({ escalation, seesOrigin, selfBloodied, selfStrained, targetBloodied, targetStrained, movedSinceStrike, stayedThisTurn, statuses, effectNames }),
 * plus targetAsLine and originName (the creature the rule's "sees" names) for the words.
 */
export function gateWhyNot(ruleIn, ctx = {}) {
  const r = ruleIn?.gate ? ruleIn : normRule(ruleIn), f = factsFor(ctx);
  for (const t of gateTerms(r.gate, r)) if (!t.test(f, ctx)) return t.why(f, ctx);
  return "";
}
export const ruleActive = (ruleIn, ctx = {}) => !gateWhyNot(ruleIn, ctx);

/* ------------------------------------------------------------------ compileWhen (v0.0.746, the Effect redesign, stage 2) */
// Today's stored fields as the dictionary's terms (final-spec.md section 3; the 2.3 grammar), cached by the rule object. Stage 5 stores `when` and
// deletes this. Each part is kept apart (the readers of stage 3 test the part they read: the gate when a rule is asked, the filter at a roll...):
// { gate, filter, from, attrs, vs, own, minAp, block, reactions, when, off }. A term the dictionary has no fact for is { invalid, why }: its rule is off.
const DROPPED = new WeakMap();
const ATTRS = () => T().attributes ?? {};
const bad = (raw, why) => ({ invalid: raw, why });
/** One old filter trait as a term (a roll marker, a weapon property, an Action trait). */
export function traitTerm(k, { asAction = false } = {}) {
  const s = String(k ?? "");
  if (s === "__save") return "roll:save";
  if (s === "__check") return "roll:check";
  if (s.startsWith("__skill:")) return `roll:skill:${toSlug("skill", s.slice(8))}`;
  if (s.startsWith("__name:")) return `action:name:${slugOf(s.slice(7))}`;
  if (s === "__light") return "weapon:property:light";
  if (s === "__twohanded") return "weapon:property:two-handed";
  if (s in ATTRS() && !asAction) return `roll:attribute:${toSlug("attribute", s)}`;   // an Action's use has no roll: its Body trait is an Action trait
  if (s in (T().actionTraits ?? {})) return `action:trait:${toSlug("trait", s)}`;
  if (s in (T().weaponTraits ?? {})) return `weapon:property:${toSlug("property", s)}`;
  return bad(s, `the dictionary has no fact for "${traitLabel(s)}"`);
}
/** A Basic Action's key or an Action's name as its `action:name:` slug. */
export const nameTerm = k => `action:name:${k in (globalThis.__basicKeys ??= null ?? {}) ? "" : ""}${basicSlug(k)}`;
function basicSlug(k) { const s = toSlug("name", k); return s; }
const orOf = list => (list.length === 1 ? list[0] : { or: list });
const notOf = t => (t && typeof t === "object" && Array.isArray(t.or) ? { not: t } : t && typeof t === "object" && t.not !== undefined ? t.not : { not: t });
/** A filter { all, any, not, basic } as terms (every listed key; all wins over any, any over not: normFilter). */
export function filterTerms(f, o = {}) {
  const { all, any, not, basic } = normFilter(f ?? {}), out = [], tt = k => traitTerm(k, o);
  if (basic) out.push(`action:name:${basicSlug(basic)}`);
  for (const k of all) out.push(tt(k));
  if (any.length) out.push(orOf(any.map(tt)));
  for (const k of not) out.push(notOf(tt(k)));
  return out;
}
/** An old `gate.when` term (v0.0.740's facts) as the dictionary's. */
export function oldTermToNew(t, inOr = false) {
  if (typeof t === "string") {
    const [a, b, ...rest] = t.split(":"), c = rest.join(":");
    const key = `${a}:${b}`;
    if (key === "self:state" || key === "target:state") return ["bloodied", "strained"].includes(c) ? `${a}:${c}` : bad(t, `"${t}" isn't a state`);
    if (key === "self:cond" || key === "target:cond") return `${a}:condition:${toSlug("condition", c)}`;
    if (key === "self:effect") return `self:effect:${slugOf(c)}`;
    if (t === "self:sees:origin") return t;
    if (t === "self:turn:movedSinceStrike") return "self:moved-since-strike";
    if (t === "self:turn:stayed") return { not: "self:left-square" };
    if (key === "action:trait") return traitTerm(c);
    if (key === "action:basic") return `action:name:${basicSlug(c)}`;
    if (key === "context:tier" || key === "context:ap") return { equals: [`cause:${b}`, Number(c)] };
    if (key === "context:trait") return `cause:trait:${toSlug("trait", c) || slugOf(c)}`;
    return bad(t, `the dictionary has no fact for "${t}"`);
  }
  if (!t || typeof t !== "object") return bad(t, "a term that can't be read");
  if ("not" in t) { const n = oldTermToNew(t.not); return n && typeof n === "object" && n.and ? { or: n.and.map(notOf) } : notOf(n); }
  if (Array.isArray(t.any)) return orOf(t.any.map(x => oldTermToNew(x, true)));
  if (Array.isArray(t.all)) { const l = t.all.map(x => oldTermToNew(x)); return l.length === 1 ? l[0] : inOr ? { and: l } : { and: l }; }
  for (const [o, n] of [["gte", "atLeast"], ["lte", "atMost"], ["eq", "equals"]]) if (Array.isArray(t[o])) {
    const [k, v] = t[o];
    if (k === "esc") return { [n]: ["self:escalation", Number(v)] };
    return bad(t, `the dictionary has no number "${k}"`);
  }
  return bad(t, "a term that can't be read");
}
/** Flatten a list's top-level `and`s (a list is already and). */
const flat = l => l.flatMap(t => (t && typeof t === "object" && Array.isArray(t.and) ? t.and : [t]));
/** A gate's typed fields and its `when` as terms (asLine: a Basic Action line's Target state is its card line, not a test: v0.0.614). */
export function gateToTerms(gIn, r = {}, { asLine = false } = {}) {
  const g = gIn && "when" in gIn && Array.isArray(gIn.when) && "minEsc" in gIn ? gIn : normGate(gIn, r), out = [];
  if (g.minEsc > 0) out.push({ atLeast: ["self:escalation", g.minEsc] });
  if (g.sees) out.push("self:sees:origin");
  if (g.selfState) out.push(`self:${g.selfState}`);
  if (g.targetState && !asLine) {
    if (/^bloodied/.test(g.targetState)) out.push("target:bloodied");
    else if (/^strained/.test(g.targetState)) out.push("target:strained");
    else if (/^either/.test(g.targetState)) out.push({ or: ["target:bloodied", "target:strained"] });
  }
  if (g.turnMove === "movedSinceStrike") out.push("self:moved-since-strike");
  if (g.turnMove === "stayedThisTurn") out.push({ not: "self:left-square" });
  // has / lacks a Condition: its status, or an applied Effect whose name starts with it (3.15: the effect's base name)
  const cond = nm => { const s = slugOf(nm), c = toSlug("condition", toKeyOfCondition(s)); return c && isCondition(s) ? { or: [`self:condition:${c}`, `self:effect:${s}`] } : `self:effect:${s}`; };
  if (g.hasCond) out.push(cond(g.hasCond));
  if (g.lacksCond) out.push(notOf(cond(g.lacksCond)));
  out.push(...flat(g.when.map(t => oldTermToNew(t))));
  for (const t of DROPPED.get(g) ?? []) out.push(bad(t, `"${typeof t === "string" ? t : JSON.stringify(t)}" can't be read`));
  return out;
}
const statusIds = () => new Set((globalThis.CONFIG?.statusEffects ?? []).map(s => s?.id).filter(Boolean));
const toKeyOfCondition = s => { for (const x of globalThis.CONFIG?.statusEffects ?? []) if (x?.id && (x.id === s || slugOf(x.name) === s)) return x.id; return s; };
const isCondition = s => statusIds().has(toKeyOfCondition(s));
/** A Basic Action key, or an Action's name (exceptBasic takes both), as a name slug. */
const blockName = k => `action:name:${basicSlug(k)}`;
const CACHE = new WeakMap(), CACHE_LINE = new WeakMap();
/**
 * compileWhen(rule): the rule's stored fields as terms, by part. The rule is normalized first when it isn't (a raw rule: its gate's dropped terms are
 * then seen). Cached by the rule object (a `when` is compiled once, when its rule is normalized, never at a read: final-spec 2.5).
 */
export function compileWhen(rIn, { asLine = false } = {}) {
  if (!rIn || typeof rIn !== "object") return { gate: [], filter: [], from: [], attrs: [], vs: [], own: [], minAp: [], block: [], reactions: [], when: [], off: "" };
  const cache = asLine ? CACHE_LINE : CACHE;
  const hit = cache.get(rIn);
  if (hit) return hit;
  const r = rIn.gate && typeof rIn.gate === "object" && Array.isArray(rIn.gate.when) && "minEsc" in rIn.gate ? rIn : normRule(rIn);
  const out = { gate: gateToTerms(r.gate, r, { asLine }), filter: [], from: [], attrs: [], vs: [], own: [], minAp: [], block: [], reactions: [], off: "" };
  if (r.kind === "act") out.filter = filterTerms(r.filter);
  if (r.kind === "moment") out.filter = filterTerms(r.filter, { asAction: true });   // afterAction: an Action's use (U2), no roll
  if (r.kind === "act") {
    if (r.from?.length) out.from = [orOf(r.from.map(k => `source:trait:${toSlug("trait", k)}`))];
    if (r.attrs?.length) out.attrs = [orOf(r.attrs.map(k => `roll:attribute:${toSlug("attribute", k)}`))];
    if (r.dir === "against" && (r.vs === "origin" || r.vs === "notorigin")) out.vs = r.vs === "origin" ? ["user:is:origin"] : [{ not: "user:is:origin" }];   // rolls against them made by its origin (or not)
    else if (r.vs === "origin") out.vs = ["target:is:origin"];   // decision 6: tested on each target (Hide (Tier 3))
    else if (r.vs === "notorigin") out.vs = [{ not: "action:targets:origin" }];
    else if (r.vs === "marked") out.vs = ["target:mark:marked"];
    else if (r.vs === "target") out.vs = ["target:is:aim"];
  }
  if (r.kind === "moment" && r.trigger === "afterAction" && Number(r.minAp) > 0) out.minAp = [{ atLeast: ["action:paid", Number(r.minAp)] }];
  if (r.kind === "value" && r.stat === "resist" && r.own?.on) out.own = ["user:is:self", ...(r.own.traits ?? []).map(k => `source:trait:${toSlug("trait", k)}`)];
  if (r.kind === "limit") {
    const b = r.blockActions;
    if (b?.on) {
      const hit = [...(b.traits ?? []).map(k => traitTerm(k, { asAction: true })), ...(b.basic ?? []).map(blockName), ...(b.freqs ?? []).map(k => `action:frequency:${toSlug("frequency", k)}`)];
      if (!hit.length) out.off = "it blocks no Action";
      else {
        out.block.push(orOf(hit));
        const ex = [...new Set((b.exceptBasic ?? []).map(blockName))];
        if (ex.length) out.block.push(notOf(orOf(ex)));
      }
    }
    if (r.noReactions === "all") out.reactions = ["action:reaction"];
  }
  out.when = [...out.filter, ...out.from, ...out.attrs, ...out.minAp, ...out.block, ...out.vs, ...out.own, ...out.gate];
  cache.set(rIn, out);
  return out;
}
/**
 * An Ends "they use an Action" (normalized ends.action) as { kind, when }: "use" (no filter: an Action's use, never a Save or a Check), "roll"
 * (`__roll`: the next roll of any kind; the other keys aren't read then, as today), or "filter" (the filter's terms, whatever the use). A target
 * (targetUuid, the creature the Effect is aimed at) is `action:targets:aim`. Pure.
 */
export function compileEndsAction(act) {
  const f = act?.filter ?? {}, all = f.all ?? [], any = f.any ?? [], not = f.not ?? [];
  if (!all.length && !any.length && !not.length) return { kind: "use", when: [] };
  const aim = act.targetUuid ? ["action:targets:aim"] : [];
  if (all.includes("__roll") || any.includes("__roll")) return { kind: "roll", when: aim };
  if (all.includes("__leave")) return { kind: "leave", when: aim };
  return { kind: "filter", when: [...filterTerms({ all, any, not }), ...aim] };
}
/** A Zone or Aura row's `when` (the old context facts) as the dictionary's cause facts. */
export const compileRowWhen = row => flat((row?.when ?? []).map(t => oldTermToNew(t)));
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
const deepMerge = (base, o) => { const out = { ...base }; for (const [k, v] of Object.entries(o ?? {})) out[k] = v && typeof v === "object" && !Array.isArray(v) && base[k] && typeof base[k] === "object" && !Array.isArray(base[k]) ? deepMerge(base[k], v) : v; return out; };
/** A new rule of a kind, with its defaults. */
export const defaultRule = (kind, o = {}) => normRule({ id: newRuleId(), kind, ...o });
const tiersOf = t => [...new Set((Array.isArray(t) ? t : []).map(Number).filter(n => [1, 2, 3].includes(n)))].sort();
const AFTER_ACTION_FIELDS = ["filter", "minAp", "oncePerTurn", "valMode", "val", "valMax", "notOnRelease"];   // a `moment` rule's fields that only its trigger "afterAction" reads
const subOk = s => (s && s in (T().subtypes ?? {}) ? s : "");
const warnedKinds = new Set();
/** The rule with every field, numbers clamped, unknown traits dropped. A rule of an unknown kind becomes an `act` rule with every part off (it does
 *  nothing; the console names the kind once). */
export function normRule(r) {
  const kindOk = !!RULE_KINDS[r?.kind], kind = kindOk ? r.kind : "act";
  if (!kindOk && !warnedKinds.has(String(r?.kind))) { warnedKinds.add(String(r?.kind)); console.warn(`twod12 | a rule of unknown kind "${r?.kind}" does nothing`); }
  const x = kindOk ? deepMerge(KINDS[kind].defaults(), r ?? {}) : KINDS.act.defaults();
  x.kind = kind; x.id = String(r?.id || newRuleId());
  x.gate = normGate(r?.gate, r ?? {});
  // Keep top-level minEsc, sees, origin synced with gate for backward compatibility
  x.minEsc = x.gate.minEsc;
  if ("sees" in x) x.sees = x.gate.sees;
  if ("origin" in x) x.origin = x.gate.origin;
  KINDS[kind].normalize(x, r);   // v0.0.737: the kind's own normalizer (the registry, below)
  return x;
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
  x.save.when = ["eot", "shakeOff"].includes(x.save.when) ? x.save.when : "eot";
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
  const act0 = x.action;
  x.action = act0.targetUuid ? { on: !!act0.on, filter: normFilter(act0.filter), targetUuid: String(act0.targetUuid) } : { on: !!act0.on, filter: normFilter(act0.filter) };
  // v0.0.736 (Lucas, Never the Same Way Twice): `after` = it lasts through the matching Action and ends once that Action is over (its user starts another
  // Action, or its turn ends); `armed` = runtime state on an applied Effect (the Action has started). Each is kept only when true.
  if (act0.after) x.action.after = true;
  if (act0.after && act0.armed) x.action.armed = true;
  x.leave = { on: !!x.leave.on };
  x.unthreatened = { on: !!x.unthreatened.on };
  x.higherGuard = { on: !!x.higherGuard.on };
  x.keepAfterCombat = !!x.keepAfterCombat;
  x.someone = { on: !!x.someone.on, who: x.someone.who === "reach" ? "reach" : "origin", ap: clamp(x.someone.ap, 0, 3) };
  x.recast = { on: !!x.recast?.on };
  return x;
}

/* ------------------------------------------------------------------ sparse storage (v0.0.738) */
// An item stores only what differs from its kind's defaults (the packs and the editor's save); every reader normalizes (normRule / normEnds /
// normLifecycle fill the rest back). Applied effects (flags.twod12.rules / source) and Zones stay full.
const isObj = v => !!v && typeof v === "object" && !Array.isArray(v);
/** Deep equality, key order ignored (arrays in order). */
export const sameData = (a, b) => {
  if (Array.isArray(a) || Array.isArray(b)) return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => sameData(v, b[i]));
  if (isObj(a) || isObj(b)) { if (!isObj(a) || !isObj(b)) return false; const ka = Object.keys(a), kb = Object.keys(b); return ka.length === kb.length && ka.every(k => k in b && sameData(a[k], b[k])); }
  return a === b;
};
const same = sameData;
/** What of `x` differs from `base`: objects key by key, arrays and leaves whole; keys `base` hasn't are kept as they are. */
function diffOf(x, base) {
  const out = {};
  for (const [k, v] of Object.entries(x ?? {})) {
    if (!(k in (base ?? {}))) { out[k] = v; continue; }
    const b = base[k];
    if (isObj(v) && isObj(b)) { const d = diffOf(v, b); if (Object.keys(d).length) out[k] = d; }
    else if (!same(v, b)) out[k] = v;
  }
  return out;
}
/** A rule as an item stores it: its id, its kind and what differs from a new rule of its kind (the gate only when it does something or names an
 *  origin; the top-level minEsc / sees / origin the gate carries are dropped). normRule(sparseRule(r)) equals normRule(r); a rule that wouldn't
 *  (none ships) is kept whole. */
export function sparseRule(rIn) {
  const n = normRule(rIn), base = normRule({ kind: n.kind, id: n.id });
  const SYNCED = ["gate", "minEsc", "sees", "origin"], body = o => Object.fromEntries(Object.entries(o).filter(([k]) => !SYNCED.includes(k)));
  const sparse = { ...diffOf(body(n), body(base)), id: n.id, kind: n.kind }, gate = n.gate;
  if (hasGate(gate) || gate.origin) sparse.gate = diffOf(gate, normGate({}));
  if (!rIn?.id) delete sparse.id;   // a rule written without an id keeps none (normRule gives it one each read, as before)
  return same({ ...normRule(sparse), id: n.id }, n) ? sparse : n;
}
/** Ends as an item stores them: what differs from no Ends (kept whole when that wouldn't read back the same). */
export function sparseEnds(eIn) {
  const n = normEnds(eIn), d = diffOf(n, normEnds({}));
  return same(normEnds(d), n) ? d : n;
}
/** Lifecycle as an item stores it: what differs from the default. */
export function sparseLifecycle(lcIn) {
  const n = normLifecycle(lcIn), d = diffOf(n, normLifecycle({}));
  return same(normLifecycle(d), n) ? d : n;
}
/** An item's system data as the packs store it: its rules, Ends and Lifecycle sparse (a Zone's Ends stay whole, as its Zone). */
export function sparseSystem(sys) {
  const out = { ...sys };
  if (Array.isArray(sys?.rules)) out.rules = sys.rules.map(sparseRule);
  if (sys?.ends && typeof sys.ends === "object" && !sys.zone) out.ends = sparseEnds(sys.ends);
  if (sys?.lifecycle && typeof sys.lifecycle === "object") out.lifecycle = sparseLifecycle(sys.lifecycle);
  return out;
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
  // v0.0.749 (stage 4): a rule with a test is said from its compiled terms (the table's new words); the others keep today's words
  const said = saidFromTerms(r, ctx, who);
  if (said) return said;
  const gc = gateClause(r.gate, ctx);
  return KINDS[r.kind]?.sentence(r, ctx, { who, nm, esc0, gc }) ?? "";
}

/* ------------------------------------------------------------------ the words (v0.0.749, the Effect redesign, stage 4) */
// final-spec.md section 6, stage 4; the table Lucas approved (foundry/mockups/fx-redesign/words-table.md, "All good", 2026-12-12). A rule with a test
// is said from its compiled terms (compileWhen): the head (whose rolls, which Actions), the joins (against a creature, with a weapon, from their
// own Actions), the payload, then the clauses (while, unless, once). A rule with no test keeps today's words (the table's "as today"). Its "why
// not" is whyNotWords: the term that misses, in the words an n/a chip, an "off" or a block says.
/** The creatures the words name: the origin, the creature the rule is aimed at (an item has none: "the creature it is aimed at"). */
export function wordNames(ctx = {}, r = null, who = "") {
  const aim = ctx.aimName || (r?.targetUuid && ctx.names?.[r.targetUuid]) || "";
  return { origin: who || ORIGIN(ctx), ...(aim ? { aim } : {}) };
}
const factOf = t => (typeof t === "string" ? parseFact(t) : null);
const famOf = t => factOf(t)?.family?.key ?? "";
const valOf = t => factOf(t)?.value ?? "";
const listOf = t => (t && typeof t === "object" && Array.isArray(t.or) ? t.or : [t]);
const allOf = (t, key) => listOf(t).every(x => famOf(x) === key);
const nameW = v => slugLabel("name", v);
const traitBr = (vals, x = false) => `[${vals.map(v => `⟦${x ? "x" : "t"}:${slugLabel("trait", v)}⟧`).join(", ")}]`;
const KIND_W = { "roll:save": () => "Saves", "roll:check": () => "Checks", "roll:skill": v => `${slugLabel("skill", v)} Checks`, "roll:attribute": v => `${slugLabel("attribute", v)} rolls` };
/**
 * The head of a roll rule's filter terms, sorted: { traits (all of), orTraits ([[...]]), names, notTraits, kinds, withs (a weapon's property), other }.
 * A Basic Action and an Action's name are both `action:name`.
 */
function sortTerms(terms) {
  const o = { traits: [], orTraits: [], names: [], notTraits: [], kinds: [], withs: [], other: [] };
  for (const t of terms ?? []) {
    const k = famOf(t);
    if (k === "action:trait") o.traits.push(valOf(t));
    else if (k === "action:name") o.names.push(valOf(t));
    else if (k === "weapon:property") o.withs.push(t);
    else if (KIND_W[k]) o.kinds.push(t);
    else if (t && typeof t === "object" && Array.isArray(t.or) && allOf(t, "action:name")) o.names.push(...t.or.map(valOf));
    else if (t && typeof t === "object" && Array.isArray(t.or) && allOf(t, "action:trait")) o.orTraits.push(t.or.map(valOf));
    else if (t && typeof t === "object" && Array.isArray(t.or) && t.or.every(x => KIND_W[famOf(x)])) o.kinds.push(...t.or);
    else if (t && typeof t === "object" && typeof t.not === "string" && famOf(t.not) === "action:trait") o.notTraits.push(valOf(t.not));
    else o.other.push(t);
  }
  return o;
}
const kindW = t => KIND_W[famOf(t)](valOf(t));
/** "Body or Mind rolls", "Stealth Checks", "Saves or Checks": the kinds, one family said once. */
function kindsW(kinds) {
  const fams = [...new Set(kinds.map(famOf))];
  if (fams.length === 1 && (fams[0] === "roll:attribute" || fams[0] === "roll:skill")) return `${orJoin(kinds.map(t => slugLabel(fams[0] === "roll:skill" ? "skill" : "attribute", valOf(t))))} ${fams[0] === "roll:skill" ? "Checks" : "rolls"}`;
  return orJoin(kinds.map(kindW));
}
/** "[Ranged, Strike] Actions", "[Melee] or [Ranged] Actions" (null: no trait). */
function traitsPhrase(o) {
  const groups = [...(o.traits.length ? [traitBr(o.traits)] : []), ...o.orTraits.map(l => orJoin(l.map(v => traitBr([v]))))];
  return groups.length ? `${groups.join(" ")} Actions` : "";
}
/** The head of a roll rule: "Their [Strike] Actions", "Their Shove", "Their Saves", "Their Stealth Checks", "Their Rolls"; lower: for "only …". */
function rollHead(o, { why = false } = {}) {
  const not = o.notTraits.length ? `, not ${orJoin(o.notTraits.map(v => traitBr([v], true)))}` : "";
  const tp = traitsPhrase(o);
  if (o.names.length) return `${why ? "their" : "Their"} ${(why ? orJoin : andJoin)(o.names.map(v => `⟦a:${nameW(v)}⟧`))}${tp ? ` (${tp.replace(/ Actions$/, "")})` : ""}${not}`;
  if (o.kinds.length) return `${why ? "their" : "Their"} ${tp ? `${tp.replace(/ Actions$/, "")} ` : ""}${kindsW(o.kinds)}${not}`;
  if (tp) return `${why ? "" : "Their "}${tp}${not}`;
  return `${why ? "their" : "Their"} Rolls${not}`;
}
const sourceW = from => (from.length ? ` against ${orJoin(from.flatMap(listOf).map(t => traitBr([valOf(t)])))} Actions` : "");
const withsW = (o, nmz) => o.withs.map(t => ` ${factWords(t, false, nmz)}`).join("") + o.other.map(t => ` ${factWords(t, false, nmz)}`).join("");
/** The new payload of a roll rule: "1 Pressure Bane times its value", "+[Boons]d4! [R] Psychic damage" (one entry a part). */
function payloadSaid(r) {
  const p = [];
  if (r.bb.on) {
    const bb = [];
    if (r.bb.favored) bb.push("⟦o:Favored⟧");
    if (r.bb.doomed) bb.push("⟦b:Doomed⟧");
    if (r.bb.boons) bb.push(`⟦o:${bbWord(r.bb.boons, r.bb.name, "Boon")}⟧`);
    if (r.bb.banes) bb.push(`⟦b:${bbWord(r.bb.banes, r.bb.name, "Bane")}⟧`);
    if (bb.length && r.bb.byValue) bb[bb.length - 1] += " times its value";
    p.push(...bb);
  }
  const rest = payload({ ...r, bb: { ...r.bb, on: false } }, false);
  p.push(...rest);
  if (r.dmg.on) for (const d of r.dmg.list) { const w = dmgPhrase(d); if (w) p.push(`+${w}`); }
  return p;
}
/** A Save's turn-around of an "against them" Boon or Bane (2.4, decision 5b): each Boon a Bane, Favored Doomed. */
function turnedBb(r) {
  const p = [];
  if (r.bb.favored) p.push("⟦b:Doomed⟧");
  if (r.bb.doomed) p.push("⟦o:Favored⟧");
  if (r.bb.boons) p.push(`⟦b:${bbWord(r.bb.boons, r.bb.name, "Bane")}⟧`);
  if (r.bb.banes) p.push(`⟦o:${bbWord(r.bb.banes, r.bb.name, "Boon")}⟧`);
  return p;
}
const VERBS = /^(ignore|raise|flank|show)/;
/** "<head>: <payload>", "<head> are Favored", "<head> ignore one range Bane". */
function headAndPayload(head, p) {
  if (p.length === 1 && /^⟦[ob]:(Favored|Doomed)⟧$/.test(p[0])) return `${head} are ${p[0]}`;
  if (p.length && p.every(x => VERBS.test(x))) return `${head} ${andJoin(p)}`;
  return `${head}: ${andJoin(p)}`;
}
const nowClauses = (terms, nmz) => (terms.length ? `, ${andJoin(terms.map(t => factWords(t, false, nmz)))}` : "");
const isTargetIs = (t, role) => t === `target:is:${role}`;
/** A roll rule (`act`) from its terms. */
function actSaid(r, ctx, who) {
  const c = compileWhen(r), nmz = wordNames(ctx, r, who), p = payloadSaid(r);
  if (!p.length) return "";
  const own = ctx.host === "action";   // a rule on an Action is read only for its own roll (section 5)
  const o = sortTerms(own ? c.filter.filter(t => famOf(t) !== "action:name") : c.filter);
  if (c.attrs.length) o.kinds.push(...c.attrs.flatMap(listOf));
  let head, after = "";
  if (r.dir === "against") {
    const tp = traitsPhrase(o);
    const rolls = o.kinds.length ? `${cap(kindsW(o.kinds))} against them` : "Rolls against them";
    head = `${r.uses === "next" ? `The next ${o.kinds.length ? kindsW(o.kinds).replace(/s$/, "") : "Roll"} against them` : rolls}${o.names.length ? ` with ${orJoin(o.names.map(v => `⟦a:${nameW(v)}⟧`))}` : tp ? ` with ${tp}` : ""}${sourceW(c.from)}`;
    for (const t of c.vs) head += ` ${factWords(t, false, nmz)}`;
    head += withsW(o, nmz);
    const turned = turnedBb(r), sv = [...o.traits, ...o.orTraits.flat()];
    if (r.bb.on && turned.length && sv.length) after += ` (on their Save against ${an(slugLabel("trait", sv[0]))} ${traitBr([...sv, "save"])} Action: ${andJoin(turned)})`;
  } else {
    head = own ? "This Action's roll" : rollHead(o);
    head += sourceW(c.from);
    for (const t of c.vs) {
      if (isTargetIs(t, "aim") || isTargetIs(t, "origin")) head += ` against ⟦a:${nmz[t.slice(10)] ?? (t.endsWith("aim") ? "the creature it is aimed at" : who)}⟧`;
      else if (typeof t === "string") head += ` ${factWords(t, false, nmz)}`;
    }
    head += withsW(o, nmz);
    if (c.vs.includes("target:is:origin")) after += ` (on ⟦a:${nmz.origin}⟧'s line only)`;
    for (const t of c.vs) if (typeof t !== "string") after += `, ${factWords(t, false, nmz)}`;
  }
  if (r.uses === "next" && r.dir === "by") after += ", on their next roll only";
  if (r.uses === "round") after += ", once a round";
  let s = `${headAndPayload(head, p)}${after}${nowClauses(c.gate, nmz)}`;
  if (r.dmg.on) for (const d of r.dmg.list) { if (d.fx) s += `; the target gains ⟦a:${ctx.names?.[d.fx] || d.fxName || "an Effect"}⟧${tiersT(d.tiers)}`; if (d.text) s += `; ${tiersT(d.tiers).trim() || "on any tier"}: ${d.text}`; }
  return `${s}.`;
}
/** What a block names: "[Move] Actions or Evade", "Round Actions", "a Reaction". */
function blockWords(t) {
  return orJoin(listOf(t).map(x => {
    const k = famOf(x), v = valOf(x);
    if (k === "action:trait") return `${traitBr([v])} Actions`;
    if (k === "action:frequency") return `${slugLabel("frequency", v)} Actions`;
    if (k === "action:name") return `⟦a:${nameW(v)}⟧`;
    if (k === "action:reaction") return "a Reaction";
    return factWords(x);
  }));
}
/** A `limit` rule from its terms: one sentence a part ("They can't use [Move] Actions or Evade, except Break Free. They can't willingly move."). */
function limitSaid(r, ctx, who) {
  const c = compileWhen(r), nmz = wordNames(ctx, r, who), parts = [];
  if (r.chosen) parts.push("Chosen when applied: they can't use Reactions · Round Actions · [X] Actions");
  if (c.reactions.length) parts.push("They can't use Reactions");
  else if (r.noReactions === "vsOrigin") parts.push(`They can't use Reactions triggered by ⟦a:${who}⟧`);
  if (c.block.length) parts.push(`They can't use ${blockWords(c.block[0])}${c.block[1] ? `, except ${andJoin(listOf(c.block[1].not).map(x => `⟦a:${nameW(valOf(x))}⟧`))}` : ""}`);
  if (r.blockDrag) parts.push("They can't willingly move");
  if (r.moveDir) parts.push(r.moveHow === "difficult" ? `Moving ${r.moveDir === "closer" ? "closer to" : "away from"} ⟦a:${who}⟧ is Difficult Terrain for them` : `They can't willingly move ${r.moveDir === "closer" ? "closer to" : "away from"} ⟦a:${who}⟧`);
  if (r.allTerrainDifficult) parts.push("All terrain is Difficult Terrain for them");
  if (r.passCreatures) parts.push("They can move through other creatures' spaces without Collision");
  if (r.noCreatureDt) parts.push("Moving through creatures' spaces is not Difficult Terrain for them");
  if (r.noConsumables) parts.push("They can't use consumables");
  if (r.ignoreDifficultTerrain) parts.push("They ignore Difficult Terrain");
  if (r.noMoveReactions) parts.push("Their movement doesn't trigger enemies' Reactions");
  if (r.noActionReactions) parts.push("Their Actions don't trigger enemies' Reactions");
  if (!parts.length) return "";
  const gc = nowClauses(c.gate, nmz);
  return parts.map(x => `${x}${gc}.`).join(" ");
}
/** "a [Fire, Spell] Action", "Shove", "an Action" (an Action's use: its filter's terms). */
function oneAction(terms) {
  const o = sortTerms(terms);
  const not = o.notTraits.length ? `, not ${orJoin(o.notTraits.map(v => traitBr([v], true)))}` : "";
  if (o.names.length) return `${orJoin(o.names.map(v => `⟦a:${nameW(v)}⟧`))}${not}`;
  const tp = traitsPhrase(o).replace(/ Actions$/, " Action");
  return `${tp ? `${an(plainText(tp).replace(/^\[/, ""))} ${tp}` : "an Action"}${not}`;
}
/** A `moment` "after they use an Action" rule from its terms (Fireblood). */
function momentSaid(r, ctx, who) {
  const c = compileWhen(r), nmz = wordNames(ctx, r, who);
  let head = `After they use ${oneAction(c.filter)}`;
  for (const t of c.minAp) head += ` ${factWords(t, false, nmz)}`;
  if (r.notOnRelease) head += `, ${factWords({ not: "action:with-release" })}`;
  let act = "";
  if (r.do === "grantEffect") {
    act = `they gain ⟦a:${ctx.names?.[r.fx] || r.fxName || "an Effect"}⟧`;
    if (r.valMode === "increase") act += ` (raised by ${r.val}${r.valMax > 0 ? `, at most ${r.valMax}` : ""})`;
    else { if (r.val > 1) act += ` ${r.val}`; if (r.valMax > 0) act += ` (at most ${r.valMax})`; }
  } else if (r.do === "damage") act = `they take ⟦d:${POOL(r.pool || "B")}:${formulaWords(r.dmg)}${r.pool ? ` [${POOL(r.pool)}]` : ""}⟧${r.sub ? ` ⟦s:${r.sub}⟧` : ""} damage`;
  else if (r.do === "heal") act = `they heal ${formulaWords(r.formula)}`;
  else if (r.do === "guard") act = `they gain Guard equal to ${formulaWords(r.formula)}`;
  else if (r.do === "message") act = `it posts “${r.msg?.text || "…"}”`;
  else if (r.do === "escalation") act = "their Escalation rises by 1, once an encounter";
  return `${head}: ${act}${r.oncePerTurn ? ", once a turn" : ""}${nowClauses(c.gate, nmz)}.`;
}
const LINE_W = { bloodied: "Bloodied", strained: "Strained", bloodiedBefore: "Bloodied-before", strainedBefore: "Strained-before", either: "Bloodied-or-Strained", eitherBefore: "Bloodied-or-Strained-before" };
/** A Basic Action line (`modact` basicLine) with its line: "Their Basic Attack, on its Strained line: You can Slide the target 1." */
function lineSaid(r, ctx, who) {
  const st = lineState(r), nmz = wordNames(ctx, r, who);
  const line = String(r.lineText ?? "").replace(/@[A-Za-z]+\[[^\]]*\]\{([^}]*)\}/g, "$1").replace(/@[A-Za-z]+\[([^\]]*)\]/g, "$1").replace(/\.+$/, "").trim();
  const body = r.againOf ? `a second use of ⟦a:${r.againOf}⟧`
    : r.extraD || r.spendAp ? [r.extraD ? `+${r.extraD} ${Number(r.extraD) === 1 ? "die" : "dice"}` : "", r.spendAp ? `spend ${r.spendAp} AP for ${r.spendDice || "more dice"}` : ""].filter(Boolean).join(", or ") : line || "…";
  return `Their ⟦a:${basicLabel(r.targetBasic)}⟧${st ? `, on its ${LINE_W[st] ?? cap(st)} line` : ""}: ${body}${nowClauses(compileWhen(r, { asLine: true }).gate, nmz)}.`;
}
/** A Resistance with its own Actions (Unburnt): "Immune to Fire damage from their own [Fire, Spell] Actions." */
function resistSaid(r, ctx, who) {
  if (!r.rwSub) return "";
  const c = compileWhen(r), nmz = wordNames(ctx, r, who), srcs = c.own.filter(t => famOf(t) === "source:trait").map(valOf);
  const from = c.own.includes("user:is:self") ? ` from their own ${srcs.length ? `${traitBr(srcs)} ` : ""}Actions` : srcs.length ? ` from ${traitBr(srcs)} Actions` : "";
  const amt = r.rw === "immune" ? "Immune to" : `${r.rw === "weak" ? "Weak" : "Resist"} ${isNum(r.rwVal) ? r.rwVal : "N"}`;
  return `⟦a:${amt} ⟦s:${r.rwSub}⟧ damage⟧${from}${nowClauses(c.gate, nmz)}${isNum(r.rwVal) || r.rw === "immune" ? "" : `, N equal to ${formulaWords(r.rwVal)}`}.`;
}
/** Does a rule have a test (its compiled terms), so that it is said from them? A block or a chosen block is said from its terms too. */
export function saidFromTermsOk(r) {
  if (!r || typeof r !== "object") return false;
  const c = compileWhen(r);
  if (r.kind === "limit") return !!(c.when.length || c.block.length || c.reactions.length || r.chosen);
  if (r.kind === "modact") return r.mode === "basicLine" && !!lineState(r);
  if (r.kind === "moment") return r.trigger === "afterAction" && !!c.when.length;
  if (r.kind === "value") return r.stat === "resist" && !!r.own?.on;
  if (r.kind === "act") return !!c.when.length;
  return false;
}
function saidFromTerms(r, ctx, who) {
  if (!saidFromTermsOk(r)) return "";
  if (r.kind === "act") return actSaid(r, ctx, who);
  if (r.kind === "limit") return limitSaid(r, ctx, who);
  if (r.kind === "moment") return momentSaid(r, ctx, who);
  if (r.kind === "modact") return lineSaid(r, ctx, who);
  if (r.kind === "value") return resistSaid(r, ctx, who);
  return "";
}
/**
 * v0.0.749 (stage 4): why a rule doesn't count now, from the term that misses (a testWhen / testPart miss: { term, class }): a fact of the creature
 * ("they don't see Nari", "they aren't Bloodied"), the roll ("only [Melee] Actions", "only their Shove", "only with a Light weapon"), a creature
 * ("only against Goblin A"); a not that holds ("its targets include Nari"). ctx: originName, aimName (or names[targetUuid]).
 */
export function whyNotWords(rIn, miss, ctx = {}) {
  const r = rIn?.gate && typeof rIn.gate === "object" && Array.isArray(rIn.gate.when) ? rIn : normRule(rIn);
  const t = miss?.term ?? miss;
  const nmz = wordNames(ctx, r, r.origin ? (ctx.names?.[r.origin] ?? ORIGIN(ctx)) : ORIGIN(ctx));
  if (miss?.answer === "invalid") return `it can't be read: ${miss.words ?? ""}`;
  if (isTargetIs(t, "aim") || isTargetIs(t, "origin")) return plainText(`only against ${nmz[t.slice(10)] ?? (t.endsWith("aim") ? "the creature it is aimed at" : nmz.origin)}`);
  const c = compileWhen(r);
  if (c.filter.includes(t) || c.from.includes(t) || c.attrs.includes(t)) {
    const o = sortTerms(c.filter);
    if (o.withs.includes(t)) return `only ${factWords(t, false, nmz)}`;
    if (c.attrs.length) o.kinds.push(...c.attrs.flatMap(listOf));
    return plainText(`only ${rollHead(o, { why: true })}${sourceW(c.from)}`).replace(/^only {2,}/, "only ");
  }
  return whyWords(t, nmz);
}
/** v0.0.749 (stage 4): a block's reason ("Immobilized: they can't use [Move] Actions or Evade"): the Effect's name and what the rule blocks. */
export function blockWhy(rIn, name, { reaction = false } = {}) {
  const r = normRule(rIn), c = compileWhen(r);
  const what = reaction ? "a Reaction" : c.block.length ? blockWords(c.block[0]) : "it";
  return plainText(`${name}: they can't use ${what}`);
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
  const r = normRule(rIn);
  return cap(KINDS[r.kind]?.label(r, ctx) ?? "");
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
const SAVE_WHEN = { eot: "end of turn", shakeOff: "Shake Off" };
const ORIGIN_STATE_W = { down: "goes Down", bloodied: "becomes Bloodied", strained: "becomes Strained" };
const an = w => (/^[AEIOU]/i.test(String(w).replace(/^\[/, "")) ? "an" : "a");
/** "a [Strike] Action", "an [Area] Action that is ...", "any Action". */
const leaves = f => (f?.all ?? []).length === 1 && f.all[0] === "__leave" && !(f.any ?? []).length;   // pack TALENTS-PT: "it ends when you leave your square" (Take Aim)
const actionOne = f => { if (leaves(f)) return "leaving its square"; const t = filterText(f); return t ? `${an(t)} ${t.replace(/ Actions\b/, " Action").replace(/^Actions that are/, "Action that is").replace(/^Actions, not/, "Action, not")}` : "any Action"; };
const actionAfterOne = a => (a.after ? `after ${actionOne(a.filter)}` : actionOne(a.filter));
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
    action: e.action.on ? actionAfterOne(e.action) : "off"
  };
  if (e.leave.on) out.leave = "leaves square";
  if (e.unthreatened.on) out.unthreatened = `not threatened by ${ORIGIN(ctx)}`;
  if (e.higherGuard.on) out.higherGuard = "higher Guard";
  return out;
}
/**
 * v0.0.749 (stage 4): an ending "they use an Action" from its compiled terms: "until they use a [Strike] Action whose targets include Goblin A",
 * "until they roll against Goblin A", "until they make a Save", "until they have used an Action (it lasts through that Action)". The creature it is
 * aimed at: the ending's own (an applied Effect) or the host's (ctx.aimed: its rules are aimed at one), named by ctx.aimName or ctx.names.
 */
function endsActionSaid(act, ctx = {}) {
  const c = compileEndsAction(act);
  if (c.kind === "leave") return "until they leave their square";
  const aimed = !!(act.targetUuid || ctx.aimed), aim = ctx.aimName || (act.targetUuid && ctx.names?.[act.targetUuid]) || "the creature it is aimed at";
  if (c.kind === "roll") return `until they roll${aimed ? ` against ${aim}` : ""}`;
  const terms = c.when.filter(t => t !== "action:targets:aim"), o = sortTerms(terms);
  if (o.kinds.length && !o.traits.length && !o.names.length && !o.orTraits.length) return plainText(`until they make ${orJoin(o.kinds.map(t => (famOf(t) === "roll:save" ? "a Save" : famOf(t) === "roll:check" ? "a Check" : `${an(kindW(t))} ${kindW(t).replace(/s$/, "")}`)))}${aimed ? ` against ${aim}` : ""}`);
  const one = plainText(oneAction(terms)), whose = aimed ? ` whose targets include ${aim}` : "";
  return act.after ? `until they have used ${one}${whose} (it lasts through that Action)` : `until they use ${one}${whose}`;
}
/** "Lasts 1 round, or until an Appeal Save (DC 13) at the end of their turn ends it, or until Ogre Chieftain goes Down." Nothing ticked: "Lasts until removed." */
export function endsSentence(eIn, ctx = {}) {
  const e = normEnds(eIn), x = [];
  if (e.time.on) x.push(e.time.mode === "eot" ? "until the end of their turn" : e.time.mode === "encounter" ? "until EoE" : e.time.mode === "fading" ? "Fading (its value falls by 1 each round, ending at 0)" : plural(e.time.rounds, "round"));
  if (e.save.on) {
    const dc = e.save.dc === "13" ? "DC 13" : e.save.dc === "origin" ? "the origin's DC" : `DC ${e.save.dcValue}`;
    const save = e.save.attr.length > 8 ? `a Save with the better of ${SAVE_ATTR[e.save.attr]}` : `${an(SAVE_ATTR[e.save.attr])} ${SAVE_ATTR[e.save.attr]} Save`;
    const when = e.save.when === "shakeOff" ? "with Shake Off (1 AP)" : "at the end of their turn";
    x.push(`until ${save} (${dc}) ${when} ends it`);
  }
  if (e.originState.on) x.push(`until ${ORIGIN(ctx)} ${orJoin(e.originState.states.map(s => ORIGIN_STATE_W[s] ?? s))}`);
  if (e.action.on) x.push(endsActionSaid(e.action, ctx));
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
// v0.0.744 (Lucas, Burning Ground: "Merge"): a row's `when`, the terms its placing Action's context must meet (contextFacts: context:ap:3), kept only when
// it has some (a Zone stays full, its rows don't grow a key); insideFor turns a row whose `when` fails off
const withWhen = (row, src) => { const w = normWhen(src?.when); if (w.length) row.when = w; else delete row.when; return row; };
const normCarryEntry = (c = {}, fallbackWho = "allies") => withWhen({ on: !!c?.on, who: whoOk(c?.who ?? fallbackWho), self: !!c?.self, fx: String(c?.fx ?? ""), fxName: String(c?.fxName ?? "") }, c);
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
  for (const k of ["heal", "ht", "diff", "guard"]) withWhen(x[k], x[k]);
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
/**
 * v0.0.744 (Lucas, Burning Ground: "Merge"): the rows as they work for this context (a placed Zone's zone.ctx, an Aura's Effect's context: the
 * Action, its AP and Tier and traits that placed or gave it): a row whose `when` fails (predTest on contextFacts) is off. No context, or an AP it
 * doesn't name: a row that asks for one is off. Pure.
 */
export function insideFor(insideIn, context = null) {
  // v0.0.747 (the Effect redesign, stage 3): a row's compiled `when` over the Z point's facts (cause: what placed it); a row is on only when it holds
  const x = normInside(insideIn), facts = new FactSet("Z", { cause: causeOf(context), target: null, origin: null, aim: null }, { fills: ["cause", "target", "origin", "aim"] });
  const off = row => { if (row?.when?.length && testWhen(compileRowWhen(row), facts).answer !== "holds") row.on = false; };
  for (const k of ["carry", "carry2", "heal", "ht", "diff", "guard"]) off(x[k]);
  for (const c of x.carries) off(c);
  return x;
}
/** v0.0.744: a row's `when` in words, " when its Action was used for 3 AP" (clause) or " · 3 AP" (sum); "" with none. */
const rowWhen = (row, mode) => (row?.when?.length ? (mode === "sum" ? ` · ${row.when.map(t => termWords(t, "sum")).join(" · ")}` : `, ${andJoin(compileRowWhen(row).map(t => factWords(t)))}`) : "");   // v0.0.749: the sentence in the dictionary's words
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
  for (const c of x.carries) if (c.on) out.push(`${whoInside(c, me)} gain ⟦a:${nm(c.fx) || c.fxName || "…"}⟧${rowWhen(c)}.`);
  if (x.heal.on) out.push(`${whoInside(x.heal, me)} heal ${formulaWords(x.heal.formula)} at the start of each of their turns${rowWhen(x.heal)}.`);
  if (x.ht.on) {
    const d = x.ht.list.filter(e => String(e.dice).trim()).map(e => `⟦d:${POOL(e.pool)}:${formulaWords(e.dice)} [${POOL(e.pool)}]⟧${e.sub ? ` ⟦s:${e.sub}⟧` : ""}`);
    const gives = x.ht.gives.on ? (nm(x.ht.gives.fx) || x.ht.gives.fxName) : "";
    const what = [d.length ? `take ${andJoin(d)} damage` : "", gives ? `gain ⟦a:${gives}⟧` : ""].filter(Boolean);
    out.push(`⟦h:HT: ${htPatterns(x.ht).map(k => PAT[k]).join(", ")}⟧ ${whoInside(x.ht, me)} ${andJoin(what) || "…"}${rowWhen(x.ht)}.`);
  }
  if (x.diff.on) {
    const w = x.diff.who === "all" ? (x.diff.self ? "every creature" : `every creature but ${me}`) : `${x.diff.who}${x.diff.self ? ` and ${me}` : ""}`;
    out.push(`Its squares are Difficult Terrain for ${w}${rowWhen(x.diff)}.`);
  }
  if (x.guard.on) out.push(`${whoInside(x.guard, me)} gain Guard equal to ${formulaWords(x.guard.formula)} at the start of each of their turns${rowWhen(x.guard)}.`);
  return out;
}
/** A part row's summary: "Enemies · Consecrated", "Allies · 1d4 (avg 2.5) a turn", "Everyone · Entering, Turn · 1d8 Fire", "Enemies". */
export function insideSummary(insideIn, key, ctx = {}) {
  const x = normInside(insideIn), r = x[key];
  if (key === "carries") {
    const on = x.carries.filter(c => c.on);
    return on.length ? on.map(c => `${WHO[c.who]} · ${ctx.names?.[c.fx] || c.fxName || "(none dropped)"}${rowWhen(c, "sum")}`).join(" ; ") : "off";
  }
  if (!r?.on) return "off";
  const w = WHO[r.who], wn = rowWhen(r, "sum");
  if (key === "carry" || key === "carry2") return `${w} · ${ctx.names?.[r.fx] || r.fxName || "(none dropped)"}${wn}`;
  if (key === "heal" || key === "guard") { const a = diceAvg(r.formula); return `${w} · ${r.formula}${a !== null ? ` (avg ${a})` : ""} a turn${wn}`; }
  if (key === "ht") return `${w} · ${htPatterns(r).map(k => PAT[k]).join(", ")} · ${r.list.map(d => `${d.dice}${d.sub ? ` ${SUB(d.sub)}` : ""}`).join(" + ")}${wn}`;
  return `${w}${wn}`;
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
  if (zone?.rows) return insideFor(zone.rows, zone.ctx);   // v0.0.744: a row's `when` against the placing Action's context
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

/* ------------------------------------------------------------------ the options of each kind (v0.0.737) */
// One entry per field a kind keeps (a dotted path; a path covers the fields under it): `readers`, the modules that read it at play time (fxrules.mjs:
// the model itself reads it, as the gate, a sentence or a matcher); `match`, a pattern for the reader when the field's last name is too common;
// `pane`, the editor pane shows it; `dead`, why nothing reads it (kept in data, hidden from the editor). Test t493 holds the list to the code.
const o = (readers, x = {}) => ({ readers: readers.split(" ").filter(Boolean).map(f => `${f}.mjs`), ...x });
const P = { pane: true };
const dead = why => ({ readers: [], dead: why });
const OPTIONS_act = {
  dir: o("effects automation", P), filter: o("effects", P), attrs: o("effects actionrows"), from: o("effects actionrows", P),
  vs: o("effects bonus", P), targetUuid: o("effects"), uses: o("effects rulequery", P), sees: o("fxrules", P), origin: o("fxrules", P),
  "bb.on": o("effects", { ...P, match: "bb\\??\\.on" }), "bb.boons": o("effects", P), "bb.banes": o("effects", P), "bb.favored": o("effects", P), "bb.doomed": o("effects", P),
  "bb.name": o("effects", { ...P, match: "bb\\??\\.name" }), "bb.byValue": o("effects", P),
  "emp.on": o("effects", { ...P, match: "emp\\??\\.on" }), "emp.emp": o("effects", { match: "emp\\.emp" }),
  "emp.mode": dead("never read: the Empowered part is always Empowered 1 (effects.mjs damageSteps)"),
  "emp.enf": dead("never read: no rule makes Enfeebled (its roll-dialog button is gone since v0.0.407)"),
  "dmg.on": o("bonus", { ...P, match: "dmg\\??\\.on" }), "dmg.list": o("bonus actionrows", P),
  "ign.on": o("automation", { ...P, match: "ign\\??\\.on" }), "ign.low": o("automation", { ...P, match: "ign\\[" }), "ign.medium": o("automation", { ...P, match: "ign\\[" }),
  "ign.high": o("automation", { ...P, match: "ign\\[" }), "ign.range": o("automation", P), "ign.engaged": o("automation", P), "ign.engagedTarget": o("automation", P),
  "ign.coverLower": o("automation", P), "ign.coverHigher": o("automation", P), "ign.daunted": o("automation"), "ign.ignoreCond": o("automation", P), "ign.flankAny": o("flanking", P),
  "note.on": o("effects", { ...P, match: "note\\??\\.on" }), "note.title": o("effects", P), "note.text": o("effects", P)
};
const OPTIONS_value = {
  stat: o("defense speedmods attrmods", P), which: o("defense", P), val: o("defense speedmods attrmods", P), mode: o("defense speedmods", P),
  name: o("defense speedmods", { ...P, match: "r\\.name" }), vs: o("defense", P), tags: o("defense", P), byValue: o("speedmods", P), min: o("speedmods", P),
  sees: o("fxrules", P), origin: o("fxrules", P), rally: o("automation", P), rallyRange: o("automation"),
  rw: o("ccdamage", P), rwSub: o("ccdamage", P), rwVal: o("ccdamage", P), freqWhich: o("usage", P), attrs: o("attrmods", P),
  own: o("fxrules", { ...P, match: "own\\?\\.on" })   // only on a `resist` rule while it is on (resistApplies)
};
const OPTIONS_ap = {
  mode: o("combat", P), amount: o("combat", P), byValue: o("combat", P), carryToRegain: o("conditions", P),
  endAfterSpend: o("combat", P),   // read for `regain` only (Slowed ends at the end of the turn); the pane shows it for that mode only
  maxDelta: dead("never read: Max AP always moves with Quickened and Slowed (combat.mjs apMax)")
};
const OPTIONS_moment = {
  trigger: o("automation states triggers actions", P), do: o("automation states triggers actions", P),
  dmg: o("condrules effects", P), pool: o("condrules", P), sub: o("condrules", P),
  formula: dead("only heal and guard read it, and no trigger runs them (moment.pairs)"),
  fx: o("automation triggers", P), fxName: o("blood"), range: o("states", P), dmgPool: o("triggers", P), dmgSub: o("triggers", P), dmgTag: o("triggers", P),
  "msg.to": o("automation", P), "msg.text": o("automation", P),
  // the trigger afterAction's own fields (kept on the rule only for it): fxrules.mjs afterActionMatches and grantedValue
  filter: o("fxrules", P), minAp: o("fxrules", P), oncePerTurn: o("automation", P), valMode: o("fxrules blood", P), val: o("fxrules", P), valMax: o("fxrules automation", P),
  notOnRelease: o("automation", P),
  once: o("actions")   // kept only when set ("encounter": enemyStrikeMiss once an encounter)
};
const OPTIONS_grant = {
  item: o("automation rulequery", P), itemName: o("automation rulequery"), itemType: o("automation rulequery"), valued: o("effects"),
  src: o("fxrules"), val: o("effects", P), valMode: o("effects", P), origin: o("fxrules", P), when: o("automation", P), amode: o("automation rulequery", P),
  uses: o("rulequery", P), ap: o("automation", P), bbn: o("rulequery", P), bbk: o("rulequery", P), distinct: o("rulequery", P), wait: o("hud", P), asR: o("automation"),
  riders: o("rulequery", P), pool: o("triggers", P), sub: o("triggers", P), tag: o("triggers", P),
  "msg.on": o("automation", { ...P, match: "msg\\?\\.on" }), "msg.to": o("automation", P), "msg.text": o("automation", P)
};
const OPTIONS_modact = {
  mode: o("hooks fists mastery", P), targetBasic: o("hooks", P), lineText: o("actions cardmodel", P), againOf: o("actions", P),
  extraD: o("actions", P), extraDTier: o("actions", P), spendAp: o("actions", P), spendDice: o("hooks", P), spendTiers: o("actions", P),
  spendPer: dead("never read: the spend is once an encounter (actions.mjs onceUsed)"),
  markKind: o("hooks", P), fromAp: o("hooks", P), toAp: o("hooks", P), squares: o("hooks", P), weapon: o("fists", P), gl: o("fists", P), prop: o("fists", P),
  mprop: o("mastery", P), mval: o("mastery", P), spec: o("actions", P), whenUse: o("actions", P), critical: o("actions", P), effects: o("actions", P)
};
const OPTIONS_limit = {
  chosen: o("effects", P), noReactions: o("condrules", P), blockActions: o("condrules", { ...P, match: "blockActions" }), blockDrag: o("move", P), moveDir: o("move", P), moveHow: o("move", P),
  allTerrainDifficult: o("move", P), passCreatures: o("move", P), noCreatureDt: o("move", P), noConsumables: o("actions", P), sees: o("fxrules"), origin: o("fxrules", P),
  ignoreDifficultTerrain: o("move", P), noMoveReactions: o("condrules", P), noActionReactions: o("condrules", P)   // the last three: kept only when true
};
const OPTIONS_sense = {
  sight: o("senses", P), perceiveShift: o("senses", P), shiftWho: o("senses", P), shiftExcludeOrigin: o("senses", P),
  "light.on": o("effects", { ...P, match: "light\\??\\.on" }), "light.bright": o("effects", P), "light.dim": o("effects", P), "light.color": o("effects", P), "light.alpha": o("effects", P),
  "light.anim": o("effects", P), "light.aspeed": o("effects", P), "light.aint": o("effects", P),
  grant: o("senses", { match: "rule\\?\\.grant" })   // a sense it gives (Stone-Sense); kept only when named; written in content, not the pane
};
const OPTIONS_aura = { size: o("aura", P), inside: o("aura areafx", P), show: o("areafx", P), outline: o("areafx", P), fill: o("areafx", P) };
const OPTIONS_core = { behavior: o("rulequery", P) };
const OPTIONS__gate = {
  minEsc: o("fxrules", P), sees: o("fxrules", P), origin: o("fxrules", P), selfState: o("fxrules", P), targetState: o("fxrules", P),
  turnMove: o("fxrules", P),   // both read since v0.0.740 (rulequery.mjs factsOf reads the moveState flag)
  hasCond: o("fxrules", P), lacksCond: o("fxrules", P), when: o("fxrules", P)
};
/** The moment kind: which Do each trigger runs (the readers: automation, states, mark, triggers, actions, combat). A pair not here does nothing. */
export const MOMENT_PAIRS = {
  turnStart: ["grantEffect", "message"], turnEnd: ["damage"], encStart: ["grantEffect", "message"], onDamage: ["grantEffect"], markDown: ["escalation", "message"],
  allyState: ["escalation"], damagedDown: ["escalation"], afterAction: ["grantEffect"], enemyStrikeMiss: ["escalation"]
};

/* ------------------------------------------------------------------ the kind registry (v0.0.737, the engine: Stage 1) */
// Each of the 10 kinds in one place: its defaults, how it is normalized, its sentence, its list label, when it does nothing yet, which way it
// leans (Buff / Debuff), and its options (each field: the modules that read it, whether the editor pane shows it, or why it is dead). normRule,
// sentence, ruleLabel, isEmptyRule and rulequery.mjs effectPolarity dispatch here. `_gate` holds the options of the shared "When it works" gate.
const nmOf = ctx => u => ctx?.names?.[u] || "";
export const KINDS = {
  act: {
    defaults: () => ({ dir: "by", filter: { all: [], any: [], not: [] }, attrs: [], from: [], vs: "any", targetUuid: "", uses: "every", sees: false, origin: "",
      bb: { on: false, boons: 0, banes: 0, favored: false, doomed: false, name: "", byValue: false }, emp: { on: false, mode: "set", emp: 1, enf: 0 },
      dmg: { on: false, list: [dmgEntry()] }, ign: { on: false, low: false, medium: false, high: false, range: "none", engaged: false, engagedTarget: false, coverLower: false, coverHigher: false, daunted: false, ignoreCond: [], flankAny: false },
      note: { on: false, title: "", text: "" } }),
    normalize(x, r) {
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
    },
    sentence(r, ctx, { who, nm, esc0, gc }) {
      const p = payload(r);
      if (!p.length) return "Does nothing yet: switch on a part below.";
      let sc = actScope(r);
      if (r.vs !== "any") sc += `${r.dir === "by" ? " against " : " made by "}${VS_WORD(r.vs, who, nm(r.targetUuid))}`;
      if (r.uses === "round") sc += ", once a round";   // v0.0.680 (Lucas on Dirty Fighting: the player picks when): was "the first each round"
      if (r.sees) sc += `, while they see ⟦a:${who}⟧`;
      let s = `${sc}${gc}${esc0}: ${andJoin(p)}`;
      if (r.dmg.on) for (const d of r.dmg.list) { if (d.fx) s += `; the target gains ⟦a:${nm(d.fx) || d.fxName || "an Effect"}⟧${tiersT(d.tiers)}`; if (d.text) s += `; ${tiersT(d.tiers).trim() || "on any tier"}: ${d.text}`; }
      return `${s}.`;
    },
    label(r, ctx) {
      let t = "";
      const p = payload(r, false).map(plainText); if (r.dmg.on) p.push(...r.dmg.list.map(d => `+${formulaWords(d.dice).replace(/the origin's /g, "")}${d.sub ? ` ${SUB(d.sub)}` : ""}`)); t = p.join(", ") || "(empty)"; return t;
    },
    isEmpty: r => !payload(r).length,
    polarity(r) {
      let buff = 0, debuff = 0;
      if (r.bb.on) {
        if (r.dir === "by") {
          if (r.bb.boons || r.bb.favored) buff++;
          if (r.bb.banes || r.bb.doomed) debuff++;
        } else {
          if (r.bb.boons || r.bb.favored) debuff++;
          if (r.bb.banes || r.bb.doomed) buff++;
        }
      }
      if (r.emp.on) buff++;
      if (r.dmg.on) { if (r.dir === "by") buff++; else debuff++; }
      if (r.ign.on) buff++;
      return { buff, debuff };
    },
    options: OPTIONS_act
  },
  value: {
    defaults: () => ({ stat: "defense", which: "all", val: "1", mode: "bonus", name: "", vs: "any", tags: [], byValue: false, min: "", sees: false, origin: "", rally: "@origin.pow + 2", rallyRange: 0, rw: "resist", rwSub: "", rwVal: 1, freqWhich: "round" }),
    normalize(x, r) {
      x.stat = ["defense", "speed", "rally", "resist", "uses", "guard", "attribute"].includes(x.stat) ? x.stat : "defense";
      // the Scoundrel's Foundry pass (E2; Chapter 8, Riled, Winded): the Attributes it changes; kept on the rule only for that stat
      if (x.stat === "attribute") x.attrs = [...new Set((r?.attrs ?? []).filter(a => a in (T().attributes ?? {})))]; else delete x.attrs; x.mode = ["bonus", "inc", "set"].includes(x.mode) ? x.mode : "bonus";
      x.name = ["field", "pressure", "support"].includes(x.name) ? x.name : ""; x.which = x.which in T().defenseKinds ? x.which : "all";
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
    },
    sentence(r, ctx, { who, nm, esc0, gc }) {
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
      const what = r.stat === "defense" ? (r.which === "all" ? "every Defense" : ({ armor: "Armor Defense", ward: "Ward Defense", steadiness: "Steadiness" }[r.which] ?? `Defense ${T().defenseKinds[r.which]}`)) : "every Speed";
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
    },
    label(r, ctx) {
      let t = "";
      if (r.stat === "guard") t = `Guard ${formulaWords(r.val).replace(/the origin's /g, "")}`;
      else if (r.stat === "uses") t = r.freqWhich === "encounter" ? "Own Encounter Actions a second time" : "Own Round Actions twice per turn-cycle";
      else t = r.stat === "rally" ? "Rally Points heal more" : plainText(sentence(r, ctx)).replace(/\.$/, "").replace(/, while.*/, "").replace(/, only against the damage of its own (.*)$/, " (own $1)").replace(/ damage from their own (.*)$/, " (own $1)").replace(/^Immune to /, "Immune ").replace(/^Has /, "");
      return t;
    },
    isEmpty: r => (r.stat === "resist" && !r.rwSub) || (r.stat === "guard" && !String(r.val ?? "").trim()),
    polarity(r) {
      let buff = 0, debuff = 0;
      if (r.stat === "rally" || r.stat === "uses" || r.stat === "guard") buff++;
      else if (r.stat === "resist") { if (r.rw === "weak") debuff++; else buff++; }
      else if (r.stat === "attribute") { if ((Number(r.val) || 0) < 0) debuff++; else buff++; }   // E2: Riled, Winded
      else if (r.stat === "defense" || r.stat === "speed") {
        const n = Number(r.val);
        if (r.mode === "set" && r.stat === "speed") {
          if (String(r.val).includes("/") || (Number.isFinite(n) && n === 0)) debuff++; else buff++;
        } else if (Number.isFinite(n)) {
          if (n > 0) buff++; else if (n < 0) debuff++;
        } else buff++;
      }
      return { buff, debuff };
    },
    options: OPTIONS_value
  },
  ap: {
    defaults: () => ({ mode: "turnStart", amount: "1", byValue: false, maxDelta: true, carryToRegain: false, endAfterSpend: false }),
    normalize(x, r) {
      x.mode = ["turnStart", "regain", "loseNow"].includes(x.mode) ? x.mode : "turnStart";
      x.amount = String(x.amount ?? "1");
      x.byValue = !!x.byValue; x.maxDelta = !!x.maxDelta; x.carryToRegain = !!x.carryToRegain; x.endAfterSpend = !!x.endAfterSpend;
    },
    sentence(r, ctx, { who, nm, esc0, gc }) {
      const amt = formulaWords(r.amount), n = Number(r.amount), neg = isNum(r.amount) && n < 0;
      const signed = `${!neg && isNum(r.amount) && n > 0 ? "+" : ""}${amt} AP`;
      const mark = neg ? `⟦b:${signed}⟧` : `⟦o:${signed}⟧`;
      let s = "";
      if (r.mode === "loseNow") s = `Loses ${r.byValue ? "its value in" : amt} AP immediately${r.carryToRegain ? " (any remainder reduces its next turn's AP)" : ""}; then it ends`;
      else if (r.mode === "regain") s = `Regains ${mark}${r.byValue ? " (times its value)" : ""} at the end of its turn${r.maxDelta ? " (changes Max AP)" : ""}${r.endAfterSpend ? "; ends after it spends AP" : ""}`;
      else s = `Starts each turn with ${mark}${r.byValue ? " (times its value)" : ""}${r.maxDelta ? " (changes Max AP)" : ""}`;
      return `${s}${gc}${esc0}.`;
    },
    label(r, ctx) {
      let t = "";
      const n = Number(r.amount), sign = isNum(r.amount) && n > 0 ? "+" : "";
      t = r.mode === "loseNow" ? `Lose ${r.byValue ? "value in" : r.amount} AP now` : `${r.mode === "regain" ? "Regain" : "Turn start"} ${sign}${r.amount} AP${r.byValue ? " × value" : ""}`;
      return t;
    },
    isEmpty: r => false,
    polarity(r) {
      let buff = 0, debuff = 0;
      const n = Number(r.amount);
      if (r.mode === "loseNow") debuff++;
      else if (Number.isFinite(n) && n < 0) debuff++;
      else buff++;
      return { buff, debuff };
    },
    options: OPTIONS_ap
  },
  moment: {
    defaults: () => ({ trigger: "turnEnd", do: "damage", dmg: "1d6", pool: "B", sub: "", formula: "1d4", fx: "", fxName: "", range: 0, dmgPool: "any", dmgSub: "", dmgTag: "",
      msg: { to: "owners", text: "" },   // v0.0.634 (I4 slice 3): a message is text only; an Action at a moment is a grant (its question) or a Reaction
      // v0.0.612 (Sorcerer S31, the trigger "afterAction"; kept on a rule only while that is its trigger): the Action's filter, its least AP, once a turn,
      // and how a valued Effect is granted (set / increase by `val`, at most `valMax`, 0 = no cap; not when a release went into the Action)
      filter: { all: [], any: [], not: [] }, minAp: 0, oncePerTurn: false, valMode: "set", val: 1, valMax: 0, notOnRelease: false }),
    normalize(x, r) {
      x.trigger = ["turnStart", "turnEnd", "encStart", "onDamage", "markDown", "allyState", "damagedDown", "afterAction", "enemyStrikeMiss"].includes(x.trigger) ? x.trigger : "turnEnd";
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
    },
    sentence(r, ctx, { who, nm, esc0, gc }) {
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
    },
    label(r, ctx) {
      const nm = nmOf(ctx);
      let t = "";
      const tr = { turnStart: "Turn start", turnEnd: "Turn end", encStart: "Encounter", onDamage: "On damage", markDown: "Mark Down", allyState: "Ally Bloodied/Down", damagedDown: "Damaged Down", afterAction: "After an Action", enemyStrikeMiss: "Enemy Strike miss" }[r.trigger] ?? r.trigger;
      const up = r.trigger === "afterAction" && r.do === "grantEffect" ? (r.valMode === "increase" ? ` +${r.val}` : r.val > 1 ? ` ${r.val}` : "") : "";
      const act = r.do === "damage" ? `${r.dmg}${r.sub ? ` ${SUB(r.sub)}` : ""}` : r.do === "heal" ? `Heal ${r.formula}` : r.do === "guard" ? `Guard ${r.formula}` : r.do === "grantEffect" ? `${nm(r.fx) || r.fxName || "(empty)"}${up}` : r.do === "escalation" ? "Escalation +1" : "Message";
      t = `${tr}: ${act}`;
      return t;
    },
    isEmpty: r => r.do === "grantEffect" && !r.fx && !r.fxName,
    polarity(r) {
      let buff = 0, debuff = 0;
      if (r.do === "damage") debuff++;
      else if (["heal", "guard", "escalation"].includes(r.do)) buff++;
      return { buff, debuff };
    },
    options: OPTIONS_moment,
    pairs: MOMENT_PAIRS
  },
  grant: {
    defaults: () => ({ item: "", itemName: "", itemType: "", valued: false, src: "", val: 1, valMode: "set", origin: "", when: "lasts", amode: "has", uses: 1, ap: 0, bbn: 0, bbk: "boons", distinct: false, wait: false, asR: false,
      riders: [], pool: "any", sub: "", tag: "", msg: { on: false, to: "owners", text: "" } }),
    normalize(x, r) {
      x.val = clamp(x.val, 0, 20); x.uses = clamp(x.uses, 1, 20); x.ap = clamp(x.ap, 0, 4); x.bbn = clamp(x.bbn, 0, 5); x.bbk = x.bbk === "banes" ? "banes" : "boons";
      x.valMode = ["set", "increase", "halfLevel"].includes(x.valMode) ? x.valMode : "set";
      const okWhen = x.itemType === "action" ? ["lasts", "turn", "enc", "markDown"] : ["lasts", "turn", "enc", "damage", "markDown"];
      if (!okWhen.includes(x.when)) x.when = "lasts";
      // v0.0.632 (I4, Lucas's steps 1 and 5): "offers", an Action the creature already has shown in the HUD's Situational tab while the rule works
      // (Prone: Stand and Crawl); only "while it lasts" (a moment's offer is a grant of uses, which asks its question)
      x.amode = x.amode === "uses" ? "uses" : (x.amode === "offers" && x.itemType === "action" && x.when === "lasts") ? "offers" : "has"; x.pool = ["any", "B", "M"].includes(x.pool) ? x.pool : "any"; x.sub = subOk(x.sub);
      x.wait = !!x.wait; x.asR = !!x.asR;
      x.riders = (x.riders ?? []).slice(0, 2).map(rd => ({ tiers: tiersOf(rd.tiers ?? [3]), text: String(rd.text ?? ""), crit: !!rd.crit }));
      x.msg.to = ["owners", "all"].includes(x.msg.to) ? x.msg.to : "owners";
    },
    sentence(r, ctx, { who, nm, esc0, gc }) {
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
          for (const rd of r.riders) s += `; ${rd.crit ? "on a Critical" : (tiersT(rd.tiers).trim() || "on any tier")}, ${rd.text || "…"}`;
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
    },
    label(r, ctx) {
      const nm = nmOf(ctx);
      let t = "";
      const name = nm(r.item) || r.itemName;
      if (!name) { t = r.msg.on ? "Message" : "Grants (empty)"; return t; }
      const w = { lasts: "", turn: "Each turn: ", enc: "Each encounter: ", damage: "On damage: ", markDown: "Mark Down: " }[r.when] ?? "";
      t = r.itemType === "action" ? `${w}${r.amode === "offers" ? "Offers " : r.amode === "has" && r.when === "lasts" ? "Has " : "use of "}${name}` : `${w}${name}${r.valued ? ` ${r.val}` : ""}`;
      return t;
    },
    isEmpty: r => !(r.item || r.itemName || r.msg.on),
    polarity(r) {
      let buff = 0, debuff = 0;
      if (r.itemType === "action" && r.amode !== "offers") buff++;   // v0.0.632: an offer is no buff (Prone stays a debuff)
      return { buff, debuff };
    },
    options: OPTIONS_grant
  },
  modact: {
    defaults: () => ({ mode: "mastery", targetBasic: "basicWeaponAttack", lineText: "", extraD: 0, extraDTier: 3, spendAp: 0, spendPer: "encounter", spendDice: "", spendTiers: [2, 3],
      markKind: "", fromAp: 1, toAp: 0, squares: 1, weapon: "fists", gl: "loses", prop: "nonthreatening", mprop: "projectile", mval: 3, spec: "", whenUse: "always", critical: "", effects: "" }),
    normalize(x, r) {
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
    },
    sentence(r, ctx, { who, nm, esc0, gc }) {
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
    },
    label(r, ctx) {
      let t = "";
      if (r.mode === "weaponProp") t = `${r.weapon === "fists" ? "Fists" : "Weapons"} ${r.gl === "gains" ? "gain" : "lose"} ${T().removableProps?.[r.prop] ?? T().weaponTraits?.[r.prop] ?? r.prop}`;
      else if (r.mode === "mastery") t = `Starting Mastery ${r.mval}`;
      else if (r.mode === "evadeMore") t = `Evade +${plural(r.squares, "square")}`;
      else if (r.mode === "apCost") t = `${r.spec || basicLabel(r.targetBasic)} (${r.toAp} AP)`;
      else if (r.mode === "basicLine") t = `${basicLabel(r.targetBasic)}${lineState(r) ? ` (${TARGET_STATES[lineState(r)]})` : ""}`;
      else t = `Modify ${r.spec || "Action"}`;
      return t;
    },
    isEmpty: r => false,
    polarity(r) {
      let buff = 0, debuff = 0;
      buff++;
      return { buff, debuff };
    },
    options: OPTIONS_modact
  },
  limit: {
    defaults: () => ({ chosen: false, noReactions: "", blockActions: { on: false, traits: [], basic: [], exceptBasic: [], freqs: [] }, blockDrag: false, moveDir: "", moveHow: "difficult", allTerrainDifficult: false, passCreatures: false, noCreatureDt: false, noConsumables: false, sees: false, origin: "" }),
    normalize(x, r) {
      x.noReactions = ["", "all", "vsOrigin"].includes(x.noReactions) ? x.noReactions : "";
      // the Scoundrel's Foundry pass (Chapter 8, Staggered (X)): what it blocks is chosen when it is applied (Reactions, a Frequency or a trait):
      // createEffect fills it in with chosenBlock (the condition window's type, a card's x:)
      x.chosen = !!x.chosen;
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
    },
    sentence(r, ctx, { who, nm, esc0, gc }) {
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
    },
    label(r, ctx) {
      let t = "";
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
      return t;
    },
    isEmpty: r => !(r.chosen || r.noReactions || r.blockActions.on || r.blockDrag || r.moveDir || r.allTerrainDifficult || r.ignoreDifficultTerrain || r.passCreatures || r.noCreatureDt || r.noConsumables || r.noMoveReactions || r.noActionReactions),
    polarity(r) {
      let buff = 0, debuff = 0;
      if (r.noReactions || r.blockActions?.on || r.blockDrag || r.moveDir || r.allTerrainDifficult || r.noConsumables) debuff++;
      if (r.passCreatures || r.noCreatureDt || r.ignoreDifficultTerrain || r.noMoveReactions || r.noActionReactions) buff++;   // v0.0.734: v0.0.703's three
      return { buff, debuff };
    },
    options: OPTIONS_limit
  },
  sense: {
    defaults: () => ({ sight: "", perceiveShift: 0, shiftWho: "enemies", shiftExcludeOrigin: true, light: { on: false, bright: 1, dim: 2, color: "#ffd27a", alpha: 0.5, anim: "", aspeed: 5, aint: 5 } }),
    normalize(x, r) {
      x.sight = ["", "none", "obscured"].includes(x.sight) ? x.sight : "";
      x.perceiveShift = clamp(x.perceiveShift, -1, 1);
      x.shiftWho = ["enemies", "allies", "all"].includes(x.shiftWho) ? x.shiftWho : "enemies";
      x.shiftExcludeOrigin = x.shiftExcludeOrigin !== false;
      const lt = x.light ?? {};
      x.light = { on: !!lt.on, bright: clamp(lt.bright ?? 1, 0, 30), dim: clamp(lt.dim ?? 2, 0, 30), color: String(lt.color || "#ffd27a"), alpha: Math.min(1, Math.max(0, Number(lt.alpha ?? 0.5) || 0)), anim: String(lt.anim ?? ""), aspeed: clamp(lt.aspeed ?? 5, 0, 10), aint: clamp(lt.aint ?? 5, 0, 10) };
      // v0.0.734 (the Effects audit): the sense keeps its need (senseneeds.mjs: Stone-Sense's "ground"; none: any creature)
      if (r?.grant?.name && r?.grant?.gives) x.grant = { name: String(r.grant.name), gives: String(r.grant.gives), range: clamp(r.grant.range, 0, 99), note: String(r.grant.note ?? ""), needs: String(r.grant.needs || "none") }; else delete x.grant;
    },
    sentence(r, ctx, { who, nm, esc0, gc }) {
      const parts = [];
      if (r.sight === "none") parts.push("Can't see (all creatures are Unsensed by sight)");
      else if (r.sight === "obscured") parts.push("All creatures are at least Obscured to its sight");
      if (r.perceiveShift) parts.push(`${WHO[r.shiftWho] || "Enemies"}${r.shiftExcludeOrigin ? ` (except ⟦a:${who}⟧)` : ""} perceive it ${r.perceiveShift > 0 ? "1 step better" : "1 step worse"}`);
      if (r.grant?.name) parts.push(`Has ⟦a:${r.grant.name}⟧ (${r.grant.range} sq.): perceives creatures as ${cap(r.grant.gives)}${r.grant.needs && r.grant.needs !== "none" ? ` (${String(SENSE_NEEDS[r.grant.needs]?.short ?? r.grant.needs).toLowerCase()})` : ""}`);   // v0.0.734
      if (r.light.on) parts.push(`Sheds Bright light in a ${r.light.bright} Emanation and Dim light ${r.light.dim} squares further`);
      if (!parts.length) return "Does nothing yet: switch on a sense or light setting below.";
      return `${parts.join("; ")}${gc}${esc0}.`;
    },
    label(r, ctx) {
      let t = "";
      const bits = [];
      if (r.sight === "none") bits.push("Blinded (no sight)");
      else if (r.sight === "obscured") bits.push("Sight Obscured");
      if (r.perceiveShift) bits.push(`Perceived ${r.perceiveShift > 0 ? "+1" : "-1"} step`);
      if (r.light.on) bits.push(`Light ${r.light.bright} / ${r.light.dim}`);
      if (r.grant?.name) bits.push(`${r.grant.name}${r.grant.range ? ` ${r.grant.range} sq` : ""}`);
      t = bits.join(", ") || "(empty)";
      return t;
    },
    isEmpty: r => !(r.sight || r.perceiveShift || r.light.on || r.grant?.name),
    polarity(r) {
      let buff = 0, debuff = 0;
      if (r.sight || r.perceiveShift > 0) debuff++;
      if (r.perceiveShift < 0 || r.light?.on || r.grant?.name) buff++;
      return { buff, debuff };
    },
    options: OPTIONS_sense
  },
  aura: {
    defaults: () => ({ size: "2", inside: insideDefault({ carry: { on: true, self: true } }), show: true, outline: "", fill: "" }),   // v0.0.327 (PACK ZONE): per-row Who,
    normalize(x, r) {
      x.size = String(x.size ?? "1") || "1";
      // v0.0.327 (PACK ZONE): the Aura's one Affects and "And this creature itself" became each row's Who (an older rule: its Carries row gets them)
      if (!r?.inside) x.inside = insideDefault({ carry: { on: r?.carry?.on ?? true, who: ["allies", "enemies", "all"].includes(r?.aff) ? r.aff : "allies", self: r?.self ?? true, fx: r?.carry?.fx ?? "", fxName: r?.carry?.fxName ?? "" } });
      x.inside = normInside(r?.inside ?? x.inside); delete x.aff; delete x.self; delete x.carry;
    },
    sentence(r, ctx, { who, nm, esc0, gc }) {
      const sz = isNum(r.size) ? r.size.trim() : `(equal to ${formulaWords(r.size)})`;
      const x = insideSentences(r.inside, { ...ctx, selfName: "this creature", names: ctx.names });
      return `Aura ${sz}: ${x.join(" ") || "…"}${gc}${esc0}`.replace(/\.?$/, ".");
    },
    label(r, ctx) {
      const nm = nmOf(ctx);
      let t = "";
      const carries = r.inside.carries.filter(c => c.on).map(c => nm(c.fx) || c.fxName || "(empty)");
      const bits = [...carries, r.inside.heal.on ? `heal ${r.inside.heal.formula}` : "", r.inside.guard.on ? `guard ${r.inside.guard.formula}` : "", r.inside.ht.on ? `HT ${r.inside.ht.list.map(d => `${d.dice}${d.sub ? ` ${SUB(d.sub)}` : ""}`).join(" + ")}` : "", r.inside.diff.on ? "Difficult" : ""].filter(Boolean);
      t = `Aura ${String(r.size).replace(/@origin\./g, "")}: ${bits.join(" + ") || "(empty)"}`;
      return t;
    },
    isEmpty: r => !insideActive(r.inside),
    polarity(r) {
      let buff = 0, debuff = 0;
      buff++;
      return { buff, debuff };
    },
    options: OPTIONS_aura
  },
  core: {
    defaults: () => ({ behavior: "lowPosture" }),
    normalize(x, r) {
      x.behavior = x.behavior in CORE_BEHAVIORS ? x.behavior : "lowPosture";
    },
    sentence(r, ctx, { who, nm, esc0, gc }) {
      return `${CORE_BEHAVIORS[r.behavior]?.sentence ?? "Core behavior."}${gc ? ` (${gc.slice(2)})` : ""}${esc0}`;
    },
    label(r, ctx) {
      let t = "";
      t = CORE_BEHAVIORS[r.behavior]?.label ?? r.behavior; return t;
    },
    isEmpty: r => false,
    polarity(r) {
      let buff = 0, debuff = 0;
      if (["heldInReach", "forcedMoveLock", "lowPosture", "exhaustedSleep"].includes(r.behavior)) debuff++;
      return { buff, debuff };
    },
    options: OPTIONS_core
  },
  _gate: { options: OPTIONS__gate }
};

/* ------------------------------------------------------------------ the hover card */
/**
 * The hover card's text, built from the rules and Ends (plain, no colors). NEW: rules that share "While they see {origin}" with the same origin are
 * written once: "While they see Ogre Chieftain: 1 Bane on their Rolls and they can't willingly move closer to it."
 */
/** A rule that does nothing yet (a new one): left out of the hover card. */
export function isEmptyRule(rIn) {
  const r = normRule(rIn);
  return !!KINDS[r.kind]?.isEmpty(r);
}
export function hoverCardText(rulesIn, endsIn, ctx = {}) {
  const rules = (rulesIn ?? []).map(normRule).filter(r => !isEmptyRule(r));
  const groups = new Map(), out = [];
  for (const r of rules) {
    const mergeMove = (r.kind === "limit" && r.moveDir && !r.noReactions && !r.blockActions.on && !r.blockDrag && !r.allTerrainDifficult && !r.passCreatures && !r.noCreatureDt && !r.noConsumables && !r.ignoreDifficultTerrain && !r.noMoveReactions && !r.noActionReactions);
    if (r.sees && (r.kind === "act" || mergeMove) && !saidFromTermsOk(r)) { const k = r.origin || ""; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); }
    else out.push(plainText(sentence(r, ctx)));
  }
  const g = [...groups.entries()].map(([k, rs]) => {
    const who = k ? (ctx.names?.[k] ?? ORIGIN(ctx)) : ORIGIN(ctx);
    if (rs.length === 1) return plainText(sentence(rs[0], ctx));
    const lite = rs.map(r => {
      if (r.kind === "limit") {
        const mv = { dirm: r.moveDir, how: r.moveHow };
        return mv.how === "difficult" ? `${lowFirst(moveWords(mv, "it"))} for them` : `they ${lowFirst(moveWords(mv, "it"))}`;
      }
      return `${andJoin(payload(r).map(plainText))} on ${actScope(r, true)}${r.vs !== "any" ? `${r.dir === "by" ? " against " : " made by "}${plainText(VS_WORD(r.vs, who))}` : ""}${r.uses === "round" ? ", once a round" : ""}`;
    });
    return `While they see ${who}: ${andJoin(lite)}.`;
  });
  const body = [...g, ...out].filter(Boolean).join(" ");
  const aimed = rules.some(r => r.kind === "act" && r.vs === "target");   // the Boons' ending: "whose targets include" the creature it is aimed at
  return `${body}${body ? " " : ""}${endsSentence(endsIn, aimed ? { ...ctx, aimed } : ctx)}`.trim();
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
