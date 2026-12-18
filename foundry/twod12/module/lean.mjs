// Leaning (Cover and the Leaning Basic Action): while you are Leaning you calculate cover from one of the corners of your space, and you see from it.
// While a token is Leaning, the four corners of its space are clickable on the map (only for whoever owns it). Choosing one nudges the token a
// little toward that corner, inside its own square, so Foundry's vision and targeting use it, and cover.mjs calculates cover from that corner
// (with none chosen: from the best corner, as before). The token's square for everything else (movement, Engaged, areas, [HT], light, auras)
// stays the square it is in: flags.twod12.lean = { corner, home: { x, y } } remembers it (homePos). The nudge is not a move (options.twod12Move "lean").
// It ends with the Leaning condition, when the token really moves, or when you click the chosen corner again (back to the best corner).
import { unset } from "./util.mjs";   // v0.0.277: removing a key without the legacy "-=" syntax
import { hasCore, effectRules } from "./rulequery.mjs";
import { addOnTop, Z, GOLD, GOLD_HI } from "./mapmark.mjs";
import { moveKind } from "./moveops.mjs";   // v0.0.834: the kind of a move
const F = "twod12";
export const LEAN_NUDGE = 0.4;   // the fallback: toward the corner but still inside its own square (when walls don't allow more)
export const LEAN_OVER = 0.1;   // how far PAST the corner the viewpoint goes (in squares), so you can see around a wall that ends at the corner
export const CORNERS = { tl: [0, 0], tr: [1, 0], br: [1, 1], bl: [0, 1] };
export const CORNER_LABEL = { tl: "top-left", tr: "top-right", br: "bottom-right", bl: "bottom-left" };

/** The lean flag of a token document ({ corner, home }), or null. */
export const leanOf = doc => { try { return doc?.getFlag?.(F, "lean") ?? doc?.flags?.[F]?.lean ?? null; } catch (e) { return null; } };
/** Where the token really is: the top-left of its own square(s), whatever the nudge. */
export const homePos = doc => { const l = leanOf(doc); return l?.home ?? { x: doc?.x ?? 0, y: doc?.y ?? 0 }; };
/** A corner of a rectangle { x, y, w, h }. */
export function cornerPoint(rect, corner) { const [cx, cy] = CORNERS[corner] ?? [0, 0]; return { x: rect.x + cx * rect.w, y: rect.y + cy * rect.h }; }
/** The top-left a token takes to peek at `corner` from its home position (size = the grid size in pixels). */
export function nudgeTarget(home, corner, size, k = LEAN_NUDGE) { const [cx, cy] = CORNERS[corner] ?? [0, 0]; return { x: home.x + (cx ? 1 : -1) * k * size, y: home.y + (cy ? 1 : -1) * k * size }; }
/**
 * Where a token goes to peek at `corner` (rect = its home space { x, y, w, h }, size = the grid size): its center goes a little PAST the corner
 * (LEAN_OVER), so a wall that ends at the corner no longer hides what is around it. And, as in real life, you are also out in the open.
 * The way there is an L (out along one axis, then along the other) and must not cross a wall: that is what stops a token pressed against a long wall
 * from "leaning" through it. Tries past the corner, then the old nudge that stays inside the square. (Not exactly AT the corner: on a long wall that is a
 * point on the wall itself, where sight could leak through.)
 * blockedFn(a, b): is a wall between two points? (cover.wallBlocks). A big token moves at most 0.6 squares. Returns { x, y, mode } (the top-left).
 */
