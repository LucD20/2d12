// The Area height window (v0.0.487; automatic since v0.0.933: Lucas, 2026-12-23: "I want it to pick whoever is on the map, using their general position
// on top down, including walls and line of sight from the one using it (so people cant cheat and look through walls)", "Only show who it hit", "Build by
// column"). It reads the map by itself, through one creature's eyes, and says whom an area would hit: it places and targets nothing.
// The area is template.mjs compute, heightState and areaReach, the ones an Action's placement uses, so the two can't disagree. The pictures: areapics.mjs.
import { esc } from "./util.mjs";
import { svgToPng, storeSnapshot } from "./heightcover.mjs";
import { compute, heightState, solidBy, areaReach, inHeight, tokenCells, cellCenter, knownTo, originBlocked, outOfFight } from "./template.mjs";
import * as AP from "./areaplace.mjs";
import { coverBetween, pointInLoE, wallBlocks } from "./cover.mjs";
import { perceive } from "./senses.mjs";
import { nameShown } from "./sitnames.mjs";
import { levelOf } from "./levels.mjs";
import { areaHeightHtml, mapSvg, sideSvg, sizes, aimed, shapeName, overName, COLS, ROWS, CELL, AXIS, STRIP, ZROWS, ZCAP } from "./areapics.mjs";

export { areaHeightHtml };

const ApplicationV2 = foundry.applications?.api?.ApplicationV2 ?? class {};
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const RANK = { unsensed: 0, hidden: 1, obscured: 2, clear: 3 };
const key = (x, y) => `${x},${y}`;

const isDead = t => outOfFight(t) || !!(t.actor?.statuses?.has?.("dead") || t.document?.hasStatusEffect?.("dead") || t.combatant?.defeated || t.combatant?.isDefeated || t.document?.combatant?.isDefeated);
/** The living creatures on the map this user may know of (the GM: every one). */
export const liveTokens = () => (canvas?.tokens?.placeables ?? []).filter(t => t.actor && !isDead(t) && knownTo(t));

/** Whose eyes: the selected token; else a player's own character. null: none (the GM then sees everyone). */
export function viewerOf() {
  const mine = (canvas?.tokens?.controlled ?? []).find(t => t.actor);
  if (mine) return mine;
  if (game.user?.isGM) return null;
  const id = game.user?.character?.id;
  return (id && (canvas?.tokens?.placeables ?? []).find(t => t.actor?.id === id && t.isOwner)) || null;
}

/**
 * What these eyes see: { eyes (tokens; null: everyone's, the GM's), creatures: [{ t, heard, shown }], sees(x, y) (a grid square) }. A creature is there
 * when a sense reaches it: seen (Clear, Obscured), only heard (Hidden: a "?"), or not at all, and then nothing tells of it. A square is seen when a line
 * reaches its center from the eyes, a Leaning creature's from its corner. forPlayers: a picture for the chat (names as the players see them).
 */
export function readScene(eyes, { forPlayers = false } = {}) {
  const creatures = [];
  for (const t of liveTokens()) {
    let level = "clear";
    if (eyes && !eyes.includes(t)) {
      if (t.document.hidden) continue;
      level = eyes.reduce((best, e) => {
        let l = "unsensed";
        try { l = perceive(e, t, { loe: !coverBetween(e, t)?.noLoE }).level; } catch (err) { /* nothing reaches it */ }
        return (RANK[l] ?? 0) > RANK[best] ? l : best;
      }, "unsensed");
    } else if (forPlayers && t.document.hidden) continue;
    if (!(RANK[level] > 0)) continue;
    creatures.push({ t, heard: level === "hidden", shown: nameShown({ isGM: !!game.user?.isGM && !forPlayers, mode: t.document.displayName, owner: forPlayers ? !!t.actor.hasPlayerOwner : !!t.isOwner }) });
  }
  const own = new Set((eyes ?? []).flatMap(e => tokenCells(e).map(c => key(c.j, c.i)))), cache = new Map();
  const sees = (x, y) => {
    if (!eyes) return true;
    const k = key(x, y);
    if (!cache.has(k)) cache.set(k, own.has(k) || eyes.some(e => pointInLoE(e, cellCenter(y, x))));
    return cache.get(k);
  };
  return { eyes, creatures, sees };
}

