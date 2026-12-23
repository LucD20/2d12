// v0.0.934 (Lucas, 2026-12-24: "B"; foundry/mockups/classic-fx): Classic's pictures for what is drawn on the map, where look-classic.css can't
// reach: the painted strike on a hit, and the painted number over a token. Held pictures, hard edges, few colors, never a glide or a fade
// (book/research/old-game-hit-animations.md). Where they stand, when and for how long is shared with Modern (floattext.mjs, impactfx.mjs).
const EDGE = [20, 10, 6];
const PAL = {
  body: { hi: "#fff3d6", mid: "#f6b23a", lo: "#c8321f", dk: "#5e0f0a" },
  mind: { hi: "#f2f8ff", mid: "#8fc0f4", lo: "#2f55c8", dk: "#141f6a" },
  crit: { hi: "#fffbe0", mid: "#f6d25a", lo: "#c98a18", dk: "#5a3a06" }
};
const STEEL = { hi: "#ffffff", mid: "#cfd6dc", lo: "#7d8a96" };
const NUM = {
  body: { hi: "#fff0e2", base: "#ff8a6e", dk: "#a3241a" }, mind: { hi: "#f0f6ff", base: "#8fb4ff", dk: "#2a46b4" },
  heal: { hi: "#d4f5c8", base: "#58b866", dk: "#17531f" }, crit: { hi: "#fff6b8", base: "#f0bc36", dk: "#8a5a0c" },
  guard: { hi: "#e6f6ff", base: "#74bee8", dk: "#1f5c86" }, fx: { hi: "#ffffff", base: "#efe6d5", dk: "#9a8660" }
};
const FONT = '"Source Serif 4", Georgia, "Palatino Linotype", serif';
const ICONS = "systems/twod12/icons/";

/** Does this player see Classic (theme.mjs applyLook's class on the page)? */
export const classicOn = () => !!globalThis.document?.documentElement?.classList?.contains?.("look-classic");

/* ------------------------------------------------------------------ the strike: 7 pictures as polygons, in token radii */
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pol = (r, a, cx = 0, cy = 0) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
const star = (cx, cy, R, r, n) => Array.from({ length: n * 2 }, (_, i) => pol(i % 2 ? r : R, -Math.PI / 2 + i * Math.PI / n, cx, cy));
/** A tapered blade from a to b, widest at `bias` along it. */
const blade = (ax, ay, bx, by, w, bias = 0.4) => { const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, mx = ax + dx * bias, my = ay + dy * bias; return [[ax, ay], [mx + nx * w, my + ny * w], [bx, by], [mx - nx * w, my - ny * w]]; };
const chip = (x, y, r, a) => [pol(r, a, x, y), pol(r * 0.8, a + 2.2, x, y), pol(r * 0.9, a + 4.1, x, y)];
const arc = (R, w, a0, a1, n) => [...Array.from({ length: n + 1 }, (_, i) => pol(R + w, a0 + (a1 - a0) * i / n)), ...Array.from({ length: n + 1 }, (_, i) => pol(R, a1 - (a1 - a0) * i / n))];
const ring = c => [{ c, p: arc(1, 0.07, 0, Math.PI * 2, 28) }];
const ringBits = c => [0, 1, 2, 3].map(i => ({ c, p: arc(1.06, 0.07, i * Math.PI / 2 + 0.35, i * Math.PI / 2 + 1.2, 5) }));
const P = (t, n = 0) => [(t + n) * Math.SQRT1_2, (t - n) * Math.SQRT1_2];   // along the cut (upper left to lower right), n across it
const sparks = (seed, n, d0, d1, size, cols, fall = 0) => { const R = rng(seed); return Array.from({ length: n }, (_, i) => { const t = -0.5 + i * 1.1 / n + R() * 0.2, [x, y] = P(t, (i % 2 ? 1 : -1) * (d0 + R() * (d1 - d0))); return { c: cols[i % cols.length], p: chip(x, y + fall, size * (0.7 + R() * 0.6), R() * 6) }; }); };

