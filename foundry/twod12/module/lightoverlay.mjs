// The light-level overlay: a toggle in the token controls that tints each square by its light level
// (Bright left clear, yellow Dim, red Darkness). Only for the user who turns it on; it redraws when lights,
// tokens or the scene change. Players only see it on squares they can currently see.
import { lightAt } from "./light.mjs";
import { Z, addOnTop } from "./mapmark.mjs";
import { UI_HEX } from "./config.mjs";

let gfx = null, on = false;
const hex = c => (typeof c === "number" ? c : parseInt(String(c ?? UI_HEX.gold).replace("#", ""), 16) || 0xd1ad62);
const COLORS = { dim: [hex(UI_HEX.gold), 0.3], dark: [hex(UI_HEX.vig), 0.3] };
const TITLE = "Light levels (2d12): clear Bright, yellow Dim, red Darkness";

export const lightOverlayShown = () => on;

export function registerLightOverlay() {
  const redraw = foundry.utils.debounce(() => { if (on) draw(); }, 150);
  for (const h of ["lightingRefresh", "sightRefresh", "createToken", "deleteToken", "createAmbientLight", "updateAmbientLight", "deleteAmbientLight", "updateScene", "canvasReady"]) Hooks.on(h, redraw);
  Hooks.on("updateToken", (_doc, ch) => { if (on && ch && ("x" in ch || "y" in ch || "elevation" in ch || "light" in ch || "hidden" in ch)) redraw(); });
  Hooks.on("canvasTearDown", () => { try { gfx?.destroy(); } catch (e) { /* already gone */ } gfx = null; });
}

export function toggle(v) {
  on = !!v;
  if (on) {
    if (!canvas?.grid?.isSquare) {
      ui.notifications?.warn?.("Light levels overlay is drawn on square grids only.");
      on = false;
      return false;
    }
    draw();
    ui.notifications?.info?.(TITLE);
  } else gfx?.clear?.();
  return on;
}

const fillRect = (g, x, y, w, h, color, alpha) => {
  if (typeof g.beginFill === "function") { g.beginFill(color, alpha); g.drawRect(x, y, w, h); g.endFill(); }
  else g.rect(x, y, w, h).fill({ color, alpha });
};

/** Draw the tint for every square of the scene. Returns how many squares of each level were drawn (for tests). */
export function draw() {
  const count = { dim: 0, dark: 0 };
  if (!canvas?.ready || !canvas.grid?.isSquare || !canvas.dimensions) return count;
  if (!gfx || gfx.destroyed) {
    gfx = new PIXI.Graphics();
    gfx.eventMode = "none";
    addOnTop(gfx, Z.FLOOR);   // v0.0.613: the floor tier, under the tokens on purpose
  }
  gfx.clear();
  const gs = canvas.grid.size, r = canvas.dimensions.sceneRect;
  const gm = game.user?.isGM;
  for (let x = r.x; x < r.x + r.width; x += gs) {
    for (let y = r.y; y < r.y + r.height; y += gs) {
      const p = { x: x + gs / 2, y: y + gs / 2 };
      if (!gm && canvas.visibility?.testVisibility && !canvas.visibility.testVisibility(p, { tolerance: gs / 4 })) continue;
      const level = lightAt(p), c = COLORS[level];
      if (!c) continue;
      fillRect(gfx, x + 1, y + 1, gs - 2, gs - 2, c[0], c[1]);
      count[level]++;
    }
  }
  return count;
}
