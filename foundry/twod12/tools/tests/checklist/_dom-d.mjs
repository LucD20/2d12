// A small page for the tests of group D (_x-d.mjs): elements read from and written to HTML, a selector engine and events that bubble, enough for the
// system's own code to build its cards, bars and windows and for a test to press what they show. No layout and no style: a size reads 0.
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const NAMED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0", mdash: "\u2014", ndash: "\u2013", minus: "\u2212", times: "\u00d7", middot: "\u00b7", hellip: "\u2026" };
const unesc = s => String(s).replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, k) => (k[0] === "#" ? String.fromCodePoint(k[1].toLowerCase() === "x" ? parseInt(k.slice(2), 16) : Number(k.slice(1))) : NAMED[k] ?? m));
const escT = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), escA = s => escT(s).replace(/"/g, "&quot;");
const camel = k => k.replace(/-(\w)/g, (m, c) => c.toUpperCase()), dash = k => k.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`);

export class Ev {
  constructor(type, o = {}) { Object.assign(this, { button: 0, detail: 1, ...o }); this.type = type; this.bubbles = o.bubbles ?? true; this.defaultPrevented = false; this.stopped = false; }
  preventDefault() { this.defaultPrevented = true; } stopPropagation() { this.stopped = true; } stopImmediatePropagation() { this.stopped = this.now = true; }
}
class Target {
  _on = [];
  addEventListener(t, f, o) { if (f && !this._on.some(x => x.t === t && x.f === f)) this._on.push({ t, f, cap: o === true || !!o?.capture, once: !!o?.once }); }
  removeEventListener(t, f) { this._on = this._on.filter(x => x.t !== t || x.f !== f); }
  _fire(ev, cap) { for (const x of this._on.filter(x => x.t === ev.type && (cap === null || x.cap === cap))) { if (ev.now) return; if (x.once) this.removeEventListener(x.t, x.f); ev.currentTarget = this; typeof x.f === "function" ? x.f.call(this, ev) : x.f.handleEvent(ev); } }
  dispatchEvent(ev) {
    ev.target ??= this; const up = []; for (let n = this.parentNode ?? null; n; n = n.parentNode) up.push(n);
    for (const n of [...up].reverse()) { if (ev.stopped) return !ev.defaultPrevented; n._fire(ev, true); }
    if (!ev.stopped) this._fire(ev, null);
    if (ev.bubbles) for (const n of up) { if (ev.stopped) break; n._fire(ev, false); }
    return !ev.defaultPrevented;
  }
}
class Node_ extends Target {
  parentNode = null; childNodes = [];
  get parentElement() { return this.parentNode instanceof El ? this.parentNode : null; }
  get children() { return this.childNodes.filter(n => n instanceof El); }
  get childElementCount() { return this.children.length; }
  get firstElementChild() { return this.children[0] ?? null; } get lastElementChild() { return this.children.at(-1) ?? null; }
  get firstChild() { return this.childNodes[0] ?? null; } get lastChild() { return this.childNodes.at(-1) ?? null; }
  get nextElementSibling() { const l = this.parentNode?.children ?? []; return l[l.indexOf(this) + 1] ?? null; } get previousElementSibling() { const l = this.parentNode?.children ?? []; return l[l.indexOf(this) - 1] ?? null; }
  get nextSibling() { const l = this.parentNode?.childNodes ?? []; return l[l.indexOf(this) + 1] ?? null; } get previousSibling() { const l = this.parentNode?.childNodes ?? []; return l[l.indexOf(this) - 1] ?? null; }
  get textContent() { return this.childNodes.map(n => n.textContent).join(""); } set textContent(t) { this.replaceChildren(...(t === "" || t == null ? [] : [String(t)])); }
  get isConnected() { let n = this; while (n.parentNode) n = n.parentNode; return n === globalThis.document; }
  get ownerDocument() { return globalThis.document; }
  _in(list, at) { const nodes = list.flatMap(x => (x instanceof Frag ? [...x.childNodes] : x instanceof Node_ ? [x] : [new Text_(x)])); for (const n of nodes) n.remove(); const i = at ? this.childNodes.indexOf(at) : -1; this.childNodes.splice(i < 0 ? this.childNodes.length : i, 0, ...nodes); for (const n of nodes) n.parentNode = this; }
  append(...l) { this._in(l); } prepend(...l) { this._in(l, this.childNodes[0]); } appendChild(n) { this._in([n]); return n; } insertBefore(n, ref) { this._in([n], ref); return n; }
  after(...l) { const s = this.nextSibling; this.parentNode?._in(l, s ?? undefined); } before(...l) { this.parentNode?._in(l, this); } replaceWith(...l) { const p = this.parentNode; if (!p) return; const s = this.nextSibling; this.remove(); p._in(l, s ?? undefined); }
  replaceChildren(...l) { for (const n of this.childNodes) n.parentNode = null; this.childNodes = []; this._in(l); }
  removeChild(n) { n.remove(); return n; } remove() { const p = this.parentNode; if (p) p.childNodes = p.childNodes.filter(n => n !== this); this.parentNode = null; }
  contains(n) { for (; n; n = n.parentNode) if (n === this) return true; return false; }
  *_all() { for (const c of this.children) { yield c; yield* c._all(); } }
  querySelectorAll(sel) { const s = parseSel(sel); return [...this._all()].filter(e => s.some(x => match(e, x, this))); }
  querySelector(sel) { const s = parseSel(sel); for (const e of this._all()) if (s.some(x => match(e, x, this))) return e; return null; }
}
export class Text_ extends Node_ { constructor(t) { super(); this.data = String(t); this.nodeType = 3; } get textContent() { return this.data; } set textContent(t) { this.data = String(t); } get outerHTML() { return escT(this.data); } }
export class Frag extends Node_ { nodeType = 11; }
export class El extends Node_ {
  nodeType = 1; attrs = new Map(); style = styleOf(); disabled_ = null;
  constructor(tag = "div") { super(); this.localName = String(tag).toLowerCase(); this.tagName = this.localName.toUpperCase(); const me = this;
    this.dataset = new Proxy({}, { get: (t, k) => (typeof k === "string" ? me.attrs.get(`data-${dash(k)}`) : undefined), set: (t, k, v) => { me.attrs.set(`data-${dash(k)}`, String(v)); return true; }, has: (t, k) => me.attrs.has(`data-${dash(k)}`), deleteProperty: (t, k) => { me.attrs.delete(`data-${dash(k)}`); return true; }, ownKeys: () => [...me.attrs.keys()].filter(k => k.startsWith("data-")).map(k => camel(k.slice(5))), getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }) });
    const set = f => { const s = new Set((me.attrs.get("class") ?? "").split(/\s+/).filter(Boolean)), r = f(s); me.attrs.set("class", [...s].join(" ")); return r; };
    this.classList = { add: (...c) => set(s => c.forEach(x => s.add(x))), remove: (...c) => set(s => c.forEach(x => s.delete(x))), toggle: (c, on) => set(s => { const y = on ?? !s.has(c); y ? s.add(c) : s.delete(c); return y; }), contains: c => (me.attrs.get("class") ?? "").split(/\s+/).includes(c), replace: (a, b) => set(s => { s.delete(a); s.add(b); }), [Symbol.iterator]: () => (me.attrs.get("class") ?? "").split(/\s+/).filter(Boolean)[Symbol.iterator]() }; }
  get className() { return this.attrs.get("class") ?? ""; } set className(v) { this.attrs.set("class", String(v)); }
  get id() { return this.attrs.get("id") ?? ""; } set id(v) { this.attrs.set("id", String(v)); }
  getAttribute(k) { return this.attrs.get(k) ?? null; } setAttribute(k, v) { this.attrs.set(k, String(v)); } hasAttribute(k) { return this.attrs.has(k); } removeAttribute(k) { this.attrs.delete(k); } toggleAttribute(k, on) { const y = on ?? !this.attrs.has(k); y ? this.attrs.set(k, "") : this.attrs.delete(k); return y; }
  get attributes() { return [...this.attrs].map(([name, value]) => ({ name, value })); }
  get disabled() { return this.attrs.has("disabled"); } set disabled(v) { this.toggleAttribute("disabled", !!v); } get hidden() { return this.attrs.has("hidden"); } set hidden(v) { this.toggleAttribute("hidden", !!v); }
  get checked() { return this.attrs.has("checked"); } set checked(v) { this.toggleAttribute("checked", !!v); } get type() { return this.attrs.get("type") ?? ""; } set type(v) { this.attrs.set("type", v); }
  get value() { return this._value ?? (this.localName === "select" ? (this.querySelector("option[selected]") ?? this.querySelector("option"))?.getAttribute("value") ?? "" : this.attrs.get("value") ?? ""); } set value(v) { this._value = String(v); }
  get src() { return this.attrs.get("src") ?? ""; } set src(v) { this.attrs.set("src", String(v)); } get title() { return this.attrs.get("title") ?? ""; } set title(v) { this.attrs.set("title", String(v)); }
  get draggable() { return this.attrs.get("draggable") === "true"; } set draggable(v) { this.attrs.set("draggable", String(!!v)); } get tabIndex() { return Number(this.attrs.get("tabindex") ?? -1); } set tabIndex(v) { this.attrs.set("tabindex", String(v)); }
  get open() { return this.attrs.has("open"); } set open(v) { this.toggleAttribute("open", !!v); }
  get innerHTML() { return this.childNodes.map(n => n.outerHTML).join(""); } set innerHTML(h) { this.replaceChildren(...parseHtml(h)); }
  get outerHTML() { const a = [...this.attrs].map(([k, v]) => ` ${k}${v === "" ? "" : `="${escA(v)}"`}`).join(""); return `<${this.localName}${a}>${VOID.has(this.localName) ? "" : `${this.innerHTML}</${this.localName}>`}`; } set outerHTML(h) { this.replaceWith(...parseHtml(h)); }
  insertAdjacentHTML(at, h) { const l = parseHtml(h); at === "beforeend" ? this.append(...l) : at === "afterbegin" ? this.prepend(...l) : at === "beforebegin" ? this.before(...l) : this.after(...l); } insertAdjacentElement(at, e) { at === "beforeend" ? this.append(e) : at === "afterbegin" ? this.prepend(e) : at === "beforebegin" ? this.before(e) : this.after(e); return e; }
  matches(sel) { return parseSel(sel).some(x => match(this, x, null)); }
  closest(sel) { const s = parseSel(sel); for (let n = this; n instanceof El; n = n.parentNode) if (s.some(x => match(n, x, null))) return n; return null; }
  cloneNode(deep) { const e = new El(this.localName); for (const [k, v] of this.attrs) e.attrs.set(k, v); if (deep) e.innerHTML = this.innerHTML; return e; }
  /** A real user's press: a disabled button does nothing, the event bubbles to the page. */
  click() { if (this.disabled) return; this.dispatchEvent(new Ev("click")); }
  focus() { globalThis.document.activeElement = this; } blur() {} select() {} scrollIntoView() {} scrollTo() {} setPointerCapture() {} releasePointerCapture() {} animate() { return { finished: Promise.resolve(), cancel() {}, addEventListener() {} }; }
  getBoundingClientRect() { return { left: 0, right: 0, top: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0 }; } getClientRects() { return []; } getContext() { return null; }
  get offsetWidth() { return 0; } get offsetHeight() { return 0; } get scrollHeight() { return 0; } get clientHeight() { return 0; } get scrollWidth() { return 0; } get clientWidth() { return 0; } scrollTop = 0; scrollLeft = 0; get offsetParent() { return this.parentElement; }
}
function styleOf() { const t = {}; return new Proxy(t, { get: (o, k) => (k === "setProperty" ? (a, b) => { o[a] = String(b); } : k === "removeProperty" ? a => { delete o[a]; } : k === "getPropertyValue" ? a => o[a] ?? "" : o[k] ?? ""), set: (o, k, v) => { o[k] = v; return true; } }); }

/** HTML as nodes. Well-formed HTML only (the system's own); a stray end tag is skipped. */
export function parseHtml(html) {
  const root = new Frag(), re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)((?:[^<>"']|"[^"]*"|'[^']*')*)>/g, s = String(html ?? ""); let at = 0, cur = root, m;
  const text = t => { if (t) { const n = new Text_(unesc(t)); n.parentNode = cur; cur.childNodes.push(n); } };
  while ((m = re.exec(s))) {
    text(s.slice(at, m.index)); at = re.lastIndex; if (!m[2]) continue;
    const tag = m[2].toLowerCase();
    if (m[1]) { let n = cur; while (n !== root && n.localName !== tag) n = n.parentNode; if (n !== root) cur = n.parentNode; continue; }
    const e = new El(tag); for (const a of m[3].matchAll(/([^\s=/"'<>]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s"'>]+))?/g)) e.attrs.set(a[1], a[2] === undefined ? "" : unesc(/^["']/.test(a[2]) ? a[2].slice(1, -1) : a[2]));
    if (e.attrs.has("style")) for (const d of e.attrs.get("style").split(";")) { const i = d.indexOf(":"); if (i > 0) e.style[d.slice(0, i).trim()] = d.slice(i + 1).trim(); }
    e.parentNode = cur; cur.childNodes.push(e); if (!VOID.has(tag) && !/\/\s*$/.test(m[3])) cur = e;
  }
  text(s.slice(at)); const out = [...root.childNodes]; for (const n of out) n.parentNode = null; return out;
}

// ---- selectors: tag, *, #id, .class, [attr op "v"], :not() :is() :where() :has() :scope and the simple states; combinators " ", ">", "+", "~"
const cache = new Map();
const splitTop = (s, ok) => { const out = []; let d = 0, q = "", b = ""; for (const c of s) { if (q) { if (c === q) q = ""; } else if (c === '"' || c === "'") q = c; else if ("([".includes(c)) d++; else if (")]".includes(c)) d--; if (!d && !q && ok(c)) { out.push(b); b = ""; } else b += c; } out.push(b); return out; };
function parseSel(sel) {
  if (cache.has(sel)) return cache.get(sel);
  const list = splitTop(String(sel), c => c === ",").map(one => {
    const steps = []; let s = one.trim(), comb = "";
    while (s) {
      const c = /^\s*([>+~])\s*/.exec(s) ?? /^\s+/.exec(s); if (c) { comb = c[1] ?? " "; s = s.slice(c[0].length); }
      const parts = []; let p;
      for (;;) {
        if ((p = /^(\*|[a-zA-Z][\w-]*)/.exec(s)) && !parts.length) parts.push(["tag", p[1].toLowerCase()]);
        else if ((p = /^#((?:\\.|[\w-])+)/.exec(s))) parts.push(["id", p[1].replace(/\\/g, "")]);
        else if ((p = /^\.((?:\\.|[\w-])+)/.exec(s))) parts.push(["cls", p[1].replace(/\\/g, "")]);
        else if ((p = /^\[\s*([\w:-]+)\s*(?:([~|^$*]?=)\s*(?:"((?:\\.|[^"])*)"|'((?:\\.|[^'])*)'|([^\]\s]+)))?\s*(?:i\s*)?\]/.exec(s))) parts.push(["attr", p[1], p[2] ?? "", String(p[3] ?? p[4] ?? p[5] ?? "").replace(/\\(.)/g, "$1")]);
        else if ((p = /^::?([\w-]+)/.exec(s))) { let arg = "", n = p[0].length; if (s[n] === "(") { let d = 0, i = n; for (; i < s.length; i++) { if (s[i] === "(") d++; if (s[i] === ")" && !--d) break; } arg = s.slice(n + 1, i); n = i + 1; } parts.push(["pseudo", p[1], arg]); s = s.slice(n); continue; }
        else break;
        s = s.slice(p[0].length);
      }
      if (!parts.length) throw new Error(`the page of the tests can't read the selector ${sel}`);
      steps.push({ comb, parts });
    }
    return steps;
  });
  cache.set(sel, list); return list;
}
function simple(e, p, scope) {
  if (p[0] === "tag") return p[1] === "*" || e.localName === p[1];
  if (p[0] === "id") return e.id === p[1];
  if (p[0] === "cls") return e.classList.contains(p[1]);
  if (p[0] === "attr") { if (!e.attrs.has(p[1])) return false; const v = e.attrs.get(p[1]); return !p[2] || (p[2] === "=" ? v === p[3] : p[2] === "^=" ? v.startsWith(p[3]) : p[2] === "$=" ? v.endsWith(p[3]) : p[2] === "*=" ? v.includes(p[3]) : p[2] === "~=" ? v.split(/\s+/).includes(p[3]) : v === p[3] || v.startsWith(`${p[3]}-`)); }
  const k = p[1], sib = e.parentNode?.children ?? [];
  if (k === "not") return !parseSel(p[2]).some(x => match(e, x, scope));
  if (k === "is" || k === "where") return parseSel(p[2]).some(x => match(e, x, scope));
  if (k === "has") { const s = parseSel(p[2].replace(/^\s*>/, ":scope >")); return [...e._all()].some(c => s.some(x => match(c, x, e))); }
  if (k === "scope") return e === scope; if (k === "root") return e.localName === "html";
  if (k === "focus") return globalThis.document.activeElement === e; if (k === "checked") return e.checked; if (k === "disabled") return e.disabled; if (k === "enabled") return !e.disabled; if (k === "empty") return !e.childNodes.length;
  if (k === "first-child") return sib[0] === e; if (k === "last-child") return sib.at(-1) === e; if (k === "first-of-type") return sib.find(x => x.localName === e.localName) === e; if (k === "last-of-type") return sib.filter(x => x.localName === e.localName).at(-1) === e;
  if (["hover", "active", "focus-within", "focus-visible"].includes(k)) return false;
  throw new Error(`the page of the tests doesn't know :${k}`);
}
function match(e, steps, scope, i = steps.length - 1) {
  if (!(e instanceof El) || !steps[i].parts.every(p => simple(e, p, scope))) return false;
  if (!i) { const c = steps[0].comb; return !c || c === " " || (c === ">" && e.parentNode === scope); }
  const c = steps[i].comb;
  if (c === ">") return match(e.parentNode, steps, scope, i - 1);
  if (c === "+") return match(e.previousElementSibling, steps, scope, i - 1);
  if (c === "~") { for (let n = e.previousElementSibling; n; n = n.previousElementSibling) if (match(n, steps, scope, i - 1)) return true; return false; }
  for (let n = e.parentNode; n instanceof El; n = n.parentNode) if (match(n, steps, scope, i - 1)) return true;
  return false;
}