/** The walls in sight in the frame, in half squares: each piece that really blocks (an open door doesn't) and has a seen square at one of its sides. */
function wallsIn(S, fx, fy) {
  if (S.walls?.at === key(fx, fy)) return S.walls.list;   // read once a frame
  const s = canvas.grid.size, out = [];
  S.walls = { at: key(fx, fy), list: out };
  for (const w of canvas.walls?.placeables ?? []) {
    const c = w.document?.c ?? w.c;
    if (!c) continue;
    const x1 = c[0] / s - fx, y1 = c[1] / s - fy, x2 = c[2] / s - fx, y2 = c[3] / s - fy, len = Math.hypot(x2 - x1, y2 - y1);
    if (!(len > 0) || Math.max(x1, x2) < 0 || Math.max(y1, y2) < 0 || Math.min(x1, x2) > COLS || Math.min(y1, y2) > ROWS) continue;
    const n = Math.ceil(len * 2), nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
    for (let k = 0; k < n; k++) {
      const p = { x1: x1 + (x2 - x1) * k / n, y1: y1 + (y2 - y1) * k / n, x2: x1 + (x2 - x1) * (k + 1) / n, y2: y1 + (y2 - y1) * (k + 1) / n };
      const mx = (p.x1 + p.x2) / 2, my = (p.y1 + p.y2) / 2;
      if (mx < 0 || my < 0 || mx > COLS || my > ROWS) continue;
      const near = [0.3, -0.3].some(d => S.sees(Math.floor(mx + nx * d + fx), Math.floor(my + ny * d + fy)));
      if (!near) continue;
      const at = d => ({ x: (mx + nx * d + fx) * s, y: (my + ny * d + fy) * s });
      if (wallBlocks(at(0.05), at(-0.05))) out.push(p);
    }
  }
  return out;
}

/** The frame's top-left square: around the viewer and the creatures near it, the viewer always inside. */
export function frameFor(S, viewer) {
  const boxes = S.creatures.map(({ t }) => { const c = AP.creatureOf(t, tokenCells(t)); return { t, ...c }; });
  const v = boxes.find(b => b.t === viewer) ?? boxes[0];
  if (!v) { const d = canvas.dimensions?.sceneRect; const s = canvas.grid.size; return { x: Math.round(((d?.x ?? 0) + (d?.width ?? 0) / 2) / s - COLS / 2), y: Math.round(((d?.y ?? 0) + (d?.height ?? 0) / 2) / s - ROWS / 2) }; }
  const near = boxes.filter(b => Math.abs(b.x - v.x) < COLS && Math.abs(b.y - v.y) < ROWS);
  const mid = (a, size) => (Math.min(...near.map(b => b[a])) + Math.max(...near.map(b => b[a] + b.size))) / 2 - size / 2;
  return { x: clamp(Math.round(mid("x", COLS)), v.x + v.size + 1 - COLS, v.x - 1), y: clamp(Math.round(mid("y", ROWS)), v.y + v.size + 1 - ROWS, v.y - 1) };
}

const abbr = n => { const w = n.split(/\s+/); return (w.length > 1 ? w[0][0] + w[1][0] : n.slice(0, 2)).toUpperCase(); };
/**
 * v0.0.953: the creature a Line or a Cone starts at: the one whose eyes these are; for the GM with no token selected, the one dragged from or last selected
 * (u.from), else a player's character, else the first there is.
 */
export function startOf(S, viewer, u) {
  if (viewer) return viewer;
  const seen = S.creatures.filter(c => !c.heard).map(c => c.t);
  return seen.find(t => t.id === u.from) ?? seen.find(t => t.actor.hasPlayerOwner) ?? seen[0] ?? null;
}
/**
 * What the window shows, for the pictures (areapics.mjs R), in the frame's own squares. S: readScene's; viewer: the token that uses the area (Line of
 * Effect to the Point of Origin; a Line or a Cone starts at it); u: { shape, n, side, over, from (startOf), z (squares), at ({ x, y } in grid squares), frame, cut (a grid row or null) }.
 */