export function pickPeek(rect, corner, size, blockedFn) {
  const c = { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 }, p = cornerPoint(rect, corner), [cx, cy] = CORNERS[corner] ?? [0, 0], cap = 0.6 * size;
  const clamp = v => Math.max(-cap, Math.min(cap, v));
  for (const over of [LEAN_OVER]) {
    const sx = clamp(p.x + (cx ? 1 : -1) * over * size - c.x), sy = clamp(p.y + (cy ? 1 : -1) * over * size - c.y);
    const v = { x: c.x + sx, y: c.y + sy };
    const free = legs => !blockedFn(legs[0], legs[1]) && !blockedFn(legs[1], legs[2]);
    if (free([c, { x: v.x, y: c.y }, v])) return { x: rect.x + sx, y: rect.y + sy, mode: "past", via: { x: rect.x + sx, y: rect.y } };   // across first, then up or down
    if (free([c, { x: c.x, y: v.y }, v])) return { x: rect.x + sx, y: rect.y + sy, mode: "past", via: { x: rect.x, y: rect.y + sy } };   // up or down first, then across
  }
  const t = nudgeTarget({ x: rect.x, y: rect.y }, corner, size);
  return { ...t, mode: "inside" };
}
/**
 * The way a token walks from where it leans now to where it will lean (top-left positions): back along its old L to the center of its square,
 * then out along the new L. Never a straight line between two peeks: that line can graze the end of a wall (Foundry refuses the move) or cross it.
 * cur: the lean flag now (or null), home: the top-left of its square, to: pickPeek's result (or null to go home).
 */
export function leanRoute(cur, home, to) {
  const pts = [];
  if (cur?.via) pts.push(cur.via);
  pts.push(home);
  if (to?.via) pts.push(to.via);
  if (to) pts.push({ x: to.x, y: to.y });
  return pts.filter((p, i) => i === 0 || Math.abs(p.x - pts[i - 1].x) > 0.5 || Math.abs(p.y - pts[i - 1].y) > 0.5);
}

/** Is this update or movement the lean nudge? (the argument can be the update options, a movement operation or a movement) */
export const isLeanMove = (...args) => args.some(a => moveKind(a) === "lean");

const busy = new Map();
/** One lean at a time per token: a second click waits for the first to finish. */
function queue(doc, job) {
  const run = (busy.get(doc.id) ?? Promise.resolve()).then(job).catch(e => console.warn("twod12 | Leaning", e));
  busy.set(doc.id, run);
  return run;
}
/** Walk the token through the points (the steps jump; the last one is animated). `first` goes with the first step (the lean flag). */
async function walk(doc, pts, first = {}) {
  let extra = first;
  const steps = pts.filter(p => Math.abs(p.x - doc.x) > 0.5 || Math.abs(p.y - doc.y) > 0.5 || pts.indexOf(p) === pts.length - 1);
  for (const [i, p] of steps.entries()) {
    if (Math.abs(p.x - doc.x) <= 0.5 && Math.abs(p.y - doc.y) <= 0.5 && !Object.keys(extra).length) continue;
    await doc.update({ x: p.x, y: p.y, ...extra }, { twod12Move: "lean", animate: i === steps.length - 1 });
    extra = {};
  }
  if (Object.keys(extra).length) await doc.update(extra, { twod12Move: "lean" });
}

/** Lean toward a corner (the same corner again: back to the center). */
export function leanTo(doc, corner) {
  if (!doc?.isOwner || !CORNERS[corner] || !canvas?.grid) return null;
  return queue(doc, async () => {
    const cur = leanOf(doc);
    if (cur?.corner === corner) return goHome(doc);
    const s = canvas.grid.size, home = cur?.home ?? { x: doc.x, y: doc.y };
    let blocked = () => false;
    try { blocked = (await import("./cover.mjs")).wallBlocks; } catch (e) { console.warn("twod12 | Leaning: walls", e); }
    const to = pickPeek({ x: home.x, y: home.y, w: doc.width * s, h: doc.height * s }, corner, s, blocked);
    await walk(doc, leanRoute(cur, home, to), { [`flags.${F}.lean`]: { corner, home, mode: to.mode, via: to.via ?? null } });
  });
}
/** Back to the home square (the way it came), forgetting the corner. */
async function goHome(doc) {
  const cur = leanOf(doc);
  if (!cur?.home) return;
  await walk(doc, leanRoute(cur, cur.home, null));
  await doc.update({ ...unset(`flags.${F}.lean`) }, { twod12Move: "lean" });
}
export function leanHome(doc) { return leanOf(doc)?.home ? queue(doc, () => goHome(doc)) : Promise.resolve(); }

