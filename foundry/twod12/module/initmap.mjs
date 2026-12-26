// v0.1.12 (Lucas: "hovering over a creature in the initiative window should highlight it on the map (so you know which is which in case there are lots of the
// same creature) and a 'build squad' where you can click on creatures on the map"; the mockup foundry/mockups/init-window): what the Initiative windows draw on
// the map, for the person looking only.
//   InitMap: the numbers of creatures that share a name while the window is open; the creatures of the row under the mouse (or with the keyboard's focus): a
//   ring, a name, the rest of the map dimmed, a squad's two joined and marked 1st and 2nd, an arrow at the edge for one that is off the screen or under the
//   window (initwindow.mjs moves the map there on a click, never on a hover).
//   buildSquads: Build Squad's marks, its clicks on the map and its bar, open until Done or Cancel. What a click does is initmodel.mjs clickBuild; nothing is
//   written here.
// The marks are mapmark.mjs's. The pure parts are first (the tests load them).
import * as M from "./mapmark.mjs";
import { boxAt } from "./mappick.mjs";
import { offMap } from "./sitframe.mjs";
import { esc, holdTokenClicks } from "./util.mjs";
import { cannot, clickBuild, undoBuild, pairRest, clearBuild, pruneBuild, squadsOf } from "./initmodel.mjs";
import { barHtml, ordinal } from "./initview.mjs";

/** Pure: the largest part of the screen (w x h) that the boxes { l, t, r, b } over it leave free, beside one of them at a time. */
export function freeArea(w, h, boxes = []) {
  let f = { l: 0, t: 0, r: w, b: h };
  for (const x of boxes) {
    if (!x || x.r <= f.l || x.l >= f.r || x.b <= f.t || x.t >= f.b) continue;
    f = [{ ...f, l: Math.max(f.l, x.r) }, { ...f, r: Math.min(f.r, x.l) }, { ...f, t: Math.max(f.t, x.b) }, { ...f, b: Math.min(f.b, x.t) }].sort((a, b) => (b.r - b.l) * (b.b - b.t) - (a.r - a.l) * (a.b - a.t))[0];
  }
  return f;
}
/** Pure: can a point of the screen be seen: "" (yes), "off" (outside the screen) or "under" (a box covers it). */
export const hiddenAt = (p, w, h, boxes = []) => (p.x < 8 || p.y < 8 || p.x > w - 8 || p.y > h - 8 ? "off" : boxes.some(x => x && p.x > x.l && p.x < x.r && p.y > x.t && p.y < x.b) ? "under" : "");
/** Pure: where the arrow to point p goes: on the free area's edge (m inside it), on the line from its middle to p; a: its angle in degrees. */
export function edgeSpot(p, f, m = 44) {
  const cx = (f.l + f.r) / 2, cy = (f.t + f.b) / 2, dx = p.x - cx, dy = p.y - cy;
  const k = Math.min(dx ? ((dx > 0 ? f.r - m : f.l + m) - cx) / dx : Infinity, dy ? ((dy > 0 ? f.b - m : f.t + m) - cy) / dy : Infinity);
  return { x: cx + dx * (Number.isFinite(k) ? k : 0), y: cy + dy * (Number.isFinite(k) ? k : 0), a: Math.atan2(dy, dx) * 180 / Math.PI };
}
/** Pure: the line between two circles { x, y, r }, from edge to edge; null when they touch. */
export function between(a, b) {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  if (d <= a.r + b.r) return null;
  const ux = (b.x - a.x) / d, uy = (b.y - a.y) / d;
  return { a: { x: a.x + ux * a.r, y: a.y + uy * a.r }, b: { x: b.x - ux * b.r, y: b.y - uy * b.r } };
}

/* ---------------------------------------------------------------- the tokens and the marks (Foundry) */

