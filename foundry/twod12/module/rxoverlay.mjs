// v0.0.275 (pack RX-2) & v0.0.604 (Canvas & Visual Polish Pack): the Reactions map overlay on canvas.interface (Z.ACTIVE = 9000, above tokens).
// Draws the triggering Action (haloed red curved arrow with "#1" pin and "N held" plate; or pale movement path with dots, ghost start, gold
// trigger square, and dashed remaining path after Move Back), gold attention rings on waiting reactors (pulsing for urgent Interrupts, calm
// static ring for routine Triggers while an Interrupt waits — promoting automatically once the Interrupt is answered), fanned haloed arcs for
// used Reactions in the unified palette with stack-synced pins (#2, #3...), square-grid outlines for area Reactions, compact "Self · <Name>"
// chips for self-targeted Reactions, and hover dimming (28% on non-hovered items) synced with the Reaction Stack panel (.st-row).
import { ghostSprite } from "./tokenpic.mjs";   // v0.0.956: a token's picture at its size
import { addOnTop, attentionRing, plate, numberPin, zoomScale, onZoomStep, mapMoving, hoverLater, clearPlateSpots, claimPlateSpot, squarePerimeter, Z, INK, GOLD, GOLD_HI, PLATE_BG } from "./mapmark.mjs";
import { UI_HEX } from "./config.mjs";
import { stackNumbers, stackOrder } from "./stackorder.mjs";   // v0.0.638: the stack numbered 1, 2, 3 from the first to resolve
const F = "twod12";
/** Single unified Reaction palette shared with moment.mjs and stackpanel.mjs. */
export const PALETTE = ["#e8b85a", "#5ec4c0", "#b48ce0", "#7fc97f"];
const RED = 0xd15a4f, AMBER = 0xd1ad62, PIN = 0x316949, HALO = PLATE_BG;
const hex = c => (typeof c === "number" ? c : parseInt(String(c ?? UI_HEX.gold).replace("#", ""), 16) || AMBER);

const shown = new Map();   // moment id -> its state (the message's flags)
const local = { hover: null, order: new Map() };   // hover: { id, row } (row: a number or "base"); order: id -> row ids (a drag under way)
let layer = null, queued = false;

export const overlayOn = () => { try { return game.settings.get(F, "reactionOverlay") !== false; } catch (e) { return true; } };
export function registerOverlaySetting() {
  game.settings.register(F, "reactionOverlay", { name: "Reaction marks on the map", hint: "An arrow or path for the trigger, and a ring on each creature that can react.", scope: "client", config: true, type: Boolean, default: true, onChange: () => queue() });
}
/** The message was drawn or changed: show it while it is open, clear it once resolved or skipped. */
export function syncOverlay(st) {
  if (!st?.id || st.v !== 2) return;
  if (st.done) { shown.delete(st.id); local.order.delete(st.id); if (local.hover?.id === st.id) local.hover = null; }
  else shown.set(st.id, st);
  queue();
}
export function dropOverlay(id) { if (shown.delete(id)) queue(); }
export function setHover(id, row) { const h = id ? { id, row } : null; if (JSON.stringify(h) === JSON.stringify(local.hover)) return; local.hover = h; queue(); }
/** A slab is being dragged in the chat: the pins follow the order shown there (top first), before it is sent. */
export function previewOrder(id, ids) { if (ids) local.order.set(id, ids); else local.order.delete(id); queue(); }