export class Page extends Node_ {
  nodeType = 9; activeElement = null; visibilityState = "visible"; hidden = false; fonts = { ready: Promise.resolve(), load: async () => [], check: () => true };
  constructor() { super(); this.documentElement = new El("html"); this.head = new El("head"); this.body = new El("body"); this.documentElement.append(this.head, this.body); this.append(this.documentElement); this.activeElement = this.body; }
  get defaultView() { return globalThis; }
  createElement(t) { return new El(t); } createElementNS(ns, t) { return new El(t); } createTextNode(t) { return new Text_(t); } createDocumentFragment() { return new Frag(); }
  getElementById(id) { for (const e of this._all()) if (e.id === id) return e; return null; }
  elementFromPoint() { return null; } elementsFromPoint() { return []; } execCommand() { return false; }
}
/** The page put in place (before any module of the system is read). */
export function openPage() {
  const page = globalThis.document = new Page();
  Object.assign(globalThis, { HTMLElement: El, Element: El, Node: Node_, DocumentFragment: Frag, HTMLInputElement: El, HTMLImageElement: El, Event: Ev, MouseEvent: Ev, KeyboardEvent: Ev, PointerEvent: Ev, CustomEvent: Ev });
  globalThis.CSS ??= { escape: s => String(s).replace(/[^\w-]/g, c => `\\${c}`), supports: () => false };
  globalThis.getComputedStyle = e => new Proxy({}, { get: (t, k) => (k === "getPropertyValue" ? a => e?.style?.[a] ?? "" : e?.style?.[k] ?? "") });
  globalThis.ResizeObserver = globalThis.MutationObserver = globalThis.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } };
  globalThis.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {} });
  Object.assign(globalThis, { innerWidth: 1600, innerHeight: 900, scrollX: 0, scrollY: 0, devicePixelRatio: 1 });
  globalThis.cancelAnimationFrame ??= clearTimeout;
  const bus = new Target(); globalThis.addEventListener = (...a) => bus.addEventListener(...a); globalThis.removeEventListener = (...a) => bus.removeEventListener(...a); globalThis.__key = (type, o) => bus._fire(new Ev(type, o), null);
  return page;
}