/** A creature's token on the map this person looks at, when they can see it there; else null. */
export function tokenOf(c) {
  const cv = globalThis.canvas, t = cv?.ready && c?.tokenId && c.sceneId === cv.scene?.id ? cv.tokens?.get?.(c.tokenId) : null;
  return t && !t.destroyed && (game.user.isGM || t.visible) ? t : null;
}
const boxOf = t => ({ x: t.document.x, y: t.document.y, w: t.w, h: t.h });
const ringOf = t => { const b = boxOf(t); return { x: b.x + b.w / 2, y: b.y + b.h / 2, r: Math.max(b.w, b.h) / 2 }; };
const fontSize = () => Math.max(13, Math.round((canvas.grid?.size ?? 100) * 0.17));
const layerAt = z => { const box = new PIXI.Container(); box.eventMode = "none"; return M.addOnTop(box, z); };
const wipe = box => { for (const c of box?.removeChildren?.() ?? []) c.destroy?.({ children: true }); };
const gone = box => { try { if (box && !box.destroyed) box.destroy({ children: true }); } catch (e) { /* the scene is gone */ } };
/** A small label on a token's corner: its number (dark) or its place in the squad (gold: "1st"). */
function cornerTag(parent, text, x, y, gold) {
  const fs = fontSize(), box = new PIXI.Container(), t = new PIXI.Text(String(text), { fontFamily: M.FONT, fontSize: fs, fontWeight: "700", fill: gold ? M.PLATE_BG : M.INK });
  const w = Math.max(fs * 1.35, t.width + fs * 0.6), h = Math.round(fs * 1.35), bg = new PIXI.Graphics();
  bg.lineStyle(1, gold ? M.PLATE_BG : M.GOLD, 1).beginFill(gold ? M.GOLD : M.PLATE_BG, 1).drawRect(-w / 2, -h / 2, w, h).endFill();
  t.anchor?.set?.(0.5, 0.5); box.addChild(bg, t); box.scale?.set?.(M.zoomScale()); box.position.set(x, y); parent.addChild(box);
}
const numberOn = (parent, t, n) => { const b = boxOf(t); cornerTag(parent, n, b.x + b.w * 0.88, b.y + b.h * 0.9, false); };
const placeOn = (parent, t, n) => { const b = boxOf(t); cornerTag(parent, ordinal(n), b.x + b.w * 0.14, b.y + b.h * 0.08, true); };
/** The squads' lines. */
function linkLines(g, units) {
  for (const ts of units) for (let i = 1; i < ts.length; i++) {
    const l = ts[i - 1] && ts[i] ? between(ringOf(ts[i - 1]), ringOf(ts[i])) : null;
    if (l) for (const [w, color] of [[11, M.PLATE_BG], [5, M.GOLD]]) g.lineStyle(w, color, 1).moveTo(l.a.x, l.a.y).lineTo(l.b.x, l.b.y);
  }
}
function dashedCircle(g, c, r, { color, width, alpha = 1 }) {
  const n = Math.max(8, Math.round(r / 7));
  g.lineStyle(width, color, alpha);
  for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, e = a + Math.PI / n * 1.15; g.moveTo(c.x + r * Math.cos(a), c.y + r * Math.sin(a)).arc(c.x, c.y, r, a, e); }
}
function namePlate(parent, t, name, below = false, warn = false) {
  const b = boxOf(t), p = M.plate([name], { fs: fontSize(), warn }), gap = Math.max(b.w, b.h) * 0.14 + 6;
  p.position.set(b.x + b.w / 2, below ? b.y + b.h + gap + p.height : b.y - gap); parent.addChild(p);
}
/** The boxes on the screen that cover the map: the window (an element, or none) and the sidebar. */
function covers(el) {
  const rect = e => { const r = e?.getBoundingClientRect?.(); return r?.width && r.height ? { l: r.left, t: r.top, r: r.right, b: r.bottom } : null; };
  return [rect(el), rect(document.getElementById("sidebar"))].filter(Boolean);
}
const onScreen = t => { const c = ringOf(t); return canvas.clientCoordinatesFromCanvas({ x: c.x, y: c.y }); };

