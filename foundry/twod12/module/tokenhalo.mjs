// v0.0.629 (Lucas, 2026-12-03: "Lets do the discs as an optional setting, on by default"; ported from his lucd20-automations
// scripts/features/effects-halo.js, which works on V14): the token's condition icons as round discs in a ring just outside its footprint (an
// ellipse for a token that is not square; a second ring when the first is full), drawn above the tokens at the token's elevation. The icons are the
// ones Foundry already drew on the token (so only what this user may see), copied, and Foundry's are then hidden; its big "defeated" overlay stays.
// The system's look: a dark disc with a bronze edge (UI_HEX bg / ruleGold), a condition drawn with its painted picture (icons/conditions/painted, v0.0.948; it was
// the plain line), a condition's value in a small square on the disc. The setting "conditionDiscs" (client, on by default) switches to the
// square plates down the token's sides (tokenfx.mjs). What else draws on a token: tokenfx.mjs's head.
import { UI_HEX } from "./config.mjs";
import { shownEffects, effectNumber, discsOn } from "./tokenfx.mjs";
import { condPic } from "./util.mjs";
import { shadowed } from "./rulequery.mjs";   // v0.0.781: a faint instance gets no disc

const SIZE = 0.25, DISTANCE = 1;   // a disc a quarter of a square wide, its ring right outside the footprint
const HALO_OVER = 0.5;            // v0.0.885 (Lucas, Ash Cult playtest: the discs drew over the tokens next to them): just above its own token (was 1e6, above every token)
const BADGE = 96;                  // the disc's texture, in pixels
const entries = new Map();         // token id -> { token, sprites, key }
const badgeCache = new Map();      // texture uid | tint | value -> disc texture
const lineTex = new Map();         // line icon path -> texture (null while loading)
const hex = s => Number.parseInt(String(s).replace("#", ""), 16);
const PrimarySpriteMesh = () => foundry.canvas?.primary?.PrimarySpriteMesh ?? globalThis.PrimarySpriteMesh;
const TOKENS_LAYER = () => foundry.canvas?.primary?.PrimaryCanvasGroup?.SORT_LAYERS?.TOKENS ?? 700;

/** Pure: the plain line icon of a system condition's picture (either set), else null. */
export function lineIconOf(src) {
  const m = String(src ?? "").match(/(systems\/twod12\/icons\/conditions\/)(?:token\/)?([^/?#]+\.svg)/);
  return m ? `${m[1]}${m[2]}` : null;
}

/** Ramanujan's ellipse circumference. */
function circumference(a, b) {
  if (Math.abs(a - b) < 0.001) return 2 * Math.PI * a;
  const h = (a - b) ** 2 / (a + b) ** 2;
  return Math.PI * (a + b) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)));
}

/** Pure: the discs' centres, relative to the token's centre, and the disc radius (starting at the top, going round anticlockwise). */
export function haloLayout(count, { grid, width = 1, height = 1, size = SIZE, distance = DISTANCE }) {
  const r = (grid * size) / 2;
  const gap = r * 0.1, rowGap = r * 0.1;
  const hw = (grid * width) / 2 * distance, hh = (grid * height) / 2 * distance;
  const points = [];
  let row = 1;
  while (points.length < count) {
    const a = hw + (2 * row - 1) * r + row * rowGap;
    const b = hh + (2 * row - 1) * r + row * rowGap;
    const max = Math.max(1, Math.floor(circumference(a, b) / (2 * r + gap)));
    const start = (0.5 + Math.PI / max) * Math.PI;
    for (let i = 0; i < max && points.length < count; i++) {
      const theta = -(i / max) * 2 * Math.PI - start;
      points.push({ x: a * Math.cos(theta), y: b * Math.sin(theta) });
    }
    row++;
  }
  return { r, points };
}