/** Pure: resolution order of each used row (1 = resolves first), with a local drag order when there is one. */
export function pinNumbers(st, ids = null) { return stackNumbers(st?.rows ?? [], ids); }
/** Pure: the numbers the panel shows (v0.0.638, idea A: 1, 2, 3 from the first to resolve; was #1 the trigger, the top the highest). */
export function stackPinNumbers(st, ids = null) { return stackNumbers(st?.rows ?? [], ids); }
/** Pure: urgency of a waiting row — urgent Interrupts (or held damage) pulse loudly; routine Triggers stay calm while an Interrupt waits, then promote automatically once the Interrupt is answered. */
export function isUrgentWait(st, row) {
  if (!row || row.state !== "wait") return false;
  if (row.kind === "interrupt" || st?.hold) return true;
  const hasUrgent = (st?.rows ?? []).some(r => r.state === "wait" && r.kind === "interrupt");
  return !hasUrgent;
}
/** Pure: perpendicular curve offset for edge `index` among parallel/converging reaction arcs so lines never collide. */
export function arcBend(index, gs = 100, oppose = false) {
  const base = Math.round(gs * 0.42);
  const pattern = [1, -1, 1.55, -1.55, 2.05, -2.05];
  const sign = pattern[index % pattern.length];
  return Math.round(base * (oppose ? Math.abs(sign) : sign));
}

export function queue() { if (queued) return; queued = true; (globalThis.requestAnimationFrame ?? (f => setTimeout(f, 16)))(() => { queued = false; try { draw(); } catch (e) { console.warn("twod12 | Reaction overlay", e); } }); }
export function registerOverlayHooks() {
  Hooks.on("canvasTearDown", () => { layer = null; clearPlateSpots("rx"); });
  Hooks.on("canvasReady", () => { layer = null; shown.clear(); for (const m of game.messages?.contents?.slice(-40) ?? []) { const st = m.getFlag?.(F, "rx"); if (st?.v === 2 && !st.done) shown.set(st.id, st); } queue(); });
  for (const h of ["refreshToken", "updateToken", "deleteToken"]) Hooks.on(h, () => { if (shown.size) queue(); });
  onZoomStep(() => { if (shown.size || replays.size) queue(); });   // v0.1.25: at each step of the zoom, not at each frame of it
  Hooks.on("deleteChatMessage", m => { const st = m.getFlag?.(F, "rx"); if (st?.id) dropOverlay(st.id); });
  // hovering a token lights its slab in the Reaction Stack panel (and legacy resolved cards) and focuses its line
  const onHover = (tk, on) => {
    if (!shown.size || typeof document === "undefined") return;
    if (on && mapMoving()) return hoverLater("rx", tk, k => onHover(k, true));   // v0.1.25: tokens that pass under a mouse at rest
    const uuid = tk?.actor?.uuid;
    if (!uuid) return;
    document.querySelectorAll("#twod12-stack .st-row[data-actor], .twod12.rx2 [data-actor]").forEach(el => { if (el.dataset.actor === uuid) el.classList.toggle("rx-hl", !!on); });
    if (!on) return setHover(null);
    for (const st of shown.values()) {
      const r = st.rows.find(x => x.actorUuid === uuid && x.state !== "pass" && x.state !== "skip");
      if (r) return setHover(st.id, r.i);
      if (st.base?.face?.uuid === uuid || st.base?.face?.uuid === tk?.document?.uuid) return setHover(st.id, "base");
    }
  };
  Hooks.on("hoverToken", onHover);
}

/* ------------------------------------------------------------------ drawing (PIXI 7/8 on Foundry's interface layer, above tokens) */
const tokenAt = uuid => { if (!uuid) return null; let d = null; try { d = fromUuidSync(uuid); } catch (e) { d = null; } const t = d?.object ?? (d?.documentName === "Actor" ? d.getActiveTokens?.()[0] : null); return t && !t.destroyed && t.document?.parent === canvas.scene && (!t.document.hidden || game.user.isGM) ? t : null; };
const centerOf = t => t.center ?? { x: t.x + t.w / 2, y: t.y + t.h / 2 };
const shortOf = (a, b, by) => { const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1; return { x: b.x - dx / l * by, y: b.y - dy / l * by }; };