export function evalArea(S, viewer, u) {
  const s = canvas.grid.size, fx = u.frame.x, fy = u.frame.y, ground = AP.groundLevel(levelOf(viewer) ?? null);
  const seen = S.creatures.filter(c => !c.heard).map(c => c.t), fromIt = aimed(u.shape), user = fromIt ? startOf(S, viewer, u) : viewer;
  const placed = fromIt && !user ? null : compute(u.shape, u.n, { x: u.at.x * s, y: u.at.y * s }, { user, side: u.side, known: t => seen.includes(t) });
  if (placed) placed.z = u.z;
  const abs = placed?.cells?.length ? heightState(u.shape, u.n, placed, { z: u.z, user, height: 1, over: u.over ?? 0 }) : null;   // v0.0.958: over creatures' heads (1), under their feet (-1)
  const ok = !abs || !viewer || !S.eyes || !originBlocked(viewer, placed);
  // v0.0.961 (book, Chapter 3, In empty air): 1 Bane, unless it touches a creature or something solid that these eyes see
  const air = !!abs && ok && !fromIt && !placed.origin && AP.inEmptyAir(abs, { ground, creatures: S.creatures.map(c => AP.creatureOf(c.t, tokenCells(c.t))), solid: solidBy(abs, S.sees) });
  // who is in it
  const status = new Map();
  if (abs && ok) {
    const inside = new Set(placed.cells.map(c => key(c.j, c.i)));
    const cand = S.creatures.map(c => c.t).filter(t => (!fromIt || t !== user) && t !== placed.origin && tokenCells(t).some(c => inside.has(key(c.j, c.i))));
    const reach = areaReach({ ...placed, noCover: [user?.id, ...cand.map(t => t.id)].filter(Boolean) }, cand), walled = new Set(reach.blocked);
    for (const t of cand) {
      const v = inHeight(t, abs);
      if (v !== "out" && (v === "hit" || !walled.has(t))) status.set(t, walled.has(t) ? "blocked" : v);
    }
  }
  const mine = Math.sign(Number(user?.document.disposition ?? 1)) || 1;
  const creatures = S.creatures.map(({ t, heard, shown }) => {
    const c = AP.creatureOf(t, tokenCells(t)), clean = String(t.name ?? "").replace(/\s*\(.*\)\s*$/, "").trim(), nm = heard || !shown || !clean ? "?" : clean, d = Math.sign(Number(t.document.disposition) || 0);
    return { id: t.id, name: nm, abbr: nm === "?" ? "?" : abbr(nm), heard, eye: !!user && t === user, side: d === 0 ? "neutral" : d === mine ? "ally" : "foe", x: c.x - fx, y: c.y - fy, z: c.z - ground, size: c.size, fly: c.fly, status: status.get(t) ?? null };
  });
  creatures.filter(c => c.status).sort((a, b) => a.x - b.x || a.y - b.y || a.z - b.z).forEach((c, k) => { c.num = k + 1; });
  // in the frame's squares
  const local = cells => cells.map(c => ({ x: c.j - fx, y: c.i - fy })).filter(c => c.x >= 0 && c.y >= 0 && c.x < COLS && c.y < ROWS);
  const st = abs ? { ...abs, cx: abs.cx - fx, cy: abs.cy - fy, cz: abs.cz - ground } : null;
  if (st?.cells) { st.cells = st.cells.map(c => ({ j: c.j - fx, i: c.i - fy })); st.set = new Set(st.cells.map(c => key(c.j, c.i))); }
  const veil = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (!S.sees(x + fx, y + fy)) veil.push({ x, y });
  const mid = st ? (st.shape === "burst" ? st.cy - 1 : st.shape === "cone" ? st.cy + st.dir.y * Math.ceil(st.radius / 2) : st.cy) : 0, row = u.cut === null || u.cut === undefined ? mid : u.cut - fy;
  const lim = AP.heightLimits(ground, S.creatures.map(c => AP.creatureOf(c.t, tokenCells(c.t))));
  const top = st ? (st.shape === "line" ? st.cz + 1 : st.cz + (st.originSize ?? st.tall ?? 0) + st.radius) + (st.over > 0 ? 1 : 0) : 0;
  return {
    st, ok, air, around: placed?.origin?.id ?? null, locked: fromIt ? creatures.find(c => c.eye)?.name ?? "" : creatures.find(c => c.id === placed?.origin?.id)?.name ?? "",
    origin: st ? (st.shape === "burst" ? { x: st.cx, y: st.cy } : { x: st.cx + (st.originSize ?? 1) / 2, y: st.cy + (st.originSize ?? 1) / 2 }) : null,
    ground: abs ? local(AP.cellsAtLevel(abs, placed.cells, ground)) : [], reach: abs ? local(placed.cells) : [], cut: !!placed?.cut, creatures, veil,
    walls: wallsIn(S, fx, fy), row, mid, cutName: creatures.find(c => c.id === u.cutId)?.name ?? "",
    lo: Math.min(0, (st?.cz ?? 0) - (st?.over < 0 && st.cz > 0 ? 1 : 0), ...creatures.map(c => c.z)), hi: Math.min(ZCAP, Math.max(ZROWS, top, ...creatures.map(c => c.z + c.size))),
    z: st ? st.cz : u.z - ground, min: lim.min - ground, max: lim.max - ground, eye: S.eyes && viewer ? creatures.find(c => c.id === viewer.id)?.name ?? viewer.name : "",
    say: fromIt ? (user ? `Aim the ${shapeName(u.shape)} at another square.` : `Select a token: a ${shapeName(u.shape)} starts at it.`) : ""
  };
}