/** Where a texture was loaded from (PIXI 7's resource; a few fallbacks). */
function srcOfTexture(tex) {
  const bt = tex?.baseTexture ?? tex?.source, r = bt?.resource;
  for (const v of [r?.src, r?.url, typeof r?.svg === "string" && !r.svg.trim().startsWith("<") ? r.svg : "", bt?.cacheId, bt?.textureCacheIds?.[0], tex?.textureCacheIds?.[0]]) if (v) return decodeURIComponent(String(v));
  return "";
}

/** The icon sprites Foundry drew on a token (not its backing, not the overlay). */
function effectIcons(token) {
  const fx = token?.effects;
  if (!fx?.children) return [];
  return fx.children.filter(c => c !== fx.bg && c !== fx.overlay && c instanceof PIXI.Sprite && c.texture);
}

/** v0.1.26 (Lucas: "only the frame, empty"): Foundry unloads a picture nobody asked it for in a while, and a held texture then draws nothing. */
const alive = t => !!t && !t.destroyed && !!t.baseTexture && !t.baseTexture.destroyed && t.baseTexture.valid !== false;
export function loadLine(path, token) {
  const held = lineTex.get(path);
  if (held?.failed) { if (Date.now() - held.failed < 10000) return null; }   // not there: asked for again now and then, not at every redraw
  else if (lineTex.has(path) && (held === null || alive(held))) return held;
  lineTex.set(path, null);
  const load = globalThis.foundry?.canvas?.loadTexture ?? globalThis.loadTexture;
  try { (globalThis.foundry?.canvas?.TextureLoader ?? globalThis.TextureLoader)?.pinSource?.(path); } catch (e) { /* loaded again when it is gone */ }
  Promise.resolve(load?.(path)).then(t => { if (!alive(t)) throw new Error("no picture"); lineTex.set(path, t); if (token && !token.destroyed) sync(token, true); }).catch(() => lineTex.set(path, { failed: Date.now() }));
  return null;
}

/** A round badge: the dark disc, its bronze edge, the icon clipped to a circle, the value in a small square. Rendered once per icon and value. */
function badgeTexture(texture, tint, value) {
  const key = `${texture.baseTexture?.uid ?? texture.textureCacheIds?.[0] ?? ""}:${texture.frame?.x},${texture.frame?.y}|${tint}|${value}`;
  const cached = badgeCache.get(key);
  if (cached && !cached.destroyed) return cached;
  const renderer = canvas.app?.renderer;
  if (!renderer) return texture;
  const r = BADGE / 2, line = 5;
  const box = new PIXI.Container();
  const disc = new PIXI.Graphics();
  disc.lineStyle(line, hex(UI_HEX.ruleGold), 1, 1);
  disc.beginFill(hex(UI_HEX.bg)).drawCircle(r, r, r - line / 2).endFill();
  box.addChild(disc);
  const icon = new PIXI.Sprite(texture);
  const inner = BADGE - 4 * line;   // v0.0.948: a painted picture fills the disc
  icon.scale.set(inner / Math.max(texture.width || 1, texture.height || 1));
  icon.anchor.set(0.5);
  icon.position.set(r, r);
  if (tint !== undefined && tint !== null && tint !== 0xffffff) icon.tint = tint;
  const mask = new PIXI.Graphics().beginFill(0xffffff).drawCircle(r, r, r - 2 * line).endFill();
  box.addChild(mask);
  icon.mask = mask;
  box.addChild(icon);
  if (value) {
    const bw = value.length > 1 ? 50 : 38, bh = 38, x = BADGE - bw, y = BADGE - bh;
    const sq = new PIXI.Graphics();
    sq.lineStyle(3, hex(UI_HEX.ruleGold), 1, 1);
    sq.beginFill(hex(UI_HEX.bg)).drawRoundedRect(x + 1.5, y + 1.5, bw - 3, bh - 3, 5).endFill();
    const PT = globalThis.foundry?.canvas?.containers?.PreciseText ?? globalThis.PreciseText ?? PIXI.Text;
    const t = new PT(value, { fontFamily: '"Source Sans 3", system-ui, sans-serif', fontSize: 30, fontWeight: "700", fill: hex(UI_HEX.ink) });
    t.anchor?.set?.(0.5, 0.5);
    t.position.set(x + bw / 2, y + bh / 2);
    box.addChild(sq, t);
  }
  const rt = PIXI.RenderTexture.create({ width: BADGE, height: BADGE, resolution: 1 });
  renderer.render(box, { renderTexture: rt, clear: true });
  box.destroy({ children: true });
  badgeCache.set(key, rt);
  return rt;
}
function clearBadges() { for (const t of badgeCache.values()) if (!t.destroyed) t.destroy(true); badgeCache.clear(); }

