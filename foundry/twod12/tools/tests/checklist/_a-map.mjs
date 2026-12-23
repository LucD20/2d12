// Shared helpers of the area placement and Area height tests (n931-area-*, n933-ah-*), on top of _kit-chain.mjs: what _kit.mjs leaves out and these
// two modules need, for the test's own process only (nothing of _kit.mjs is edited):
//   - walls: segments in pixels, read by the system through CONFIG.Canvas.polygonBackends (cover.mjs wallBlocks), as Foundry's own collision test is;
//     a line that only touches a wall's end isn't blocked (Foundry's rule, cover.mjs says so too).
//   - the mouse and the keys on the map: canvas.stage and window listeners kept, so template.mjs's own placement runs and is moved, clicked, keyed.
//   - just enough DOM and PIXI for its bar, its side view and its squares to be written somewhere a test can read (their HTML, their fill colors).
import { chainKit, aim, use } from "./_kit-chain.mjs";
export * from "./_kit.mjs";
export { aim, use };
export const RED = 0xd9534a;   // mapmark.mjs RED
export const GS = 100;

export async function mapKit() {
  const K = await chainKit();
  if (K.map) return K;
  const M = K.map = { walls: [], els: [], gfx: [], on: {}, keys: new Set() };
  // ---- walls
  const side = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
  const cross = (a, b, c, d) => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
  const back = { testCollision: (a, b) => M.walls.some(w => cross(a, b, { x: w[0], y: w[1] }, { x: w[2], y: w[3] })) };
  CONFIG.Canvas.polygonBackends = { sight: back, move: back };
  Object.defineProperty(canvas.walls, "placeables", { configurable: true, get: () => M.walls.map(c => ({ document: { c } })) });
  /** A wall from one grid corner to another (in squares). */
  K.wall = (x1, y1, x2, y2) => { M.walls.push([x1, y1, x2, y2].map(v => v * GS)); };
  // ---- DOM: an element keeps its HTML; a part of it (by class) is an element of its own, kept while the HTML stays
  class El {
    constructor(tag = "div", html = "") { this.tagName = tag.toUpperCase(); this._html = html; this.parts = new Map(); this.listeners = {}; this.style = {}; this.dataset = {}; this.disabled = false; this.isConnected = true; this.kids = [];
      const set = new Set(); this.classList = { add: (...c) => c.forEach(x => set.add(x)), remove: (...c) => c.forEach(x => set.delete(x)), toggle: (c, on) => { if (on ?? !set.has(c)) set.add(c); else set.delete(c); }, contains: c => set.has(c) }; }
    get innerHTML() { return this._html; } set innerHTML(h) { this._html = String(h); this.parts.clear(); }
    get textContent() { return this._html.replace(/<[^>]*>/g, ""); } set textContent(t) { this.innerHTML = t; }
    querySelector(sel) {
      if (this.parts.has(sel)) return this.parts.get(sel);
      const m = new RegExp(`<(\\w+)([^>]*class="[^"]*\\b${sel.replace(/^\./, "")}(?=[ "])[^>]*)>`).exec(this._html);
      if (!m) return null;
      const from = m.index + m[0].length, re = new RegExp(`<(/?)${m[1]}\\b[^>]*>`, "g"); re.lastIndex = from;   // up to its own closing tag
      let depth = 1, to = this._html.length; for (let c; (c = re.exec(this._html));) { depth += c[1] ? -1 : 1; if (!depth) { to = c.index; break; } }
      const el = new El(m[1], this._html.slice(from, to)); el.disabled = /\bdisabled\b/.test(m[2]); this.parts.set(sel, el); return el;
    }
    querySelectorAll() { return []; }
    addEventListener(n, f) { (this.listeners[n] ??= []).push(f); } removeEventListener() {}
    click() { if (!this.disabled) for (const f of this.listeners.click ?? []) f({ preventDefault() {}, stopPropagation() {}, target: this }); }
    setAttribute(k, v) { this[`@${k}`] = v; } getAttribute(k) { return this[`@${k}`] ?? null; }
    append(...e) { this.kids.push(...e); } appendChild(e) { this.kids.push(e); return e; } prepend() {} contains() { return false; } closest() { return null; } matches() { return false; }
    remove() { this.isConnected = false; } getBoundingClientRect() { return { left: 0, top: 0, right: 100, bottom: 100, width: 100, height: 100 }; }
  }
  K.El = El;
  document.createElement = tag => { const e = new El(tag); M.els.push(e); return e; };
  document.body.append = (...e) => { M.els.push(...e.filter(x => !M.els.includes(x))); };
  globalThis.innerWidth ??= 1600; globalThis.innerHeight ??= 900;
  globalThis.addEventListener = (n, f) => { if (n === "keydown") M.keys.add(f); };
  globalThis.removeEventListener = (n, f) => { M.keys.delete(f); };
  // ---- PIXI: every call answers the object itself; the fills since the last clear() are kept
  const pixi = () => {
    const t = { children: [], fills: [], circles: [], destroyed: false };
    const p = new Proxy(t, { get(o, k) {
      if (k in o) return o[k];
      if (typeof k !== "string" || k === "then") return undefined;
      if (["position", "scale", "anchor", "pivot", "style"].includes(k)) return { set() {} };
      if (["width", "height", "x", "y"].includes(k)) return 10;
      if (k === "parent") return null;
      return (...a) => {
        if (k === "beginFill") o.fills.push(a[0]); else if (k === "drawCircle") o.circles.push([a[0] / GS, a[1] / GS]); else if (k === "clear") { o.fills = []; o.circles = []; } else if (k === "destroy") o.destroyed = true;
        else if (k === "addChild") { o.children.push(...a); return a[0]; } else if (k === "removeChildren") return o.children.splice(0);
        return p;
      };
    } });
    return p;
  };
  const cls = keep => function () { const g = pixi(); if (keep) M.gfx.push(g); return g; };
  globalThis.PIXI = { Graphics: cls(true), Container: cls(false), Text: cls(false), TextStyle: cls(false), Rectangle: cls(false) };
  canvas.interface = pixi(); canvas.controls = pixi();
  Object.assign(canvas.stage, { on: (n, f) => { (M.on[n] ??= new Set()).add(f); }, off: (n, f) => { M.on[n]?.delete(f); }, addChild: x => x, children: [] });
  canvas.app.view = { style: {} };
  // ---- the mouse: a point in squares (a grid corner is a whole number)
  const ev = (x, y) => ({ button: 0, getLocalPosition: () => ({ x: x * GS, y: y * GS }) });
  K.mouse = (x, y) => { for (const f of [...(M.on.pointermove ?? [])]) f(ev(x, y)); };
  K.clickMap = (x, y) => { for (const f of [...(M.on.pointerdown ?? [])]) f(ev(x, y)); };
  K.key = k => { for (const f of [...M.keys]) f({ key: k, target: null, preventDefault() {}, stopImmediatePropagation() {} }); };
  /** Is an area being placed now. */
  K.placing = () => !!M.on.pointerdown?.size;
  K.waitPlacing = async () => { for (let i = 0; i < 400 && !K.placing(); i++) await new Promise(r => setTimeout(r, 5)); return K.placing(); };
  /** The bar while an area is placed: its sentence, whether the sentence is a warning (red), whether Place is off, its title. */
  K.bar = () => { const b = M.els.filter(e => e.isConnected && /twod12-areabar/.test(e.className ?? "")).at(-1); const tx = b?.querySelector(".lb-text");
    return b ? { text: K.text(tx?.innerHTML), warn: /lb-warn/.test(tx?.innerHTML ?? ""), placeOff: !!b.querySelector(".lb-main")?.disabled, el: b } : null; };
  /** The side view's text now ("" while it is closed). */
  K.side = () => { const e = M.els.filter(x => x.isConnected && x.className === "twod12-areaside").at(-1); return e && !e.hidden ? K.text(e.innerHTML) : ""; };
  /** The colors of the squares filled on the map now. */
  K.fills = () => [...new Set(M.gfx.filter(g => !g.destroyed).flatMap(g => g.fills))];
  /** The centers (in squares) of the rings drawn on the map now. */
  K.rings = () => M.gfx.filter(g => !g.destroyed).flatMap(g => g.circles);
  /** The user's targets, by name. */
  K.targets = () => [...game.user.targets].map(t => t.name).sort();
  return K;
}