function dashQuad(g, a, ctrl, b, dash, gap) {
  const steps = Math.max(12, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 6));
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, u = 1 - t;
    pts.push({ x: u * u * a.x + 2 * u * t * ctrl.x + t * t * b.x, y: u * u * a.y + 2 * u * t * ctrl.y + t * t * b.y });
  }
  let acc = 0, drawing = true;
  for (let i = 1; i < pts.length; i++) {
    const p0 = pts[i - 1], p1 = pts[i], seg = Math.hypot(p1.x - p0.x, p1.y - p0.y);
    if (drawing) g.moveTo(p0.x, p0.y).lineTo(p1.x, p1.y);
    acc += seg;
    if (drawing && acc >= dash) { drawing = false; acc = 0; }
    else if (!drawing && acc >= gap) { drawing = true; acc = 0; }
  }
}

function arrowHead(g, from, to, color, size, alpha = 1, halo = true) {
  const ang = Math.atan2(to.y - from.y, to.x - from.x);
  const p2 = { x: to.x - size * Math.cos(ang - 0.44), y: to.y - size * Math.sin(ang - 0.44) };
  const p3 = { x: to.x - size * Math.cos(ang + 0.44), y: to.y - size * Math.sin(ang + 0.44) };
  if (halo) {
    g.lineStyle(3, HALO, 0.85 * alpha).beginFill(HALO, 0.85 * alpha).moveTo(to.x, to.y).lineTo(p2.x, p2.y).lineTo(p3.x, p3.y).closePath().endFill();
  }
  g.lineStyle(0).beginFill(color, alpha).moveTo(to.x, to.y).lineTo(p2.x, p2.y).lineTo(p3.x, p3.y).closePath().endFill();
}

function curvedArrow(g, a, z, { bend = 0, color = RED, width = 4, alpha = 1, dashed = false, halo = true, startPad = 0, endPad = 0, arrowSize = 14 } = {}) {
  const mid = { x: (a.x + z.x) / 2, y: (a.y + z.y) / 2 }, dx = z.x - a.x, dy = z.y - a.y, len = Math.hypot(dx, dy) || 1;
  const ctrl = { x: mid.x + (-dy / len) * bend, y: mid.y + (dx / len) * bend };
  const s = startPad ? shortOf(ctrl, a, startPad) : a;
  const e = endPad ? shortOf(ctrl, z, endPad) : z;
  const stroke = (sw, col, al) => {
    g.lineStyle(sw, col, al);
    if (dashed) dashQuad(g, s, ctrl, e, 12, 8);
    else g.moveTo(s.x, s.y).quadraticCurveTo(ctrl.x, ctrl.y, e.x, e.y);
  };
  if (halo) stroke(width + 4, HALO, 0.82 * alpha);
  stroke(width, color, alpha);
  arrowHead(g, ctrl, e, color, arrowSize, alpha, halo);
}

function placePlate(labels, pl, x, y, { prefer = "up", alpha = 1 } = {}) {
  const w = Math.max(40, pl.width || 80), h = Math.max(18, pl.height || 24);
  const spot = claimPlateSpot("rx", x, prefer === "down" ? y + h / 2 : y - h / 2, w, h, { prefer });
  pl.position.set(spot.x, spot.y + h / 2);
  pl.alpha = alpha;
  labels.addChild(pl);
  return pl;
}

function tag(text, color, fg, size) {
  return plate([String(text)], { fs: Math.round(size * 0.9), color: fg === 0xffffff ? INK : hex(color), warn: color === UI_HEX.vig });
}

/** A STYLE-3 square pin in the slab's color with its stack number (#2, #3...), or a small square before the order is known. */
function pin(n, size, color = PIN, alpha = 1) {
  let box;
  if (n) box = numberPin(n, { fs: size, color: hex(color) });
  else {
    box = new PIXI.Container();
    const g = new PIXI.Graphics(), s = Math.round(size * 0.75);
    g.lineStyle(1.5, PLATE_BG, 1).beginFill(hex(color), 1).drawRect(-s / 2, -s / 2, s, s).endFill();
    box.addChild(g);
    const sc = zoomScale();
    if (sc !== 1) box.scale?.set?.(sc);
  }
  box.alpha = alpha;
  return box;
}

