// v0.0.461 (the map notes' redesign; the mockup foundry/mockups/mapnotes, Lucas's answers 2026-11-20: "A - B", everything else as proposed):
// the shared marks every map note draws, so the map and the HUD's Situational section read as one instruction.
//   - "You can click this / this needs you": a steady gold ring around the token and a slow ripple that grows out of it and fades (Lucas's
//     choice B), in the Situational section's gold; still under the browser's reduced motion or the client setting "mapMotion" off.
//   - A plate: a flat dark label (dark in both themes: it sits on the map's art), a bold first line and a muted second, Source Sans 3.
//   - A number pin in the ring's corner (the same number as the HUD's picture).
//   - The origin ring of a Forced Movement, the Evade's dashed edge.
// Colors only for a meaning: gold = a choice for you; red = not allowed / it stops here; pale ink = the path and where you can stop.
import { maskText } from "./namemask.mjs";
export const GOLD = 0xd2a75a, GOLD_HI = 0xf0d48a, RED = 0xd9534a, INK = 0xece3cf, PLATE_BG = 0x1f1c18, PLATE_LINE = 0x6b5d45;
export const FONT = "Source Sans 3, Signika, sans-serif";

const RIPPLE_MS = 2400;
const ripples = new Set();
const rippleOrigins = new Map();
let tickerOn = false;

