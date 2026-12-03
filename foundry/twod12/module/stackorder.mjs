// v0.0.638 (Lucas, 2026-12-03, the trigger stack, idea A: "like initiative [...] like stacking from MTG"): the order a Reaction stack resolves in,
// one place for every reader (moment.mjs, stackpanel.mjs, rxoverlay.mjs). Pure, no imports.
//  - Interrupts before Triggers (the book, Chapter 2), and a drag never crosses that line;
//  - then the GM's order (r.order 1, 2, 3 from the first to resolve, set by a drag);
//  - else the turn order (r.turn: the creature's place in the combat's turns), then the order the rows came in.
export const kindRank = r => (r?.kind === "interrupt" ? 0 : 1);
const slot = r => (Number(r?.order) > 0 ? Number(r.order) : 1e6 + (Number.isFinite(Number(r?.turn)) && r?.turn !== "" && r?.turn !== null && r?.turn !== undefined ? Number(r.turn) : 999) * 1000 + (Number(r?.i) || 0));
/** Pure: compares two used rows: the one that resolves first is lower. */
export const stackCmp = (x, y) => (kindRank(x) - kindRank(y)) || (slot(x) - slot(y)) || ((Number(x?.i) || 0) - (Number(y?.i) || 0));
/** Pure: the used rows in the order they resolve (1 first). */
export const stackOrder = rows => (rows ?? []).filter(r => r?.state === "use").sort(stackCmp);
/** Pure: 1, 2, 3 for each used row by its id (a local drag order when one is given and is the same rows). */
export function stackNumbers(rows, ids = null) {
  const used = stackOrder(rows).map(r => r.i);
  const list = ids && ids.length === used.length && ids.every(i => used.includes(i)) ? ids : used;
  return new Map(list.map((i, k) => [i, k + 1]));
}