/** Is a point (in grid squares) in this creature's space. */
const holds = (t, at) => tokenCells(t).some(c => c.j === Math.floor(at.x) && c.i === Math.floor(at.y));
/** Where the Point of Origin starts: by the nearest enemy in sight, else by the viewer. */
function firstSpot(S, viewer) {
  const at = t => { const c = AP.creatureOf(t, tokenCells(t)); return { x: c.x, y: c.y, d: 0 }; };
  if (!S.creatures.length) return null;
  const v = at(viewer ?? S.creatures[0].t), side = Math.sign(Number(viewer?.document.disposition ?? 1));
  const foes = S.creatures.filter(c => !c.heard && c.t !== viewer && Math.sign(Number(c.t.document.disposition)) === -side).map(c => { const p = at(c.t); return { ...p, d: Math.hypot(p.x - v.x, p.y - v.y) }; }).sort((a, b) => a.d - b.d);
  return foes[0] ?? v;
}

/** A picture's colors in the chat (its own are drawn in; only the axis follows the theme in the window). */
const SNAP_CSS = 'text{font-family:"Source Sans 3",sans-serif}.ah-ax{fill:#b8a589}';
/** Pure: the two maps as one picture. */
export const snapSvg = R => {
  const W = COLS * CELL + AXIS, H1 = ROWS * CELL, H2 = (R.hi - R.lo) * CELL + STRIP;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H1 + 5 + H2}" viewBox="0 0 ${W} ${H1 + 5 + H2}">${mapSvg(R).replaceAll("var(--ui-ink)", "#efe6d5")}${sideSvg(R).replace("<svg ", `<svg y="${H1 + 5}" `)}</svg>`;
};
const LIVE = ["updateToken", "createToken", "deleteToken", "controlToken", "createWall", "updateWall", "deleteWall", "updateActor", "createActiveEffect", "updateActiveEffect", "deleteActiveEffect", "sightRefresh", "updateScene"];

