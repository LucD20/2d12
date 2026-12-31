// v0.0.746 (the Effect redesign, stage 2: the fact engine; foundry/mockups/fx-redesign/final-spec.md 2.3 to 2.7 and section 3).
// Pure: no Foundry here (the tests load it). Imported by fxrules.mjs (the words and the check) and rulequery.mjs (the fact builders); it imports no reader.
//   - the slug table: each family's slug (the book's name, kebab-case) to the config's key and back, built from the config's labels;
//   - the fact registry: every family of section 3 with its type, subjects, class, points and words;
//   - the grammar check of a term (valid, or invalid with its issue);
//   - the three-answer test (holds, fails, unknown) with its miss (the term, its class, its words), over a FactSet built by one point.
import { TWOD12 } from "./config.mjs";
import { BASIC_ACTIONS } from "./basic-data.mjs";
import { numberWords, formulaIssue, cantRead, TERM_NAMES } from "./formula.mjs";

/* ------------------------------------------------------------------ slugs */
/** The slug of a name: lowercase, every run of other characters one "-" ("Two-handed" -> "two-handed", "Break Free" -> "break-free"). */
export const slugOf = s => String(s ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const noBracket = s => String(s ?? "").replace(/\s*\[[^\]]*\]\s*/g, " ").trim();
const statusNames = () => Object.fromEntries((globalThis.CONFIG?.statusEffects ?? []).filter(s => s?.id).map(s => [s.id, s.name && !/^[A-Z_]+\./.test(s.name) ? s.name : s.id]));
/** Each family's keys and labels, read from the config (never written by hand). */
const FAMILY_SOURCES = {
  trait: () => TWOD12.actionTraits ?? {},
  path: () => TWOD12.paths ?? {},
  school: () => TWOD12.schools ?? {},
  affinity: () => ({ ...(TWOD12.paths ?? {}), ...(TWOD12.schools ?? {}) }),   // v0.1.63: a Path or a School (no slug is both)
  property: () => TWOD12.weaponTraits ?? {},
  name: () => Object.fromEntries(Object.entries(BASIC_ACTIONS).map(([k, v]) => [k, v.name])),
  frequency: () => Object.fromEntries(Object.entries(TWOD12.frequencies ?? {}).filter(([k]) => k && k !== "none")),
  skill: () => Object.fromEntries(Object.entries(TWOD12.skills ?? {}).map(([k, v]) => [k, v?.label ?? k])),
  attribute: () => TWOD12.attributes ?? {},
  pool: () => Object.fromEntries(Object.entries(TWOD12.pools ?? {}).filter(([k]) => k).map(([k, v]) => [k, noBracket(v)])),
  subtype: () => Object.fromEntries(Object.entries(TWOD12.subtypes ?? {}).filter(([k]) => k)),
  condition: statusNames,
  mark: () => ({ "": "marked", judge: "judge", bound: "bound" }),   // mark.mjs: the plain mark (kind "") is `marked` (2.3 rule 5)
  // v0.0.788 (Lucas, "Approve all": Living Stone's "wearing no Heavy armor"): the worn armor's category, its config.mjs armorCategories key as the slug
  armor: () => Object.fromEntries(Object.keys(TWOD12.armorCategories ?? {}).map(k => [k, k.charAt(0).toUpperCase() + k.slice(1)])),
  // v0.0.851 (book, Chapter 15, Armor Materials; Chapter 14, Natural Armor): the material a creature wears or counts as wearing; "none" without one
  material: () => ({ ...(TWOD12.armorMaterials ?? {}), none: "None" })
};
export const SLUG_FAMILIES = Object.keys(FAMILY_SOURCES);
const tables = new Map();
/** A family's table: { toSlug: Map key->slug, toKey: Map slug->key, label: Map slug->label }. Built once a session (conditions: once CONFIG has them). */
export function slugTable(family) {
  const src = FAMILY_SOURCES[family];
  if (!src) return null;
  const entries = Object.entries(src());
  const t = tables.get(family);
  if (t && t.size === entries.length) return t;
  const out = { size: entries.length, toSlug: new Map(), toKey: new Map(), label: new Map() };
  for (const [k, label] of entries) {
    const s = slugOf(label) || slugOf(k);
    out.toSlug.set(k, s); out.label.set(s, String(label));
    if (!out.toKey.has(s)) out.toKey.set(s, k);
  }
  tables.set(family, out);
  return out;
}
/** A config key to its slug ("safeMovement" -> "evade", "Fi" -> "fire"); an unknown key: its own slug. */
export const toSlug = (family, key) => slugTable(family)?.toSlug.get(key) ?? slugOf(key);
/**
 * v0.0.771 (P1, C8 + C9; book, Chapter 2: "A renamed Action keeps its original name for these rules"): the slug a rule names an Action item by
 * (`action:name:<slug>`): its Basic Action's key first ("safeMovement" -> "evade"), else its slug field (system.slug: the original name, kept when
 * the item is renamed), else its name. Every roll, use and chip of an item reads it.
 */
export const actionSlugOf = item => {
  const basic = item?.getFlag?.("twod12", "basic") ?? item?.flags?.twod12?.basic ?? "";
  return basic ? toSlug("name", basic) : slugOf(item?.system?.slug || item?.name || "");
};
/** A slug back to the config's key, or "" when the family has none. */
export const toKey = (family, slug) => slugTable(family)?.toKey.get(slug) ?? "";
/** The book's name of a slug ("two-handed" -> "Two-handed"); an unknown slug: its words capitalized. */
/** v0.1.13: names a slug alone can't give back ("Living Stone (Earth Gate)"), by slug: twod12.mjs fills it from the compendiums and the world. */
const NAMES = new Map();
export const noteNames = names => { for (const n of names) if (/[^\w ]/.test(n ?? "")) NAMES.set(slugOf(n), n); };
export const slugLabel = (family, slug) => slugTable(family)?.label.get(slug) ?? NAMES.get(slug) ?? String(slug ?? "").split("-").map(w => (w ? w[0].toUpperCase() + w.slice(1) : w)).join(" ").replace(/ S(?= |$)/g, "'s");   // v0.0.971: "raven-s-beak" is Raven's Beak

/* ------------------------------------------------------------------ subjects, points, the registry */
export const SUBJECTS = ["self", "target", "user", "origin", "action", "source", "roll", "weapon", "damage", "cause", "applied"];   // v0.0.772: applied, the Effect being put on
export const CREATURES = new Set(["self", "target", "user", "origin"]);
export const ROLES = ["self", "origin", "target", "user", "aim"];
/** What only an applied Effect (or a placed Zone) has: its origin, what caused it, the creature it is aimed at. */
export const HOST_SUBJECTS = ["origin", "cause", "aim"];
/** The reading points (2.5) and the subjects each can fill (2.4). A row (Z) has no `self`. */
export const POINTS = {
  R1: ["self", "target", "user", "action", "source", "roll", "weapon", ...HOST_SUBJECTS],
  R2: ["self", "target", "user", "action", "source", "roll", "weapon", ...HOST_SUBJECTS],
  D: ["self", "target", "user", "source", "damage", ...HOST_SUBJECTS],
  C: ["self", "target", "user", "source", "damage", ...HOST_SUBJECTS],
  U1: ["self", "user", "action", "weapon", ...HOST_SUBJECTS],
  U2: ["self", "user", "target", "action", "weapon", ...HOST_SUBJECTS],   // v0.0.770 (stage 7): an Action's use names its targets (Shield Wall)
  T: ["self", "user", ...HOST_SUBJECTS], N: ["self", ...HOST_SUBJECTS], S: ["self", ...HOST_SUBJECTS], A: ["self", ...HOST_SUBJECTS],   // v0.0.770: a turn names whose it is
  Z: ["target", ...HOST_SUBJECTS],
  // v0.0.770 (stage 7, the moments: fxrules.mjs MOMENT_LIST): a movement or the square it enters (M), a Forced Movement (F), a Save (V), an Effect
  // being applied (G)
  M: ["self", "user", ...HOST_SUBJECTS], F: ["self", "user", "target", "source", ...HOST_SUBJECTS], V: ["self", "user", "target", "source", ...HOST_SUBJECTS],
  G: ["self", "user", "target", "source", "applied", ...HOST_SUBJECTS]   // v0.0.772 (stage 7c): the Effect being put on (applied)
};
/** v0.0.770: the points of the moments that name another creature (a Reaction's trigger reads its R facts there). */
const MOMENT_PTS = ["T", "U2", "R2", "D", "C", "M", "F", "V", "G"];
export const CLASS_ORDER = ["now", "roll", "target"];
const classOfSubject = s => (s === "self" || s === "origin" || s === "cause" ? "now" : s === "target" || s === "user" || s === "aim" ? "target" : "roll");

const cap = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const who = s => ({ self: "they", target: "the target", user: "the creature", origin: "its origin" }[s] ?? s);
const a = w => (/^[AEIOU]/i.test(w) ? "an" : "a");
/* v0.1.3 (C17): a number family says its comparison and its not: "within 3 squares", "3 or more squares away", "less than 3 squares away" (each said
   "at most" or "at least" whichever was meant, and a not said "not 3 or more"). n: a number, or a formula's words ("their Level"). */