function makeSprite(texture) {
  const Primary = PrimarySpriteMesh();
  let sprite;
  try { sprite = Primary && canvas.primary ? new Primary(texture) : new PIXI.Sprite(texture); } catch (e) { sprite = new PIXI.Sprite(texture); }
  sprite.anchor?.set(0.5);
  sprite.eventMode = "none";
  const parent = canvas.primary ?? canvas.stage;
  if (Primary && sprite instanceof Primary) { parent.addChild(sprite); parent.sortDirty = true; } else parent.addChildAt(sprite, 0);
  return sprite;
}
function destroySprites(entry) {
  for (const s of entry.sprites) if (!s.destroyed) { s.parent?.removeChild(s); s.destroy({ texture: false, baseTexture: false }); }
  entry.sprites = [];
}
function removeEntry(id) {
  const entry = entries.get(id);
  if (!entry) return;
  destroySprites(entry);
  entries.delete(id);
}

/** Each of Foundry's icons with what the disc shows: the line icon for a system condition, the Effect's value. */
function iconsOf(token) {
  const left = shownEffects(token.actor).filter(e => e?.img);
  // v0.0.781 (the new Stacking: one icon an effect): Foundry draws a sprite for every instance; one that matches no shown Effect but an instance
  // that doesn't apply (rulequery.mjs shadowed) gets no disc (drop)
  let off = [];
  try { const ids = shadowed(token.actor); off = [...(token.actor?.effects ?? [])].filter(e => ids.has(e.id) && e.img); } catch (err) { off = []; }
  const same = (e, src, line) => src && (src.endsWith(String(e.img)) || (line && lineIconOf(e.img) === line));
  return effectIcons(token).map(sp => {
    const src = srcOfTexture(sp.texture), line = lineIconOf(src);
    const k = left.findIndex(e => same(e, src, line));
    const e = k < 0 ? null : left.splice(k, 1)[0];
    const j = e ? -1 : off.findIndex(o => same(o, src, line));
    if (j >= 0) { off.splice(j, 1); return { sprite: sp, drop: true }; }
    const lt = line ? loadLine(condPic(line), token) : null;   // v0.0.948 (Lucas: "on the token itself (the wheel around it) is still showing old icons"): the painted picture, as in the status palette
    return { sprite: sp, texture: lt ?? sp.texture, tint: lt ? null : sp.tint, value: effectNumber(e) };
  });
}

/** Take over a token's icons: hide Foundry's, make ours again when what they show changed. */
function sync(token, force = false) {
  if (!token || token.destroyed || !discsOn()) return;
  const fx = token.effects;
  if (!fx) return;
  if (fx.bg) fx.bg.visible = false;
  const all = iconsOf(token);
  for (const i of all) i.sprite.renderable = false;
  const icons = all.filter(i => !i.drop);
  const id = token.id ?? token.document?.id;
  if (!icons.length) return removeEntry(id);
  const key = icons.map(i => `${i.texture.baseTexture?.uid ?? ""}:${i.tint}:${i.value}`).join(",");
  let entry = entries.get(id);
  if (!force && entry && entry.key === key && entry.token === token && entry.sprites.every(s => !s.destroyed)) return;
  if (!entry) entries.set(id, entry = { token, sprites: [], key: "" });
  destroySprites(entry);
  entry.token = token;
  entry.key = key;
  entry.layoutKey = "";
  entry.posKey = "";
  entry.layout = null;
  try { entry.sprites = icons.map(i => makeSprite(badgeTexture(i.texture, i.tint, i.value))); } catch (err) { console.warn("twod12 | condition discs", err); }
  place(entry);
}