export class AreaHeightWindow extends ApplicationV2 {
  static DEFAULT_OPTIONS = {
    id: "twod12-area-height",
    classes: ["twod12", "twod12-areaheight"],
    tag: "div",
    window: { title: "Area height", icon: "fa-solid fa-cube", resizable: true },
    position: { width: 850, height: "auto" }
  };

  static open() {
    const existing = foundry.applications?.instances?.get?.("twod12-area-height");
    if (existing?.rendered) { existing.bringToFront?.(); return existing; }
    return new AreaHeightWindow().render({ force: true });
  }

  u = { shape: "burst", n: 3, side: "left", over: 0, z: 0, at: null, frame: null, cut: null, cutId: null, moved: false, from: null };

  /** Reads the map again. */
  read() {
    this.msg = !canvas?.ready ? "Open a scene first." : !canvas.grid?.isSquare ? "This window needs a map with a square grid." : "";
    this.S = null;
    if (this.msg) return;
    const v = viewerOf();
    if (!v && !game.user?.isGM) { this.msg = "Select your token on the map. The window shows what that creature sees."; return; }
    const S = readScene(v ? [v] : null), u = this.u;
    if (v) u.from = v.id;
    const by = startOf(S, v, u);
    if (v !== this.viewer || !u.at || this.sceneId !== canvas.scene?.id) {   // new eyes: a new frame
      if (this.sceneId !== canvas.scene?.id || !u.at) { u.at = null; u.z = AP.groundLevel(levelOf(v) ?? null); }
      this.viewer = v; this.sceneId = canvas.scene?.id;
      Object.assign(u, { frame: frameFor(S, by), moved: false, cut: null, cutId: null });
    }
    u.at ??= firstSpot(S, by) ?? { x: u.frame.x + COLS / 2, y: u.frame.y + ROWS / 2 };
    if (v && !u.moved) { const c = AP.creatureOf(v, tokenCells(v)); if (c.x < u.frame.x || c.y < u.frame.y || c.x + c.size > u.frame.x + COLS || c.y + c.size > u.frame.y + ROWS) u.frame = frameFor(S, v); }
    if (u.cutId) { const c = S.creatures.find(x => x.t.id === u.cutId); if (c) u.cut = AP.creatureOf(c.t, tokenCells(c.t)).y; else u.cut = u.cutId = null; }
    this.S = S;
  }
  evaluate() {
    if (!this.S) return null;
    const R = evalArea(this.S, this.viewer, this.u);
    R.centered = R.row === R.mid && !this.u.moved;
    return R;
  }
  draw() {
    const box = this.element?.querySelector?.(".window-content") ?? this.element;
    if (!box) return;
    const doc = box.ownerDocument, was = box.contains(doc.activeElement) ? doc.activeElement.dataset : null, scroll = box.querySelector(".ah-rows")?.scrollTop ?? 0;
    this.R = this.evaluate();
    box.innerHTML = areaHeightHtml(this.u, this.R, this.msg);
    const rows = box.querySelector(".ah-rows"); if (rows) rows.scrollTop = scroll;
    const again = was?.ahAct ? `[data-ah-act="${was.ahAct}"]` : was?.ahCut ? `[data-ah-cut="${CSS.escape(was.ahCut)}"]` : "";
    if (again) box.querySelector(again)?.focus({ preventScroll: true });
  }
  /** One drawing a frame, however fast the mouse is. */
  soon() { if (this.raf) return; this.raf = requestAnimationFrame(() => { this.raf = 0; if (this.rendered !== false) this.draw(); }); }

  async _renderHTML() { this.read(); return ""; }
  _replaceHTML(_result, content) { if (!content.querySelector(".ah")) content.innerHTML = ""; }
  _onRender(context, options) { super._onRender?.(context, options); this.draw(); }