/**
 * The Area height window (areaheight.mjs AreaHeightWindow) with no Foundry window: read() and evaluate() are its own; drag_(x, y) is its own pointer
 * handler (point) with the mouse on the map picture at this grid corner; shown() is its HTML after the last change, split into what the tests read.
 */
export async function heightWindow(K) {
  const H = await K.mod("areaheight"), P = await K.mod("areapics"), w = new H.AreaHeightWindow();
  w.element = { querySelector: () => ({ getBoundingClientRect: () => ({ left: 0, top: 0 }) }) };
  w.soon = () => {}; w.draw = () => {};
  w.shown = () => {
    w.R = w.evaluate();
    const html = H.areaHeightHtml(w.u, w.R, w.msg), rows = [...html.matchAll(/<button type="button" class="ah-row (\w+)"[^>]*>(.*?)<\/button>/gs)].map(m => ({ status: m[1], text: K.text(m[2]) }));
    const part = re => re.exec(html)?.[1] ?? "";
    return { html, rows, total: K.text(part(/<div class="ah-total[^>]*>(.*?)<\/div>/s)), warn: /class="ah-total warn"/.test(html), by: K.text(part(/<div class="ah-seen"><span>(.*?)<\/span>/s)),
      map: part(/data-ah-pic="map">(.*?)<\/svg><\/div><div class="ah-pic"/s), side: part(/data-ah-pic="side">(.*?)<div class="ah-right"/s) };
  };
  w.drag_ = (x, y) => { w.drag = { pic: "map" }; w.point({ clientX: (x - w.u.frame.x) * P.CELL + P.AXIS, clientY: (y - w.u.frame.y) * P.CELL }); w.drag = null; return w.shown(); };
  w.read();
  return w;
}
/**
 * Presses the window's Snapshot (its own snapshot()): the browser's part (the picture's conversion to a PNG, the upload) answers without doing it, and
 * the picture is kept as the SVG text it was made from. Returns { svg (that text), text (the picture's words), hit (the chat card's Hit line), card }.
 */
export async function snapshot(K, w) {
  let svg = "";
  const node = str => ({ getAttribute: k => new RegExp(`\\b${k}="([^"]*)"`).exec(str)?.[1] ?? null, setAttribute() {}, cloneNode: () => node(str), querySelectorAll: () => [], prepend() {} });
  globalThis.DOMParser = class { parseFromString(s) { svg = s; return { documentElement: node(s) }; } };
  globalThis.XMLSerializer = class { serializeToString() { return svg; } };
  globalThis.Image = class { set src(v) { setTimeout(() => this.onload?.(), 0); } };
  globalThis.FilePicker = { createDirectory: async () => {}, upload: async () => ({ path: "twod12-snapshots/test.png" }) };
  document.createElementNS = () => ({}); const mk = document.createElement;
  document.createElement = tag => (tag === "canvas" ? { getContext: () => ({ fillRect() {}, drawImage() {} }), toBlob: f => f(new Blob(["png"])) } : mk(tag));
  const n = K.messages.length;
  try { await w.snapshot(null); } finally { document.createElement = mk; }
  if (K.messages.length !== n + 1) throw new Error(`the Snapshot posted ${K.messages.length - n} messages: ${JSON.stringify(K.notes.at(-1))}`);
  const card = K.lastCard();
  return { svg, text: [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1]).join(" | "), hit: K.text(/<p class="hc-result[^>]*>(.*?)<\/p>/s.exec(card)?.[1]), card };
}

/** An NPC's token as a player who doesn't own it has it: seen or not, and its name shown to everyone on a hover (Foundry's Display Name). */
export function asPlayer(token, { seen = true, name = 30 } = {}) { Object.assign(token.object, { visible: seen, isVisible: seen, isOwner: false }); token.displayName = name; return token; }
