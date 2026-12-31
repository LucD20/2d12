// What an Action rolls and what its damage adds (the rules' Modifier Damage [Mod]):
//   Weapon (or a check of "weapon"): the Arms Modifier, which is also added to the weapon's damage on Tiers 2 and 3.
//   Signature: the Signature Modifier, nothing added (only a [Mod] written on the card).
//   Power (trait key "power"): the Power Modifier, nothing added.
//   Otherwise, an Attribute Action: the Attribute Modifier of its Body, Mind, Appeal or Instinct trait (or its check), nothing added.
// [Mod] on a card is always the Modifier used on the roll (src.mod).
import { TWOD12, checkAttr, parseSpellRanks } from "./config.mjs";
import { circleOf } from "./magic.mjs";

/** s: the actor's system; it: the Action's system. { kind, attrKey, mod, label, attrMode: "all" | "t2" | "none" } (kind null: no roll). */
export function rollSource(s, it, pref = "") {   // pref (v0.0.520, B2-046): the Attribute the player chose, for an Action with two
  const src = rollSourceOf(s, it, pref);
  // v0.0.426 (the audit): a Structure card writes its [Mod] where it counts (cardgen keeps it), so nothing is added by the kind of roll; an NPC's
  // damage is written whole (the Bestiary; actions.mjs rollDamage adds nothing for an NPC), so its roll dialog and card show no Modifier either
  const out = (it?.structure || s?.modSource === "role" || s?.modSource === "typed") && src.kind ? { ...src, attrMode: "none" } : src;
  return it?.ranks ? { ...out, ranks: it.ranks } : out;
}
function rollSourceOf(s, it, pref = "") {
  const traits = it?.traits ?? new Set(), has = k => traits.has?.(k) ?? false;
  const ca = checkAttr(it, s?.attributes ?? null, pref);
  const L = k => TWOD12.attributes[k] ?? "?";
  // v0.0.305 (pack MOD): a class's, role's or typed NPC's Modifiers come from no Attribute: no attrKey, so "Body Rolls" don't reach them.
  const vals = s?.modSource === "class" || s?.modSource === "role" || s?.modSource === "typed";
  const pAttr = s?.powerAttribute ?? s?.magicAttribute ?? "";
  const pick = (key, mod) => vals ? { attrKey: "", mod: Number(mod) || 0, tail: "" } : { attrKey: key ?? "", mod: key ? mod : 0, tail: ` • ${L(key)}` };
  if (has("signature")) { const x = pick(s.signatureAttribute, s.signatureMod); return { kind: "signature", attrKey: x.attrKey, mod: x.mod, label: `Signature Modifier${x.tail}`, chip: "Signature Modifier", attrMode: "none", from: s.signatureFrom === "power" ? "power" : "weapon" }; }
  // v0.0.541 (Lucas, 2026-11-28; book, Chapter 7, Arms): the Arms trait rolls the Arms Modifier (the data keeps its key weaponMod); Weapon only needs a weapon
  // an Action written [Weapon] alone (an item made by hand, before the split) still rolls Arms: every card of the book writes [Arms, Weapon]
  if (has("arms") || (has("weapon") && !has("power"))) { const x = pick(s.weaponAttribute, s.weaponMod); return { kind: "weapon", attrKey: x.attrKey, mod: x.mod, label: `Arms Modifier${x.tail}`, chip: "Arms Modifier", attrMode: "t2" }; }
  if (has("power")) { const x = pick(pAttr, s.powerMod ?? s.magicMod); return { kind: "power", attrKey: x.attrKey, mod: x.mod, label: `Power Modifier${x.tail}`, chip: "Power Modifier", attrMode: "none" }; }
  // v0.0.520 (the cleanup audit, B2-010; book, Chapter 1, Check): an Action whose roll is a Check (Break Free's "Check" line, vs. the Action DC) is a
  // Check for every effect that names Checks, not an Attribute Action
  // v0.0.670 (book, Chapter 1, Rolls: a roll a card makes with an Attribute is an Attribute Action roll): Break Free is one again; Assess (a skill) stays a Check
  // v0.0.792 (book, Chapter 11: in a fight, a skill is added when a card names it): a card's skill Check (Climb: Athletics) adds the skill's points, as the
  // sheet's skill roll does, and is a Check of that skill for every rule that names one (Stiff); an NPC has no skill points (0)
  const sk = it?.skill && TWOD12.skills?.[it.skill] ? it.skill : "";
  if (ca && sk) { const pts = Math.max(0, Math.trunc(Number(s?.skills?.[sk]) || 0)), SL = TWOD12.skills[sk].label; return { kind: "attribute", attrKey: ca, mod: (Number(s?.attributes?.[ca]) || 0) + pts, label: `${SL} Check (${L(ca)})`, chip: `${SL} ${L(ca)}`, attrMode: "none", check: true, skill: sk }; }
  if (ca) return { kind: "attribute", attrKey: ca, mod: s?.attributes?.[ca] ?? 0, label: `${L(ca)} ${it?.vs === "assess" ? "Check" : "roll"}`, chip: L(ca), attrMode: "none", ...(it?.vs === "assess" ? { check: true } : {}) };
  return { kind: null, attrKey: "", mod: null, label: "", chip: "", attrMode: "none" };
}

