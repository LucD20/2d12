// v0.1.61 (Lucas: the clock over the chat is narrower than it, the Turn dock "just slight bigger in the left"): the left and right edges of the chat's
// messages, measured on the messages themselves. The time bar above them and the Turn dock under them stand on these two lines.

/**
 * Pure: the column's edges {left, right}, or null. cards: the boxes of the messages on screen; log: the list's inner box (no message yet); block: the
 * message box's block, the last resort. A box less than half as wide as the block, or that doesn't share its column, is not the chat's.
 */
export function chatColumn({ cards = [], log = null, block = null } = {}) {
  const width = r => r.right - r.left;
  const ok = r => r && width(r) > 0 && (!block || (width(r) >= width(block) / 2 && r.left < block.right && r.right > block.left));
  const r = cards.filter(ok).at(-1) ?? (ok(log) ? log : null) ?? block;
  return r && width(r) > 0 ? { left: r.left, right: r.right } : null;
}
const px = v => parseFloat(v) || 0;
/** The edges of the messages inside this element (the chat's tab, or the area of new messages while the sidebar is closed). */
export function chatEdges(root, block = null) {
  const box = el => { const r = el?.getBoundingClientRect?.(); return r && r.width > 0 && r.height > 0 ? r : null; };
  const list = root?.querySelector?.(".chat-log, #chat-log") ?? null, lr = box(list);
  const cs = lr ? getComputedStyle(list) : null, left = lr ? lr.left + list.clientLeft + px(cs.paddingLeft) : 0;
  return chatColumn({
    cards: [...(root?.querySelectorAll?.(".chat-message") ?? [])].slice(-12).map(box).filter(Boolean),
    log: lr ? { left, right: left + list.clientWidth - px(cs.paddingLeft) - px(cs.paddingRight) } : null,
    block: box(block)
  });
}
/** Every time bar on the page (barOnly: this one), set on the edges of the messages under it by its side margins. */
export function alignTimeBars(barOnly = null) {
  if (typeof document === "undefined") return;
  for (const bar of barOnly ? [barOnly] : document.querySelectorAll(".twod12-timebar")) {
    const root = bar.parentElement, e = chatEdges(root); if (!e) continue;
    bar.style.marginLeft = bar.style.marginRight = "0px";
    const r = bar.getBoundingClientRect(); if (!(r.width > 0)) { bar.style.marginLeft = bar.style.marginRight = ""; continue; }
    bar.style.marginLeft = `${e.left - r.left}px`; bar.style.marginRight = `${r.right - e.right}px`;
  }
}
