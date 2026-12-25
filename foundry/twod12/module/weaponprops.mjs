// v0.0.986 (Lucas, 2026-12-25, the mockup foundry/mockups/weapon-props: "B but dont write their descriptions out, just do like a click on it opens
// the rules page"): the weapon's properties on an attack's chat card, one line at the end of the roll's fold: names only, the ones that changed this
// attack first and in ink; a click opens the property's rule (inline.mjs openBook). Pure but for targetFacts.
import { TWOD12 } from "./config.mjs";
import { esc } from "./util.mjs";

/** The book's heading of a property's rule (Chapter 15). Melee, Ranged and Two-handed have none: the section that holds their rule. */
const REF = { melee: "Properties", ranged: "Properties", twohanded: "Hands", light: "Light (property)", reload: "Reload (property)", shield: "Shield (property)", shove: "Shove (property)", trip: "Trip (property)", relocate: "Relocate (property)" };
export const WEAPON_DOC = "Chapter 15";
export const propRef = p => REF[p] ?? TWOD12.weaponTraits[p] ?? p;
/** A property as the sheet writes it: "Puncture 3 (Mail)", "Shield 1", "Vicious". */
export const propWord = (p, s = {}) => (p === "shield" && s.shieldValue ? `Shield ${s.shieldValue}` : p === "puncture" && s.puncture?.amount ? `Puncture ${s.puncture.amount} (${TWOD12.armorMaterials?.[s.puncture.material] ?? s.puncture.material})` : (TWOD12.weaponTraits[p] ?? p));

/**
 * The card's `weapon`: { name, props, on, puncture, shieldValue }: plain data, kept on the message. use: how this attack was made: { strike, banes
 * (its hand's), oneHand, thrown, reload, gained, lost (Sets of properties the user's rules give or take) }. on: what changed the attack whoever
 * the target is; what depends on the target is read from each row (inPlay).
 */
export function weaponModel(w, use = {}) {
  if (!w) return null;
  const s = w.system ?? {}, has = new Set([...(s.traits ?? []), ...(use.gained ?? [])].filter(p => p in TWOD12.weaponTraits && !use.lost?.has?.(p)));
  const on = [has.has("twohanded") && use.oneHand ? "twohanded" : "", has.has("strung") && use.banes ? "strung" : "", has.has("light") && !has.has("strung") && use.banes ? "light" : "", has.has("thrown") && use.thrown ? "thrown" : "", has.has("reload") && use.reload ? "reload" : ""].filter(Boolean);
  return { name: String(w.name ?? ""), props: [...has].sort((a, b) => propRef(a).localeCompare(propRef(b))), on, strike: !!use.strike, long: !!use.long,
    ...(s.puncture?.amount ? { puncture: { amount: s.puncture.amount, material: s.puncture.material } } : {}), ...(s.shieldValue ? { shieldValue: s.shieldValue } : {}) };
}
/** Pure: is this property at work in this row? r: a roll row with its target's facts (tgt). hidden: the viewer may not know the target's details. */
export function inPlay(m, p, r, hidden = false) {
  if (p === "puncture") return !hidden && !!m.strike && r?.tgt?.guard > 0 && !!m.puncture && r.tgt.material === m.puncture.material;
  if (p === "vicious") return !!m.strike && !!r?.crit;
  if (p === "long") return !!m.long && !!r?.tgt?.near;
  return (m.on ?? []).includes(p);
}
/** The line's HTML ("" with no weapon). */
export function weaponLineHtml(m, r, { hidden = false } = {}) {
  if (!m?.props?.length) return "";
  const rows = m.props.map((p, i) => ({ p, i, on: inPlay(m, p, r, hidden) })).sort((a, b) => Number(b.on) - Number(a.on) || a.i - b.i);
  return `<div class="cc-wp"><span class="cc-wp-n">${esc(m.name)}</span>${rows.map(x => `<a class="cc-wp-l${x.on ? " on" : ""}" role="button" tabindex="0" data-cc-book="${esc(propRef(x.p))}">${esc(propWord(x.p, m))}</a>`).join("")}</div>`;
}
/** What the line needs of a target, as it is when the roll is made: its material, its Guard, and whether it is adjacent. */
export async function targetFacts(actor, squares = null) {
  if (!actor) return {};
  const { materialOf } = await import("./rulequery.mjs");
  return { tgt: { material: materialOf(actor), guard: Math.max(0, Number(actor.system?.guard) || 0), near: Number.isFinite(squares) && squares <= 1 } };
}
