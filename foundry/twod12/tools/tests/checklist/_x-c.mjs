// Shared pieces of the map tests (ruler, movement, areas, light), on top of _a-map.mjs, _b-table.mjs and _kit-ash.mjs. Nothing here stands in for a
// rule of the system. What it adds, for the test's own process only:
//   - page(): a small real page (elements parsed from the HTML the system writes, selectors, clicks that bubble), so a HUD button or a bar's button is
//     pressed through the listener the system put on it; its boxes have no size a screen would give (100 x 100), so nothing here says where a thing is.
//   - ruler and drag: Foundry's measure (1-2-1 diagonals) asking the system's own cost function for each step (CONFIG.Token.movement.actions.walk),
//     as V14's ruler does, and Foundry's order for a dragged token: preMoveToken, the update, moveToken.
//   - the squares painted on the map: what PIXI.Graphics was asked to fill, read back as squares.
import { mapKit } from "./_a-map.mjs";
import { table, fight, pause, until } from "./_b-table.mjs";
import { ashKit } from "./_kit-ash.mjs";
import { winKit } from "./_d-window.mjs";
import { ROOTURL } from "./_kit.mjs";
export * from "./_kit.mjs";
export { aim, use } from "./_kit-chain.mjs";
export { RED } from "./_a-map.mjs";
export { fight, pause, until, endTurn } from "./_b-table.mjs";
const F = "twod12", GS = 100;

