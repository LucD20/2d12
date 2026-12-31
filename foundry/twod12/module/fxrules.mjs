// v0.0.323 PACK EFFECT-SHEET (Lucas's design: foundry/mockups/effect-sheet-brief.md, the approved look effect-rules-mockups.html, "Prototype C").
// The pure model of an Effect's rules: no Foundry here, the tests load it.
// v0.0.750 (the Effect redesign, stage 5: the breaking version; foundry/mockups/fx-redesign/final-spec.md 2.1, 2.2, 2.5, 2.9): a rule is
// { id, ruleType, when?, ...its head and parts } with the final names; every test is a term of its stored `when` (facts.mjs); a present part means
// on. This file holds the ten types (their heads, parts and the point each part is read at), the normalizers (numbers clamped, nothing reordered
// or dropped), the sparse form an item stores, the sentences, Ends, a Zone's and an Aura's rows, and ruleIssues (the check of 2.5).
import { TWOD12 } from "./config.mjs";
import { areaWords, lineCost } from "./linearea.mjs";
import { bbAmount, bbTag, BB_NAMES } from "./calc.mjs";   // v0.0.780: the name after the amount ("1 Bane (Pressure)")
import { SUBS as SUB_INK } from "./chatcards.mjs";
import { SENSE_NEEDS } from "./senseneeds.mjs";
import { resolve, diceText, valuesOf, formulaWords, numberWords, formulaIssue, diceIssue, cantRead, AREA_NAMES } from "./formula.mjs";
import { askedStretches, toSlug, slugOf, FactSet, testWhen, causeOf, parseFact, slugTable, slugLabel, termWords as factWords, whyWords, unlessLast, termIssues, whenNames, termSubjects, distanceW, HOST_SUBJECTS } from "./facts.mjs";

const T = () => TWOD12;
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, Math.trunc(Number(n)) || 0));
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const andJoin = a => (a.length < 2 ? (a[0] ?? "") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`);
const orJoin = a => (a.length < 2 ? (a[0] ?? "") : `${a.slice(0, -1).join(", ")} or ${a.at(-1)}`);
const cap = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const plural = (n, w) => `${n} ${w}${Number(n) === 1 ? "" : "s"}`;
const isObj = v => !!v && typeof v === "object" && !Array.isArray(v);
let seq = 0;
export const newRuleId = () => `r${Date.now().toString(36)}${(seq++).toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;

/* ------------------------------------------------------------------ the types (final-spec 2.2) */
/** The ten rule types, with the editor's tile. */
const TIMES_WORD = { 2: "double", 3: "triple" };   // v0.0.881: changesAction distance `times`
export const RULE_TYPES = {
  rolls:         { title: "On matching Rolls", tile: "±", cls: "bb", group: "Rolls & Combat" },
  stats:         { title: "Changes a value", tile: "V", cls: "rule", group: "Rolls & Combat" },
  actionPoints:  { title: "AP & Economy", tile: "P", cls: "esc", group: "Rolls & Combat" },
  atMoment:      { title: "At a Moment / Turn Tick", tile: "T", cls: "esc", group: "Triggers & Grants" },
  grants:        { title: "Grants an Effect or Action", tile: "G", cls: "cond", group: "Triggers & Grants" },
  changesAction: { title: "Modifies an Action / Weapons", tile: "W", cls: "wp", group: "Triggers & Grants" },
  limits:        { title: "Limits & Movement", tile: "M", cls: "rule", group: "Limits & Senses" },
  senses:        { title: "Senses & Light", tile: "S", cls: "lt", group: "Limits & Senses" },
  aura:          { title: "Aura", tile: "A", cls: "au", group: "World & Core" },
  coreBehavior:  { title: "Core Engine Behavior", tile: "C", cls: "tk", group: "World & Core" }
};
export const ADD_MENU = [
  ["Rolls & Combat", ["rolls", "stats", "actionPoints"]],
  ["Triggers & Grants", ["atMoment", "grants", "changesAction"]],
  ["Limits & Senses", ["limits", "senses"]],
  ["World & Core", ["aura", "coreBehavior"]]
];

/** The 5 irreducible spatial/subsystem engine behaviors (`coreBehavior`). */
export const CORE_BEHAVIORS = {
  heldInReach:    { label: "Held in Reach (Grabbed)", sentence: "The origin holds them (this occupies one hand; it ends if they are out of Reach; the origin can drag them with an Advance).", help: "Used by Grabbed: tracks hand occupancy, adds Release grip, ends out of the holder's Reach, lets the holder move the target past its Immobilized, and gives the holder Drag." },
  forcedMoveLock: { label: "Forced-Move DC Contest (Immobilized)", sentence: "They are hard to move: unrolled Forced Movement fails; rolled or Save Actions must beat this effect's Action DC; Break Free removes it.", help: "Used by Immobilized: stamps the applying Action's DC on creation, contests Forced Movement before Steadiness, and allows Break Free to end it." },
  lowPosture:     { label: "Low Posture (Prone)", sentence: "They give no Cover to other creatures and can be passed through without Collision. It ends when they Stand.", help: "Used by Prone: removes creature Cover, allows pass-through without Collision, and lets Stand end the effect." },
  cornerPeek:     { label: "Corner Peek (Leaning)", sentence: "They measure Cover from a chosen corner, and their own Cover is 1 level lower (Total becomes High).", help: "Used by Leaning: draws corner dots, nudges the token visually, and measures Cover from the chosen corner." },
  exhaustedSleep: { label: "Resolve Drain & Sleep Loop (Exhausted)", sentence: "Their Resolve is 3 lower (times its value), even below the floor of a third; their Rally Points don't change. At 0 Resolve they make a Mind Save, and again every 12 hours, or fall asleep.", help: "Used by Exhausted: syncs with the character's Exhausted level, drains Resolve, and runs the 0-Resolve Sleep Save loop." }
};
/**
 * v0.0.770 (the Effect redesign, stage 7: one list of moments; stage7-proposal.md section 2). Each moment: its reading point (facts.mjs POINTS),
 * whether a Reaction can be an Interrupt at it (before it), `trigger: false` when none is offered after it (v0.1.3, H6: moment.mjs opens none), the roles its event names, its label, and its words as an
 * Interrupt ("would …") and as a Trigger. A Reaction's trigger ({ moment, when }) and an atMoment rule use this one list (7b).
 */
export const MOMENT_LIST = {
  encounterStart: { point: "N", interrupt: false, trigger: false, roles: [], label: "An encounter starts", trig: "an encounter starts" },
  turnStart: { point: "T", interrupt: false, roles: ["user"], label: "A turn starts", trig: "a creature starts their turn" },
  turnEnd: { point: "T", interrupt: false, roles: ["user"], label: "A turn ends", trig: "a creature ends their turn" },
  actionUse: { point: "U2", interrupt: true, trigger: false, roles: ["user", "target", "action", "weapon"], label: "An Action is used", inter: "a creature would use an Action", trig: "a creature uses an Action" },
  actionRoll: { point: "R2", interrupt: false, roles: ["user", "target", "action", "roll", "weapon"], label: "An Action's roll", trig: "an Action's roll gets its Tier" },
  damage: { point: "D", interrupt: true, roles: ["user", "target", "source", "damage"], label: "Damage", inter: "a creature would deal damage", trig: "a creature deals damage" },
  stateChange: { point: "C", interrupt: false, roles: ["user", "target", "source", "damage"], label: "Bloodied, Strained or Down", trig: "a creature becomes Bloodied or Strained, or goes Down" },
  movement: { point: "M", interrupt: true, roles: ["user"], label: "Movement", inter: "a creature would leave a square", trig: "a creature moves" },
  entering: { point: "M", interrupt: true, roles: ["user"], label: "Entering a square", inter: "a creature would enter a square", trig: "a creature enters a square" },
  forcedMovement: { point: "F", interrupt: true, trigger: false, roles: ["user", "target", "source"], label: "Forced Movement", inter: "a creature would be moved by Forced Movement", trig: "a creature is moved by Forced Movement" },
  save: { point: "V", interrupt: true, trigger: false, roles: ["user", "target", "source"], label: "A Save", inter: "a creature would make a Save", trig: "a creature makes a Save" },
  effectGain: { point: "G", interrupt: true, trigger: false, roles: ["user", "target", "source", "applied"], label: "Gaining an Effect", inter: "a creature would gain an Effect", trig: "a creature gains an Effect" }
};
/** v0.0.771 (stage 7b): the moments an atMoment rule can name (the one list; its readers: automation, states, mark, triggers, condrules, actions, blood).
 *  A rule at turnStart, turnEnd, actionUse or damage says whose (`user:is:self`: the bearer's own; ruleIssues asks for it). */
export const MOMENTS = ["turnStart", "turnEnd", "encounterStart", "actionUse", "actionRoll", "damage", "stateChange", "effectGain"];   // v0.0.879 (E10, Borrowed Pace): effectGain (its origin gains an Effect: effectcopy.mjs)
export const OWN_MOMENTS = ["turnStart", "turnEnd", "actionUse", "damage"];
/** Must a rule at one of them still say whose it is ("user:is:self")? At damage, "target:is:self" says it too: the damage its bearer takes (v0.0.887). */
export const asksWhose = r => r?.ruleType === "atMoment" && OWN_MOMENTS.includes(r.moment) && !whenOf(r).includes("user:is:self") && !(r.moment === "damage" && whenOf(r).includes("target:is:self"));
/** The point each moment is read at (2.5). */
export const MOMENT_POINT = Object.fromEntries(Object.entries(MOMENT_LIST).map(([k, m]) => [k, m.point]));
/** v0.0.771: who a Reaction is used on (`reactsTo`): the creature that does it, the one it is done to, yourself, one you pick, you and your allies. */
export const REACTS_TO = { user: "The triggering creature", target: "The creature it is done to", self: "You", pick: "A creature you pick", group: "You and each ally" };
/** v0.0.772 (stage 7c): what a used Interrupt does to the Effects it holds at effectGain (`heldEffects`): one of them (its user chooses) or all. */
export const HELD_EFFECTS = { preventOne: "One of them isn't put on (you choose)", preventAll: "None of them is put on" };
/** v0.0.771: what a used Interrupt does to the damage it holds (`heldDamage`). */
/** v0.1.42 (Eclipse; Not One Step, v0.0.899): what each Tier of a Reaction does to the Action it answers (system.heldAction { t1, t2, t3 }; moment.mjs doesAt). */
export const HELD_ACTION = { disrupt: "It is disrupted", cancelStretches: "Its Overcast stretches are cancelled" };
/** Where a Tier can do one of them: a movement (it ends in the square they are in), an Action about to be used. */
export const HELD_ACTION_AT = ["movement", "entering", "actionUse"];
/** Pure (v0.1.42): a chip's when: as terms, parted by commas ("action:rolls,not action:overcast"): facts of the Action its Reaction answers. */
export const chipWhen = val => String(val ?? "").split(",").map(x => x.trim()).filter(Boolean).map(x => (/^not\s/i.test(x) ? { not: x.replace(/^not\s+/i, "") } : x));
/** Pure: what is wrong with the when: of the chips in an Action's Tiers and Effects (the Action answered), and after its damage (each target). */
const chipWhenIssues = sys => (Array.isArray(sys?.versions) ? sys.versions : []).flatMap((v, i) => [["effects", "x1", "x2", "x3"].flatMap(k => [...String(v?.[k] ?? "").matchAll(/\|\s*when:([^|\]]*)/gi)].flatMap(m => (!(sys.reaction || sys.reactionUse) || !["actionUse", "actionRoll"].includes(sys.trigger?.moment) ? ["a chip's when: asks about the Action a Reaction answers: this one answers none"]
  : chipWhen(m[1]).flatMap(t => { const f = typeof t === "object" ? t.not : t; return /^action:/.test(f) ? termIssues(t, { point: "U2" }) : [`a chip's when: "${f}" isn't about the Action it answers`]; })))),
  [...String(v?.after ?? "").matchAll(/\|\s*when:([^|\]]*)/gi)].flatMap(m => chipWhen(m[1]).flatMap(t => { const f = typeof t === "object" ? t.not : t;   // v0.1.55: after the damage, of each target
    return !/^target:/.test(f) ? [`a chip's when: "${f}" after the damage isn't about the target`] : /^target:becomes:(?!down$)/.test(f) ? [`a chip's when: "${f}" isn't known after the damage: only target:becomes:down`] : termIssues(t, { point: "D" }); }))].flat().map(text => [i, text]));
/** Pure (v0.1.61): what is wrong with a `when` or a length written on an Effect a Version gives (its `fx` entries): [version, text]. */
const fxEntryIssues = sys => (Array.isArray(sys?.versions) ? sys.versions : []).flatMap((v, i) => Object.values(isObj(v?.fx) ? v.fx : {}).flat().flatMap(x => {
  const d = isObj(x?.duration) && Object.keys(x.duration).length ? x.duration : null;
  return [...whenProblems(x?.when?.length ? x.when : undefined, ["U1"], { host: "action", where: "an Effect it gives" }), ...(d ? writtenIssues({ duration: d }, normEnds({ duration: d })).map(t => `an Effect it gives: ${t}`) : [])];
}).map(text => [i, text]));
/** Pure (v0.1.61): the words of such an entry: "while they have Earth Affinity 3 or more; lasts: Sleep" ("" without). */
export const fxEntryW = x => [(x?.when ?? []).map(t => factWords(t)).join(", "), x?.duration?.until ? `lasts: ${endsSummaries({ duration: x.duration }).duration ?? ""}` : ""].filter(Boolean).join("; ");
/** Pure: "On a Tier 2, its Overcast stretches are cancelled; on a Tier 3, it is disrupted" (a movement: "their movement ends"). */
export const heldActionW = s => [1, 2, 3].map(n => { const v = s?.heldAction?.[`t${n}`]; return v ? `on a Tier ${n}, ${v === "disrupt" && s.trigger?.moment !== "actionUse" ? "their movement ends" : (HELD_ACTION[v] ?? v).replace(/^./, c => c.toLowerCase())}` : ""; }).filter(Boolean).join("; ").replace(/^./, c => c.toUpperCase());
export const HELD_DAMAGE = { halve: "The creature takes half (rounded up)", halveVigor: "The creature takes half of the Vigor part (rounded up)", shareHalf: "Half to you (rounded up)", shareHalfUnresisted: "Half to you (rounded up), past your Resistance and Immunity" };   // v0.0.775: "lands" (Dying Flare's, v0.0.640) left: its own fall is a Last Gasp Trigger, after the damage
/** v0.1.32 (`heldLess`): how much a used Interrupt lowers the damage it holds, in words; with a share (Bear the Blow) it is its user's part. */
export const heldLessW = s => `${s?.takesTarget ? "Its damage to you is" : String(s?.heldDamage ?? "").startsWith("shareHalf") ? "Your part is" : "The damage is"} ${Math.max(0, Math.trunc(Number(s?.heldLess)) || 0)} less (minimum 0)`;
/* v0.0.774 (stage 7d): a Reaction's trigger in words. A term on the creature (`user`) or the target says whose it is ("the creature is an enemy"),
   since its family's words ("an enemy") don't; a trait of the Action behind it reads "with a [Strike] Action". mode "line" (the listing's line)
   or "said" (the sentence's tail). The words are frozen by t524. */
const ROLE_N = { user: "the creature", target: "the target" };
const distW = (op, n, yes = true) => distanceW(op, numberWords(n), yes);   // v0.1.3: a formula in words ("within their Level in squares")
const joinW = (l, w) => (l.length < 2 ? l[0] ?? "" : `${l.slice(0, -1).join(", ")} ${w} ${l.at(-1)}`);
const leafOf = t => (typeof t === "string" ? { fact: t, op: "", n: null } : isObj(t) ? (k => (k ? { fact: t[k][0], op: k, n: t[k][1] } : null))(["atLeast", "atMost", "equals"].find(k => Array.isArray(t[k]))) : null);
/** One term of a trigger in words (an `or`, an `and` and a `not` included). */
export function triggerTermWords(t, { names = null, neg = false, mode = "line" } = {}) {
  if (isObj(t) && t.not !== undefined) return triggerTermWords(t.not, { names, neg: !neg, mode });
  if (isObj(t) && (Array.isArray(t.or) || Array.isArray(t.and))) {
    const parts = (t.or ?? t.and).map(x => triggerTermWords(x, { names, neg, mode })), w = Array.isArray(t.or) !== neg ? "or" : "and";
    return (t.or ?? t.and).some(x => isObj(x) && (x.or || x.and)) ? parts.join(`, ${w} `) : joinW(parts, w);   // v0.1.34: a group inside it: a comma says where it ends
  }
  const lf = leafOf(t), p = lf ? parseFact(lf.fact) : null, F = p?.family;
  if (!F) return factWords(t, neg, names);
  const sub = F.subject, prop = F.property, who = ROLE_N[sub], line = mode === "line";
  if (F.key === "action:tier" || F.key === "source:tier") return `${neg ? "not " : ""}${F.key === "source:tier" ? "from" : "on"} a Tier ${lf.n}${lf.op === "atLeast" ? " or higher" : lf.op === "atMost" ? " or lower" : ""}`;
  if (F.key === "action:trait" || F.key === "source:trait") return neg ? `not with a [${slugLabel("trait", p.value)}] Action` : `with a [${slugLabel("trait", p.value)}] Action`;
  if (!who) return factWords(t, neg, names);
  const is = neg ? "isn't" : "is";
  if (prop === "ally" || prop === "enemy") return line ? `${who} ${is} an ${prop}` : sub === "target" ? `against ${neg ? "a creature that isn't " : ""}an ${prop}` : `by ${neg ? "a creature that isn't " : ""}an ${prop}`;
  if (prop === "distance") { const d = distW(lf.op, lf.n, !neg); return line ? `${who} is ${d}` : d; }
  if (prop === "solid-ground") return `${line ? `${who} is ` : ""}${neg ? "not " : ""}on solid ground`;   // v0.1.34
  if (prop === "hears") return line ? `${who} can${neg ? "'t" : ""} hear them` : `that can${neg ? "'t" : ""} hear them`;
  if (prop === "mark") { const m = p.value === "marked" ? "marked" : `${cap(p.value)}${String(p.value).endsWith("e") ? "d" : ""}`; return line ? `${who} ${is} the creature they ${m}` : `${sub === "target" ? "against" : "by"} ${neg ? "a creature they didn't mark" : `the creature they ${m}`}`; }
  if (prop === "tag") return line ? `${who} ${is} a ${slugLabel("", p.value)}` : `${sub === "target" ? "against" : "by"} ${neg ? "a creature that isn't" : "a"} ${slugLabel("", p.value)}`;
  return factWords(t, neg, names);
}
/** The role a moment's opening words ("a creature would …") stand for. */
const HEAD_ROLE = { turnStart: "user", turnEnd: "user", actionUse: "user", damage: "user", movement: "user", entering: "user", forcedMovement: "target", save: "target", effectGain: "target", stateChange: "target" };
/**
 * v0.0.774 (stage 7d; v0.0.771 its first form): a Reaction's trigger as one sentence: its moment as an Interrupt ("would …") or a Trigger, the
 * creature its words open with named by its terms ("An enemy within 2 squares moves"), the Action's traits after it, then the other terms.
 */
export function triggerSentence(tr, kind = "trigger", names = null) {
  // v0.0.868 (E14): with `also`, each option's sentence, joined by "or" ("An enemy would leave a square, or an enemy would use Stand.")
  if (isObj(tr) && Array.isArray(tr.also) && tr.also.length) {
    const parts = triggerOptions(tr).map(o => oneTriggerSentence(o, kind, names).replace(/\.$/, ""));
    return `${parts.map((x, i) => (i ? x.replace(/^./, c => c.toLowerCase()) : x)).join(", or ")}.`;
  }
  return oneTriggerSentence(tr, kind, names);
}
function oneTriggerSentence(tr, kind = "trigger", names = null) {
  const m = MOMENT_LIST[tr?.moment];
  if (!m) return "Used by hand.";
  const would = kind === "interrupt" && m.interrupt;
  let head = would ? m.inter : m.trig;
  const rest = [...(Array.isArray(tr.when) ? tr.when : [])], role = HEAD_ROLE[tr.moment], take = fn => { const i = rest.findIndex(fn); return i < 0 ? null : rest.splice(i, 1)[0]; };
  const fam = k => t => typeof leafOf(t)?.fact === "string" && (leafOf(t).fact === k || leafOf(t).fact.startsWith(`${k}:`)) && !(isObj(t) && t.not !== undefined);
  if (role && head.startsWith("a creature")) {
    const side = take(t => t === `${role}:enemy` || t === `${role}:ally`), mark = take(fam(`${role}:mark`)), tag = take(fam(`${role}:tag`));
    const me = role === "target" && would ? take(t => t === "target:is:self") : null, own = role === "user" ? take(t => t === "user:is:self") : null;
    const kindW = side ? side.split(":")[1] : "creature";
    let noun = own ? "this creature" : me ? "they" : mark ? `the creature they ${(v => (v === "marked" ? "marked" : `${cap(v)}${v.endsWith("e") ? "d" : ""}`))(mark.split(":")[2])}` : tag ? `a ${slugLabel("", tag.split(":")[2])} ${kindW}` : `${kindW === "ally" || kindW === "enemy" ? "an" : "a"} ${kindW}`;
    const post = (me ? [] : [tr.moment === "entering" ? null : take(fam(`${role}:distance`)), take(t => t === `${role}:hears:self`)]).filter(Boolean).map(t => triggerTermWords(t, { names, mode: "said" }));
    if (me) head = head.replace(/^a creature would (\w+)/, (x, v) => `they would ${v}`);
    else head = head.replace(/^a creature/, `${noun}${post.length ? ` ${post.join(" ")}` : ""}`);
  }
  // v0.0.868 (E14): one named Action names the Action its words say ("would use the Stand Action")
  if (/\ban Action\b/.test(head) && rest.filter(fam("action:name")).length === 1) { const nm = take(fam("action:name")); head = head.replace(/\ban Action\b/, `the ${nameW(nm.split(":")[2])} Action`); }
  // entering: its distance is the square it enters ("would enter a square adjacent to them")
  if (tr.moment === "entering") { const d = take(fam("user:distance")); if (d) head = head.replace(/a square$/, `a square ${triggerTermWords(d, { names, mode: "said" })}`); }
  // stateChange: the state its terms name is the verb ("The creature they Judged goes Down")
  if (tr.moment === "stateChange") { const b = rest.filter(t => typeof t === "string" && t.startsWith("target:becomes:")); if (b.length === 1) { rest.splice(rest.indexOf(b[0]), 1); const v = b[0].split(":")[2]; head = head.replace(/becomes Bloodied or Strained, or goes Down$/, v === "down" ? "goes Down" : `becomes ${cap(v)}`); } }
  const traits = []; for (let t; (t = take(x => typeof x === "string" && /^(action|source):trait:/.test(x)));) traits.push(slugLabel("trait", t.split(":")[2]));
  // the Action's traits name the Action its words say ("would use a [Strike] Action"), else follow them ("with", or "against" for a Save)
  const tA = `a [${traits.join(", ")}] Action`;
  let withW = "";
  if (traits.length && /\ban Action\b/.test(head)) head = head.replace(/\ban Action\b/, tA); else if (traits.length) withW = ` ${tr.moment === "save" ? "against" : "with"} ${tA}`;
  const tail = rest.map(t => triggerTermWords(t, { names, mode: "said" })).filter(Boolean);
  return `${cap(head)}${withW}${tail.length ? `, ${tail.join(", ")}` : ""}.`;
}
/** v0.0.770: the issues of a Reaction's trigger ({ moment, when }; kind "interrupt" | "trigger"), [] when it has none (ruleIssues' `when` check at its moment's point). */
export function triggerIssues(tr, { kind = "trigger", host = "action", known = null, auto = false } = {}) {
  if (!isObj(tr)) return ["a trigger is an object { moment, when }"];
  const m = MOMENT_LIST[tr.moment];
  if (!m) return [`"${tr.moment}" isn't a moment`];
  const out = [];
  for (const k of Object.keys(tr)) if (k !== "moment" && k !== "when" && k !== "also") out.push(`"${k}" isn't a key of a trigger`);
  if (!m.interrupt && m.trigger === false) out.push(`nothing opens "${tr.moment}" for a Reaction or a Feature`);   // v0.1.3 (H6)
  else if (kind === "interrupt" && !m.interrupt) out.push(`an Interrupt can't come before "${tr.moment}" (a Trigger only)`);
  else if (kind !== "interrupt" && m.trigger === false) out.push(`nothing comes after "${tr.moment}": only an Interrupt, before it`);
  if (Array.isArray(tr.when) && !tr.when.length) out.push("an empty when is never stored");
  out.push(...whenProblems(tr.when, [m.point], { host, known, trigger: true }), ...neverIssues(tr.when, readersAt("trigger", tr.moment, { auto }), [m.point]));
  // v0.0.868 (E14, Opportunity Attack: "would leave a square ..., or would use the Stand Action"): `also`, the other moments it may come at, each { moment, when }
  if (tr.also !== undefined) {
    if (!Array.isArray(tr.also) || !tr.also.length) out.push("also is a list of { moment, when } (left out when empty)");
    else {
      const seen = new Set([tr.moment]);
      tr.also.forEach((a, i) => {
        if (isObj(a) && a.also !== undefined) { out.push(`also ${i + 1}: an alternative has no also of its own`); return; }
        if (isObj(a) && seen.has(a.moment)) out.push(`also ${i + 1}: "${a.moment}" is already one of its moments`);
        if (isObj(a)) seen.add(a.moment);
        out.push(...triggerIssues(a, { kind, host, known, auto }).map(x => `also ${i + 1}: ${x}`));
      });
    }
  }
  return out;
}
/** v0.0.868 (E14): a trigger's options, its own { moment, when } first, then each of `also` ([] when it has no moment). */
export const triggerOptions = tr => (isObj(tr) && MOMENT_LIST[tr.moment] ? [{ moment: tr.moment, when: Array.isArray(tr.when) ? tr.when : [] }, ...(Array.isArray(tr.also) ? tr.also.filter(a => isObj(a) && MOMENT_LIST[a.moment]).map(a => ({ moment: a.moment, when: Array.isArray(a.when) ? a.when : [] })) : [])] : []);
/** v0.0.868 (E14): the option of a trigger at this moment ({ moment, when }), null when it doesn't come at it. */
export const triggerFor = (tr, moment) => triggerOptions(tr).find(o => o.moment === moment) ?? null;
/**
 * v0.0.783 ([Chain], Lucas 2026-12-15; the book, Chapter 7, Chain): the issues of a [Chain] Action's stop (`chainStops`, a `when` list read after each
 * link over that link's roll, R2: rulequery.mjs chainStopHolds). The trait needs the field ([] = it never stops early; absent in a card file: an
 * issue), the field needs the trait, and a chain's links are chips or (v0.0.784) Saves: a card roll can't be chained yet (Q11). [] when none.
 */
export function chainIssues(sys, { host = "action" } = {}) {
  const tr = sys?.traits, has = k => (tr instanceof Set ? tr.has(k) : Array.isArray(tr) && tr.includes(k));
  const stops = sys?.chainStops, chain = has("chain"), out = [];
  if (!chain) { if (Array.isArray(stops) && stops.length) out.push("chainStops without the Chain trait"); return out; }
  if (stops === undefined) out.push("a Chain Action needs what stops it (chainStops; [] for never)");
  else if (!Array.isArray(stops)) out.push("chainStops is a list of terms");
  else out.push(...whenProblems(stops, ["R2"], { host, where: "chainStops" }), ...neverIssues(stops, [CHAIN_READS], ["R2"]).map(inPlace("chainStops")));
  if (!has("save") && (sys?.versions ?? []).some(v => v && !v.noTiers)) out.push("a Chain Action's roll must be a chip or a Save (a card roll can't be chained yet)");
  return out;
}
/**
 * v0.0.891 (Lucas, 2026-12-20, "Build it now"; Censer Smoke: "all creatures in the Area that have no Fire Resistance or Fire Immunity"): the issues
 * of an Area's `when` (areaCfg.when): terms about each creature it holds (target:…), read at Z as a Zone row's are. [] when none.
 */
export function areaWhenIssues(sys, { host = "action" } = {}) {
  const w = sys?.areaCfg?.when, out = [];
  if (w === undefined || w === null) return out;
  if (!Array.isArray(w)) return ["areaCfg.when is a list of terms"];
  if (!w.length) return out;
  if (!((Number(sys?.areaCfg?.size) || 0) > 0 || String(sys?.area ?? "").trim())) out.push("areaCfg.when without an Area");
  if (w.some(t => !aboutTarget(t))) out.push("areaCfg.when: each term is about the creature (target:…)");
  out.push(...whenProblems(w, ["Z"], { host, where: "areaCfg.when" }));
  return out;
}
/** v0.0.891: the Area's `when` as words ("Only a creature that has no Fire Resistance or Immunity."); none: "". */
export const areaWhenSentence = (w, names = null) => (Array.isArray(w) && w.length ? `Only a creature ${whenText(w, names)}.` : "");
/** v0.0.783: the stop's sentence on the card ("The chain stops on a Tier 1."); none: "The chain goes to the last target." */
export const chainSentence = (stops, names = null) => (Array.isArray(stops) && stops.length ? `The chain stops ${whenText(stops, names)}.` : "The chain goes to the last target.");
/** Which Do each moment runs (automation.mjs momentRules asks this list; its readers: automation, states, triggers, condrules, actions, effectcopy). A pair
 *  not here does nothing. At actionRoll the Escalation is for a roll against the bearer (actions.mjs escalationAtRoll). v0.1.8 (Lucas, the Effects
 *  review, 1 and 4): offersAction, what a `grants` rule with a moment was; and all four at stateChange (states.mjs), the bearer's own change too. */
export const MOMENT_PAIRS = {
  turnStart: ["givesEffect", "postsMessage", "offersAction"], turnEnd: ["damage"], encounterStart: ["givesEffect", "postsMessage", "offersAction"], damage: ["givesEffect"],
  stateChange: ["raisesEscalation", "givesEffect", "postsMessage", "offersAction"],
  actionUse: ["givesEffect", "damage", "raisesEscalation"], actionRoll: ["raisesEscalation", "givesEffect"], effectGain: ["copiesApplied"]   // v0.0.788 (Lucas, "Approve all"; Heat Shimmer): actionUse deals damage (automation.mjs applyAfterActionDamage)
};
/** v0.1.8: the pairs that count a "once a turn", "once an encounter" (once.mjs); a rise of the Escalation is once an encounter by itself. */
export const countsOnce = r => (["actionUse", "actionRoll", "damage", "stateChange"].includes(r?.moment) && r.does !== "raisesEscalation");
/** v0.1.8 (Lucas, the Effects review, 21; book, Chapter 1, Several Targets): the moments of an Action's targets, where a rule is asked for each; the ones
 *  where the Effect can go to the creature it is about (`givesTo`). */