/** How the strike plays: ms a picture is held (a Critical's), and the struck token's place in each picture (px). */
export const STRIKE = { hold: 60, critHold: 70, jolt: [0, 0, 5, -3, 1, 0, 0] };
/** Pure: which picture shows at tMs; -1 once it is over. */
export const strikeFrame = (tMs, crit = false) => { const i = Math.floor(Math.max(0, tMs) / (crit ? STRIKE.critHold : STRIKE.hold)); return i < STRIKE.jolt.length ? i : -1; };
/** Pure: the 7 pictures: a glint, the blade coming in, the cut with its spark, the wound, the wound closing, bits of it, falling chips. */
export function strikePictures(key = "body") {
  const pal = PAL[key] ?? PAL.body, S = STEEL;
  return [
    [{ c: S.mid, p: star(...P(-1.0), 0.34, 0.09, 4) }, { c: S.hi, p: star(...P(-1.0), 0.2, 0.06, 4) }],
    [{ c: S.lo, p: blade(...P(-1.15, -0.05), ...P(-0.05, -0.05), 0.13, 0.7) }, { c: S.hi, p: blade(...P(-1.15), ...P(-0.05), 0.1, 0.7) }, { c: S.hi, p: star(...P(-0.05), 0.2, 0.06, 4) }],
    [...ring(pal.lo), { c: pal.lo, p: blade(...P(-1.18, -0.09), ...P(1.05, -0.09), 0.2, 0.55) }, { c: S.mid, p: blade(...P(-1.2), ...P(1.12), 0.2, 0.55) }, { c: S.hi, p: blade(...P(-1.1, 0.03), ...P(1.05, 0.03), 0.09, 0.55) }, { c: pal.mid, p: star(...P(0.12), 0.4, 0.14, 8) }, { c: pal.hi, p: star(...P(0.12), 0.24, 0.08, 4) }],
    [...ring(pal.lo), { c: pal.dk, p: blade(...P(-1.08, -0.05), ...P(1.02, -0.05), 0.15, 0.5) }, { c: pal.lo, p: blade(...P(-1.05), ...P(1.0), 0.12, 0.5) }, { c: S.hi, p: blade(...P(0.25), ...P(1.22), 0.08, 0.3) }, ...sparks(3, 6, 0.28, 0.5, 0.12, [pal.mid, pal.hi])],
    [...ringBits(pal.lo), { c: pal.dk, p: blade(...P(-0.95, -0.04), ...P(0.9, -0.04), 0.1, 0.5) }, { c: pal.lo, p: blade(...P(-0.92), ...P(0.88), 0.07, 0.5) }, ...sparks(5, 6, 0.5, 0.8, 0.09, [pal.mid, pal.lo])],
    [{ c: pal.lo, p: blade(...P(-0.82), ...P(-0.42), 0.06) }, { c: pal.dk, p: blade(...P(-0.2), ...P(0.25), 0.06) }, { c: pal.lo, p: blade(...P(0.5), ...P(0.8), 0.05) }, ...sparks(7, 5, 0.6, 0.95, 0.08, [pal.lo, pal.dk], 0.14)],
    sparks(9, 5, 0.75, 1.1, 0.065, [pal.dk, pal.lo], 0.3)
  ];
}

