// v0.0.783 ([Chain], archive/foundry-plans/chain-plan.md 1.1 and 3): an ordered list of rows walked one at a time, top first. Moved out of startstack.mjs (the Start
// of the Encounter card, v0.0.345) so a [Chain] Action's card (chainrun.mjs) walks its links the same way. Pure but dragOrder (it binds a list's rows).
// A stack is { rows: [{ i, state }], order: [i...], cur }: cur -1 before Begin, a row's i while it runs, -2 once over.

/** Moves a row one place up (-1) or down (+1); only before Begin. */
export function moveRow(st, i, dir) {
  if (st.cur !== -1) return st;
  const o = [...st.order], k = o.indexOf(Number(i)), j = k + dir;
  if (k < 0 || j < 0 || j >= o.length) return st;
  [o[k], o[j]] = [o[j], o[k]];
  return { ...st, order: o };
}
/** A new order (the ids dragged); only before Begin and only the same rows. */
export function setOrder(st, ids) {
  const list = (ids ?? []).map(Number);
  if (st.cur !== -1 || list.length !== st.order.length || !st.order.every(i => list.includes(i))) return st;
  return { ...st, order: list };
}
/** Begin: the first row in the order is now. */
export const beginOrder = st => (st.cur !== -1 || !st.order.length ? st : { ...st, cur: st.order[0], rows: st.rows.map(r => (r.i === st.order[0] ? { ...r, state: "now" } : r)) });
/** The row now gets its state ("done", "skip", ...): the next one in the order is now; after the last, the stack is over (cur -2). */
export function advance(st, state, extra = {}) {
  if (st.cur < 0) return st;
  const k = st.order.indexOf(st.cur), nxt = st.order[k + 1];
  const rows = st.rows.map(r => (r.i === st.cur ? { ...r, ...extra, state } : r.i === nxt ? { ...r, state: "now" } : r));
  return { ...st, rows, cur: nxt ?? -2 };
}
/** The row now is done (or skipped). */
export const nextRow = (st, skip = false) => advance(st, skip ? "skip" : "done");
export const isOver = st => st.cur === -2;

/** Drags the rows of a list (row selector `item`, its number `num`) to change the order; onDrop(ids) gets the new order when it changed. */
export function dragOrder(box, { item, num, dragCls = "drag", onDrop }) {
  if (!box) return;
  const rows = () => [...box.querySelectorAll(item)], ids = () => rows().map(s => Number(s.dataset.i));
  const renumber = () => rows().forEach((s, k) => { const n = s.querySelector(num); if (n) n.textContent = String(k + 1); s.classList.toggle("top", k === 0); });
  let dragged = null, start = "";
  for (const s of rows()) {
    s.draggable = true;
    s.addEventListener("dragstart", e => { e.stopPropagation(); dragged = s; start = ids().join(","); s.classList.add(dragCls); try { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", "twod12-order"); } catch (x) { /* */ } });
    s.addEventListener("dragend", e => { e.stopPropagation(); s.classList.remove(dragCls); dragged = null; const now = ids(); if (now.join(",") !== start) onDrop(now); });
  }
  box.addEventListener("dragover", e => {
    if (!dragged) return;
    e.preventDefault(); e.stopPropagation();
    const over = e.target.closest?.(item);
    if (!over || over === dragged) return;
    const rc = over.getBoundingClientRect();
    box.insertBefore(dragged, e.clientY > rc.top + rc.height / 2 ? over.nextSibling : over);
    renumber();
  });
  box.addEventListener("drop", e => { if (dragged) { e.preventDefault(); e.stopPropagation(); } });
}