export const TARGETS_MOMENTS = ["actionUse", "actionRoll"], GIVES_TARGET = [...TARGETS_MOMENTS, "stateChange"];
/** Does a rule ask something of each target of the Action (its state, its own Tier or Critical)? Then it does what it says for each one that fits. */
export const asksEach = r => TARGETS_MOMENTS.includes(r?.moment) && (whenNames(r.when, "target:*") || (r.moment === "actionRoll" && (whenNames(r.when, "action:tier") || whenNames(r.when, "roll:critical"))));
// v0.0.678 (E9, Low Blow; book, Chapter 2: one "Bloodied/Strained:" line): a card line's slot (`cardLine`: the Action's own stateLines names)
export const TARGET_STATES = { bloodied: "Bloodied", strained: "Strained", bloodiedBefore: "Bloodied before the roll", strainedBefore: "Strained before the roll", either: "Bloodied/Strained", eitherBefore: "Bloodied/Strained before the roll" };
/** E1: the Frequencies a block can name (book, Chapter 8, Staggered (X)). */
export const BLOCK_FREQS = { round: "Round", encounter: "Encounter" };
/** v0.0.869 (E15): the cover a creature in the way gives (`stats` coverGiven's coverLevel), by its cover level (cover.mjs COVER_LABELS: Low 1, Medium 2, High 3). */
export const COVER_GIVEN = { low: "Low cover", medium: "Medium cover", high: "High cover" };
export const COVER_GIVEN_LEVEL = { low: 1, medium: 2, high: 3 };
export const STACKING_MODES = { onePerSubtype: "Separate per damage subtype (Lingering)", stackSeparately: "Stack separately", replace: "Always replace" };

/** A trait's name ("Strike"). */
export function traitLabel(k) {
  const s = String(k ?? "");
  if (s === "save") return "Save";
  return T().traits?.[s] ?? T().rollKinds?.[s] ?? s;
}
/** The group of a trait (its color): roll, requires, kind, damage, keywords. */
export function traitGroup(k) {
  return (T().traitGroups ?? []).find(g => g.traits.includes(String(k ?? "")))?.key ?? "keywords";
}

/* ------------------------------------------------------------------ values */
/** v0.0.957 (Hindered or Hindered X): the value an Effect is put on with. None when it has no value, or when its value can be left out
 *  (`valueOptional`) and none was given; else at least 1. Pure. */
export const givenValue = (s, v) => (!s?.hasValue || (s.valueOptional && !(Math.trunc(Number(v)) >= 1)) ? undefined : Math.max(1, Math.trunc(Number(v)) || 1));
/** v0.0.616: a valued Effect's value under its own cap (`maxValue`, 0: no cap). Pure. */
export const capValue = (v, max) => { const n = Math.trunc(Number(v)) || 0, c = Math.max(0, Math.trunc(Number(max)) || 0); return c > 0 ? Math.min(n, c) : n; };
/**
 * The value a valued Effect has after a rule gives it (its `effectValue`: raiseTo, the higher of the two; raiseBy, raised by `amount`; halfLevel, as
 * raiseTo with half the level, rounded up; `max`, 0: no cap, is the most the rule gives: a value already above it stays). now: the value the creature
 * has (0: it doesn't have the Effect); level: the level of the creature that gets it. Pure.
 */
export function grantedValue(rIn, now = 0, { level = 1 } = {}) {
  const ev = rIn?.effectValue ?? rIn ?? {}, have = Math.max(0, Math.trunc(Number(now)) || 0), n = ev.how === "halfLevel" ? Math.max(1, Math.ceil((Number(level) || 1) / 2)) : Math.max(1, Math.trunc(Number(ev.amount)) || 1), c = Math.max(0, Math.trunc(Number(ev.max)) || 0);
  const v = ev.how === "raiseBy" ? have + n : Math.max(have, n);
  return c > 0 ? Math.min(v, Math.max(have, c)) : v;
}

/* ------------------------------------------------------------------ formulas (v0.0.739: read by formula.mjs, the one resolver) */
export { formulaWords };   // v0.1.3: in formula.mjs, so the words of a term (facts.mjs) read it too
/**
 * Check and evaluate a formula. vals: { origin: { pow, ... }, target: { ... }, self?, value?, cause? }. dice: true keeps dice ("1d6 + 3" after the refs
 * are numbers). Returns { ok, value (a number, or the text with numbers when dice), error }. An invalid formula counts as 0. (formula.mjs resolve / diceText)
 */
export function evalFormula(text, vals = {}, { dice = false } = {}) {
  return dice ? diceText(text, vals) : resolve(text, vals ?? {}, { missing: "zero" });
}
const isNum = t => /^\s*[+-]?\d+(\.\d+)?\s*$/.test(String(t ?? ""));
/** A number or a formula as stored (2.8: a JSON number when it is a number, a string only when it is a formula). */
const numOrFormula = v => (typeof v === "number" ? v : isNum(v) ? Number(v) : String(v ?? "").trim());
/** The values a formula reads from a creature (@origin.x, @target.x): every name of the table (formula.mjs REFERENCES), 0 where it has none. */
export function refValues(actor) {
  const v = valuesOf(actor);
  for (const k of Object.keys(v)) if (!Number.isFinite(v[k])) v[k] = 0;
  return v;
}

/* ------------------------------------------------------------------ `when` */
/** A rule's (or a row's, or an ending's) terms: its stored `when`, [] when it has none. */
export const whenOf = x => (Array.isArray(x?.when) ? x.when : []);
/** v0.0.750: a `when` in its words, read-only (the editor's line; stage 6 edits it): the terms' words, a "not" joined to the term before it. */
export const whenText = (when, names = null) => (Array.isArray(when) ? when : []).map(t => factWords(t, false, names)).reduce((s, w) => (!s ? w.replace(/^,\s*/, "") : /^,/.test(w) ? `${s}${w}` : `${s}, ${w}`), "");
const famOf = t => (typeof t === "string" ? parseFact(t)?.family?.key ?? "" : "");
const valOf = t => (typeof t === "string" ? parseFact(t)?.value ?? "" : "");
const listOf = t => (t && typeof t === "object" && Array.isArray(t.or) ? t.or : [t]);
const allOf = (t, keys) => listOf(t).every(x => keys.includes(famOf(x)));
const ACTION_FAMS = ["action:trait", "action:path", "action:school", "action:name", "roll:save", "roll:check", "roll:skill", "roll:attribute", "weapon:property", "action:frequency", "action:reaction"];
const VS_FAMS = ["target:is", "user:is", "target:mark", "user:mark", "target:tag", "user:tag", "action:targets"];
/**
 * A `when` cut into the groups its sentence says (stage 4's words): filter (which Action or roll), from (the Action a Save or damage comes from),
 * vs (another creature: against whom, made by whom), minAp (the AP paid), release, gate (the rest: the bearer, its origin, what gave it). Pure.
 */
export function whenGroups(when) {
  const g = { filter: [], from: [], vs: [], minAp: [], release: [], gate: [] };
  for (const t of Array.isArray(when) ? when : []) {
    const inner = t && typeof t === "object" && t.not !== undefined ? t.not : t;
    const cmp = inner && typeof inner === "object" && Array.isArray(inner.atLeast ?? inner.atMost ?? inner.equals) ? (inner.atLeast ?? inner.atMost ?? inner.equals)[0] : "";
    if (["action:paid", "action:circle", "action:damaged", "action:affected"].includes(cmp) || ["action:moved-user", "action:overcast", "action:rolls"].includes(famOf(inner))) g.minAp.push(t);   // v0.0.788: said after the Action ("an Action that didn't move them")
    else if (cmp === "action:ap") g.filter.push(t);
    else if (/^(target|user):distance$|^(action|source):tier$/.test(cmp)) g.vs.push(t);
    else if (famOf(inner) === "action:with-release") g.release.push(t);
    else if (allOf(inner, ACTION_FAMS)) g.filter.push(t);
    else if (allOf(inner, ["source:trait", "source:path", "source:school"])) g.from.push(t);
    else if (allOf(inner, VS_FAMS)) g.vs.push(t);
    else g.gate.push(t);
  }
  return g;
}
/** The terms that name another creature or the event (the classes roll and target, 2.7): a rule with one isn't a standing number. */
export const hasEventTerms = r => whenOf(r).some(t => [...termSubjects(t)].some(s => !["self", "origin", "cause"].includes(s)));

/**
 * Pure (Chapter 8, Staggered (X)): a "chosen when applied" limit filled in: x is "reactions", a Frequency ("round", "encounter") or a trait key.
 * The rule's chosenWhenApplied becomes a block of that kind (blocksActions with its `when`); returns { rules, label } ("Reactions", "Round",
 * "[Spell]"); rules without a chosen limit come back as they are (label "").
 */
export function chosenBlock(rules = [], x = "reactions") {
  const k = String(x ?? "").trim().toLowerCase() || "reactions";
  if (!rules.some(r => r?.ruleType === "limits" && r.chosenWhenApplied)) return { rules, label: "" };
  const label = k === "reactions" ? "Reactions" : BLOCK_FREQS[k] ?? `[${traitLabel(k)}]`;
  const term = k === "reactions" ? "action:reaction" : BLOCK_FREQS[k] ? `action:frequency:${toSlug("frequency", k)}` : `action:trait:${toSlug("trait", k)}`;
  const out = rules.flatMap(r => {
    if (r?.ruleType !== "limits" || !r.chosenWhenApplied) return [r];
    const { chosenWhenApplied, blocksActions, ...rest } = r;
    const block = normRule({ id: r.id, ruleType: "limits", blocksActions: true, when: [...whenOf(r), term] });
    const others = Object.keys(rest).filter(q => !["id", "ruleType", "when"].includes(q));
    return others.length ? [block, normRule({ ...rest, id: `${r.id}c` })] : [block];
  });
  return { rules: out, label };
}
/** The types a chosen limit offers (the condition strip): Reactions, the Frequencies, then the traits. */
export const chosenOptions = () => [["reactions", "Reactions"], ...Object.entries(BLOCK_FREQS), ...Object.entries(T().traits ?? {}).filter(([k]) => !k.startsWith("__")).map(([k, l]) => [k, `[${l}]`])];

/* ------------------------------------------------------------------ the normalizers */
const subOk = s => (s && s in (T().subtypes ?? {}) ? s : "");
const tiersOf = t => [...new Set((Array.isArray(t) ? t : []).map(Number).filter(n => [1, 2, 3].includes(n)))].sort();
const ref = v => { const o = {}; if (isObj(v)) { if (v.uuid) o.uuid = String(v.uuid); if (v.name) o.name = String(v.name); } return o; };
const flag = (x, k) => { if (x[k]) x[k] = true; else delete x[k]; };
const part = (x, k, fn) => { if (isObj(x[k])) x[k] = fn(x[k]); else delete x[k]; };
const oneOf = (v, list, d) => (list.includes(v) ? v : d);
const NAMED = ["field", "environment", "pressure", "support", "item"];
const msgOf = m => ({ to: m?.to === "everyone" ? "everyone" : "ownersAndGm", text: String(m?.text ?? "") });
const effectValueOf = v => { const o = { how: oneOf(v.how, ["raiseTo", "raiseBy", "halfLevel"], "raiseTo") }; if (o.how !== "halfLevel") o.amount = clamp(v.amount ?? 1, 1, 20) || 1; if (clamp(v.max, 0, 20) > 0) o.max = clamp(v.max, 0, 20); return o; };
const bbOf = b => ({ boons: clamp(b.boons, 0, 5), banes: clamp(b.banes, 0, 5), favored: !!b.favored, doomed: !!b.doomed, named: oneOf(b.named, NAMED, ""), timesValue: !!b.timesValue });
const IGNORES = ["lowCover", "mediumCover", "highCover", "oneCoverLevel", "engagedBane", "engagedTargetBane", "flankingBoon"];
const dmgOf = d => { const e = { dice: String(d?.dice ?? ""), pool: d?.pool === "M" ? "M" : "B", subtype: d?.subtype === "W" ? "W" : subOk(d?.subtype), tiers: tiersOf(d?.tiers ?? [1, 2, 3]) }; const fx = ref(d?.effect); if (fx.uuid || fx.name) e.effect = fx; if (d?.text) e.text = String(d.text); if (d?.asAction) e.asAction = true; return e; };   // v0.0.863 (E2): asAction, the pool and subtype of the Action's damage on the Tier rolled (bonus.mjs)
const lightOf = l => {
  const o = { bright: clamp(l.bright ?? 1, 0, 30), dim: clamp(l.dim ?? 2, 0, 30), color: String(l.color || "#ffd27a"), alpha: Math.min(1, Math.max(0, Number(l.alpha ?? 0.5) || 0)) };
  if (isObj(l.animation) && l.animation.type) o.animation = { type: String(l.animation.type), speed: clamp(l.animation.speed ?? 5, 0, 10), intensity: clamp(l.animation.intensity ?? 5, 0, 10) };
  return o;
};
const NORMALIZE = {
  rolls(x) {
    x.whoseRolls = oneOf(x.whoseRolls, WHOSE_ROLLS, "theirs");
    if (x.oncePer !== "round") delete x.oncePer;
    flag(x, "nextRollOnly");
    part(x, "boonsAndBanes", bbOf);
    part(x, "empowered", () => ({ amount: 1 }));   // v0.1.3 (R24; book, Chapter 8, Empowered): a switch, one 1d6! whatever number was written
    if (Array.isArray(x.extraDamage)) x.extraDamage = x.extraDamage.map(dmgOf); else delete x.extraDamage;
    // v0.1.43 (Lucas, 2026-12-31: "Add it yes"; Feed on Misery): a once-a-round extra damage goes to one of the Action's targets, the user's choice
    flag(x, "oneTarget"); if (!x.extraDamage || x.oncePer !== "round" || x.whoseRolls !== "theirs") delete x.oneTarget;
    // v0.0.864 (Lucas, 2026-12-19, "Build E4 and E6"; E6, Frays of Sleep: "the target's [Strike] Actions deal 1d6 less damage (min 0)"): the damage of
    // the roll is lower by these dice (rolled once, the whole damage at least 0: actions.mjs rollDamage, bonus.mjs collectLessDamage)
    part(x, "lessDamage", d => ({ dice: String(d.dice ?? "").trim() || "1d6" }));
    part(x, "ignores", i => {
      const o = Object.fromEntries(IGNORES.map(k => [k, !!i[k]]));
      o.rangeBanes = oneOf(i.rangeBanes, ["one", "far", "all"], "");
      o.conditions = [...new Set((Array.isArray(i.conditions) ? i.conditions : []).map(s => String(s).trim().toLowerCase()).filter(Boolean))];
      return o;
    });
    flag(x, "raisesOwnCover"); flag(x, "flanksWithAnyAlly");
    // v0.0.852 (Lucas, 2026-12-18, M4: Gap Thrust's key reused; book, Chapter 4, Ignoring Guard): the damage ignores this much Guard ("all", or N:
    // the Guard counts as N lower and loses only what it took), read for each target (bonus.mjs guardIgnoredBy)
    if (x.ignoresGuard === undefined || x.ignoresGuard === null || x.ignoresGuard === false || x.ignoresGuard === "") delete x.ignoresGuard;
    else if (x.ignoresGuard === true || String(x.ignoresGuard).trim().toLowerCase() === "all") x.ignoresGuard = "all";
    else { const n = clamp(x.ignoresGuard, 0, 99); if (n) x.ignoresGuard = n; else delete x.ignoresGuard; }
    part(x, "showsNote", n => ({ title: String(n.title ?? ""), text: String(n.text ?? "") }));
  },
  stats(x) {
    x.stat = oneOf(x.stat, ["defense", "speed", "guard", "rally", "attributes", "frequencyUses", "resistance", "weakness", "immunity", "surgeStart", "overcastRank", "sizeRank", "material", "coverGiven"], "defense");   // v0.0.772 (P2, X2): surgeStart, the Surge an encounter starts with
    // v0.0.851 (Lucas, 2026-12-18, M3; book, Chapter 14, Natural Armor): "counts as wearing" a material, read by passives.mjs materialOf
    if (x.stat === "material") { x.material = oneOf(x.material, Object.keys(T().armorMaterials ?? {}), "cloth"); delete x.amount; } else delete x.material;
    // v0.0.869 (E15, Heat Haze; book, Chapter 3: a creature in the way gives Low cover): the cover this creature gives when it is in the way, read by rulequery.mjs coverGivenBy
    if (x.stat === "coverGiven") { x.coverLevel = oneOf(x.coverLevel, Object.keys(COVER_GIVEN), "medium"); delete x.amount; } else delete x.coverLevel;
    // v0.0.939 (book, Chapter 20, Single Gate): overcastRank, the ranks a Path or a School counts higher for Overcast's stretches only, from a rank on (magic.mjs)
    if (x.stat === "overcastRank" && x.fromRank !== undefined) x.fromRank = clamp(x.fromRank, 1, 10); else delete x.fromRank;
    if (x.amount !== undefined) x.amount = numOrFormula(x.amount);
    if (x.stat === "defense") x.defense = x.defense === "every" || (x.defense && x.defense !== "all" && x.defense in (T().defenseKinds ?? {})) ? x.defense : "every";
    if (x.stat === "defense" || x.stat === "speed") x.countsAs = oneOf(x.countsAs, x.stat === "speed" ? ["bonus", "increase", "setTo", "atMost"] : ["bonus", "increase", "setTo"], "bonus");   // v0.0.879 (E10, Borrowed Pace): a Speed's atMost (a cap: "can't exceed")
    if (x.named !== undefined) { if (NAMED.includes(x.named)) x.named = String(x.named); else delete x.named; }
    flag(x, "timesValue");
    if (x.minimum !== undefined) { if (x.minimum === "" || x.minimum === null) delete x.minimum; else x.minimum = clamp(x.minimum, 0, 30); }
    if (["resistance", "weakness", "immunity"].includes(x.stat)) x.subtype = subOk(x.subtype); else if (x.subtype !== undefined && !subOk(x.subtype)) delete x.subtype;
    if (x.stat === "attributes") x.attributes = [...new Set((Array.isArray(x.attributes) ? x.attributes : []).filter(a => a in (T().attributes ?? {})))];
    if (x.stat === "frequencyUses") x.frequency = x.frequency === "encounter" ? "encounter" : "round";
    if (x.alliesWithin !== undefined) { const n = clamp(x.alliesWithin, 0, 99); if (n) x.alliesWithin = n; else delete x.alliesWithin; }
  },
  actionPoints(x) {
    x.how = oneOf(x.how, ["moreAtTurnStart", "regainsLess", "losesNow"], "moreAtTurnStart");
    x.amount = x.amount === undefined ? 1 : typeof x.amount === "number" || isNum(x.amount) ? Math.abs(Number(x.amount)) : String(x.amount).trim();
    flag(x, "timesValue"); flag(x, "restFromNextRegain"); flag(x, "endsAtTurnEnd");
  },
  atMoment(x) {
    x.moment = oneOf(x.moment, MOMENTS, "turnEnd");
    x.does = oneOf(x.does, ["damage", "givesEffect", "postsMessage", "offersAction", "raisesEscalation", "copiesApplied"], "damage");   // v0.0.879: copiesApplied (the Effect gained, with its duration)
    if (x.dice !== undefined) x.dice = String(x.dice);
    if (x.pool !== undefined) { if (x.pool === "B" || x.pool === "M") x.pool = String(x.pool); else delete x.pool; }
    if (x.subtype !== undefined) { if (subOk(x.subtype)) x.subtype = String(x.subtype); else delete x.subtype; }
    if (x.effect !== undefined) x.effect = ref(x.effect);
    part(x, "effectValue", effectValueOf);
    part(x, "message", msgOf);
    if (!["turn", "encounter"].includes(x.oncePer)) delete x.oncePer;
    // v0.0.971 (Lucas: "Give -> Effect to Target"): at a roll, who gains the Effect (none: the bearer) and which creature it is against (its aim)
    const gives = x.does === "givesEffect";
    if (!gives || !GIVES_TARGET.includes(x.moment) || x.givesTo !== "target") delete x.givesTo;
    if (!gives || x.moment !== "actionRoll" || x.givesTo || x.against !== "target") delete x.against;
    if (x.does !== "offersAction") for (const k of ["action", "apCost", "asReaction"]) delete x[k];
    if (x.action !== undefined) x.action = ref(x.action);
    if (x.apCost !== undefined) x.apCost = clamp(x.apCost, 0, 4);
    flag(x, "asReaction"); flag(x, "anyTarget");
    if (!TARGETS_MOMENTS.includes(x.moment) || x.does === "raisesEscalation") delete x.anyTarget;
  },
  grants(x) {
    if (x.effect !== undefined) x.effect = ref(x.effect);
    if (x.action !== undefined) x.action = ref(x.action);
    part(x, "effectValue", effectValueOf);
    if (x.action) x.actionAs = oneOf(x.actionAs, ["known", "uses", "offer"], "known"); else delete x.actionAs;
    if (x.useCount !== undefined) x.useCount = clamp(x.useCount, 1, 20);
    if (x.apCost !== undefined) x.apCost = clamp(x.apCost, 0, 4);
    part(x, "boonsAndBanes", b => (b.banes ? { banes: clamp(b.banes, 0, 5) } : { boons: clamp(b.boons, 0, 5) }));
    flag(x, "distinctTargets"); flag(x, "askOnHud");
    // v0.0.880 (Hammer Then Beak; Lucas, 2026-12-19: "Tab only, any target"): a granted use made with the weapon of the Action that applied the
    // Effect (withCauseWeapon) and its damage of one subtype (damageSubtype: a subtype key, the roll window's damage subtype)
    flag(x, "withCauseWeapon");
    if (x.damageSubtype !== undefined) { const k = String(x.damageSubtype ?? "").trim(); if (/^[A-Za-z]{1,4}$/.test(k)) x.damageSubtype = k; else delete x.damageSubtype; }
    if (x.actionAs !== "uses") { delete x.withCauseWeapon; delete x.damageSubtype; }
    if (Array.isArray(x.tierRiders)) x.tierRiders = x.tierRiders.slice(0, 2).map(rd => { const o = { tiers: tiersOf(rd?.tiers ?? [3]), text: String(rd?.text ?? "") }; if (rd?.onCritical) o.onCritical = true; return o; }); else delete x.tierRiders;
  },
  changesAction(x) {
    x.what = oneOf(x.what, ["actionLine", "apCost", "evadeSquares", "weaponProperty", "startingMastery", "actionText", "surgeCost", "rollChoice", "useOption", "distance", "traits", "toll", "chargeLine"], "startingMastery");
    // v0.0.873 (E12, Brutish Grip; Lucas, 2026-12-19, "Yes"): rollChoice, the Actions in its `when` may roll this Modifier instead (the roll dialog's
    // Roll buttons; the user chooses the Defense among those the Action lists: hooks.mjs rollChoicesFor, actions.mjs)
    // v0.0.939 (book, Chapter 19, the Weaponmaster's Basic Attack): or, with `defense`, its own Modifier against that Defense instead of its own one
    if (x.what === "rollChoice" && ROLL_AGAINST.includes(x.defense)) { delete x.modifier; delete x.always; }
    else if (x.what === "rollChoice") { x.modifier = "signature"; flag(x, "always"); delete x.defense; } else { delete x.modifier; delete x.always; delete x.defense; }   // v0.0.874 (E13): always, no choice (its rolls and DCs)
    // v0.0.874 (E13, Combat Hallmark's Daily): useOption, once a day (renewed on a Rest), before rolling one of `options`: "unfailing" (it gains the
    // trait) or "apLess" (1 AP less: a Version of 2 AP or more, or a Reaction); hooks.mjs useOptionsFor, actions.mjs asks
    // v0.0.875 (E7, Reach Spell and Weapon Infusion; Lucas, 2026-12-19: "Build with the warning"): distance, the Actions in its `when` have their
    // Distance in squares changed: `plus` (a single number), `bandsPlus` (each range band), or `setTo` (a Distance text), `ifShorter`; traits: `gains` /
    // `loses` (trait keys). Read as a view of the Action while it is used (hooks.mjs actionChangesFor, split.mjs changedView)
    if (x.what === "distance") {
      for (const k of ["plus", "bandsPlus"]) { const n = Math.trunc(Number(x[k])) || 0; if (n) x[k] = n; else delete x[k]; }
      const to = String(x.setTo ?? "").replace(/\s+/g, "").replace(/(sq\.?|squares?)$/i, ""); if (/^\d+(\/\d+)*$/.test(to)) x.setTo = to; else delete x.setTo;
      flag(x, "ifShorter"); if (!x.setTo) delete x.ifShorter;
      flag(x, "optional");   // v0.1.22: the user is asked which Distance to use (actions.mjs)
      // v0.0.881 (Lucas, 2026-12-19: Reach Spell "Double the Distance"): `times` (2 to 4) multiplies a single number; with range bands, only the first
      { const t = Math.trunc(Number(x.times)) || 0; if (t >= 2) x.times = Math.min(4, t); else delete x.times; }
      if (!x.plus && !x.bandsPlus && !x.setTo && !x.times) x.plus = 1;
    } else { delete x.plus; delete x.bandsPlus; delete x.setTo; delete x.ifShorter; delete x.times; }
    if (x.what === "traits") { for (const k of ["gains", "loses"]) { const l = [...new Set((Array.isArray(x[k]) ? x[k] : String(x[k] ?? "").split(",")).map(v => String(v).trim().toLowerCase()).filter(v => v in (T().actionTraits ?? {})))]; if (l.length) x[k] = l; else delete x[k]; } flag(x, "optional"); }   // v0.1.36: optional here too (Weapon Infusion, thrown): one question for both
    else { delete x.gains; delete x.loses; if (x.what !== "distance") delete x.optional; }
    if (x.what === "useOption") { const o = [...new Set((Array.isArray(x.options) ? x.options : String(x.options ?? "").split(",")).map(v => String(v).trim()).filter(v => USE_OPTIONS.includes(v)))]; x.options = o.length ? o : [...USE_OPTIONS]; } else delete x.options;
    // v0.0.876 (E9, Crooked Step; Lucas, 2026-12-19: "The first Move action on their turn, they must use 1 extra AP or they fall prone after the first
    // square and their Action ends"): toll, the Actions in its `when` deal their user damage (`dice`, `pool`, `subtype`, as atMoment's), or (the user's choice, on the bottom bar) their movement is
    // `orSquares` squares and then the user gains `orEffect` and the Action ends (toll.mjs); `oncePer` turn: the first one only
    // v0.1.55: the price in AP is gone (no card had it): a toll without dice is written 1d6
    if (x.what === "toll") {
      x.dice = String(x.dice ?? "").trim() || "1d6"; x.pool = x.pool === "M" ? "M" : "B"; x.subtype = subOk(x.subtype); if (!x.subtype) delete x.subtype;
      x.orSquares = clamp(x.orSquares ?? 1, 0, 10);
      if (x.orEffect !== undefined) x.orEffect = ref(x.orEffect);
    } else { delete x.orSquares; delete x.orEffect; delete x.dice; delete x.pool; delete x.subtype; }
    // v0.0.877 (E11, Battering Charge; Lucas, 2026-12-19: "Build it"): chargeLine, the straight line of the Actions in its `when` (the Charge):
    // `minSquares` (squares moved, not movement spent) and `throughDifficult` (it may cross Difficult Terrain at its usual cost; chargepick.mjs allowDt)
    if (x.what === "chargeLine") { if (x.minSquares !== undefined) x.minSquares = clamp(x.minSquares, 1, 10); flag(x, "throughDifficult"); if (x.minSquares === undefined && !x.throughDifficult) x.minSquares = 2; }
    else { delete x.minSquares; delete x.throughDifficult; }
    // v0.0.772 (P2, X3): surgeCost, the Surge a use costs changes by `amount` (may be negative; never below 0), once a turn or an encounter if oncePer
    if (x.what === "surgeCost") { x.amount = Math.trunc(Number(x.amount)) || 0; if (!["turn", "encounter"].includes(x.oncePer)) delete x.oncePer; } else if (x.what === "useOption") { x.oncePer = "rest"; delete x.amount; } else if (x.what === "toll") { if (x.oncePer !== "turn") delete x.oncePer; delete x.amount; } else { delete x.oncePer; delete x.amount; }
    if (x.cardLine !== undefined) { if (TARGET_STATES[x.cardLine]) x.cardLine = String(x.cardLine); else delete x.cardLine; }
    for (const k of ["line", "secondUseOf", "spendForDice", "criticalText", "effectsText", "property"]) if (x[k] !== undefined) x[k] = String(x[k]);
    if (x.extraDice !== undefined) { x.extraDice = clamp(x.extraDice, 0, 4); x.extraDiceTier = clamp(x.extraDiceTier || 3, 1, 3); }
    if (x.spendAp !== undefined) { x.spendAp = clamp(x.spendAp, 0, 4); x.spendTiers = tiersOf(x.spendTiers ?? [2, 3]); }
    if (x.what === "apCost") x.toAp = clamp(x.toAp, 0, 4);
    if (x.what === "evadeSquares") x.squares = clamp(x.squares || 1, -10, 10) || 1;   // v0.1.36: below 0, fewer squares (Crooked Step's Stumble)
    if (x.what === "weaponProperty") { x.weapons = x.weapons === "all" ? "all" : "fists"; x.gainsOrLoses = x.gainsOrLoses === "gains" ? "gains" : "loses"; x.property = x.property in (T().removableProps ?? {}) || x.property in (T().gainableProps ?? {}) || x.property in (T().weaponTraits ?? {}) ? x.property : "nonthreatening"; }
    if (x.what === "startingMastery") {
      x.masteryProperty = x.masteryProperty === "any" || x.masteryProperty in (T().weaponTraits ?? {}) ? x.masteryProperty : "projectile"; x.masteryValue = clamp(x.masteryValue ?? 3, 0, 15);
      // v0.0.939 (Master of One, Jack of Trades, the Scoundrel): "any" weapon or shield; a second property it must have too; how many are chosen
      if (x.masteryProperty === "any" || !(x.masteryAlso in (T().weaponTraits ?? {})) || x.masteryAlso === x.masteryProperty) delete x.masteryAlso;
      { const n = clamp(x.masteryCount ?? 1, 1, 5); if (n > 1) x.masteryCount = n; else delete x.masteryCount; }
    } else { delete x.masteryAlso; delete x.masteryCount; }
  },
  limits(x) {
    for (const k of LIMIT_FLAGS) flag(x, k);
    // v0.0.772 (P2, X1): the armor drawbacks that don't apply to them (config.mjs armorDrawbacks keys; Lucas: "a rule can be off 'when ...'")
    if (x.ignoresDrawbacks !== undefined) { const l = [...new Set((Array.isArray(x.ignoresDrawbacks) ? x.ignoresDrawbacks : [x.ignoresDrawbacks]).map(k => String(k)).filter(k => k in (T().armorDrawbacks ?? {})))]; if (l.length) x.ignoresDrawbacks = l; else delete x.ignoresDrawbacks; }
    part(x, "movement", m => ({ direction: oneOf(m.direction, ["closerToOrigin", "awayFromOrigin"], "closerToOrigin"), is: oneOf(m.is, ["difficultTerrain", "notAllowed"], "difficultTerrain") }));
    // v0.0.791 (book, Chapter 3, Movement Modes; Lucas: "Yes"): a movement mode it is native in (the Climb Feature: 1 square a square) or clumsy in (a hawk on land: 2)
    part(x, "movementMode", m => ({ mode: oneOf(m.mode, MOVE_MODES, "climb"), is: oneOf(m.is, ["native", "clumsy"], "native") }));
  },
  senses(x) {
    if (x.sight !== undefined) { if (["cantSee", "obscured"].includes(x.sight)) x.sight = String(x.sight); else delete x.sight; }
    if (x.hearing !== undefined && x.hearing !== "cantHear") delete x.hearing;   // v0.1.7 (Lucas: "Ok"): Deafened
    if (x.perceivedShift !== undefined) {
      const n = clamp(x.perceivedShift, -1, 1);
      if (n) { x.perceivedShift = n; x.perceivedBy = oneOf(x.perceivedBy, ["enemies", "allies", "everyone"], "enemies"); } else { delete x.perceivedShift; delete x.perceivedBy; }
    }
    flag(x, "exceptOrigin");
    part(x, "light", lightOf);
    part(x, "givesSense", g => { const o = { name: String(g.name ?? ""), range: clamp(g.range, 0, 99), perceivesAs: String(g.perceivesAs ?? "") }; if (g.needs && g.needs !== "none") o.needs = String(g.needs); if (g.note) o.note = String(g.note); return o; });
  },
  aura(x) {
    x.size = numOrFormula(x.size ?? 2) || 1;
    x.inside = normInside(x.inside);
    if (x.drawn !== false) delete x.drawn;
    for (const k of ["outlineColor", "fillColor"]) { if (x[k]) x[k] = String(x[k]); else delete x[k]; }
  },
  coreBehavior(x) { x.behavior = x.behavior in CORE_BEHAVIORS ? x.behavior : "lowPosture"; }
};
/** v0.0.791 (book, Chapter 3, Movement Modes): the modes a movementMode limit names (Foundry's movement actions, Crawl aside), and the ones a creature is
 *  clumsy in unless a rule makes it native (climbing, swimming, burrowing: 2 squares a square, as Difficult Terrain). */