/** Pure: does the map animate? Off with the browser's reduced motion or the client setting "mapMotion" (Configure Settings). */
export function motionOn() {
  try { if (globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return false; } catch (e) { /* no media queries */ }
  try { return globalThis.game?.settings?.get?.("twod12", "mapMotion") !== false; } catch (e) { return true; }
}

/** Pure: a ripple's radius and alpha at time t (ms): it grows from r to 1.45 r and fades out over 2.4 s, then starts again. */
export function rippleAt(t, r) {
  const k = ((t % RIPPLE_MS) + RIPPLE_MS) % RIPPLE_MS / RIPPLE_MS;
  return { radius: r * (1 + 0.45 * k), alpha: 0.95 * (1 - k) * (1 - k) };   // v0.0.466: stronger (was 0.7)
}

let zoomN = 0;
/** Clamped inverse canvas zoom scale so map plates and pins remain legible at any zoom level. v0.1.25 (Lucas: the words over the tokens "ficaram
 *  movendo um em cima do outro e piscando" while the map zooms): in steps of a fourth, left only once the zoom is well past the middle of two, so
 *  the plates change size, and look for their places again (claimPlateSpot), a few times in a whole zoom and not at every frame of it. */
export function zoomScale(lo = 0.6, hi = 1.5) {
  const x = -Math.log(Number(globalThis.canvas?.stage?.scale?.x) || 1) / Math.log(1.25);
  if (Math.abs(x - zoomN) > 0.6) zoomN = Math.round(x);
  return Math.max(lo, Math.min(hi, 1.25 ** zoomN));
}
let pannedAt = -1e9;
/** v0.1.25: the map moved just now, so a token that comes under a mouse at rest isn't pointed at (its lines would dim and come back). */
export const mapMoving = () => performance.now() - pannedAt < 150;
const later = new Map();
/** v0.1.25: a hover that came while the map moved (mapMoving) counts once the map stands still, when the mouse is still on that token: f(token). */
export function hoverLater(who, token, f) {
  clearTimeout(later.get(who)); later.set(who, setTimeout(() => (token?.destroyed || !token?.hover ? null : mapMoving() ? hoverLater(who, token, f) : f(token)), 160));
}
/** v0.1.25: run f when the map's zoom reaches another step (zoomScale); a pan alone moves the drawings with the map. */
export function onZoomStep(f) {
  let last = null;
  Hooks.on("canvasPan", () => { pannedAt = performance.now(); zoomScale(); if (zoomN === last) return; last = zoomN; f(); });
}

function tick() {
  const now = Date.now();
  for (const rp of ripples) {
    if (rp.g.destroyed || !rp.g.parent) { ripples.delete(rp); continue; }
    const { radius, alpha } = rippleAt(now - rp.t0, rp.r);
    rp.g.clear(); rp.g.lineStyle(Math.max(3, rp.r * 0.08), rp.color, alpha).drawCircle(rp.x, rp.y, radius);
  }
  if (!ripples.size) stopTicker();
}
function startTicker() { if (tickerOn) return; try { globalThis.canvas?.app?.ticker?.add(tick); tickerOn = true; } catch (e) { tickerOn = false; } }
function stopTicker() { if (!tickerOn) return; try { globalThis.canvas?.app?.ticker?.remove(tick); } catch (e) { /* gone */ } tickerOn = false; }

/**
 * The attention mark around a token: the steady ring and the slow ripple (B). parent: a PIXI container; c: the center; r: the ring's radius
 * (about 0.62 of the token's width). Returns { ring, ripple }; destroying the parent stops the ripple.
 * pulse: false draws a calm static ring (e.g. routine Trigger while an urgent Interrupt is waiting); key preserves ripple phase across redraws/pans.
 */
export function attentionRing(parent, c, r, { color = GOLD, width = 4, hot = false, pulse = true, alpha = 1, key = null } = {}) {   // v0.0.466: 4 px; v0.0.604: pulse + pan-safe key
  const P = globalThis.PIXI;
  if (!P || !parent) return null;
  const ring = new P.Graphics();
  ring.lineStyle(hot ? width + 2 : width, hot ? GOLD_HI : color, alpha).drawCircle(c.x, c.y, r);
  parent.addChild(ring);
  let ripple = null;
  if (pulse && motionOn()) {
    ripple = new P.Graphics();
    parent.addChildAt(ripple, Math.max(0, parent.children.indexOf(ring)));
    let t0 = key ? rippleOrigins.get(key) : null;
    if (!Number.isFinite(t0)) {
      t0 = Date.now() - Math.random() * 400;
      if (key) {
        if (rippleOrigins.size > 64) rippleOrigins.clear();
        rippleOrigins.set(key, t0);
      }
    }
    ripples.add({ g: ripple, x: c.x, y: c.y, r, color: hot ? GOLD_HI : color, t0 });
    startTicker();
  }
  return { ring, ripple };
}

/** Crisp gold corners framing any token or square footprint (w x h, including 2x2 Large tokens), with an optional corner number pin. */
export function goldCorners(parent, x, y, w, h, { num = null, color = GOLD, fillAlpha = 0.09, fs = 13 } = {}) {
  const P = globalThis.PIXI;
  if (!P || !parent) return null;
  const box = new P.Container();
  const g = new P.Graphics();
  const pad = 3, x0 = x + pad, y0 = y + pad, rw = Math.max(8, w - pad * 2), rh = Math.max(8, h - pad * 2);
  const c = Math.max(10, Math.min(22, Math.min(rw, rh) * 0.22));
  if (fillAlpha > 0) g.beginFill(color, fillAlpha).drawRect(x0, y0, rw, rh).endFill();
  g.lineStyle(5, PLATE_BG, 0.7);
  for (const [ax, ay, bx, by, cx, cy] of [
    [x0, y0 + c, x0, y0, x0 + c, y0],
    [x0 + rw - c, y0, x0 + rw, y0, x0 + rw, y0 + c],
    [x0 + rw, y0 + rh - c, x0 + rw, y0 + rh, x0 + rw - c, y0 + rh],
    [x0 + c, y0 + rh, x0, y0 + rh, x0, y0 + rh - c]
  ]) g.moveTo(ax, ay).lineTo(bx, by).lineTo(cx, cy);
  g.lineStyle(3, color, 1);
  for (const [ax, ay, bx, by, cx, cy] of [
    [x0, y0 + c, x0, y0, x0 + c, y0],
    [x0 + rw - c, y0, x0 + rw, y0, x0 + rw, y0 + c],
    [x0 + rw, y0 + rh - c, x0 + rw, y0 + rh, x0 + rw - c, y0 + rh],
    [x0 + c, y0 + rh, x0, y0 + rh, x0, y0 + rh - c]
  ]) g.moveTo(ax, ay).lineTo(bx, by).lineTo(cx, cy);
  box.addChild(g);
  if (num !== null && num !== undefined && num !== "") {
    const p = numberPin(num, { fs, color });
    p.position.set(x0 + rw - 4, y0 + 4);
    box.addChild(p);
  }
  parent.addChild(box);
  return box;
}

/** Strictly square-grid perimeter box (for Reach 2+, square Emanations, etc.) with optional dark casing halo and dashed edge. */
export function squarePerimeter(g, { x, y, w, h }, { color = GOLD, halo = true, dashed = true, fillAlpha = 0.08, width = 2.5, alpha = 0.9 } = {}) {
  if (!g || w <= 0 || h <= 0) return g;
  if (fillAlpha > 0) g.lineStyle(0).beginFill(color, fillAlpha).drawRect(x, y, w, h).endFill();
  const edges = [
    [{ x, y }, { x: x + w, y }],
    [{ x: x + w, y }, { x: x + w, y: y + h }],
    [{ x: x + w, y: y + h }, { x, y: y + h }],
    [{ x, y: y + h }, { x, y }]
  ];
  const stroke = (sw, col, al) => {
    if (dashed) for (const [a, b] of edges) dashLine(g, a, b, { dash: 9, gap: 6, color: col, alpha: al, width: sw });
    else g.lineStyle(sw, col, al).drawRect(x, y, w, h);
  };
  if (halo) stroke(width + 3, PLATE_BG, 0.72 * alpha);
  stroke(width, color, alpha);
  return g;
}

/** A flat dark plate with one or two lines (the first bold); anchored at its bottom center (pos is where its arrow points). */
export function plate(lines, { fs = 14, color = INK, mute = 0xb3a68e, warn = false } = {}) {
  const P = globalThis.PIXI;
  const box = new P.Container();
  const rows = (Array.isArray(lines) ? lines : [lines]).filter(x => x !== null && x !== undefined && String(x) !== "");
  const texts = rows.map((s, i) => new P.Text(maskText(String(s)), {   // v0.0.997: a name its token hides from this player
    fontFamily: FONT, fontSize: i ? Math.round(fs * 0.85) : fs, fontWeight: i ? "400" : "600", fill: i ? (warn ? RED : mute) : color }));
  const padX = Math.round(fs * 0.55), padY = Math.round(fs * 0.3), gap = Math.round(fs * 0.12);
  const w = Math.max(...texts.map(t => t.width), fs) + padX * 2, h = texts.reduce((a, t) => a + t.height, 0) + gap * Math.max(0, texts.length - 1) + padY * 2;
  const bg = new P.Graphics();
  bg.lineStyle(1, warn ? RED : PLATE_LINE, 1).beginFill(PLATE_BG, 0.94).drawRect(-w / 2, -h, w, h).endFill();
  box.addChild(bg);
  let y = -h + padY;
  for (const t of texts) { t.position.set(-w / 2 + padX, y); box.addChild(t); y += t.height + gap; }
  const sc = zoomScale();
  if (sc !== 1) box.scale?.set?.(sc);
  return box;
}

/** A small gold square with a number (a pickable creature's number, the same as its picture in the HUD). */
export function numberPin(n, { fs = 13, color = GOLD } = {}) {
  const P = globalThis.PIXI;
  const box = new P.Container(), s = Math.round(fs * 1.3);
  const bg = new P.Graphics();
  bg.lineStyle(1, PLATE_BG, 1).beginFill(color, 1).drawRect(-s / 2, -s / 2, s, s).endFill();
  const t = new P.Text(String(n), { fontFamily: FONT, fontSize: Math.round(fs * 0.9), fontWeight: "700", fill: PLATE_BG });
  t.anchor?.set?.(0.5, 0.5);
  box.addChild(bg, t);
  const sc = zoomScale();
  if (sc !== 1) box.scale?.set?.(sc);
  return box;
}



/** A dashed line from a to b (the Evade's edge). */
export function dashLine(g, a, b, { dash = 8, gap = 6, color = INK, alpha = 0.85, width = 2 } = {}) {
  g.lineStyle(width, color, alpha);
  const len = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(len / (dash + gap)));
  for (let k = 0; k < n; k++) { const s = (k * (dash + gap)) / len, e = Math.min(1, (k * (dash + gap) + dash) / len); if (s >= 1) break; g.moveTo(a.x + (b.x - a.x) * s, a.y + (b.y - a.y) * s); g.lineTo(a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e); }
  return g;
}