export function draw() {
  if (!globalThis.canvas?.ready || !globalThis.PIXI) return;
  if (!layer || layer.destroyed) { layer = new PIXI.Container(); layer.name = "twod12-rxoverlay"; layer.eventMode = "none"; addOnTop(layer, Z.ACTIVE); }
  for (const c of layer.removeChildren()) c.destroy?.({ children: true });
  clearPlateSpots("rx");
  if (!overlayOn() || (!shown.size && !replays.size)) return;
  const gs = canvas.grid?.size ?? 100, fs = Math.max(13, Math.round(gs * 0.2));
  // v0.0.802 (Lucas, after the auto-checklist: "something was left on the map"): a stack whose triggering creature left the scene (the tests delete
  // their tokens, not their chat) draws nothing
  for (const st of shown.values()) if (!st.base?.face?.uuid || tokenAt(st.base.face.uuid)) drawOne(st, gs, fs);
  for (const R of replays.values()) if (R.until > Date.now() && (!R.st.snap?.scene || R.st.snap.scene === canvas.scene?.id)) drawReplay(R, gs, fs);
}

function drawPath(g, pts, { gs = 100, fs = 16, alpha = 1, dashed = false } = {}) {
  if (pts.length < 2) return;
  if (dashed) {
    for (let i = 1; i < pts.length; i++) {
      g.lineStyle(6, HALO, 0.65 * alpha);
      dashQuad(g, pts[i - 1], { x: (pts[i - 1].x + pts[i].x) / 2, y: (pts[i - 1].y + pts[i].y) / 2 }, pts[i], 10, 7);
      g.lineStyle(3, INK, 0.9 * alpha);
      dashQuad(g, pts[i - 1], { x: (pts[i - 1].x + pts[i].x) / 2, y: (pts[i - 1].y + pts[i].y) / 2 }, pts[i], 10, 7);
    }
    return;
  }
  g.lineStyle(6, HALO, 0.72 * alpha); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
  g.lineStyle(3, INK, 0.95 * alpha); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
  g.lineStyle(0); for (const p of pts.slice(1, -1)) g.beginFill(INK, 0.95 * alpha).drawCircle(p.x, p.y, Math.max(3, gs * 0.06)).endFill();
  arrowHead(g, pts[pts.length - 2], pts[pts.length - 1], INK, fs, alpha, true);
}

