// The token's Health bar and the marks of its state (below token.effects, the marks and the bars):
//   - the bar: Vigor and Resolve over Grit, the picture healthshape.mjs draws for the look the player picked (Lucas, 2026-12-31),
//     turned into a texture once for each set of numbers and shared by every token that shows them; a hit's ghost fades over it.
//   - Guard: a flat crown bar above it. A Minion: its ticks.
//   - the state: a rim and a ribbon for Bloodied, Strained, both, Down (Dying / Shattered / Unconscious / Desperate); a faded Dead one.
import { mapSvg, shapeSlots, shapeFoot, healthOfSys, ghostShare } from "./healthshape.mjs";
import { boxesOf, statesOf, npcDownWord } from "./healthboxes.mjs";
import { lookNow } from "./theme.mjs";

const COLORS = {
  vigor: 0xc23b32,
  track: 0x14110e,
  guard: 0x74bee8,
  guardTrack: 0x0e151d,
  guardEdge: 0x3d6485,
  // Bar frame borders by state
  frameNormal: 0x7d6844,
  frameBloodied: 0xdf5b50,
  frameStrained: 0x74a4ef,
  frameBoth: 0xc986a8,
  frameDown: 0xe6be5a,
  frameDead: 0x5b5854
};

const RIBBON_STYLE = {
  dead:        { bg: 0x1a1a1c, border: 0x75736e, text: "#c7c5c0" },
  dying:       { bg: 0x240a0a, border: 0xe0584c, text: "#ffb0a8" },
  shattered:   { bg: 0x0a1324, border: 0x6698ec, text: "#b5d2ff" },
  unconscious: { bg: 0x1a1c20, border: 0x8c94a3, text: "#e6e9f0" },
  desperate:   { bg: 0x2a1426, border: 0xd978c4, text: "#ffd6f5" },
  both:        { bg: 0x241322, border: 0xc77ab8, text: "#f5d0eb" },
  bloodied:    { bg: 0x280c0b, border: 0xd64e44, text: "#ffada6" },
  strained:    { bg: 0x0c162b, border: 0x5d8fe0, text: "#b5d2ff" }
};

/** Pure: what a token shows (unit-tested without PIXI): its state, its ribbon, its Guard's length on a bar `w` long. npc: an NPC that is Down dies or falls Unconscious. */
export function planHealthBar(sys = {}, statuses = new Set(), w = 100, npc = false) {
  const nn = v => Math.max(0, Number(v) || 0), d = sys?.damage ?? {}, box = boxesOf(sys), minion = !!sys?.isMinion;
  const pool = Math.max(1, nn(sys?.pool) || box.v + box.r + box.g), vTot = nn(d.bodyLethal) + nn(d.bodyNonlethal), rTot = nn(d.mindLethal) + nn(d.mindNonlethal), nl = nn(d.bodyNonlethal) + nn(d.mindNonlethal);
  const hpLeft = Math.max(0, pool - vTot - rTot), guard = nn(sys?.guard), st = statesOf(box, vTot, rTot);
  const has = k => !!statuses?.has?.(k), dead = has("dead");
  const down = !dead && (sys?.handStates ? !!sys.atZero : st.down);   // v0.1.52: set by hand
  // a Minion at 1 tick left counts as Bloodied or Strained (data.mjs, roundrules.mjs minionState)
  const bloodied = !dead && (minion || sys?.handStates ? !!sys.bloodied : st.bloodied), strained = !dead && (minion || sys?.handStates ? !!sys.strained : st.strained);

  let downState = null;
  if (down) {
    if (npc) downState = npcDownWord({ lethal: vTot + rTot - nl, nonlethal: nl, handStates: sys?.handStates }, statuses);
    else if (has("dying")) downState = "Dying";
    else if (has("shattered")) downState = "Shattered";
    else if (has("desperate")) downState = "Desperate";
    else if (has("unconscious")) downState = "Unconscious";
    else if (nl * 2 > vTot + rTot) downState = "Unconscious";   // until the choice is made
    else downState = sys?.dominant === "Mind" ? "Shattered" : sys?.dominant === "Body" || vTot >= rTot ? "Dying" : "Shattered";
  }
  const guardW = !dead && guard > 0 ? Math.max(3, Math.min(w, (guard / pool) * w)) : 0;
  const frame = dead ? "dead" : down ? "down" : bloodied && strained ? "both" : bloodied ? "bloodied" : strained ? "strained" : "normal";
  let overlay = null;
  if (dead) overlay = { kind: "dead", label: "Dead" };
  else if (down) overlay = { kind: downState.toLowerCase().split(" ").at(-1), label: downState };   // "Dead or Unconscious", until the GM chooses: the gray ribbon
  else if (bloodied && strained) overlay = { kind: "both", label: "Bloodied \u00b7 Strained" };
  else if (bloodied) overlay = { kind: "bloodied", label: "Bloodied" };
  else if (strained) overlay = { kind: "strained", label: "Strained" };
  return { pool, hpLeft, guard, dead, down, downState, bloodied, strained, frame, overlay, guardW, ticks: minion ? { max: pool, left: hpLeft } : null };
}