/** Unified Z-order tiers on canvas.interface so overlays stack cleanly and never fight each other. */
export const Z = {
  FLOOR: 10,       // Light-level tint
  RINGS: 20,       // Weapon Range / Threat Rings floor perimeters
  // v0.0.725 (Lucas on v0.0.724: "The canvas text boxes are under the canvas effects"): the Areas (their shapes, fills and particles) are the
  // lowest upper tier, under every line and its plates; the conditions' text plates (condline.mjs) are LABELS, over every overlay
  DISCS: 8050,     // v0.1.75: the condition discs round a token, over Foundry's frame, bars and target arrows (tokenhalo.mjs)
  AREA: 8100,      // Active Area template shapes and the Area FX (areavisuals.mjs)
  FLANK: 8200,     // Flanking lines & STYLE-3 plates
  LOE: 8400,       // Line of Effect rays & 3D distance plates
  RANGE_TAGS: 8600,// Range target badges (placed below target tokens)
  ACTIVE: 9000,    // Active Move / Charge / Reaction overlays
  LABELS: 9200,    // v0.0.725: the "Show Conditions" text plates under each token
  FLOAT: 9500      // v0.0.613: the floating damage numbers and the impact flashes, over every overlay
};

const plateSpots = new Map();   // group -> its claims, in the order they were made
/** Which group's plates choose first (v0.1.26, Lucas: "it still looks odd"): a fixed order, so the same plates get the same places whichever overlay was redrawn last. */
const PLATE_ORDER = ["marknudge", "rx", "flank", "loe", "leanpv", "fear", "range"];   // the signs that wait for an answer first: lines that come and go never move them
const plateRank = g => { const i = PLATE_ORDER.indexOf(g); return i < 0 ? PLATE_ORDER.length : i; };
/** Pure: the free place nearest to a claim's own ({ x, y, w, h, prefer, pad, aside }) among the boxes already placed: beside them on the same line
 *  when a small step (aside: half a square) is enough, so it still stands over its own token, else a line further away from it. */
