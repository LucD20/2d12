// v0.1.59 (Lucas, 2026-12-31: "As proposed"; Footwork Lure, Tempest Strike): where the creatures stood before a card moved anybody. The first movement
// button pressed on a card keeps every token's squares on that card (flags.twod12.stood: { tokenId: [i, j, height, width] }); a later one reads them:
// @Move[slid|into:start] (into the squares its user left) and @Move[pushed|area:N|from:start] (who was near the target, away from where it stood).
import { tokenCells, emanationCells } from "./template.mjs";
import { areEnemies } from "./engaged.mjs";
const F = "twod12", mine = new Map();   // mine: the cards this client can't write on

/** Pure: a place kept, from a creature's squares; and its squares again. */
export const placeOf = cells => { const i = Math.min(...cells.map(c => c.i)), j = Math.min(...cells.map(c => c.j)); return [i, j, Math.max(...cells.map(c => c.i)) - i + 1, Math.max(...cells.map(c => c.j)) - j + 1]; };
export const cellsOf = p => { const out = []; if (Array.isArray(p)) for (let a = 0; a < p[2]; a++) for (let b = 0; b < p[3]; b++) out.push({ i: p[0] + a, j: p[1] + b }); return out; };
const has = (set, c) => set.some(x => x.i === c.i && x.j === c.j);
const nextTo = (as, bs) => as.some(a => bs.some(b => Math.max(Math.abs(a.i - b.i), Math.abs(a.j - b.j)) === 1));
/** Pure: the squares a creature left: those it stood on and stands on no more. */
export const leftOf = (before, now) => before.filter(c => !has(now, c));
/** Pure: the one-square shifts of a creature (its squares) that put its space over a square left; [] when none is next to it or it is on one already. */
export function shiftsInto(cells, left) {
  if (!nextTo(cells, left) || cells.some(c => has(left, c))) return [];
  const out = [];
  for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) if ((di || dj) && cells.some(c => has(left, { i: c.i + di, j: c.j + dj }))) out.push({ di, dj });
  return out;
}

const cardOf = ctx => (ctx?.message?.id ? globalThis.game?.messages?.get?.(ctx.message.id) ?? ctx.message : null);
/** Does a button of this card read them? (Its text, as written or as drawn.) */
export const asksStart = html => /\b(?:into|from)(?:"|&quot;)?:(?:"|&quot;)?start\b/.test(String(html ?? ""));
const record = msg => msg?.getFlag?.(F, "stood") ?? mine.get(msg?.id) ?? null;
/** A movement button of a card was pressed: the first one keeps where everyone stands (a hidden token isn't told). */
export async function noteStood(ctx) {
  const msg = cardOf(ctx);
  if (!msg || record(msg) || !asksStart(msg.content)) return;
  const at = Object.fromEntries((canvas.tokens?.placeables ?? []).filter(t => t.actor && !t.document?.hidden).map(t => [t.id, placeOf(tokenCells(t))]));
  mine.set(msg.id, at);
  if (msg.isOwner || game.user.isGM) { try { await msg.setFlag(F, "stood", at); } catch (e) { console.warn("twod12 | where they stood", e); } }
}
/** The squares a token stood on before this card moved anybody; null: the card doesn't say. */
export const stoodAt = (ctx, token) => { const p = record(cardOf(ctx))?.[token?.id]; return p ? cellsOf(p) : null; };
/** The squares it has left since. */
export const squaresLeft = (ctx, token) => leftOf(stoodAt(ctx, token) ?? [], tokenCells(token));
/** The tokens that stood within n squares of where this one stood (itself left out). */
export function nearStart(ctx, token, n) {
  const area = emanationCells(stoodAt(ctx, token) ?? tokenCells(token), n);
  return (canvas.tokens?.placeables ?? []).filter(t => t.id !== token.id && t.actor && !t.document?.hidden && (stoodAt(ctx, t) ?? tokenCells(t)).some(c => has(area, c)));
}
/** Where it stood, as the origin of a Forced Movement (a stand-in token, as an area's is). */
export function startOrigin(ctx, token) {
  const p = placeOf(stoodAt(ctx, token) ?? tokenCells(token)), tl = canvas.grid.getTopLeftPoint({ i: p[0], j: p[1] });
  return { id: "__start", name: `where ${token.name} stood`, actor: null, document: { id: "__start", x: tl.x, y: tl.y, height: p[2], width: p[3], disposition: 0, flags: {} } };
}
/** A chip's side:enemies / side:allies, seen from this token ("": everyone). */
export const onSide = (list, me, side) => (!side || !me ? list : list.filter(t => (side === "enemies" ? areEnemies(me, t) : side === "allies" ? t.document.disposition === me.document.disposition : true)));