/** What one Initiative window draws on the map. el(): the window's element. */
export class InitMap {
  constructor(el) {
    this.el = el; this.list = []; this.ids = []; this.frame = 0;
    const again = () => { if (this.frame) return; this.frame = requestAnimationFrame(() => { this.frame = 0; this.draw(); }); };
    this.hooks = [["canvasPan", Hooks.on("canvasPan", again)], ["canvasReady", Hooks.on("canvasReady", again)], ["sightRefresh", Hooks.on("sightRefresh", () => { if (!game.user.isGM) again(); })],
      ["canvasTearDown", Hooks.on("canvasTearDown", () => this.clear())]];
  }
  /** The window's creatures, as it drew them. */
  sync(list) { this.list = list ?? []; this.draw(); }
  /** The creatures to light (ids; [] for none). */
  light(ids) { const next = ids ?? []; if (String(next) === String(this.ids)) return; this.ids = next; this.drawLight(); }
  draw() { this.drawNumbers(); this.drawLight(); }
  drawNumbers() {
    gone(this.nums); this.nums = null;
    if (this.off || !globalThis.canvas?.ready || !globalThis.PIXI) return;
    const on = this.list.filter(c => c.num && !c.nameHidden).map(c => [c, tokenOf(c)]).filter(x => x[1]);
    if (!on.length) return;
    try { this.nums = layerAt(M.Z.LABELS); for (const [c, t] of on) numberOn(this.nums, t, c.num); } catch (e) { console.warn("twod12 | the Initiative window's numbers", e); }
  }
  drawLight() {
    gone(this.lit); this.lit = null; this.edge?.remove(); this.edge = null;
    if (this.off || !this.ids.length || !globalThis.canvas?.ready || !globalThis.PIXI) return;
    const cs = this.ids.map(id => this.list.find(c => c.id === id)).filter(Boolean), on = cs.map(c => ({ c, t: tokenOf(c) })).filter(x => x.t);
    if (!on.length) return;
    try {
      const box = this.lit = layerAt(M.Z.LABELS + 50), dim = new PIXI.Graphics(), r = canvas.dimensions.rect, holes = [];
      dim.beginFill(M.PLATE_BG, 0.6).drawRect(r.x, r.y, r.width, r.height);
      for (const { t } of on) {   // a hole never crosses another nor the map's edge
        const h = ringOf(t); h.r *= 0.99;
        if (holes.some(x => Math.hypot(x.x - h.x, x.y - h.y) < x.r + h.r) || h.x - h.r < r.x || h.y - h.r < r.y || h.x + h.r > r.x + r.width || h.y + h.r > r.y + r.height) continue;
        holes.push(h); dim.beginHole(); dim.drawCircle(h.x, h.y, h.r); dim.endHole();
      }
      dim.endFill(); box.addChild(dim);
      const ms = squadsOf(this.list).find(s => s.length === cs.length && s.every(m => this.ids.includes(m.id))), squad = ms && game.user.isGM ? ms.map(tokenOf) : [];
      const lines = new PIXI.Graphics(); linkLines(lines, [squad]); box.addChild(lines);
      for (const { t } of on) { const c = ringOf(t), g = new PIXI.Graphics(); g.lineStyle(11, M.PLATE_BG, 1).drawCircle(c.x, c.y, c.r + 4); box.addChild(g); M.attentionRing(box, c, c.r + 4, { hot: true, width: 4, key: `init:${t.id}` }); }
      for (const { c, t } of on) if (c.num && !c.nameHidden) numberOn(box, t, c.num);
      squad.forEach((t, i) => { if (t) placeOn(box, t, i + 1); });
      const low = on.length === 2 ? on.reduce((a, b) => (ringOf(b.t).y > ringOf(a.t).y ? b : a)) : null;
      if (on.length < 3) for (const x of on) namePlate(box, x.t, x.c.nameHidden ? "Creature" : x.c.name, x === low);
      this.drawEdge(on);
    } catch (e) { console.warn("twod12 | the Initiative window's highlight", e); gone(this.lit); this.lit = null; }
  }
  /** An arrow at the free area's edge for each lit creature that can't be seen. */
  drawEdge(on) {
    const W = window.innerWidth, H = window.innerHeight, boxes = covers(this.el()), f = freeArea(W, H, boxes), out = on.map(({ c, t }) => ({ c, p: onScreen(t) })).map(x => ({ ...x, how: hiddenAt(x.p, W, H, boxes) })).filter(x => x.how);
    if (!out.length) return;
    this.edge = document.createElement("div"); this.edge.className = "twod12-initedge"; this.edge.setAttribute("aria-hidden", "true");
    this.edge.innerHTML = out.map(({ c, p, how }) => { const s = edgeSpot(p, f), right = s.x > (f.l + f.r) / 2;
      return `<div class="ed${right ? " r" : ""}" style="${right ? `right:${Math.round(W - s.x - 20)}px` : `left:${Math.round(s.x - 20)}px`};top:${Math.round(s.y - 20)}px"><span class="ed-a"><svg viewBox="0 0 74 74" style="transform:rotate(${Math.round(s.a)}deg)"><path d="M74 37 56 20v34z"/></svg><img src="${esc(c.img || "icons/svg/mystery-man.svg")}" alt=""></span><span class="ed-t"><b>${esc(c.nameHidden ? "Creature" : c.name)}</b><span>${how === "off" ? "off the screen" : "under a window"}</span></span></div>`; }).join("");
    document.body.append(this.edge);
  }
  /** Moves the map so that a creature off the screen or under the window is in the middle of the free area. */
  show(c) {
    const t = tokenOf(c); if (!t) return;
    const W = window.innerWidth, H = window.innerHeight, boxes = covers(this.el());
    if (!hiddenAt(onScreen(t), W, H, boxes)) return;
    const f = freeArea(W, H, boxes), z = canvas.stage.scale.x || 1, m = ringOf(t);
    canvas.animatePan({ x: m.x - ((f.l + f.r) / 2 - W / 2) / z, y: m.y - ((f.t + f.b) / 2 - H / 2) / z, duration: M.motionOn() ? 250 : 0 });
  }
  /** While the squads are built the window's own marks are off. */
  pause(off) { this.off = off; this.draw(); }
  clear() { for (const k of ["nums", "lit"]) { gone(this[k]); this[k] = null; } this.edge?.remove(); this.edge = null; }
  close() { this.clear(); this.ids = []; if (this.frame) cancelAnimationFrame(this.frame); for (const [h, id] of this.hooks) Hooks.off(h, id); this.hooks = []; }
}