/** Position, size, layer and visibility of one token's discs (dirty-checked each frame so stationary tokens do zero work). */
function place(entry) {
  const { token, sprites } = entry;
  if (!token || token.destroyed || !token.document) return removeEntry(entry.token?.id);
  const show = token.visible !== false && token.renderable !== false && token.effects?.visible !== false;
  const doc = token.document;
  const grid = canvas.dimensions?.size ?? canvas.grid?.size ?? 100;
  const dw = doc.width ?? 1, dh = doc.height ?? 1;
  const cx = (token.x ?? doc.x) + (token.w ?? grid * dw) / 2;
  const cy = (token.y ?? doc.y) + (token.h ?? grid * dh) / 2;
  const mesh = token.mesh, elevation = mesh?.elevation ?? doc.elevation ?? 0, alpha = doc.hidden ? 0.5 : 1;
  const sortLayer = mesh?.sortLayer ?? "";
  const layoutKey = `${sprites.length}:${grid}:${dw}:${dh}`;
  const posKey = `${show ? 1 : 0}:${cx}:${cy}:${elevation}:${alpha}:${sortLayer}:${layoutKey}`;
  if (entry.posKey === posKey) return;
  entry.posKey = posKey;
  if (!entry.layout || entry.layoutKey !== layoutKey) {
    entry.layoutKey = layoutKey;
    entry.layout = haloLayout(sprites.length, { grid, width: dw, height: dh });
  }
  const { r, points } = entry.layout;
  sprites.forEach((s, i) => {
    if (s.destroyed) return;
    s.visible = show;
    if (!show) return;
    s.position.set(cx + points[i].x, cy + points[i].y);
    if (s.width !== r * 2) { s.width = r * 2; s.height = r * 2; }
    s.alpha = alpha;
    if ("elevation" in s && s.elevation !== elevation) s.elevation = elevation;
    if ("sortLayer" in s) s.sortLayer = mesh?.sortLayer ?? TOKENS_LAYER();
    if ("sort" in s) { const want = (Number(mesh?.sort) || 0) + HALO_OVER; if (s.sort !== want) s.sort = want; }
  });
}
const tick = () => { for (const entry of entries.values()) place(entry); };
const syncAll = () => { for (const t of canvas.tokens?.placeables ?? []) sync(t); };
const clearAll = () => { for (const id of [...entries.keys()]) removeEntry(id); };

/** Registered once (init); does nothing while the setting is off (the square plates draw then; switching reloads). */
export function registerTokenHalo() {
  Hooks.on("refreshToken", t => { try { sync(t); } catch (e) { console.warn("twod12 | condition discs", e); } });
  Hooks.on("destroyToken", t => removeEntry(t.id));
  // a value changed (Vulnerable 1 to 2) keeps the same picture: the disc is made again
  Hooks.on("updateActiveEffect", e => { const a = e?.parent?.documentName === "Actor" ? e.parent : null; for (const t of a?.getActiveTokens?.() ?? []) queueMicrotask(() => sync(t)); });
  Hooks.on("canvasReady", () => {
    clearAll();
    if (!discsOn()) return;
    const ticker = canvas.app?.ticker;
    if (ticker) { ticker.remove(tick); ticker.add(tick); }
    syncAll();
  });
  Hooks.on("canvasTearDown", () => {
    try { canvas.app?.ticker?.remove?.(tick); } catch (e) { /* gone */ }
    clearAll();
    clearBadges();
  });
}