export function plateSpot({ x, y, w, h, prefer = "up", pad = 4, aside = 50 }, taken = []) {
  const reach = Math.min(w / 2, aside);
  const dir = prefer === "down" ? 1 : -1, step = h + pad;
  const free = (cx, cy) => !taken.some(p => Math.abs(p.x - cx) < (p.w + w) / 2 + pad - 0.01 && Math.abs(p.y - cy) < (p.h + h) / 2 + pad - 0.01);
  const best = (side, lines) => {
    let got = null;
    for (let k = side === dir ? 0 : 1; k <= lines; k++) {
      const cy = y + side * k * step, near = taken.filter(p => Math.abs(p.y - cy) < (p.h + h) / 2 + pad);
      for (const cx of [x, ...near.flatMap(p => { const by = (p.w + w) / 2 + pad; return [p.x + by, p.x - by]; })]) {
        const cost = Math.abs(cx - x) * 0.7 + k * step;
        if (Math.abs(cx - x) <= reach && (!got || cost < got.cost) && free(cx, cy)) got = { x: cx, y: cy, cost };
      }
    }
    return got;
  };
  const at = best(dir, 8) ?? best(-dir, 6) ?? { x, y };
  return { x: at.x, y: at.y };
}
/** Every claim's place again, in the fixed order: a label that must step aside is moved, one that is gone from the map gives its place up. */
function layPlates() {
  for (const [group, list] of plateSpots) plateSpots.set(group, list.filter(c => !c.label?.destroyed));
  const all = [...plateSpots].sort((a, b) => plateRank(a[0]) - plateRank(b[0])).flatMap(([, list]) => list), taken = all.filter(c => c.fixed);
  for (const c of all) {
    if (c.fixed) continue;
    const at = plateSpot(c, taken);
    taken.push({ ...at, w: c.w, h: c.h });
    if (c.at && c.at.x === at.x && c.at.y === at.y) continue;
    c.at = at;
    c.label?.position?.set(at.x, at.y + c.drop);
  }
}
/** Clear all claimed label rectangles for an overlay group (e.g. "flank", "loe", "range"). */
export function clearPlateSpots(group) { if (plateSpots.delete(group)) layPlates(); }
/**
 * Claim a place (a center x, y) for a label of size w×h in `group` that covers no other overlay's label and stays near its anchor.
 * prefer: "up" (default, above token) or "down" (below token). label: the label itself, put there now and moved whenever another overlay's label
 * makes it step aside; drop: how far its own origin is under its center. fixed: it stays where it is, and the others go round it.
 */