const inWords = n => /[a-z]/i.test(n);
/** "3 AP or more", "3 AP"; its not: "less than 3 AP" (an exact number's not is the family's to say). */
const cmpW = (op, n, unit, yes = true) => (yes ? `${n}${unit}${op === "atLeast" ? " or more" : op === "atMost" ? " or less" : ""}` : `${op === "atLeast" ? "less" : "more"} than ${n}${unit}`);
/** "of Circle 2 or lower", "of Circle 3", "whose Circle is the value or lower". */
const circleW = (op, n) => (op === "atMost" && /^what this spell can try to Counter/.test(n) ? "whose Circle this spell can try to Counter" : (inWords(n) ? "whose Circle is " : "of Circle ") + `${n}${op === "atLeast" ? " or higher" : op === "atMost" ? " or lower" : ""}`);
/** "Tier 2 or higher", "Tier 3", "Tier 1": there are three. */
const tierW = (op, n) => `Tier ${n}${op === "atLeast" && !(Number(n) >= 3) ? " or higher" : op === "atMost" && !(Number(n) <= 1) ? " or lower" : ""}`;
/** A distance from them: "adjacent to them", "within 3 squares", "5 or more squares away", "within their Reach"; its not. */
export function distanceW(op, n, yes = true) {
  const next = Number(n) === 1, sq = /Reach$/.test(n) ? n : inWords(n) ? `${n} in squares` : next ? "1 square" : `${n} squares`;
  if (op === "atMost") return yes ? (next ? "adjacent to them" : `within ${sq}`) : next ? "not adjacent to them" : `farther than ${sq}`;
  if (op === "atLeast") return /Reach$/.test(n) ? (yes ? `outside ${n}` : `within ${n}`) : yes ? (inWords(n) ? `${sq} or more away` : `${n} or more squares away`) : `less than ${sq} away`;
  return `${yes ? "exactly" : "not exactly"} ${sq} away`;
}
/** v0.0.863: a Guard comparison's words ("against a target with Guard", "while they have 3 Guard or more"); its not: "less than 3 Guard" (v0.1.3). */
function guardW(X, op, n, yes) {
  const some = op === "atLeast" && Number(n) === 1, none = op === "atMost" && Number(n) === 0 && !inWords(n), of = inWords(n);
  if (op === "equals" && !yes) return X === "target" ? `against a target without exactly ${of ? `${n} in Guard` : `${n} Guard`}` : `while ${who(X)} ${X === "self" ? "don't" : "doesn't"} have exactly ${of ? `${n} in Guard` : `${n} Guard`}`;
  const what = some || none ? (yes === some ? "Guard" : "no Guard") : of ? `Guard of ${cmpW(op, n, "", yes)}` : cmpW(op, n, " Guard", yes);
  return X === "target" ? `against a target with ${what}` : `while ${who(X)} ${X === "self" ? "have" : "has"} ${what}`;
}
const theirs = s => ({ self: "they're", target: "the target is", user: "the creature is", origin: "its origin is" }[s] ?? `${s} is`);
const isnt = s => ({ self: "they aren't", target: "the target isn't", user: "the creature isn't", origin: "its origin isn't" }[s] ?? `${s} isn't`);
const W = (clause, not) => ({ clause, not });
const ROLE_W = { self: "them", origin: "the origin", target: "the target", user: "the creature", aim: "the creature it is aimed at" };
/** A role's words, its creature's name when the reader knows it (v0.0.749: names { origin: "Nari", aim: "Goblin A" }). */
const roleW = (v, nm) => nm?.[v] || ROLE_W[v];
/**
 * The fact registry (section 3 as data). One entry a family `subject:property`; X families are written once for each creature they allow.
 * type: flag | number | relation; values: the slug family of its third part (null: a bare flag; "open": any slug; "roles": a role); any: it takes the value "any" too, and its words in the editor;
 * points: where it can be read (null: wherever its subjects exist); class: forced (else by its subjects); marks: S W E R; words: clause and not.
 */