function drawOne(st, gs, fs) {
  const b = st.base ?? {}, g = new PIXI.Graphics(), labels = new PIXI.Container();
  layer.addChild(g, labels);
  const hov = local.hover?.id === st.id ? local.hover.row : null;
  const dim = key => (hov === null ? 1 : (hov === key ? 1 : 0.28));

  // the triggering Action (#1)
  const baseAlpha = dim("base");
  if (b.kind === "move" || b.kind === "stand") {
    const ctr = sq => ({ x: sq.x + (sq.w ?? gs) / 2, y: sq.y + (sq.h ?? gs) / 2 });
    const startC = b.start ? { x: b.start.x + ((b.start.w ?? 1) * gs) / 2, y: b.start.y + ((b.start.h ?? 1) * gs) / 2 } : null;
    const resume = b.back?.resume;
    if (resume?.remainingPath?.length > 1) {
      const spentPts = [...(startC ? [startC] : []), ...(resume.spentPath ?? []).map(ctr)].filter((p, i, a) => !i || Math.hypot(p.x - a[i - 1].x, p.y - a[i - 1].y) > 1);
      drawPath(g, spentPts, { gs, fs, alpha: baseAlpha * 0.45 });
      const remPts = resume.remainingPath.map(ctr);
      drawPath(g, remPts, { gs, fs, alpha: baseAlpha * 0.92, dashed: true });
      const mover = tokenAt(b.face?.uuid) ?? tokenAt(resume.tokenUuid);
      if (mover && resume.steps > 0) {
        const pl = plate([`${resume.steps} sq left after Stack`], { fs: Math.round(fs * 0.9) });
        placePlate(labels, pl, centerOf(mover).x, mover.y - 6, { prefer: "up", alpha: baseAlpha });
      }
    } else {
      const pts = [...(startC ? [startC] : []), ...(b.path ?? []).map(ctr)].filter((p, i, a) => !i || Math.hypot(p.x - a[i - 1].x, p.y - a[i - 1].y) > 1);
      drawPath(g, pts, { gs, fs, alpha: baseAlpha });
    }
    if (b.backAt) {
      const bw = b.backAt.w ?? gs, bh = b.backAt.h ?? gs;
      g.lineStyle(6, HALO, 0.72 * baseAlpha).drawRect(b.backAt.x + 2, b.backAt.y + 2, bw - 4, bh - 4);
      g.lineStyle(3.5, GOLD, baseAlpha).drawRect(b.backAt.x + 2, b.backAt.y + 2, bw - 4, bh - 4);
      const names = [...new Set((st.rows ?? []).filter(r => r.state === "wait" || r.state === "use").map(r => r.itemName).filter(Boolean))];
      const pl = plate(["Reaction here", names.join(", ")], { fs: Math.round(fs * 0.92) });
      placePlate(labels, pl, b.backAt.x + bw / 2, b.backAt.y - 4, { prefer: "up", alpha: baseAlpha });
    }
    if (b.start && b.face?.img) {
      try { const sp = ghostSprite(b.face.img, { x: b.start.x, y: b.start.y, w: (b.start.w ?? 1) * gs, h: (b.start.h ?? 1) * gs, alpha: 0.35 * baseAlpha }); if (sp) layer.addChildAt(sp, 0); } catch (e) { /* no image */ }
    }
    if (startC) {
      const p1 = pin("#1", Math.round(fs * 0.8), RED, baseAlpha);
      p1.position.set(b.start.x + gs * 0.14, b.start.y + (b.start.h ?? 1) * gs * 0.86);
      labels.addChild(p1);
    }
  } else for (const [k, one] of (b.targets ?? [{ uuid: b.target?.uuid, held: b.held }]).entries()) {   // v0.0.995: an arrow and what waits for each creature
    const s = tokenAt(b.face?.uuid), t = tokenAt(one.uuid);
    if (s && t && s !== t) {
      const a = centerOf(s), z = centerOf(t), len = Math.hypot(z.x - a.x, z.y - a.y) || 1;
      curvedArrow(g, a, z, { bend: -Math.min(gs, len * 0.35), color: RED, width: hov === "base" ? 7 : 4.5, alpha: baseAlpha, halo: true, startPad: s.w * 0.42, endPad: t.w * 0.48, arrowSize: fs * 1.1 });
      if (k) { /* its number once */ } else {
      const p1 = pin("#1", Math.round(fs * 0.8), RED, baseAlpha);
      p1.position.set(s.x + s.w * 0.12, s.y + s.h * 0.88);
      labels.addChild(p1); }
    }
    if (t && st.hold && one.held) {
      const bub = tag(`${one.held} held`, UI_HEX.vig, 0xffffff, fs);
      placePlate(labels, bub, centerOf(t).x, t.y + t.h + 6, { prefer: "down", alpha: baseAlpha });
    }
  }

  // the rings, the lines, the pins
  const pins = stackPinNumbers(st, local.order.get(st.id));
  const ringed = new Set();
  const usedRows = (st.rows ?? []).filter(r => r.state === "use");
  let usedIdx = 0;

  for (const r of st.rows ?? []) {
    const me = tokenAt(r.tokenUuid);
    if (!me) continue;
    const rowAlpha = dim(r.i);

    if (r.state === "wait") {
      if (!ringed.has(r.actorUuid)) {
        ringed.add(r.actorUuid);
        const urgent = isUrgentWait(st, r);
        attentionRing(labels, centerOf(me), me.w * 0.62, {
          color: urgent ? GOLD_HI : GOLD,
          width: urgent ? 4.5 : 2.2,
          hot: hov === r.i,
          pulse: urgent,
          alpha: (urgent ? 1 : 0.75) * rowAlpha,
          key: `rx:${st.id}:${r.actorUuid}`
        });
        let showName = true; try { showName = game.settings.get(F, "rxFloat") !== false; } catch (e) { showName = true; }
        const drawWaitPlate = () => {
          const names = st.rows.filter(x => x.actorUuid === r.actorUuid && x.state === "wait").map(x => x.itemName);
          const title = `${[...new Set(names)].join(" or ")}?`;
          const lines = urgent ? [title, st.hold && b.held ? `${b.targets ? b.targets.map(x => x.held).join(", ") : b.held} held · Stack / HUD` : "Answer in Stack / HUD"] : [title];
          const lb = plate(lines, { fs: Math.round(fs * (urgent ? 1.0 : 0.88)) });
          placePlate(labels, lb, centerOf(me).x, me.y - me.h * 0.12, { prefer: "up", alpha: rowAlpha });
        };
        if (showName && r.answerer === game.user.id) drawWaitPlate();
        else if (showName && game.user.isGM && !r.answerer) drawWaitPlate();
      }
      if (hov === r.i) {
        const t = tokenAt(r.targetUuid);
        if (t && t !== me) {
          const col = hex(PALETTE[usedRows.length % PALETTE.length]);
          curvedArrow(g, centerOf(me), centerOf(t), { bend: arcBend(usedRows.length, gs, false), color: col, width: 4, alpha: 0.95, dashed: true, halo: true, startPad: me.w * 0.52, endPad: t.w * 0.48, arrowSize: fs });
        }
      }
      continue;
    }

    if (r.state !== "use") continue;
    const col = hex(r.color ?? PALETTE[usedIdx % PALETTE.length]);
    const a = centerOf(me), on = hov === r.i;
    g.lineStyle(on ? 7 : 5, HALO, 0.72 * rowAlpha).drawCircle(a.x, a.y, me.w * 0.55);
    g.lineStyle(on ? 5 : 3, col, rowAlpha).drawCircle(a.x, a.y, me.w * 0.55);

    const num = pins.get(r.i);
    const p = pin(num ? `#${num}` : "", Math.round(fs * 0.85), r.color ?? PALETTE[usedIdx % PALETTE.length], rowAlpha);
    p.position.set(me.x + me.w * 0.92, me.y + me.h * 0.08);
    labels.addChild(p);

    // Square-grid area outline for area reactions (e.g. Dying Flare Emanation)
    if (Number(r.areaSquares) > 0) {
      const radPx = Number(r.areaSquares) * gs;
      squarePerimeter(g, { x: me.x - radPx, y: me.y - radPx, w: me.w + radPx * 2, h: me.h + radPx * 2 }, { color: col, halo: true, dashed: true, fillAlpha: 0.08 * rowAlpha, width: 2.5, alpha: rowAlpha });
    }

    const targets = (Array.isArray(r.targetUuids) && r.targetUuids.length ? r.targetUuids : [r.targetUuid]).map(tokenAt).filter(t => t && t !== me);
    if (targets.length) {
      targets.forEach((t, tIdx) => {
        const oppose = b.face?.uuid && (t.document?.uuid === b.face.uuid || t.actor?.uuid === b.face.uuid);
        curvedArrow(g, a, centerOf(t), {
          bend: arcBend(usedIdx + tIdx, gs, oppose),
          color: col,
          width: on ? 6.5 : 4,
          alpha: rowAlpha,
          halo: true,
          startPad: me.w * 0.55,
          endPad: t.w * 0.5,
          arrowSize: fs
        });
      });
      if (on) {
        const lb = tag(r.itemName, r.color ?? PALETTE[usedIdx % PALETTE.length], 0xffffff, Math.round(fs * 0.9));
        placePlate(labels, lb, a.x, me.y + me.h + 6, { prefer: "down", alpha: 1 });
      }
    } else {
      // Self-targeted reaction (e.g. Slip Away): compact persistent chip so it never looks like a missing arrow
      const lb = plate([`Self · ${r.itemName}`], { fs: Math.round(fs * 0.86), color: INK });
      placePlate(labels, lb, a.x, me.y + me.h + 6, { prefer: "down", alpha: rowAlpha });
    }
    usedIdx++;
  }
}