const newCanvas = (w, h = w) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const rgbOf = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
/** One picture drawn small: only its own colors, no soft edge, a dark rim of one cell. `cells`: across the token. */
function drawPicture(list, cells) {
  const n = Math.ceil(cells * 1.05) * 2, k = cells / 2, c = newCanvas(n), x = c.getContext("2d", { willReadFrequently: true });
  x.translate(n / 2, n / 2); x.scale(k, k);
  for (const g of list) { x.fillStyle = g.c; x.beginPath(); g.p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); }
  const cols = [...new Set(list.map(g => g.c))].map(rgbOf), src = x.getImageData(0, 0, n, n).data, out = x.createImageData(n, n), o = out.data;
  const on = (a, b) => a >= 0 && b >= 0 && a < n && b < n && src[(b * n + a) * 4 + 3] >= 128;
  for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) {
    const i = (b * n + a) * 4;
    let rgb = null;
    if (on(a, b)) rgb = cols.reduce((m, q) => { const d = (src[i] - q[0]) ** 2 + (src[i + 1] - q[1]) ** 2 + (src[i + 2] - q[2]) ** 2; return d < m.d ? { d, q } : m; }, { d: Infinity, q: cols[0] }).q;
    else if (on(a - 1, b) || on(a + 1, b) || on(a, b - 1) || on(a, b + 1)) rgb = EDGE;
    if (rgb) { [o[i], o[i + 1], o[i + 2]] = rgb; o[i + 3] = 255; }
  }
  x.putImageData(out, 0, 0);
  return c;
}

/** A PIXI texture of a canvas; `hard`: its cells stay squares when it is drawn larger (PIXI 7 and 8). */
function textureOf(canvas, hard = false) {
  const t = PIXI.Texture.from(canvas);
  if (hard) { if (t.baseTexture) t.baseTexture.scaleMode = PIXI.SCALE_MODES?.NEAREST ?? 0; else if (t.source) t.source.scaleMode = "nearest"; }
  return t;
}
const strikes = new Map();
const CELLS = 50;   // across a token of 1 square: 2 px on a 100 px grid
/** The 7 textures of a strike, drawn once for each color and token size. */
export function strikeTextures(key, squares = 1) {
  const cells = Math.round(CELLS * Math.max(0.5, Math.min(4, squares))), id = `${key}|${cells}`;
  if (strikes.get(id)?.some(t => t.destroyed || (!t.baseTexture && !t.source))) strikes.delete(id);
  if (!strikes.has(id)) strikes.set(id, strikePictures(key).map(p => textureOf(drawPicture(p, cells), true)));
  return strikes.get(id);
}
/** The strike's size on the map: its picture is 1.05 of the token's width on each side of the center; a Critical's is a fifth larger. */
export const strikeWidth = (size, crit = false) => size * 2.1 * (crit ? 1.2 : 1);

/* ------------------------------------------------------------------ the number */
const pics = new Map();
/** An icon's picture, loaded once; null until it is there (then `done` is called) or if it can't be read. */
function picture(src, done) {
  if (!src || typeof Image === "undefined") return null;
  let e = pics.get(src);
  if (!e) {
    e = { img: new Image(), ok: false, wait: [] };
    pics.set(src, e);
    e.img.crossOrigin = "anonymous";
    e.img.onload = () => { e.ok = true; for (const f of e.wait.splice(0)) f(); };
    e.img.onerror = () => { e.wait = []; };
    e.img.src = src;
  }
  if (!e.ok && done) e.wait.push(done);
  return e.ok ? e.img : null;
}
/** Pure: a text's icon: the heart, the brain, the shield, or the effect's own picture. */
export const iconSrc = t => (t.kind === "fx" ? t.img || "" : ICONS + (t.kind === "guard" ? "classic/stat/guard.svg" : `damage/${t.pool === "mind" ? "r" : "v"}.svg`));
export function preloadNumberIcons() { for (const t of [{ kind: "damage" }, { kind: "damage", pool: "mind" }, { kind: "guard" }]) picture(iconSrc(t)); }
/** Pure: which colors a text takes. */
export const inkKey = t => (t.crit ? "crit" : t.kind === "damage" ? (t.pool === "mind" ? "mind" : "body") : NUM[t.kind] ? t.kind : "fx");