// ---------- the page
const VOID = new Set(["img", "input", "br", "hr", "i-", "path", "circle", "rect", "line", "use"]), unesc = s => String(s).replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, "\u00a0").replace(/&amp;/g, "&");
const escA = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const camel = k => k.replace(/-(\w)/g, (m, c) => c.toUpperCase()), kebab = k => k.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`);
class TextNode { constructor(t) { this.text = t; this.parentElement = null; } get outerHTML() { return this.text; } get textContent() { return unesc(this.text); } }
export class Node_ {
  get ownerDocument() { return globalThis.document; }
  constructor(tag = "div") {
    this.tagName = tag.toUpperCase(); this.attrs = new Map(); this.childNodes = []; this.parentElement = null; this.listeners = []; this.disabledP = undefined;
    const me = this; this.style = new Proxy({ setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } }, {});
    this.dataset = new Proxy({}, { get: (t, k) => (typeof k === "string" ? me.attrs.get(`data-${kebab(k)}`) : undefined), set: (t, k, v) => { me.attrs.set(`data-${kebab(k)}`, String(v)); return true; }, has: (t, k) => me.attrs.has(`data-${kebab(String(k))}`),
      deleteProperty: (t, k) => me.attrs.delete(`data-${kebab(k)}`), ownKeys: () => [...me.attrs.keys()].filter(k => k.startsWith("data-")).map(k => camel(k.slice(5))), getOwnPropertyDescriptor: (t, k) => ({ enumerable: true, configurable: true, value: me.attrs.get(`data-${kebab(String(k))}`) }) });
    const set = () => new Set((me.attrs.get("class") ?? "").split(/\s+/).filter(Boolean)), put = s => me.attrs.set("class", [...s].join(" "));
    this.classList = { add: (...c) => { const s = set(); c.forEach(x => s.add(x)); put(s); }, remove: (...c) => { const s = set(); c.forEach(x => s.delete(x)); put(s); }, contains: c => set().has(c), toggle: (c, on) => { const s = set(), want = on ?? !s.has(c); if (want) s.add(c); else s.delete(c); put(s); return want; }, get length() { return set().size; }, [Symbol.iterator]: () => set()[Symbol.iterator]() };
  }
  get id() { return this.attrs.get("id") ?? ""; } set id(v) { this.attrs.set("id", String(v)); }
  get className() { return this.attrs.get("class") ?? ""; } set className(v) { this.attrs.set("class", String(v)); }
  get hidden() { return this.attrs.has("hidden"); } set hidden(v) { if (v) this.attrs.set("hidden", ""); else this.attrs.delete("hidden"); }
  get disabled() { return this.attrs.has("disabled"); } set disabled(v) { if (v) this.attrs.set("disabled", ""); else this.attrs.delete("disabled"); }
  get value() { return this.val ?? this.attrs.get("value") ?? ""; } set value(v) { this.val = String(v); }
  get checked() { return this.chk ?? this.attrs.has("checked"); } set checked(v) { this.chk = !!v; }
  get children() { return this.childNodes.filter(n => n instanceof Node_); } get childElementCount() { return this.children.length; }
  get firstElementChild() { return this.children[0] ?? null; } get lastElementChild() { return this.children.at(-1) ?? null; } get firstChild() { return this.childNodes[0] ?? null; }
  get parentNode() { return this.parentElement; } get isConnected() { let e = this; while (e.parentElement) e = e.parentElement; return e.tagName === "HTML"; }
  get nextElementSibling() { const l = this.parentElement?.children ?? []; return l[l.indexOf(this) + 1] ?? null; } get previousElementSibling() { const l = this.parentElement?.children ?? []; return l[l.indexOf(this) - 1] ?? null; }
  get textContent() { return this.childNodes.map(n => n.textContent).join(""); } set textContent(t) { this.replaceChildren(new TextNode(escA(t ?? ""))); } get innerText() { return this.textContent; }
  get innerHTML() { return this.childNodes.map(n => n.outerHTML).join(""); } set innerHTML(h) { this.replaceChildren(...parse(h)); }
  get outerHTML() { const t = this.tagName.toLowerCase(); return `<${t}${[...this.attrs].map(([k, v]) => ` ${k}="${escA(v)}"`).join("")}>${VOID.has(t) ? "" : `${this.innerHTML}</${t}>`}`; }
  setAttribute(k, v) { this.attrs.set(k, String(v)); } getAttribute(k) { return this.attrs.get(k) ?? null; } hasAttribute(k) { return this.attrs.has(k); } removeAttribute(k) { this.attrs.delete(k); } toggleAttribute(k, on) { if (on ?? !this.attrs.has(k)) this.attrs.set(k, ""); else this.attrs.delete(k); }
  remove() { const p = this.parentElement; if (p) p.childNodes = p.childNodes.filter(x => x !== this); this.parentElement = null; }
  append(...l) { for (const x of l) { const n = typeof x === "string" ? new TextNode(escA(x)) : x; if (!n) continue; n.remove?.(); n.parentElement = this; this.childNodes.push(n); } }
  appendChild(n) { this.append(n); return n; } prepend(...l) { const old = this.childNodes; this.childNodes = []; this.append(...l); this.childNodes.push(...old); }
  insertBefore(n, ref) { n.remove?.(); n.parentElement = this; const at = ref ? this.childNodes.indexOf(ref) : -1; if (at < 0) this.childNodes.push(n); else this.childNodes.splice(at, 0, n); return n; }
  before(...l) { for (const n of l) this.parentElement?.insertBefore(n, this); } after(...l) { const p = this.parentElement; if (!p) return; let at = p.childNodes.indexOf(this) + 1; for (const n of l) { n.remove?.(); n.parentElement = p; p.childNodes.splice(at++, 0, n); } }
  replaceChildren(...l) { for (const c of this.childNodes) c.parentElement = null; this.childNodes = []; this.append(...l); } replaceWith(...l) { this.before(...l); this.remove(); }
  insertAdjacentHTML(where, h) { const l = parse(h); if (where === "beforeend") this.append(...l); else if (where === "afterbegin") this.prepend(...l); else if (where === "beforebegin") this.before(...l); else this.after(...l); }
  contains(n) { for (let e = n; e; e = e.parentElement) if (e === this) return true; return false; }
  all() { return this.children.flatMap(c => [c, ...c.all()]); }
  matches(sel) { return splitTop(sel, ",").some(s => matchChain(this, s.trim(), null)); }
  closest(sel) { for (let e = this; e; e = e.parentElement) if (e.matches(sel)) return e; return null; }
  querySelectorAll(sel) { const list = splitTop(sel, ",").map(s => s.trim()); return this.all().filter(e => list.some(s => matchChain(e, s, this))); }
  querySelector(sel) { return this.querySelectorAll(sel)[0] ?? null; }
  addEventListener(n, f, o) { this.listeners.push({ n, f, o }); } removeEventListener(n, f) { this.listeners = this.listeners.filter(x => x.n !== n || x.f !== f); }
  /** An event of the page: the listeners here, then its parents' (stopped by stopPropagation). Returns what they returned (promises). */
  fire(n, more = {}) {
    const out = [], ev = { type: n, target: this, button: 0, detail: 1, preventDefault() {}, stopPropagation() { this.stop = true; }, stopImmediatePropagation() { this.stop = true; }, ...more };
    for (let e = this; e && !ev.stop; e = e.parentElement) { ev.currentTarget = e; for (const l of [...e.listeners]) if (l.n === n) { if (l.o?.once) e.removeEventListener(n, l.f); out.push(l.f.call(e, ev)); } const h = e[`on${n}`]; if (typeof h === "function") out.push(h.call(e, ev)); }
    return Promise.all(out);
  }
  dispatchEvent(ev) { this.fire(ev.type, ev); return true; }
  click() { return this.disabled ? Promise.resolve([]) : this.fire("click"); }
  focus() {} blur() {} animate() { return { finished: Promise.resolve(), cancel() {}, addEventListener() {} }; } scrollIntoView() {}
  getBoundingClientRect() { return { left: 0, top: 0, right: 100, bottom: 100, width: 100, height: 100, x: 0, y: 0 }; } get offsetWidth() { return 100; } get offsetHeight() { return 100; } get clientWidth() { return 100; } get clientHeight() { return 100; } get scrollWidth() { return 100; } get scrollHeight() { return 100; }
  cloneNode() { return parse(this.outerHTML)[0]; }
}
function parse(html) {
  const root = new Node_("div"), stack = [root], re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|([^<]+|<)/g;
  for (const m of String(html ?? "").matchAll(re)) {
    if (m[5] !== undefined) { const t = new TextNode(m[5]); t.parentElement = stack.at(-1); stack.at(-1).childNodes.push(t); continue; }
    if (!m[2]) continue;
    const tag = m[2].toLowerCase();
    if (m[1]) { const at = stack.findLastIndex(e => e.tagName === tag.toUpperCase()); if (at > 0) stack.length = at; continue; }
    const e = new Node_(tag);
    for (const a of (m[3] ?? "").matchAll(/([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) e.attrs.set(a[1], unesc(a[2] ?? a[3] ?? a[4] ?? ""));
    e.parentElement = stack.at(-1); stack.at(-1).childNodes.push(e);
    if (!m[4] && !VOID.has(tag)) stack.push(e);
  }
  const out = root.childNodes; for (const n of out) n.parentElement = null; return out;
}
function splitTop(s, sep) { const out = []; let depth = 0, q = "", cur = ""; for (const c of String(s)) { if (q) { if (c === q) q = ""; } else if (c === '"' || c === "'") q = c; else if ("([".includes(c)) depth++; else if (")]".includes(c)) depth--; if (c === sep && !depth && !q) { out.push(cur); cur = ""; } else cur += c; } out.push(cur); return out; }
function matchChain(e, sel, scope) {
  const parts = splitTop(sel.replace(/"[^"]*"|\[[^\]]*\]|\s*([>+])\s*/g, (m, c) => (c ? ` ${c} ` : m)), " ").filter(Boolean);
  const go = (el, k) => {
    if (!one(el, parts[k], scope)) return false;
    if (k === 0) return true;
    if (parts[k - 1] === ">") return !!el.parentElement && go(el.parentElement, k - 2);
    if (parts[k - 1] === "+") return !!el.previousElementSibling && go(el.previousElementSibling, k - 2);
    for (let p = el.parentElement; p; p = p.parentElement) if (go(p, k - 1)) return true;
    return false;
  };
  return go(e, parts.length - 1);
}
function one(e, simple, scope) {
  let s = simple;
  while (s) {
    let m;
    if ((m = /^:(not|is|has)\(/.exec(s))) { let d = 1, k = m[0].length; while (k < s.length && d) { if (s[k] === "(") d++; else if (s[k] === ")") d--; k++; } const inner = s.slice(m[0].length, k - 1), hit = m[1] === "has" ? !!e.querySelector(inner) : splitTop(inner, ",").some(x => matchChain(e, x.trim(), scope)); if (m[1] === "not" ? hit : !hit) return false; s = s.slice(k); continue; }
    if ((m = /^\*/.exec(s))) { /* any */ }
    else if ((m = /^[a-zA-Z][\w-]*/.exec(s))) { if (e.tagName !== m[0].toUpperCase()) return false; }
    else if ((m = /^\.([\w-]+)/.exec(s))) { if (!e.classList.contains(m[1])) return false; }
    else if ((m = /^#([\w-]+)/.exec(s))) { if (e.id !== m[1]) return false; }
    else if ((m = /^\[([\w-]+)(?:([~^*$|]?)=(?:"([^"]*)"|'([^']*)'|([^\]]*)))?\]/.exec(s))) { const v = e.getAttribute(m[1]); if (v === null) return false; const w = m[3] ?? m[4] ?? m[5]; if (w !== undefined && !(m[2] === "^" ? v.startsWith(w) : m[2] === "$" ? v.endsWith(w) : m[2] === "*" ? v.includes(w) : m[2] === "~" ? v.split(/\s+/).includes(w) : v === w)) return false; }
    else if ((m = /^:scope/.exec(s))) { if (e !== scope) return false; }
    else if ((m = /^:first-child/.exec(s))) { if (e.previousElementSibling) return false; }
    else if ((m = /^:hover/.exec(s))) { if (!e.hovered) return false; }
    else if ((m = /^:disabled/.exec(s))) { if (!e.disabled) return false; }
    else if ((m = /^:checked/.exec(s))) { if (!e.checked) return false; }
    else throw new Error(`_x-c.mjs: the page doesn't read the selector "${simple}"`);
    s = s.slice(m[0].length);
  }
  return true;
}