const R = [];
const fam = (subject, property, o) => R.push({ subject, property, key: `${subject}:${property}`, type: "flag", values: null, points: null, marks: "", ...o });
for (const X of ["self", "target", "user", "origin"]) {
  // v0.0.749 (stage 4, section 3's words): a target's state is said of the target ("against a Bloodied target")
  const st = w => (X === "target" ? W(() => `against ${a(w)} ${w} target`, () => `against a target that isn't ${w}`) : W(() => `while ${theirs(X)} ${w}`, () => `while ${isnt(X)} ${w}`));
  fam(X, "bloodied", { marks: X === "self" ? "S" : "E", words: st("Bloodied") });
  fam(X, "strained", { marks: "E", words: st("Strained") });
  // v0.0.863 (Lucas, 2026-12-18, "Build E1 to E3"; Feed on Misery: "a creature that already has a condition"): the value "any" is any of Chapter 8's
  // conditions (an applied Effect whose source is a Condition: rulequery.mjs creatureView)
  const anyC = yes => (X === "target" ? `against a target with ${yes ? "a" : "no"} condition` : `while ${who(X)} ${X === "self" ? "have" : "has"} ${yes ? "a" : "no"} condition`);
  fam(X, "condition", { values: "condition", any: "Any condition", numeric: true, marks: "E", words: W(v => (v === "any" ? anyC(true) : `while ${theirs(X)} ${slugLabel("condition", v)}`), v => (v === "any" ? anyC(false) : `while ${isnt(X)} ${slugLabel("condition", v)}`)) });
  // v0.0.939 (Lucas, 2026-12-23, "Build the extensions"; book, Chapter 2, Negative Effects; Feed on Misery): an ongoing negative effect: a Condition but
  // Empowered and Quickened, or an Effect marked negative (rulequery.mjs isNegative)
  // v0.1.40 (Lucas, 2026-12-31; Feed on Misery: "from one of your [Witch] Actions"): "any", or a trait: one that an Action of the rule's own creature with
  // that trait gave (its cause: givenBy below)
  const negW = yes => v => `${X === "target" ? "against a target with" : `while ${who(X)} ${X === "self" ? "have" : "has"}`} ${yes ? "a" : "no"} negative effect${v === "any" ? "" : ` from one of their ${X === "self" ? "own " : ""}[${slugLabel("trait", v)}] Actions`}`;
  fam(X, "negative-effect", { values: "trait", any: "Any negative effect", marks: "E", words: W(negW(true), negW(false)) });
  // v0.0.863 (E1; Vicious Swing: "if the target has Guard"): the Guard the creature has now (book, Chapter 4, Guard)
  fam(X, "guard", { type: "number", marks: "E", words: W((op, n) => guardW(X, op, n, true), (op, n) => guardW(X, op, n, false)) });
  // v0.0.793 (the armor pass, P3; Lucas 2026-12-14, "Yes": new facts, Engaged; book, Chapter 5, Engaged; Buff Coat): adjacent to an enemy, both
  // able to be Engaged, read on the map (escalation.mjs mapGate "engaged", set by twod12.mjs); no map or no token: unknown
  fam(X, "engaged", { marks: "S", words: st("Engaged") });
  // v0.0.851 (Lucas, 2026-12-18, the armor materials: "target:material:mail"): the material worn (rulequery.mjs creatureView, passives.mjs materialOf)
  fam(X, "material", { values: "material", marks: "S", words: X === "target"
    ? W(v => (v === "none" ? "against a target in no armor" : `against a target in ${slugLabel("material", v)}`), v => (v === "none" ? "against a target in armor" : `against a target not in ${slugLabel("material", v)}`))
    : W(v => (v === "none" ? `while ${who(X)} ${X === "self" ? "wear" : "wears"} no armor` : `while ${who(X)} ${X === "self" ? "wear" : "wears"} ${slugLabel("material", v)}`), v => (v === "none" ? `while ${who(X)} ${X === "self" ? "wear" : "wears"} armor` : `while ${who(X)} ${X === "self" ? "don't" : "doesn't"} wear ${slugLabel("material", v)}`)) });
  // v0.0.887 (Lucas, 2026-12-20, Ashfall: "obscure to creatures who don't have fire resistance or immunity"): a Resistance or an Immunity of
  // that subtype, its own line (system.dmgMods) or a rule (rulequery.mjs resistsOf)
  fam(X, "resists", { values: "subtype", marks: "S", words: W(v => (X === "target" ? `that has ${slugLabel("subtype", v)} Resistance or Immunity` : `while ${who(X)} ${X === "self" ? "have" : "has"} ${slugLabel("subtype", v)} Resistance or Immunity`), v => (X === "target" ? `that has no ${slugLabel("subtype", v)} Resistance or Immunity` : `while ${who(X)} ${X === "self" ? "have" : "has"} no ${slugLabel("subtype", v)} Resistance or Immunity`)) });
  fam(X, "effect", { values: "open", marks: "E", words: W(v => `while ${who(X)} ${X === "self" ? "have" : "has"} ${slugLabel("", v)}`, v => `while ${who(X)} ${X === "self" ? "don't" : "doesn't"} have ${slugLabel("", v)}`) });
}
// v0.1.63 (Lucas: "As proposed"; the Out-of-Combat Spells' "Earth 3" lines): the creature's own Affinity in a Path or a School (magic.mjs actorMagicRanks)
fam("self", "affinity", { values: "affinity", numeric: true, more: "higher", less: "lower", marks: "S", words: W(v => `while they have ${slugLabel("affinity", v)} Affinity`, v => `while they don't have ${slugLabel("affinity", v)} Affinity`) });
fam("self", "escalation", { type: "number", marks: "E W", words: W((op, n) => `while their Escalation is ${n}${op === "atLeast" ? " or more" : op === "atMost" ? " or less" : ""}`, (op, n) => `unless their Escalation is ${n}${op === "atLeast" ? " or more" : op === "atMost" ? " or less" : ""}`) });
fam("self", "sees", { type: "relation", values: "roles", only: ["origin"], marks: "S", words: W((v, nm) => `while they see ${roleW(v, nm)}`, (v, nm) => `while they don't see ${roleW(v, nm)}`) });
fam("self", "moved-since-strike", { marks: "S", words: W(() => "after moving since their last Strike this turn", () => "while they haven't moved since their last Strike this turn") });
fam("self", "left-square", { marks: "E", words: W(() => "once they have left their square this turn", () => "while they haven't left their square this turn") });
fam("self", "own-turn", { marks: "E", words: W(() => "on their own turn", () => "outside their own turn") });
// v0.0.788 (Lucas, "Approve all", on the v0.0.787 proposals; Living Stone): the category of the armor they wear (passives.mjs categorySources' reading:
// a PC with none wears "none"; an NPC with no worn armor item answers unknown: its card's numbers hold its armor), and whether they stand on solid
// ground (the book, Chapter 3, Solid Ground: not while flying, swimming or climbing, nor on an area that says so: a Zone or Aura row notSolidGround;
// standing on a creature is the GM's). Read by the bearer's view (rulequery.mjs creatureView; the ground through escalation.mjs setGroundGate, set by areafx.mjs solidGroundOf)
fam("self", "armor", { values: "armor", marks: "S", words: W(v => (v === "none" ? "while they wear no armor" : `while they wear ${slugLabel("armor", v)} armor`), v => (v === "none" ? "while they wear armor" : `while they don't wear ${slugLabel("armor", v)} armor`)) });
// v0.0.879 (E10, Borrowed Pace's Special; Lucas, 2026-12-19: "Checked live"): the creature the Effect is aimed at is faster than them (its Speed
// before any cap, against theirs without the rules this fact gates: speedmods.mjs outpacedBy)
fam("self", "outpaced", { type: "relation", values: "roles", only: ["aim"], class: "now", marks: "S", words: W((v, nm) => `while ${roleW(v, nm)} is faster than them`, (v, nm) => `while ${roleW(v, nm)} isn't faster than them`) });
fam("self", "solid-ground", { marks: "S", words: W(() => "while they're on solid ground", () => "while they aren't on solid ground") });
fam("target", "solid-ground", { points: ["R1", "R2", "D", "C", ...MOMENT_PTS.filter(p => !["D"].includes(p))], marks: "S", words: W(() => "against a creature on solid ground", () => "against a creature that isn't on solid ground") });   // v0.1.34 (Stone Aegis)
fam("target", "is", { type: "relation", values: "roles", only: ["origin", "aim", "self"], points: ["R1", "R2", "D", "C", "U2", "F", "V", "G"], marks: "S", words: W((v, nm) => `against ${roleW(v, nm)}`, (v, nm) => `against any creature but ${roleW(v, nm)}`) });
fam("user", "is", { type: "relation", values: "roles", only: ["origin", "aim", "self"], points: ["R1", "R2", "D", "C", ...MOMENT_PTS], marks: "E S", words: W((v, nm) => (v === "self" ? "from their own Action" : `made by ${roleW(v, nm)}`), (v, nm) => (v === "self" ? "from another creature's" : `made by any creature but ${roleW(v, nm)}`)) });
fam("action", "targets", { type: "relation", values: "roles", only: ["origin", "aim"], points: ["R1", "R2", "U2"], class: "roll", marks: "S", words: W((v, nm) => `whose targets include ${roleW(v, nm)}`, (v, nm) => `unless the Action's targets include ${roleW(v, nm)}`) });   // v0.0.749: the table's "unless" (Provoked)
fam("self", "tag", { values: "open", marks: "W E R", words: W(v => `while they are ${a(slugLabel("", v))} ${slugLabel("", v)} creature`, v => `while they aren't ${a(slugLabel("", v))} ${slugLabel("", v)} creature`) });   // v0.1.36 (Brittle Frost, "or have the Metal Tag")
for (const X of ["target", "user"]) {
  fam(X, "mark", { values: "mark", points: ["R1", "R2", "D", "C", ...MOMENT_PTS], marks: "W R", words: W(v => `against the creature they ${v === "marked" ? "marked" : `${cap(v)}${v.endsWith("e") ? "d" : ""}`}`, v => `against a creature they didn't ${v === "marked" ? "mark" : cap(v)}`) });
  fam(X, "tag", { values: "open", points: ["R1", "R2", "D", "C", ...MOMENT_PTS], marks: "W E R", words: W(v => `against ${a(slugLabel("", v))} ${slugLabel("", v)} creature`, v => `against a creature that isn't ${slugLabel("", v)}`) });
  fam(X, "distance", { type: "number", points: [...new Set(["R1", "R2", "D", "C", ...MOMENT_PTS])], marks: "W E R", words: W((op, n) => distanceW(op, n), (op, n) => distanceW(op, n, false)) });
  // v0.0.793 (Foot Combat Harness, "when you are willing"): an ally's or an enemy's roll against the bearer too (R1, R2)
  fam(X, "ally", { points: X === "user" ? [...new Set(["R1", "R2", ...MOMENT_PTS])] : MOMENT_PTS, marks: "R", words: X === "user" ? W(() => "made by an ally", () => "not made by an ally") : W(() => "an ally", () => "not an ally") });
  fam(X, "enemy", { points: X === "user" ? [...new Set(["R1", "R2", ...MOMENT_PTS])] : MOMENT_PTS, marks: "R", words: X === "user" ? W(() => "made by an enemy", () => "not made by an enemy") : W(() => "an enemy", () => "not an enemy") });
}
// v0.0.793 (P3; Almain Rivet: "creatures flanking you gain no Field Boon from it"): the roller flanks the bearer (flanking.mjs flankingFor, through
// escalation.mjs mapGate "flanks"); read on a roll made against the bearer
fam("user", "flanks", { points: ["R1", "R2"], marks: "S", words: W(() => "made by a creature flanking them", () => "made by a creature not flanking them") });
fam("user", "hears", { type: "relation", values: "roles", only: ["self"], points: MOMENT_PTS, marks: "R", words: W(() => "that can hear them", () => "that can't hear them") });
fam("self", "threatens", { type: "relation", values: "roles", only: ["target"], points: [], marks: "R", words: W(() => "they threaten", () => "they don't threaten") });
fam("target", "becomes", { values: "closed", closed: ["bloodied", "strained", "down"], points: ["D", "C"], marks: "R", words: W(v => `that makes them ${cap(v)}`, v => `that doesn't make them ${cap(v)}`) });
fam("action", "trait", { values: "trait", points: ["R1", "R2", "U1", "U2"], marks: "S", words: W(v => `with a [${slugLabel("trait", v)}] Action`, v => `, not [${slugLabel("trait", v)}]`) });
fam("action", "path", { values: "path", points: ["R1", "R2", "U1", "U2"], marks: "S", words: W(v => `with a ${slugLabel("path", v)} spell`, v => `, not ${slugLabel("path", v)}`) });
fam("action", "school", { values: "school", points: ["R1", "R2", "U1", "U2"], marks: "S", words: W(v => `with ${/^[aeiou]/.test(v) ? "an" : "a"} ${slugLabel("school", v)} spell`, v => `, not ${slugLabel("school", v)}`) });
fam("action", "name", { values: "open", points: ["R1", "R2", "U1", "U2"], marks: "S W", words: W(v => `their ${slugLabel("name", v)}`, v => `any Action but ${slugLabel("name", v)}`) });
fam("action", "ap", { type: "number", points: ["R1", "R2", "U1", "U2"], marks: "W", words: W((op, n) => `of ${cmpW(op, n, " AP")}`, (op, n) => (op === "equals" ? `not of ${n} AP` : `of ${cmpW(op, n, " AP", false)}`)) });
// v0.1.37 (Veiled Cast, every Counter): a spell's Circle (book, Chapter 10), the higher of its Path and School numbers (magic.mjs circleOf); 1 for a spell that writes none and for magic that isn't a spell; unknown for anything else
fam("action", "circle", { type: "number", points: ["R1", "R2", "U1", "U2"], marks: "S W", words: W((op, n) => circleW(op, n), (op, n) => `not ${circleW(op, n)}`) });
fam("action", "paid", { type: "number", points: ["U2"], marks: "S", words: W((op, n) => `that costs ${cmpW(op, n, " AP")}`, (op, n) => (op === "equals" ? `that doesn't cost ${n} AP` : `that costs ${cmpW(op, n, " AP", false)}`)) });
fam("action", "frequency", { values: "frequency", points: ["U1", "U2"], marks: "S R", words: W(v => `${/^[aeiou]/.test(v) ? "an" : "a"} ${slugLabel("frequency", v)} Action`, v => `not ${/^[aeiou]/.test(v) ? "an" : "a"} ${slugLabel("frequency", v)} Action`) });
fam("action", "reaction", { points: ["U1", "U2"], marks: "S R", words: W(() => "a Reaction", () => "that isn't a Reaction") });
// v0.0.788 (Lucas, "Approve all"; Heat Shimmer's "an Action that doesn't move it"): the use moved its user: a [Move] trait, a movement it starts by
// itself (Advance, Evade, a Charge, a Trail, a Reaction's moves) or a Move chip of its card that moves the user (actions.mjs movesUser). Given at U2
fam("action", "moved-user", { points: ["U2"], marks: "S", words: W(() => "that moved them", () => "that didn't move them") });
fam("action", "with-release", { points: ["U2"], marks: "S", words: W(() => "that a release went into", () => "unless a release went into it") });
// v0.1.35 (the Escalation hooks of level 2): the use was Overcast; how many enemies the Action damaged, or affected at all (affected.mjs counts them as each
// lands: until one does, they are unknown and the rule waits)
fam("action", "overcast", { points: ["U2"], marks: "S", words: W(() => "that was Overcast", () => "that wasn't Overcast") });
// v0.1.47 (Eclipse: "+1 Surge: gain 1 Boon on this roll"): the casting has the Nth of its card's own Overcast stretches, chosen and not cancelled (rulequery.mjs eventOf, the mark
// __stretch:N of the roll's set). Asked beside the card's action:name
fam("action", "stretch", { values: "open", points: ["R1"], marks: "S", words: W(v => `with its Overcast stretch ${v}`, v => `without its Overcast stretch ${v}`) });
// v0.1.42 (Eclipse: "If the spell has no roll and no Save"): its user rolls, or its targets make a Save (rulequery.mjs versionRolls)
fam("action", "rolls", { points: ["U2"], marks: "S", words: W(() => "that has a roll or a Save", () => "with no roll and no Save") });
const enemiesW = (op, n, yes = true) => (yes && op !== "equals" ? `${n} or ${op === "atLeast" ? "more" : "fewer"} enemies` : cmpW(op, n, ` enem${Number(n) === 1 ? "y" : "ies"}`, yes));
fam("action", "damaged", { type: "number", points: ["U2"], marks: "S", words: W((op, n) => `that damaged ${enemiesW(op, n)}`, (op, n) => (op === "equals" ? `that didn't damage ${enemiesW(op, n)}` : `that damaged ${enemiesW(op, n, false)}`)) });
fam("action", "affected", { type: "number", points: ["U2"], marks: "S", words: W((op, n) => `that damaged, moved or gave a Condition to ${enemiesW(op, n)}`, (op, n) => (op === "equals" ? `that didn't damage, move or give a Condition to ${enemiesW(op, n)}` : `that damaged, moved or gave a Condition to ${enemiesW(op, n, false)}`)) });
fam("action", "tier", { type: "number", points: ["R2"], class: "target", marks: "R", words: W((op, n) => `on a ${tierW(op, n)}`, (op, n) => `not on a ${tierW(op, n)}`) });
fam("source", "trait", { values: "trait", points: ["R1", "R2", "D", "C", "F", "V", "G"], marks: "S R", words: W(v => `against [${slugLabel("trait", v)}] Actions`, v => `, not from [${slugLabel("trait", v)}] Actions`) });
fam("source", "path", { values: "path", points: ["R1", "R2", "D", "C", "F", "V", "G"], marks: "S R", words: W(v => `against ${slugLabel("path", v)} spells`, v => `, not from ${slugLabel("path", v)} spells`) });
fam("source", "school", { values: "school", points: ["R1", "R2", "D", "C", "F", "V", "G"], marks: "S R", words: W(v => `against ${slugLabel("school", v)} spells`, v => `, not from ${slugLabel("school", v)} spells`) });
fam("source", "tier", { type: "number", points: ["D", "C"], class: "target", marks: "R", words: W((op, n) => `from a ${tierW(op, n)}`, (op, n) => `not from a ${tierW(op, n)}`) });
// v0.0.770 (stage 7, proposal section 4): the Action itself deals it or gives it (its Tier lines, its Effect line), not a Zone, an Aura or a
// Lingering it left (Q2: "an Action damages" is the Action's own use); and "they damaged it since the start of their most recent turn" (Thrill of the Kill; once.mjs damagedLately)
fam("source", "direct", { points: ["D", "C", "G"], class: "target", marks: "R", words: W(() => "from the Action itself", () => "not from the Action itself") });
// v0.0.772 (stage 7c, proposal section 4.3): the Effect being put on (an Interrupt at effectGain holds it): its Condition (a number on a valued
// one: "Dazed 1"), its Effect, and how long it lasts (until the end of a turn, 1 round or none of its own: 1; a Zone's or an Aura's: while inside, Q6)
fam("applied", "condition", { values: "condition", numeric: true, points: ["G"], marks: "R", words: W(v => `that would give them ${slugLabel("condition", v)}`, v => `that wouldn't give them ${slugLabel("condition", v)}`) });
fam("applied", "effect", { values: "open", points: ["G"], marks: "R", words: W(v => `that would give them ${slugLabel("", v)}`, v => `that wouldn't give them ${slugLabel("", v)}`) });
fam("applied", "rounds", { type: "number", points: ["G"], marks: "R", words: W((op, n) => (op === "atMost" ? `that would last ${n} round${n === 1 ? "" : "s"} at most` : `that would last ${n} round${n === 1 ? "" : "s"}${op === "atLeast" ? " or more" : ""}`), (op, n) => (op === "equals" ? `that wouldn't last ${n} round${n === 1 ? "" : "s"}` : `that would last ${op === "atLeast" ? "less" : "more"} than ${n} round${n === 1 ? "" : "s"}`)) });
fam("self", "damaged", { type: "relation", values: "roles", only: ["target"], points: ["D", "C"], marks: "R", words: W(() => "they have damaged since the start of their most recent turn", () => "they haven't damaged since the start of their most recent turn") });
fam("roll", "save", { points: ["R1", "R2"], marks: "S", words: W(() => "their Saves", () => "rolls that aren't Saves") });
fam("roll", "check", { points: ["R1", "R2"], marks: "E", words: W(() => "their Checks", () => "rolls that aren't Checks") });
fam("roll", "attribute", { values: "attribute", points: ["R1", "R2"], marks: "E", words: W(v => `their ${slugLabel("attribute", v)} rolls`, v => `rolls not made with ${slugLabel("attribute", v)}`) });
fam("roll", "skill", { values: "skill", points: ["R1", "R2"], marks: "S", words: W(v => `their ${slugLabel("skill", v)} Checks`, v => `rolls that aren't ${slugLabel("skill", v)} Checks`) });
// v0.0.784 ([Chain]'s Save kind; Lucas, Q4: "Add that Save can be critical yes"; the book, Chapter 1, Saves and Critical): the roll is a Critical,
// as Chapter 1 reaches one (Doubles on a Tier 3, 20 over the DC, three equal dice when Favored: roll.mjs performCheck's crit). A Save's is its
// roller's own. Given by its reader (rulequery.mjs chainLinkFacts, a chain's link); a reader that doesn't say answers unknown
fam("roll", "critical", { points: ["R2"], marks: "R", words: W(() => "on a Critical", () => "not on a Critical") });
fam("weapon", "property", { values: "property", points: ["R1", "R2", "U1", "U2"], marks: "S W", words: W(v => `with ${/^[aeiou]/.test(v) ? "an" : "a"} ${slugLabel("property", v)} weapon`, v => `not with ${/^[aeiou]/.test(v) ? "an" : "a"} ${slugLabel("property", v)} weapon`) });
// v0.0.856 (Lucas, 2026-12-18: "Build weapon is host"): the roll is made with the weapon the rule comes from (its host: a weapon's own rules, or a
// built-in property source of that weapon). Unknown when the roll names no weapon or the rule has no weapon host
// v0.0.874 (E13, Combat Hallmark; Lucas, 2026-12-19): the Action is the item its rule's host chose (a Feature's `chosenId`, chosen on a Rest: rest.mjs),
// or one its chosen Talent gives. Unknown when the use names no item or the host chose none
// v0.0.877 (E11, Battering Charge: "On Tier 2 or 3 of its Basic Attack"): the Action whose card this use came from (an @Use button: the Charge's Basic Attack)
fam("action", "via", { values: "open", points: ["R1", "R2", "U1", "U2"], marks: "S W", words: W(v => `used from their ${slugLabel("name", v)}`, v => `not used from their ${slugLabel("name", v)}`) });
fam("action", "chosen", { values: "closed", closed: ["host"], points: ["R1", "R2", "U1", "U2"], marks: "S", words: W(() => "with the Talent its Feature chose", () => "not with the Talent its Feature chose") });
fam("weapon", "is", { values: "closed", closed: ["host"], points: ["R1", "R2", "U1", "U2"], marks: "S W", words: W(() => "with this weapon", () => "not with this weapon") });
fam("damage", "pool", { values: "pool", points: ["D", "C"], marks: "E R", words: W(v => `that deals ${slugLabel("pool", v)} damage`, v => `that deals no ${slugLabel("pool", v)} damage`) });
fam("damage", "subtype", { values: "subtype", points: ["D", "C"], marks: "W E", words: W(v => `that deals ${slugLabel("subtype", v)} damage`, v => `that deals no ${slugLabel("subtype", v)} damage`) });
fam("cause", "ap", { type: "number", marks: "S", words: W((op, n) => (op === "equals" ? `from the ${n} AP Version` : `from a Version of ${n} AP or ${op === "atLeast" ? "more" : "less"}`), (op, n) => (op === "equals" ? `not from the ${n} AP Version` : `from a Version of ${cmpW(op, n, " AP", false)}`)) });
// v0.0.957 (Lucas: "Build Hindered X"): the Effect was put on with a value (Hindered 2) or without one (Hindered), for one whose value can be left out
fam("cause", "valued", { marks: "S", words: W(() => "while it has a value", () => "while it has no value") });
fam("cause", "tier", { type: "number", marks: "E", words: W((op, n) => `given on a ${tierW(op, n)}`, (op, n) => `not given on a ${tierW(op, n)}`) });   // v0.1.3: "given": the roll that put the Effect on, never the damage's (source:, "from")
fam("cause", "trait", { values: "trait", marks: "E", words: W(v => `given by ${a(slugLabel("trait", v))} [${slugLabel("trait", v)}] Action`, v => `not given by ${a(slugLabel("trait", v))} [${slugLabel("trait", v)}] Action`) });
fam("cause", "path", { values: "path", marks: "E", words: W(v => `given by ${a(slugLabel("path", v))} ${slugLabel("path", v)} spell`, v => `not given by ${a(slugLabel("path", v))} ${slugLabel("path", v)} spell`) });
fam("cause", "school", { values: "school", marks: "E", words: W(v => `given by ${a(slugLabel("school", v))} ${slugLabel("school", v)} spell`, v => `not given by ${a(slugLabel("school", v))} ${slugLabel("school", v)} spell`) });
/*
 * v0.0.752 (stage 6, final-spec 2.10: each family declared once beside its words): the editor's slot (a part of the sentence: which Action, the
 * roll, the weapon, against whom, the damage, while they..., its origin, what gave it), the words its "+ Add › Only when…" line says, and its
 * picker (flag: added as it is; list: a slug table; search: a name found in the world; text: typed; roles; closed; number: a comparison).
 */