const SS = 2;   // drawn at twice its size
/** The number as pictures: the icon, then bevelled numerals with a dark edge; then half of it left, then a quarter (it breaks up, it never fades). */
function drawNumber(t, fs, icon) {
  const pal = NUM[inkKey(t)], font = `900 ${fs}px ${FONT}`, pad = 6, m = newCanvas(1).getContext("2d");
  m.font = font;
  const tw = Math.ceil(m.measureText(t.text).width), ih = iconSrc(t) ? Math.round(fs * 1.12) : 0, gap = ih ? Math.round(fs * 0.14) : 0;
  const w = pad * 2 + ih + gap + tw, h = pad * 2 + Math.round(fs * 1.25), tx = pad + ih + gap, ty = h / 2 + 1, b = Math.max(1, fs / 20);
  const layer = draw => { const c = newCanvas(w * SS, h * SS), x = c.getContext("2d"); x.scale(SS, SS); x.font = font; x.textBaseline = "middle"; x.textAlign = "left"; x.lineJoin = "round"; draw(x); return c; };
  const low = layer(x => { x.fillStyle = pal.dk; x.fillText(t.text, tx, ty); });
  const lit = layer(x => { x.fillStyle = pal.hi; x.fillText(t.text, tx - b, ty - b); x.globalCompositeOperation = "destination-in"; x.fillText(t.text, tx, ty); });
  const face = layer(x => { x.fillStyle = pal.base; x.fillText(t.text, tx - b, ty - b); x.globalCompositeOperation = "destination-in"; x.fillText(t.text, tx + b, ty + b); x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(255,255,255,.22)"; x.fillRect(0, 0, w, ty - fs * 0.08); });
  const whole = layer(x => {
    x.lineWidth = Math.max(4, fs / 4.5); x.strokeStyle = `rgb(${EDGE.join()})`; x.strokeText(t.text, tx, ty + 0.5);
    for (const l of [low, lit, face]) x.drawImage(l, 0, 0, w, h);
    if (icon) x.drawImage(icon, pad, (h - ih) / 2, ih, ih);
  });
  const broken = q => { const c = newCanvas(w * SS, h * SS), x = c.getContext("2d"); x.drawImage(whole, 0, 0); for (let y = 0; y < c.height; y += 4) for (let a = 0; a < c.width; a += 4) { const odd = (a / 4) % 2, row = (y / 4) % 2; if (q ? !(odd && row) : odd === row) x.clearRect(a, y, 4, 4); } return c; };
  return [whole, broken(false), broken(true)];
}
/** Pure: the number's held steps, on Modern's own marks (floattext.mjs calloutFrame: the punch to 110 ms, still to 45%, 26 px outward, the end). `rise`: how far it goes, in steps of about 5 px. */
export function heldFrame(tMs, dur, rise = 26) {
  const u = Math.max(0, Math.min(1, tMs / Math.max(1, dur)));
  const n = Math.max(1, Math.round(rise / 5.2));
  const scale = tMs < 50 ? 1.3 : tMs < 110 ? 1.12 : 1;
  const out = u < 0.45 ? 0 : Math.min(rise, Math.round((Math.floor((u - 0.45) / (0.55 / n)) + 1) * rise / n));
  return { scale, out, alpha: 1, part: u >= 0.89 ? 2 : u >= 0.78 ? 1 : 0, done: u >= 1 };
}
/** The painted number for a column's line (floattext.mjs): { view, h, show(frame) }. */
export function paintedNumber(t, fs) {
  let texs = [], part = 0;
  const view = new PIXI.Sprite();
  const build = () => {
    if (view.destroyed) return;
    const old = texs;
    texs = drawNumber(t, fs, picture(iconSrc(t))).map(c => textureOf(c));
    view.texture = texs[part];
    for (const x of old) x.destroy(true);
  };
  picture(iconSrc(t), build);   // not there yet: its place is kept, and it is drawn when it comes
  build();
  view.anchor.set(0.5, 0.5);
  return {
    view, h: Math.round(fs * 1.25),
    show(f) { if (f.part !== part) { part = f.part; view.texture = texs[part]; } view.scale.set(f.scale / SS); },
    destroy() { view.destroy(); for (const x of texs.splice(0)) x.destroy(true); }
  };
}
