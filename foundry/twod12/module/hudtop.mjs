// v0.0.990 (Lucas, 2026-12-25: "Remember some UI elements use this part so they would have to move up"): the glance at the turn order stands on the
// HUD over its right pane (hudview.mjs glanceHtml), outside the HUD's own box. What is placed above the HUD asks here for the top at its own place,
// so only what stands over the pane moves up.
/** Pure: the top to stay above between x0 and x1. hud, glance: client rects (or null). */
export function topOver({ hud = null, glance = null, x0 = -Infinity, x1 = Infinity } = {}) {
  if (!hud) return null;
  return glance && glance.height > 0 && glance.left < x1 && glance.right > x0 ? Math.min(hud.top, glance.top) : hud.top;
}
/** The glance's rect on this screen, or null. */
export function glanceRect() {
  try { const r = document.querySelector(".twod12-hud:not([hidden]) .h3-glance")?.getBoundingClientRect?.(); return r && r.width > 0 && r.height > 0 ? r : null; } catch (e) { return null; }
}
/** topOver with the HUD's rect the caller measured (null stays null). */
export const hudTopAt = (hud, x0, x1) => topOver({ hud: hud && hud.width > 0 && hud.height > 0 ? hud : null, glance: glanceRect(), x0, x1 });
