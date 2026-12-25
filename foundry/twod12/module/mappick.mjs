// v0.0.992 (Lucas, 2026-12-25: a condition's source and a Reaction's creatures, "with selection on the map and with token pictures"): creatures marked on
// the map while a small panel is open, each with its number (mapmark.mjs: the gold ring and the pin, as pickbar.mjs marks them). The panel reads the
// clicks itself (hitAt), so a click on a marked token answers the panel and never selects the token.
import * as MAPMARK from "./mapmark.mjs";

/** Pure: the box (canvas units) a point is in: the smallest one, so a Small creature under a Large one can be picked. boxes: [{ id, x, y, w, h }]. */
export function boxAt(boxes, p) {
  return (boxes ?? []).filter(b => p.x >= b.x && p.x < b.x + b.w && p.y >= b.y && p.y < b.y + b.h).sort((a, b) => a.w * a.h - b.w * b.h)[0]?.id ?? null;
}
const boxOf = tok => ({ id: tok.id, x: tok.document?.x ?? tok.x, y: tok.document?.y ?? tok.y, w: tok.w ?? tok.width ?? 100, h: tok.h ?? tok.height ?? 100 });
/** The map's canvas under a DOM event (not a panel over it). */
export const onMap = ev => { const v = globalThis.canvas?.app?.view ?? globalThis.canvas?.app?.canvas; return !!v && (ev?.target === v || ev?.target?.id === "board"); };
const pointOf = ev => { try { return globalThis.canvas.canvasCoordinatesFromClient({ x: ev.clientX, y: ev.clientY }); } catch (e) { return null; } };

/** Mark toks: [{ tok (a Token), num }]. on(id): its state now, "hot" (chosen or hovered) or "". -> { hitAt(event), redraw(), close() } */
export function markTokens(toks, on = () => "") {
  const live = () => (toks ?? []).filter(x => x.tok && !x.tok.destroyed);
  let box = null;
  const clear = () => { try { box?.destroy?.({ children: true }); } catch (e) { /* the scene is gone */ } box = null; };
  const redraw = () => {
    clear();
    if (!globalThis.PIXI || !globalThis.canvas?.ready) return;
    try {
      box = new PIXI.Container(); box.eventMode = "none"; MAPMARK.addOnTop(box);
      const gs = canvas.grid?.size ?? 100;
      for (const x of live()) {
        const b = boxOf(x.tok), c = { x: b.x + b.w / 2, y: b.y + b.h / 2 }, m = Math.max(b.w, b.h);
        MAPMARK.attentionRing(box, c, m * 0.62, { hot: on(x.tok.id) === "hot", key: `mp:${x.tok.id}` });
        const pin = MAPMARK.numberPin(x.num, { fs: Math.max(12, Math.round(gs * 0.16)) }); pin.position.set(c.x + m * 0.46, c.y - m * 0.46); box.addChild(pin);
      }
    } catch (e) { clear(); }
  };
  redraw();
  return { redraw, close: clear, hitAt: ev => { if (!onMap(ev)) return null; const p = pointOf(ev); return p ? boxAt(live().map(x => boxOf(x.tok)), p) : null; } };
}