/** An HTML string as elements of the page: one element that holds them. */
export const pageOf = html => { const d = new Node_("div"); d.innerHTML = html; return d; };

// ---------- the kit
const FEW = new Set(["position", "scale", "anchor", "pivot", "style"]);
/** A PIXI object that remembers the rectangles it was asked to fill (whole squares), its circles and its children, and answers itself to the rest. */
function gfx(K, keep) {
  const t = { children: [], fills: [], circles: [], hues: [], rects: [], destroyed: false, fill_: null, line_: null };
  const p = new Proxy(t, { get(o, k) {
    if (k in o) return o[k];
    if (typeof k !== "string" || k === "then") return undefined;
    if (k === "scale") return (o[k] = { x: 1, y: 1, set(v) { this.x = this.y = v; } });
    if (FEW.has(k)) return (o[k] = { set() {} });
    if (["width", "height", "x", "y"].includes(k)) return 10;
    if (k === "parent") return null;
    return (...a) => {
      if (k === "beginFill") { o.fills.push(a[0]); o.fill_ = a[0]; } else if (k === "endFill") o.fill_ = null; else if (k === "drawRect") o.rects.push({ i: Math.round(a[1] / GS), j: Math.round(a[0] / GS), color: o.fill_, side: a[2] });
      else if (k === "lineStyle") o.line_ = a[1]; else if (k === "drawCircle") { o.circles.push([a[0] / GS, a[1] / GS]); o.hues.push(o.line_); } else if (k === "clear") { o.fills = []; o.circles = []; o.hues = []; o.rects = []; } else if (k === "destroy") { o.destroyed = true; if (a[0]?.children) for (const c of o.children) c.destroy?.({ children: true }); }
      else if (k === "addChild") { o.children.push(...a); return a[0]; } else if (k === "removeChildren") return o.children.splice(0);
      return p;
    };
  } });
  if (keep) K.map.gfx.push(p);
  return p;
}
const ck = c => `${c.j},${c.i}`;