/** v0.0.873 (E12, Brutish Grip; Lucas, 2026-12-19: "The one doing the action chooses the defense it is targeting"): the Defenses an Action lists
 *  ("roll": its Attribute traits; one Attribute; none: [""], its own Defense), and its roll made with the Signature Modifier instead: the roll a
 *  Signature Action makes (nothing added to the damage), facing vsKey. A choice key: "signature:body", or "signature". */
export function listedDefenses(it) {
  const traits = it?.traits ?? new Set(), A = ["body", "mind", "appeal", "instinct"];
  if (it?.vs === "roll") { const l = A.filter(k => traits.has?.(k)); return l.length ? l : ["body"]; }
  return A.includes(it?.vs) ? [it.vs] : [""];
}
export const signatureChoiceKey = vsKey => `signature${vsKey ? `:${vsKey}` : ""}`;
export function signatureInstead(s, it, choice) {
  const m = /^signature(?::(\w+))?$/.exec(String(choice ?? ""));
  if (!m) return null;
  const vsKey = m[1] ?? "", vs = listedDefenses(it);
  if (!vs.includes(vsKey)) return null;
  const vals = s?.modSource === "class" || s?.modSource === "role" || s?.modSource === "typed";
  const L = TWOD12.attributes[s?.signatureAttribute] ?? "";
  return { kind: "signature", attrKey: vals ? "" : (s?.signatureAttribute ?? ""), mod: Number(s?.signatureMod) || 0, label: `Signature Modifier${!vals && L ? ` \u2022 ${L}` : ""}`, chip: "Signature Modifier",
    attrMode: "none", from: s?.signatureFrom === "power" ? "power" : "weapon", vsKey, choice: signatureChoiceKey(vsKey) };
}

/** The lowest Tier on which the Attribute is added to the damage (Infinity: never). Old cards and callers pass isWeapon. */
export const attrFromTier = ctx => (ctx?.attrMode === "all" ? 1 : ctx?.attrMode === "t2" ? 2 : ctx?.attrMode === "none" ? Infinity : (ctx?.isWeapon ? 2 : Infinity));

/** v0.1.3: a spell's Path and School as marks beside its traits ("__path:Fire", "__school:Evocation"), from its ranks ("Fire 1 • Evocation 1"). The traits
 *  kept for later (a card's flag, its damage, an Effect's cause, a Save's Action) carry them, so a rule about a Path reads them there too (Unburnt). */
export function spellMarks(ranks = "") {
  if (!ranks) return [];
  const { paths, schools } = parseSpellRanks(ranks);
  const circle = circleOf(ranks);
  return [...paths.map(p => `__path:${p}`), ...schools.map(s => `__school:${s}`), ...(circle ? [`__circle:${circle}`] : [])];   // v0.1.37: its Circle (action:circle)
}
/** The traits effects see for a roll: the Action's traits, the Attribute it rolls ("Body Rolls": Checks, Saves and Attribute Actions; pack MOD: not a Weapon,
 *  Power or Signature roll, which has no attrKey), and what kind of roll it is. */
export const nameKey = name => `__name:${String(name ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")}`;
export function rollTraits(useTraits, src, name = "", ranks = "") {
  const out = new Set([...useTraits, "__action"]);
  if (name) out.add(nameKey(name));   // effects can ask for an Action by name ("your next Smite")
  for (const m of spellMarks(ranks || src?.ranks || "")) out.add(m);
  if ((out.has("spell") || out.has("magical")) && ![...out].some(m => String(m).startsWith("__circle:"))) out.add("__circle:1");   // v0.1.37 (book, Chapter 10, Circle): a spell that writes no number, and magic that isn't a spell
  if (src?.attrKey) out.add(src.attrKey);
  if (src?.kind === "attribute") out.add(src.check ? "__check" : "__attr");
  if (src?.skill) out.add(`__skill:${src.skill}`);   // v0.0.792: roll:skill (Stiff's Bane on Athletics)
  return out;
}

/**
 * v0.0.771 (P1, C3): the traits of a chip's roll (inline.mjs doCheck, handleShakeOff): its own traits, its Attribute, what kind of roll it is
 * (a Save, a roll:action Attribute Action roll, a Check) and, when the chip belongs to an Action (cfg.action, inline.mjs stampChip), that Action's
 * name and its traits but the Attributes (cfg.actionOf), so a rule can name it. A @Save chip never carries a name (the Action is its source).
 */
export function chipTraits(kind, cfg, key) {
  const save = kind === "Save" || kind === "ShakeOff";
  const out = new Set([...(kind === "ShakeOff" ? [] : cfg?.traits ?? []), key, save ? "__save" : cfg?.rollKind === "action" ? "__attr" : "__check"]);
  if (cfg?.action && kind !== "Save") { out.add(nameKey(cfg.action)); for (const t of cfg.actionOf ?? []) out.add(t); }
  return out;
}

/** The DC of a Save an Action makes creatures roll (Saves in the rules): 11 + the Weapon, Power or Signature Modifier that sets it,
 *  11 + the Attribute for an Attribute Action (the one its user picks when it has two: rollSource's choice), and 13 for an Action that rolls
 *  nothing. src: rollSource(). */
export function saveDcOf(src, attrs = null) {
  if (!src?.kind) return 13;
  if (src.kind === "attribute") return 11 + (Number(attrs?.[src.attrKey] ?? src.mod) || 0);   // the core rework A7: the Attribute DC, 11 + the Attribute
  return 11 + (Number(src.mod) || 0);
}