let layer = null, queued = false;
// v0.0.843 (the Lean redesign, Lucas: "B with A visual"): leanbar.mjs hands in the bar, the hover preview and the wall test (it needs cover.mjs,
// which imports this file): ui = { sync(token), preview(doc, corner | null), closed(rect, corner) }
let ui = {};
export const setLeanUi = o => { ui = { ...ui, ...o }; redraw(); };
export const redrawLean = () => redraw();
const redraw = () => {
  if (queued) return;
  queued = true;
  queueMicrotask(() => { queued = false; try { drawCorners(); } catch (e) { console.warn("twod12 | Leaning corners", e); } });
};
const hasCornerPeek = a => hasCore(a, "cornerPeek");
const isCornerPeekFx = e => effectRules(e).some(r => r.ruleType === "coreBehavior" && r.behavior === "cornerPeek");
/** The Leaning effects of an actor (Stop Leaning removes them). */
export const leaningEffects = a => [...(a?.effects ?? [])].filter(isCornerPeekFx);

/**
 * v0.0.843: whose corners and bar are shown: in an encounter, the creature whose turn it is, when it is Leaning and this user owns it (a GM only
 * when the token is selected or no player who owns it is on); else a selected token of this user's that is Leaning. One token, or null.
 */
export function leanSubject() {
  const ok = t => !!t?.document && t.document.isOwner && hasCornerPeek(t.actor) && (!t.document.parent || t.document.parent === canvas?.scene);
  const sel = (canvas?.tokens?.controlled ?? []).filter(ok);
  try {
    const cb = game.combat?.started ? game.combat.combatant : null, t = cb?.token?.object ?? null;
    if (t && ok(t)) {
      const playerOn = () => (game.users ?? []).some(u => u.active && !u.isGM && t.actor?.testUserPermission?.(u, "OWNER"));
      if (!game.user?.isGM || t.controlled || !playerOn()) return t;
    }
  } catch (e) { /* no encounter */ }
  return sel[0] ?? null;
}