export function claimPlateSpot(group, x, y, w, h, { prefer = "up", pad = 4, label = null, drop = 0, fixed = false } = {}) {
  const c = { x, y, w, h, prefer, pad, aside: (Number(globalThis.canvas?.grid?.size) || 100) / 2, label, drop, fixed, at: fixed ? { x, y } : null };
  if (!plateSpots.has(group)) plateSpots.set(group, []);
  plateSpots.get(group).push(c);
  layPlates();
  return { ...c.at };
}

/* ------------------------------------------------------------------ v0.0.613 (playtest 24, B2: "Overlays are under the token")
 * Every map overlay goes through addOnTop, the one place that decides its layer. A tier is a name in Z. The floor tiers (FLOOR, RINGS: the light
 * tint, the range and aura perimeters) stay under the tokens on purpose; every other tier is drawn above the tokens. Foundry's interface group
 * sorts its layers by zIndex, and a layer's zIndex is not fixed (an active layer can be raised), so a fixed 9000 was not enough: an upper tier
 * is placed above the highest Foundry layer in the interface group, kept in its order (AREA < FLANK < LOE < RANGE_TAGS < ACTIVE < LABELS < FLOAT), and every
 * overlay is placed again when a canvas layer is activated or the canvas is drawn. */
export const FLOOR_MAX = Z.RINGS;
/** Pure: the zIndex of an overlay of tier `tier`, given the zIndex of the host's own (Foundry) layers. Floor tiers keep their value; an upper
 *  tier stays at its value when it is already above every layer, else it goes above the highest one, at the same distance from FLANK. */
export function zAbove(tier, layerZs = []) {
  const t = Number(tier) || 0;
  if (t <= FLOOR_MAX) return t;
  const top = Math.max(0, ...layerZs.map(Number).filter(Number.isFinite));
  return Math.max(t, top + 1 + Math.max(0, t - Z.AREA));
}
const isOurs = c => c?.twod12Tier != null;
/** The zIndex of the host's other children (Foundry's layers and groups; not our overlays). */
function layerZs(host) {
  const Layer = globalThis.foundry?.canvas?.layers?.CanvasLayer ?? globalThis.CanvasLayer;
  return (host?.children ?? []).filter(c => !isOurs(c) && (!Layer || c instanceof Layer)).map(c => c.zIndex);
}
/** Place every overlay of the host again (a layer was activated: its zIndex may have changed). */
export function raiseOverlays(host = globalThis.canvas?.interface) {
  if (!host?.children) return 0;
  const zs = layerZs(host);
  let n = 0;
  for (const c of host.children) if (isOurs(c)) { const z = zAbove(c.twod12Tier, zs); if (c.zIndex !== z) { c.zIndex = z; n++; } }
  if (n) { host.sortableChildren = true; host.sortDirty = true; }
  return n;
}
let raiseHooked = false;
function hookRaise() {
  if (raiseHooked || !globalThis.Hooks?.on) return;
  raiseHooked = true;
  const again = () => { try { raiseOverlays(); } catch (e) { /* no canvas */ } };
  for (const h of ["canvasReady", "activateCanvasLayer", "activateTokenLayer", "activateTemplateLayer", "activateDrawingsLayer", "activateRegionLayer"]) Hooks.on(h, again);
}

