// v0.1.7 (Lucas: "Ok"; book, Chapter 7, Auditory and Visual): whom a [Visual] or an [Auditory] Action reaches. [Visual]: a creature that sees its user.
// [Auditory]: a creature that hears it; the Action is its own noise, so hiding from the creature doesn't matter, its Hearing, its range and a thick wall do.
// actions.mjs asks it for each target (an Area's too) and for the allies a Point Out shows a creature to; moment.mjs for a Reaction.
import { tokenDistance } from "./light.mjs";

const has = (traits, t) => !!(traits?.has?.(t) || (Array.isArray(traits) && traits.includes(t)));
export const asksReach = traits => has(traits, "visual") || has(traits, "auditory");
/** Pure: why these traits don't reach a creature ("" when they do). s: { sees, hears } (does it see, does it hear the user). */
export function reachMiss(traits, { sees = true, hears = true } = {}, name = "It", user = "you") {
  if (has(traits, "visual") && !sees) return `${name} can't see ${user}`;
  if (has(traits, "auditory") && !hears) return `${name} can't hear ${user}`;
  return "";
}
/** The same for two tokens on the map. The user itself, or no map: no reason. */
export async function reachWhy(traits, userTok, tok) {
  if (!asksReach(traits) || !userTok?.document || !tok?.document || tok === userTok || tok.id === userTok.id) return "";
  const { seesNow, noiseReaches } = await import("./senses.mjs"), { coverBetween } = await import("./cover.mjs");
  const sees = has(traits, "visual") ? seesNow(tok, userTok, { loe: !coverBetween(tok, userTok)?.noLoE }) : true;
  return reachMiss(traits, { sees, hears: has(traits, "auditory") ? noiseReaches(tok, userTok) : true }, tok.name, userTok.name);
}
/** Split tokens into those reached and the reasons of the others. */
export async function splitReach(traits, userTok, toks) {
  const ok = [], missed = [], why = [];
  for (const t of toks ?? []) { const w = await reachWhy(traits, userTok, t); if (w) { missed.push(t); why.push(w); } else ok.push(t); }
  return { ok, missed, why };
}
/**
 * Pure: a card that says "choose how you do it" and names both traits (Demoralize, Point Out): null, or { forAllies } (the trait counts for the
 * user's allies, not for the target: Point Out).
 */
export function traitChoiceOf(sys) {
  const t = String(sys?.special ?? "").replace(/@Book\[[^\]]*\]\{([^}]*)\}/g, "$1").replace(/<[^>]+>/g, "");
  if (!/choose how you do it/i.test(t) || !/gains Visual/i.test(t) || !/gains Auditory/i.test(t)) return null;
  return { forAllies: /counts for your allies, not for the target/i.test(t) };
}
const WAYS = [["visual", "Look or gesture", "Visual"], ["auditory", "Voice or noise", "Auditory"]];
/** Pure: the question's options. miss: { visual: [names], auditory: [names] } (who isn't reached that way), of: how many creatures are asked about. */
export const traitOptions = (miss, of) => WAYS.map(([k, l, tag]) => ({ k, l, sub: `[${tag}]${miss[k]?.length ? `. Doesn't reach ${miss[k].join(", ")}` : ""}`, off: of > 0 && (miss[k]?.length ?? 0) >= of }));
/** Ask which trait this use gains: "visual", "auditory", null (closed: the Action isn't used) or "none" (neither reaches anyone). One way left: it is taken. */
export async function pickTrait(item, userTok, toks, choice) {
  const miss = {};
  for (const [k] of WAYS) miss[k] = (await splitReach([k], userTok, toks)).missed.map(t => t.name);
  const options = traitOptions(miss, (toks ?? []).length), on = options.filter(o => !o.off);
  if (!on.length) return "none";
  if (on.length === 1) return on[0].k;
  const { pickOne } = await import("./pickwindow.mjs");
  return pickOne({ title: item.name, text: "How do you do it?", note: choice?.forAllies ? "Your allies must see or hear you." : "The target must see or hear you.", options });
}
/** The user's allies on the map within N squares (a creature's own side, the user left out). */
export function alliesNear(userTok, squares) {
  if (!userTok?.document) return [];
  const side = Number(userTok.document.disposition);
  return (globalThis.canvas?.tokens?.placeables ?? []).filter(t => t.actor && t.id !== userTok.id && Number(t.document.disposition) === side && tokenDistance(userTok, t) <= squares);
}