  _onFirstRender(context, options) {
    super._onFirstRender?.(context, options);
    const el = this.element, win = el.ownerDocument.defaultView ?? window;
    let wait = 0;
    const live = () => { clearTimeout(wait); wait = setTimeout(() => { if (this.drag) return live(); this.read(); this.draw(); }, 80); };
    this.hooks = [...LIVE.map(h => [h, Hooks.on(h, live)]), ["canvasReady", Hooks.on("canvasReady", live)]];
    const click = ev => {
      const b = ev.target.closest?.("[data-ah-act]"), r = ev.target.closest?.("[data-ah-cut]");
      if (b && !b.disabled) this.act(b.dataset.ahAct, b); else if (r) this.cutTo(r.dataset.ahCut);
    };
    const down = ev => {
      const pic = ev.target.closest?.("[data-ah-pic]")?.dataset.ahPic;
      if (!pic || !this.R) return;
      ev.preventDefault();
      if (ev.button === 2 && pic === "map") { this.drag = { pan: { x: ev.clientX, y: ev.clientY, frame: { ...this.u.frame } } }; return; }
      if (ev.button !== 0) return;
      const cre = ev.target.closest("[data-ah-cre]")?.dataset.ahCre;
      if (pic === "side" && cre) return this.cutTo(cre);
      this.drag = { pic, from: pic === "map" && !this.viewer && aimed(this.u.shape) ? cre : null }; this.point(ev, pic === "map" ? cre : null);
    };
    const move = ev => {
      if (!this.drag) return;
      const p = this.drag.pan;
      if (!p) return this.point(ev);
      const frame = { x: p.frame.x - Math.round((ev.clientX - p.x) / CELL), y: p.frame.y - Math.round((ev.clientY - p.y) / CELL) };
      if (frame.x !== this.u.frame.x || frame.y !== this.u.frame.y) { Object.assign(this.u, { frame, moved: true }); this.soon(); }
    };
    const up = () => { this.drag = null; };
    const keyed = ev => {   // Q and E, as while an area is placed, with the mouse over the window or the keys in it
      const k = String(ev.key ?? "").toLowerCase(), t = ev.target;
      if ((k !== "q" && k !== "e") || ev.shiftKey || ev.ctrlKey || ev.altKey || ev.metaKey || /^(input|textarea|select)$/i.test(t?.tagName ?? "") || t?.isContentEditable) return;
      if (!this.R || !(el.matches(":hover") || el.contains(el.ownerDocument.activeElement))) return;
      ev.preventDefault(); ev.stopImmediatePropagation();
      this.act(k === "e" ? "z+" : "z-");
    };
    el.addEventListener("click", click); el.addEventListener("pointerdown", down);
    el.addEventListener("contextmenu", ev => { if (ev.target.closest?.("[data-ah-pic]")) ev.preventDefault(); });
    win.addEventListener("pointermove", move); win.addEventListener("pointerup", up); win.addEventListener("keydown", keyed, true);
    this.off = () => { clearTimeout(wait); win.removeEventListener("pointermove", move); win.removeEventListener("pointerup", up); win.removeEventListener("keydown", keyed, true); };
  }
  _onClose(options) {
    super._onClose?.(options);
    for (const [h, id] of this.hooks ?? []) Hooks.off(h, id);
    this.hooks = []; this.off?.(); if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0;
  }