/* ------------------------------------------------------------------ PIXI v7 / v8 drawing helpers */
function rect(g, x, y, w, h, color, alpha = 1) {
  if (w <= 0 || h <= 0) return;
  if (typeof g.beginFill === "function") { g.beginFill(color, alpha); g.drawRect(x, y, w, h); g.endFill(); }
  else { g.rect(x, y, w, h); g.fill({ color, alpha }); }
}

export function roundRectFill(g, x, y, w, h, r, color, alpha = 1) {
  if (w <= 0 || h <= 0) return;
  if (typeof g.beginFill === "function") { g.beginFill(color, alpha); g.drawRoundedRect(x, y, w, h, r); g.endFill(); }
  else { g.roundRect(x, y, w, h, r); g.fill({ color, alpha }); }
}

export function roundRectStroke(g, x, y, w, h, r, width, color, alpha = 1) {
  if (w <= 0 || h <= 0) return;
  if (typeof g.lineStyle === "function") { g.lineStyle(width, color, alpha); g.drawRoundedRect(x, y, w, h, r); g.lineStyle(0); }
  else { g.roundRect(x, y, w, h, r); g.stroke({ width, color, alpha }); }
}

function circleFill(g, cx, cy, r, color, alpha = 1) {
  if (r <= 0) return;
  if (typeof g.beginFill === "function") { g.beginFill(color, alpha); g.drawCircle(cx, cy, r); g.endFill(); }
  else { g.circle(cx, cy, r); g.fill({ color, alpha }); }
}

function circleStroke(g, cx, cy, r, width, color, alpha = 1) {
  if (r <= 0) return;
  if (typeof g.lineStyle === "function") { g.lineStyle(width, color, alpha); g.drawCircle(cx, cy, r); g.lineStyle(0); }
  else { g.circle(cx, cy, r); g.stroke({ width, color, alpha }); }
}

/* ------------------------------------------------------------------ the bar's picture */
const PICS = new Map(), WAIT = new Map(), KEEP = 240, SHARP = 3;   // SHARP: pixels of the picture for one of the drawing, so it holds when zoomed in
/** The texture for these numbers, or null while it is made (then `done` runs). The oldest go when there are too many. */
function pictureOf(size, W, h, classic, done) {
  const key = `${classic ? "c" : "m"}|${size}|${W}|${Object.values(h).join(",")}`, had = PICS.get(key);
  if (had) { PICS.delete(key); PICS.set(key, had); return had; }
  if (WAIT.has(key)) WAIT.get(key).push(done);   // another token asked for the same one
  else {
    WAIT.set(key, [done]);
    (async () => {
      const d = mapSvg(size, W, h, { classic, scale: SHARP }), img = new Image();
      img.src = `data:image/svg+xml,${encodeURIComponent(d.svg)}`;
      await img.decode();
      const cv = document.createElement("canvas"); cv.width = Math.ceil(d.w * SHARP); cv.height = Math.ceil(d.h * SHARP);
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      PICS.set(key, { tex: PIXI.Texture.from(cv), w: d.w, h: d.h, pad: d.pad, used: 0 });
      for (const [k, p] of PICS) { if (PICS.size <= KEEP) break; if (!p.used) { PICS.delete(k); p.tex.destroy(true); } }
    })().catch(e => console.warn("twod12 | the token's Health picture", e)).finally(() => { const all = WAIT.get(key) ?? []; WAIT.delete(key); if (PICS.has(key)) for (const f of all) f(); });
  }
  return null;
}
/** Puts a picture on the bar (the one before it is let go), or takes it off (null). */
function setPicture(bar, p) {
  let sp = bar.twod12Pic;
  if (sp?.destroyed) sp = null;
  if (sp && sp.twod12Of === p) return sp;
  if (sp) { sp.twod12Of.used--; bar.removeChild(sp); sp.destroy(); bar.twod12Pic = null; }
  if (!p) return null;
  sp = new PIXI.Sprite(p.tex); sp.twod12Of = p; p.used++;
  sp.once?.("destroyed", () => { if (bar.twod12Pic === sp) { p.used--; bar.twod12Pic = null; } });   // the token went with its bar
  bar.addChildAt(sp, 0); bar.twod12Pic = sp;
  return sp;
}

