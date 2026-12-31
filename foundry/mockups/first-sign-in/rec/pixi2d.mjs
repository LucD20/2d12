// A small stand-in for PIXI (not in this repository): the part of its version 7 interface that the map modules use, drawn on a 2D canvas. It lets
// floattext.mjs, impactfx.mjs, healthbar.mjs, tokenhalo.mjs, areavisuals.mjs, mapmark.mjs, rxoverlay.mjs and classicfx.mjs run as they are.
class Point { constructor(x = 0, y = 0) { this.x = x; this.y = y; } set(x = 0, y = x) { this.x = x; this.y = y; return this; } copyFrom(p) { return this.set(p.x, p.y); } }
const rgba = (c, a = 1) => { if (typeof c === "string") { if (a >= 1) return c; c = parseInt(c.replace("#", ""), 16); } c = Number(c) || 0; return `rgba(${(c >> 16) & 255},${(c >> 8) & 255},${c & 255},${a})`; };
let uid = 0;
export class Container {
  constructor() { this.children = []; this.parent = null; this.position = new Point(); this.pivot = new Point(); this.scale = new Point(1, 1); this.rotation = 0; this.alpha = 1; this.visible = true; this.renderable = true; this.zIndex = 0; this.sortableChildren = false; this.destroyed = false; this.eventMode = "auto"; this.name = ""; }
  get x() { return this.position.x; } set x(v) { this.position.x = v; } get y() { return this.position.y; } set y(v) { this.position.y = v; }
  get angle() { return this.rotation * 180 / Math.PI; } set angle(v) { this.rotation = v * Math.PI / 180; }
  addChild(...cs) { for (const c of cs) { c.parent?.removeChild(c); c.parent = this; this.children.push(c); } return cs[0]; }
  addChildAt(c, i) { c.parent?.removeChild(c); c.parent = this; this.children.splice(Math.max(0, i), 0, c); return c; }
  removeChild(...cs) { for (const c of cs) { const i = this.children.indexOf(c); if (i >= 0) { this.children.splice(i, 1); c.parent = null; } } return cs[0]; }
  removeChildren() { const l = this.children; this.children = []; for (const c of l) c.parent = null; return l; }
  getChildByName(n) { return this.children.find(c => c.name === n) ?? null; } getChildIndex(c) { return this.children.indexOf(c); } setChildIndex(c, i) { this.addChildAt(c, i); }
  sortChildren() { this.children.sort((a, b) => a.zIndex - b.zIndex); }
  destroy(o) { this.parent?.removeChild(this); this.destroyed = true; if (o === true || o?.children) for (const c of [...this.children]) c.destroy(o); this.children = []; }
  once() { return this; } on() { return this; } off() { return this; } emit() {}
  toLocal(p) { return p; } toGlobal(p) { return p; } getBounds() { return new Rectangle(this.x, this.y, this.width || 0, this.height || 0); } getLocalBounds() { return this.getBounds(); }
  get worldTransform() { const chain = []; for (let c = this; c; c = c.parent) chain.push(c); return { apply: p => { let q = { x: p.x, y: p.y }; for (const c of chain) q = { x: (q.x - c.pivot.x) * c.scale.x + c.x, y: (q.y - c.pivot.y) * c.scale.y + c.y }; return q; } }; }
  _draw() {}
  render(ctx, alpha = 1) {
    if (!this.visible || !this.renderable || this.destroyed || this._isMask) return;
    const a = alpha * this.alpha; if (a <= 0.002) return;
    ctx.save(); ctx.translate(this.position.x, this.position.y); if (this.rotation) ctx.rotate(this.rotation); ctx.scale(this.scale.x, this.scale.y); ctx.translate(-this.pivot.x, -this.pivot.y);
    if (this.mask?._path) { ctx.beginPath(); this.mask._path(ctx, this); ctx.clip(); }
    this._draw(ctx, a);
    const kids = this.sortableChildren ? this.children.map((c, i) => [c, i]).sort((p, q) => p[0].zIndex - q[0].zIndex || p[1] - q[1]).map(p => p[0]) : [...this.children];
    for (const c of kids) c.render(ctx, a);
    ctx.restore();
  }
}
export class Graphics extends Container {
  constructor() { super(); this.ops = []; this._fill = null; this._line = null; this.geometry = {}; }
  clear() { this.ops = []; this._fill = null; this._line = null; this._cur = null; return this; }
  lineStyle(w, c = 0, a = 1) { if (w && typeof w === "object") { a = w.alpha ?? 1; c = w.color ?? 0; w = w.width ?? 0; } this._flush(); this._line = w > 0 ? { w, c, a } : null; return this; }
  beginFill(c = 0, a = 1) { this._flush(); this._fill = { c, a }; return this; }
  endFill() { this._flush(); this._fill = null; return this; }
  beginHole() { this._flush(); this._hole = true; return this; } endHole() { this._hole = false; return this; }
  _flush() { if (this._cur?.path.length) this.ops.push(this._cur); this._cur = null; }
  _shape(f) { this._flush(); this.ops.push({ path: [f], fill: this._fill, line: this._line }); return this; }
  _seg(f) { if (!this._cur) this._cur = { path: [], fill: this._fill, line: this._line }; this._cur.path.push(f); return this; }
  drawRect(x, y, w, h) { return this._shape(c => c.rect(x, y, w, h)); }
  drawRoundedRect(x, y, w, h, r) { return this._shape(c => c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2)))); }
  drawCircle(x, y, r) { return this._shape(c => { c.moveTo(x + Math.max(0, r), y); c.arc(x, y, Math.max(0, r), 0, 7); }); }
  drawEllipse(x, y, w, h) { return this._shape(c => c.ellipse(x, y, w, h, 0, 0, 7)); }
  drawPolygon(...p) { let l = p.length === 1 ? p[0] : p; if (l.points) l = l.points; if (l[0]?.x !== undefined) l = l.flatMap(q => [q.x, q.y]); return this._shape(c => { for (let i = 0; i < l.length; i += 2) i ? c.lineTo(l[i], l[i + 1]) : c.moveTo(l[0], l[1]); c.closePath(); }); }
  drawShape(s) { return s instanceof Circle ? this.drawCircle(s.x, s.y, s.radius) : this.drawRect(s.x, s.y, s.width, s.height); }
  moveTo(x, y) { return this._seg(c => c.moveTo(x, y)); } lineTo(x, y) { return this._seg(c => c.lineTo(x, y)); }
  quadraticCurveTo(a, b, x, y) { return this._seg(c => c.quadraticCurveTo(a, b, x, y)); } bezierCurveTo(...a) { return this._seg(c => c.bezierCurveTo(...a)); }
  arc(x, y, r, s, e, n) { return this._seg(c => c.arc(x, y, r, s, e, n)); } closePath() { return this._seg(c => c.closePath()); }
  _path(ctx) { this._flush(); for (const o of this.ops) for (const f of o.path) f(ctx); }
  _draw(ctx, a) {
    this._flush();
    ctx.lineJoin = "round"; ctx.lineCap = "butt";
    for (const o of this.ops) { ctx.beginPath(); for (const f of o.path) f(ctx); if (o.fill && o.fill.a > 0) { ctx.fillStyle = rgba(o.fill.c, o.fill.a * a); ctx.fill(); } if (o.line) { ctx.lineWidth = o.line.w; ctx.strokeStyle = rgba(o.line.c, o.line.a * a); ctx.stroke(); } }
  }
}
export class BaseTexture { constructor(src) { this.uid = ++uid; this.resource = { src: src?.src ?? "", source: src }; this.valid = true; this.destroyed = false; this.src = src; } static from(s) { return new BaseTexture(s); } setSize() {} update() {} }
export class Texture {
  constructor(base, frame) { this.baseTexture = base; this.frame = frame ?? { x: 0, y: 0, width: base?.src?.naturalWidth || base?.src?.width || 1, height: base?.src?.naturalHeight || base?.src?.height || 1 }; this.destroyed = false; this.valid = true; }
  get width() { return this.frame.width; } get height() { return this.frame.height; } get source() { return this.baseTexture; }
  static from(s) { return new Texture(new BaseTexture(s)); } destroy() { this.destroyed = true; } update() {}
}
Texture.EMPTY = new Texture(new BaseTexture(document.createElement("canvas")));
export class RenderTexture extends Texture { static create({ width = 1, height = 1 }) { const c = document.createElement("canvas"); c.width = width; c.height = height; return new RenderTexture(new BaseTexture(c)); } }
export class Sprite extends Container {
  constructor(t) { super(); this.texture = t ?? Texture.EMPTY; this.anchor = new Point(); this.tint = 0xffffff; }
  static from(s) { return new Sprite(typeof s === "string" ? textureOf(s) : Texture.from(s)); }
  get width() { return this.texture.width * Math.abs(this.scale.x); } set width(v) { this.scale.x = v / (this.texture.width || 1); }
  get height() { return this.texture.height * Math.abs(this.scale.y); } set height(v) { this.scale.y = v / (this.texture.height || 1); }
  _draw(ctx, a) {
    const src = this.texture?.baseTexture?.src, f = this.texture?.frame; if (!src || !f?.width) return;
    if (this.mask?._path && this.mask.parent === this.parent) { /* a sibling mask: its own space */ }
    ctx.globalAlpha = a; ctx.imageSmoothingEnabled = !this.texture.hard; ctx.imageSmoothingQuality = "high";
    try { ctx.drawImage(src, f.x, f.y, f.width, f.height, -this.anchor.x * f.width, -this.anchor.y * f.height, f.width, f.height); } catch (e) { /* not loaded */ }
    ctx.globalAlpha = 1;
  }
  render(ctx, alpha = 1) {   // a mask drawn in its parent's space (tokenhalo.mjs: a sibling)
    const m = this.mask; if (!m?._path) return super.render(ctx, alpha);
    ctx.save(); ctx.beginPath(); ctx.save(); ctx.translate(m.x, m.y); ctx.scale(m.scale.x, m.scale.y); m._path(ctx); ctx.restore(); ctx.clip(); this.mask = null; super.render(ctx, alpha); this.mask = m; ctx.restore();
  }
}
const meas = document.createElement("canvas").getContext("2d");
export class Text extends Container {
  constructor(t, s = {}) { super(); this._t = String(t); this.style = { fontFamily: "sans-serif", fontSize: 26, fontWeight: "400", fill: 0, stroke: 0, strokeThickness: 0, ...s }; this.anchor = new Point(); }
  get text() { return this._t; } set text(v) { this._t = String(v); }
  get _font() { return `${this.style.fontStyle ?? ""} ${this.style.fontWeight} ${this.style.fontSize}px ${this.style.fontFamily}`; }
  get _lines() { return this._t.split("\n"); }
  get _lh() { return this.style.lineHeight || this.style.fontSize * 1.26; }
  get _w() { meas.font = this._font; return Math.max(...this._lines.map(l => meas.measureText(l).width)) + (this.style.strokeThickness || 0); }
  get _h() { return this._lh * this._lines.length + (this.style.strokeThickness || 0); }
  get width() { return this._w * this.scale.x; } get height() { return this._h * this.scale.y; } set width(v) { this.scale.x = v / this._w; } set height(v) { this.scale.y = v / this._h; }
  _draw(ctx, a) {
    ctx.font = this._font; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left"; ctx.lineJoin = "round"; const w = this._w, h = this._h, st = this.style.strokeThickness || 0;
    this._lines.forEach((l, i) => {
      const x = -this.anchor.x * w + st / 2, y = -this.anchor.y * h + st / 2 + this._lh * i + this._lh * 0.78;
      if (this.style.dropShadow) { ctx.fillStyle = rgba(this.style.dropShadowColor ?? 0, a * 0.8); ctx.fillText(l, x + 1, y + 1.5); }
      if (st) { ctx.lineWidth = st; ctx.strokeStyle = rgba(this.style.stroke, a); ctx.strokeText(l, x, y); }
      ctx.fillStyle = rgba(Array.isArray(this.style.fill) ? this.style.fill[0] : this.style.fill, a); ctx.fillText(l, x, y);
    });
  }
}
export class Rectangle { constructor(x = 0, y = 0, w = 0, h = 0) { Object.assign(this, { x, y, width: w, height: h }); } contains(x, y) { return x >= this.x && y >= this.y && x < this.x + this.width && y < this.y + this.height; } }
export class Circle { constructor(x = 0, y = 0, r = 0) { Object.assign(this, { x, y, radius: r }); } }
export class Matrix { constructor() { this.a = 1; } }
const cache = new Map();
export async function loadTexture(src) { const s = String(src).replace(/^systems\/twod12\//, "../../../twod12/"); if (cache.has(s)) return cache.get(s); const i = new Image(); i.src = s; await i.decode(); if (s.endsWith(".svg") && i.naturalWidth < 200) { const c = document.createElement("canvas"); c.width = c.height = 192; c.getContext("2d").drawImage(i, 0, 0, 192, 192); const t = new Texture(new BaseTexture(c)); t.baseTexture.resource.src = src; cache.set(s, t); return t; } const t = new Texture(new BaseTexture(i)); t.baseTexture.resource.src = src; cache.set(s, t); return t; }
export const textureOf = s => cache.get(String(s).replace(/^systems\/twod12\//, "../../../twod12/")) ?? Texture.EMPTY;
export class ColorMatrixFilter { desaturate() {} brightness() {} }
globalThis.PIXI = { Container, Graphics, Sprite, Text, Texture, BaseTexture, RenderTexture, Rectangle, Circle, Matrix, Point, ColorMatrixFilter, filters: { ColorMatrixFilter }, SCALE_MODES: { NEAREST: 0, LINEAR: 1 } };
