// Defenses. An Action against a creature rolls against one of them:
//   Armor Defense, AD (Arms Actions, and Fists): 11 + Defense points in it + items + bonuses;  Ward Defense, WD (Power Actions): 12 + Defense points in it + Ward value + bonuses (v0.0.800);
//   an NPC's AD and WD are typed values (the Bestiary).
//   An Attribute DC (an Action with a Vs. entry, which replaces Armor and Ward): 11 + the Attribute (the core rework A7, 2026-11-21; v0.0.307: 12 +).
// A Signature Action uses Armor or Ward by the Modifier it rolls. An Action that faces none of these has DC 13.
// Defense bonuses (v0.0.778, the new Stacking; book, Chapter 2): bonuses and penalties from different effects add up (the same effect counts once:
// rulequery.mjs sameOnce), a name to +2 and -2, the whole to 4 either way (fxrules.mjs bonusTotal); an increase is part of the value, outside the limits.
import { rulesOfType, shortName, numberOf, againstFacts, againstUse, ruleHolds, hasTerms, twinSeen } from "./rulequery.mjs";
import { bonusTotal } from "./fxrules.mjs";
import { TWOD12 } from "./config.mjs";
/** The actor an effect came from (its origin), or null. */

/** Traits of the action plus mechanics found in its text (a @Move[pushed...] button makes it a "pushed" action). */
export function actionTags(item) {
  const tags = new Set(item.system.traits);
  const texts = [];
  for (const v of item.system.versions ?? []) {
    texts.push(v.effects ?? "");
    for (const k of ["x1", "x2", "x3"]) texts.push(v[k] ?? "");
  }
  if (texts.some(t => /@Move\[\s*pushed/i.test(t))) tags.add("pushed");
  if (texts.some(t => /@Move\[\s*pulled/i.test(t))) tags.add("pulled");
  if (texts.some(t => /@Move\[\s*slid/i.test(t))) tags.add("slid");
  return tags;
}

/**
 * The Defense bonus a creature has for one Defense ("armor", "ward" or an Attribute key) against an Action with these tags.
 * Sources: `stats` rules of stat defense (every host: Features, Effects, equipment...). A bonus for "all" counts for every Defense.
 * v0.0.778 (the new Stacking): `bonus` rules add up through bonusTotal (a name to 2, the whole to 4; a last part says what a limit took);
 * `increase` rules (No armor's -2: part of the Armor Defense) add outside it.
 * opts.baseOnly: only the creature's base (Features and always-on passives), for the sheet's green and red. opts.user: who rolls, opts.item: the Action, when known.
 */
export const defenseBonus = (actor, kind, tags, opts = {}) => ruleParts(actor, d => d === kind || d === "every", tags, opts);
/** The `stats` rules of the Defenses `counts` accepts, as sumParts gives them (v0.1.3: one loop for a Defense and Steadiness). */
function ruleParts(actor, counts, tags, opts) {
  const found = [], again = twinSeen();
  let f = null;
  for (const { rule: r, effect: e, twin } of rulesOfType(actor, "stats", { baseOnly: opts.baseOnly })) {
    if (r.stat !== "defense" || !counts(r.defense) || r.countsAs === "setTo") continue;   // v0.1.5 (Lucas, the Effects review, 11): a Defense isn't set to a number (the check refuses it)
    // v0.0.750 (stage 5): the roll's and its user's terms, over the roll against this creature (opts.user: who rolls, or who moves it, when known)
    if (hasTerms(r, ["roll", "target"]) && !ruleHolds(r, f ??= opts.item ? againstUse(actor, opts.user ?? null, opts.item, { traits: tags }) : againstFacts(actor, opts.user ?? null, tags ?? new Set()), e, ["roll", "target"]) || again({ twin })) continue;
    const mult = r.timesValue ? Math.max(1, Number(e.getFlag?.("twod12", "value")) || 1) : 1;
    const bonus = numberOf(r.amount, { actor, effect: e }) * mult;
    if (!bonus) continue;
    found.push({ name: shortName(e.name).replace(/\s*\(.*\)\s*$/, ""), bonus, inc: r.countsAs === "increase", bb: r.countsAs === "bonus" ? (r.named || "") : "" });
  }
  return sumParts(found);
}
/** v0.0.778: a capped value's parts: its bonuses (bonusTotal), the limits' cut as last parts, then its increases. Pure. */
function sumParts(found) {
  const bon = found.filter(x => !x.inc), t = bonusTotal(bon.map(x => ({ name: x.bb, n: x.bonus })));
  const parts = [...bon, ...t.cut.map(c => ({ name: c.name, bonus: c.n, cut: true })), ...found.filter(x => x.inc)];
  return { total: parts.reduce((s, p) => s + p.bonus, 0), parts };
}


/**
 * A creature's Steadiness (v0.0.174): its own (folk, NPC) plus `stats` rules (defense steadiness), summed as a Defense (v0.0.778).
 * Bloodied lowers it by 1. v0.0.885 (Lucas, Ash Cult playtest: Stonebind Grit's −2 did nothing on a Steadiness 1 creature; book, Chapter 3, Below 0):
 * any penalty can take it below 0, not only Bloodied's. opts.user (v0.1.3): who moves it, when known. Returns { base, total, parts }.
 */
export function steadinessOf(actor, opts = {}) {
  const base = Number(actor?.system?.steadiness) || 0;
  const { parts } = ruleParts(actor, d => d === "steadiness", new Set(), opts);   // v0.0.778: as a Defense (bonuses add, a name to 2, at most 4; increases outside), but "every Defense" isn't Steadiness
  if (!opts.baseOnly && actor?.system?.bloodied) parts.push({ name: "Bloodied", bonus: -1 });
  const sum = base + parts.reduce((s, p) => s + p.bonus, 0);
  return { base, total: sum, parts };
}

/** Which Defense an Action faces: { type: "vs", key } | { type: "armor" } | { type: "ward" } | null. src: rollSource() of the user. */
export function defenseOf(item, src = null, rolledAttr = "") {
  if (item.system.vs === "action" || item.system.vs === "assess") return null;   // v0.0.655: Assess rolls against the creature's Assess DC (actions.mjs)   // the core rework B11: Break Free rolls against the Action DC of what holds it (actions.mjs sets it)
  if (src?.against) return src.against === "armor" || src.against === "ward" ? { type: src.against } : { type: "vs", key: src.against };   // v0.0.939: the other Defense its user chose (hooks.mjs rollAgainstFor)
  if (item.system.vs === "armor") return { type: "armor" };   // v0.0.613 (B15): the card names its Defense (Heartfire, Fire Bolt: Power vs. Armor Defense)
  if (item.system.vs === "ward") return { type: "ward" };
  const vs = item.system.vs === "roll" ? (src?.vsKey || rolledAttr || "body") : item.system.vs;   // v0.0.873 (E12): a Signature roll instead faces the Defense its user chose
  if (vs) return { type: "vs", key: vs };
  if (!src) return null;
  if (src.kind === "weapon") return { type: "armor" };
  if (src.kind === "power") return { type: "ward" };
  // v0.0.181 (P1, the book's Smite: Vs AD): a [Signature, Weapon] Action is a Weapon Action (AD), a [Power, Signature] one a Power Action (WD);
  // only a Signature Action with neither trait faces the Defense of the Modifier it rolls.
  if (src.kind === "signature") {
    const t = item.system.traits, has = k => t?.has?.(k) ?? (Array.isArray(t) && t.includes(k));
    if (has("weapon")) return { type: "armor" };
    if (has("power")) return { type: "ward" };
    return { type: src.from === "power" ? "ward" : "armor" };
  }
  return null;
}

const sign = n => `${n >= 0 ? "+" : "\u2212"} ${Math.abs(n)}`;

/** DC for an action against a target actor: { dc, vs, defense, note }. user (v0.1.3): the actor who rolls, for a Defense that asks about them. */
export function computeDC(item, targetActor, rolledAttr = "", src = null, user = null) {
  const base = TWOD12.baseDC, def = defenseOf(item, src, rolledAttr);
  if (!def) return { dc: base, vs: "", defense: "", note: "" };
  if (src?.lowest && targetActor) {   // v0.0.976 (hooks.mjs rollsLowest): each of its six Defenses as this roll would meet it; on a tie, the Action's own
    const own = def.type === "vs" ? def.key : def.type;
    const low = [own, "armor", "ward", ...Object.keys(TWOD12.attributes)].map(k => computeDC(item, targetActor, rolledAttr, { ...src, lowest: false, against: k }, user)).reduce((a, b) => (b.dc < a.dc ? b : a));
    return { ...low, lowest: true };
  }
  const label = def.type === "vs" ? `${TWOD12.attributes[def.key]} DC` : def.type === "armor" ? "AD" : "WD";   // the core rework A7: "Body DC" (was "Vs. Body")
  if (!targetActor) return { dc: base, vs: def.type === "vs" ? def.key : "", defense: def.type, note: `${label}: no target, using DC ${base}` };
  const t = targetActor.system ?? {}, tags = actionTags(item);
  let dc, bits;
  if (def.type === "vs") {
    const attr = Math.trunc(Number(t.attributes?.[def.key]) || 0), vb = TWOD12.vsBase;   // book, Chapter 1, Attribute DCs: 11 + the Attribute
    dc = vb + attr; bits = [`${vb}`, `${sign(attr)} (${TWOD12.attributes[def.key]})`];
  } else {
    const derived = def.type === "armor" ? t.armorDC : t.wardDC;
    if (Number.isFinite(derived)) { dc = derived; bits = [...(def.type === "armor" ? t.armorParts : t.wardParts) ?? [`${derived}`]]; }   // the actor's own Defense (data.deriveDefenses)
    else {
      const value = def.type === "armor" ? (t.armorValue ?? TWOD12.armors[t.armor]?.value ?? 0) : (t.wardValue ?? t.ward ?? 0);
      const what = def.type === "armor" ? (t.armorLabel ?? TWOD12.armors[t.armor]?.label ?? "Unarmored") : "Ward value";
      dc = TWOD12.defenseBase + value; bits = [`${TWOD12.defenseBase}`, `${sign(value)} (${what})`];
    }
  }
  const bonus = defenseBonus(targetActor, def.type === "vs" ? def.key : def.type, tags, { user, item });
  dc += bonus.total;
  for (const p of bonus.parts) bits.push(`${sign(p.bonus)} ${p.name}`);
  // v0.0.648 (the roll dialog, option D, step 4): the parts as a list too, the Effects' apart (the dialog's Defense group draws them; they add up to dc)
  const parts = bits.slice(0, bits.length - bonus.parts.length), effects = bonus.parts.map(p => ({ name: p.name, v: Number(p.bonus) || 0 }));
  return { dc, vs: def.type === "vs" ? def.key : "", defense: def.type, parts, effects, note: `${label} (${targetActor.name}): ${bits.length > 1 ? `${bits.join(" ")} = ` : ""}${dc}` };
}