export const MOVE_MODES = ["walk", "fly", "swim", "climb", "burrow"];
export const CLUMSY_BY_DEFAULT = ["swim", "climb", "burrow"];
const MODE_W = { walk: "walking", fly: "flying", swim: "swimming", climb: "climbing", burrow: "burrowing" };
export const movementModeW = m => (m.is === "clumsy" ? `${cap(MODE_W[m.mode] ?? m.mode)} costs them 2 squares a square (as Difficult Terrain)` : `${cap(MODE_W[m.mode] ?? m.mode)} costs them 1 square a square`);
export const LIMIT_FLAGS = ["blocksActions", "cantReactToOrigin", "cantWillinglyMove", "allTerrainDifficult", "ignoresDifficultTerrain", "passesThroughCreatures", "creaturesNotDifficultTerrain", "movementTriggersNoReactions", "actionsTriggerNoReactions", "cantUseConsumables", "chosenWhenApplied", "firstSquareOnly", "spaceBlocksEnemies"];   // v0.0.793 (the armor pass): firstSquareOnly (Cuir Bouilli), spaceBlocksEnemies (P4, Milanese)
const warnedTypes = new Set();
/**
 * A rule as the readers see it: its head written (a missing head gets its first value; ruleIssues says it), its present parts checked (numbers
 * clamped, values from their lists), its `when` kept as stored (never reordered, never dropped: an invalid term closes the rule at its test). A rule
 * of an unknown type keeps its fields and no reader reads it (the console names it once).
 */
export function normRule(r) {
  const x = isObj(r) ? structuredClone(r) : {};
  x.id = String(x.id || newRuleId());
  if (!NORMALIZE[x.ruleType]) {
    if (!warnedTypes.has(String(x.ruleType))) { warnedTypes.add(String(x.ruleType)); try { console.warn(`twod12 | a rule of unknown type "${x.ruleType}" does nothing`); } catch { /* none */ } }
  } else NORMALIZE[x.ruleType](x);
  if (Array.isArray(x.when) && !x.when.length) delete x.when;
  return x;
}
/**
 * v0.1.3 (H9): a stored list as the readers see it, each rule with an id. One written without (a macro, an imported card) is named by its place:
 * a new id at every read, and the sheet never found the rule it had just drawn.
 */
export function normRules(list) {
  const raw = (Array.isArray(list) ? list : []).map(r => (typeof r?.toObject === "function" ? r.toObject() : r)), taken = new Set(raw.map(r => String(r?.id || "")));
  return raw.map((r, i) => {
    let id = String(r?.id || "");
    if (!id) { id = `p${i + 1}`; while (taken.has(id)) id += "x"; taken.add(id); }
    return normRule({ ...(isObj(r) ? r : {}), id });
  });
}
/** A new rule of a type, with its head (the editor's "+ Add"). */
export const defaultRule = (ruleType, o = {}) => normRule({ id: newRuleId(), ruleType, ...(TYPE_DEFAULTS[ruleType]?.() ?? {}), ...o });
const TYPE_DEFAULTS = {
  rolls: () => ({ whoseRolls: "theirs" }),
  stats: () => ({ stat: "defense", defense: "every", amount: 1, countsAs: "bonus" }),
  actionPoints: () => ({ how: "moreAtTurnStart", amount: 1 }),
  atMoment: () => ({ moment: "turnEnd", does: "damage", dice: "1d6", pool: "B", when: ["user:is:self"] }),
  grants: () => ({ effect: {} }),
  changesAction: () => ({ what: "startingMastery", masteryProperty: "projectile", masteryValue: 3 }),
  limits: () => ({}),
  senses: () => ({}),
  aura: () => ({ size: 2, inside: [{ row: "givesEffect", affects: "allies", alsoOrigin: true, effect: {} }] }),
  coreBehavior: () => ({ behavior: "lowPosture" })
};

/** v0.1.21 (the audit, F2-002): the two ends of a turn a duration can name, in short: its bearer's (EoT) and its origin's. "": another duration. */
export const eotWord = until => ({ endOfTurn: "EoT", endOfOriginTurn: "Origin's EoT" }[until] ?? "");
/** v0.1.59 (the Out-of-Combat Spells): a day in rounds of 10 seconds, the most a count can be. */
export const DAY_ROUNDS = 8640;
/** Pure (v0.1.59): a count of rounds in words: "2 rounds"; from 10 minutes on, the time on the clock ("59 minutes", "1 hour"). */
export function roundsSaid(n) {
  const r = Math.max(0, Math.trunc(Number(n)) || 0), min = Math.ceil(r / 6), h = Math.floor(min / 60), say = (x, w) => (x ? `${x} ${w}${x === 1 ? "" : "s"}` : "");
  return r < 60 ? `${r} round${r === 1 ? "" : "s"}` : [say(h, "hour"), say(min % 60, "minute")].filter(Boolean).join(" ");
}
/** Ends as the readers see them: each present key an ending that is on, checked (final-spec 2.2, Ends). */
export function normEnds(e = {}) {
  const x = isObj(e) ? e : {}, o = {};
  if (isObj(x.duration)) {
    const until = oneOf(x.duration.until, ["endOfTurn", "endOfOriginTurn", "rounds", "fading", "endOfEncounter", "sleep"], "rounds");
    o.duration = until === "rounds" ? { until, rounds: clamp(x.duration.rounds ?? 1, 1, DAY_ROUNDS) } : { until };
    if (x.duration.remaining !== undefined) o.duration.remaining = Number(x.duration.remaining) || 0;
  }
  if (isObj(x.save)) o.save = {
    attribute: oneOf(x.save.attribute, ["body", "mind", "appeal", "instinct", "betterOfBodyInstinct", "betterOfMindAppeal"], "body"),
    dc: x.save.dc === "origin" ? "origin" : clamp(x.save.dc ?? 13, 1, 40) || 13,
    rolled: x.save.rolled === "withShakeOff" ? "withShakeOff" : "endOfTurn",
    onTier2: oneOf(x.save.onTier2, ["nothing", "ends", "halvedAndEnds"], "ends")
  };
  if (Array.isArray(x.originBecomes)) { const l = [...new Set(x.originBecomes.filter(s => ["down", "bloodied", "strained"].includes(s)))]; o.originBecomes = l.length ? l : ["down"]; }
  const filt = v => { const w = whenOf(v); const q = {}; if (w.length) q.when = w; return q; };
  if (x.theyUseAction === true) o.theyUseAction = true;
  else if (isObj(x.theyUseAction)) { o.theyUseAction = filt(x.theyUseAction); if (x.theyUseAction.lastsThroughIt) o.theyUseAction.lastsThroughIt = true; if (x.theyUseAction.lastsThroughIt && x.theyUseAction.inProgress) o.theyUseAction.inProgress = true; if (!Object.keys(o.theyUseAction).length) o.theyUseAction = true; }
  if (x.theyRoll === true) o.theyRoll = true;
  else if (isObj(x.theyRoll)) { o.theyRoll = filt(x.theyRoll); if (!Object.keys(o.theyRoll).length) o.theyRoll = true; }
  for (const k of ["theyLeaveSquare", "originStopsThreatening", "theyGainHigherGuard", "originPlacesAgain", "answeredActionOver"]) if (x[k]) o[k] = true;
  // v0.0.939 (book, Chapter 10, Held Magic: [Sustained]): on each of its origin's turns after the one it began in, once, that many AP make it last 1 more round (sustain.mjs)
  if (isObj(x.originSustains) || x.originSustains === true) o.originSustains = { ap: clamp(x.originSustains.ap ?? 1, 1, 4) };
  if (isObj(x.someoneEndsIt)) o.someoneEndsIt = { who: x.someoneEndsIt.who === "originOrCreatureInReach" ? "originOrCreatureInReach" : "origin", ap: clamp(x.someoneEndsIt.ap ?? 1, 0, 3) };
  return o;
}
/** If it's applied again (was lifecycle): stacking (absent, v0.0.779: each keeps its own time, the highest applies), an exclusive group and its most. */
export function normIfAppliedAgain(a = {}) {
  const x = isObj(a) ? a : {}, o = {};
  if (STACKING_MODES[x.stacking]) o.stacking = x.stacking;
  const g = String(x.exclusiveGroup ?? "").trim();
  if (g) { o.exclusiveGroup = g; const n = clamp(x.exclusiveGroupMax ?? 1, 1, 20); if (n !== 1) o.exclusiveGroupMax = n; }
  if (x.toggles) o.toggles = true;   // v0.0.871 (the book, Chapter 2, Toggle): applied again by the same origin, the one it has ends instead (effects.mjs createEffect)
  return o;
}
export function ifAppliedAgainSummary(aIn) {
  const a = normIfAppliedAgain(aIn), bits = [];
  if (a.stacking) bits.push(STACKING_MODES[a.stacking].split(" (")[0]);
  if (a.exclusiveGroup) bits.push(`Max ${a.exclusiveGroupMax ?? 1} in "${a.exclusiveGroup}"`);
  if (a.toggles) bits.push("Toggle: switched off");
  return bits.join(" · ") || "Default";
}

/* ------------------------------------------------------------------ sparse storage (2.9) */
// An item stores a rule's present parts only, each without the fields equal to their part's defaults; Ends, ifAppliedAgain and a Zone hold their
// present keys. Every save of system.ends / ifAppliedAgain / zone (and an applied Effect's flags) replaces the object whole (ForcedReplacement).
/** Deep equality, key order ignored (arrays in order). */
export const sameData = (a, b) => {
  if (Array.isArray(a) || Array.isArray(b)) return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => sameData(v, b[i]));
  if (isObj(a) || isObj(b)) { if (!isObj(a) || !isObj(b)) return false; const ka = Object.keys(a), kb = Object.keys(b); return ka.length === kb.length && ka.every(k => k in b && sameData(a[k], b[k])); }
  return a === b;
};
const PART_DEFAULTS = {
  "rolls.boonsAndBanes": { boons: 0, banes: 0, favored: false, doomed: false, named: "", timesValue: false },
  "rolls.ignores": { ...Object.fromEntries(IGNORES.map(k => [k, false])), rangeBanes: "", conditions: [] },
  "rolls.extraDamage[]": { subtype: "" },
  "senses.light": { bright: 1, dim: 2, color: "#ffd27a", alpha: 0.5 }
};
const strip = (o, d) => Object.fromEntries(Object.entries(o).filter(([k, v]) => !(k in d) || !sameData(v, d[k])));
/** A rule as an item stores it: its present parts, each without its default fields. normRule(sparseRule(r)) equals normRule(r). */
export function sparseRule(rIn) {
  const n = normRule(rIn), out = {};
  for (const [k, v] of Object.entries(n)) {
    const d = PART_DEFAULTS[`${n.ruleType}.${k}`], dl = PART_DEFAULTS[`${n.ruleType}.${k}[]`];
    out[k] = d && isObj(v) ? strip(v, d) : dl && Array.isArray(v) ? v.map(e => strip(e, dl)) : k === "inside" ? v.map(sparseRow) : v;
  }
  if (!rIn?.id) delete out.id;
  return out;
}
export const sparseEnds = eIn => normEnds(eIn);
export const sparseIfAppliedAgain = aIn => normIfAppliedAgain(aIn);
/** An item's system data as the packs store it: its rules sparse, its Ends, ifAppliedAgain and Zone normalized. */
export function sparseSystem(sys) {
  const out = { ...sys };
  if (Array.isArray(sys?.rules)) out.rules = sys.rules.map(sparseRule);
  if (isObj(sys?.ends)) out.ends = sparseEnds(sys.ends);
  if (isObj(sys?.ifAppliedAgain)) out.ifAppliedAgain = sparseIfAppliedAgain(sys.ifAppliedAgain);
  if (isObj(sys?.zone) && Object.keys(sys.zone).length) out.zone = sparseZone(sys.zone);
  return out;
}
/** v0.0.750 (2.9, probe P way 1b): the value an update writes for an object stored whole (system.ends, ifAppliedAgain, zone; an applied Effect's
 *  flags.twod12.ends / .zone): Foundry's ForcedReplacement, so a removed key is gone (a plain update merges). Outside Foundry: the value itself. */
export const replaceWhole = v => {
  const op = globalThis.foundry?.data?.operators?.ForcedReplacement;
  if (typeof op?.create !== "function") return v;
  try { return op.create(v); } catch (e) { return v; }   // a test's stand-in for foundry (not Foundry's operator)
};