/* ------------------------------------------------------------------ v0.0.281 & v0.0.604: replay of a resolved moment */
const replays = new Map();   // moment id -> { st, label, until }
/** Draws a resolved moment on the map from where the tokens stood when it resolved, for a few seconds (a second click clears it). */
export function replayOverlay(st, { label = "", ms = 6000 } = {}) {
  if (!st?.id) return false;
  if (replays.has(st.id)) { replays.delete(st.id); queue(); return false; }
  replays.set(st.id, { st, label, until: Date.now() + ms });
  setTimeout(() => { const R = replays.get(st.id); if (R && R.until <= Date.now()) { replays.delete(st.id); queue(); } }, ms + 50);
  queue();
  return true;
}
/** Pure: the frozen positions as a map (uuid -> { x, y }); a list since v0.0.278. */
export const frozenPos = st => { const raw = st?.snap?.pos ?? []; return new Map((Array.isArray(raw) ? raw : Object.entries(raw).map(([u, p]) => ({ u, ...p }))).filter(p => Number.isFinite(p?.x)).map(p => [p.u, { x: p.x, y: p.y }])); };
function drawReplay(R, gs, fs) {
  const st = R.st, pos = frozenPos(st), b = st.base ?? {}, g = new PIXI.Graphics(), labels = new PIXI.Container(), rad = gs * 0.45;
  layer.addChild(g, labels);
  const at = u => pos.get(u) ?? null;
  const ring = (p, color, w = 3, alpha = 1) => { if (!p) return; g.lineStyle(w + 2, HALO, 0.7 * alpha).drawCircle(p.x, p.y, rad); g.lineStyle(w, hex(color), alpha).drawCircle(p.x, p.y, rad); };
  if (b.kind === "move") {
    const s = at("start"), z = at(b.face?.uuid);
    if (s && z) {
      drawPath(g, [s, z], { gs, fs, alpha: 0.95 });
      g.lineStyle(2, INK, 0.8).beginFill(INK, 0.16).drawCircle(s.x, s.y, rad * 0.85).endFill();
    }
    ring(z, UI_HEX.ink);
  } else {
    const s = at(b.face?.uuid);
    for (const z of (b.targets ?? [b.target]).map(t => at(t?.uuid))) if (s && z) curvedArrow(g, s, z, { bend: -Math.round(gs * 0.35), color: RED, width: 4.5, alpha: b.never ? 0.48 : 1, halo: true, startPad: rad, endPad: rad, arrowSize: fs * 1.1 });
    ring(s, UI_HEX.strike);
  }
  const used = stackOrder(st.rows);   // v0.0.638: in the order they resolve
  used.forEach((r, k) => {
    const a = at(r.tokenUuid), z = at(r.targetUuid);
    if (!a) return;
    const alpha = r.out?.spent ? 0.52 : 1;
    const col = hex(r.color ?? PALETTE[k % PALETTE.length]);
    ring(a, col, 3, alpha);
    const p = pin(`${k + 1}`, Math.round(fs * 0.85), r.out?.spent ? UI_HEX.border : col, alpha);
    p.position.set(a.x + rad * 0.8, a.y - rad * 0.8);
    labels.addChild(p);
    if (!z || z === a) return;
    curvedArrow(g, a, z, { bend: arcBend(k, gs, false), color: col, width: 4, alpha, halo: true, startPad: rad, endPad: rad, arrowSize: fs });
  });
  const tgt = at(b.kind === "move" ? b.face?.uuid : b.targets ? b.targets[0].uuid : b.target?.uuid);
  if (tgt && R.label) {
    const bub = tag(R.label, b.never ? UI_HEX.mute : UI_HEX.vig, 0xffffff, fs);
    placePlate(labels, bub, tgt.x, tgt.y - rad - 6, { prefer: "up" });
  }
}