/** v0.0.467 (Lucas, checklist v0.0.466: Charge's overlay "is below tokens"): a map note goes on the interface layer above the tokens.
 *  v0.0.613: the one way every overlay reaches the map (B2); `z` is a tier of Z. Returns the object. */
export function addOnTop(obj, z = Z.ACTIVE) {
  const host = globalThis.canvas?.interface ?? globalThis.canvas?.stage;
  if (!host || !obj) return obj;
  hookRaise();
  try { host.sortableChildren = true; obj.twod12Tier = z; obj.zIndex = zAbove(z, layerZs(host)); } catch (e) { /* an old canvas */ }
  host.addChild(obj);
  return obj;
}

/* ------------------------------------------------------------------ v0.0.515: lines on the map show for 5 seconds
 * Lucas, 2026-11-25 (the Hide indicator): "After 5 seconds, it goes away, you must select or hover the token again to show it. Reducing clutter.
 * I think this should be applied to all lines drawn". Each overlay that draws lines (Line of Effect, Flanking, Hide) hands its container here by a
 * key; it shows for LINE_SHOW_MS after the last "show" (a token selected, hovered or targeted, or the overlay turned on), then fades out. A redraw
 * keeps the time left, so moving tokens don't keep the lines up. */
export const LINE_SHOW_MS = 5000;
const lineFades = new Map();   // key -> { obj, until, t }
let lineShowUntil = 0;
/** Pure: is a line still shown at `now`? */
export const lineShown = (until, now = Date.now()) => Number(until) > now;
function lineFadeOut(e) {
  const o = e?.obj;
  if (!o || o.destroyed) return;
  if (!motionOn()) { o.alpha = 0; return; }
  const gen = e.gen;
  const t0 = performance.now();
  const step = () => {
    if (e.gen !== gen || o.destroyed) { e.raf = 0; return; }
    const k = (performance.now() - t0) / 400;
    o.alpha = Math.max(0, 1 - k);
    if (k < 1) e.raf = requestAnimationFrame(step);
    else e.raf = 0;
  };
  e.raf = requestAnimationFrame(step);
}
function lineReveal(e) {
  if (!e?.obj || e.obj.destroyed) return;
  clearTimeout(e.t);
  if (e.raf) { try { cancelAnimationFrame(e.raf); } catch (err) { /* gone */ } e.raf = 0; }
  e.gen = (e.gen || 0) + 1;
  const left = e.until - Date.now();
  if (!lineShown(e.until)) { e.obj.alpha = 0; return; }
  e.obj.alpha = 1;
  e.t = setTimeout(() => lineFadeOut(e), left);
}
/** Show every overlay's lines again for 5 seconds (a selection, a hover, a target, an overlay turned on). */
export function showLines() {
  lineShowUntil = Date.now() + LINE_SHOW_MS;
  for (const e of lineFades.values()) { e.until = lineShowUntil; lineReveal(e); }
}
/** An overlay drew its lines in `obj`: it shows for the time left (a new key shows for 5 seconds). */
export function trackLines(key, obj) {
  const e = lineFades.get(key) ?? { until: Math.max(lineShowUntil, Date.now() + LINE_SHOW_MS), gen: 0, raf: 0 };
  e.obj = obj; lineFades.set(key, e); lineReveal(e);
}
/** The overlay was turned off: forget its key (the next time it is on, it shows for 5 seconds). */
export const untrackLines = key => {
  const e = lineFades.get(key);
  if (e) { clearTimeout(e.t); if (e.raf) try { cancelAnimationFrame(e.raf); } catch (err) { /* gone */ } e.gen = (e.gen || 0) + 1; }
  lineFades.delete(key);
};
let lineHooks = false;
export function registerLineFade() {
  if (lineHooks) return; lineHooks = true;
  Hooks.on("controlToken", (t, on) => { if (on) showLines(); });
  Hooks.on("hoverToken", (t, on) => { if (on) showLines(); });
  Hooks.on("targetToken", user => { if (user === game.user) showLines(); });
  Hooks.on("canvasTearDown", () => {
    for (const key of [...lineFades.keys()]) untrackLines(key);
    ripples.clear();
    rippleOrigins.clear();
    stopTicker();
  });
}
