// v0.0.995 (the mockup foundry/mockups/reaction-one-window, A): while the HUD asks which creature a Reaction is for, each one that can be picked wears
// the pick bar's gold ring and its row's number on the map, and a click on it is the click on its row. Only those tokens take that click: every
// other token, and the map, answer as always (a waiting Reaction never locks the selection). Foundry (PIXI) only; the HUD's rows work without it.
import * as M from "./mapmark.mjs";
let layer = null, now = "", rings = new Map();

/** Pure: what is asked on the map: the only waiting Reaction of this creature with a choice (two of them: the rows alone say which is which). */
export function pickAsked(rxs, actorUuid) {
  const l = (rxs ?? []).filter(x => x.actorUuid === actorUuid && x.opts);
  return actorUuid && l.length === 1 ? l[0] : null;
}
const tokenOf = u => { try { return globalThis.fromUuidSync?.(u)?.object ?? null; } catch (e) { return null; } };
export function clearPicks() { now = ""; rings = new Map(); try { layer?.destroy({ children: true }); } catch (e) { /* gone */ } layer = null; }
/** The marks follow the question: rx (pickAsked) or null; choose(n): the option clicked; over(n or -1): the one under the mouse. */
export function syncPicks(rx, choose, over = () => {}) {
  if (typeof PIXI === "undefined" || !globalThis.canvas?.ready) return;
  const list = (rx?.opts ?? []).map((o, n) => ({ o, n, t: o.why ? null : tokenOf(o.targetUuid) })).filter(x => x.t);
  const key = list.length ? JSON.stringify([rx.msg, rx.row, canvas.scene?.id, ...list.map(x => [x.n, x.o.targetUuid, x.t.document.x, x.t.document.y])]) : "";
  if (key === now && (!key || (layer && !layer.destroyed))) return;
  clearPicks();
  if (!key) return;
  try {
    layer = M.addOnTop(new PIXI.Container()); now = key;
    const fs = Math.max(12, Math.round((canvas.grid?.size ?? 100) * 0.16));
    for (const { n, t } of list) {
      const box = new PIXI.Container(), side = Math.max(t.w, t.h), c = { x: t.document.x + t.w / 2, y: t.document.y + t.h / 2 };
      layer.addChild(box); rings.set(n, { box, c, r: side * 0.62 });
      draw(n, false);
      const pin = M.numberPin(n + 1, { fs }); pin.position.set(c.x + side * 0.46, c.y - side * 0.46); layer.addChild(pin);
      const hit = new PIXI.Container();
      hit.eventMode = "static"; hit.cursor = "pointer"; hit.hitArea = new PIXI.Rectangle(t.document.x, t.document.y, t.w, t.h);
      hit.on("pointerdown", ev => { if (ev.button !== 0) return; ev.stopPropagation(); clearPicks(); choose(n); });
      hit.on("pointerover", () => { hotPick(n); over(n); });
      hit.on("pointerout", () => { hotPick(-1); over(-1); });
      layer.addChild(hit);
    }
  } catch (e) { console.warn("twod12 | a Reaction's creatures on the map", e); clearPicks(); }
}
function draw(n, hot) {
  const g = rings.get(n); if (!g) return;
  for (const c of g.box.removeChildren()) c.destroy?.({ children: true });
  M.attentionRing(g.box, g.c, g.r, { hot });
}
/** The ring of one creature lit (its row is under the mouse); -1: none. */
export function hotPick(n) { try { for (const k of rings.keys()) draw(k, k === n); } catch (e) { /* no canvas */ } }