export async function mapTable() {
  const K = await mapKit();
  if (K.xc) return K;
  K.xc = true;
  await winKit(); await ashKit();   // the scene keeps its Regions
  globalThis.__twod12RollDialog = undefined;
  if (!game.scenes.get(K.scene.id)) game.scenes.set(K.scene.id, K.scene);   // the world has the scene in play
  const make = K.scene.createEmbeddedDocuments;   // a Region also gives its data (the turn's snapshot asks for it)
  K.scene.createEmbeddedDocuments = async (kind, list, o) => { const id = Hooks.on("createRegion", r => { r.toObject ??= () => foundry.utils.deepClone({ _id: r.id, name: r.name, color: r.color, visibility: r.visibility, shapes: r.shapes, behaviors: r.behaviors, flags: r.flags }); }); try { return await make(kind, list, o); } finally { Hooks.off("createRegion", id); } };
  await table();
  // Foundry's Actor#getActiveTokens(linked, document): the kit's answers the token whatever is asked
  K.MiniActor.prototype.getActiveTokens = function (linked, document) { return this.token ? [document ? this.token : this.token.object] : []; };
  if (!("hasPlayerOwner" in K.MiniActor.prototype)) Object.defineProperty(K.MiniActor.prototype, "hasPlayerOwner", { configurable: true, get() { return this.type === "character"; } });   // the PCs are the players'
  // the page
  const html = new Node_("html"), body = new Node_("body"); html.append(body);
  const doc = { documentElement: html, body, head: new Node_("head"), activeElement: null, listeners: [], createElement: t => new Node_(t), createElementNS: (n, t) => new Node_(t), createTextNode: t => new TextNode(escA(t)),
    getElementById: id => html.querySelector(`#${id}`), querySelector: s => html.querySelector(s), querySelectorAll: s => html.querySelectorAll(s), addEventListener(n, f) { this.listeners.push({ n, f }); }, removeEventListener(n, f) { this.listeners = this.listeners.filter(x => x.f !== f); }, visibilityState: "visible" };
  globalThis.document = doc;
  globalThis.CSS ??= { escape: s => String(s) };
  globalThis.getComputedStyle = () => new Proxy({ getPropertyValue: () => "" }, { get: (t, k) => (k in t ? t[k] : "0") });
  globalThis.HTMLElement ??= Node_; globalThis.ResizeObserver ??= class { observe() {} disconnect() {} unobserve() {} };
  // the browser window: what listens there (the mouse and keys of a window of ours)
  const heard = []; doc.defaultView = { addEventListener: (n, f) => heard.push({ n, f }), removeEventListener: (n, f) => { const k = heard.findIndex(x => x.n === n && x.f === f); if (k >= 0) heard.splice(k, 1); }, fire: (n, ev) => { for (const x of [...heard]) if (x.n === n) x.f({ target: body, preventDefault() {}, stopImmediatePropagation() {}, stopPropagation() {}, ...ev }); } };
  K.page = doc;
  // the @ chips: the system's own enrichers (inline.mjs registerInline), run as Foundry's enrichHTML runs them
  CONFIG.TextEditor = { enrichers: [] }; (await K.mod("inline")).registerInline();
  foundry.applications.ux.TextEditor.implementation.enrichHTML = async (text, options = {}) => {
    let t = String(text ?? "");
    for (const e of CONFIG.TextEditor.enrichers) { const found = [...t.matchAll(new RegExp(e.pattern.source, e.pattern.flags.includes("g") ? e.pattern.flags : `${e.pattern.flags}g`))]; for (const m of found.reverse()) { const el = await e.enricher(m, options); if (el) t = t.slice(0, m.index) + el.outerHTML + t.slice(m.index + m[0].length); } }
    return t;
  };
  /** A chip of a chat card, pressed (its icon: what twod12.mjs does with a click on one): the first whose words match. Its label is returned. */
  K.chip = async (msg, words) => {
    const el = pageOf(msg.content).querySelectorAll("[data-twod12-inline]").find(x => words.test(x.textContent));
    if (!el) throw new Error(`no chip ${words} on the card: ${K.text(msg.content).slice(0, 300)}`);
    await (await K.mod("inline")).handleInline(el.dataset.twod12Inline, JSON.parse(el.dataset.cfg), { message: msg }); await pause(60); return el.textContent.trim();
  };
  // what is drawn on the map
  const mk = keep => function () { return gfx(K, keep); };
  globalThis.PIXI = { Graphics: mk(true), Container: mk(false), Text: mk(false), TextStyle: mk(false), Rectangle: mk(false), Sprite: mk(false) };
  canvas.interface = gfx(K, false); canvas.controls = gfx(K, false);
  K.live = () => K.map.gfx.filter(g => !g.destroyed);
  /** The line color each circle of K.rings() was drawn with. */
  K.ringColors = () => K.live().flatMap(g => g.hues);
  /** The squares ("column,row") painted on the map now, of this color (any when none is given). */
  K.painted = (color = null) => [...new Set(K.live().flatMap(g => g.rects).filter(r => r.side === GS && (color === null || r.color === color)).map(ck))].sort();
  /** The bar while an area is placed: its text, a warning or not, its buttons by their words. */
  K.bar = () => { const b = doc.querySelectorAll(".twod12-areabar").at(-1); if (!b) return null; const tx = b.querySelector(".lb-text");
    return { el: b, text: K.text(tx?.innerHTML).replace(/\s+/g, " "), warn: !!tx?.querySelector(".lb-warn"), placeOff: !!b.querySelector(".lb-main")?.disabled, buttons: b.querySelectorAll("button").map(x => K.text(x.innerHTML).replace(/\s+/g, " ")) }; };
  K.barButton = re => K.bar()?.el.querySelectorAll("button").find(b => re.test(K.text(b.innerHTML).replace(/\s+/g, " "))) ?? null;
  K.side = () => { const e = doc.querySelectorAll(".twod12-areaside").at(-1); return e && !e.hidden ? K.text(e.innerHTML).replace(/\s+/g, " ") : ""; };
  // ---- Foundry's measure and its ruler
  const sq = p => ({ i: Math.floor((p.y + 1) / GS), j: Math.floor((p.x + 1) / GS) });
  canvas.grid.measurePath = (pts, { cost } = {}) => {
    let d = 0, c = 0, g = 0, prev = sq(pts[0]);
    for (const q of pts.slice(1).map(sq)) while (prev.i !== q.i || prev.j !== q.j) {
      const n = { i: prev.i + Math.sign(q.i - prev.i), j: prev.j + Math.sign(q.j - prev.j) }, st = n.i !== prev.i && n.j !== prev.j ? (++g % 2 ? 1 : 2) : 1;
      d += st; c += typeof cost === "function" ? cost(prev, n, st, {}) : st; prev = n;
    }
    return { distance: d, cost: c, spaces: d };
  };
  // Foundry's own price of a step, before the system's: its length, dearer where the test says so (K.foundryPrice = (from, to, step, token) => a number)
  CONFIG.Token.movement = { actions: { walk: { label: "Walk", getCostFunction: token => (from, to, step) => (K.foundryPrice ? K.foundryPrice(from, to, step, token) : step) } } };
  const M = await K.mod("move"), H = await K.mod("held");
  // Foundry's Regions as the map has them: a placeable for each, and its own test of a point against its shapes
  const inShape = (h, p) => { if (h.type !== "polygon") return p.x >= h.x && p.x < h.x + h.width && p.y >= h.y && p.y < h.y + h.height; let on = false; const q = h.points; for (let a = 0, b = q.length - 2; a < q.length; b = a, a += 2) if ((q[a + 1] > p.y) !== (q[b + 1] > p.y) && p.x < (q[b] - q[a]) * (p.y - q[a + 1]) / (q[b + 1] - q[a + 1]) + q[a]) on = !on; return on; };
  Object.defineProperty(canvas, "regions", { configurable: true, value: { get placeables() { return K.scene.regions.map(r => { r.testPoint ??= p => (r.shapes ?? []).some(h => inShape(h, p)); return { document: r, id: r.id }; }); } } });
  /** Difficult Terrain of the map (a pew): Foundry's own Region with a movement cost, over these squares: x, y, width, height. */
  /** The Regions of a compendium scene, on the map: what the scene's own file says. Returns the scene's data. */
  K.sceneRegions = name => { const sc = (K.raw.scenes ?? []).find(x => x.name.includes(name)); for (const d of sc?.regions ?? []) K.scene.regions.set(d._id, { ...foundry.utils.deepClone(d), id: d._id, parent: K.scene, getFlag(a, k) { return this.flags?.[a]?.[k]; }, toObject: () => d }); return sc ?? null; };
  K.pew = (x, y, w, h) => { const id = `pew${K.scene.regions.size + 1}`; const r = { id, name: "Pew", parent: K.scene, flags: {}, getFlag() {}, visibility: 0, shapes: [{ type: "rectangle", x: x * GS, y: y * GS, width: w * GS, height: h * GS }], behaviors: [{ type: "modifyMovementCost", disabled: false, system: { difficulties: { walk: 2 } } }], elevation: { bottom: null, top: null }, toObject: () => ({ _id: id }) }; K.scene.regions.set(id, r); return r; };
  /** What the ruler reads for this token along these squares ([col, row], ...): the system's price of each step, summed. v0.1.25: a Large token's step is asked
   *  once for each square of its space and the middle price counts (Foundry's Token#_getMovementCostFunction); of four, the second. */
  K.ruler = (t, squares) => {
    const f = CONFIG.Token.movement.actions.walk.getCostFunction(t.object, {}), w = Math.max(1, Math.round(t.width ?? 1)), h = Math.max(1, Math.round(t.height ?? 1));
    const cost = (from, to, ...o) => { const all = []; for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) all.push(f({ i: from.i + i, j: from.j + j }, { i: to.i + i, j: to.j + j }, ...o)); return all.includes(Infinity) ? Infinity : all.sort((a, b) => a - b)[(all.length - 1) >> 1]; };
    return canvas.grid.measurePath(squares.map(([x, y]) => ({ x: x * GS, y: y * GS })), { cost });
  };
  K.put = (t, x, y) => { Object.assign(t, { x: x * GS, y: y * GS }); if (t._source) Object.assign(t._source, { x: x * GS, y: y * GS }); };
  K.at = t => `${t.x / GS},${t.y / GS}`;
  /** The points Foundry itself adds where a straight piece crosses the edge of a region with a movement cost: one just before and one just after (its own `intermediate` mark). */
  const edges = (t, a, b) => {
    const priced = canvas.regions.placeables.map(r => r.document).filter(r => (r.behaviors ?? []).some(x => /modifyMovementCost|difficultTerrain/.test(x.type) && !x.disabled)), out = [], N = 400, h = GS / 2;
    const on = p => priced.filter(r => r.testPoint({ x: p.x + h, y: p.y + h })).length, at = f => ({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
    let was = on(a);
    for (let n = 1; n <= N && priced.length; n++) { const now = on(at(n / N)); if (now !== was) for (const f of [(n - 1) / N, n / N]) { const p = at(f); out.push({ x: Math.round(p.x), y: Math.round(p.y), intermediate: true }); } was = now; }
    return out;
  };
  /**
   * A drag of this token along these squares ([col, row], ..., its own square left out), as Foundry does one with waypoints: a piece for each,
   * each one asked of preMoveToken with the ruler's price, then the update and moveToken. Returns { why: the refusal or "", cost: what the ruler read }.
   * K.passedCost(r): another price than the ruler's that Foundry hands the move, where a test needs one.
   */
  const go = async (t, legs, rest = []) => {   // one update of Foundry's: these squares passed, `rest` still pending
    const pts = legs.map(([x, y]) => ({ x: x * GS, y: y * GS })), from = { x: t.x, y: t.y }, to = pts.at(-1), n = K.notes.length;
    const r = K.ruler(t, [[from.x / GS, from.y / GS], ...legs]), via = pts.flatMap((p, k) => [...edges(t, k ? pts[k - 1] : from, p), p]);
    const mv = { id: `m${++seq}`, method: "dragging", origin: from, destination: to, passed: { waypoints: via, distance: r.distance, cost: K.passedCost ? K.passedCost(r) : r.cost }, pending: { waypoints: rest.map(([a, b]) => ({ x: a * GS, y: b * GS })), distance: 0, cost: 0 } };
    if (Hooks.call("preMoveToken", t, mv, {}) === false) return { why: K.notes.slice(n).map(m => m.text).join(" ") || "refused", cost: r.cost };
    await t.update({ x: to.x, y: to.y }, {}); Hooks.callAll("moveToken", t, mv, {}, game.user); await pause(60);
    return { why: "", cost: r.cost };
  };
  K.drag = async (t, ...squares) => {
    let cost = 0;
    for (const [k, q] of squares.entries()) { const r = await go(t, [q], squares.slice(k + 1)); cost += r.cost; if (r.why) return { ...r, cost }; }
    await pause(200);
    return { why: "", cost };
  };
  /** The same way as one movement (a drag whose path Foundry doesn't split). */
  K.dragWhole = async (t, ...squares) => { const r = await go(t, squares); await pause(200); return r; };
  let seq = 0;
  /** A started combat with every creature's AP, on this one's turn, with the world's hooks. */
  K.startFight = async (actors, { turnOf = actors[0] } = {}) => {
    for (const a of actors) { a.token.isOwner = true; for (const i of a.items) if (i.type === "action") await i.setFlag(F, "offer", { mode: "never" }); }   // no Reaction is offered (the player's own choice, offer.mjs): its message would wait for an answer
    await K.worldHooks();
    const c = await fight(K, actors, { hooks: true });
    for (const co of c.turns) { co.token = co.actor.token; co.tokenId = co.actor.token.id; co.actor.token.combatant = co; co.actor.token.object.combatant = co;
      const write = co.update; co.update = async function (...a) { await null; return write.apply(this, a); }; }   // as in Foundry, a write lands after the code that asked for it, never inside it
    c.turn = c.turns.findIndex(x => x.actor === turnOf);
    return c;
  };
  K.co = a => [...game.combat.combatants].find(x => x.actor === a);
  K.flag = (a, n) => K.co(a).getFlag(F, n);
  /** The hooks a world has from its start (module/twod12.mjs, in its order), those the map tests need: Zones, [HT], Trails, Effects and what a creature's rules give, the turns, movement, Grabbed. */
  K.worldHooks = async () => {
    if (K.moving) return; K.moving = true;
    (await K.mod("zone")).registerZoneHooks(); (await K.mod("areafx")).registerAreaHooks(); (await K.mod("trail")).registerTrailHooks();
    (await K.mod("mapfacts")).registerMapFacts();
    (await K.mod("effects")).registerEffectHooks(); (await K.mod("combat")).registerCombatHooks(); M.registerMovement(); H.registerHeld();
  };
  /** A compendium item dropped on this creature as a drop on its sheet does (grants.mjs handleDrop). */
  K.drop = async (actor, name, pack) => { const had = new Set(actor.items.map(i => i.id)); await (await K.mod("grants")).handleDrop(actor, K.item(name, pack)); return actor.items.find(i => !had.has(i.id) && i.name === name) ?? null; };
  /** A compendium Effect dropped on a token of the map: Foundry's dropCanvasData, answered by effects.mjs. */
  K.dropOnToken = async (t, name, pack = "effects") => { for (const d of K.scene.tokens) Object.defineProperty(d.object, "bounds", { configurable: true, get: () => ({ x: d.x, y: d.y, width: d.width * GS, height: d.height * GS, contains: (x, y) => x >= d.x && y >= d.y && x < d.x + d.width * GS && y < d.y + d.height * GS }) });
    const had = new Set(t.actor.effects.map(e => e.id)); Hooks.call("dropCanvasData", canvas, { type: "Item", uuid: K.item(name, pack).uuid, x: t.x + 50, y: t.y + 50 }); await until(() => t.actor.effects.some(e => !had.has(e.id) && e.name.startsWith(name))); await pause(40); return t.actor.effects.find(e => !had.has(e.id) && e.name.startsWith(name)) ?? null; };
  /**
   * An Action used as at the table: its real roll window opens (rollwindow.mjs), its Roll button is pressed, then its area is asked for on the map:
   * at() moves, presses and clicks there. ap: the Version chosen; tier: the GM's forced Tier (no dice luck); look(w): reads or presses in the
   * window before the Roll. confirm(bar): an area shown around its user: the bar is read, then its Apply is pressed. place: its Place button is pressed first, so the window comes back once the area is placed (the Roll button places it and
   * rolls at once). roll false: the window is closed instead. An area not placed is cancelled (Esc). Returns { windows, msgs, html (the last window's) }.
   */
  K.play = async (actor, item, { at = null, ap = null, tier = 2, look = null, place = false, roll = true, confirm = null, opts = {} } = {}) => {
    let gone = false;
    const run = K.useWin(actor, item, (w, n) => {
      if (gone) return;   // the area was cancelled and the window is back: it is closed (nothing is used)
      if (tier) w.st.forceTier = tier;
      if (place && n === 1) { const p = pageOf(K.winHtml(w)).querySelector('[data-act="place"]'); if (!p) throw new Error("the roll window has no Place button"); return K.press(w, { dataset: { ...p.dataset } }); }
      look?.(w, n);
      if (w.done || !roll) return;
      const b = K.rollButtons(w)[0]; if (!b) throw new Error("the roll window has no Roll button"); K.press(w, b);
    }, ap === null ? opts : { ...opts, rdState: { ap } });
    let over = false; run.then(() => { over = true; }, () => { over = true; });
    if (at) { await until(() => over || K.placing()); if (!K.placing()) { await run; throw new Error(`${item.name} asked for no area: ${JSON.stringify(K.notes.at(-1))}`); } await at(); if (K.placing()) { gone = true; K.key("Escape"); } }
    if (confirm) { await until(() => over || K.bar()); if (!K.bar()) { await run; throw new Error(`${item.name} showed no area to confirm: ${JSON.stringify(K.notes.at(-1))}`); } await confirm(K.bar()); K.bar()?.el.querySelector(".lb-main").click(); }
    const r = await run; await pause(60);
    return { ...r, html: r.windows.at(-1)?.html ?? "" };
  };
  /** Runs fn (a button's click) while every roll window that opens is answered: the GM's forced Tier, then its Roll. Returns { windows (their HTML), msgs }. */
  K.answering = async (fn, tier = 2) => {
    const P = (await import(`${ROOTURL}module/rollwindow.mjs`)).RollWindow.prototype, old = P.render, windows = [], had = new Set(K.messages);
    P.render = function () { if (this.seen) return this; this.seen = true; this.st.forceTier = tier; windows.push(K.winHtml(this)); queueMicrotask(() => { const b = K.rollButtons(this)[0]; if (b && !this.done) K.press(this, b); if (!this.done) this.close(); }); return this; };
    try { await fn(); await pause(200); } finally { P.render = old; }
    return { windows, msgs: K.messages.filter(m => !had.has(m)) };
  };
  /** The tooltip of the area under the mouse at this point of the map (in squares), as text; "" when none shows. */
  K.zoneTip = async (x, y) => {
    if (!K.tipOn) { K.tipOn = true; (await K.mod("zonetip")).registerZoneTip(); Hooks.callAll("canvasReady", canvas); }
    K.mouse(x, y); await pause(40);
    const e = doc.querySelector(".twod12-zonetip"); return !e || e.style.display === "none" ? "" : K.text(e.innerHTML).replace(/\s+/g, " ");
  };
  /** The damage cards posted since a mark (K.messages.length before): { msg, name, text, rows: [{ name, uuid }], hits: "V Fi 2" }. */
  K.damageCards = (from = 0) => K.messages.slice(from).filter(m => m.getFlag(F, "ccDmg")).map(msg => { const d = msg.getFlag(F, "ccDmg"); return { msg, name: d.name, origin: d.originUuid, rows: d.rows, hits: d.groups.flatMap(g => g.comps).map(c => `${c.pool === "M" ? "R" : "V"} ${c.total} ${c.sub}`).join(", ") }; });
  /** A damage card's own Apply button, pressed as the chat does (twod12.mjs hands its click to ccdamage.mjs ccDamageClick). */
  K.apply = async msg => { const box = pageOf(msg.content), b = box.querySelector('[data-twod12="ccApply"], [data-twod12="ccApplyAll"]'); if (!b) throw new Error("the damage card has no Apply button"); await (await K.mod("ccdamage")).ccDamageClick(b.dataset.twod12, b, msg); await pause(30); };
  /** The Zones on the map: [{ name, cells ("col,row"), rounds, region }]. */
  K.zones = () => [...K.scene.regions].filter(r => r.getFlag(F, "zone")).map(r => ({ name: r.getFlag(F, "zone").name, cells: r.getFlag(F, "zone").cells.map(k => k.split(",").reverse().join(",")).sort(), remaining: r.getFlag(F, "remaining"), region: r }));
  // ---- the HUD, its buttons pressed
  /** The HUD drawn for this creature (its token selected): its root element. */
  K.openHud = async actor => {
    const HD = await K.mod("hud"), { sheetOf } = await import("./_b-table.mjs");
    if (!K.hudOn) { K.hudOn = true; HD.registerHudSettings(); HD.registerHud(); }   // its hooks redraw it, as in a world
    actor.sheet ??= await sheetOf(K, actor);
    canvas.tokens.releaseAll(); actor.token.object.control();
    const main = () => doc.getElementById("twod12-hud")?.querySelector(".hud-main");
    if (main()) { main().innerHTML = ""; main().__twod12Html = null; }
    HD.renderHud();
    await until(() => main()?.innerHTML && !main().querySelector(".nothing"));
    await pause(30);
    return doc.getElementById("twod12-hud");
  };
  /** The rows of the Situational tab as text. */
  K.situational = hud => hud.querySelectorAll(".h3-p-sit .h3-sit-avail > .h3-si").map(e => K.text(e.innerHTML).replace(/\s+/g, " "));
  return K;
}
