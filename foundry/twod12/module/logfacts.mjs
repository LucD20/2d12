// v0.0.972 (Lucas, 2026-12-24: "Build the log update"): what the Encounter Log keeps beside an Action, for the Ruler (book/ruler/exact/facts.mjs): the squares,
// the distance and the Cover, the conditions and Effects on the user and on each target before the Action changes them, what gave each Boon and Bane.
// All of it is only written down: no rule reads it. A part that can't be read is left out, and never stops the Action.
import { cleanEffectName, tokenSquare } from "./enclog.mjs";
import { coverBetween } from "./cover.mjs";
import { squaresBetween } from "./distance.mjs";

const F = "twod12";
const quiet = f => { try { return f(); } catch (e) { return undefined; } };

/** The conditions and Effects on a creature now, by name with their numbers, as the log's own lines name them (enclog.mjs createActiveEffect). */
export function conditionsOn(actor) {
  const out = [];
  for (const fx of actor?.effects ?? []) { if (fx.disabled || fx.getFlag?.(F, "rider")) continue; const n = cleanEffectName(fx.name); if (n && !out.includes(n)) out.push(n); }
  return out;
}
/** Pure: what gave a roll its Boons and Banes: [{ by, n }] (n above 0 a Boon, below 0 a Bane; bb its name's kind) or { by, state: "favored" | "doomed" }. */
export function sourcesOf(chk) {
  return (chk?.sources ?? []).flatMap(s => {
    const by = String(s?.name ?? "").trim();
    if (s?.fav || s?.doom) return [{ by, state: s.fav ? "favored" : "doomed" }];
    return [Math.max(0, Number(s?.boons) || 0), -Math.max(0, Number(s?.banes) || 0)].filter(n => n).map(n => ({ by, n, ...(s.bb ? { bb: s.bb } : {}) }));
  });
}
/** Pure (v0.0.986): the Flanking Boons this roll had ("Flanking", "Flanking (Orc Warrior)"), 0 for none. */
export const flankOf = chk => sourcesOf(chk).reduce((n, s) => n + (/^Flanking(?: \(|$)/.test(s.by) ? Math.abs(Number(s.n) || 0) : 0), 0);   // on a Save it turns around: a Bane of the creature's
/** The token on the map of a target's uuid (its token's or its actor's). */
export const tokenOf = uuid => (uuid ? quiet(() => canvas.tokens.placeables.find(t => t.document?.uuid === uuid || t.actor?.uuid === uuid)) : null) ?? null;
/**
 * One target as it stands: { at, dist, cover (1 Low to 4 Total, left out at 0), cond }. user: the user's token; cover: the one the Action counted (an
 * area's, from its Point of Origin), or it is read from the user.
 */
export function targetFacts(user, target, { cover = null } = {}) {
  if (!target) return {};
  const at = quiet(() => tokenSquare(target.document)), same = !user || user.id === target.id;
  const dist = same ? undefined : quiet(() => squaresBetween(user, target)), level = same && !cover ? 0 : Number((cover ?? quiet(() => coverBetween(user, target)))?.level) || 0, cond = quiet(() => conditionsOn(target.actor)) ?? [];
  return { ...(at ? { at } : {}), ...(Number.isFinite(dist) ? { dist } : {}), ...(level ? { cover: level } : {}), ...(cond.length ? { cond } : {}) };
}
/** The user of an Action as it stands: { at, cond }. */
export function userFacts(user, actor) {
  const at = user ? quiet(() => tokenSquare(user.document)) : "", cond = quiet(() => conditionsOn(actor)) ?? [];
  return { ...(at ? { at } : {}), ...(cond.length ? { cond } : {}) };
}
/** Pure: one target's own roll, when an Action rolls against several (the dice are shared; the DC, Boons and Banes are each one's). */
export const rowRoll = chk => ({ total: Number(chk?.total) || 0, dc: Number(chk?.dc) || 0, boons: Number(chk?.bo) || 0, banes: Number(chk?.ba) || 0, state: chk?.state ?? "", src: sourcesOf(chk) });