/* ------------------------------------------------------------------ the bar */
const SEEN = new WeakMap();   // a token's numbers when its bar was last drawn, and its last hit's ghost
/** Pure: where a token's bar goes: the drawing 104 wide on a token of 100, its foot on the token's lower edge; a token under a square (w / grid) takes the
 *  lower bars. */
export function barPlace(w, tall, grid = 100) {
  const scale = Math.max(0.35, (grid / 100) * (tall >= 2 ? 1.25 : 1)), size = w < grid * 0.75 ? "t50" : "t100", W = Math.round((w / scale) * 1.04);
  return { scale, size, W, H: shapeFoot(size), x: -0.02 * w };
}
const CROWN = 7;   // Guard's line over the bars, with its edges and the room under it
/** Pure: the top of the bars on a token h tall (its Guard above it too): the state's ribbon stands over it. */
export const barTop = (h, at, guard = false) => h * 1.005 - (at.H + (guard ? CROWN : 0)) * at.scale;
function draw(token, number, bar) {
  const s = token.actor.system, w = token.w, grid = canvas.dimensions.size, p = planHealthBar(s, token.actor.statuses, w, token.actor.type === "npc");
  bar.clear();
  bar.twod12Ghost?.clear?.();
  if (p.ticks) {
    setPicture(bar, null);
    const h = Math.max(grid / 11, 9) * (token.document.height >= 2 ? 1.5 : 1), gh = p.guardW > 0 ? Math.max(3.5, Math.round(h * 0.36)) + 2 : 0, barY = gh ? gh + 2 : 0, alpha = p.dead ? 0.6 : 1;
    const color = { dead: COLORS.frameDead, down: COLORS.frameDown, both: COLORS.frameBoth, bloodied: COLORS.frameBloodied, strained: COLORS.frameStrained }[p.frame] ?? COLORS.frameNormal;
    if (gh) crown(bar, 0, 0, w, gh, p.guardW);
    for (const seg of planMinionTicks(p.ticks.max, p.ticks.left, w)) {
      rect(bar, seg.x - 1, barY - 1, seg.w + 2, h + 2, 0x000000, 0.55 * alpha);
      rect(bar, seg.x, barY, seg.w, h, seg.filled && !p.dead ? COLORS.vigor : COLORS.track, alpha);
      roundRectStroke(bar, seg.x, barY, seg.w, h, 1, 1.2, color, 0.95 * alpha);
    }
    bar.position.set(0, number === 0 ? token.h - barY - h : 0);
    return;
  }
  const at = barPlace(w, token.document.height, grid), h = healthOfSys(s), classic = lookNow() === "classic", mine = SEEN.get(token) ?? {};
  if (p.dead) h.v = h.g = h.r = h.nl = 0;
  const pic = pictureOf(at.size, at.W, h, classic, () => { if (!token.destroyed) token.renderFlags?.set?.({ refreshBars: true }); });
  const sp = pic ? setPicture(bar, pic) : bar.twod12Pic;   // while it is made, the one before stays
  if (sp && !sp.destroyed) { const q = sp.twod12Of; sp.scale.set(at.scale / SHARP); sp.position.set(at.x - q.pad * at.scale, -q.pad * at.scale); sp.alpha = p.dead ? 0.6 : 1; }
  // Guard: the crown over line 1, where the fills are
  if (p.guardW > 0) { const l = shapeSlots(at.size, at.W, h), x = at.x + l.v.x * at.scale, len = (l.xe - l.v.x) * at.scale, gh = 4.2 * at.scale; crown(bar, x, -gh - 1.4 * at.scale, len, gh, Math.max(3, Math.min(len, (p.guard / p.pool) * len))); }
  bar.position.set(0, number === 0 ? barTop(token.h, at) : 0);
  if (pic) {
    const was = mine.h;
    if (was && was.vm === h.vm && was.rm === h.rm && ["v", "g", "r"].some(k => h[k] < was[k]) && !["v", "g", "r"].some(k => h[k] > was[k])) { mine.from = was; mine.at = performance.now(); }
    else if (was && ["v", "g", "r"].some(k => h[k] !== was[k])) mine.from = null;
    mine.h = h; SEEN.set(token, mine);
    ghost(token, bar, at, classic);
  }
}
function crown(g, x, y, w, h, fill) {
  rect(g, x - 1, y - 1, w + 2, h + 2, COLORS.guardEdge, 0.85);
  rect(g, x, y, w, h, COLORS.guardTrack, 0.95);
  rect(g, x, y, fill, h, COLORS.guard, 0.95);
}
/** The last hit: what it took stays pale for a moment, then shrinks onto the new edge. */
function ghost(token, bar, at, classic) {
  const mine = SEEN.get(token), tk = globalThis.canvas?.app?.ticker;
  if (!mine?.from || mine.run || !tk || globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
  if (!bar.twod12Ghost || bar.twod12Ghost.destroyed) { bar.twod12Ghost = new PIXI.Graphics(); bar.addChild(bar.twod12Ghost); }
  const step = () => {
    const g = bar.twod12Ghost, share = mine.from ? ghostShare(performance.now() - mine.at, classic) : 0;
    if (!g || g.destroyed || token.destroyed || share <= 0) { tk.remove(step); mine.run = null; mine.from = null; if (g && !g.destroyed) g.clear(); return; }
    g.clear();
    const l = shapeSlots(at.size, at.W, mine.h), full = { v: mine.h.vm, g: mine.h.gm, r: mine.h.rm };
    for (const k of ["v", "g", "r"]) { const lost = (mine.from[k] - mine.h[k]) * share, r = l[k]; if (lost > 0 && full[k]) rect(g, at.x + (r.x + r.w * mine.h[k] / full[k]) * at.scale, r.y * at.scale, r.w * lost / full[k] * at.scale, r.h * at.scale, 0xf6efe2, 0.6); }
  };
  mine.run = step; tk.add(step); step();
}

/** Pure: segmented tick boxes across width `w` for a Minion's canvas HP bar. */
export function planMinionTicks(max, left, w = 100, gap = 3) {
  const n = Math.max(1, Math.trunc(Number(max) || 1));
  const cur = Math.max(0, Math.min(n, Math.trunc(Number(left) || 0)));
  const segW = Math.max(2, (w - gap * (n - 1)) / n);
  return Array.from({ length: n }, (_, k) => ({ x: k * (segW + gap), w: segW, filled: k < cur }));
}

/* ------------------------------------------------------------------ Token State Overlays (Rim Vignette + Micro-Ribbon + Faded Dead) */
function applyDeadFilter(token, isDead) {
  const mesh = token?.mesh;
  if (!mesh || mesh.destroyed) return;
  const cur = Array.isArray(mesh.filters) ? mesh.filters : [];
  const has = cur.some(f => f?._twod12Dead);
  if (isDead && !has) {
    try {
      const CM = PIXI.ColorMatrixFilter ?? PIXI.filters?.ColorMatrixFilter;
      if (!CM) return;
      const flt = new CM();
      flt.desaturate();
      if (typeof flt.brightness === "function") flt.brightness(0.72, true);
      flt._twod12Dead = true;
      mesh.filters = [...cur, flt];
    } catch (e) { /* PIXI filter unavailable */ }
  } else if (!isDead && has) {
    const next = cur.filter(f => !f?._twod12Dead);
    mesh.filters = next.length ? next : null;
  }
}

function drawStateOverlay(token) {
  if (!token || token.destroyed) return;
  const existing = token.children?.filter(c => c.name === "twod12-state-overlay") ?? [];
  const actor = token.actor;
  if (!actor?.system?.pool) {
    existing.forEach(c => { token.removeChild(c); c.destroy({ children: true }); });
    applyDeadFilter(token, false);
    return;
  }

  const w = token.w ?? (token.document?.width ?? 1) * (canvas.grid?.size ?? 100);
  const h = token.h ?? (token.document?.height ?? 1) * (canvas.grid?.size ?? 100);
  const p = planHealthBar(actor.system, actor.statuses, w, actor.type === "npc");

  applyDeadFilter(token, p.dead);
  if (!p.overlay) {
    existing.forEach(c => { token.removeChild(c); c.destroy({ children: true }); });
    return;
  }

  // the ribbon stands clear of the bars and of Guard's line
  const place = barPlace(w, token.document?.height, canvas.dimensions?.size ?? canvas.grid?.size ?? 100), top = p.ticks ? h : barTop(h, place, p.guardW > 0);
  const key = `${w}|${h}|${p.overlay.kind ?? ""}|${p.overlay.label ?? ""}|${Math.round(top)}`;
  const anchorIndices = [token.effects, token.bars, ...(token.children?.filter(c => c.name === "twod12-quarry") ?? [])]
    .map(c => (c ? token.children.indexOf(c) : -1))
    .filter(i => i >= 0);
  const anchor = anchorIndices.length ? Math.min(...anchorIndices) : -1;
  if (existing.length === 1 && !existing[0].destroyed && existing[0].__twod12Key === key) {
    const curIdx = token.children.indexOf(existing[0]);
    if (anchor >= 0 && curIdx > anchor) token.setChildIndex?.(existing[0], anchor);
    return;
  }
  existing.forEach(c => { token.removeChild(c); c.destroy({ children: true }); });

  const box = new PIXI.Container();
  box.name = "twod12-state-overlay";
  box.__twod12Key = key;
  box.eventMode = "none";

  const g = new PIXI.Graphics();
  const cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.48;

  // Rim vignette rings (subtle for Bloodied/Strained, darker full veil for Down/Dead)
  if (p.overlay.kind === "dead") {
    circleFill(g, cx, cy, r, 0x101012, 0.42);
    circleStroke(g, cx, cy, r * 0.94, Math.max(2, r * 0.12), 0x0c0c0e, 0.55);
  } else if (p.down) {
    circleFill(g, cx, cy, r, 0x100c0a, 0.34);
    const tint = p.overlay.kind === "dying" ? 0x9b1a14 : p.overlay.kind === "shattered" ? 0x244ea8 : p.overlay.kind === "desperate" ? 0x7d3270 : 0x3b404a;
    circleStroke(g, cx, cy, r * 0.92, Math.max(2.5, r * 0.16), tint, 0.52);
  } else if (p.overlay.kind === "bloodied") {
    circleStroke(g, cx, cy, r * 0.86, Math.max(2, r * 0.16), 0x9b1a14, 0.28);
    circleStroke(g, cx, cy, r * 0.95, Math.max(2, r * 0.1), 0xc32820, 0.52);
  } else if (p.overlay.kind === "strained") {
    circleStroke(g, cx, cy, r * 0.86, Math.max(2, r * 0.16), 0x244ea8, 0.28);
    circleStroke(g, cx, cy, r * 0.95, Math.max(2, r * 0.1), 0x4882e8, 0.52);
  } else if (p.overlay.kind === "both") {
    circleStroke(g, cx, cy, r * 0.86, Math.max(2, r * 0.16), 0x7c2c66, 0.32);
    circleStroke(g, cx, cy, r * 0.95, Math.max(2, r * 0.1), 0xb85c9c, 0.54);
  }

  // Micro-ribbon pill positioned cleanly inside lower token area (clear of Guard-crowned HP bar)
  const st = RIBBON_STYLE[p.overlay.kind] ?? RIBBON_STYLE.bloodied;
  const fontSize = Math.max(8, Math.min(18, w * (p.overlay.kind === "both" ? 0.072 : 0.088)));
  const PT = globalThis.foundry?.canvas?.containers?.PreciseText ?? globalThis.PreciseText ?? globalThis.PIXI.Text;
  const txt = new PT(p.overlay.label, {
    fontFamily: "Signika, system-ui, sans-serif",
    fontSize,
    fontWeight: "800",
    letterSpacing: p.overlay.kind === "dead" ? 1.4 : 0.8,
    fill: st.text
  });
  txt.anchor?.set?.(0.5);

  const padX = Math.max(5, w * 0.055), padY = Math.max(2, h * 0.018);
  const pillW = Math.min(w * 0.96, txt.width + padX * 2);
  const pillH = txt.height + padY * 2;
  const pillY = Math.min(h * (p.down || p.dead ? 0.68 : 0.72), top - pillH / 2 - 1);

  roundRectFill(g, cx - pillW / 2, pillY - pillH / 2, pillW, pillH, 3, st.bg, 0.92);
  roundRectStroke(g, cx - pillW / 2, pillY - pillH / 2, pillW, pillH, 3, 1.2, st.border, 0.9);
  txt.position.set(cx, pillY);

  box.addChild(g, txt);

  // Insert below token.effects, token.bars, and marks so overlays never obscure HUD icons or bars
  const nextAnchors = [token.effects, token.bars, ...(token.children?.filter(c => c.name === "twod12-quarry") ?? [])]
    .map(c => (c ? token.children.indexOf(c) : -1))
    .filter(i => i >= 0);
  if (nextAnchors.length) token.addChildAt(box, Math.min(...nextAnchors));
  else token.addChild(box);

  // One-shot 180ms rim settle when crossing into a new state threshold
  const prevKind = token.__twod12StateKind ?? "";
  token.__twod12StateKind = p.overlay.kind ?? "";
  if (prevKind !== p.overlay.kind && globalThis.canvas?.app?.ticker) {
    if (p.down && !["dying", "shattered", "desperate", "unconscious", "dead"].includes(prevKind)) {
      import("./rollaudio.mjs").then(m => m.playRollCue("stateDrop")).catch(() => {});
    }
    const reduced = !!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (!reduced) {
      box.pivot?.set?.(cx, cy);
      box.position?.set?.(cx, cy);
      const t0 = performance.now(), dur = 180, tk = canvas.app.ticker;
      const step = () => {
        if (box.destroyed) { tk.remove(step); return; }
        const u = Math.min(1, (performance.now() - t0) / dur);
        const e = 1 - Math.pow(1 - u, 3);
        box.scale?.set?.(1.08 - 0.08 * e);
        box.alpha = 0.4 + 0.6 * e;
        if (u >= 1) { box.scale?.set?.(1); box.alpha = 1; tk.remove(step); }
      };
      tk.add(step);
    }
  }
}

function refreshActorTokens(actor) {
  if (!actor) return;
  for (const t of actor.getActiveTokens?.() ?? []) {
    try { t.renderFlags?.set?.({ refreshBars: true }); } catch (e) { t.drawBars?.(); }
    try { drawStateOverlay(t); } catch (e) { /* overlay refresh */ }
  }
}

const STATE_STATUSES = new Set(["dead", "bloodied", "strained", "dying", "shattered", "unconscious", "desperate"]);

export function registerHealthBar() {
  const Tok = foundry.canvas?.placeables?.Token ?? globalThis.Token;
  const orig = Tok.prototype._drawBar;
  Tok.prototype._drawBar = function (number, bar, data) {
    if (data?.attribute === "health" && this.actor?.system?.pool) {
      try { draw(this, number, bar); return true; } catch (err) { console.warn("twod12 | health bar failed, using default", err); }
    }
    return orig.call(this, number, bar, data);
  };

  Hooks.on("refreshToken", token => {
    try { drawStateOverlay(token); } catch (e) { /* cosmetic */ }
  });
  Hooks.on("canvasReady", () => {
    for (const t of canvas.tokens?.placeables ?? []) {
      try { drawStateOverlay(t); } catch (e) { /* cosmetic */ }
    }
  });

  Hooks.on("twod12LookChanged", () => { for (const t of canvas?.tokens?.placeables ?? []) t.renderFlags?.set?.({ refreshBars: true }); });
  // Guard, damage, or health-state changes redraw both the token bar and the state overlay.
  Hooks.on("updateActor", (actor, change) => {
    if (change?.system?.guard === undefined && change?.system?.damage === undefined) return;
    refreshActorTokens(actor);
  });
  for (const h of ["createActiveEffect", "deleteActiveEffect", "updateActiveEffect"]) {
    Hooks.on(h, effect => {
      if (effect?.parent?.documentName !== "Actor") return;
      if ([...(effect.statuses ?? [])].some(s => STATE_STATUSES.has(s))) refreshActorTokens(effect.parent);
    });
  }
}
