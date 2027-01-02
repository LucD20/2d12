// What group H's recipes need on the bench (smoke.mjs) and _bench.mjs hasn't got: a token's bars, frame and discs drawn by the system's own healthbar.mjs and tokenhalo.mjs, their picture
// as pixels, the element <twod12-health> drawing itself, a window that goes to a window of its own. recipes-h.mjs loads it only there; it is not in dist.
// It stands in for: the browser drawing an SVG (rectangles, polygons, stripes; no gradient, no clip), Foundry's order of the map's layers, custom elements, ApplicationV2#detachWindow.
import fs from "node:fs";
import { world, Ctx, El } from "./_bench-page.mjs";
const hexOf = s => [0, 2, 4].map(i => parseInt(s.slice(i + 1, i + 3), 16)).concat(255);
const attr = (s, k) => new RegExp(`(?:^|\\s)${k}="([^"]*)"`).exec(s)?.[1], num = (s, k, d = 0) => Number(attr(s, k) ?? d);

/** The picture of a token's bars (healthshape.mjs mapSvg) as pixels: its rectangles and polygons in their order, each in its class's color. */
function paint(im, svg) {
  const [vx, vy, vw, vh] = attr(svg, "viewBox").split(" ").map(Number), W = im.width = num(svg, "width"), H = im.height = num(svg, "height"), px = im.pixels = new Uint8ClampedArray(W * H * 4), k = W / vw, look = new Map(), pats = new Map();
  for (const m of svg.matchAll(/\.([\w.-]+)\{([^}]*)\}/g)) { const f = /(?:^|;)fill:(#[\da-f]{6})/.exec(m[2]); if (f) look.set(m[1], hexOf(f[1])); }
  const color = cls => { const l = String(cls ?? "").split(" "); return look.get(l.slice(1).join(".")) ?? look.get(l.at(-1)) ?? look.get(l[0]); };
  for (const m of svg.matchAll(/<pattern id="([^"]+)" width="([\d.]+)"[^>]*translate\(([\d.-]+) ([\d.-]+)\) rotate\(([\d.-]+)\)"[^>]*>(.*?)<\/pattern>/g)) pats.set(m[1], { w: +m[2], x: +m[3], y: +m[4], a: (+m[5] * Math.PI) / 180, bands: [...m[6].matchAll(/<rect ([^>]*)\/>/g)].map(r => [num(r[1], "x"), num(r[1], "width"), color(attr(r[1], "class"))]) });
  const dot = (x, y, c) => { const i = (y * W + x) * 4; if (c) for (let j = 0; j < 4; j++) px[i + j] = c[j]; };
  for (const m of svg.replace(/<defs>.*?<\/defs>/g, "").matchAll(/<(rect|path) ([^>]*)\/>/g)) {
    const a = m[2], cls = attr(a, "class"), url = /url\(#([^)]+)\)/.exec(attr(a, "fill") ?? "")?.[1], c = color(cls), p = pats.get(url);
    if (m[1] === "rect") { const x = num(a, "x"), y = num(a, "y"), w = num(a, "width"), h = num(a, "height"); if (!c && !p) continue;
      for (let j = Math.max(0, Math.round((y - vy) * k)); j < Math.min(H, Math.round((y + h - vy) * k)); j++) for (let i = Math.max(0, Math.round((x - vx) * k)); i < Math.min(W, Math.round((x + w - vx) * k)); i++) {
        if (!p) { dot(i, j, c); continue; } const u = (i + 0.5) / k + vx - p.x, v = (j + 0.5) / k + vy - p.y, q = ((u * Math.cos(p.a) + v * Math.sin(p.a)) % p.w + p.w) % p.w; dot(i, j, p.bands.find(b => q >= b[0] && q < b[0] + b[1])?.[2]); }
    } else if (c) { const P = attr(a, "d").match(/-?[\d.]+ -?[\d.]+/g).map(s => s.split(" ").map(Number)), xs = P.map(q => q[0]), ys = P.map(q => q[1]);   // the dark line round them: a rectangle
      for (let j = Math.max(0, Math.round((Math.min(...ys) - vy) * k)); j < Math.min(H, Math.round((Math.max(...ys) - vy) * k)); j++) for (let i = Math.max(0, Math.round((Math.min(...xs) - vx) * k)); i < Math.min(W, Math.round((Math.max(...xs) - vx) * k)); i++) dot(i, j, c); }
  }
}

