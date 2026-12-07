// v0.0.702: Foundry V14 Scene Levels helpers (token.level / ambientLight.level / region.level / canvas.level).
// Pure & backwards-compatible: returns true when neither object carries a V14 level ID.

/** Extract the V14 Scene Level ID from a Token, TokenDocument, AmbientLight, Region, or level string/object. */
export function levelOf(obj) {
  if (!obj) return null;
  if (typeof obj === "string") return obj || null;
  const doc = obj.document ?? obj.object?.document ?? obj;
  const lv = doc?.level ?? obj?.level ?? null;
  if (!lv) return null;
  return typeof lv === "string" ? lv : (lv.id ?? null);
}

/** True when `a` and `b` are on the same V14 Scene Level (or when either has no level ID). */
export function sameLevel(a, b) {
  const la = levelOf(a), lb = levelOf(b);
  if (!la || !lb) return true;
  return la === lb;
}

/** Active canvas level ID in Foundry V14, or null on single-level / headless scenes. */
export function activeCanvasLevel() {
  return levelOf(globalThis.canvas?.level ?? globalThis.canvas?.scene?.activeLevel ?? null);
}
