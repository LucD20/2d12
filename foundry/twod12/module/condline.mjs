// v0.0.504 (Lucas, 2026-11-25, on the number of a token's conditions: "C is good"): while Alt is held (v0.0.621: while the "Show conditions"
// button is on), every visible token shows a short line of
// its conditions under it (and under its name): "Vulnerable 1 · Slowed 2 · Prone", the number of each valued one, on a dark plate. Nothing pops up
// as the mouse moves (the tooltip rule); Foundry's own Alt shows the names at the same time. Pure helpers first (the tests load them).
import { roundRectFill, roundRectStroke } from "./healthbar.mjs";
import { addOnTop, Z } from "./mapmark.mjs";

const F = "twod12";

/** Pure: an effect's short name with its number ("Vulnerable 1 (1 round)" -> "Vulnerable 1"; a value flag adds the number its name lacks). */
export function condWord(e) {
  const name = String(e?.name ?? "").replace(/\s*\([^)]*\)\s*$/, "").trim();
  const g = Math.trunc(Number(e?.flags?.[F]?.guardLeft ?? e?.getFlag?.(F, "guardLeft")));   // v0.0.614: a Guard Effect's Guard left first
  const v = Number.isFinite(g) && g > 0 ? g : Math.trunc(Number(e?.flags?.[F]?.value ?? e?.getFlag?.(F, "value")));
  return Number.isFinite(v) && v > 0 && !/\s\d+$/.test(name) ? `${name} ${v}` : name;
}
/** Pure: the conditions a creature shows (as the HUD's row: not disabled, not a Wound, not a granted use), as one line; "" for none. */
export function condLine(effects = []) {
  const flag = (e, k) => e?.flags?.[F]?.[k] ?? e?.getFlag?.(F, k);
  const words = [...effects].filter(e => e && !e.disabled && !flag(e, "wound") && !(flag(e, "grants") ?? []).length).map(condWord).filter(Boolean);
  return [...new Set(words)].join(" · ");
}

let shown = false;
const NAME = "twod12-condline";
// v0.0.725 (Lucas on v0.0.724: "The canvas text boxes are under the canvas effects"): the plates were children of their token, so every map overlay
// (an Area's particles, the lines) was drawn over them; they now live in one container on the overlay layer at the LABELS tier (mapmark.mjs), above
// every overlay but the floating numbers, each placed under its token (and again as the token moves: refreshToken)
let box = null;
function holder() {
  if (!globalThis.canvas?.ready || !globalThis.PIXI) return null;
  if (!box || box.destroyed) { box = new PIXI.Container(); box.name = `${NAME}-box`; box.eventMode = "none"; addOnTop(box, Z.LABELS); }
  return box;
}
const plateOf = t => (box && !box.destroyed ? box.children.find(c => c.twod12Tok === t.id) : null);
function dropOne(t) { const c = plateOf(t); if (c) { box.removeChild(c); c.destroy({ children: true }); } }
function clear() { if (box && !box.destroyed) box.destroy({ children: true }); box = null; }
function drawOne(t) {
  dropOne(t);
  if (!t.visible || !t.actor || t.destroyed) return;
  const text = condLine(t.actor.effects ?? []);
  if (!text) return;
  const size = canvas.dimensions?.size ?? 100, fontSize = Math.max(11, Math.round(size * 0.17));
  const PT = globalThis.foundry?.canvas?.containers?.PreciseText ?? globalThis.PreciseText ?? globalThis.PIXI.Text;
  const txt = new PT(text, { fontFamily: '"Source Sans 3", system-ui, sans-serif', fontSize, fontWeight: "700", fill: 0xefe6d5, wordWrap: true, wordWrapWidth: Math.max(t.w * 1.8, size * 1.6), align: "center" });
  txt.anchor?.set?.(0.5, 0);
  const padX = Math.round(fontSize * 0.5), padY = Math.round(fontSize * 0.25), w = txt.width + padX * 2, h = txt.height + padY * 2;
  const plate = new PIXI.Container();
  plate.name = NAME; plate.eventMode = "none"; plate.twod12Tok = t.id;
  const g = new PIXI.Graphics();
  roundRectFill(g, -w / 2, 0, w, h, 3, 0x16110e, 0.90);
  roundRectStroke(g, -w / 2, 0, w, h, 3, 1.5, 0xa88540, 0.90);
  txt.position.set(0, padY);
  plate.addChild(g, txt);
  const np = t.nameplate, below = np?.visible && np?.text ? np.y + np.height + 3 : t.h + 4;
  const host = holder();
  if (!host) { plate.destroy({ children: true }); return; }
  plate.position.set(t.x + t.w / 2, t.y + below);
  host.addChild(plate);
}
function drawAll() { if (!shown || !canvas?.ready) return; for (const t of canvas.tokens?.placeables ?? []) { try { drawOne(t); } catch (e) { /* that token: none */ } } }
const set = on => { if (on === shown) return; shown = on; if (on) drawAll(); else clear(); };

/** v0.0.622 (Lucas picked mockup overlay-toggle; v0.0.625, cond-overlay: "I thought I selected the one that was with the Flanking overlay. Do the
 *  flank overlay one"): a row of the 2d12 Tools drawer, "Show Conditions", beside Show Flanking (toolbox.mjs), in the place of holding Alt. It stays on
 *  (for this user) until clicked again. Holding Alt no longer draws the plates (the drag preview keeps Alt). */
export const condLineShown = () => shown;
export const toggleCondLine = on => set(!!on);
export function registerCondLine() {
  // while it is shown, a change redraws it
  for (const h of ["createActiveEffect", "updateActiveEffect", "deleteActiveEffect"]) Hooks.on(h, () => { if (shown) queueMicrotask(drawAll); });
  Hooks.on("refreshToken", t => { if (shown) { try { drawOne(t); } catch (e) { /* none */ } } });   // that token only (its name plate may have moved)
  Hooks.on("canvasReady", () => { box = null; if (shown) drawAll(); });
  Hooks.on("deleteToken", d => { if (box && !box.destroyed) { const c = box.children.find(x => x.twod12Tok === d.id); if (c) { box.removeChild(c); c.destroy({ children: true }); } } });   // a new scene: drawn again while the button is on
}