export const SLOTS = [
  ["action", "Which Action", "the Action used or rolled for"], ["roll", "The roll", "what kind of roll it is"], ["weapon", "The weapon", "the one the Action is used with"],
  ["against", "Against whom", "the other creature"], ["damage", "The damage", "the damage dealt"], ["self", "While they…", "the creature that has it"],
  ["origin", "Its origin", "the creature that gave it"], ["cause", "What gave it", "the Action that applied it"]
];
const SLOT_OF = { action: "action", source: "roll", roll: "roll", weapon: "weapon", target: "against", user: "against", damage: "damage", self: "self", origin: "origin", cause: "cause", applied: "cause" };
const MENU = {
  "self:bloodied": "are Bloodied", "self:strained": "are Strained", "self:condition": "have a Condition…", "self:effect": "have an Effect…", "self:negative-effect": "have a negative effect…", "self:escalation": "their Escalation is…", "self:affinity": "have an Affinity…", "self:guard": "have Guard…",
  "self:sees": "see its origin", "self:outpaced": "are slower than the creature it is aimed at", "self:moved-since-strike": "have moved since their last Strike this turn", "self:left-square": "have left their square this turn", "self:own-turn": "it is their own turn", "self:armor": "wear armor of a category…", "self:material": "wear a material…", "self:solid-ground": "are on solid ground", "self:engaged": "are Engaged", "self:threatens": "threaten the target",
  "target:bloodied": "a Bloodied target", "target:strained": "a Strained target", "target:condition": "a target with a Condition…", "target:effect": "a target with an Effect…", "target:negative-effect": "a target with a negative effect…", "target:is": "the target is…", "target:material": "a target in a material…",
  "target:mark": "a target they marked…", "target:tag": "a target with a Tag…", "target:distance": "a target within N squares", "target:guard": "a target with Guard…", "target:engaged": "an Engaged target", "target:solid-ground": "a target on solid ground", "target:ally": "an ally", "target:enemy": "an enemy", "target:becomes": "the damage makes it…",
  "user:bloodied": "made by a Bloodied creature", "user:strained": "made by a Strained creature", "user:condition": "made by a creature with a Condition…", "user:effect": "made by a creature with an Effect…", "user:negative-effect": "made by a creature with a negative effect…", "user:is": "made by…", "user:material": "made by a creature in a material…",
  "user:mark": "made by a creature they marked…", "user:tag": "made by a creature with a Tag…", "user:distance": "made by a creature within N squares", "user:guard": "made by a creature with Guard…", "user:ally": "made by an ally", "user:enemy": "made by an enemy", "user:hears": "made by a creature that can hear them", "user:flanks": "made by a creature flanking them", "user:engaged": "made by an Engaged creature",
  "origin:bloodied": "is Bloodied", "origin:strained": "is Strained", "origin:condition": "has a Condition…", "origin:effect": "has an Effect…", "origin:negative-effect": "has a negative effect…", "origin:engaged": "is Engaged", "origin:guard": "has Guard…", "origin:material": "wears a material…",
  "action:targets": "an Action whose targets include…", "action:trait": "has a trait…", "action:path": "is of a Path…", "action:school": "is of a School…", "action:name": "is a named Action…", "action:ap": "its printed AP is…", "action:circle": "the spell's Circle is…", "action:paid": "the AP it cost is…",
  "action:frequency": "has a Frequency…", "action:reaction": "is a Reaction", "action:with-release": "a release went into it", "action:moved-user": "it moved its user", "action:overcast": "it was Overcast", "action:rolls": "it has a roll or a Save", "action:stretch": "its own Overcast stretch number… was chosen", "action:damaged": "the enemies it damaged are…", "action:affected": "the enemies it damaged, moved or gave a Condition to are…", "action:tier": "the Tier it got is…",
  "source:trait": "against an Action with a trait…", "source:path": "against a spell of a Path…", "source:school": "against a spell of a School…", "source:tier": "from a Tier…", "roll:save": "is a Save", "roll:check": "is a Check", "roll:attribute": "is made with an Attribute…", "roll:skill": "is a Check with a skill…", "roll:critical": "is a Critical",
  "weapon:property": "has a property…", "weapon:is": "is this weapon", "action:chosen": "is what its Feature chose", "action:via": "is used from an Action's card…", "damage:pool": "deals damage to a pool…", "damage:subtype": "deals damage of a subtype…",
  "cause:ap": "its Version's AP was…", "cause:tier": "the Tier it got on them was…", "cause:trait": "had a trait…", "cause:path": "was of a Path…", "cause:school": "was of a School…", "cause:valued": "it was given with a value",
  "source:direct": "from the Action itself (not what it left)", "self:damaged": "they have damaged the target since the start of their most recent turn",
  "applied:condition": "it would give a Condition…", "applied:effect": "it would give an Effect…", "applied:rounds": "it would last N rounds"
};
const SEARCH = { "action:name": "action", "self:effect": "effect", "target:effect": "effect", "user:effect": "effect", "origin:effect": "effect" };
for (const f of R) {
  f.slot = f.key === "action:targets" ? "against" : f.key === "target:becomes" ? "damage" : SLOT_OF[f.subject];
  f.menu = MENU[f.key] ?? f.key;
  f.picker = f.type === "number" ? "number" : f.values === null ? "flag" : f.values === "roles" ? "roles" : f.values === "closed" ? "closed" : SEARCH[f.key] ? "search" : f.values === "open" ? "text" : "list";
}
export const REGISTRY = new Map(R.map(f => [f.key, f]));
/**
 * v0.1.3 (C17): the words of a family at a sentence's end, where its clause or its not can't stand ("a Reaction", ", not [Spell]"): (yes, value or
 * op, n, late, names). late: dealt, the source is what dealt the damage; changed, the target is the creature whose state changed; mine, the target is the
 * creature with the rule (a Resistance: "from an Undead creature" is its user).
 */