/* ------------------------------------------------------------------ the sentences */
// The sentence is built with marks the pane colors and the hover card strips: ⟦b:1 Bane⟧ ⟦o:2 Boons⟧ ⟦e:Empowered⟧ ⟦t:Strike⟧ ⟦x:Divine⟧ (a "not"
// trait) ⟦d:V:1d6 [V]⟧ ⟦s:Ho⟧ ⟦a:a name⟧ ⟦h:HT: Entering, Turn⟧. The words are the table Lucas approved in stage 4 (words-table.md).
const SUB = s => (s === "W" ? "(the weapon's subtype)" : T().subtypes?.[s] ?? s);
const POOL = p => (p === "M" ? "R" : "V");
const dmgW = r => `⟦d:${POOL(r.pool || "B")}:${formulaWords(r.dice)}${r.pool ? ` [${POOL(r.pool)}]` : ""}⟧${r.subtype ? ` ⟦s:${r.subtype}⟧` : ""}`;   // a rule's own dice, pool and subtype (atMoment, a toll)
const tiersT = t => (t.length === 3 || !t.length ? "" : ` on ${t.map(x => `T${x}`).join("/")}`);
const bbWord = (n, name, w) => bbAmount(n, name, w);   // v0.0.780: "1 Bane (Pressure)", the name after the amount
const ORIGIN = o => o?.originName || "the origin";
const an = w => (/^[AEIOU]/i.test(String(w).replace(/^\[/, "")) ? "an" : "a");
const dmgPhrase = d => (!String(d.dice).trim() ? "" : d.asAction ? `${formulaWords(d.dice)} damage (the same pool and subtype as the Action's)${tiersT(d.tiers)}` : `⟦d:${POOL(d.pool)}:${formulaWords(d.dice)} [${POOL(d.pool)}]⟧${d.subtype && d.subtype !== "W" ? ` ⟦s:${d.subtype}⟧` : ""} damage${d.subtype === "W" ? " (the same subtype as the weapon)" : ""}${tiersT(d.tiers)}`);
const COVER_W = { lowCover: "Low", mediumCover: "Medium", highCover: "High" };
/** Whose rolls a `rolls` rule is about: the bearer's own, the ones made against them, and (v0.1.37, Veiled Cast) the Saves others make against their
 *  [Save] Actions, which their own Boons never reach (book, Chapter 1, Save Actions): a Bane here is on the saver. */
export const WHOSE_ROLLS = ["theirs", "againstThem", "savesAgainstThem"];
const ownRolls = r => (r.whoseRolls ?? "theirs") === "theirs";
/** The payload of a `rolls` rule: ["1 Boon", "Empowered", "ignore Low cover", ...]. */
function payload(r, withDmg = true) {
  const p = [], b = r.boonsAndBanes, theirs = ownRolls(r);
  if (b) {
    if (b.favored) p.push("⟦o:Favored⟧");
    if (b.doomed) p.push("⟦b:Doomed⟧");
    if (b.boons) p.push(`⟦o:${bbWord(b.boons, b.named, "Boon")}⟧`);
    if (b.banes) p.push(`⟦b:${bbWord(b.banes, b.named, "Bane")}⟧`);
    if (b.timesValue) p.push("(times its value)");
    if (!b.favored && b.boons - b.banes >= 5) p.push("(⟦o:Favored⟧)");
    if (!b.doomed && b.banes - b.boons >= 5) p.push("(⟦b:Doomed⟧)");
  }
  if (theirs && r.empowered) p.push("⟦e:Empowered⟧");
  if (theirs) {
    const i = r.ignores;
    if (i) {
      const c = Object.keys(COVER_W).filter(k => i[k]).map(k => COVER_W[k]), x = [];
      if (c.length) x.push(`${andJoin(c)} cover`);
      if (i.rangeBanes) x.push({ one: "one range Bane", far: "the Bane of the far range" }[i.rangeBanes] ?? "all range Banes");
      if (i.engagedBane) x.push("the Engaged Bane");
      if (i.engagedTargetBane) x.push("the Bane for a target Engaged with someone else");
      if (i.oneCoverLevel) x.push("one level of each target's Cover");
      for (const cn of i.conditions ?? []) x.push(`the ${cap(cn)} condition`);
      if (x.length) p.push(`ignore ${andJoin(x)}`);
    }
    if (r.raisesOwnCover) p.push("raise their Cover by one level, up to High");
    if (r.flanksWithAnyAlly) p.push("flank a creature with any ally who threatens it, wherever the ally stands (they must threaten it too)");
    if (r.ignoresGuard !== undefined) p.push(r.ignoresGuard === "all" ? "deal damage that ignores ⟦a:Guard⟧" : `deal damage that ignores ${r.ignoresGuard} ⟦a:Guard⟧`);   // v0.0.852 (M4)
  }
  if (theirs && r.lessDamage) p.push(`deal ${formulaWords(r.lessDamage.dice)} less damage (not below 0)`);   // v0.0.864 (E6)
  if (!theirs && r.ignores?.oneCoverLevel) p.push("ignore one level of their Cover");
  if (!theirs && r.ignores?.flankingBoon) p.push("gain no Boon from flanking");   // v0.0.863 (E3): read on the bearer (automation.mjs coverLoweredOn)
  if (r.showsNote?.title) p.push(`show the note ⟦a:${r.showsNote.title}⟧`);
  if (withDmg && (r.extraDamage ?? []).some(d => String(d.dice).trim())) p.push(`an extra ${andJoin(r.extraDamage.map(dmgPhrase).filter(Boolean))}`);
  return p.filter(x => !/^\(/.test(x)).length ? p.reduce((a, x) => (/^\(/.test(x) && a.length ? [...a.slice(0, -1), `${a.at(-1)} ${x}`] : [...a, x]), []) : [];
}
const actScope = (r, lower = false) => {
  let sc = r.whoseRolls === "savesAgainstThem" ? "Saves against their Actions" : r.whoseRolls !== "againstThem" ? (r.nextRollOnly ? "Their next Roll" : "Their Rolls") : (r.nextRollOnly ? "The next Roll against them" : "Rolls against them");
  if (lower) sc = sc.charAt(0).toLowerCase() + sc.slice(1);
  return sc;
};
/** A moment's trigger in words. g: the rule's `when` groups (whenGroups), whose damage, Tag and distance terms the trigger says. */
const onceWords = r => (r.oncePer === "turn" ? "once a turn" : "once an encounter");
/** The value an `atMoment` rule gives, after its Effect's name. */
const valueWords = ev => (!ev ? "" : `${ev.how === "raiseBy" ? `, its value raised by ${ev.amount}` : ev.how === "halfLevel" ? " (half their level, rounded up)" : ev.amount > 1 ? ` ${ev.amount}` : ""}${ev.max > 0 ? ` (at most ${ev.max})` : ""}`);
const MOMENT_TRIG = (r, g = whenGroups(whenOf(r))) => {
  const d = momentTerms(r);
  return {
    turnStart: "At the start of each of their turns",
    turnEnd: "At the end of each of their turns",
    encounterStart: "At the start of each encounter",
    damage: d.taken ? `When they take ${d.pool ? `⟦d:${POOL(d.pool)}:[${POOL(d.pool)}]⟧ ` : ""}${d.sub ? `⟦s:${d.sub}⟧ ` : ""}damage` : `When they deal ${d.pool ? `⟦d:${POOL(d.pool)}:[${POOL(d.pool)}]⟧ ` : ""}${d.sub ? `⟦s:${d.sub}⟧ ` : ""}damage to ${d.tag ? `a creature with the Tag ${d.tag}` : "a creature"}`,
    stateChange: d.said || "When a creature becomes Bloodied or Strained, or goes Down",
    actionUse: `After they use ${oneAction(g.filter)}${g.minAp.map(t => ` ${factWords(t)}`).join("")}`,
    actionRoll: d.said || (d.saver ? `When ${d.saver} ${d.tier ? `gets a ${d.tier} on` : "makes"} a Save against ${oneAction(g.filter.filter(t => t !== "action:trait:save")).replace(/^(an?) /, "one of their ").replace(/ Action\b/, " Actions")}` : d.own ? `When they roll ${d.tier ? `a ${d.tier} on ` : ""}${oneAction(g.filter)}` : "When an Action's roll gets its Tier"),
    effectGain: d.said || "When a creature gains an Effect"
  }[r.moment] ?? "At the trigger";
};
/** The terms a moment's trigger says itself (a damage's pool, subtype and Tag; an ally's distance), and the rest. */
// v0.0.771 (stage 7b): the moments of the one list say the old hooks' words from their terms (the sentences don't change: t506)
const J = t => JSON.stringify(t);
/** v0.1.8: a stateChange's trigger from its terms: whose change it is, and what it becomes. v0.1.13: the creature is always "they". */
const STATE_WHO = [
  { terms: ["target:is:self"], label: "Itself", who: "they", own: true },
  { mark: true, label: "Mark", who: "the creature they marked" },
  { terms: ["target:enemy", "self:damaged:target"], label: "Damaged", who: "an enemy they damaged since the start of their most recent turn" },
  { terms: ["target:ally"], range: true, label: "Ally", who: "an ally" }, { terms: ["target:enemy"], range: true, label: "Enemy", who: "an enemy" }
];
const stateOf = t => (famOf(t) === "target:becomes" ? valOf(t) : "");
function stateSaid(w, out) {
  const becomes = w.find(t => stateOf(t)) ?? w.find(t => { const l = listOf(t); return l.length && l.every(stateOf); }), st = becomes === undefined ? ["bloodied", "strained", "down"] : [stateOf(becomes) || listOf(becomes).map(stateOf)].flat();
  if (becomes !== undefined) out.used.add(becomes);
  let S = null, rg = null;
  for (const x of STATE_WHO) {
    const hit = x.mark ? [w.find(t => famOf(t) === "target:mark")] : x.terms.map(k => w.find(t => t === k));
    if (hit.some(t => t === undefined)) continue;
    S = x; hit.forEach(t => out.used.add(t));
    if (x.range) { rg = w.find(t => t?.atMost?.[0] === "target:distance"); if (rg) { out.used.add(rg); out.range = rg.atMost[1]; } }
    break;
  }
  const b = st.filter(x => x !== "down").map(x => slugLabel("condition", x) || cap(x)), becomesW = [b.length ? `${S?.own ? "become" : "becomes"} ${orJoin(b)}` : "", st.includes("down") ? `${S?.own ? "go" : "goes"} Down` : ""].filter(Boolean).join(b.length > 1 ? ", or " : " or ");
  const say = `${S?.who ?? "a creature"}${rg ? ` ${distanceW("atMost", numberWords(out.range))}` : ""} ${becomesW}`;
  if (!S && becomes === undefined) return out;
  out.said = `When ${say}`; out.saidThey = `when ${say}`; out.label = `${S?.label ?? "Any"} ${st.length > 2 ? "Bloodied/Strained/Down" : st.map(cap).join("/")}`;
  return out;
}
const ROLL_SAID = [{ terms: ["action:trait:strike", "user:enemy", { equals: ["action:tier", 1] }, "target:is:self"], label: "Enemy Strike miss", said: () => "When an enemy misses them with a Strike" }];
function momentTerms(r) {
  const out = { pool: "", sub: "", tag: "", range: 0, said: "", label: "", used: new Set() }, m = r.moment, w = whenOf(r);
  if (OWN_MOMENTS.includes(m)) for (const t of w) if (t === "user:is:self") out.used.add(t);
  if (m === "actionRoll" && w.includes("user:is:self")) {   // v0.0.971: its own roll, its Tier said first
    out.own = true; out.used.add("user:is:self");
    const tt = w.find(t => ["atLeast", "atMost", "equals"].some(k => t?.[k]?.[0] === "action:tier")), k = tt && Object.keys(tt)[0], n = tt && tt[k][1];
    if (tt) { out.tier = `Tier ${k === "equals" || (k === "atLeast" && n >= 3) || (k === "atMost" && n <= 1) ? n : k === "atLeast" ? (n <= 1 ? "1, 2 or 3" : "2 or 3") : n >= 3 ? "1, 2 or 3" : "1 or 2"}`; out.used.add(tt); }
    if (w.includes("action:trait:save")) {   // v0.1.35 (Coven's Due): a [Save] Action's roll is the Save of the creature it is against
      out.saver = "a creature"; out.used.add("action:trait:save");
      for (const [t, x] of [["target:enemy", "an enemy"], ["target:ally", "an ally"]]) if (w.includes(t)) { out.saver = x; out.used.add(t); }
    }
  }
  for (const t of w) {
    const k = famOf(t);
    if (m === "damage" && k === "damage:pool" && !out.pool) { out.pool = valOf(t) === "resolve" ? "M" : "B"; out.used.add(t); }
    else if (m === "damage" && k === "damage:subtype" && !out.sub) { out.sub = toKeyOf("subtype", valOf(t)); out.used.add(t); }
    else if (m === "damage" && k === "target:tag" && !out.tag) { out.tag = slugLabel("", valOf(t)); out.used.add(t); }
    else if (m === "damage" && t === "target:is:self") { out.taken = true; out.used.add(t); }   // v0.0.887 (Anoint in Ash): the damage it takes
  }
  // v0.0.879 (E10, Borrowed Pace): "When its origin gains Prone or Hindered" (target:is:origin and the applied:condition terms)
  if (m === "effectGain" && w.includes("target:is:origin")) {
    const conds = [];
    for (const t of w) { const l = listOf(t); if (l.length && l.every(x => famOf(x) === "applied:condition")) { conds.push(...l.map(x => slugLabel("condition", valOf(x)))); out.used.add(t); } }
    out.used.add("target:is:origin");
    out.said = `When the origin gains ${conds.length ? orJoin(conds) : "an Effect"}`; out.label = `Origin gains ${conds.length ? conds.join("/") : "an Effect"}`;
    return out;
  }
  if (m === "stateChange") return stateSaid(w, out);
  for (const s of m === "actionRoll" ? ROLL_SAID : []) {
    const hit = s.terms.map(x => w.find(t => J(t) === J(x)));
    if (hit.some(x => x === undefined)) continue;
    for (const x of hit) out.used.add(x);
    out.said = s.said(); out.label = s.label;
    break;
  }
  return out;
}
const toKeyOf = (family, slug) => { const tb = { subtype: T().subtypes ?? {} }[family] ?? {}; for (const k of Object.keys(tb)) if (toSlug(family, k) === slug) return k; return slug; };
/** v0.0.659 (the Class sheet's Escalation hook line): a moment rule's trigger in words ("When an ally becomes Bloodied or goes Down"). */
export const momentTrigText = r => MOMENT_TRIG(normRule(r ?? {}));
/** v0.0.771: the short label of a stateChange or actionRoll rule's terms ("Mark Down"), "" when its terms say none of the old hooks. */
export const momentLabel = r => momentTerms(r ?? {}).label;
/** v0.1.8: a stateChange rule's moment as the editor says it, of "them" ("when the creature they marked goes Down"); "" for another moment. */
export const momentThey = r => momentTerms(r ?? {}).saidThey ?? "";
/** The creatures the words name: the origin, the creature the rule is aimed at (an item has none: "the creature it is aimed at"). */
export function wordNames(ctx = {}, r = null, who = "") {
  const aim = ctx.aimName || "";
  return { origin: who || ORIGIN(ctx), ...(aim ? { aim } : {}) };
}
/** A rule's Escalation term on a passive host, said as today: " (while their Escalation is 2 or more)"; the other terms of the gate. */
function escOf(r, terms, ctx) {
  if (!ctx.host || ctx.host === "effect") return { esc0: "", rest: terms };
  const t = terms.find(x => x?.atLeast?.[0] === "self:escalation");
  return t ? { esc0: ` (while their Escalation is ${t.atLeast[1]} or more)`, rest: terms.filter(x => x !== t) } : { esc0: "", rest: terms };
}
/**
 * One rule's sentence, with the marks (⟦…⟧). ctx: { originName, aimName, names: { uuid: name } (dropped items), host }. The pane colors it
 * (sentenceHtml), the hover card strips it (plainText).
 */
export function sentence(rIn, ctx = {}) {
  const r = normRule(rIn), w = whenOf(r), fromTerms = saidFromTermsOk(r), s = typeSentence(r, ctx, fromTerms);
  if (!w.length || isEmptyRule(r)) return s;
  // v0.1.3 (C17): a term its type's words leave out is one whose sentence is the same without it; it is said after the others ("+2 bonus to every
  // Speed, not with a [Spell] Action"). Two are said already by what is around them: whose moment it is, and a spell by its Path or School
  const silent = t => (t === "user:is:self" && OWN_MOMENTS.includes(r.moment)) || (ctx.host === "action" && famOf(t) === "action:name") || (t === "action:trait:spell" && w.some(x => /^action:(path|school):/.test(String(x))));
  const left = w.filter((t, i) => !silent(t) && typeSentence({ ...r, when: w.filter((x, j) => j !== i) }, ctx, fromTerms) === s);
  return left.length ? typeSentence(r, { ...ctx, left }, fromTerms) : s;
}
/** A rule's sentence in its type's words. fromTerms: said from its terms (saidFromTermsOk of the whole rule); ctx.left: the terms to say after the others. */
function typeSentence(r, ctx, fromTerms) {
  const who = ORIGIN(ctx), nm = u => ctx.names?.[u] || "";
  const said = fromTerms ? saidFromTerms(r, ctx, who) : "";
  if (said) return said;
  const g = whenGroups(whenOf(r)), used = momentTerms(r).used, { esc0, rest } = escOf(r, g.gate.filter(t => !used.has(t)), ctx);
  const gc = nowClauses(rest, wordNames(ctx, r, who), r, ctx);
  return TYPES[r.ruleType]?.sentence(r, ctx, { who, nm, esc0, gc, g }) ?? "";
}
const refName = (x, ctx, fallback) => ctx.names?.[x?.uuid] || x?.name || fallback;

/* ------------------------------------------------------------------ the words of a rule with a test (v0.0.749, stage 4) */
// final-spec.md section 6, stage 4; the table Lucas approved (foundry/mockups/fx-redesign/words-table.md, "All good", 2026-12-12). A rule with a test
// is said from its terms: the head (whose rolls, which Actions), the joins (against a creature, with a weapon, from their own Actions), the payload,
// then the clauses (while, unless, once). A rule with no test keeps today's words. Its "why not" is whyNotWords.
const nameW = v => slugLabel("name", v);
const tagLabel = v => (typeof v === "object" && v ? slugLabel(v.fam, v.val) : slugLabel("trait", v));
const traitBr = (vals, x = false) => `[${vals.map(v => `⟦${x ? "x" : "t"}:${tagLabel(v)}⟧`).join(", ")}]`;
const KIND_W = { "roll:save": () => "Saves", "roll:check": () => "Checks", "roll:skill": v => `${slugLabel("skill", v)} Checks`, "roll:attribute": v => `${slugLabel("attribute", v)} rolls` };
const ACTION_TAG_FAM = { "action:trait": "trait", "action:path": "path", "action:school": "school" };
/**
 * The head of a roll rule's filter terms, sorted: { traits (all of), orTraits ([[...]]), names, notTraits, kinds, withs (a weapon's property), other }.
 * A Basic Action and an Action's name are both `action:name`.
 */
function sortTerms(terms) {
  const o = { traits: [], orTraits: [], names: [], notTraits: [], notKinds: [], kinds: [], kindGroups: [], withs: [], other: [], anyOf: [] };
  for (const t of terms ?? []) {
    const k = famOf(t);
    if (ACTION_TAG_FAM[k]) o.traits.push({ fam: ACTION_TAG_FAM[k], val: valOf(t) });
    else if (k === "action:name") o.names.push(valOf(t));
    else if (k === "weapon:property") o.withs.push(t);
    else if (KIND_W[k]) { o.kinds.push(t); o.kindGroups.push([t]); }
    else if (t && typeof t === "object" && Array.isArray(t.or) && allOf(t, ["action:name"])) o.names.push(...t.or.map(valOf));
    else if (t && typeof t === "object" && Array.isArray(t.or) && allOf(t, ["action:trait", "action:path", "action:school"])) o.orTraits.push(t.or.map(x => ({ fam: ACTION_TAG_FAM[famOf(x)], val: valOf(x) })));
    else if (t && typeof t === "object" && Array.isArray(t.or) && t.or.every(x => KIND_W[famOf(x)])) { o.kinds.push(...t.or); o.kindGroups.push(t.or); }
    // v0.0.772 (P2: Noisy, "your Stealth Checks and your Hide; v0.0.781: Sneak, which has no roll, left out"): an `or` of roll kinds and Action names, said in its order
    else if (t && typeof t === "object" && Array.isArray(t.or) && t.or.every(x => KIND_W[famOf(x)] || famOf(x) === "action:name")) o.anyOf.push(t.or.map(x => (famOf(x) === "action:name" ? `⟦a:${nameW(valOf(x))}⟧` : kindW(x))));
    else if (t && typeof t === "object" && typeof t.not === "string" && ACTION_TAG_FAM[famOf(t.not)]) o.notTraits.push({ fam: ACTION_TAG_FAM[famOf(t.not)], val: valOf(t.not) });
    // v0.0.815 (Blinded: "Their Rolls, except Saves and [Unsighted] Actions, are Doomed"): a roll kind left out
    else if (t && typeof t === "object" && typeof t.not === "string" && (famOf(t.not) === "roll:save" || famOf(t.not) === "roll:check")) o.notKinds.push(t.not);
    else o.other.push(t);
  }
  return o;
}
const kindW = t => KIND_W[famOf(t)](valOf(t));
/** "Body or Mind rolls", "Stealth Checks", "Saves or Checks": the kinds, one family said once. */
function kindsW(kinds, groups = []) {
  // v0.1.31 (Root Anchor: "1 Boon on Body Saves"): a Save (or a Check) and an Attribute, both asked, is that Attribute's Saves (it said "Saves or Body rolls")
  const roll = groups.length === 2 && groups.find(g => g.length === 1 && ["roll:save", "roll:check"].includes(famOf(g[0]))), attr = roll && groups.find(g => g.every(t => famOf(t) === "roll:attribute"));
  if (attr) return `${orJoin(attr.map(t => slugLabel("attribute", valOf(t))))} ${kindW(roll[0])}`;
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
  const not = o.notKinds.length ? `, except ${andJoin([...o.notKinds.map(kindW), ...o.notTraits.map(v => `${traitBr([v])} Actions`)])},`
    : o.notTraits.length ? `, not ${orJoin(o.notTraits.map(v => traitBr([v], true)))}` : "";
  const tp = traitsPhrase(o);
  if (o.names.length) return `${why ? "their" : "Their"} ${(why ? orJoin : andJoin)(o.names.map(v => `⟦a:${nameW(v)}⟧`))}${tp ? ` (${tp.replace(/ Actions$/, "")})` : ""}${not}`;
  if (o.kinds.length) return `${why ? "their" : "Their"} ${tp ? `${tp.replace(/ Actions$/, "")} ` : ""}${kindsW(o.kinds, o.kindGroups)}${not}`;
  if (tp) return `${why ? "" : "Their "}${tp}${not}`;
  if (o.anyOf.length) return `${why ? "their" : "Their"} ${o.anyOf.map(orJoin).join(" and ")}${not}`;
  return `${why ? "their" : "Their"} Rolls${not}`;
}
const sourceW = from => {
  const no = from.filter(t => t?.not !== undefined), yes = from.filter(t => t?.not === undefined);   // v0.1.3 (C17): a not was an empty chip
  return (yes.length ? ` against ${orJoin(yes.flatMap(listOf).map(t => traitBr([valOf(t)])))} Actions` : "") + (no.length ? ` against Actions that aren't ${orJoin(no.flatMap(t => listOf(t.not)).map(t => traitBr([valOf(t)], true)))}` : "");
};
const withsW = (o, nmz) => o.withs.map(t => ` ${factWords(t, false, nmz)}`).join("") + o.other.map(t => ` ${factWords(t, false, nmz)}`).join("");
/** What an extra damage part gives besides its dice: an Effect, a line (v0.1.3, H8: with no dice too, where the rule said it did nothing). */
const gainsSaid = (r, ctx) => (r.extraDamage ?? []).flatMap(d => [d.effect ? `the target gains ⟦a:${refName(d.effect, ctx, "an Effect")}⟧${tiersT(d.tiers)}` : "", d.text ? `${tiersT(d.tiers).trim() || "on any tier"}: ${d.text}` : ""]).filter(Boolean);
/** The new payload of a roll rule: "1 Bane (Pressure) times its value", "+[Boons]d4! [R] Psychic damage" (one entry a part). */
function payloadSaid(r) {
  const p = [], b = r.boonsAndBanes;
  if (b) {
    const bb = [];
    if (b.favored) bb.push("⟦o:Favored⟧");
    if (b.doomed) bb.push("⟦b:Doomed⟧");
    if (b.boons) bb.push(`⟦o:${bbWord(b.boons, b.named, "Boon")}⟧`);
    if (b.banes) bb.push(`⟦b:${bbWord(b.banes, b.named, "Bane")}⟧`);
    if (bb.length && b.timesValue) bb[bb.length - 1] += " times its value";
    p.push(...bb);
  }
  const { boonsAndBanes, ...rest } = r;
  p.push(...payload(rest, false));
  for (const d of r.extraDamage ?? []) { const w = dmgPhrase(d); if (w) p.push(`+${w}`); }
  return p;
}
/** A Save's turn-around of an "against them" Boon or Bane (2.4, decision 5b): each Boon a Bane, Favored Doomed. */
function turnedBb(r) {
  const p = [], b = r.boonsAndBanes ?? {};
  if (b.favored) p.push("⟦b:Doomed⟧");
  if (b.doomed) p.push("⟦o:Favored⟧");
  if (b.boons) p.push(`⟦b:${bbWord(b.boons, b.named, "Bane")}⟧`);
  if (b.banes) p.push(`⟦o:${bbWord(b.banes, b.named, "Boon")}⟧`);
  return p;
}
const VERBS = /^(ignore|raise|flank|show|deal)/;
/** "<head>: <payload>", "<head> are Favored", "<head> ignore one range Bane". */
function headAndPayload(head, p, one = false) {
  if (p.length === 1 && p[0].startsWith("flank ") && head === "Their Rolls") return `They ${p[0]}`;   // v0.1.13   // v0.0.791: one: the head is one Action's name ("Their Climb is Favored")
  if (p.length === 1 && /^⟦[ob]:(Favored|Doomed)⟧$/.test(p[0])) return `${head} ${one ? "is" : "are"} ${p[0]}`;
  if (p.length && p.every(x => VERBS.test(x))) return `${head} ${andJoin(one ? p.map(x => x.replace(/^(\w+)/, v => (v.endsWith("s") ? v : `${v}s`))) : p)}`;   // v0.0.852: one Action, one verb ("This Action's roll deals")
  return `${head.replace(/,$/, "")}: ${andJoin(p)}`;
}
/** The clauses after a sentence's head: its `while` terms, then the ones its type doesn't say (ctx.left). */
const nowClauses = (terms, nmz, r = null, ctx = {}) => {
  const changed = r?.moment === "stateChange", resist = ["resistance", "weakness", "immunity"].includes(r?.stat), late = { resist, changed, dealt: changed || resist || r?.moment === "damage", mine: resist || r?.stat === "sizeRank" };
  const l = [...terms.map(t => factWords(t, false, nmz, resist ? late : null)), ...(ctx.left ?? []).map(t => factWords(t, false, nmz, late))].filter(Boolean);
  return l.length ? `, ${andJoin(unlessLast(l))}` : "";
};
const isTargetIs = (t, role) => t === `target:is:${role}`;
/** A `rolls` rule from its terms. */
function rollsSaid(r, ctx, who) {
  const c = whenGroups(whenOf(r)), nmz = wordNames(ctx, r, who), p = payloadSaid(r);
  const gains = gainsSaid(r, ctx);
  if (!p.length && !gains.length) return "";
  const own = ctx.host === "action";   // a rule on an Action is read only for its own roll (section 5)
  const o = sortTerms(own ? c.filter.filter(t => famOf(t) !== "action:name") : c.filter);
  let head, after = "";
  if (r.whoseRolls === "savesAgainstThem") head = `Saves against their ${traitsPhrase(o) || "Actions"}${o.names.length ? ` (${orJoin(o.names.map(v => `⟦a:${nameW(v)}⟧`))})` : ""}${withsW(o, nmz)}`;
  else if (r.whoseRolls === "againstThem") {
    const tp = traitsPhrase(o);
    const rolls = o.kinds.length ? `${cap(kindsW(o.kinds, o.kindGroups))} against them` : "Rolls against them";
    head = `${r.nextRollOnly ? `The next ${o.kinds.length ? kindsW(o.kinds, o.kindGroups).replace(/s$/, "") : "Roll"} against them` : rolls}${o.names.length ? ` with ${orJoin(o.names.map(v => `⟦a:${nameW(v)}⟧`))}` : tp ? ` with ${tp}` : ""}${sourceW(c.from)}`;
    // v0.1.13 (Mind Needle's Exposed): "made by their enemies, except Tirza,"
    const no = c.vs.find(t => typeof t?.not === "string" && t.not.startsWith("user:is:") && t.not !== "user:is:self"), foes = no && c.gate.includes("user:enemy");
    if (foes) c.gate = c.gate.filter(t => t !== "user:enemy");
    for (const t of c.vs) head += foes && t === no ? ` ${factWords(no.not, false, nmz).replace("made by ", "made by their enemies, except ")},` : ` ${factWords(t, false, nmz)}`;
    head += withsW(o, nmz);
    const turned = turnedBb(r), sv = [...o.traits, ...o.orTraits.flat()];
    if (r.boonsAndBanes && turned.length && sv.length) after += ` (on their Save against ${an(tagLabel(sv[0]))} ${traitBr([...sv, "save"])} Action: ${andJoin(turned)})`;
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
  // v0.1.37 (Veiled Cast): "Their [Spell] Actions whose Circle is the value or lower"
  const ofCircle = c.minAp.filter(t => /"action:circle"/.test(J(t)));
  if (ofCircle.length) {
    const w = andJoin(ofCircle.map(t => factWords(t, false, nmz)));
    head = / Actions/.test(head) ? head.replace(/ Actions/, ` Actions ${w}`) : `${head} with a spell ${w}`;
    c.minAp = c.minAp.filter(t => !ofCircle.includes(t));
  }
  if (r.nextRollOnly && ownRolls(r)) after += ", on their next roll only";
  if (r.oncePer === "round") after += `, once a round${r.oneTarget ? " and for one target only" : ""}`;
  const one = r.whoseRolls === "savesAgainstThem" ? false : r.whoseRolls === "againstThem" ? !!r.nextRollOnly : own || (o.names.length === 1 && head === `Their ⟦a:${nameW(o.names[0])}⟧`);
  const now = nowClauses([...c.gate, ...c.minAp, ...c.release], nmz, r, ctx);
  return `${p.length ? [`${headAndPayload(head, p, one)}${after}${now}`, ...gains].join("; ") : `${head}${after}${now}: ${gains.join("; ")}`}.`;
}
/** What a block names: "[Move] Actions or Evade", "Round Actions", "a Reaction". */
/** The terms a block says: a Path or a School already says it is a spell. */
const saidBlocks = pos => (pos.some(t => /^action:(path|school):/.test(String(t))) ? pos.filter(t => t !== "action:trait:spell") : pos);
function blockWords(t) {
  return orJoin(listOf(t).map(x => {
    const k = famOf(x), v = valOf(x);
    if (k === "action:trait") return `${traitBr([v])} Actions`;
    if (k === "action:frequency") return `${slugLabel("frequency", v)} Actions`;
    if (k === "action:name") return `⟦a:${nameW(v)}⟧`;
    if (k === "action:reaction") return "a Reaction";
    if (k === "action:path" || k === "action:school") return `${slugLabel(k.slice(7), v)} spells`;   // v0.0.936 (Gate Spells): "Earth spells"
    return factWords(x);
  }));
}
/** A block's terms: what it blocks (its first term that isn't a not) and its exceptions (a not of names). */
function blockTerms(r) {
  const g = whenGroups(whenOf(r));
  const pos = g.filter.filter(t => !(t && typeof t === "object" && t.not !== undefined)), ex = g.filter.filter(t => t && typeof t === "object" && t.not !== undefined);
  return { pos, ex, rest: [...g.vs, ...g.from, ...g.minAp, ...g.release, ...g.gate] };
}
/** v0.1.3: what a block stops, from its terms: "[Move] Actions or Evade", "[Melee] Reactions", "Actions of 3 AP or more"; none named: "Actions". */
function blockedW(pos) {
  const isNum = t => !!t && typeof t === "object" && ["atLeast", "atMost", "equals"].some(k => t[k]);
  const named = saidBlocks(pos.filter(t => t !== "action:reaction" && !isNum(t))).map(blockWords).join(" and "), of = pos.filter(isNum).map(t => ` ${factWords(t)}`).join("");
  if (!pos.includes("action:reaction")) return `${named || "Actions"}${of}`;
  return `${!named ? "Reactions" : /\bActions\b/.test(named) ? named.replace(/\bActions\b/g, "Reactions") : `${named} as a Reaction`}${of}`;
}
/** "Bulky doesn't apply to them when they use Evade on Saves": the armor drawbacks a rule takes off, with its Action and roll terms. */
const drawbacksW = r => {
  const nms = whenGroups(whenOf(r)).filter.filter(t => famOf(t) === "action:name").map(t => `⟦a:${nameW(valOf(t))}⟧`), rl = whenOf(r).filter(t => [...termSubjects(t)].includes("roll")).map(t => factWords(t));
  return `${andJoin(r.ignoresDrawbacks.map(k => drawbackLabel(k)))} ${r.ignoresDrawbacks.length > 1 ? "don't" : "doesn't"} apply to them${nms.length ? ` when they use ${orJoin(nms)}` : ""}${rl.length ? ` on ${orJoin(rl)}` : ""}`;
};
/** v0.1.13: what a rule says of them, one thing or two in a sentence ("They ignore Difficult Terrain, and their movement doesn't trigger enemies' Reactions."), more each in its own. tail: its clauses. */
const joinSaid = (parts, tail = "") => {
  const two = parts.length === 2 && parts.every(p => /^(They|Their) /.test(p) && !/, (and|except) /.test(p));
  return (two ? [`${parts[0]}, and ${parts[1].replace(/^T/, "t")}`] : parts).map(p => `${p}${tail}.`).join(" ");
};
/** A `limits` rule from its terms: one sentence a part ("They can't use [Move] Actions or Evade, except Break Free."). */
function limitsSaid(r, ctx, who) {
  const nmz = wordNames(ctx, r, who), parts = [], b = blockTerms(r);
  if (r.chosenWhenApplied) parts.push("Chosen when applied: they can't use Reactions · Round Actions · [X] Actions");
  const reactions = r.blocksActions && b.pos.length === 1 && b.pos[0] === "action:reaction" && !b.ex.length;
  if (reactions) parts.push("They can't use Reactions");
  else if (r.cantReactToOrigin) parts.push(`They can't use Reactions triggered by ⟦a:${who}⟧`);
  // v0.1.3: with no Action named it blocks every one ("They can't use Actions"; it said "Does nothing yet")
  if (r.blocksActions && !reactions) parts.push(`They can't use ${blockedW(b.pos)}${b.ex.length ? `, except ${andJoin(b.ex.flatMap(t => listOf(t.not)).map(x => (x === "action:reaction" ? "Reactions" : blockWords(x))))}` : ""}`);
  if (r.ignoresDrawbacks?.length) parts.push(drawbacksW(r));   // v0.1.3 (M11): left out beside another part
  if (r.cantWillinglyMove) parts.push("They can't willingly move");
  if (r.movement) parts.push(r.movement.is === "difficultTerrain" ? `Moving ${r.movement.direction === "closerToOrigin" ? "closer to" : "away from"} ⟦a:${who}⟧ is Difficult Terrain for them` : `They can't willingly move ${r.movement.direction === "closerToOrigin" ? "closer to" : "away from"} ⟦a:${who}⟧`);
  if (r.movementMode) parts.push(movementModeW(r.movementMode));
  if (r.allTerrainDifficult) parts.push("All terrain is Difficult Terrain for them");
  if (r.passesThroughCreatures) parts.push(`They can move through other creatures' spaces without Collision${r.creaturesNotDifficultTerrain ? ", and those spaces aren't Difficult Terrain for them" : ""}`);
  else if (r.creaturesNotDifficultTerrain) parts.push("Creatures' spaces aren't Difficult Terrain for them");
  if (r.cantUseConsumables) parts.push("They can't use consumables");
  const acts = b.pos.filter(t => famOf(t) === "action:name").map(t => `⟦a:${nameW(valOf(t))}⟧`), actsOn = acts.length ? ` with their ${orJoin(acts)}` : "";
  if (r.ignoresDifficultTerrain) {   // v0.0.793: an Action's name in its terms says whose movement (Cuir Bouilli: "their Evade")
    parts.push(r.firstSquareOnly ? `They can enter Difficult Terrain${actsOn}, and the first square of it on each movement costs no extra` : `They ignore Difficult Terrain${actsOn}`);
  }
  if (r.spaceBlocksEnemies) parts.push("No enemy can move through their space");
  if (r.movementTriggersNoReactions) parts.push(`Their ${acts.length ? orJoin(acts) : "movement"} doesn't trigger enemies' Reactions`);
  if (r.actionsTriggerNoReactions) parts.push("Their Actions don't trigger enemies' Reactions");
  if (!parts.length) return "";
  const { esc0, rest } = escOf(r, b.rest, ctx);
  return joinSaid(parts, `${nowClauses(rest, nmz, r, ctx)}${esc0}`);
}
/** "a [Fire, Spell] Action", "Shove", "an Action" (an Action's use: its filter's terms). */
function oneAction(terms) {
  // v0.1.36 (Crooked Step's Stumble: "their next [Move] Action or Evade"): an `or` of traits and Action names, alone, said in its order
  const only = terms?.length === 1 && Array.isArray(terms[0]?.or) ? terms[0].or : [], isName = t => famOf(t) === "action:name";
  if (only.some(isName) && only.some(t => ACTION_TAG_FAM[famOf(t)]) && only.every(t => isName(t) || ACTION_TAG_FAM[famOf(t)])) return orJoin(only.map(t => oneAction([t])));
  const o = sortTerms(terms);
  const not = o.notTraits.length ? `, not ${orJoin(o.notTraits.map(v => traitBr([v], true)))}` : "";
  if (o.names.length) return `${orJoin(o.names.map(v => `⟦a:${nameW(v)}⟧`))}${not}`;
  const tp = traitsPhrase(o).replace(/ Actions$/, " Action");
  return `${tp ? `${an(plainText(tp).replace(/^\[/, ""))} ${tp}` : "an Action"}${not}`;
}
/** v0.1.8 (book, Chapter 1, Several Targets): what a rule asks of an Action's targets: { that: "that is Bloodied", is: "is Bloodied" }, null: nothing. */
function targetsSaid(terms, nmz) {
  const ws = terms.map(t => factWords(t, false, nmz, { inside: "one" })).filter(Boolean);
  const isW = w => (/^that (is|isn't|has|doesn't)\b/.test(w) ? w.slice(5).replace(/ (or|and) that /g, " $1 ") : /^that they didn't /.test(w) ? `is one ${w}` : /^that they /.test(w) ? `is the creature ${w.slice(5)}` : `is ${w}`);
  return ws.length ? { that: andJoin(ws), is: andJoin(ws.map(isW)) } : null;
}
/** An `atMoment` "after they use an Action" rule from its terms (Fireblood). */
function afterSaid(r, ctx, who) {
  // v0.0.771: "user:is:self" (the bearer's own Action) is what "After they use" already says
  const nmz = wordNames(ctx, r, who), on = targetsSaid(whenOf(r).filter(hasTarget), nmz), c = whenGroups(whenOf(r).filter(t => t !== "user:is:self" && !hasTarget(t))), gift = r.does === "givesEffect" && r.givesTo === "target";
  let head = `After they use ${oneAction(c.filter)}`;
  for (const t of c.minAp) head += ` ${factWords(t, false, nmz)}`;
  for (const t of c.release) head += `, ${factWords(t)}`;
  if (on && r.anyTarget) head += `, if one of the targets ${on.is}`; else if (on && !gift) head += `, for each target ${on.that}`;
  let act = "";
  const ev = r.effectValue;
  if (r.does === "givesEffect") {
    act = `${gift ? `each target${on && !r.anyTarget ? ` ${on.that}` : ""} gains` : "they gain"} ⟦a:${refName(r.effect, ctx, "an Effect")}⟧`;
    if (ev?.how === "raiseBy") act += ` (raised by ${ev.amount}${ev.max > 0 ? `, at most ${ev.max}` : ""})`;
    else if (ev) { act += ev.how === "halfLevel" ? " (half their level, rounded up)" : ev.amount > 1 ? ` ${ev.amount}` : ""; if (ev.max > 0) act += ` (at most ${ev.max})`; }
  } else if (r.does === "damage") act = `they take ${dmgW(r)} damage`;
  else if (r.does === "postsMessage") act = `“${r.message?.text || "…"}” is posted`;
  else if (r.does === "raisesEscalation") act = "their Escalation rises by 1, once an encounter";
  return `${head}: ${act}${r.oncePer && r.does !== "raisesEscalation" ? `, ${onceWords(r)}` : ""}${nowClauses([...c.vs, ...c.from, ...c.gate], nmz, r, ctx)}.`;
}
const LINE_W = { bloodied: "Bloodied", strained: "Strained", bloodiedBefore: "Bloodied-before", strainedBefore: "Strained-before", either: "Bloodied-or-Strained", eitherBefore: "Bloodied-or-Strained-before" };
// v0.0.763: any Action's card; no name: all of them (v0.0.875: or the Actions of its traits, Weapon Infusion's "[Power] [Strike] Actions")
const lineName = r => {
  const f = whenGroups(whenOf(r)).filter, t = f.find(x => famOf(x) === "action:name");
  if (t) return nameW(valOf(t));
  // v0.0.936 (Follow-Through): one of several named Actions, the first four said
  const some = f.map(x => (Array.isArray(x?.or) && x.or.every(y => famOf(y) === "action:name") ? x.or : null)).find(Boolean);
  if (some) return `${orJoin(some.slice(0, 4).map(y => nameW(valOf(y))))}${some.length > 4 ? ` (and ${some.length - 4} more)` : ""}`;
  const tr = f.filter(x => famOf(x) === "action:trait").map(x => `[${T().actionTraits?.[valOf(x)] ?? cap(valOf(x))}]`);
  return tr.length ? `${tr.join(" ")} Actions` : "every Action";
};
const plainLine = r => String(r.line ?? "").replace(/@[A-Za-z]+\[[^\]]*\]\{([^}]*)\}/g, "$1").replace(/@[A-Za-z]+\[([^\]]*)\]/g, "$1").replace(/\.+$/, "").trim();
/** An Action's card line (`changesAction` actionLine; v0.0.763: any Action) with its slot: "Their Basic Attack, on its Strained line: You can Slide the target 1." */
/** v0.0.939 (Steady Draw): the traits a named Action's card line asks: "[Projectile, Ranged] ". */
const lineTraits = r => { const l = whenOf(r).filter(t => famOf(t) === "action:trait").map(t => slugLabel("trait", valOf(t))); return l.length && whenOf(r).some(t => famOf(t) === "action:name") ? `[${l.join(", ")}] ` : ""; };
function lineSaid(r, ctx, who) {
  const st = r.cardLine, nmz = wordNames(ctx, r, who), line = plainLine(r);
  const body = r.secondUseOf ? `a second use of ⟦a:${r.secondUseOf}⟧`
    : r.extraDice || r.spendAp ? [r.extraDice ? `+${r.extraDice} ${Number(r.extraDice) === 1 ? "die" : "dice"}` : "", r.spendAp ? `spend ${r.spendAp} AP for ${r.spendForDice || "more dice"}` : ""].filter(Boolean).join(", or ") : line || "…";
  const g = whenGroups(whenOf(r));
  return `Their ${lineTraits(r)}⟦a:${lineName(r)}⟧${nowClauses([...g.vs, ...g.gate], nmz, r, ctx)}${st ? `, on its ${LINE_W[st] ?? cap(st)} line` : ""}: ${body}.`;   // v0.0.877: the clauses next to the Action ("used from their Charge")
}
const SOURCE_TAG_FAM = { "source:trait": "trait", "source:path": "path", "source:school": "school" };
/** A Resistance with its own Actions (Unburnt): "Immune to Fire damage from their own [Fire, Spell] Actions." */
function resistSaid(r, ctx, who) {
  if (!r.subtype) return "";
  const c = whenGroups(whenOf(r)), nmz = wordNames(ctx, r, who), srcs = c.from.filter(t => SOURCE_TAG_FAM[famOf(t)]).map(t => ({ fam: SOURCE_TAG_FAM[famOf(t)], val: valOf(t) }));
  const own = c.vs.includes("user:is:self");
  const from = own ? ` from their own ${srcs.length ? `${traitBr(srcs)} ` : ""}Actions` : srcs.length ? ` from ${traitBr(srcs)} Actions` : "";
  const amt = r.stat === "immunity" ? "Immune to" : `${r.stat === "weakness" ? "Weak" : "Resist"} ${typeof r.amount === "number" ? r.amount : "N"}`;
  return `⟦a:${amt} ⟦s:${r.subtype}⟧ damage⟧${from}${nowClauses([...c.vs.filter(t => t !== "user:is:self"), ...c.gate], nmz, r, ctx)}${typeof r.amount === "number" || r.stat === "immunity" ? "" : `, N equal to ${formulaWords(r.amount)}`}.`;
}
/** Is a rule said from its terms (a rule with a test; a block; a card line)? */
export function saidFromTermsOk(r) {
  if (!r || typeof r !== "object") return false;
  const w = whenOf(r).length;
  if (r.ruleType === "limits") return !!(w || r.blocksActions || r.chosenWhenApplied || r.cantWillinglyMove);
  if (r.ruleType === "changesAction") return r.what === "actionLine" && !!r.cardLine;
  if (r.ruleType === "atMoment") return r.moment === "actionUse" && whenOf(r).some(t => t !== "user:is:self");
  if (r.ruleType === "stats") return ["resistance", "weakness", "immunity"].includes(r.stat) && whenGroups(whenOf(r)).from.length + whenOf(r).filter(t => t === "user:is:self").length > 0;
  if (r.ruleType === "rolls") return !!w;
  return false;
}
function saidFromTerms(r, ctx, who) {
  if (r.ruleType === "rolls") return rollsSaid(r, ctx, who);
  if (r.ruleType === "limits") return limitsSaid(r, ctx, who);
  if (r.ruleType === "atMoment") return afterSaid(r, ctx, who);
  if (r.ruleType === "changesAction") return lineSaid(r, ctx, who);
  if (r.ruleType === "stats") return resistSaid(r, ctx, who);
  return "";
}
/**
 * Why a rule doesn't count now, from the term that misses (a testWhen miss: { term, class }): a fact of the creature ("they don't see Nari",
 * "they aren't Bloodied"), the roll ("only [Melee] Actions", "only their Shove", "only with a Light weapon"), a creature ("only against Goblin A");
 * a not that holds ("its targets include Nari"). ctx: originName, aimName.
 */
export function whyNotWords(rIn, miss, ctx = {}) {
  const r = normRule(rIn);
  const t = miss?.term ?? miss;
  const nmz = wordNames(ctx, r, ORIGIN(ctx));
  if (miss?.answer === "invalid") return `it can't be read: ${miss.words ?? ""}`;
  if (isTargetIs(t, "aim") || isTargetIs(t, "origin")) return plainText(`only against ${nmz[t.slice(10)] ?? (t.endsWith("aim") ? "the creature it is aimed at" : nmz.origin)}`);
  const c = whenGroups(whenOf(r)), J = JSON.stringify, inList = l => l.some(x => J(x) === J(t));   // the miss may be a copy of the term
  if (inList(c.filter) || inList(c.from)) {
    const o = sortTerms(c.filter);
    if (o.withs.some(x => J(x) === J(t))) return `only ${factWords(t, false, nmz)}`;
    const more = o.other.some(x => J(x) === J(t)) ? ` ${factWords(t, false, nmz)}` : "";   // v0.1.3: the term that misses, when the head doesn't say it ("only their Rolls of 2 AP or more")
    return plainText(`only ${rollHead(o, { why: true })}${more}${sourceW(c.from)}`).replace(/^only {2,}/, "only ");
  }
  return whyWords(t, nmz);
}
/** v0.0.749 (stage 4): a block's reason ("Immobilized: they can't use [Move] Actions or Evade"): the Effect's name and what the rule blocks. */
export function blockWhy(rIn, name) {
  const b = blockTerms(normRule(rIn));
  const what = b.pos.length === 1 && b.pos[0] === "action:reaction" ? "a Reaction" : b.pos.length ? blockedW(b.pos) : "it";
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
const traitGroupByLabel = label => { for (const g of T().traitGroups ?? []) for (const k of g.traits) if (traitLabel(k) === label) return g.key; return "keywords"; };
/** The list's short label: "1 Bane", "1 Boon, Empowered", "+1d6 Holy, +1d4 Psychic", "Has Beacon's Step", "Aura 2: Beacon's Ward". */
export function ruleLabel(rIn, ctx = {}) {
  const r = normRule(rIn);
  return cap(TYPES[r.ruleType]?.label(r, ctx) ?? "");
}
/** A part row's summary (a `rolls` rule): "1 Boon", "Empowered", "+1d6 Holy, +1d4 Psychic", "Low cover and one range Bane", the note's title. */
export function partSummary(rIn, key) {
  const r = normRule(rIn);
  if (r[key] === undefined) return "off";
  if (key === "lessDamage") return `${formulaWords(r.lessDamage.dice)} less damage`;   // v0.0.864 (E6)
  if (key === "extraDamage") return r.extraDamage.map(d => `+${formulaWords(d.dice).replace(/the origin's /g, "")}${d.asAction ? " (the Action's)" : d.subtype ? ` ${SUB(d.subtype)}` : ""}`).join(", ");
  if (key === "showsNote") return r.showsNote.title || "(no title)";
  const only = { ruleType: "rolls", whoseRolls: "theirs", [key]: r[key] };
  const t = andJoin(payload(only, false).map(plainText));
  return (key === "ignores" ? t.replace(/^ignore /, "") : t) || "(nothing yet)";
}

/* ------------------------------------------------------------------ Ends */
const SAVE_ATTR = { body: "Body", mind: "Mind", appeal: "Appeal", instinct: "Instinct", betterOfBodyInstinct: "Body / Instinct", betterOfMindAppeal: "Mind / Appeal" };
const SAVE_WHEN = { endOfTurn: "end of turn", withShakeOff: "Shake Off" };
const ORIGIN_STATE_W = { down: "goes Down", bloodied: "becomes Bloodied", strained: "becomes Strained" };
const dcW = dc => (dc === "origin" ? "the origin's DC" : `DC ${dc}`);
/** Is an ending aimed at one creature ("whose targets include")? */
const aimedEnding = x => whenOf(x).includes("action:targets:aim"), atOrigin = x => whenOf(x).includes("action:targets:origin");   // v0.1.31: at its origin too (Cutting Feint: "their next [Strike] Action against you")
/**
 * An ending "they use an Action" or "they roll" in words: "until they use a [Strike] Action whose targets include Goblin A", "until they roll against
 * Goblin A", "until they make a Save", "until they have used an Action (it lasts through that Action)". ctx.aimName names the creature it is aimed at.
 */
function endsActionSaid(e, ctx = {}) {
  const roll = e.theyRoll !== undefined, x = roll ? e.theyRoll : e.theyUseAction, own = atOrigin(x), aimed = own || aimedEnding(x), aim = own ? ctx.originName || "its origin" : ctx.aimName || "the creature it is aimed at";
  const terms = whenOf(x).filter(t => t !== "action:targets:aim" && t !== "action:targets:origin"), o = sortTerms(terms);
  if (roll && !terms.length) return `until they roll${aimed ? ` against ${aim}` : ""}`;
  if (o.kinds.length && !o.traits.length && !o.names.length && !o.orTraits.length) return plainText(`until they make ${orJoin(o.kinds.map(t => (famOf(t) === "roll:save" ? "a Save" : famOf(t) === "roll:check" ? "a Check" : `${an(kindW(t))} ${kindW(t).replace(/s$/, "")}`)))}${aimed ? ` against ${aim}` : ""}`);
  const one = plainText(oneAction(terms)), whose = aimed ? ` whose targets include ${aim}` : "";
  return x?.lastsThroughIt ? `until they have used ${one}${whose} (it lasts through that Action)` : `until they use ${one}${whose}`;
}
/** Each Ends row's summary: "1 round" / "EoT" / "EoE"; "Appeal, DC 13, end of turn"; the origin's name; "a [Strike] Action". */
export function endsSummaries(eIn, ctx = {}) {
  const e = normEnds(eIn), d = e.duration, s = e.save, os = e.originBecomes;
  const out = {
    duration: d ? (eotWord(d.until) ? eotWord(d.until) : d.until === "endOfEncounter" ? "EoE" : d.until === "sleep" ? "Sleep" : d.until === "fading" ? "Fading" : roundsSaid(d.rounds)) : "off",
    save: s ? `${SAVE_ATTR[s.attribute]}, ${dcW(s.dc)}, ${SAVE_WHEN[s.rolled]}` : "off",
    originBecomes: os ? (os.length === 1 && os[0] === "down" ? ORIGIN(ctx) : `${ORIGIN(ctx)} (${os.map(cap).join(" / ")})`) : "off",
    theyUseAction: e.theyUseAction ? endsActionSaid({ theyUseAction: e.theyUseAction }, ctx).replace(/^until they /, "") : "off",
    theyRoll: e.theyRoll ? endsActionSaid({ theyRoll: e.theyRoll }, ctx).replace(/^until they /, "") : "off"
  };
  if (e.theyLeaveSquare) out.theyLeaveSquare = "leaves square";
  if (e.originStopsThreatening) out.originStopsThreatening = `not threatened by ${ORIGIN(ctx)}`;
  if (e.theyGainHigherGuard) out.theyGainHigherGuard = "higher Guard";
  if (e.answeredActionOver) out.answeredActionOver = "that Action is over";
  if (e.originSustains) out.originSustains = `${e.originSustains.ap} AP a round`;
  return out;
}
/** v0.0.939: "On each of their turns, Nari can pay 1 AP to make it last 1 more round." */
const sustainSaid = (e, who) => `On each of their turns, ${who} can pay ${e.originSustains.ap} AP to make it last 1 more round.`;
/** "Lasts 1 round, or until an Appeal Save (DC 13) at the end of their turn ends it, or until Ogre Chieftain goes Down." Nothing: "Lasts until removed." */
export function endsSentence(eIn, ctx = {}) {
  const e = normEnds(eIn), x = [], d = e.duration;
  if (d) x.push(d.until === "endOfTurn" ? "until the end of their turn" : d.until === "endOfOriginTurn" ? `until the end of ${ORIGIN(ctx)}'s turn` : d.until === "endOfEncounter" ? "until EoE" : d.until === "sleep" ? `until ${ORIGIN(ctx)} completes a Sleep` : d.until === "fading" ? "Fading (its value falls by 1 each round, ending at 0)" : roundsSaid(d.rounds));
  if (e.save) {
    const a = e.save.attribute, save = a.startsWith("betterOf") ? `a Save with the better of ${SAVE_ATTR[a]}` : `${an(SAVE_ATTR[a])} ${SAVE_ATTR[a]} Save`;
    x.push(`until ${save} (${dcW(e.save.dc)}) ${e.save.rolled === "withShakeOff" ? "with Shake Off (1 AP)" : "at the end of their turn"} ends it`);
  }
  if (e.originBecomes) x.push(`until ${ORIGIN(ctx)} ${orJoin(e.originBecomes.map(s => ORIGIN_STATE_W[s] ?? s))}`);
  if (e.theyUseAction) x.push(endsActionSaid({ theyUseAction: e.theyUseAction }, ctx));
  if (e.theyRoll) x.push(endsActionSaid({ theyRoll: e.theyRoll }, ctx));
  if (e.theyLeaveSquare) x.push("until they leave their square");
  if (e.originStopsThreatening) x.push(`until ${ORIGIN(ctx)} no longer threatens them`);
  if (e.theyGainHigherGuard) x.push("until they gain a higher Guard");
  if (e.answeredActionOver) x.push("until the Action it answered is over");   // v0.1.34
  const held = e.originSustains ? ` ${sustainSaid(e, ORIGIN(ctx))}` : "";
  if (!x.length) return `Lasts until removed.${held}`;
  return `Lasts ${x.join(", or ")}.${held}`;
}

/* ------------------------------------------------------------------ a Zone's and an Aura's rows (final-spec 2.2, a row) */
// One list (decision 20): { row, affects: allies | enemies | everyone, alsoOrigin, when?, ... }. `affects` is judged from the origin's side (a
// neutral counts as an enemy); `alsoOrigin` covers a Zone's origin and an Aura's own creature. A row's `when` reads what placed it (cause:*).
export const AFFECTS = { allies: "Allies", enemies: "Enemies", everyone: "Everyone" };
export const ROW_KINDS = { givesEffect: "Gives an Effect", heals: "Heals", hazardousTerrain: "Hazardous Terrain", difficultTerrain: "Difficult Terrain", obscuringTerrain: "Obscuring Terrain", notSolidGround: "Not solid ground", gainsGuard: "Gains Guard" };   // v0.0.788: notSolidGround (the book, Chapter 3, Solid Ground: "an area that says so")
export const OT_DIRS = { in: "In", out: "Out", through: "Through" };
/** The directions of an Obscuring Terrain row (Chapter 3: default In, Out and Through). */
export const otDirections = row => (row?.directions?.length ? row.directions : ["in", "out", "through"]);
/** Short bracket label without brackets: "OT: Obscured" (all 3 default dirs) or "OT: Hidden, In". */
export function otTag(row) {
  const lv = row?.level === "hidden" ? "Hidden" : "Obscured";
  const dirs = otDirections(row);
  return dirs.length === 3 ? `OT: ${lv}` : `OT: ${lv}, ${dirs.map(k => OT_DIRS[k]).join(", ")}`;
}
/** One row, checked (runtime keys of an Action's own [HT] area kept: note, save, savePoint, appearHandled). */
export function normRow(row) {
  const x = isObj(row) ? row : {};
  const o = { row: oneOf(x.row, Object.keys(ROW_KINDS), "givesEffect"), affects: oneOf(x.affects, Object.keys(AFFECTS), "allies") };
  if (x.alsoOrigin) o.alsoOrigin = true;
  const w = whenOf(x); if (w.length) o.when = w;
  if (o.row === "givesEffect") o.effect = ref(x.effect);
  if (o.row === "heals" || o.row === "gainsGuard") o.amount = x.amount === undefined || x.amount === "" ? (o.row === "heals" ? "1d4" : "@origin.pow") : numOrFormula(x.amount);
  if (o.row === "hazardousTerrain") {
    const p = [...new Set((Array.isArray(x.patterns) ? x.patterns : []).filter(k => ["entering", "turn", "movement"].includes(k)))];
    o.patterns = p.length ? ["entering", "turn", "movement"].filter(k => p.includes(k)) : ["entering", "turn"];
    o.damage = (Array.isArray(x.damage) ? x.damage : []).map(d => { const e = { dice: String(d?.dice ?? "1"), pool: d?.pool === "M" ? "M" : "B" }; const s = d?.subtype === "W" ? "W" : subOk(d?.subtype); if (s) e.subtype = s; return e; });
    const fx = ref(x.effect); if (fx.uuid || fx.name) o.effect = fx;
    for (const k of ["note", "save", "savePoint"]) if (x[k] !== undefined) o[k] = x[k];
    if (x.appearHandled) o.appearHandled = true;
  }
  if (o.row === "obscuringTerrain") {
    o.level = x.level === "hidden" ? "hidden" : "obscured";
    const d = [...new Set((Array.isArray(x.directions) ? x.directions : []).filter(k => ["in", "out", "through"].includes(k)))];
    o.directions = d.length ? ["in", "out", "through"].filter(k => d.includes(k)) : ["in", "out", "through"];
  }
  return o;
}
/** The rows of an Aura or a Zone (a list; anything else: none). */
export const normInside = list => (Array.isArray(list) ? list : []).map(normRow);
const sparseRow = row => normRow(row);
/** v0.1.3: reads a creature (its uuid) as the facts see it, for a row about its origin ("while its origin is Bloodied"); set by rulequery.mjs (this file reads no creature). */
let originView = () => null;
export const setOriginView = f => { originView = f; };
/** Does a row's `when` hold for this cause and this origin? (cause, originUuid: insideFor's) */
function rowOn(cause, originUuid) {
  const facts = new FactSet("Z", { cause: causeOf(cause), target: null, origin: originUuid ? () => originView(originUuid) : null, aim: null }, { fills: ["cause", "target", "origin", "aim"] });
  // v0.0.887 (Ashfall): a term about the creature the row affects (target:…) is read for each creature (areafx.mjs reaches), not here
  return row => { const own = (row.when ?? []).filter(t => !aboutTarget(t)); return !own.length || testWhen(own, facts).answer === "holds"; };
}
/** The rows as they work now for this cause (what placed the Zone or gave the Aura's Effect: zone.cause, the Effect's cause) and this origin (who placed
 *  the Zone; the creature the Aura belongs to): a row whose `when` doesn't hold is left out. */
export const insideFor = (list, cause = null, originUuid = "") => normInside(list).filter(rowOn(cause, originUuid));
/** v0.1.3: the "gives an Effect" rows that work now, each with its place among all of them ({ row, n }): the key of the Effect it gives, the same
 *  whichever rows before it are off. */
export function givesFor(list, cause = null, originUuid = "") {
  const on = rowOn(cause, originUuid);
  return normInside(list).filter(r => r.row === "givesEffect").map((row, n) => ({ row, n })).filter(x => on(x.row));
}
const aboutTarget = t => JSON.stringify(t ?? "").includes('"target:');
/** v0.0.887: a row's terms about the creature it affects (target:…), read for each creature it would reach. */
export const rowTargetTerms = row => (Array.isArray(row?.when) ? row.when : []).filter(aboutTarget);
/** A row's `when` in words (", from the 3 AP Version"); "" with none. */
// v0.0.887: a term about the creature ("that has no Fire Resistance or Immunity") follows "every creature" with no comma.
const hasTarget = t => [...termSubjects(t)].includes("target");
const rowWhen = row => { const ws = (row?.when ?? []).filter(t => !hasTarget(t)).map(t => factWords(t)); return ws.length ? `, ${andJoin(ws)}` : ""; };
/** v0.1.3 (M1): a row's terms about the creatures inside stand beside them ("Creatures inside that have no Fire Resistance"), not at its end. */
const rowThat = (row, how) => { const ws = (row?.when ?? []).filter(hasTarget).map(t => factWords(t, false, null, { inside: how })); return ws.length ? ` ${andJoin(ws)}` : ""; };
/** Does a row list do anything (an Effect it gives, or any other row)? */
export const insideActive = list => normInside(list).some(r => r.row !== "givesEffect" || r.effect?.uuid || r.effect?.name);
/** The patterns of a Hazard row (Chapter 3). */
export const htPatterns = row => (row?.patterns?.length ? row.patterns : ["entering", "turn"]);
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
/** "Allies inside, and Nari," / "Allies inside and Nari that are Bloodied" / "Creatures inside" (selfName: the origin's name, or "this creature" on an Aura). */
const whoInside = (row, selfName) => `${{ allies: "Allies", enemies: "Enemies", everyone: "Creatures" }[row.affects]} inside${row.alsoOrigin && !rowThat(row, "all") ? `, and ${selfName},` : `${row.alsoOrigin ? ` and ${selfName}` : ""}${rowThat(row, "all")}`}`;
/** One row's sentence. */
export function rowSentence(rowIn, ctx = {}) {
  const x = normRow(rowIn), me = ctx.selfName || ctx.originName || "the origin";
  if (x.row === "givesEffect") return `${whoInside(x, me)} gain ⟦a:${refName(x.effect, ctx, "…")}⟧${rowWhen(x)}.`;
  if (x.row === "heals") return `${whoInside(x, me)} heal ${formulaWords(String(x.amount))} at the start of each of their turns${rowWhen(x)}.`;
  if (x.row === "gainsGuard") return `${whoInside(x, me)} gain Guard equal to ${formulaWords(String(x.amount))} at the start of each of their turns${rowWhen(x)}.`;
  if (x.row === "hazardousTerrain") {
    const d = x.damage.filter(e => String(e.dice).trim()).map(e => `⟦d:${POOL(e.pool)}:${formulaWords(e.dice)} [${POOL(e.pool)}]⟧${e.subtype ? ` ⟦s:${e.subtype}⟧` : ""}`);
    const gives = x.effect ? refName(x.effect, ctx, "") : "";
    const what = [d.length ? `take ${andJoin(d)} damage` : "", gives ? `gain ⟦a:${gives}⟧` : ""].filter(Boolean);
    return `⟦h:HT: ${htPatterns(x).map(k => PAT[k]).join(", ")}⟧ ${whoInside(x, me)} ${andJoin(what) || "…"}${rowWhen(x)}.`;
  }
  const w = `${x.affects === "everyone" ? (x.alsoOrigin ? "every creature" : `every creature but ${me}`) : `${x.affects}${x.alsoOrigin ? ` and ${me}` : ""}`}${rowThat(x, x.affects === "everyone" ? "one" : "all")}`;
  if (x.row === "obscuringTerrain") return `⟦h:${otTag(x)}⟧ Sight is ${x.level === "hidden" ? "blocked (Hidden)" : "Obscured"} for ${w}${rowWhen(x)}.`;
  if (x.row === "notSolidGround") return `Its squares aren't solid ground for ${w}${rowWhen(x)}.`;
  return `Its squares are Difficult Terrain for ${w}${rowWhen(x)}.`;
}
/** The rows' sentences (Aura and Zone), in their order. */
export const insideSentences = (list, ctx = {}) => normInside(list).map(r => rowSentence(r, ctx));
/** A row's summary: "Enemies · Consecrated", "Allies · 1d4 (avg 2.5) a turn", "Everyone · Entering, Turn · 1d8 Fire", "Enemies". */
export function rowSummary(rowIn, ctx = {}) {
  const r = normRow(rowIn), w = AFFECTS[r.affects], wn = r.when?.length ? ` · ${r.when.map(t => factWords(t)).join(" · ")}` : "";
  if (r.row === "givesEffect") return `${w} · ${refName(r.effect, ctx, "(none dropped)")}${wn}`;
  if (r.row === "heals" || r.row === "gainsGuard") { const a = diceAvg(r.amount); return `${w} · ${r.amount}${a !== null ? ` (avg ${a})` : ""} a turn${wn}`; }
  if (r.row === "hazardousTerrain") return `${w} · ${htPatterns(r).map(k => PAT[k]).join(", ")} · ${r.damage.map(d => `${d.dice}${d.subtype ? ` ${SUB(d.subtype)}` : ""}`).join(" + ")}${wn}`;
  if (r.row === "obscuringTerrain") return `${w} · ${otTag(r)}${wn}`;
  return `${w}${wn}`;
}
/** Pure. v0.0.789 (Lucas, 2026-12-15, "Yes, zone too"; book, Chapter 3, Emanation): a use's "You too" on an Emanation around its origin also
 *  covers the Zone that use places: on, every row reaches the origin (alsoOrigin); off, each row keeps its own. */
export const insideWithOrigin = (inside, youToo) => (youToo && Array.isArray(inside) ? inside.map(r => ({ ...r, alsoOrigin: true })) : inside);
/** Pure: does a row reach this creature? originDisposition: the origin's side; isOrigin: the origin (the Aura's creature) itself. A neutral counts as an enemy. */
export function rowReaches(row, { originDisposition = 1, disposition = 0, isOrigin = false } = {}) {
  if (!row) return false;
  if (isOrigin) return !!row.alsoOrigin;
  const ally = Number(disposition) === Number(originDisposition);
  return row.affects === "everyone" || (row.affects === "allies" && ally) || (row.affects === "enemies" && !ally);
}
/** A placed Zone's rows (flags.twod12.zone: its `inside`), as they work for what placed it (its `cause`). */
export const zoneRows = zone => insideFor(zone?.inside, zone?.cause, zone?.originUuid);
/** v0.0.619 (the book, Chapter 3, "Once per turn-cycle, counted from the hit"): an [HT] area that affected a creature at (round r, turn t) can't affect
 *  it again until (r + 1, t). A hit recorded after now (the round moved back) is stale. Pure. */
export function htMayHit(pattern, at, { round, turn } = {}) {
  if (!at) return true;
  const [r, t] = at.map(n => Number(n) || 0), R = Number(round) || 0, Tn = Number(turn) || 0;
  if (r > R || (r === R && t > Tn)) return true;
  return R > r + 1 || (R === r + 1 && Tn >= t);
}
/** The areas a creature enters (now in, not before). */
export const entered = (before, now) => [...now].filter(k => !before.has(k));

/* ------------------------------------------------------------------ the Zone (an Effect placed on the map) */
export const zoneDefault = () => ({ area: "fromAction", shape: "emanation", size: 2, inside: [{ row: "givesEffect", affects: "enemies", effect: {} }] });
const SHAPES = ["emanation", "burst", "line", "cone", "trail"];
export function normZone(z0) {
  const z = isObj(z0) ? z0 : {};
  const o = { area: z.area === "setHere" ? "setHere" : "fromAction", shape: oneOf(z.shape, SHAPES, "emanation"), size: numOrFormula(z.size ?? 2) || 2, inside: normInside(z.inside) };
  if (z.drawn === false) o.drawn = false;
  for (const k of ["outlineColor", "fillColor"]) if (z[k]) o[k] = String(z[k]);
  return o;
}
export const sparseZone = z => normZone(z);
/** "2 Emanation", "2 / 3 Emanation" (the card's), "Line 4", "(equal to the origin's Power Modifier) Burst". action: { area } when from the Action. */
export function zoneAreaText(zIn, action = null) {
  const z = normZone(zIn);
  if (z.area === "fromAction" && action?.area) return action.area;
  if (z.shape === "trail") return "The Trail (the squares its origin left during its movement)";
  const n = typeof z.size === "number" ? String(z.size) : `(equal to ${formulaWords(z.size)})`;
  return areaWords(z.shape, n);
}
/** The Zone's own sentences (the tip, the hover card on the map): "2 / 3 Emanation. Enemies inside gain Consecrated. Allies inside heal 1d4..." */
export function zoneSentence(zIn, ctx = {}) {
  const z = normZone(zIn);
  return [`${zoneAreaText(z, ctx.action)}.`, ...insideSentences(z.inside, ctx)].join(" ");
}
/** A Zone's Ends: a duration (rounds or the encounter), its origin's state, someone ending it with an Action, its origin placing it again. */
export function zoneEndsSentence(eIn, ctx = {}) {
  const e = normEnds(eIn), x = [], o = ORIGIN(ctx);
  if (e.duration) x.push(e.duration.until === "endOfEncounter" ? "until EoE" : roundsSaid(e.duration.rounds ?? 1));
  if (e.originBecomes) x.push(`until ${o} ${orJoin(e.originBecomes.map(s => ORIGIN_STATE_W[s] ?? s))}`);
  if (e.someoneEndsIt) x.push(`until ${o}${e.someoneEndsIt.who === "originOrCreatureInReach" ? " (or a creature within Reach of it)" : ""} ends it with an Action (${e.someoneEndsIt.ap} AP)`);
  if (e.originPlacesAgain) x.push(`until ${o} places it again`);
  return `${x.length ? `Lasts ${x.join(", or ")}.` : "Lasts until removed."}${e.originSustains ? ` ${sustainSaid(e, o)}` : ""}`;
}
/** The squares of the preview (Set here): a (2·k+1)² grid around the center. Returns { n, cells: Set("x,y"), N }. */
export function previewCells(shape, size, k = 5) {
  const n = Math.max(1, Math.min(k, Math.trunc(Number(size)) || 2)), cells = new Set(), N = 2 * k + 1;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let on = false;
    if (shape === "burst") { const dx = x + 0.5 - k, dy = y + 0.5 - k; on = Math.hypot(dx, dy) <= n + 1e-9; }
    else if (shape === "line") on = y === k && x > k && x <= k + n;
    else if (shape === "cone") on = x - k > Math.abs(y - k) && lineCost(x - k, y - k) <= n;   // straight ahead (areageom.mjs inCone)
    else if (shape === "trail") on = (y === k && x >= k - 2 && x <= k) || (y === k - 1 && x > k && x <= k + 2);
    else on = Math.max(Math.abs(x - k), Math.abs(y - k)) <= n;
    if (on) cells.add(`${x},${y}`);
  }
  return { n, cells, N };
}

/* ------------------------------------------------------------------ the type registry (2.2, 2.5) */
// Each type in one place: its head, its parts (each with the point it is read at, 2.5, and the modules that read it), its sentence, its list label,
// when it does nothing yet, and which way it leans (Buff / Debuff). normRule, sentence, ruleLabel, isEmptyRule, ruleIssues and rulequery.mjs
// effectPolarity dispatch here. A part's `readers` (t493) are the modules that read it at play time.
const p = (point, readers, x = {}) => ({ point, readers: readers.split(" ").filter(Boolean).map(f => `${f}.mjs`), ...x });
const DEF_W = { every: "every Defense", armor: "Armor Defense", ward: "Ward Defense", steadiness: "Steadiness" };
const MOMENT_LABEL = { turnStart: "Turn start", turnEnd: "Turn end", encounterStart: "Encounter", damage: "On damage", stateChange: "Bloodied/Down", actionUse: "After an Action", actionRoll: "On a roll", effectGain: "On gaining an Effect" };

/** v0.0.875 (E7): who a distance / traits rule changes: named Actions or the chosen Talent (one), else "Their [Spell] Actions" from its trait terms. */
function chSubj(r, g) {
  const n = rcNames(r);
  if (n) return { subj: n, one: true };
  const tr = (g?.filter ?? []).filter(t => famOf(t) === "action:trait").map(t => `[${T().actionTraits?.[valOf(t)] ?? cap(valOf(t))}]`);
  return { subj: `Their ${tr.length ? `${tr.join(" ")} ` : ""}Actions`, one: false };
}
/** v0.0.874 (E13): what a useOption rule may offer before the roll, and its words. */
export const USE_OPTIONS = ["unfailing", "apLess"];
const USE_OPTION_WORDS = { unfailing: "it gains the ⟦a:Unfailing⟧ trait", apLess: "it costs 1 AP less (a Version of 2 AP or more; a 1R Reaction costs 0R)" };
/** v0.0.873 (E12): the Actions a rollChoice rule names, in its `when` or one `{ or }` of it: "⟦a:Shove⟧ or ⟦a:Trip⟧" ("Shove or Trip" plain). */
function rcNames(r, mark = true) {
  const terms = whenOf(r).flatMap(t => (t && typeof t === "object" && Array.isArray(t.or) ? t.or : [t])).filter(t => famOf(t) === "action:name").map(t => nameW(valOf(t)));
  if (!terms.length && whenOf(r).some(t => famOf(t) === "action:chosen")) return mark ? "The chosen Talent" : "Chosen Talent";   // v0.0.874: Combat Hallmark
  return terms.map(n => (mark ? `⟦a:${n}⟧` : n)).join(" or ");
}

/** v0.0.939: the Paths and Schools an overcastRank rule names: " in Earth". */
const overW = r => { const l = whenOf(r).filter(t => famOf(t) === "action:path" || famOf(t) === "action:school").map(t => cap(valOf(t))); return l.length ? ` in ⟦a:${orJoin(l)}⟧` : ""; };
/** v0.0.939: the Defenses a rollChoice rule may name, and their words ("the Instinct DC"). */
export const ROLL_AGAINST = ["armor", "ward", "body", "mind", "appeal", "instinct", "lowest"];   // v0.0.976 (Lucas: "Add lowest Defense"): the target's lowest, taken without asking
export const rollAgainstW = k => (k === "lowest" ? "lowest Defense" : k === "armor" ? "Armor Defense" : k === "ward" ? "Ward Defense" : `${T().attributes?.[k] ?? k} DC`);
/** v0.0.939: the Actions a frequencyUses rule names (none: every one of that Frequency). */
const freqNames = r => whenOf(r).flatMap(t => (t && typeof t === "object" && Array.isArray(t.or) ? t.or : [t])).filter(t => famOf(t) === "action:name").map(t => nameW(valOf(t)));
/** v0.0.939: what a startingMastery rule lets them choose: "one weapon with the property Projectile", "2 weapons or shields", "one Light and Melee weapon or shield". */
export function masteryPick(r, mark = true) {
  const p = k => (mark ? `⟦a:${T().weaponTraits?.[k] ?? k}⟧` : T().weaponTraits?.[k] ?? k), n = Number(r.masteryCount) || 1;
  if (r.masteryProperty === "any") return n > 1 ? `${n} weapons or shields` : "one weapon or shield";
  if (r.masteryAlso) return `${n > 1 ? n : "one"} ${p(r.masteryProperty)} and ${p(r.masteryAlso)} ${n > 1 ? "weapons or shields" : "weapon or shield"}`;
  return n > 1 ? `${n} weapons with the property ${p(r.masteryProperty)}` : `one weapon with the property ${p(r.masteryProperty)}`;
}

export const TYPES = {
  rolls: {
    heads: ["whoseRolls"],
    parts: { boonsAndBanes: p("R1", "effects"), empowered: p("R1", "effects"), extraDamage: p("R2", "bonus actionrows"), lessDamage: p("R2", "bonus"), ignores: p("R1", "automation"), raisesOwnCover: p("S", "automation"), flanksWithAnyAlly: p("R1", "flanking"), ignoresGuard: p("R2", "bonus ccdamage"), showsNote: p("R1", "effects") },
    keys: { oncePer: "effects bonus", oneTarget: "bonus", nextRollOnly: "rulequery effects" },
    sentence(r, ctx, { nm, esc0, gc }) {
      const pl = payload(r);
      const gains = gainsSaid(r, ctx);
      if (!pl.length && !gains.length) return "Does nothing yet: switch on a part below.";
      let sc = actScope(r);
      if (r.oncePer === "round") sc += `, once a round${r.oneTarget ? " and for one target only" : ""}`;
      if (pl.length === 1 && !gains.length && pl[0].startsWith("flank ")) return `${headAndPayload("Their Rolls", pl)}${sc.replace("Their Rolls", "")}${gc}${esc0}.`;
      return `${sc}${gc}${esc0}: ${[...(pl.length ? [andJoin(pl)] : []), ...gains].join("; ")}.`;
    },
    label(r) {
      const pl = payload(r, false).map(plainText);
      for (const d of r.extraDamage ?? []) pl.push(`+${formulaWords(d.dice).replace(/the origin's /g, "")}${d.asAction ? " (the Action's)" : d.subtype ? ` ${SUB(d.subtype)}` : ""}`);
      return pl.join(", ") || "(empty)";
    },
    isEmpty: r => !payload(r).length && !gainsSaid(r, {}).length,
    polarity(r) {
      let buff = 0, debuff = 0;
      const b = r.boonsAndBanes, theirs = ownRolls(r);
      if (b) {
        if (b.boons || b.favored) { if (theirs) buff++; else debuff++; }
        if (b.banes || b.doomed) { if (theirs) debuff++; else buff++; }
      }
      if (r.empowered) buff++;
      if (r.extraDamage) { if (theirs) buff++; else debuff++; }
      if (r.lessDamage) { if (theirs) debuff++; else buff++; }   // v0.0.864 (E6)
      if (!theirs && r.ignores?.oneCoverLevel) debuff++;   // v0.0.863 (E3): their Cover lowered against others
      else if (r.ignores || r.raisesOwnCover || r.flanksWithAnyAlly || (theirs && r.ignoresGuard !== undefined)) buff++;
      return { buff, debuff };
    }
  },
  stats: {
    heads: ["stat"],
    parts: { amount: p("S", "defense speedmods attrmods automation ccdamage hooks") },
    keys: { defense: "defense", countsAs: "defense speedmods", named: "defense speedmods", timesValue: "speedmods attrmods", minimum: "speedmods", subtype: "ccdamage rulequery", attributes: "attrmods", frequency: "usage", fromRank: "rulequery", alliesWithin: "automation", material: "passives", coverLevel: "rulequery" },
    // v0.0.772 (P2): surgeStart is read at an encounter's start (N); a Speed rule that names an Action (C12, "+2 Speed when action:name:charge") at its use (U1)
    point: r => (["resistance", "weakness", "immunity"].includes(r.stat) ? "D" : r.stat === "surgeStart" ? "N" : r.stat === "overcastRank" || (r.stat === "frequencyUses" && hasEventTerms(r)) ? "U1" : r.stat === "sizeRank" ? "R1" : r.stat === "defense" && hasEventTerms(r) ? "R1" : r.stat === "speed" && hasEventTerms(r) ? "U1" : "S"),
    sentence(r, ctx, { who, esc0, gc, g }) {
      const amount = r.amount ?? 0;
      if (r.stat === "attributes") {   // E2 (Chapter 8, Riled): "Mind and Appeal are 1 lower (times its value)"
        const n = Math.trunc(Number(amount)) || 0, names = (r.attributes ?? []).map(a => T().attributes?.[a] ?? a);
        if (!names.length) return "Choose the Attributes below.";
        return `${andJoin(names)} ${names.length > 1 ? "are" : "is"} ${Math.abs(n)} ${n < 0 ? "lower" : "higher"}${r.timesValue ? " (times its value)" : ""}, for everything ${names.length > 1 ? "they set" : "it sets"}${gc}${esc0}.`;
      }
      if (r.stat === "material") return `They count as wearing ${T().armorMaterials?.[r.material] ?? r.material}${gc}${esc0}.`;   // v0.0.851 (M3)
      if (r.stat === "coverGiven") return `They give ${COVER_GIVEN[r.coverLevel] ?? r.coverLevel} (instead of Low cover) to the creatures behind them${gc}${esc0}.`;   // v0.0.869 (E15)
      if (r.stat === "guard") return typeof amount === "number" ? `They gain ⟦a:Guard ${amount}⟧${gc}${esc0}.` : `They gain ⟦a:Guard⟧ equal to ${formulaWords(amount)}${gc}${esc0}.`;
      if (r.stat === "frequencyUses" && freqNames(r).length) return `Their ${orJoin(freqNames(r).map(n => `⟦a:${n}⟧`))} can be used ${r.frequency === "encounter" ? "a second time each encounter" : "twice per turn-cycle"}${whenOf(r).length > 1 ? gc : ""}${esc0}.`;   // v0.0.939
      if (r.stat === "overcastRank") return `Their Affinity counts as ${Math.trunc(Number(amount)) || 0} higher${overW(r)} for ⟦a:Overcast⟧${r.fromRank > 1 ? `, once it is ${r.fromRank} or higher` : ""}${gc}${esc0}.`;   // v0.0.939
      if (r.stat === "frequencyUses") return `${cap(T().freqMore?.[r.frequency] ?? "")}${gc}${esc0}.`;
      if (r.stat === "surgeStart") { const n = Number(amount); return typeof amount === "number" ? `Starting ⟦a:Surge⟧ in each encounter is ${Math.abs(n)} ${n < 0 ? "lower (minimum 0)" : "higher"}${gc}${esc0}.` : `Starting ⟦a:Surge⟧ in each encounter changes by ${formulaWords(String(amount))}${gc}${esc0}.`; }
      // v0.0.793 (P4; Foot Combat Harness): a Size Rank higher for the Requirements of the Actions made against them (actions.mjs requirementProblem's
      // target size, rulequery.mjs sizeRankAgainst)
      if (r.stat === "sizeRank") { const n = Math.trunc(Number(amount)) || 0, nms = g.filter.flatMap(t => (t?.or ? t.or : [t])).filter(t => famOf(t) === "action:name").map(t => `⟦a:${nameW(valOf(t))}⟧`); return `They count as ${Math.abs(n)} Size Rank${Math.abs(n) === 1 ? "" : "s"} ${n < 0 ? "lower" : "higher"} for the Requirements of ${nms.length ? `a ${orJoin(nms)}` : "an Action"} against them${gc}${esc0}.`; }
      if (r.stat === "rally") return `Each Rally Point heals ${formulaWords(String(amount))} more${r.alliesWithin ? `, for them and their allies within ${r.alliesWithin} squares` : ""}${gc}${esc0}.`;
      if (["resistance", "weakness", "immunity"].includes(r.stat)) {
        if (!r.subtype) return "Choose a damage type below.";
        if (r.stat === "immunity") return `They have ⟦a:Immune ${SUB(r.subtype)}⟧${gc}${esc0}.`;
        const w = r.stat === "weakness" ? "Weak" : "Resist";
        return typeof amount === "number" ? `They have ⟦a:${w} ${amount} ${SUB(r.subtype)}⟧${gc}${esc0}.` : `They have ⟦a:${w} N ${SUB(r.subtype)}⟧, N equal to ${formulaWords(amount)}${gc}${esc0}.`;
      }
      const what = r.stat === "defense" ? (DEF_W[r.defense] ?? `Defense ${T().defenseKinds?.[r.defense] ?? r.defense}`) : "every Speed";
      const numeric = typeof amount === "number", amt = formulaWords(String(amount)), n = Number(amount), named = bbTag(r.named);   // v0.0.780 (Lucas, Q4): "+1 bonus to every Defense (Support)"
      let s = r.countsAs === "atMost" ? `${cap(what)} can't exceed ${amt}` : r.countsAs === "setTo" ? (amt === "floor(speed÷2)" ? `${cap(what)} is halved (rounded down)` : `${cap(what)} becomes ${amt}`) : r.countsAs === "increase" ? `${numeric && n < 0 ? `Decrease ${what} by ${Math.abs(n)}` : `Increase ${what} by ${amt}`}`
        : numeric ? `⟦o:${n >= 0 ? "+" : ""}${amt} bonus⟧ to ${what}${named}` : `⟦o:A bonus⟧ to ${what}${named} equal to ${formulaWords(amount)}`;
      if (r.countsAs === "bonus" && numeric && n < 0) s = `⟦b:${amt} penalty⟧ to ${what}${named}`;
      // v0.0.781: one parenthesis after a name's ("penalty to every Speed (Pressure), times its value, minimum 0")
      { const more = [r.timesValue ? "times its value" : "", r.stat === "speed" && r.minimum !== undefined ? `minimum ${r.minimum}` : ""].filter(Boolean);
        if (more.length) s += named ? `, ${more.join(", ")}` : ` (${more.join(", ")})`; }
      if (r.stat === "speed") {
        const nms = g.filter.filter(t => famOf(t) === "action:name").map(t => `⟦a:${nameW(valOf(t))}⟧`), trs = g.filter.filter(t => famOf(t) === "action:trait").map(t => `[${T().actionTraits?.[valOf(t)] ?? cap(valOf(t))}]`);
        if (nms.length) s += ` for their ${orJoin(nms)}`; else if (trs.length) s += ` for their ${trs.join(" ")} Actions`;   // v0.0.876 (E9): or their traits (Crooked Step's Stumble)
      }   // v0.0.772 (P2, C12): a Speed for one Action's use
      let vsW = "";
      if (r.stat === "defense") {
        const tags = [];
        for (const t of g.vs) {
          if (t === "user:is:origin") s += ` against ⟦a:${who}⟧`;
          else if (famOf(t) === "user:mark") s += " against the creature they marked";
          else for (const x of listOf(t)) if (famOf(x) === "user:tag") tags.push(valOf(x)); else vsW += `, ${factWords(x)}`;
        }
        if (tags.length) s += ` against ${orJoin(tags.map(cap))} creatures`;
      }
      return `${s}${vsW}${gc}${esc0}.`;
    },
    label(r, ctx) {
      if (r.stat === "guard") return `Guard ${formulaWords(String(r.amount ?? "")).replace(/the origin's /g, "")}`;
      if (r.stat === "frequencyUses" && freqNames(r).length) return `${freqNames(r).join(", ")}: ${r.frequency === "encounter" ? "twice an encounter" : "twice a turn-cycle"}`;   // v0.0.939
      if (r.stat === "overcastRank") return `Overcast Affinity +${Math.trunc(Number(r.amount)) || 0}`;
      if (r.stat === "frequencyUses") return r.frequency === "encounter" ? "Own Encounter Actions a second time" : "Own Round Actions twice per turn-cycle";
      if (r.stat === "rally") return "Rally Points heal more";
      if (r.stat === "material") return `Counts as wearing ${T().armorMaterials?.[r.material] ?? r.material}`;
      if (r.stat === "coverGiven") return `Gives ${COVER_GIVEN[r.coverLevel] ?? r.coverLevel}`;
      if (r.stat === "surgeStart") return `Starting Surge ${Number(r.amount) >= 0 ? "+" : "\u2212"}${Math.abs(Number(r.amount) || 0)}`;
      return plainText(typeSentence(r, ctx, saidFromTermsOk(r))).replace(/\.$/, "").replace(/, while.*/, "").replace(/ damage from their own (.*)$/, " (own $1)").replace(/^Immune to /, "Immune ").replace(/^They have /, "").replace(/^They count /, "Counts ");
    },
    isEmpty: r => (["resistance", "weakness", "immunity"].includes(r.stat) && !r.subtype) || (r.stat === "guard" && !String(r.amount ?? "").trim()),
    polarity(r) {
      let buff = 0, debuff = 0;
      const n = Number(r.amount);
      if (["rally", "frequencyUses", "overcastRank", "guard", "resistance", "immunity", "coverGiven"].includes(r.stat)) buff++;
      else if (r.stat === "weakness") debuff++;
      else if (r.stat === "attributes") { if ((n || 0) < 0) debuff++; else buff++; }
      else if (r.countsAs === "atMost" && r.stat === "speed") debuff++;   // v0.0.879 (E10): a cap
      else if (r.countsAs === "setTo" && r.stat === "speed") { if (String(r.amount).includes("/") || (Number.isFinite(n) && n === 0)) debuff++; else buff++; }
      else if (typeof r.amount === "number") { if (n > 0) buff++; else if (n < 0) debuff++; }
      else buff++;
      return { buff, debuff };
    }
  },
  actionPoints: {
    heads: ["how"],
    parts: { amount: p("T", "combat conditions") },
    keys: { timesValue: "combat conditions", restFromNextRegain: "conditions", endsAtTurnEnd: "combat" },
    point: r => (r.how === "losesNow" ? "A" : "T"),
    sentence(r, ctx, { esc0, gc }) {
      const amt = formulaWords(String(r.amount));
      if (r.how === "losesNow") return `They lose ${r.timesValue ? "its value in" : amt} AP at once${r.restFromNextRegain ? " (what is left over comes off their next turn's AP)" : ""}${gc}${esc0}. Then it ends.`;
      const max = r.timesValue ? " (times its value; this changes Max AP)" : " (this changes Max AP)";
      if (r.how === "regainsLess") return `They regain ⟦b:${amt} less AP⟧ at the end of their turn${max}${gc}${esc0}.${r.endsAtTurnEnd ? " It ends after they spend AP." : ""}`;
      return `They start each turn with ⟦o:${amt} more AP⟧${max}${gc}${esc0}.`;
    },
    label: r => (r.how === "losesNow" ? `Lose ${r.timesValue ? "value in" : r.amount} AP now` : `${r.how === "regainsLess" ? "Regain -" : `Turn start ${typeof r.amount === "number" ? "+" : ""}`}${r.amount} AP${r.timesValue ? " × value" : ""}`),
    isEmpty: () => false,
    polarity: r => (r.how === "moreAtTurnStart" ? { buff: 1, debuff: 0 } : { buff: 0, debuff: 1 })
  },
  atMoment: {
    heads: ["moment", "does"],
    parts: { dice: p("", "condrules automation"), pool: p("", "condrules automation"), subtype: p("", "condrules automation"), effect: p("", "automation triggers"), effectValue: p("", "automation blood"), message: p("", "automation"), action: p("", "automation") },
    keys: { oncePer: "once", givesTo: "automation", against: "automation", anyTarget: "automation", apCost: "automation", asReaction: "automation" },
    point: r => MOMENT_POINT[r.moment] ?? "T",
    pairs: MOMENT_PAIRS,
    sentence(r, ctx, { esc0, gc, g }) {
      const trig = MOMENT_TRIG(r, g), ev = r.effectValue;
      let act = "";
      if (r.does === "damage") act = `they take ${dmgW(r)} damage`;
      else if (r.does === "givesEffect") {
        act = `${r.anyTarget && r.givesTo ? "each of its targets gains" : r.givesTo === "target" || (r.moment === "damage" && !whenOf(r).includes("target:is:self")) ? "that creature gains" : "they gain"} ⟦a:${refName(r.effect, ctx, "an Effect")}⟧${valueWords(ev)}${r.against ? " against that target" : ""}`;
      } else if (r.does === "postsMessage") act = `“${r.message?.text || "…"}” is posted to ${r.message?.to === "everyone" ? "everyone" : "their owners and the GM"}`;
      else if (r.does === "raisesEscalation") act = "once an encounter, their Escalation rises by 1";
      else if (r.does === "copiesApplied") act = "they gain the same, for as long";   // v0.0.879 (E10)
      else if (r.does === "offersAction") act = `they can use ⟦a:${refName(r.action, ctx, "an Action")}⟧ for ${r.apCost ?? 0} AP${r.asReaction ? ", as a Reaction" : ""}`;   // v0.1.8
      if (r.anyTarget && !r.givesTo) act += ", once for the Action";
      if (r.oncePer && countsOnce(r)) act += `, ${onceWords(r)}`;
      return `${trig}${gc}: ${act}${esc0}.`;
    },
    label(r, ctx) {
      const ev = r.effectValue, up = r.does === "givesEffect" && ev ? (ev.how === "raiseBy" ? ` +${ev.amount}` : ev.amount > 1 ? ` ${ev.amount}` : "") : "";
      const act = r.does === "damage" ? `${r.dice ?? ""}${r.subtype ? ` ${SUB(r.subtype)}` : ""}` : r.does === "givesEffect" ? `${refName(r.effect, ctx, "(empty)")}${up}` : r.does === "raisesEscalation" ? "Escalation +1" : r.does === "copiesApplied" ? "the same" : r.does === "offersAction" ? `use of ${refName(r.action, ctx, "(empty)")}` : "Message";
      return `${momentTerms(r).label || (MOMENT_LABEL[r.moment] ?? r.moment)}: ${act}`;
    },
    isEmpty: r => (r.does === "givesEffect" && !r.effect?.uuid && !r.effect?.name) || (r.does === "offersAction" && !r.action?.uuid && !r.action?.name),
    polarity: r => (r.does === "damage" ? { buff: 0, debuff: 1 } : ["raisesEscalation", "offersAction"].includes(r.does) ? { buff: 1, debuff: 0 } : { buff: 0, debuff: 0 })
  },
  grants: {
    heads: ["effect", "action"],
    parts: { effect: p("", "effects"), action: p("", "rulequery standing") },
    keys: { effectValue: "effects", actionAs: "rulequery standing", useCount: "rulequery", apCost: "rulequery", boonsAndBanes: "rulequery", distinctTargets: "rulequery", askOnHud: "rulequery", withCauseWeapon: "rulequery", damageSubtype: "rulequery", tierRiders: "rulequery" },
    point: () => "S",
    sentence(r, ctx, { esc0, gc }) {
      const isAct = !!r.action, x = r.action ?? r.effect ?? {}, name = refName(x, ctx, "") || (x.uuid ? (isAct ? "an Action" : "an Effect") : "");
      if (!name) return "Drop an Effect or an Action below.";
      let s = "";
      const lasts = gc || (ctx.host && ctx.host !== "effect") ? "" : " while this effect lasts";   // v0.1.8: a Feature's or an item's, or while something else holds
      if (isAct) {
        if (r.actionAs === "known") s = `They have the Action ⟦a:${name}⟧${lasts}`;
        else if (r.actionAs === "offer") s = `Offers ⟦a:${name}⟧ in the Situational tab${lasts} (an Action they have)`;
        else {
          const n = r.useCount ?? 1;
          s = `They can use ⟦a:${name}⟧ ${n === 1 ? "once" : `${n} times`} for ${r.apCost ? `${r.apCost} AP` : "0 AP"}`;
          const b = r.boonsAndBanes;
          if (b?.boons) s += `, with ⟦o:${plural(b.boons, "Boon")}⟧`; else if (b?.banes) s += `, with ⟦b:${plural(b.banes, "Bane")}⟧`;
          if (r.distinctTargets) s += ", a different creature each time";
          if (r.damageSubtype) s += `, its damage ⟦s:${r.damageSubtype}⟧`;
          if (r.withCauseWeapon) s += ", with the weapon of the Action that applied this effect";
          for (const rd of r.tierRiders ?? []) s += `; ${rd.onCritical ? "on a Critical" : (tiersT(rd.tiers).trim() || "on any tier")}, ${rd.text || "…"}`;
        }
      } else {
        const ev = r.effectValue, label = `⟦a:${name}${ev ? ` ${ev.amount ?? 1}` : ""}⟧`;
        s = `They are ${label}`;
        if (ev?.how === "raiseBy") s += " (raising the value it has)";
        if (ev?.how === "halfLevel") s += " (half their level, rounded up)";
      }
      return `${s}${gc}${esc0}.`;
    },
    label(r, ctx) {
      const x = r.action ?? r.effect ?? {}, name = refName(x, ctx, "");
      if (!name) return "Grants (empty)";
      const ev = r.effectValue;
      return r.action ? `${r.actionAs === "offer" ? "Offers " : r.actionAs === "known" ? "Has " : "use of "}${name}` : `${name}${ev && ev.how !== "halfLevel" ? ` ${ev.amount}` : ""}`;
    },
    isEmpty: r => !(r.effect?.uuid || r.effect?.name || r.action?.uuid || r.action?.name),
    polarity: r => (r.action && r.actionAs !== "offer" ? { buff: 1, debuff: 0 } : { buff: 0, debuff: 0 })
  },
  changesAction: {
    heads: ["what"],
    parts: {},
    keys: { amount: "hooks", oncePer: "hooks", cardLine: "hooks", line: "actions cardmodel", secondUseOf: "actions", extraDice: "actions", extraDiceTier: "actions", spendAp: "actions", spendForDice: "hooks", spendTiers: "actions", toAp: "hooks", squares: "hooks", weapons: "fists", gainsOrLoses: "fists", property: "fists", modifier: "hooks actions", always: "hooks", defense: "hooks actions", masteryAlso: "mastery", masteryCount: "mastery", options: "hooks actions", plus: "split", bandsPlus: "split", times: "split", setTo: "split", ifShorter: "split", optional: "split actions", gains: "split", loses: "split", dice: "toll", pool: "toll", subtype: "toll", orSquares: "toll", orEffect: "toll", minSquares: "hooks", throughDifficult: "hooks", masteryProperty: "mastery", masteryValue: "mastery", criticalText: "actions", effectsText: "actions" },
    point: r => (r.what === "rollChoice" && r.defense ? "R1" : { actionLine: "R1", apCost: "U1", actionText: "U1", evadeSquares: "U1", surgeCost: "U1", rollChoice: "U1", useOption: "U1", distance: "U1", traits: "U1", toll: "U1", chargeLine: "U1" }[r.what] ?? "S"),
    sentence(r, ctx, { esc0, gc, g }) {
      const nameT = g.filter.find(t => famOf(t) === "action:name"), name = nameT ? nameW(valOf(nameT)) : "";
      let s = "";
      if (r.what === "weaponProperty") s = `${r.weapons === "fists" ? "Their Fists" : "Their weapons"} ${r.gainsOrLoses === "gains" ? "gain" : "don't have"} the property ⟦a:${T().removableProps?.[r.property] ?? T().gainableProps?.[r.property] ?? T().weaponTraits?.[r.property] ?? r.property}⟧`;
      else if (r.what === "startingMastery") s = `Choose ${masteryPick(r)}: ${r.masteryCount > 1 ? "each starts" : "it starts"} at ${r.masteryValue} Mastery`;
      else if (r.what === "evadeSquares") s = r.squares < 0 ? `Evade moves ${plural(-r.squares, "square")} less` : `Evade moves +${plural(r.squares, "square")}`;
      else if (r.what === "rollChoice" && r.defense === "lowest") s = `${rcNames(r) || "Their Action"} rolls against the ⟦a:lowest Defense⟧ of ${whenOf(r).includes("target:is:aim") ? `⟦a:${ctx?.aimName || "the creature it is aimed at"}⟧` : "the target"}`;   // v0.0.976
      else if (r.what === "rollChoice" && r.defense) s = `${rcNames(r) || "Their Action"} can roll against ⟦a:${/DC$/.test(rollAgainstW(r.defense)) ? "the " : ""}${rollAgainstW(r.defense)}⟧ instead of its own Defense`;   // v0.0.939
      else if (r.what === "rollChoice") s = r.always ? `${rcNames(r) || "Their Action"} uses the ⟦a:Signature Modifier⟧ for its rolls and DCs` : `${rcNames(r) || "Their Action"} can roll the ⟦a:Signature Modifier⟧ instead, against a Defense the Action lists (the user chooses)`;
      else if (r.what === "distance") s = `${chSubj(r, g).subj} ${r.optional ? "can have" : chSubj(r, g).one ? "has" : "have"}${r.setTo ? ` a Distance of ${r.setTo.replace(/\//g, " / ")} sq.${r.ifShorter ? (chSubj(r, g).one ? " if its own is shorter" : " if theirs is shorter") : ""}` : r.times ? ` ${TIMES_WORD[r.times] ?? `${r.times} times`} the Distance (with range bands, only the first band)` : ` ${r.plus ? `+${r.plus} sq. Distance` : ""}${r.plus && r.bandsPlus ? " (or " : ""}${r.bandsPlus ? `+${r.bandsPlus} sq. to each range band` : ""}${r.plus && r.bandsPlus ? ")" : ""}`}${r.optional ? ` instead of ${chSubj(r, g).one ? "its own" : "their own"} (the user chooses)` : ""}`;
      else if (r.what === "traits") s = `${chSubj(r, g).subj} ${[r.gains?.length ? `${chSubj(r, g).one ? "gains" : "gain"} ${r.gains.map(k => `[${T().actionTraits?.[k] ?? k}]`).join(" ")}` : "", r.loses?.length ? `${chSubj(r, g).one ? "loses" : "lose"} ${r.loses.map(k => `[${T().actionTraits?.[k] ?? k}]`).join(" ")}` : ""].filter(Boolean).join(" and ") || "keeps its traits"}${r.optional ? " if its user wants it" : ""}`;
      else if (r.what === "useOption") s = `Once a day, before rolling ${(rcNames(r) || "the Action").replace(/^The /, "the ")}, choose one: ${(r.options ?? USE_OPTIONS).map(o => USE_OPTION_WORDS[o]).join("; or ")}`;
      else if (r.what === "chargeLine") s = `${chSubj(r, g).subj} ${[r.minSquares ? `${chSubj(r, g).one ? "needs" : "need"} only ${plural(r.minSquares, "square")}` : "", r.throughDifficult ? `can pass through ⟦a:Difficult Terrain⟧ (at its usual cost)` : ""].filter(Boolean).join(" and ")}`;   // v0.0.877 (E11)
      else if (r.what === "toll") {   // v0.0.876 (E9): "The first [Move] Action on each of their turns makes them take 1d6 damage, or it moves 1 square, then they gain Prone and it ends"
        const tr = g.filter.filter(t => famOf(t) === "action:trait").map(t => `[${T().actionTraits?.[valOf(t)] ?? cap(valOf(t))}]`), ownT = whenOf(r).includes("self:own-turn");
        const what = name ? `⟦a:${name}⟧` : tr.length ? `${tr.join(" ")} Action` : "Action that moves them", fx = r.orEffect?.uuid || r.orEffect?.name ? refName(r.orEffect, ctx ?? {}, "…") : "";
        s = `${r.oncePer ? `The first ${what} ${ownT ? "on each of their turns" : "each turn"}` : name ? what : `Each ${what}`} makes them take ${dmgW(r)} damage, or it moves only ${plural(r.orSquares, "square")}${fx ? `, then they gain ⟦a:${fx}⟧` : ""} and it ends (their choice)`;
        return `${s}${r.oncePer ? gc.replace(/,? ?on their own turn/, "") : gc}${esc0}.`;
      }
      else if (r.what === "surgeCost") {   // v0.0.772 (P2, X3): "The first [Spell] Action on each of their turns costs 1 more Surge"
        const tr = g.filter.filter(t => famOf(t) === "action:trait").map(t => `[${T().actionTraits?.[valOf(t)] ?? cap(valOf(t))}]`), n = Number(r.amount) || 0;
        const what = name ? `⟦a:${name}⟧` : `${tr.length ? `${tr.join(" ")} ` : ""}Action`, ownT = whenOf(r).includes("self:own-turn");
        s = `${r.oncePer ? `The first ${what} ${r.oncePer === "turn" ? (ownT ? "on each of their turns" : "each turn") : "each encounter"}` : `${name ? what : `${/^\[?[AEIOU]/i.test(what) ? "An" : "A"} ${what}`}`} costs ${Math.abs(n)} ${n < 0 ? "less" : "more"} ⟦a:Surge⟧${n < 0 ? " (minimum 0)" : ""}`;
        return `${s}${r.oncePer === "turn" ? gc.replace(/,? ?on their own turn/, "") : gc}${esc0}.`;
      } else if (r.what === "apCost") { const from = g.filter.find(t => t?.equals?.[0] === "action:ap"); s = `⟦a:${name || "An Action"}⟧ costs ${r.toAp} AP${from ? ` instead of ${from.equals[1]} AP` : ""}`; }
      else if (r.what === "actionLine") {
        const line = plainLine(r);
        const bits = [line, r.secondUseOf && !line ? `${r.secondUseOf} a second time this round, against another target` : "", r.extraDice ? `+${r.extraDice}[D] on T${r.extraDiceTier}` : "", r.spendAp ? `spend ${r.spendAp} AP (1/encounter) for +${r.spendForDice || "dice"}` : ""].filter(Boolean);
        s = `Adds to ⟦a:${lineName(r)}⟧${gc}: ${bits.join("; ") || "…"}`;   // v0.0.877: its clauses next to the Action ("used from their Charge")
        return `${s.replace(/\.$/, "")}${esc0}.`;
      } else {
        const bits = [r.criticalText ? `Critical: ${r.criticalText}` : "", r.effectsText ?? ""].filter(Boolean);
        s = `Modifies ⟦a:${name || "matching Actions"}⟧: ${bits.join("; ") || "…"}`;
      }
      return `${s}${/chosen Talent/.test(s) ? gc.replace(/,? ?with the Talent its Feature chose/, "") : gc}${esc0}.`.replace(/sq\.\.$/, "sq.");   // v0.0.874: said once (v0.0.875: "2 sq.")
    },
    label(r) {
      const nameT = whenOf(r).find(t => famOf(t) === "action:name"), name = nameT ? nameW(valOf(nameT)) : "";
      if (r.what === "weaponProperty") return `${r.weapons === "fists" ? "Fists" : "Weapons"} ${r.gainsOrLoses === "gains" ? "gain" : "lose"} ${T().removableProps?.[r.property] ?? T().gainableProps?.[r.property] ?? T().weaponTraits?.[r.property] ?? r.property}`;
      if (r.what === "startingMastery") return `Starting Mastery ${r.masteryValue}`;
      if (r.what === "evadeSquares") return `Evade ${r.squares < 0 ? `−${plural(-r.squares, "square")}` : `+${plural(r.squares, "square")}`}`;
      if (r.what === "rollChoice" && r.defense) return `${rcNames(r, false) ? `${rcNames(r, false)}: ` : ""}${r.defense === "lowest" ? "rolls" : "may roll"} vs. ${rollAgainstW(r.defense)}`;
      if (r.what === "rollChoice") return `${rcNames(r, false) ? `${rcNames(r, false)}: ` : ""}${r.always ? "always " : ""}rolls Signature`;
      if (r.what === "chargeLine") return [r.minSquares ? `Min ${r.minSquares} sq.` : "", r.throughDifficult ? "Through DT" : ""].filter(Boolean).join(", ");
      if (r.what === "toll") return `${r.dice}${r.subtype ? ` ${SUB(r.subtype)}` : ""} or ${r.orSquares} sq.${r.orEffect?.name ? `, ${r.orEffect.name}` : ""}`;
      if (r.what === "distance") return (r.optional ? "May: " : "") + (r.setTo ? `Distance ${r.setTo}${r.ifShorter ? " (if shorter)" : ""}` : r.times ? `Distance ×${r.times}` : `Distance +${r.plus ?? r.bandsPlus}`);
      if (r.what === "traits") return `${r.optional ? "May: " : ""}${(r.gains ?? []).map(k => `+${T().actionTraits?.[k] ?? k}`).concat((r.loses ?? []).map(k => `\u2212${T().actionTraits?.[k] ?? k}`)).join(" ") || "Traits"}`;
      if (r.what === "useOption") return `Daily: ${(r.options ?? USE_OPTIONS).map(o => ({ unfailing: "Unfailing", apLess: "1 AP less" })[o]).join(" or ")}`;
      if (r.what === "apCost") return `${name || "Action"} (${r.toAp} AP)`;
      if (r.what === "surgeCost") return `${name ? `${name} ` : ""}Surge ${Number(r.amount) >= 0 ? "+" : "\u2212"}${Math.abs(Number(r.amount) || 0)}${r.oncePer ? ` (first each ${r.oncePer})` : ""}`;
      if (r.what === "actionLine") return `${lineName(r)}${r.cardLine ? ` (${TARGET_STATES[r.cardLine]})` : ""}`;
      return `Modify ${name || "Action"}`;
    },
    isEmpty: () => false,
    polarity: r => (r.what === "surgeCost" && Number(r.amount) > 0 ? { buff: 0, debuff: 1 } : { buff: 1, debuff: 0 })
  },
  limits: {
    heads: [],
    // v0.0.772 (P2, X1): ignoresDrawbacks is read where the drawback's own rules are (its `when` tested at their points: U1 for Bulky's Speed, R1 for
    // Noisy's roll; S with no event term), by rulequery.mjs rulesOfType
    parts: { ignoresDrawbacks: p(r => drawbackPoints(r), "rulequery"), blocksActions: p("U1", "condrules"), cantReactToOrigin: p("S", "condrules"), cantWillinglyMove: p("S", "move"), movement: p("S", "move"), movementMode: p("S", "move"), allTerrainDifficult: p("S", "move"), ignoresDifficultTerrain: p(r => (hasEventTerms(r) ? "U1" : "S"), "move"), firstSquareOnly: p(r => (hasEventTerms(r) ? "U1" : "S"), "move"), spaceBlocksEnemies: p("S", "move"), passesThroughCreatures: p("S", "move"), creaturesNotDifficultTerrain: p("S", "move"), movementTriggersNoReactions: p(r => (hasEventTerms(r) ? "U1" : "S"), "condrules"), actionsTriggerNoReactions: p("S", "condrules"), cantUseConsumables: p("S", "actions"), chosenWhenApplied: p("A", "effects") },
    keys: {},
    sentence: (r, ctx, { who }) => limitsSaid(r, ctx, who) || "Does nothing yet: switch on a limit below.",
    label(r) {
      const bits = [], b = blockTerms(r);
      if (r.ignoresDrawbacks?.length) bits.push(`${r.ignoresDrawbacks.map(k => drawbackLabel(k)).join(", ")} off`);
      if (r.cantReactToOrigin) bits.push("No Reactions vs origin");
      if (r.blocksActions) bits.push(b.pos.length === 1 && b.pos[0] === "action:reaction" ? "No Reactions" : "Blocks Actions");
      if (r.cantWillinglyMove) bits.push("Can't move");
      if (r.movement) { const d = r.movement.direction === "closerToOrigin" ? "closer" : "away"; bits.push(r.movement.is === "difficultTerrain" ? `${cap(d)}: Difficult Terrain` : `Can't move ${d}`); }
      if (r.movementMode) bits.push(`${cap(r.movementMode.is)}: ${cap(r.movementMode.mode)}`);
      if (r.allTerrainDifficult) bits.push("All Difficult Terrain");
      if (r.ignoresDifficultTerrain) bits.push(r.firstSquareOnly ? "First DT square free" : "Ignores Difficult Terrain");
      if (r.spaceBlocksEnemies) bits.push("Blocks enemies");
      if (r.passesThroughCreatures) bits.push("Pass through creatures");
      if (r.creaturesNotDifficultTerrain) bits.push("No creature DT");
      if (r.cantUseConsumables) bits.push("No consumables");
      if (r.movementTriggersNoReactions) bits.push("No Move Reactions");
      if (r.actionsTriggerNoReactions) bits.push("No Action Reactions");
      return bits.join(", ") || "(empty)";
    },
    isEmpty: r => !LIMIT_FLAGS.some(k => k !== "firstSquareOnly" && r[k]) && !r.movement && !r.movementMode && !r.ignoresDrawbacks?.length,
    polarity(r) {
      let buff = 0, debuff = 0;
      if (r.cantReactToOrigin || r.blocksActions || r.cantWillinglyMove || r.movement || r.allTerrainDifficult || r.cantUseConsumables || r.movementMode?.is === "clumsy") debuff++;
      if (r.ignoresDrawbacks?.length || r.passesThroughCreatures || r.creaturesNotDifficultTerrain || r.ignoresDifficultTerrain || r.spaceBlocksEnemies || r.movementTriggersNoReactions || r.actionsTriggerNoReactions || r.movementMode?.is === "native") buff++;
      return { buff, debuff };
    }
  },
  senses: {
    heads: [],
    parts: { sight: p("S", "senses sightgate"), hearing: p("S", "senses pcsheet"), perceivedShift: p("S", "senses"), light: p("S", "effects"), givesSense: p("S", "senses") },
    keys: { perceivedBy: "senses", exceptOrigin: "senses" },
    sentence(r, ctx, { who, esc0, gc }) {
      const parts = [];
      if (r.sight === "cantSee") parts.push("They can't see (all creatures are Unsensed by sight)");
      else if (r.sight === "obscured") parts.push("All creatures are at least Obscured to their sight");
      if (r.hearing === "cantHear") parts.push("They can't hear (their Hearing perceives nothing)");
      if (r.perceivedShift) parts.push(`${AFFECTS[r.perceivedBy] || "Enemies"}${r.exceptOrigin ? ` (except ⟦a:${who}⟧)` : ""} perceive them ${r.perceivedShift > 0 ? "1 step better" : "1 step worse"}`);
      const gs = r.givesSense;
      if (gs?.name) parts.push(`They have ⟦a:${gs.name}⟧ (${gs.range} sq.): they perceive creatures as ${cap(gs.perceivesAs)}${gs.needs ? ` (${String(SENSE_NEEDS[gs.needs]?.short ?? gs.needs).toLowerCase()})` : ""}`);
      if (r.light) parts.push(`They shed Bright light in a ${r.light.bright} Emanation and Dim light ${r.light.dim} squares further`);
      if (!parts.length) return "Does nothing yet: switch on a sense or light setting below.";
      return joinSaid(parts, `${gc}${esc0}`);
    },
    label(r) {
      const bits = [];
      if (r.sight === "cantSee") bits.push("Blinded (no sight)");
      else if (r.sight === "obscured") bits.push("Sight Obscured");
      if (r.hearing === "cantHear") bits.push("Deafened (no hearing)");
      if (r.perceivedShift) bits.push(`Perceived ${r.perceivedShift > 0 ? "+1" : "-1"} step`);
      if (r.light) bits.push(`Light ${r.light.bright} / ${r.light.dim}`);
      if (r.givesSense?.name) bits.push(`${r.givesSense.name}${r.givesSense.range ? ` ${r.givesSense.range} sq` : ""}`);
      return bits.join(", ") || "(empty)";
    },
    isEmpty: r => !(r.sight || r.hearing || r.perceivedShift || r.light || r.givesSense?.name),
    polarity(r) {
      let buff = 0, debuff = 0;
      if (r.sight || r.hearing || r.perceivedShift > 0) debuff++;
      if (r.perceivedShift < 0 || r.light || r.givesSense?.name) buff++;
      return { buff, debuff };
    }
  },
  aura: {
    heads: ["size"],
    parts: { inside: p("S", "aura areafx") },
    keys: { drawn: "areafx", outlineColor: "areafx", fillColor: "areafx" },
    sentence(r, ctx, { esc0, gc }) {
      const sz = typeof r.size === "number" ? String(r.size) : `(equal to ${formulaWords(r.size)})`;
      const x = insideSentences(r.inside, { ...ctx, selfName: "this creature" });
      return `Aura ${sz}: ${(x.join(" ") || "…").replace(gc || esc0 ? /\.$/ : /$^/, "")}${gc}${esc0}`.replace(/\.?$/, ".");
    },
    label(r, ctx) {
      const rows = normInside(r.inside), bits = [];
      for (const x of rows) if (x.row === "givesEffect") bits.push(refName(x.effect, ctx, "(empty)"));
      for (const x of rows) if (x.row === "heals") bits.push(`heal ${x.amount}`);
      for (const x of rows) if (x.row === "gainsGuard") bits.push(`guard ${x.amount}`);
      for (const x of rows) if (x.row === "hazardousTerrain") bits.push(`HT ${x.damage.map(d => `${d.dice}${d.subtype ? ` ${SUB(d.subtype)}` : ""}`).join(" + ")}`);
      for (const x of rows) if (x.row === "obscuringTerrain") bits.push(otTag(x));
      if (rows.some(x => x.row === "difficultTerrain")) bits.push("Difficult");
      if (rows.some(x => x.row === "notSolidGround")) bits.push("Not solid ground");
      return `Aura ${String(r.size).replace(/@origin\./g, "")}: ${bits.join(" + ") || "(empty)"}`;
    },
    isEmpty: r => !insideActive(r.inside),
    polarity: () => ({ buff: 1, debuff: 0 })
  },
  coreBehavior: {
    heads: ["behavior"],
    parts: { behavior: p("S", "rulequery") },
    keys: {},
    sentence: (r, ctx, { esc0, gc }) => `${CORE_BEHAVIORS[r.behavior]?.sentence ?? "Core behavior."}${gc ? ` (${gc.slice(2)})` : ""}${esc0}`,
    label: r => CORE_BEHAVIORS[r.behavior]?.label ?? r.behavior,
    isEmpty: () => false,
    polarity: r => (["heldInReach", "forcedMoveLock", "lowPosture", "exhaustedSleep"].includes(r.behavior) ? { buff: 0, debuff: 1 } : { buff: 0, debuff: 0 })
  }
};
/** v0.0.772 (P2): an armor drawback's name ("bulky" -> "Bulky"; config.mjs armorDrawbacks). */
export const drawbackLabel = k => T().armorDrawbacks?.[k]?.label ?? k;
/** v0.0.772 (P2, X1): where a switch "these drawbacks don't apply" is read: S with no event term, else the points of the named drawbacks' own rules
 *  read with the switch's terms (Bulky's Speed for an Action: U1; Noisy's roll: R1). */
function drawbackPoints(r) {
  if (!hasEventTerms(r)) return "S";
  const pts = new Set();
  for (const k of r.ignoresDrawbacks ?? []) {
    const db = T().armorDrawbacks?.[k], extra = Object.values(T().armorCategories ?? {}).flatMap(c => c.drawbackRules?.[k] ?? []);
    for (const dr of [...(db?.rules ?? []), ...extra]) for (const x of rulePoints({ ...dr, when: r.when })) if (x.point !== "S") pts.add(x.point);
  }
  return pts.size ? [...pts] : ["U1"];
}
/** The parts a rule has and the point each is read at (2.5): [{ part, point }]. A type whose point follows its head (stats, atMoment, grants...) has one. */
export function rulePoints(rIn) {
  const r = normRule(rIn), t = TYPES[r.ruleType];
  if (!t) return [];
  if (t.point) return [{ part: r.ruleType, point: t.point(r) }];
  return Object.entries(t.parts).filter(([k]) => r[k] !== undefined).flatMap(([k, v]) => [typeof v.point === "function" ? v.point(r) : v.point].flat().map(point => ({ part: k, point })));
}

/** The endings, in the order they are listed and offered: [key, "+ Add" words]. A Zone has its own four (no bearer: no Save, no Action of its own). */
export const ENDS_LIST = [["duration", "After a time"], ["save", "A Save / Shake Off"], ["originBecomes", "Its origin goes Down (or another state)"], ["theyUseAction", "They use an Action"],
  ["theyRoll", "They roll"], ["theyLeaveSquare", "They leave their square"], ["originStopsThreatening", "Its origin stops threatening them"], ["theyGainHigherGuard", "They gain a higher Guard"], ["answeredActionOver", "The Action it answered is over (a Reaction's Effect)"], ["originSustains", "Its origin can pay AP to hold it (Sustained)"]];
export const ZONE_ENDS_LIST = [["duration", "After a time"], ["originBecomes", "Its origin goes Down (or another state)"], ["someoneEndsIt", "Someone ends it with an Action"], ["originPlacesAgain", "Its origin places it again"], ["originSustains", "Its origin can pay AP to hold it (Sustained)"]];
/** The endings that have a `when` of their own, and the point it is read at (fxrules itemIssues). */
export const ENDS_WHEN = { theyUseAction: "U2", theyRoll: "R2" };

/* ------------------------------------------------------------------ what each reader can know (v0.1.3, H10) */
const OWN_ROLL = ["+source:*", "+roll:save", "+roll:check", "+roll:skill"];   // an Action's own roll: no Save, no Check, and its Action is action:
const ONLY_MOVES = { "action:name": ["advance", "charge"], "action:trait": ["move"], "action:frequency": ["at-will", "round"] }, NO_CARD = ["+action:path", "+action:school", "+action:via", "+action:reaction", "+weapon:property", "action:circle"];
/**
 * Each reader of a `when`: `me`, the role the creature with the rule plays there (what is asked of it is `self:`; facts.mjs testFact answers nothing by
 * the role's name), and `no`, the facts its event never says: a fact, a family, "source:*" (a subject), "+roll:save" (it never holds; its `not` always
 * does) or "-target:mark" (its `not` never holds). only: the values a family can have there; why: the words of one of them.
 * t738 runs every term through every reader: a new reader, or a fact it is given, is a line here.
 */
const AT_ROLL = { me: "target", no: [...OWN_ROLL, "action:targets", "+action:stretch"] };   // v0.1.47: a Defense and a card's line are read before a stretch is chosen
const ROLL_READS = {
  theirs: { boonsAndBanes: [], empowered: OWN_ROLL, extraDamage: OWN_ROLL, lessDamage: OWN_ROLL, ignoresGuard: OWN_ROLL,
    ignores: [...OWN_ROLL, "action:ap"], ignoresConditions: ["source:*"], flanksWithAnyAlly: [...OWN_ROLL, "action:ap"], raisesOwnCover: [], showsNote: { no: ["target:*", "user:is:origin", "user:is:aim", "source:*", "weapon:*", "-action:trait", "action:*", "roll:save", "roll:check", "roll:skill", "roll:critical", "-roll:attribute"], only: { "action:trait": ["body", "mind", "appeal", "instinct"] }, why: { "": 'a note asks only the Attribute ("roll:attribute:body")' } } },
  againstThem: { boonsAndBanes: ["+source:*", "+roll:save"], extraDamage: [...OWN_ROLL, "user:hears"], ignores: [...OWN_ROLL, "action:ap", "action:targets"] },
  savesAgainstThem: { boonsAndBanes: ["target:*", "+source:*", "+roll:save", "+roll:check", "+roll:skill"] }   // v0.1.37: read once, as the Action is used (effects.mjs savesAgainst)
};
const TAKEN = { me: "target", no: ["user:hears", "source:direct", "self:damaged", "target:becomes"] };
const STAT_READS = {
  defense: AT_ROLL, sizeRank: AT_ROLL, steadiness: { me: "target", no: ["action:*", "weapon:*", "roll:*", "source:*"], why: { "": "a Forced Movement doesn't say its Action" } },
  speed: { me: "user", no: ["action:via"] }, resistance: TAKEN, weakness: TAKEN, immunity: TAKEN
};
const CHANGE_READS = {
  actionLine: { me: "user", no: ["+action:stretch", "target:*", "user:is:origin", "user:is:aim", "action:targets", ...OWN_ROLL, "roll:attribute"], why: { target: 'its "cardLine" says for which target' } },
  toll: { me: "user", no: NO_CARD, only: { ...ONLY_MOVES, "action:name": [...ONLY_MOVES["action:name"], "evade"] }, why: { "": "only the Advance, the Charge and the Evade pay a toll" } },
  evadeSquares: { me: "user", no: [...NO_CARD, "action:ap"], only: { "action:name": ["evade"], "action:trait": [], "action:frequency": ["at-will"] }, why: { "": "it is read for the Evade alone" } }
};
const POSTS = { me: "user", no: ["user:is:origin", "user:is:aim"] };   // condrules.mjs turnEndDamageOf: the turn is its own, its user isn't asked
const OWN_TURN = { me: "user", no: [] }, STATE = { no: ["user:*", "source:*", "damage:*"], why: { user: 'who did it isn\'t asked ("self:damaged:target": they damaged that creature)' } };
const ENEMY_COUNTS = ["action:damaged", "action:affected"];   // v0.1.35: known once the Action's results land (affected.mjs): only the Escalation is asked again then
const MOMENT_READS = {
  "turnStart:givesEffect": OWN_TURN, "turnStart:postsMessage": OWN_TURN, "turnStart:offersAction": OWN_TURN, "turnEnd:damage": POSTS,
  "damage:dealt": { me: "user", no: ["+target:is:self", "target:becomes", "self:damaged"] }, "damage:taken": { me: "target", no: ["+user:is:self", "user:hears", "target:becomes", "self:damaged"] },
  "stateChange:raisesEscalation": STATE, "stateChange:givesEffect": STATE, "stateChange:postsMessage": STATE, "stateChange:offersAction": STATE,
  "actionUse:givesEffect": { me: "user", no: ["target:becomes", ...ENEMY_COUNTS] }, "actionUse:damage": { me: "user", no: ["target:becomes", ...ENEMY_COUNTS] }, "actionUse:raisesEscalation": { me: "user", no: ["target:becomes"] },
  "actionRoll:givesEffect": { me: "user", no: [...OWN_ROLL, "+target:is:self"] }, "actionRoll:raisesEscalation": { me: "target", no: [...OWN_ROLL, "user:hears"] }, "actionRoll:raisesEscalation:own": { me: "user", no: [...OWN_ROLL, "+target:is:self"] },   // v0.1.35: own: the bearer's own roll
  "effectGain:copiesApplied": { no: ["user:*", "source:*", "+target:is:self", "target:distance", "target:ally", "target:enemy"] }
};
const ENDING_READS = {
  theyUseAction: { me: "user", no: ["target:*", ...ENEMY_COUNTS], why: { target: 'an Action can have several targets. "action:targets:aim" asks for the one this Effect is aimed at' } },
  theyRoll: { me: "user", no: ["target:*"], why: { target: 'a roll can have several targets. "action:targets:aim" asks for the one this Effect is aimed at' } }
};
const NOT_MINE = { "user:is:self": "a Reaction answers what another creature does, but for one on what your own Action did to a creature's health; a Feature that goes off by itself can answer its own (v0.1.8)" };
/** v0.1.59 (Lucas: "As proposed"; Cleave Through): the moments at which a Reaction may answer its own user's Action, when its trigger says "user:is:self". */
export const OWN_REACTION = ["stateChange"];
const TRIGGER_READS = { actionUse: { no: ["+user:is:self", "+action:reaction", ...ENEMY_COUNTS], why: { ...NOT_MINE, "action:reaction": "a Reaction isn't held for an Interrupt" } }, actionRoll: { no: ["+user:is:self", ...OWN_ROLL], why: NOT_MINE } };
const CHAIN_READS = { me: "user", no: ["+source:*", "+roll:skill", "target:distance", "target:ally", "target:enemy"] };
const ROW_READS = { no: ["cause:valued"] };
const usesUser = { me: "user", no: [] };
/** The readers of a rule's `when`: [{ at (the part, when it has several), me, no, only, why }]. */
export function readersOf(rIn) {
  const r = isObj(rIn) ? rIn : {}, w = Array.isArray(r.when) ? r.when : [];
  if (r.ruleType === "rolls") {
    const mine = r.whoseRolls !== "againstThem", list = ROLL_READS[r.whoseRolls ?? "theirs"] ?? ROLL_READS.theirs, parts = Object.keys(ROLL_READS.theirs).filter(k => r[k] !== undefined);
    if (mine && isObj(r.ignores) && r.ignores.conditions?.length) { parts.push("ignoresConditions"); if (Object.keys(r.ignores).filter(k => !blank(r.ignores[k])).length < 2) parts.splice(parts.indexOf("ignores"), 1); }
    return parts.map(k => ({ at: parts.length > 1 ? k.replace("Conditions", "") : "", me: mine ? "user" : "target", ...(Array.isArray(list[k] ?? []) ? { no: list[k] ?? [] } : list[k]) }));
  }
  if (r.ruleType === "stats") { const x = STAT_READS[r.stat === "defense" && r.defense === "steadiness" ? "steadiness" : r.stat] ?? (["overcastRank", "frequencyUses"].includes(r.stat) ? usesUser : null); return x ? [x] : []; }
  if (r.ruleType === "changesAction") return [CHANGE_READS[r.what] ?? (r.what === "rollChoice" && r.defense ? { me: "user", no: [...OWN_ROLL, "+action:stretch"] } : usesUser)];
  if (r.ruleType === "limits") return [usesUser];
  if (r.ruleType === "actionPoints") return [POSTS];
  if (r.ruleType !== "atMoment" || !r.moment) return [];
  const x = r.moment === "damage" ? MOMENT_READS[w.includes("target:is:self") ? "damage:taken" : "damage:dealt"] : MOMENT_READS[`${r.moment}:${r.does}${r.moment === "actionRoll" && r.does === "raisesEscalation" && w.includes("user:is:self") ? ":own" : ""}`];
  return x ? [x] : [];
}
/** The readers of an ending's, an area's row's or a trigger's own `when` (where: "ends.theyRoll", "inside.2", "trigger"). */
export const readersAt = (where, moment = "", { auto = false } = {}) => {   // auto (v0.1.8; Lucas, the Effects review, 9): a Feature that goes off by itself, which may answer its own creature
  const [k, n] = String(where).split("."); const x = k === "ends" ? ENDING_READS[n] : k === "trigger" ? TRIGGER_READS[moment] ?? (OWN_REACTION.includes(moment) ? { no: [] } : { no: ["+user:is:self"], why: NOT_MINE }) : ROW_READS;
  return x ? [k === "trigger" && auto ? { ...x, no: x.no.filter(f => f !== "+user:is:self") } : x] : [];
};
/** Can a reader never meet this fact ("+": the fact itself, "-": its `not`)? Its line in the table, or "". */
const closedBy = (rd, f, side) => {
  const p = parseFact(f), k = p?.family?.key ?? "", allowed = rd.only?.[k];
  if (rd.me && p.subject === rd.me && p.property !== "becomes" && (p.property !== "is" || (f === `${rd.me}:is:self` && side === "-"))) return p.property === "is" ? "me:is" : "me";
  if (allowed && side === "+") return allowed.includes(p.value) ? "" : k;
  return (rd.no ?? []).find(x => { const s = /^[+-]/.test(x) ? x[0] : "", y = s ? x.slice(1) : x; return (!s || s === side) && (y.endsWith(":*") ? p.subject === y.slice(0, -2) : y === f || y === k); }) ?? "";
};
/** Can these readers ask a fact of this family (F, with its role) on this host? The menus offer only those (fxlines.mjs familyReads). */
export function canAsk(readers, F, role = "", host = "effect") {
  const f = F.values === null || F.type === "number" ? F.key : `${F.key}:${role || (F.closed ?? ["x"])[0]}`;
  return !(HOST_ONLY[f] && HOST_ONLY[f][0] !== host) && (readers ?? []).every(rd => (rd.only?.[F.key] ? rd.only[F.key].length > 0 : !closedBy(rd, f, "+")));
}
const ROLE_IS = { user: "the user", target: "the target" };
/** Why a reader never meets a fact, and what to write instead; "" when it can. neg: it stands under a `not`. points: where the rule is read. */
function neverWhy(rd, f, neg, points) {
  const by = closedBy(rd, f, neg ? "-" : "+");
  if (!by) return "";
  const p = parseFact(f), rest = f.slice(p.subject.length + 1), works = x => { const q = parseFact(x), F = q?.family; return !!F && !points.some(pt => termIssues(F.type === "number" ? { atLeast: [x, 2] } : x, { point: pt }).length) && !closedBy(rd, x, neg ? "-" : "+"); };
  if (by === "me:is") return `"${f}" always holds here, so its "not" never does`;
  if (by === "me") {
    const other = rd.me === "user" ? "target" : "user", say = [works(`self:${rest}`) ? `"self:${rest}"` : "", works(`${other}:${rest}`) ? `"${other}:${rest}" for ${other === "user" ? "who acts" : "the creature it acts on"}` : ""].filter(Boolean);
    return `"${f}" is never known here: ${ROLE_IS[rd.me]} is the creature with this rule${say.length ? `. Write ${say.join(", or ")}` : ""}`;
  }
  const why = rd.why?.[f] ?? rd.why?.[p.subject] ?? rd.why?.[""] ?? "", act = `action:${rest}`;
  if (/^\+/.test(by) || rd.only?.[by]) return `"${f}" never holds here${why ? `: ${why}` : /^\+roll:/.test(by) ? ": this reads an Action's own roll" : p.subject === "source" && works(act) ? `: write "${act}"` : /:is:self$/.test(f) ? `: ${ROLE_IS[p.subject]} is always another creature` : ""}`;
  if (/^-/.test(by)) return `not "${f}" never holds here${/^roll:attribute:/.test(f) ? ": a note is shown on the Attributes it names" : ""}`;
  return `"${f}" is never known here${why ? `: ${why}` : p.subject === "source" && works(act) ? `: write "${act}"` : p.property === "becomes" ? ': only the moment "stateChange" says it' : p.property === "distance" ? `: nothing here says how far ${ROLE_IS[p.subject] ?? "it"} is` : f === "action:ap" ? ": nothing here says the AP" : ""}`;
}
/** A term's facts its readers never meet: { all: the term can never hold, bad: [why] }. Under an `or` the others can still hold. */
function neverIn(rd, t, points, neg = false) {
  if (typeof t === "string") { const w = neverWhy(rd, t, neg, points); return { all: !!w, bad: w ? [w] : [] }; }
  if (!isObj(t)) return { all: false, bad: [] };
  if (t.not !== undefined) return neverIn(rd, t.not, points, !neg);
  const list = t.or ?? t.and;
  if (!Array.isArray(list)) return neverIn(rd, Object.values(t)[0]?.[0], points, neg);
  const xs = list.map(x => neverIn(rd, x, points, neg)), any = (t.or !== undefined) !== neg;
  return { all: any ? xs.every(x => x.all) : xs.some(x => x.all), bad: xs.flatMap(x => x.bad) };
}
/** An issue said with its place ("chainStops: ..."), a warning's mark kept first. */
const inPlace = at => x => (at ? x.replace(/^(warning: )?/, (m, w) => `${w ?? ""}${at}: `) : x);
/** v0.1.3 (H10): a `when`'s terms that no event of these readers can ever meet: the first for each term; a warning when the term can still hold. */
function neverIssues(when, rds, points) {
  const out = new Set();
  for (const t of Array.isArray(when) ? when : []) {
    if (termIssues(t).length || points.some(pt => termIssues(t, { point: pt }).length)) continue;   // said already
    for (const rd of rds) { const n = neverIn(rd, t, points); if (n.bad.length) out.add(`${n.all ? "" : "warning: "}${rd.at ? `${rd.at}: ` : ""}${n.bad[0]}`); }
  }
  return [...out];
}

/* ------------------------------------------------------------------ the check (2.5, 2.6: ruleIssues) */
const OPEN_KNOWN = { "action:name": "name", "self:effect": "effect", "target:effect": "effect", "user:effect": "effect", "origin:effect": "effect", "target:tag": "tag", "user:tag": "tag", "self:tag": "tag" };
const factsIn = (t, out = []) => { if (typeof t === "string") out.push(t); else if (t && typeof t === "object") { if (t.not !== undefined) factsIn(t.not, out); for (const k of ["or", "and"]) if (Array.isArray(t[k])) t[k].forEach(x => factsIn(x, out)); for (const k of ["atLeast", "atMost", "equals"]) if (Array.isArray(t[k])) out.push(t[k][0]); } return out; };
/** A reading point in words (2.5), for the "split this rule" issue. */
const POINT_WORDS = { R1: "when a roll is built", R2: "when a roll is resolved", D: "when damage is dealt", C: "when a creature goes Down or Bloodied", U1: "when an Action is chosen", U2: "after an Action", T: "at a turn's start or end", N: "at an encounter's start", A: "when it is applied", S: "all the time (the sheet's numbers, limits, senses)", Z: "on a creature inside an area", M: "when a creature moves", F: "at a Forced Movement", V: "at a Save", G: "when an Effect is applied" };
/** v0.1.3 (H10): the facts about the item that has the rule (passives.mjs): which item. */
const HOST_ONLY = { "weapon:is:host": ["weapon", "a weapon's own rule"], "action:chosen:host": ["feature", "a rule of a Feature that chooses on a Rest"] };
/** The issues of one `when` read at these points. */
function whenProblems(when, points, { host = "", known = null, where = "", self = "", trigger = false } = {}) {   // host "": not said, so nothing about it is refused
  const out = [], at = where ? `${where}: ` : "";
  if (when === undefined) return out;
  if (!Array.isArray(when)) return [`${at}its when isn't a list of terms`];
  if (!trigger && JSON.stringify(when).includes("@circle")) out.push(`${at}"@circle" is known only in a Reaction's trigger: what that spell can Counter`);   // v0.1.37
  for (const t of when) {
    const bad = termIssues(t);
    if (bad.length) { out.push(`${at}${bad[0]}`); continue; }
    for (const pt of points) { const b = termIssues(t, { point: pt }); if (b.length) { out.push(`${at}split this rule: ${b[0].replace(/^"(.+)" can't be read here.*$/, `"$1" can't be read ${POINT_WORDS[pt] ?? `at ${pt}`}`)}`); break; } }
    if (host && host !== "effect" && host !== "zone" && [...termSubjects(t)].some(s => HOST_SUBJECTS.includes(s))) out.push(`${at}${JSON.stringify(t)} names its origin, its cause or its aim: a ${host} has none`);
    for (const f of factsIn(t)) if (HOST_ONLY[f] && host && HOST_ONLY[f][0] !== host) out.push(`${at}"${f}" is known only in ${HOST_ONLY[f][1]}`);
    for (const f of factsIn(t)) { const s = valOf(f), tb = parseFact(f)?.family?.values === "condition" ? slugTable("condition") : null; if (tb?.size && s && s !== "any" && !tb.toKey.has(s)) out.push(`warning: ${at}nothing answers to "${s}" (${f})${known?.effect?.has(s) ? `: a Condition you made is read as ${f.replace(":condition:", ":effect:")}` : ""}`); }   // v0.1.3 (H12)
    if (known) for (const f of factsIn(t)) { const fam = famOf(f), k = OPEN_KNOWN[fam]; if (k && known[k] && !known[k].has(valOf(f)) && !(fam === "action:name" && valOf(f) === self)) out.push(`warning: ${at}nothing answers to "${valOf(f)}" (${f})`); }
  }
  // v0.0.771 (P1, C5): a Save can carry its Action (Shake Off's Save is `action:name:shake-off`), so roll:save beside an action term is no issue
  return out;
}
/* v0.1.3 (Effects review C3, H12): the values. A normalizer drops what it doesn't know and puts the first valid value in the place of a wrong one, so a
   typo did something else without a word. What was written is compared with what is read; a key left out, or one with nothing in it, is never an issue. */
const blank = v => v === undefined || v === null || v === false || v === "" || v === 0 || v === "none" || (Array.isArray(v) ? !v.length : isObj(v) && !Object.keys(v).length);
const NEVER_STORED = { drawn: true, exclusiveGroupMax: 1, masteryCount: 1 };   // written as the default, dropped as it is
const OWN_CHECK = ["id", "when", "ignoresDrawbacks"];
const COMMA_LISTS = ["gains", "loses", "options"];
const written = v => (typeof v === "string" ? `"${v}"` : JSON.stringify(v));
const readsAs = (v, n) => { const f = x => String(x).toLowerCase().replace(/\s+/g, "").replace(/(sq\.?|squares?)$/, ""); return f(v) === f(n) || (v === true && !!n) || (n === true && !!v); };
/** A subtype written by its name: its key ("Fire" is "Fi"). */
const keyNamed = (k, v) => { const [key] = ["subtype", "damageSubtype"].includes(k) ? Object.entries(T().subtypes ?? {}).find(([a, l]) => a && String(l).toLowerCase() === String(v).trim().toLowerCase()) ?? [] : []; return key ? `: write "${key}"` : ""; };
/** What was written (w) and isn't read (n: the same, normalized): the issues, each with the place it is in ("extraDamage 2: ..."). */
function writtenIssues(w, n, at = "", skip = []) {
  const out = [], pre = at ? `${at}: ` : "";
  for (const [k, v] of Object.entries(w)) {
    const r = isObj(n) ? n[k] : undefined;
    if (OWN_CHECK.includes(k) || skip.includes(k) || blank(v) && !(v === 0 && typeof r === "number")) continue;
    if (r === undefined) { if (NEVER_STORED[k] !== v && !(k === "amount" && w.how === "halfLevel")) out.push(`${pre}"${k}"${isObj(v) || Array.isArray(v) ? "" : `: ${written(v)}`} isn't read here${keyNamed(k, v)}`); }
    else if (Array.isArray(r)) {
      if (Array.isArray(v) && v.some(isObj)) v.forEach((x, i) => { if (r[i] === undefined) out.push(`${pre}only the first ${r.length} of "${k}" are read`); else if (isObj(x)) out.push(...writtenIssues(x, r[i], `${pre}${k === "inside" ? "row" : k} ${i + 1}`)); });
      else if (!Array.isArray(v) && !COMMA_LISTS.includes(k)) out.push(`${pre}"${k}" is a list, like [${written(v)}]`);
      else for (const x of Array.isArray(v) ? v : String(v).split(",").map(s => s.trim()).filter(Boolean)) if (!r.some(y => readsAs(x, y))) out.push(`${pre}"${k}": ${written(x)} isn't a value here`);
    }
    else if (isObj(v)) out.push(...(isObj(r) || r === true ? writtenIssues(v, r, `${pre}${k}`) : [`${pre}"${k}" isn't read here`]));
    else if (isObj(r)) out.push(`${pre}"${k}": ${written(v)} isn't read here${typeof v === "string" && ["effect", "action", "orEffect"].includes(k) ? `: write { "name": ${written(v)} }` : ""}`);
    else if (!readsAs(v, r)) out.push(`${pre}"${k}": ${written(v)} ${typeof v === "number" && typeof r === "number" ? `is read as ${r}` : `isn't a value here${keyNamed(k, v) || (r === "" ? "" : ` (it is read as ${written(r)})`)}`}`);
  }
  return out;
}
const isFormula = v => typeof v === "string" && !!v.trim() && !isNum(v);
const saysWhy = (k, v, why) => (why ? [`"${k}": ${cantRead(v, why)}`] : []);
const numIssue = (k, v) => (isFormula(v) ? saysWhy(k, v, formulaIssue(v)) : []), dieIssue = (k, v, marks, names) => (isFormula(v) ? saysWhy(k, v, diceIssue(v, marks, names)) : []);
/** The formulas of a rule that can't be read: each counts as 0, or fails the roll. Each is read the way its own reader reads it. */
function formulaIssues(r) {
  const out = [], a = r.amount;
  if (r.ruleType === "stats" && r.stat === "guard" && /d\d/i.test(String(a))) out.push(...dieIssue("amount", a));
  else if (r.ruleType === "stats" && r.stat === "rally") out.push(...(isFormula(a) ? saysWhy("amount", a, formulaIssue(a.replace(/\s*modifier\b/gi, "").replace(/\[mod\]/gi, "signature"))) : []));   // automation.mjs evalStat
  else if (["stats", "actionPoints"].includes(r.ruleType)) out.push(...numIssue("amount", a));
  if (r.ruleType === "aura") out.push(...numIssue("size", r.size));
  if ((r.ruleType === "atMoment" && r.does === "damage") || (r.ruleType === "changesAction" && r.what === "toll" && r.dice)) out.push(...dieIssue("dice", r.dice));
  if (isObj(r.lessDamage)) out.push(...dieIssue("dice", r.lessDamage.dice).map(x => `lessDamage: ${x}`));
  (Array.isArray(r.extraDamage) ? r.extraDamage : []).forEach((d, i) => out.push(...dieIssue("dice", d?.dice, ["mod", "boons", "d"]).map(x => `extraDamage ${i + 1}: ${x}`)));   // bonus.mjs collectBonuses: the marks it fills, on both sides
  return out;
}
/** What a term asks when a rule or a row is off while it holds: [fact], for a flag or a condition under `not`, a number at most or equal to it, any material. */
const offWhile = (t, no = false) => (typeof t === "string" ? (no || famOf(t).endsWith(":material") ? [t] : []) : !isObj(t) ? [] : t.not !== undefined ? offWhile(t.not, !no)
  : t.or || t.and ? (t.or ?? t.and).flatMap(x => offWhile(x, no)) : (t.equals || (no ? t.atLeast : t.atMost) || []).slice(0, 1));
/**
 * v0.1.3: a row that gives its origin an Effect only while the origin lacks what the Effect may bring ("while its origin has no Fire Resistance", and
 * the Effect is Fire Resistance): given, the row stops; taken away, it holds again; the third time it is left off and the GM told (util.mjs givesInTurn).
 * A fact an Effect can't change is no issue
 * (Bloodied, Engaged); an Effect or a condition of another name isn't either. when: the row's own (origin:…), or its Aura's (self:…).
 */
function selfOffIssue(row, when, subject) {
  if (row?.row !== "givesEffect" || !row.alsoOrigin || !Array.isArray(when)) return [];
  const own = slugOf(row.effect?.name ?? "");
  const f = when.flatMap(t => offWhile(t)).find(x => { const m = new RegExp(`^${subject}:(effect|condition|resists|material|guard|negative-effect)(?::(.+))?$`).exec(x); return m && (!["effect", "condition"].includes(m[1]) || m[2] === "any" || m[2] === own); });
  return f ? [`warning: it asks "${f}" and gives its origin ${row.effect?.name || "an Effect"}: if that changes the answer, it is given and taken away in turn, then left off. Leave its origin out, or ask something else`] : [];
}
/** The issues of a row of an Aura or a Zone (list: all its rows; i: its place). at: how it is named ("row 2", or "" where its line shows it); auraWhen: its Aura's `when`. */
function rowIssues(list, i, ctx, at, auraWhen = null) {
  const row = list[i], pre = at ? `${at}: ` : "";
  if (!isObj(row)) return [`${pre}a row is an object`];
  const isHt = x => x?.row === "hazardousTerrain", said = [...selfOffIssue(row, row.when, "origin"), ...selfOffIssue(row, auraWhen, "self")].slice(0, 1).map(x => x.replace(/^warning: /, `warning: ${pre}`));
  // areafx.mjs withRows: an area has one Hazard row, the first that works (a term about who placed it can choose between two; one about the creature can't)
  if (isHt(row) && list.slice(0, i).some(x => isHt(x) && (x.when ?? []).every(aboutTarget))) said.push(`${pre}only the first Hazardous Terrain row works: put this damage in it, or make another ${ctx.zone ? "Zone" : "Aura rule"}`);
  const die = (k, v) => dieIssue(k, v, [], AREA_NAMES).map(x => (diceIssue(v) ? x : `${x}: an area reads @origin. and @target.`));   // v0.1.3 (H10)
  const dice = ["heals", "gainsGuard"].includes(row.row) ? die("amount", row.amount) : (Array.isArray(row.damage) ? row.damage : []).flatMap(d => die("dice", d?.dice));
  return [...writtenIssues(row, normRow(structuredClone(row)), at), ...dice.map(x => `${pre}${x}`), ...said, ...whenProblems(row.when, ["Z"], { ...ctx, host: "zone", where: at }), ...neverIssues(row.when, [ROW_READS], ["Z"]).map(inPlace(at))];
}
/** What a host is called in a message; "" for an Effect. */
const HOST_W = { feature: "Feature", talent: "Talent", action: "Action", weapon: "weapon", armor: "armor", gear: "Gear", folk: "Folk" };
const ONE_SIDE = ["empowered", "lessDamage", "ignoresGuard", "raisesOwnCover", "flanksWithAnyAlly"];   // read on the bearer's own Rolls alone (effects.mjs damageSteps, bonus.mjs, automation.mjs, flanking.mjs)
const ONCE_ROUND = ["boonsAndBanes", "extraDamage", "lessDamage"], SPENDS = ["boonsAndBanes", "empowered", "extraDamage"];   // the parts that keep a "once a round" stamp; those whose use spends a "next Roll only"
/** v0.1.3 (H10, R18): a `rolls` part nobody reads on that side, and a limit no part of the rule counts. */
function rollIssues(r) {
  if (r.ruleType !== "rolls") return [];
  const out = [], mine = ownRolls(r), parts = Object.keys(TYPES.rolls.parts).filter(k => !blank(r[k]) || (k === "empowered" && isObj(r[k]))), ig = isObj(r.ignores) ? Object.keys(r.ignores).filter(k => !blank(r.ignores[k])) : [], said = l => l.map(k => `"${k}"`).join(" and ");
  if (r.whoseRolls === "savesAgainstThem") {   // v0.1.37
    const more = [...parts.filter(k => k !== "boonsAndBanes"), ...["oncePer", "nextRollOnly"].filter(k => r[k])];
    return more.length ? [`on the Saves against their Actions nothing but "boonsAndBanes" is read: not ${said(more)}`] : [];
  }
  if (!mine) for (const k of parts) if (ONE_SIDE.includes(k)) out.push(`"${k}" is read only on the Rolls they make`);
  if (!mine && ig.some(k => !["oneCoverLevel", "flankingBoon"].includes(k))) out.push('ignores: on Rolls against them nothing but "oneCoverLevel" and "flankingBoon" is read');
  if (mine && ig.includes("flankingBoon")) out.push('ignores: "flankingBoon" is read only on Rolls against them');
  const loose = l => parts.filter(k => !l.includes(k));
  if (r.oncePer === "round" && loose(ONCE_ROUND).length) out.push(`${loose(ONCE_ROUND).length < parts.length ? "warning: " : ""}"oncePer" isn't read for ${said(loose(ONCE_ROUND))}`);
  if (r.oneTarget && loose(["extraDamage"]).length) out.push(`warning: "oneTarget" is read for "extraDamage" alone, not ${said(loose(["extraDamage"]))}`);   // v0.1.43
  if (r.nextRollOnly && parts.length && loose(SPENDS).length === parts.length) out.push(`nothing spends "nextRollOnly" with ${said(parts)} alone`);
  if (parts.includes("showsNote") && !namesAttribute(r.when)) out.push('a note is shown on no roll until it names an Attribute: add a term ("roll:attribute:body")');   // effects.mjs notesFor
  return out;
}
/** effects.mjs notesFor (namedSlugs): the Attributes a note is shown on are the ones its `when` names: a term, or one inside an or / and. */
const namesAttribute = when => (Array.isArray(when) ? when : []).some(t => (typeof t === "string" ? /^(?:action:trait|roll:attribute):./.test(t) : isObj(t) && (namesAttribute(t.or) || namesAttribute(t.and))));
const DOES_ALL = new Set(Object.values(MOMENT_PAIRS).flat());
/** v0.1.3 (M7, R15, C19): a moment that never does what its rule says (MOMENT_PAIRS). */
function momentIssues(r) {
  if (r.ruleType === "grants" && r.moment) return ['a grant has no moment: write it as "atMoment", with "does": "givesEffect" (an Effect), "offersAction" (an Action) or "postsMessage"'];   // v0.1.8
  if (r.ruleType !== "atMoment") return [];
  const ok = MOMENT_PAIRS[r.moment] ?? [];
  if (ok.length && DOES_ALL.has(r.does) && !ok.includes(r.does)) return [`nothing happens at ${r.moment} with "${r.does}" (there: ${ok.join(", ")})`];
  return r.anyTarget && !asksEach(r) ? ['"anyTarget" does nothing: no term of its "when" asks about a target'] : [];
}
/**
 * v0.1.3: a rule written right that does nothing where it is (R4, R13, R22, R27, R29, H4), each with what to do instead.
 * Read once, when an Effect is applied (effects.mjs createEffect): an Effect or uses of an Action granted, a Guard.
 */
function idleIssues(r, host, rung = false) {
  const out = [], on = HOST_W[host] ?? "", fromEffect = w => out.push(`${w} from an Effect: put this rule on an Effect the ${on} gives`), when = Array.isArray(r.when) && r.when.length > 0;
  if (r.ruleType === "grants" && !r.moment && (r.effect || (r.action && r.actionAs === "uses"))) {   // v0.1.8: a known Action and a light follow their rule on any host (standing.mjs)
    if (!on) { if (when) out.push("its \"when\" isn't read: the grant is made once, when the Effect is applied"); }
    else if (r.effect) out.push(`with no moment, only an Effect gives an Effect: pick a moment, or write that Effect's rules on this ${on}`);
    else fromEffect("Uses of an Action come");
  }
  if (r.ruleType === "stats" && r.stat === "guard" && on) fromEffect("Guard comes");
  if (r.ruleType === "coreBehavior" && r.behavior === "exhaustedSleep" && on) fromEffect("This behavior comes");   // data.mjs exhaustedNowOf
  if (r.ruleType === "limits" && (r.cantReactToOrigin || !blank(r.movement)) && on) out.push(`a ${on} has no origin: put this rule on an Effect the ${on} gives`);
  if (r.ruleType === "stats" && r.stat === "defense" && r.countsAs === "setTo") out.push("a Defense can't be set to a number, only raised or lowered: use \"bonus\" or \"increase\"");   // v0.1.5: defense.mjs ruleParts
  if (r.ruleType === "stats" && isFormula(r.amount)) {
    if (r.stat === "attributes" && !formulaIssue(r.amount) && !resolve(r.amount, { value: 2 }, { missing: "fail" }).ok) out.push(`"amount": "${r.amount}" can't be read here: an Attribute's change is a number or @value`);   // attrmods.mjs
    if (r.stat === "overcastRank" && !formulaIssue(r.amount)) out.push(`"amount": "${r.amount}" can't be read here: a change of Overcast Affinity is a number`);   // rulequery.mjs overcastRanks
  }
  if (r.ruleType === "actionPoints" && r.how === "losesNow") { if (on) fromEffect("AP lost now come"); else if (when) out.push("its \"when\" isn't read: the AP are lost once, when the Effect is applied"); }   // conditions.mjs dazeOnApply
  out.push(...rollIssues(r), ...momentIssues(r));
  if (r.ruleType === "changesAction" && ["apCost", "actionText"].includes(r.what) && !when && !rung) out.push("it changes no Action until it says which: add a term (\"action:name:charge\", \"action:trait:spell\")");   // hooks.mjs effectiveAp: never every Action; an Escalation Passive's rule has its rung for a term (passives.mjs)
  if (r.ruleType === "changesAction" && r.what === "actionLine" && Number(r.extraDice) > 0 && r.cardLine !== "strainedBefore") out.push(`"extraDice" works only on the line for a target ${TARGET_STATES.strainedBefore}`);   // actions.mjs strainedExtraD
  return out;
}
/**
 * The issues of a rule, [] when it has none (2.5, 2.6): an unknown type, a missing head, a key its type doesn't have, an invalid term, a term one of
 * its parts can't read at its point ("split this rule"), a `when` that can never hold, a term naming its origin on a passive host, a slug nothing
 * answers to (a warning: "warning: …"). ctx: host (the item type: effect, feature, action...), known ({ name, effect, tag }: Sets of slugs), rung (the
 * item is an Escalation Passive: each of its rules is read with its rung for a term).
 */
export function ruleIssues(rIn, ctx = {}) {
  const out = [];
  if (!isObj(rIn)) return ["a rule is an object"];
  const t = TYPES[rIn.ruleType];
  if (!t) return [`"${rIn.ruleType}" isn't a rule type`];
  const heads = t.heads ?? [];
  if (rIn.ruleType === "grants") { if (!rIn.effect && !rIn.action && !rIn.moment) out.push("its head (effect or action) isn't written"); }
  else for (const h of heads) if (rIn[h] === undefined) out.push(`its head ${h} isn't written`);
  if (rIn.ruleType === "grants" && rIn.action && rIn.actionAs === undefined) out.push("its actionAs isn't written");
  if ((rIn.stat === "defense" || rIn.stat === "speed") && rIn.ruleType === "stats" && rIn.countsAs === undefined) out.push("its countsAs isn't written");
  if (rIn.ruleType === "stats" && rIn.stat !== "immunity" && rIn.stat !== "frequencyUses" && rIn.stat !== "attributes" && rIn.stat !== "material" && rIn.stat !== "coverGiven" && rIn.amount === undefined) out.push("its amount isn't written");
  const allowed = new Set(["id", "ruleType", "when", ...heads, ...Object.keys(t.parts), ...Object.keys(t.keys)]);
  for (const k of Object.keys(rIn)) if (!allowed.has(k)) out.push(`"${k}" isn't a key of ${rIn.ruleType}`);
  out.push(...writtenIssues(rIn, normRule(rIn), "", ["inside", ...Object.keys(rIn).filter(k => !allowed.has(k))]), ...formulaIssues(rIn), ...idleIssues(rIn, ctx.host, !!ctx.rung));   // v0.1.3 (C3, H12, R4)
  if (rIn.ruleType === "senses" && !blank(rIn.givesSense?.needs) && !(rIn.givesSense.needs in SENSE_NEEDS)) out.push(`givesSense: "needs": ${written(rIn.givesSense.needs)} isn't a value here (${Object.keys(SENSE_NEEDS).join(", ")}): it perceives nothing`);
  if (Array.isArray(rIn.when) && !rIn.when.length) out.push("an empty when is never stored");
  if (rIn.ruleType === "limits" && rIn.ignoresDrawbacks !== undefined) {   // v0.0.772 (P2, X1)
    if (!Array.isArray(rIn.ignoresDrawbacks) || !rIn.ignoresDrawbacks.length) out.push("its ignoresDrawbacks isn't a list of drawbacks");
    else for (const k of rIn.ignoresDrawbacks) if (!(k in (T().armorDrawbacks ?? {}))) out.push(`"${k}" isn't an armor drawback (${Object.keys(T().armorDrawbacks ?? {}).join(", ")})`);
  }
  // v0.0.771 (stage 7b): a moment that names who does it is the bearer's own only when the rule says so (no hidden default; its readers run on the bearer's)
  if (rIn.ruleType === "atMoment" && rIn.moment === "actionRoll" && rIn.does === "givesEffect" && !(rIn.when ?? []).includes?.("user:is:self")) out.push('an Effect given at actionRoll is after the bearer\'s own roll: its when says "user:is:self"');
  if (asksWhose(rIn)) out.push(`at ${rIn.moment} its when says whose: "user:is:self" (the bearer's own; at damage, "target:is:self": the damage they take)`);   // v0.0.887
  // v0.1.3 (M6): "once" is kept after an Action and at a roll (automation.mjs onceOk); a rise of the Escalation is once an encounter by itself
  if (rIn.ruleType === "atMoment" && rIn.oncePer && !countsOnce(rIn) && !(rIn.does === "raisesEscalation" && rIn.oncePer === "encounter")) out.push(`nothing reads "once" at ${rIn.moment}`);
  // v0.1.3 (M4): what another creature gains is put on with a value, never raised in place (effects.mjs applyEffects)
  if (rIn.ruleType === "atMoment" && (rIn.moment === "damage" || rIn.givesTo === "target") && rIn.effectValue?.how === "raiseBy") out.push("nothing raises the value another creature has: its effectValue says raiseTo, not raiseBy");
  // v0.1.13 (the Effects review, question 25; Lucas: "Yes"): a rule on an Action is read for that Action alone (rulequery.mjs), so "only with" another never holds. ctx.self: its slug
  if (ctx.host === "action" && ctx.self) for (const t of Array.isArray(rIn.when) ? rIn.when : []) {
    const l = (isObj(t) && Array.isArray(t.or) ? t.or : [t]).filter(x => typeof x === "string");
    if (l.length && l.every(x => famOf(x) === "action:name" && valOf(x) !== ctx.self)) out.push(`warning: it is on an Action and read only for that Action, never for ${l.map(x => `${nameW(valOf(x))} ("${x}")`).join(" or ")}`);
  }
  const pts = [...new Set(rulePoints(rIn).map(x => x.point).filter(Boolean))];
  out.push(...whenProblems(rIn.when, pts, ctx), ...neverIssues(rIn.when, readersOf(rIn), pts));
  if (rIn.ruleType === "aura") (Array.isArray(rIn.inside) ? rIn.inside : []).forEach((_, i, all) => out.push(...rowIssues(all, i, ctx, `row ${i + 1}`, rIn.when)));
  return out;
}
/**
 * The issues of a whole item, each with the place it is about: [{ at, text }]. at: "rule:0" (its place in rules[]), "trigger", "chain", "area" (an
 * Area's `when`), "heldDamage", "heldAction", "heldEffects", "ends" or "ends:theyRoll" (one ending), "again" (if it's applied again), "zone" or
 * "zone:2" (one row). v0.1.3: the sheet shows each where it is (fxsheet.mjs, fxreaction.mjs); itemIssues says them as text.
 */
export function itemIssueList(sys, ctx = {}) {
  ctx = { ...ctx, rung: ctx.rung ?? !!sys?.escalationPassive };
  const out = [], add = (at, list) => { for (const text of list) out.push({ at, text }); };
  (Array.isArray(sys?.rules) ? sys.rules : []).forEach((r, i) => add(`rule:${i}`, ruleIssues(r, ctx)));
  if (ctx.host === "gear" && sys?.rules?.length && !sys.use) add("rule:0", ['gear gives nothing while it is only carried: say if it is worn or held ("use")']);   // v0.1.5: config.mjs gearInUse
  // v0.0.771 (stage 7b): a Reaction's trigger ({ moment, when }), who it is used on, what it does to the damage it holds
  if (isObj(sys?.trigger) && Object.keys(sys.trigger).length) {
    add("trigger", triggerIssues(sys.trigger, { kind: sys.reactionKind === "interrupt" ? "interrupt" : "trigger", host: ctx.host ?? "action", known: ctx.known ?? null, auto: !(sys.reaction || sys.reactionUse) }));
    // v0.0.887: a trigger on an Action that is no Reaction is a Feature that goes off by itself (moment.mjs isAutoFeature), after the event
    if (!(sys.reaction || sys.reactionUse) && sys.reactionKind === "interrupt") add("trigger", ["a Feature that goes off by itself comes after the event: it can't be an Interrupt"]);
    if (sys.reactsTo !== undefined && !REACTS_TO[sys.reactsTo]) add("trigger", [`"reactsTo": "${sys.reactsTo}" isn't a value here`]);
  }
  add("chain", chainIssues(sys, { host: ctx.host ?? "action" }));   // v0.0.783 ([Chain])
  add("area", areaWhenIssues(sys, { host: ctx.host ?? "action" }));   // v0.0.891 (Censer Smoke)
  if (sys?.heldDamage && !HELD_DAMAGE[sys.heldDamage]) add("heldDamage", [`"heldDamage": "${sys.heldDamage}" isn't a value here`]);
  // v0.1.32: a number the damage is lowered by: read on an Interrupt at the damage alone (moment.mjs heldLessOf)
  if (sys?.heldLess) {
    if (!(Number.isInteger(sys.heldLess) && sys.heldLess > 0)) add("heldLess", [`"heldLess": ${JSON.stringify(sys.heldLess)} isn't a whole number above 0`]);
    else if (!(sys.reaction || sys.reactionUse) || sys.reactionKind !== "interrupt" || !(sys.trigger?.moment === "damage" || sys.takesTarget)) add("heldLess", ["only an Interrupt at the damage, or one that takes the target's place, lowers it"]);
  }
  // v0.1.34: who takes the target's place, what a creature kept up is given, a stretch's own cut
  if (sys?.vs === "action" && sys.trigger?.moment && !["actionUse", "actionRoll"].includes(sys.trigger.moment)) add("vs", ["its trigger answers no Action, so there is no Action DC to roll against: 13"]);   // v0.1.37
  if (sys?.takesTarget && (!(sys.reaction || sys.reactionUse) || sys.reactionKind !== "interrupt" || sys.trigger?.moment !== "actionUse" || sys.reactsTo !== "target")) add("takesTarget", ["only an Interrupt at an Action's use, used on the creature it is done to, takes that creature's place"]);
  if ((sys?.overcast?.stretches ?? []).some(x => x?.heldLess > 0) && !(sys.heldLess > 0)) add("heldLess", ["a stretch has a damage cut and the card has none to change"]);
  // v0.1.47 (action:stretch): the card has that stretch, the rule says which card it means, and it is something a cancelled stretch takes back (actions.mjs)
  (Array.isArray(sys?.rules) ? sys.rules : []).forEach((r, i) => {
    const w = Array.isArray(r?.when) ? r.when : [], asked = askedStretches(w);
    if (!asked.length) return;
    if (r.whoseRolls === "againstThem") add(`rule:${i}`, ['"action:stretch" is for the rules of who uses the card: the roll window doesn\'t read a target\'s again when a stretch is chosen']);
    if (!w.some(t => typeof t === "string" && famOf(t) === "action:name")) add(`rule:${i}`, ['"action:stretch" is a number on one card: its when says which ("action:name:...")']);
    else if (ctx.host === "action") for (const n of asked) if (!sys.overcast?.stretches?.[Number(n) - 1]) add(`rule:${i}`, [`the card has no Overcast stretch ${n}`]);
    if (isObj(r.ignores) && [...(sys.traits ?? [])].includes("save")) add(`rule:${i}`, ["a [Save] Action's Cover isn't read with its stretches"]);
    const more = [...["empowered", "flanksWithAnyAlly", "showsNote"].filter(k => !blank(r[k])), ...Object.keys(isObj(r.ignores) ? r.ignores : {}).filter(k => !blank(r.ignores[k]) && !["lowCover", "mediumCover", "highCover", "oneCoverLevel"].includes(k))];
    if (more.length) add(`rule:${i}`, [`warning: cancelling the stretch doesn't take back ${more.map(k => `"${k}"`).join(" and ")} once the roll window is closed`]);
  });
  for (const [i, text] of [...chipWhenIssues(sys), ...fxEntryIssues(sys)]) add(`version:${i}`, [text]);
  if (Object.values(isObj(sys?.heldAction) ? sys.heldAction : {}).some(Boolean) && (sys.versions ?? []).length && sys.versions.every(v => v?.noTiers && !(v.fx?.all ?? []).length && !/@(?:Use|Effect)\[/.test(`${v.effects ?? ""} ${v.after ?? ""}`))) add("heldAction", ["the card has no roll and gives no attack, so none of its Tiers comes"]);
  for (const [k, v] of Object.entries(isObj(sys?.heldAction) ? sys.heldAction : {})) {   // v0.1.42 (Eclipse; Not One Step)
    if (!v) continue;
    const m = sys.trigger?.moment;
    if (!["t1", "t2", "t3"].includes(k) || !HELD_ACTION[v]) add("heldAction", [`"heldAction.${k}": "${v}" isn't a value here`]);
    else if (!(sys.reaction || sys.reactionUse) || !HELD_ACTION_AT.includes(m)) add("heldAction", ["only a Reaction at a movement, or one before an Action is used, does something to it"]);
    else if (m === "actionUse" && sys.reactionKind !== "interrupt") add("heldAction", ["the Action was already used when a Trigger comes: only an Interrupt stops it or its stretches"]);
    else if (v === "cancelStretches" && m !== "actionUse") add("heldAction", ["a movement has no Overcast stretches to cancel"]);
  }
  if (sys?.heldEffects && !HELD_EFFECTS[sys.heldEffects]) add("heldEffects", [`"heldEffects": "${sys.heldEffects}" isn't a value here`]);
  // v0.1.15: a Version's price in an Effect (price.mjs); two Versions of one AP can't be told apart without a Mode
  (Array.isArray(sys?.versions) ? sys.versions : []).forEach((v, i, all) => {
    // v0.1.16: with one Mode named, the Modes are what is offered (split.mjs artModes): a Version without one can't be chosen
    if (!v?.mode && all.some(o => o?.mode && !["weapon", "power"].includes(o.mode))) return add(`version:${i}`, ['another Version has a Mode and this one has none: it can\'t be chosen. Give it a "mode" (its name)']);
    const s = v?.spends ?? {}, named = !!(String(s.name ?? "").trim() || String(s.uuid ?? "").trim()), n = Number(s.amount) || 0;
    // v0.1.37: X, the part of the price its user chooses (price.mjs xOf), and where it is given as a value (actions.mjs: with the use, or with a Tier that deals no damage)
    if (v?.chooseX && !(Number(v.surge) > 0) && !(n > 0 && named)) add(`version:${i}`, ['"chooseX" has nothing to choose: write the least Surge, or the least of the Effect it spends']);
    else if (v?.chooseX && ([1, 2, 3].some(t => v[`t${t}`]?.length && v.fx?.[`t${t}`]?.length) || ([...(sys.traits ?? [])].includes("save") && !v.noTiers && v.fx?.all?.length))) add(`version:${i}`, ["X isn't given to an Effect that waits for the damage or a Save: apply it with the use"]);
    if (n > 0 && !named) add(`version:${i}`, ['"spends" has an amount and no Effect']);
    if (named && !(n > 0)) add(`version:${i}`, ['"spends" names an Effect and no amount: it costs nothing']);
    if (n > 0 && named && all.some((o, j) => j !== i && (Number(o?.ap) || 0) === (Number(v.ap) || 0) && (!o?.mode || !v.mode || o.mode === v.mode))) add(`version:${i}`, [`two Versions cost ${Number(v.ap) || 0} AP: give each a "mode" (its name), or only the first is ever used`]);
  });
  const e = isObj(sys?.ends) ? sys.ends : {}, en = normEnds(e);
  const onMap = sys?.where === "onMap", able = (onMap ? ZONE_ENDS_LIST : ENDS_LIST).map(([k]) => k);
  for (const [k, v] of Object.entries(e)) {
    if (en[k] !== undefined && !able.includes(k)) { add(`ends:${k}`, [onMap ? "nothing ends an Effect on the map this way: no creature has it" : "only an Effect on the map ends this way"]); continue; }   // v0.1.3 (M7)
    add(`ends:${k}`, isObj(v) && en[k] ? writtenIssues(v, en[k]) : writtenIssues({ [k]: v }, en));   // v0.1.3 (C3)
    if (ENDS_WHEN[k] && isObj(v)) add(`ends:${k}`, [...whenProblems(v.when, [ENDS_WHEN[k]], ctx), ...neverIssues(v.when, readersAt(`ends.${k}`), [ENDS_WHEN[k]])]);
  }
  if (isObj(sys?.ifAppliedAgain)) add("again", writtenIssues(sys.ifAppliedAgain, normIfAppliedAgain(sys.ifAppliedAgain)));
  if (isObj(sys?.zone)) {
    if (onMap && en.duration?.until === "sleep") add("ends:duration", ["an Effect on the map can't last until a Sleep: no creature has it"]);
    add("zone", [...writtenIssues(sys.zone, normZone(sys.zone), "", ["inside"]), ...numIssue("size", sys.zone.size)]);
    (Array.isArray(sys.zone.inside) ? sys.zone.inside : []).forEach((_, i, all) => add(`zone:${i}`, rowIssues(all, i, { ...ctx, zone: true }, "")));
  }
  return out;
}
/** The same as text, each issue after the place it is about ("rule 2: ...", "ending theyRoll: ...", "zone row 1: ..."). */
export const itemIssues = (sys, ctx = {}) => itemIssueList(sys, ctx).map(({ at, text }) => {
  const [k, n] = at.split(":");
  return `${n === undefined ? (k === "again" ? "if it's applied again" : k) : k === "ends" ? `ending ${n}` : `${k === "rule" ? "rule" : k === "version" ? "Version" : "zone row"} ${Number(n) + 1}`}: ${text}`;
});

/* ------------------------------------------------------------------ the hover card */
/** A rule that does nothing yet (a new one): left out of the hover card. */
export function isEmptyRule(rIn) {
  const r = normRule(rIn);
  return !!TYPES[r.ruleType]?.isEmpty(r);
}
/** The hover card's text, built from the rules and Ends (plain, no colors). ctx: originName, aimName, names, host. */
export function hoverCardText(rulesIn, endsIn, ctx = {}) {
  const body = (rulesIn ?? []).map(normRule).filter(r => !isEmptyRule(r)).map(r => plainText(sentence(r, ctx))).filter(Boolean).join(" ");
  return `${body}${body ? " " : ""}${endsSentence(endsIn, ctx)}`.trim();
}

/* ------------------------------------------------------------------ the Movement limit */
/** The Movement limit (move.mjs): does a willing move from `before` to `after` squares away from the origin break it? */
export const moveLimitBreaks = (dir, before, after) => (dir === "awayFromOrigin" ? after > before : after < before);

/* ------------------------------------------------------------------ named bonuses (the book's Stacking) */
/**
 * v0.0.778 (the new Stacking; book, Chapter 2: "Different effects add up", "Named bonuses add up to 2", "At most 4 on one value"): the total of a
 * value's bonuses and penalties, { name, n } each ("" = unnamed), after the same effect was skipped (rulequery.mjs sameOnce). Unnamed ones all add;
 * bonuses of one name add up to +2 at most, its penalties to -2 at most (each side apart); the whole is at most `cap` (4) either way, but the ones
 * named Item, which add outside it (v0.0.938; book, "Item bonuses [...] don't count in the 4"). Returns
 * { total, cut: [{ name, n }] }: what a limit took ("limit of 2 (Support)", "at most 4"), so a breakdown's parts still add up to the total.
 */
export function bonusTotal(list = [], cap = 4) {
  const sums = new Map(), cut = [];
  let raw = 0;
  for (const b of list) {
    const n = Math.trunc(Number(b.n)) || 0;
    if (!n) continue;
    raw += n;
    if (b.name) { const k = `${b.name}|${n > 0 ? "+" : "-"}`; sums.set(k, (sums.get(k) ?? 0) + n); }
  }
  let total = raw, items = 0;
  for (const [k, n] of sums) {
    const [name] = k.split("|"), over = n > 2 ? n - 2 : n < -2 ? n + 2 : 0;
    if (over) { total -= over; cut.push({ name: `limit of 2 (${BB_NAMES[name] ?? name})`, n: -over }); }
    if (name === "item") items += n - over;
  }
  const rest = total - items;
  if (Math.abs(rest) > cap) { const c = rest > 0 ? cap - rest : -cap - rest; total += c; cut.push({ name: `at most ${cap}`, n: c }); }
  return { total, cut };
}