/**
 * Build Squad: the bar at the bottom, the marks and the clicks on the map, open until Done (done(b)) or Cancel (cancel()).
 * b: initmodel.mjs startBuild; list: the creatures. -> { sync(list): the encounter changed, close(): without an answer }.
 */
export function buildSquads(b, list, { done, cancel }) {
  const cv = globalThis.canvas, bar = document.createElement("div");
  bar.className = "twod12-linebar ix-bar"; bar.setAttribute("role", "dialog"); bar.setAttribute("aria-label", "Build Squad");
  let box = null, over = "", closed = false;
  // a click on the map releases the selected tokens: they are released now and selected again at the end
  const held = [...(cv?.tokens?.controlled ?? [])].map(t => t.id);
  try { cv?.tokens?.releaseAll?.(); } catch (e) { /* no canvas */ }
  const free = holdTokenClicks();
  const tokens = () => list.map(c => ({ c, t: tokenOf(c) })).filter(x => x.t);
  const draw = () => {
    if (!cv?.ready || !globalThis.PIXI) return;
    try {
      if (!box || box.destroyed) box = layerAt(M.Z.ACTIVE); else wipe(box);
      const on = tokens(), at = id => on.find(x => x.c.id === id)?.t ?? null, g = new PIXI.Graphics(); linkLines(g, b.sqs.map(s => s.map(at))); box.addChild(g);
      for (const { c, t } of on) {
        const o = ringOf(t), i = b.sqs.findIndex(s => s.includes(c.id)), no = cannot(c), hot = over === c.id && !no, r = o.r + 3, m = new PIXI.Graphics();
        if (no) m.beginFill(M.PLATE_BG, 0.6).drawCircle(o.x, o.y, o.r).endFill();
        else if (i < 0 || i === b.open) { m.lineStyle(i < 0 ? 5 : 8, M.PLATE_BG, 0.8).drawCircle(o.x, o.y, r); dashedCircle(m, o, r, { color: i < 0 ? M.INK : M.GOLD_HI, width: i < 0 ? 3 : 5 }); }
        else m.lineStyle(8, M.PLATE_BG, 1).drawCircle(o.x, o.y, r).lineStyle(4, M.GOLD, 1).drawCircle(o.x, o.y, r);
        if (hot) m.lineStyle(5, M.GOLD_HI, 1).drawCircle(o.x, o.y, r + 5);
        box.addChild(m);
        if (c.num) numberOn(box, t, c.num);
        if (i >= 0) placeOn(box, t, b.sqs[i].indexOf(c.id) + 1);
      }
      const x = on.find(y => y.c.id === (b.bad || over));
      if (x) namePlate(box, x.t, b.bad ? b.msg : x.c.name, false, !!b.bad);
    } catch (e) { console.warn("twod12 | Build Squad on the map", e); }
  };
  const place = () => {   // over the HUD, when it is on the screen
    const h = document.getElementById("twod12-hud")?.getBoundingClientRect?.();
    bar.style.bottom = h?.height && h.top > window.innerHeight / 2 ? `${Math.round(window.innerHeight - h.top + 10)}px` : "";
  };
  const show = () => { const act = bar.contains(document.activeElement) ? document.activeElement.dataset?.act : ""; bar.innerHTML = barHtml(b, list); place(); if (act) (bar.querySelector(`[data-act="${act}"]:not(:disabled)`) ?? bar.querySelector('[data-act="bDone"]'))?.focus(); draw(); };
  const at = ev => { const p = ev.getLocalPosition(cv.stage); return boxAt(tokens().map(x => ({ id: x.c.id, ...boxOf(x.t) })), p) ?? ""; };
  const move = ev => { const id = offMap(ev, cv.app?.view) ? "" : at(ev); if (id === over) return; over = id; cv.app.view.style.cursor = id ? (cannot(list.find(c => c.id === id)) ? "not-allowed" : "pointer") : ""; draw(); };
  const down = ev => { if (ev.button !== 0 || offMap(ev, cv.app?.view)) return; const id = at(ev); if (id) { clickBuild(b, list, id, !!ev.shiftKey); show(); } };
  const finish = how => { if (closed) return; close(); if (how === "done") done(b); else cancel(); };
  const key = ev => {
    if (/input|textarea|select/i.test(ev.target?.tagName ?? "") || ev.target?.isContentEditable) return;
    if (ev.key !== "Escape" && (ev.key !== "Enter" || bar.contains(ev.target))) return;
    ev.preventDefault(); ev.stopImmediatePropagation(); finish(ev.key === "Enter" ? "done" : "cancel");
  };
  const click = ev => {
    const act = ev.target.closest("button[data-act]")?.dataset.act;
    if (!act) return;
    if (act === "bDone" || act === "bCancel") return finish(act === "bDone" ? "done" : "cancel");
    if (act === "bUndo") undoBuild(b); else if (act === "bPair") pairRest(b, list); else if (act === "bClear") clearBuild(b);
    show();
  };
  let frame = 0;
  const again = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; if (!closed) draw(); }); };
  const hooks = [["canvasPan", Hooks.on("canvasPan", again)], ["canvasReady", Hooks.on("canvasReady", () => finish("cancel"))]];   // another scene: the clicks' map is gone
  function close() {
    if (closed) return; closed = true;
    bar.remove(); gone(box); free(); window.removeEventListener("keydown", key, true); if (frame) cancelAnimationFrame(frame);
    for (const [h, id] of hooks) Hooks.off(h, id);
    try { cv?.stage?.off("pointermove", move); cv?.stage?.off("pointerdown", down); if (cv?.app?.view) cv.app.view.style.cursor = ""; } catch (e) { /* the canvas is gone */ }
    // Foundry's own release comes after the last click
    const again = () => { try { for (const id of held) { const t = globalThis.canvas?.tokens?.get?.(id); if (t && !t.destroyed && !t.controlled) t.control({ releaseOthers: false }); } } catch (e) { /* gone */ } };
    if (held.length) setTimeout(again, 50);
  }
  bar.addEventListener("click", click); window.addEventListener("keydown", key, true);
  if (cv?.ready) { cv.stage.on("pointermove", move); cv.stage.on("pointerdown", down); }
  document.body.append(bar); show(); bar.querySelector('[data-act="bDone"]')?.focus({ preventScroll: true });
  return { sync: next => { list = next; pruneBuild(b, list); show(); }, close };
}