  /** The Point of Origin follows the mouse: its place from above, its column and its height from the side. */
  point(ev, cre = null) {
    const u = this.u, box = this.element.querySelector(`[data-ah-pic="${this.drag.pic}"] svg`)?.getBoundingClientRect();
    if (!box) return;
    const x = clamp((ev.clientX - box.left - AXIS) / CELL, 0, COLS - 0.01), y = (ev.clientY - box.top) / CELL;
    if (this.drag.pic === "map") {
      u.at = { x: u.frame.x + x, y: u.frame.y + clamp(y, 0, ROWS - 0.01) };
      u.cut = u.cutId = null;
      const from = this.drag.from && this.S.creatures.find(c => c.t.id === this.drag.from)?.t;   // the GM, no token selected: dragged off a creature, it starts there
      if (from && !holds(from, u.at)) { u.from = from.id; this.drag.from = null; }
      if (cre) this.cutTo(cre, false);
    } else {
      if (aimed(u.shape)) return;
      const g = AP.groundLevel(levelOf(this.viewer) ?? null), z = this.R.hi - y;
      u.at = { x: u.frame.x + x, y: u.at.y };
      u.z = g + clamp(u.shape === "burst" ? Math.round(z) : Math.floor(z), this.R.min, this.R.max);
    }
    this.soon();
  }
  /** The side view cuts through this creature's row. */
  cutTo(id, draw = true) {
    const c = this.S?.creatures.find(x => x.t.id === id);
    if (!c) return;
    this.u.cutId = id; this.u.cut = AP.creatureOf(c.t, tokenCells(c.t)).y;
    if (draw) this.draw();
  }
  /** A Line or a Cone just chosen, with the point in the creature it starts at: aimed at the square beside it. */
  aimAway() {
    const t = aimed(this.u.shape) && this.S ? startOf(this.S, this.viewer, this.u) : null;
    if (!t || !holds(t, this.u.at)) return;
    const c = AP.creatureOf(t, tokenCells(t));
    this.u.at = { x: c.x + c.size + 0.5, y: c.y + 0.5 };
  }
  act(a, btn = null) {
    const u = this.u, [k, v] = a.split(":"), fit = () => { const [lo, hi] = sizes(u.shape); u.n = clamp(u.n, lo, hi); };
    if (a === "snap") return this.snapshot(btn);
    if (k === "shape") { u.shape = v; u.cut = u.cutId = null; fit(); this.aimAway(); }
    else if (k === "side") u.side = v;
    else if (k === "over") u.over = Number(v) || 0;
    else if (a === "n-" || a === "n+") { u.n += a === "n+" ? 1 : -1; fit(); }
    else if (a === "z-" || a === "z+") { const to = this.R.z + (a === "z+" ? 1 : -1); if (this.R.locked || to < this.R.min || to > this.R.max) return; u.z += to - this.R.z; }
    else if (a === "center") Object.assign(u, { cut: null, cutId: null, moved: false, frame: frameFor(this.S, startOf(this.S, this.viewer, u)) });
    this.draw();
  }
  /** To the chat, as the players may see it: a GM's shows only what the players' own creatures see. */
  async snapshot(btn) {
    const u = { ...this.u };
    if (!this.R?.st || !this.R.ok) return;
    if (btn) btn.disabled = true;
    try {
      let R = this.R;
      if (game.user?.isGM) {
        const party = liveTokens().filter(t => t.actor.hasPlayerOwner && !t.document.hidden);
        R = evalArea(readScene(party.length ? party : null, { forPlayers: true }), aimed(u.shape) ? startOf(this.S, this.viewer, u) : this.viewer, u);
        R.ok = true;
      }
      const doc = new DOMParser().parseFromString(snapSvg(R), "image/svg+xml").documentElement;
      const src = await storeSnapshot(await svgToPng(doc, SNAP_CSS), "area-height");
      const hits = R.creatures.filter(c => c.status === "hit").sort((a, b) => a.num - b.num).map(c => c.name);
      const what = (aimed(u.shape) ? `${shapeName(u.shape)} ${u.n}` : `${u.n} ${shapeName(u.shape)}`) + (u.over ? ` ${overName(u.over)}` : "");
      await ChatMessage.create({ speaker: ChatMessage.getSpeaker(),
        content: `<div class="twod12 chat twod12-height hc-snap"><h4>Area height: ${what}, ${AP.heightWord(R.z)}${u.over || R.air ? " (1 Bane)" : ""}</h4>${src ? `<div class="hc-view"><img class="hc-snapimg" src="${esc(src)}" alt="The map from above and the side view"></div>` : ""}<p class="hc-result cover"><b>Hit:</b> ${hits.length ? esc(hits.join(", ")) : "nobody"}</p></div>` });
    } catch (e) { console.error("twod12 | Area height Snapshot", e); ui.notifications.warn("The Snapshot could not be made (see the console)."); }
    finally { if (btn) btn.disabled = false; }
  }
}