let dressed = null;
export async function dress() {
  if (dressed) return; dressed = true;
  const B = await world(), S = await B.K.mod("healthshape"), Old = globalThis.Image;
  globalThis.Image = class extends Old { get src() { return super.src; } set src(u) { super.src = u; if (/^file:/.test(u) && !fs.existsSync(new URL(u))) this.naturalWidth = 0; } async decode() { const m = /^data:image\/svg\+xml,(.*)$/s.exec(this.src ?? this._src); if (m) paint(this, decodeURIComponent(m[1])); } };
  const set1 = Ctx.prototype.set1; Ctx.prototype.set1 = function (x, y, c) { return c?.[3] ? set1.call(this, x, y, c) : undefined; };

  /* ---- the element, with the class the system defines; a parsed one is given that class, as a browser does */
  let Cls = null; S.defineHealth({ customElements: { get() {}, define(n, c) { Cls = c; } }, HTMLElement: El, ResizeObserver: class { observe() {} unobserve() {} } });
  const seen = new Map();
  setInterval(() => { for (const e of document.querySelectorAll("twod12-health")) { const h = e.dataset.h; if (!seen.has(e)) { Object.setPrototypeOf(e, Cls.prototype); seen.set(e, h); e.connectedCallback(); } else if (seen.get(e) !== h) { seen.set(e, h); e.attributeChangedCallback(); } } for (const e of seen.keys()) if (!e.isConnected) { e.disconnectedCallback(); seen.delete(e); } }, 8);
  B.rect("twod12-health svg", e => { const r = e.parentElement.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; });
  B.rect("twod12-health svg *", e => { const host = e.closest("twod12-health").getBoundingClientRect(), n = k => Number(e.getAttribute(k)) || 0, at = (x, y, w, h) => ({ left: host.left + x, top: host.top + y, width: w, height: h });
    if (e.localName === "text") { const an = n("font-size"), w = [...e.textContent].reduce((a, c) => a + (c === "/" ? 0.36 : 0.53), 0) * an; return at(n("x") - w / 2, n("y") - an * 0.75, w, an); }
    if (e.localName === "path") { const P = (e.getAttribute("d")?.match(/-?[\d.]+ -?[\d.]+/g) ?? []).map(q => q.split(" ").map(Number)), xs = P.map(q => q[0]), ys = P.map(q => q[1]); return P.length ? at(Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) : null; }
    return /^(rect|image)$/.test(e.localName) ? at(n("x"), n("y"), n("width"), n("height")) : at(0, 0, host.width, host.height); });

  /* ---- the coins of the Rally Points, side by side in the part of the line that shows them, and the number after them */
  { const px = (e, k) => parseFloat(getComputedStyle(e)[k]) || 0, at = (coin, n, w) => { const p = coin.closest("span:not(.ps2-rpips)").getBoundingClientRect(), c = px(coin, "width"), h = px(coin, "height"); return { left: p.left + 40 + n * (c + 1), top: p.top + 2, width: w ?? c, height: h }; };
    B.rect(".ps2-l.rally .ps2-rpips i", e => at(e, [...e.parentElement.children].indexOf(e))); B.rect(".ps2-l.rally .ps2-rpips + b", e => { const l = e.previousElementSibling.children; return at(l[0], l.length + 1, 10); }); }

  /* ---- the map: Foundry's order of its layers and pictures, a token's own children, its bars drawn by the system's _drawBar */
  const layer = new PIXI.Container(); layer.zIndex = 200; canvas.interface.addChildAt(layer, 0);
  foundry.canvas.primary = { PrimarySpriteMesh: class { constructor(tx) { const s = new PIXI.Sprite(tx); s.elevation = 0; s.sort = 0; s.sortLayer = 0; s.__mesh = true; return s; } static [Symbol.hasInstance](o) { return !!o?.__mesh; } } };
  PIXI.RenderTexture = { create: o => ({ ...o, valid: true, destroyed: false, baseTexture: { valid: true, resource: {} }, destroy() { this.destroyed = true; } }) }; canvas.app.renderer.render = () => {};
  foundry.canvas.loadTexture = async src => ({ width: 128, height: 128, frame: { x: 0, y: 0 }, baseTexture: { uid: src, valid: true, resource: { src } } }); foundry.canvas.TextureLoader = { pinSource() {} };
  const tokens = new Map(), order = (l, keys) => l.sort((a, b) => keys.reduce((r, k) => r || (Number(a[k]) || 0) - (Number(b[k]) || 0), 0));
  setInterval(() => { order(canvas.primary.children, ["elevation", "sortLayer", "sort"]); order(canvas.interface.children, ["zIndex"]);
    for (const o of tokens.values()) for (const c of o.gfx.children) if (c.name === "twod12-state-overlay" && c.alpha === 1 && c.scale.x === 1) { c.pivot.set(0, 0); c.position.set(0, 0); } }, 10);
  const Tok = foundry.canvas?.placeables?.Token ?? globalThis.Token;
  const redraw = o => { const g = o.gfx, d = o.document, bar = o.bars.children[0]; g.x = d.x; g.y = d.y; o.border.visible = !!(o.controlled || o.hover); o.border.w_ = o.w; o.border.h_ = o.h; Tok.prototype._drawBar.call(o, 0, bar, { attribute: "health" }); const sp = bar.twod12Pic; if (sp) { sp.w_ = sp.texture.width; sp.h_ = sp.texture.height; } Hooks.callAll("refreshToken", o); };
  const icons = o => { o.effects.removeChildren(); for (const e of [...o.actor.effects].filter(x => x.img && !x.disabled && x.statuses?.size)) { const s = new PIXI.Sprite({ width: 32, height: 32, frame: { x: 0, y: 0 }, baseTexture: { uid: e.img, valid: true, resource: { src: e.img } } }); o.effects.addChild(s); } };
  let sort = 0; Hooks.on("preCreateToken", (p, data) => { sort = Number(data.sort) || 0; });   // the kit's token keeps no sort
  Hooks.on("createToken", d => {
    d.sort = sort; const o = d.object; o.gfx.parent = layer; for (const [k, K] of [["border", "Graphics"], ["effects", "Container"], ["bars", "Container"]]) { o[k] = new PIXI[K](); o.gfx.addChild(o[k]); } o.border.visible = false;
    const bar = new PIXI.Graphics(); bar.twod12Pic = null; bar.twod12Ghost = null; o.bars.addChild(bar);
    const m = o.mesh; Object.assign(m, { sortLayer: 700, isMesh: true }); for (const k of ["sort", "elevation"]) Object.defineProperty(m, k, { get: () => Number(d[k]) || 0 }); canvas.primary.children.push(m);
    const set = o.renderFlags.set; o.renderFlags = { set(f) { set(f); setTimeout(() => { if (tokens.has(d.id)) redraw(o); }, 0); } }; tokens.set(d.id, o); icons(o); redraw(o);
  });
  Hooks.on("deleteToken", d => { const o = tokens.get(d.id); tokens.delete(d.id); canvas.primary.children = canvas.primary.children.filter(c => c !== o?.mesh); });
  for (const h of ["controlToken", "updateToken", "moveToken", "hoverToken"]) Hooks.on(h, x => { const o = tokens.get(x.id); if (o) redraw(o); });
  for (const h of ["createActiveEffect", "deleteActiveEffect"]) Hooks.on(h, e => { for (const o of tokens.values()) if (o.actor === e.parent) { icons(o); redraw(o); } });

  /* ---- a window in a window of its own: here only its document is another one */
  foundry.applications.api.ApplicationV2.prototype.detachWindow = async function () { const html = document.createElement("html"), own = { documentElement: html, defaultView: {}, body: html, addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [] }; Object.defineProperty(this.element, "ownerDocument", { configurable: true, value: own }); Hooks.callAll("renderApplicationV2", this, this.element); return this; };
  foundry.applications.api.ApplicationV2.prototype.attachWindow = async function () { delete this.element?.ownerDocument; return this; };
}