// v0.0.843 (option A's look): gold L-brackets on the four corners of the square, each a box 0.56 of a square around its corner (the token's middle
// stays free to select and drag it); the corner picked brighter, a corner a wall closes dimmer (still clickable); hovering one shows the preview
// (leanbar.mjs); with a corner picked, a mark at the square's center takes it back there (still Leaning)
const HIT = 0.56;
function bracket(g, cx, cy, len, color, alpha, width) {
  const sx = cx ? -1 : 1, sy = cy ? -1 : 1;   // the bracket's arms point into the square
  g.lineStyle(width + 3, 0x111315, alpha * 0.6); g.moveTo(sx * len, 0); g.lineTo(0, 0); g.lineTo(0, sy * len);
  g.lineStyle(width, color, alpha); g.moveTo(sx * len, 0); g.lineTo(0, 0); g.lineTo(0, sy * len);
}
function drawCorners() {
  if (!canvas?.ready || !canvas.grid?.isSquare) return;
  // v0.0.840 (Lucas, checklist on v0.0.835: "clicking to lean stopped working"): the layer was "none", and PIXI then skips its children too, so
  // no corner took a click. "passive": the layer takes no click itself and its corners (static) do.
  if (!layer || layer.destroyed) { layer = new PIXI.Container(); layer.eventMode = "passive"; addOnTop(layer, Z.FLANK); }   // v0.0.613 (B2): above the tokens
  for (const c of layer.removeChildren()) c.destroy?.();
  const t = leanSubject();
  try { ui.sync?.(t); } catch (e) { console.warn("twod12 | Leaning bar", e); }
  if (!t) return;
  const s = canvas.grid.size, d = t.document;
  const home = homePos(d), w = d.width * s, h = d.height * s, cur = leanOf(d)?.corner;
  for (const [k, [cx, cy]] of Object.entries(CORNERS)) {
    const g = new PIXI.Graphics(), on = cur === k;
    let shut = false;
    try { shut = !!ui.closed?.({ x: home.x, y: home.y, w, h }, k); } catch (e) { shut = false; }
    bracket(g, cx, cy, s * 0.2, on ? GOLD_HI : GOLD, on ? 1 : shut ? 0.45 : 0.95, on ? 5 : 3.5);
    g.position.set(home.x + cx * w, home.y + cy * h);
    g.eventMode = "static"; g.cursor = "pointer"; g.hitArea = new PIXI.Rectangle(-HIT * s / 2, -HIT * s / 2, HIT * s, HIT * s);
    g.on("pointerdown", ev => { ev.stopPropagation(); ui.preview?.(d, null); leanTo(d, k); });   // queued: a quick second click waits
    g.on("pointerover", () => ui.preview?.(d, k));
    g.on("pointerout", () => ui.preview?.(d, null));
    layer.addChild(g);
  }
  if (cur) {
    const g = new PIXI.Graphics(), r = s * 0.09;
    g.lineStyle(2.5, GOLD, 0.95); g.beginFill(0x111315, 0.55); g.drawCircle(0, 0, r); g.endFill();
    g.beginFill(GOLD, 0.95); g.drawCircle(0, 0, r * 0.3); g.endFill();
    g.position.set(home.x + w / 2, home.y + h / 2);
    g.eventMode = "static"; g.cursor = "pointer"; g.hitArea = new PIXI.Circle(0, 0, s * 0.16);
    g.on("pointerdown", ev => { ev.stopPropagation(); ui.preview?.(d, null); leanHome(d); });
    g.on("pointerover", () => ui.preview?.(d, "center"));
    g.on("pointerout", () => ui.preview?.(d, null));
    layer.addChild(g);
  }
}

/** Tokens of an actor (a linked one on the scene, or the unlinked token itself). */
const docsOf = actor => (actor?.isToken ? [actor.token] : (actor?.getActiveTokens?.() ?? []).map(t => t.document)).filter(Boolean);

export function registerLeanHooks() {
  for (const h of ["controlToken", "refreshToken", "canvasReady", "createActiveEffect", "deleteActiveEffect", "updateToken", "updateCombat", "deleteCombat", "targetToken", "createWall", "updateWall", "deleteWall"]) Hooks.on(h, redraw);
  Hooks.on("canvasTearDown", () => { layer = null; });
  // v0.0.843: the Foundry notice is gone: the bar (leanbar.mjs) says what to do
  // Leaning ends: the token goes back to its square (done by the active GM, who can always do it).
  Hooks.on("deleteActiveEffect", async effect => {
    const a = effect.parent;
    if (!game.user.isActiveGM || !isCornerPeekFx(effect) || a?.documentName !== "Actor" || hasCornerPeek(a)) return;
    for (const d of docsOf(a)) if (leanOf(d)) await leanHome(d).catch(e => console.warn("twod12 | Leaning ends", e));
  });
  // A real move ends the nudge (the token's flag goes in the same update); the nudge itself is not a move.
  Hooks.on("preUpdateToken", (doc, changes, options) => {
    if (isLeanMove(options) || !("x" in changes || "y" in changes) || !leanOf(doc)) return;
    changes.flags ??= {};
    Object.assign(changes.flags[F] ??= {}, unset("lean"));
  });
  // After a reload: a token still nudged whose creature is no longer Leaning goes back.
  Hooks.on("canvasReady", async () => {
    if (!game.user.isActiveGM) return;
    for (const d of canvas.scene?.tokens ?? []) if (leanOf(d) && !hasCornerPeek(d.actor)) await leanHome(d).catch(() => {});
  });
}