const withW = (yes, w) => `${yes ? "" : "not "}with ${w}`;
const LATE = {
  "action:trait": (yes, v) => withW(yes, `${a(slugLabel("trait", v))} [${slugLabel("trait", v)}] Action`), "action:name": (yes, v) => withW(yes, `their ${slugLabel("name", v)}`),
  "action:path": (yes, v) => withW(yes, `${a(slugLabel("path", v))} ${slugLabel("path", v)} spell`), "action:school": (yes, v) => withW(yes, `${a(slugLabel("school", v))} ${slugLabel("school", v)} spell`),
  "action:frequency": (yes, v) => withW(yes, `${a(slugLabel("frequency", v))} ${slugLabel("frequency", v)} Action`), "action:reaction": yes => withW(yes, "a Reaction"),
  "action:circle": (yes, op, n) => withW(yes, `a spell ${circleW(op, n)}`),
  "action:ap": (yes, op, n) => (op === "equals" ? withW(yes, `an Action of ${n} AP`) : `with an Action of ${cmpW(op, n, " AP", yes)}`), "action:paid": (yes, op, n) => `with an Action ${REGISTRY.get("action:paid").words[yes ? "clause" : "not"](op, n)}`,
  "roll:save": yes => `${yes ? "" : "not "}on a Save`, "roll:check": yes => `${yes ? "" : "not "}on a Check`,
  "roll:attribute": (yes, v) => `${yes ? "" : "not "}on ${a(slugLabel("attribute", v))} ${slugLabel("attribute", v)} roll`, "roll:skill": (yes, v) => `${yes ? "" : "not "}on ${a(slugLabel("skill", v))} ${slugLabel("skill", v)} Check`,
  "source:trait": (yes, v, n, l) => `${yes ? "" : "not "}${l.dealt ? "from" : "against"} [${slugLabel("trait", v)}] Actions`,
  "source:path": (yes, v, n, l) => `${yes ? "" : "not "}${l.dealt ? "from" : "against"} ${slugLabel("path", v)} spells`, "source:school": (yes, v, n, l) => `${yes ? "" : "not "}${l.dealt ? "from" : "against"} ${slugLabel("school", v)} spells`,
  "user:is": (yes, v, n, l, names) => ownW("user:is", yes, v, names).replace(/^made by/, byW(l)), "user:mark": (yes, v, n, l) => ownW("user:mark", yes, v).replace(/^against/, byW(l)),
  "user:tag": (yes, v, n, l) => ownW("user:tag", yes, v).replace(/^against/, byW(l)), "user:distance": (yes, op, n, l) => `${byW(l)} a creature ${distanceW(op, n, yes)}`,
  "target:is": (yes, v, n, l, names) => thatW(l, yes, roleW(v, names)) || ownW("target:is", yes, v, names), "target:mark": (yes, v, n, l) => thatW(l, true, ownW("target:mark", yes, v).replace(/^against /, "")) || ownW("target:mark", yes, v),
  "target:tag": (yes, v, n, l) => thatW(l, yes, slugLabel("", v)) || ownW("target:tag", yes, v), "target:distance": (yes, op, n, l) => thatW(l, true, distanceW(op, n, yes)) || distanceW(op, n, yes)
};
const byW = l => (l.resist ? "from" : "by"), thatW = (l, yes, w) => (l.mine ? `if they, the target, ${yes ? "are" : "aren't"} ${w}` : l.changed ? `if that creature ${yes ? "is" : "isn't"} ${w}` : "");
const ownW = (k, yes, ...x) => REGISTRY.get(k).words[yes ? "clause" : "not"](...x);
/** v0.1.3 (M1): a target term's words beside the creatures inside an area: "that are Bloodied", "that have no Guard"; one: "every creature that is Bloodied". */
const insideW = (s, how) => {
  const w = s.replace(/^against an? (.+) target$/, "that are $1").replace(/^(against a target|while the target) (that )?(is |in )/, (m, x, y, z) => `that are ${z === "in " ? z : ""}`).replace(/^(against a target|while the target) (that )?(isn't|not) /, "that aren't ")
    .replace(/^(against a target with|while the target has|that has) /, "that have ").replace(/^while the target doesn't have /, "that don't have ")
    .replace(/^against an? (.+) creature$/, "that are $1").replace(/^against a creature that isn't /, "that aren't ").replace(/^against the creature they /, "that they ").replace(/^against a creature they didn't /, "that they didn't ")   // v0.1.8
    .replace(/^an? (ally|enemy)$/, "that are $1").replace(/^not an? (ally|enemy)$/, "that aren't $1").replace(/^against any creature but /, "that aren't ").replace(/^against (?=them$|the )/, "that are ")
    .replace(/ from one of their \[/, " from one of its origin's [");   // v0.1.40: in an area, whose Actions they are is its origin
  const plural = x => x.replace(/^(that aren?'?t?) (ally|enemy)$/, (m, a, n) => (how === "one" ? `${a} an ${n}` : `${a} ${n === "ally" ? "allies" : "enemies"}`));
  return how === "one" ? plural(w).replace(/^that are\b/, "that is").replace(/^that aren't/, "that isn't").replace(/^that have\b/, "that has").replace(/^that don't/, "that doesn't") : plural(w);
};
/** The words of each slug family that has no table (an Effect's or a Tag's name): its words capitalized. */

/* ------------------------------------------------------------------ the grammar (2.3) */
const PART = /^[a-z0-9-]+$/;
export const NUM_OPS = ["atLeast", "atMost", "equals"];
/** A fact string's parts, or null: { subject, property, value, family }. */
const parsed = new Map();
export function parseFact(s) {
  if (typeof s !== "string") return null;
  if (parsed.has(s)) return parsed.get(s);
  const out = parseFact0(s);
  parsed.set(s, out);
  return out;
}
function parseFact0(s) {
  const p = s.split(":");
  if (p.length < 2 || p.length > 3 || !p.every(x => PART.test(x))) return null;
  const family = REGISTRY.get(`${p[0]}:${p[1]}`) ?? null;
  return { subject: p[0], property: p[1], value: p[2] ?? "", family };
}
/** The subjects a fact names: its subject, and a relation's role. */
const subjectsOfFact = f => (f.family?.type === "relation" ? [f.subject, f.value] : [f.subject]);
/** The issue of one fact (as a bare fact, or as a comparison's first value: asNumber), or "". */
function factIssue(s, { asNumber = false, point = "" } = {}) {
  const f = parseFact(s);
  if (!f) return `"${s}" isn't a fact (subject:property or subject:property:value, lowercase)`;
  if (!SUBJECTS.includes(f.subject)) return `"${f.subject}" isn't a subject`;
  const F = f.family;
  if (!F) return `"${f.subject}:${f.property}" isn't in the dictionary`;
  const numeric = F.type === "number" || (F.numeric && asNumber);
  if (asNumber && !numeric) return `"${s}" isn't a number`;
  if (!asNumber && F.type === "number") return `"${s}" is a number: write it in a comparison`;
  if (F.type === "number" && f.value) return `"${s}": a number fact has no third part`;
  if (F.values === null && f.value) return `"${s}" is a bare flag`;
  if (F.values !== null && !f.value) return `"${s}" needs a value`;
  if (F.values === "roles" && !(F.only ?? ROLES).includes(f.value)) return `"${s}": ${f.value} isn't a role it takes`;
  if (F.values === "closed" && !F.closed.includes(f.value)) return `"${s}": ${f.value} isn't one of ${F.closed.join(", ")}`;
  if (F.values && !["open", "roles", "closed", "condition"].includes(F.values) && !(F.any && f.value === "any") && !slugTable(F.values)?.toKey.has(f.value)) return `"${s}": ${f.value} isn't a ${F.values}`;
  if (point) {
    const can = POINTS[point] ?? [];
    for (const sub of subjectsOfFact(f)) if (!can.includes(sub === "aim" ? "aim" : sub)) return `"${s}" can't be read here: this part has no ${sub}`;
    if (F.points && !F.points.includes(point)) return `"${s}" can't be read here`;
  }
  return "";
}
/**
 * The issues of a term (2.3), [] when it is valid. depth: how deep it sits (a `not` over an `or`, an `and` inside an `or`: two levels at most).
 * point: the reading point of the part, when known (a term its point can't read is invalid: "split this rule").
 */
export function termIssues(t, { point = "", depth = 0, inOr = false } = {}) {
  if (typeof t === "string") return (s => (s ? [s] : []))(factIssue(t, { point }));
  if (!t || typeof t !== "object" || Array.isArray(t)) return [`${JSON.stringify(t)} isn't a term`];
  if (t.invalid !== undefined) return [t.why || `${JSON.stringify(t.invalid)} can't be read`];
  const keys = Object.keys(t);
  if (keys.length !== 1) return [`${JSON.stringify(t)}: one key a term`];
  const [k] = keys, v = t[k];
  if (depth >= 2 && k !== "atLeast" && k !== "atMost" && k !== "equals") return [`${JSON.stringify(t)}: nesting stops at two levels`];
  if (k === "not") {
    if (v && typeof v === "object" && "not" in v) return ["a not of a not is refused"];
    if (v && typeof v === "object" && "and" in v) return ["a not of an and is refused: write an or of nots"];
    return termIssues(v, { point, depth: depth + 1 });
  }
  if (k === "or" || k === "and") {
    if (!Array.isArray(v) || v.length < 2) return [`an ${k} has two terms or more`];
    if (k === "and" && !inOr) return ["an and is only written inside an or (a list is already and)"];
    return v.flatMap(x => termIssues(x, { point, depth: depth + 1, inOr: k === "or" }));
  }
  if (NUM_OPS.includes(k)) {
    if (!Array.isArray(v) || v.length !== 2) return [`${k} takes [a number fact, a number or a formula]`];
    const fi = factIssue(v[0], { asNumber: true, point });
    if (fi) return [fi];
    const f = parseFact(v[0]);
    if (f.family?.numeric && k === "atLeast" && Number(v[1]) === 1) return [`{ atLeast: ["${v[0]}", 1] } is refused: write the flag`];
    if (typeof v[1] === "number" ? !Number.isFinite(v[1]) : typeof v[1] !== "string" || !v[1].trim()) return [`${k}: the second value is a number or a formula`];
    if (typeof v[1] === "string") { const why = cantRead(v[1], formulaIssue(v[1], TERM_NAMES)); if (why) return [why]; }   // v0.1.3 (H13): it answered "unknown", with no word why
    return [];
  }
  return [`"${k}" isn't a term (a fact, not, or, and, atLeast, atMost, equals)`];
}
/** The issues of a whole `when` (a list: all must hold). */
export const whenIssues = (when, o = {}) => (Array.isArray(when) ? when.flatMap(t => termIssues(t, o)) : ["a when is a list of terms"]);

/* ------------------------------------------------------------------ classes */
/** The subjects a term names (its facts', its relations' roles). */
export function termSubjects(t, out = new Set()) {
  if (typeof t === "string") { const f = parseFact(t); if (f) for (const s of subjectsOfFact(f)) out.add(s); return out; }
  if (!t || typeof t !== "object") return out;
  if (t.not !== undefined) return termSubjects(t.not, out);
  for (const k of ["or", "and"]) if (Array.isArray(t[k])) { for (const x of t[k]) termSubjects(x, out); return out; }
  for (const k of NUM_OPS) if (Array.isArray(t[k])) return termSubjects(t[k][0], out);
  return out;
}
const factClass = f => f.family?.class ?? subjectsOfFact(f).map(classOfSubject).reduce((a, c) => (CLASS_ORDER.indexOf(c) > CLASS_ORDER.indexOf(a) ? c : a), "now");
/** A term's class (2.7): now (self, origin, cause), roll (the event's things), target (target or user); a compound takes the narrowest inside it. */
export function termClass(t) {
  if (typeof t === "string") { const f = parseFact(t); return f ? factClass(f) : "now"; }
  if (!t || typeof t !== "object") return "now";
  if (t.not !== undefined) return termClass(t.not);
  for (const k of ["or", "and"]) if (Array.isArray(t[k])) return t[k].map(termClass).reduce((a, c) => (CLASS_ORDER.indexOf(c) > CLASS_ORDER.indexOf(a) ? c : a), "now");
  for (const k of NUM_OPS) if (Array.isArray(t[k])) { const f = parseFact(t[k][0]); return f ? factClass(f) : "now"; }
  return "now";
}
/** v0.0.770 (stage 7): does a `when` hold a fact of this family ("target:becomes"; "target:*": any fact of that creature) anywhere, a compound's inside included? */
export function whenNames(when, famKey) {
  const any = famKey.endsWith(":*") ? famKey.slice(0, -2) : "";
  const hit = t => (typeof t === "string" ? (any ? parseFact(t)?.subject === any : parseFact(t)?.family?.key === famKey) : !t || typeof t !== "object" ? false : t.not !== undefined ? hit(t.not)
    : Array.isArray(t.or) ? t.or.some(hit) : Array.isArray(t.and) ? t.and.some(hit) : NUM_OPS.some(k => Array.isArray(t[k]) && hit(t[k][0])));
  return (Array.isArray(when) ? when : []).some(hit);
}

/* ------------------------------------------------------------------ the fact sets (one point's facts) */
/**
 * What one point knows: each subject a value, null (this event has none) or a function (resolved once, on the first ask: lazy). A creature is a
 * view { uuid, bloodied, strained, condition(slug) -> number|true|0, effect(slug), escalation (null: none), movedSinceStrike, leftSquare, ownTurn
 * (null outside a turn), mark(slug), tag(slug), distance }; action { traits: Set, name, circle, ap, paid, frequency, reaction, withRelease, targets: Set
 * (uuids) }, each null when the reader didn't say (rulequery.mjs useFactsOf fills them from the Action); source { traits: Set }; roll { save, check,
 * attributes: Set, skill, critical }; weapon { properties: Set, unsaid }; damage { pools: Set, subtypes: Set };
 * cause { ap, tier, traits: Set }; aim: { uuid }. rel: lazy relations by fact ("self:sees:origin" -> () => boolean).
 * fills: the subjects the builder declares; asking one it left out (undefined) throws (strict) or answers unknown and logs once.
 */
export class FactSet {
  constructor(point, subjects = {}, { fills = null, rel = {}, strict = false, formula = null, parent = null } = {}) {
    this.point = point; this.s = { ...subjects }; this.rel = { ...rel }; this.strict = strict; this.formula = formula;
    this.fills = new Set(fills ?? Object.keys(subjects)); this.parent = parent;
  }
  /** A subject's value (a lazy one resolved and kept). */
  get(name) {
    if (name in this.s) { let v = this.s[name]; if (typeof v === "function") { v = v(); this.s[name] = v ?? null; } return v; }
    if (this.parent) return this.parent.get(name);
    if (this.fills.has(name)) {
      if (this.strict) throw new Error(`facts: the ${this.point} builder claims ${name} and left it out`);
      warnOnce(`facts: the ${this.point} builder claims ${name} and left it out`);
    }
    return null;
  }
  relation(key) {
    if (key in this.rel) { let v = this.rel[key]; if (typeof v === "function") { v = v(); this.rel[key] = v; } return v; }
    return this.parent ? this.parent.relation(key) : undefined;
  }
  /** The same facts with more subjects (a target, the rule's own Effect): the base is shared, not copied. */
  with(subjects = {}, { rel = {}, fills = null } = {}) {
    return new FactSet(this.point, subjects, { fills: fills ?? Object.keys(subjects), rel, strict: this.strict, formula: this.formula, parent: this });
  }
}
const warned = new Set();
const warnOnce = m => { if (warned.has(m)) return; warned.add(m); try { console.warn(`twod12 | ${m}`); } catch { /* none */ } };

/* ------------------------------------------------------------------ the three-answer test (2.6) */
const H = "holds", FA = "fails", U = "unknown";
const not3 = a => (a === H ? FA : a === FA ? H : a);
const and3 = list => (list.includes(FA) ? FA : list.includes(U) ? U : list.includes("invalid") ? "invalid" : H);
const or3 = list => (list.includes(H) ? H : list.includes(U) ? U : list.includes("invalid") ? "invalid" : FA);
const has = (set, v) => !!set && (set instanceof Set ? set.has(v) : Array.isArray(set) ? set.includes(v) : false);
const yes = b => (b === null || b === undefined ? U : b ? H : FA);
/** A set's or a word's answer; null when the reader didn't say it (unknown), never "no". */
const known = (set, v) => (set === null || set === undefined ? null : has(set, v)), is = (a, b) => (a === null || a === undefined ? null : a === b);
const THING_FLAG = { action: 1, source: 1, roll: 1, weapon: 1, damage: 1, cause: 1, applied: 1 };
/** A role's creature uuid, or null (none in this event). */
function roleUuid(role, facts) {
  const v = facts.get(role);
  return v ? (v.uuid ?? null) : null;
}
/** One number fact's value, or null (not there: unknown). */
export function numberOf(s, facts) {
  const f = parseFact(s);
  if (!f?.family) return null;
  const v = facts.get(f.subject);
  if (!v) return null;
  if (CREATURES.has(f.subject) && f.subject !== "self" && facts.get("self")?.uuid && v.uuid === facts.get("self").uuid) return null;
  switch (f.family.key) {
    case "self:escalation": return v.escalation ?? null;
    case "self:affinity": return v.affinity ? v.affinity(f.value) : null;   // v0.1.63
    case "self:guard": case "target:guard": case "user:guard": case "origin:guard": return v.guard ?? null;   // v0.0.863 (E1)
    case "self:condition": case "target:condition": case "user:condition": case "origin:condition": { const c = v.condition?.(f.value); return c === true ? 1 : Number(c) || 0; }
    case "target:distance": case "user:distance": return v.distance ?? null;
    case "action:ap": return v.ap ?? null;
    case "action:paid": return v.paid ?? null;
    case "action:circle": return v.circle ?? null;   // v0.1.37
    case "action:damaged": return v.damagedEnemies ?? null;   // v0.1.35
    case "action:affected": return v.affectedEnemies ?? null;
    case "action:tier": case "source:tier": return v.tier ?? null;
    case "applied:condition": { const c = v.condition?.(f.value); return c === true ? 1 : Number(c) || 0; }
    case "applied:rounds": return v.rounds ?? null;
    case "cause:ap": return v.ap ?? null;
    case "cause:tier": return v.tier ?? null;
    default: return null;
  }
}
const validFacts = new Map();
const factOk = s => { let v = validFacts.get(s); if (v === undefined) { v = !factIssue(s); validFacts.set(s, v); } return v; };
/** One fact: holds, fails or unknown. */
function testFact(s, facts) {
  if (!factOk(s)) return "invalid";
  const f = parseFact(s);
  const F = f.family;
  if (F.type === "number") return "invalid";
  if (F.type === "relation") {
    if (f.property === "sees") { if (!facts.get("self") || !roleUuid(f.value, facts)) return U; return yes(facts.relation(s)); }
    if (f.property === "is") { const a = roleUuid(f.subject, facts), b = roleUuid(f.value, facts); return a && b ? (a === b ? H : FA) : U; }
    if (f.property === "targets") { const act = facts.get("action"), b = roleUuid(f.value, facts); if (!act?.targets?.size || !b) return U; return has(act.targets, b) ? H : FA; }
    return yes(facts.relation(s));
  }
  const v = facts.get(f.subject);
  if (!v) return CREATURES.has(f.subject) ? U : THING_FLAG[f.subject] ? FA : U;
  // a property test on a role the bearer itself holds is unknown (2.4): ask it with self:
  // v0.0.770: what the event makes of a creature (target:becomes) is the event's, not a standing property: it reads on the bearer too (Dying Flare)
  if (CREATURES.has(f.subject) && f.subject !== "self" && F.property !== "becomes") { const me = facts.get("self"); if (me?.uuid && v.uuid === me.uuid) return U; }
  const val = f.value;
  switch (F.key.replace(/^(self|target|user|origin):/, "X:")) {
    case "X:bloodied": return yes(v.bloodied);
    case "X:strained": return yes(v.strained);
    case "X:condition": return yes(!!v.condition?.(val));
    case "X:affinity": return yes(v.affinity ? v.affinity(val) > 0 : null);   // v0.1.63
    case "X:effect": return yes(!!v.effect?.(val));
    case "X:negative-effect": return yes(v.negativeEffect ? v.negativeEffect(val) : null);   // v0.0.939; v0.1.40: whose
    case "X:moved-since-strike": return yes(v.movedSinceStrike);
    case "X:left-square": return yes(v.leftSquare);
    case "X:own-turn": return yes(v.ownTurn);
    case "X:armor": return yes(v.armor === null || v.armor === undefined ? null : v.armor === val);   // v0.0.788
    case "X:material": return yes(v.material === null || v.material === undefined ? null : v.material === val);   // v0.0.851
    case "X:solid-ground": return yes(v.solidGround);
    case "X:engaged": return yes(v.engaged);   // v0.0.793 (P3): null (no map, no token) is unknown
    case "X:flanks": return yes(v.flanks);   // v0.0.793 (P3): the roller flanks the bearer   // v0.0.788: null (no token, no gate) is unknown
    case "X:mark": return yes(v.mark ? v.mark(val) : null);
    case "X:tag": return yes(v.tag ? v.tag(val) : null);
    case "X:resists": return yes(v.resists ? v.resists(val) : null);   // v0.0.887
    case "X:ally": return yes(v.ally);
    case "X:enemy": return yes(v.enemy);
    case "X:becomes": return yes(v.becomes ? has(v.becomes, val) : null);
    // v0.1.3 (the Effects review, C4): what the reader didn't say of the Action (null) is unknown, so its rule is closed, through a `not` too
    case "action:trait": return yes(known(v.traits, val));
    case "action:path": return yes(known(v.paths, val));
    case "action:school": return yes(known(v.schools, val));
    case "action:name": return yes(is(v.name, val));
    case "action:frequency": return yes(is(v.frequency, val));
    case "action:reaction": return yes(v.reaction);
    case "action:with-release": return yes(v.withRelease);
    case "action:overcast": return yes(v.overcast);
    case "action:stretch": return yes(v.stretches ? v.stretches.has(val) : null);   // v0.1.47
    case "action:rolls": return yes(v.rolls);   // v0.1.42
    case "action:moved-user": return yes(v.movedUser);   // v0.0.788
    case "source:trait": return yes(has(v.traits, val));
    case "source:path": return yes(has(v.paths, val));
    case "source:school": return yes(has(v.schools, val));
    case "roll:save": return yes(!!v.save);
    case "roll:check": return yes(!!v.check);
    case "roll:attribute": return yes(known(v.attributes, val));
    case "roll:skill": return yes(v.skill === val);
    case "roll:critical": return yes(v.critical);   // v0.0.784
    case "weapon:property": return yes(has(v.properties, val) || (v.unsaid ? null : false));   // v0.1.3: unsaid: a [Weapon] Action, its weapon not said
    case "weapon:is": return yes(!v.id || !v.hostId ? null : v.id === v.hostId);   // v0.0.856: val is "host"
    case "action:via": return yes(is(v.via, val));   // v0.0.877: "": not from a card (null: no use read)
    case "action:chosen": return yes(!v.ids?.size || !v.chosenId ? null : v.ids.has(v.chosenId));   // v0.0.874: val is "host"
    case "damage:pool": return yes(known(v.pools, val));
    case "damage:subtype": return yes(known(v.subtypes, val));
    case "cause:trait": return yes(has(v.traits, val));
    case "cause:path": return yes(has(v.paths, val));
    case "cause:school": return yes(has(v.schools, val));
    case "cause:valued": return yes(v.valued);   // v0.0.957: given by hostFacts; a reader with no Effect at hand answers unknown
    case "source:direct": return yes(v.direct === undefined ? null : !!v.direct);
    case "applied:condition": return yes(!!v.condition?.(val));
    case "applied:effect": return yes(!!v.effect?.(val));
    default: return U;
  }
}
/** The answer of one term over one point's facts: "holds", "fails", "unknown" or "invalid" (it can't be read: its rule is off). */
export function testTerm(t, facts) {
  if (typeof t === "string") return testFact(t, facts);
  if (!t || typeof t !== "object" || Array.isArray(t) || t.invalid !== undefined) return "invalid";
  if (t.not !== undefined) return not3(testTerm(t.not, facts));
  if (Array.isArray(t.or)) return or3(t.or.map(x => testTerm(x, facts)));
  if (Array.isArray(t.and)) return and3(t.and.map(x => testTerm(x, facts)));
  for (const op of NUM_OPS) if (Array.isArray(t[op])) {
    const a = numberOf(t[op][0], facts);
    const raw = t[op][1], b = typeof raw === "number" ? raw : /^\s*[+-]?\d+(\.\d+)?\s*$/.test(String(raw)) ? Number(raw) : (facts.formula?.(String(raw), facts) ?? null);
    if (a === null || a === undefined || b === null || b === undefined || !Number.isFinite(Number(b))) return U;
    return op === "atLeast" ? (a >= b ? H : FA) : op === "atMost" ? (a <= b ? H : FA) : (a === Number(b) ? H : FA);
  }
  return "invalid";
}
/**
 * The words of a term: its clause ("while they're Bloodied"), or its not ("while they aren't Bloodied") when it is negated. names (v0.0.749): the
 * creatures the reader knows ({ origin: "Nari", aim: "Goblin A" }); without them a role is said ("the origin", "the creature it is aimed at").
 * late (v0.1.3): the words at a sentence's end ("with a [Spell] Action"); late: see LATE.
 */
export function termWords(t, neg = false, names = null, late = null) {
  const lateOf = f => (late?.inside ? (f?.family?.subject === "target" ? (yes, ...x) => insideW(ownW(f.family.key, yes, ...x), late.inside) : null) : late ? LATE[f?.family?.key] : null);
  if (typeof t === "string") {
    const f = parseFact(t), w = f?.family?.words;
    if (!w || f.family.type === "number") return neg ? `not ${t}` : t;   // a number family with no comparison: ruleIssues says it
    return lateOf(f)?.(!neg, f.value, null, late, names) ?? (neg ? w.not : w.clause)(f.value, names);
  }
  if (!t || typeof t !== "object" || t.invalid !== undefined) return "a term that can't be read";
  if (t.not !== undefined) return termWords(t.not, !neg, names, late);
  const j = (l, w) => joinW(unlessLast(l), w);
  if (Array.isArray(t.or)) return neg ? j(t.or.map(x => termWords(x, true, names, late)), "and") : j(t.or.map(x => termWords(x, false, names, late)), "or");
  if (Array.isArray(t.and)) return neg ? j(t.and.map(x => termWords(x, true, names, late)), "or") : j(t.and.map(x => termWords(x, false, names, late)), "and");
  for (const op of NUM_OPS) if (Array.isArray(t[op])) {
    const f = parseFact(t[op][0]), w = f?.family?.words, n = numberWords(t[op][1]);
    // v0.0.772: a valued Condition compared (Dazed 1): its words and the number ("that would give them Dazed 1")
    if (w && f.family.numeric && f.family.type !== "number") return `${(neg ? w.not : w.clause)(f.value, names)} ${op === "atLeast" ? `${n} or ${f.family.more ?? "more"}` : op === "atMost" ? `${n} or ${f.family.less ?? "less"}` : n}`;
    return w ? lateOf(f)?.(!neg, op, n, late) ?? (neg ? w.not : w.clause)(op, n, names) : `${t[op][0]} ${op} ${n}`;
  }
  return "";
}
const joinW = (l, w) => (l.length < 2 ? l[0] ?? "" : `${l.slice(0, -1).join(", ")} ${w} ${l.at(-1)}`);
/** v0.1.3: the clauses that begin with "unless" come last: "unless A and while B" reads as if "unless" covered both. */
export const unlessLast = l => [...l].sort((x, y) => /^unless /.test(x) - /^unless /.test(y));
/** v0.1.3: why a fact doesn't hold, where its `not` begins with "unless" (without it, the words said the opposite). */
const WHY_NOT = { "action:targets": (v, names) => `its targets don't include ${roleW(v, names)}`, "action:with-release": () => "no release went into it" };
/**
 * v0.0.749 (stage 4): why a term doesn't hold, as an n/a chip or an "off" says it ("they aren't Bloodied", "they don't see Nari"): a fact that fails
 * is its not without "while"; a not whose fact holds is that fact ("its targets include Nari"); a number below its mark says so.
 */
export function whyWords(t, names = null) {
  const bare = s => String(s).replace(/^(while|unless|once|after) /, "").replace(/^whose /, "its ");
  if (t && typeof t === "object" && t.not !== undefined) return bare(termWords(t.not, false, names));
  if (t && typeof t === "object") for (const op of NUM_OPS) if (Array.isArray(t[op]) && t[op][0] === "self:escalation") return `their Escalation is ${op === "atLeast" ? "under" : op === "atMost" ? "over" : "not"} ${numberWords(t[op][1])}`;
  const f = typeof t === "string" ? parseFact(t) : null, no = WHY_NOT[f?.family?.key];
  if (no) return no(f.value, names);
  if (Array.isArray(t?.or) || Array.isArray(t?.and)) return joinW((t.or ?? t.and).map(x => whyWords(x, names)), t.or ? "and" : "or");   // each one's own reason
  return bare(termWords(t, true, names));
}
/**
 * The test of a whole `when` (2.6: a list fails when one term fails; else unknown when one is unknown; else it holds). { answer, miss }: miss is
 * the first term that doesn't hold, in the order now, roll, target (2.7), with its class and words; null when it holds. An invalid term makes the
 * whole answer "invalid" (its rule is off).
 */
const okObj = new WeakMap();
/** Is a top-level term valid (2.3)? Kept for the term (a compiled `when` is checked once, never at each read). */
export function termValid(t) {
  if (typeof t === "string") return factOk(t);
  if (!t || typeof t !== "object") return false;
  let v = okObj.get(t);
  if (v === undefined) { v = !termIssues(t).length; okObj.set(t, v); }
  return v;
}
export function testWhen(when, facts, { classes = null } = {}) {
  const list = Array.isArray(when) ? when : [];
  const res = [];
  for (const t of list) {
    const c = termClass(t);
    if (classes && !classes.includes(c)) continue;
    res.push({ t, c, a: termValid(t) ? testTerm(t, facts) : "invalid" });
  }
  if (res.some(r => r.a === "invalid")) { const r = res.find(x => x.a === "invalid"); return { answer: "invalid", miss: { term: r.t, class: r.c, answer: "invalid", words: termIssues(r.t)[0] ?? "a term that can't be read" } }; }
  const answer = res.some(r => r.a === FA) ? FA : res.some(r => r.a === U) ? U : H;
  if (answer === H) return { answer, miss: null };
  const bad = res.filter(r => r.a !== H).sort((a, b) => CLASS_ORDER.indexOf(a.c) - CLASS_ORDER.indexOf(b.c))[0];
  return { answer, miss: { term: bad.t, class: bad.c, answer: bad.a, words: termWords(bad.t) } };
}
/** Does the whole `when` hold? */
export const holds = (when, facts, o) => testWhen(when, facts, o).answer === H;
/** v0.1.40: did an Action of this creature (its uuid), with this trait (none: any of its Actions), give the applied Effect with this cause (flags.twod12.cause)? */
export const givenBy = (cause, uuid, trait = "") => !!uuid && cause?.originUuid === uuid && (!trait || !!causeOf(cause)?.traits.has(toSlug("trait", trait)));
/** An applied Effect's context (effects.mjs createEffect) as the `cause` subject; null when nothing gave it (a passive). */
export function causeOf(context) {
  const c = context && typeof context === "object" ? context : null;
  if (!c) return null;
  const tier = Math.trunc(Number(c.tier)), ap = c.ap === null || c.ap === undefined || c.ap === "" ? NaN : Math.trunc(Number(c.ap));
  const raw = (c.traits instanceof Set ? [...c.traits] : Array.isArray(c.traits) ? c.traits : []).filter(Boolean).map(t => String(t).toLowerCase());
  const traits = raw.filter(t => !t.startsWith("__")).map(t => toSlug("trait", t));
  const paths = new Set(raw.filter(t => t.startsWith("__path:")).map(t => toSlug("path", t.slice(7))));
  const schools = new Set(raw.filter(t => t.startsWith("__school:")).map(t => toSlug("school", t.slice(9))));
  for (const p of c.paths ?? []) if (p) paths.add(toSlug("path", String(p).toLowerCase()));
  for (const sc of c.schools ?? []) if (sc) schools.add(toSlug("school", String(sc).toLowerCase()));
  if (!(tier > 0) && !Number.isFinite(ap) && !traits.length && !paths.size && !schools.size) return null;
  return { tier: tier > 0 ? tier : null, ap: Number.isFinite(ap) ? ap : null, traits: new Set(traits), paths, schools };
}
/** Pure (v0.1.47): the stretches a rule's `when` asks about (action:stretch): ["1"]. */
export const askedStretches = when => [...JSON.stringify(when ?? []).matchAll(/"action:stretch:([^"]+)"/g)].map(m => m[1]);
