// A small page for the group F tests (_x-f.mjs): elements, their HTML read and written, selectors and events that bubble, so that the system's own
// markup is drawn, bound and clicked as it is in a browser. It has no layout and no style: every rectangle is 0 and nothing here says how a thing looks.
const VOID = new Set(["br", "hr", "img", "input", "link", "meta", "source", "path", "circle", "rect", "line", "use"]);
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: "\u00a0", middot: "\u00b7", ndash: "\u2013", mdash: "\u2014", minus: "\u2212", times: "\u00d7" };
const unesc = s => String(s).replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => (e[0] === "#" ? String.fromCodePoint(e[1] === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENT[e] ?? m));
const escT = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), escA = s => escT(s).replace(/"/g, "&quot;");
const kebab = k => k.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`);

class Target {
  #on = [];
  addEventListener(type, fn, o) { this.#on.push({ type, fn, capture: o === true || !!o?.capture, once: !!o?.once }); }
  removeEventListener(type, fn, o) { const c = o === true || !!o?.capture, i = this.#on.findIndex(l => l.type === type && l.fn === fn && l.capture === c); if (i >= 0) this.#on.splice(i, 1); }
  _fire(ev, capture) { for (const l of [...this.#on]) if (l.type === ev.type && l.capture === capture && !ev._now) { if (l.once) this.removeEventListener(l.type, l.fn, l.capture); ev.currentTarget = this; (l.fn.handleEvent ?? l.fn).call(this, ev); } }
  dispatchEvent(ev) {
    ev.target ??= this;
    const chain = []; for (let n = this; n; n = n.parentNode) chain.push(n);
    if (chain.at(-1) === globalThis.document) chain.push(win);
    for (const n of [...chain].reverse()) if (!ev._stop) n._fire(ev, true);
    for (const n of ev.bubbles === false ? [this] : chain) if (!ev._stop) n._fire(ev, false);
    return !ev.defaultPrevented;
  }
}
const win = new Target();
class Ev { constructor(type, o = {}) { Object.assign(this, { type, bubbles: true, cancelable: true, button: 0, defaultPrevented: false, _stop: false, _now: false }, o); }
  preventDefault() { this.defaultPrevented = true; } stopPropagation() { this._stop = true; } stopImmediatePropagation() { this._stop = this._now = true; } composedPath() { return []; } }

class Nd extends Target {
  parentNode = null; childNodes = [];
  get parentElement() { return this.parentNode?.nodeType === 1 ? this.parentNode : null; }
  get ownerDocument() { return globalThis.document; }
  get isConnected() { let n = this; while (n.parentNode) n = n.parentNode; return n === globalThis.document; }
  get children() { return this.childNodes.filter(n => n.nodeType === 1); }
  get childElementCount() { return this.children.length; }
  get firstChild() { return this.childNodes[0] ?? null; } get lastChild() { return this.childNodes.at(-1) ?? null; }
  get firstElementChild() { return this.children[0] ?? null; } get lastElementChild() { return this.children.at(-1) ?? null; }
  #sib(d) { const l = this.parentNode?.children ?? [], i = l.indexOf(this); return i < 0 ? null : l[i + d] ?? null; }
  get nextElementSibling() { return this.#sib(1); } get previousElementSibling() { return this.#sib(-1); }
  get nextSibling() { const l = this.parentNode?.childNodes ?? []; return l[l.indexOf(this) + 1] ?? null; } get previousSibling() { const l = this.parentNode?.childNodes ?? []; return l[l.indexOf(this) - 1] ?? null; }
  get nodeValue() { return this.data ?? null; } set nodeValue(v) { this.data = v; }
  *_nodes() { for (const c of this.childNodes) { yield c; yield* c._nodes(); } }
  get textContent() { return this.nodeType === 3 ? this.data : this.childNodes.map(n => n.textContent).join(""); }
  set textContent(v) { if (this.nodeType === 3) this.data = String(v); else this.replaceChildren(...(v === "" || v == null ? [] : [new Tx(String(v))])); }
  _put(i, list) { const ns = list.flatMap(x => (x?.nodeType === 11 ? [...x.childNodes] : [x?.nodeType ? x : new Tx(String(x))])); for (const n of ns) n.remove(); for (const n of ns) n.parentNode = this; this.childNodes.splice(i, 0, ...ns); }
  append(...l) { this._put(this.childNodes.length, l); } prepend(...l) { this._put(0, l); }
  appendChild(n) { this.append(n); return n; }
  insertBefore(n, ref) { n.remove?.(); const i = ref ? this.childNodes.indexOf(ref) : -1; this._put(i < 0 ? this.childNodes.length : i, [n]); return n; }
  removeChild(n) { n.remove(); return n; }
  replaceChildren(...l) { for (const n of [...this.childNodes]) n.remove(); this.append(...l); }
  remove() { const p = this.parentNode; if (!p) return; p.childNodes.splice(p.childNodes.indexOf(this), 1); this.parentNode = null; }
  after(...l) { const p = this.parentNode; if (p) p._put(p.childNodes.indexOf(this) + 1, l); }
  before(...l) { const p = this.parentNode; if (p) p._put(p.childNodes.indexOf(this), l); }
  replaceWith(...l) { const p = this.parentNode; if (!p) return; const i = p.childNodes.indexOf(this); this.remove(); p._put(i, l); }
  contains(n) { for (let x = n; x; x = x.parentNode) if (x === this) return true; return false; }
  *_all() { for (const c of this.childNodes) if (c.nodeType === 1) { yield c; yield* c._all(); } }
  querySelectorAll(sel) { const t = parse(sel); return [...this._all()].filter(e => t.some(s => fits(e, s, this))); }
  querySelector(sel) { const t = parse(sel); for (const e of this._all()) if (t.some(s => fits(e, s, this))) return e; return null; }
  getElementById(id) { for (const e of this._all()) if (e.id === id) return e; return null; }
}
class Tx extends Nd { nodeType = 3; constructor(d) { super(); this.data = d; } cloneNode() { return new Tx(this.data); } }
class Frag extends Nd { nodeType = 11; }
class Elx extends Nd {
  nodeType = 1; attrs = new Map(); scrollTop = 0; scrollHeight = 0; clientHeight = 0; clientWidth = 0; offsetWidth = 0; offsetHeight = 0; tabIndex = 0;
  constructor(tag = "div") {
    super(); this.localName = tag.toLowerCase(); this.tagName = tag.toUpperCase(); const me = this, css = new Map();
    this.classList = { add: (...c) => { const s = new Set(this.classList); c.filter(Boolean).forEach(x => s.add(x)); this.className = [...s].join(" "); }, remove: (...c) => { this.className = [...this.classList].filter(x => !c.includes(x)).join(" "); },
      contains: c => [...this.classList].includes(c), toggle: (c, on) => { const f = on ?? !this.classList.contains(c); this.classList[f ? "add" : "remove"](c); return f; }, get length() { return [...this].length; }, [Symbol.iterator]() { return me.className.split(/\s+/).filter(Boolean)[Symbol.iterator](); } };
    this.dataset = new Proxy({}, { get: (t, k) => (typeof k === "string" && this.attrs.has(`data-${kebab(k)}`) ? this.attrs.get(`data-${kebab(k)}`) : undefined), set: (t, k, v) => (this.attrs.set(`data-${kebab(k)}`, String(v)), true), has: (t, k) => this.attrs.has(`data-${kebab(String(k))}`), deleteProperty: (t, k) => (this.attrs.delete(`data-${kebab(k)}`), true),
      ownKeys: () => [...this.attrs.keys()].filter(k => k.startsWith("data-")).map(k => k.slice(5).replace(/-(\w)/g, (m, c) => c.toUpperCase())), getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }) });
    this.style = new Proxy({ setProperty: (k, v) => css.set(k, v), removeProperty: k => css.delete(k), getPropertyValue: k => css.get(k) ?? "" }, { get: (t, k) => t[k] ?? css.get(k) ?? "", set: (t, k, v) => (css.set(k, v), true) });
  }
  get className() { return this.attrs.get("class") ?? ""; } set className(v) { this.attrs.set("class", String(v)); }
  get id() { return this.attrs.get("id") ?? ""; } set id(v) { this.attrs.set("id", String(v)); }
  getAttribute(k) { return this.attrs.get(k) ?? null; } setAttribute(k, v) { this.attrs.set(k, String(v)); } removeAttribute(k) { this.attrs.delete(k); } hasAttribute(k) { return this.attrs.has(k); }
  toggleAttribute(k, on = !this.attrs.has(k)) { on ? this.attrs.set(k, "") : this.attrs.delete(k); return on; }
  get innerHTML() { return this.childNodes.map(n => (n.nodeType === 3 ? escT(n.data) : n.outerHTML)).join(""); }
  set innerHTML(h) { this.replaceChildren(...read(String(h ?? ""))); }
  get outerHTML() { const a = [...this.attrs].map(([k, v]) => ` ${k}="${escA(v)}"`).join(""); return `<${this.localName}${a}>${VOID.has(this.localName) && !this.childNodes.length ? "" : `${this.innerHTML}</${this.localName}>`}`; }
  insertAdjacentHTML(w, h) { const l = read(h); ({ beforebegin: () => this.before(...l), afterbegin: () => this.prepend(...l), beforeend: () => this.append(...l), afterend: () => this.after(...l) })[w](); }
  insertAdjacentElement(w, e) { ({ beforebegin: () => this.before(e), afterbegin: () => this.prepend(e), beforeend: () => this.append(e), afterend: () => this.after(e) })[w](); return e; }
  matches(sel) { return parse(sel).some(s => fits(this, s, this)); }
  closest(sel) { const t = parse(sel); for (let n = this; n?.nodeType === 1; n = n.parentNode) if (t.some(s => fits(n, s, n))) return n; return null; }
  getBoundingClientRect() { return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0 }; }
  getClientRects() { return []; }
  focus() { globalThis.document.activeElement = this; } blur() { globalThis.document.activeElement = globalThis.document.body; }
  /** A mouse click: nothing on a button that is off. */
  click() { if (!this.disabled) this.dispatchEvent(new Ev("click")); }
  scrollIntoView() {} scrollTo() {} setPointerCapture() {} animate() { return { finished: Promise.resolve(), cancel() {}, finish() {}, addEventListener() {} }; }
  cloneNode(deep) { const e = new Elx(this.localName); for (const [k, v] of this.attrs) e.attrs.set(k, v); if (deep) e.append(...this.childNodes.map(n => n.cloneNode(true))); return e; }
}
for (const k of ["disabled", "hidden", "checked", "selected", "open"]) Object.defineProperty(Elx.prototype, k, { get() { return this.attrs.has(k); }, set(v) { this.toggleAttribute(k, !!v); } });
for (const k of ["type", "src", "href", "title", "name", "placeholder", "alt"]) Object.defineProperty(Elx.prototype, k, { get() { return this.attrs.get(k) ?? ""; }, set(v) { this.attrs.set(k, String(v)); } });
Object.defineProperty(Elx.prototype, "value", { get() { return this.attrs.get("value") ?? ""; }, set(v) { this.attrs.set("value", String(v)); } });

/** An HTML string as nodes. */
function read(html) {
  const root = new Frag(); let at = root;
  for (const m of html.matchAll(/<!--[\s\S]*?-->|<\/([\w:-]+)\s*>|<([\w:-]+)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?|\s*\/(?!>))*)\s*(\/?)>|[^<]+|</g)) {
    if (m[1]) { let n = at; while (n !== root && n.localName !== m[1].toLowerCase()) n = n.parentNode; if (n !== root) at = n.parentNode; continue; }
    if (m[2]) {
      const e = new Elx(m[2]);
      for (const a of (m[3] ?? "").matchAll(/([^\s=>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) e.attrs.set(a[1], unesc(a[2] ?? a[3] ?? a[4] ?? ""));
      at.append(e); if (!m[4] && !VOID.has(e.localName)) at = e; continue;
    }
    if (!m[0].startsWith("<!--")) at.append(new Tx(unesc(m[0])));
  }
  return [...root.childNodes];
}

// ---------- selectors: lists, descendants and children, tag #id .class [attr op value] :not() and the few states the system asks for
const memo = new Map();
function parse(sel) {
  if (memo.has(sel)) return memo.get(sel);
  const out = []; let steps = [], cur = null, comb = " ", s = String(sel).trim();
  const flush = () => { if (cur) { steps.push({ comb, tests: cur }); cur = null; comb = " "; } };
  while (s) {
    let m;
    if ((m = /^\s*,\s*/.exec(s))) { flush(); out.push(steps); steps = []; }
    else if ((m = /^\s*([>+~])\s*/.exec(s))) { flush(); comb = m[1]; }
    else if ((m = /^\s+/.exec(s))) flush();
    else {
      cur ??= [];
      if ((m = /^\*/.exec(s))) { /* any */ }
      else if ((m = /^#((?:[\w-]|\\.)+)/.exec(s))) { const v = m[1].replace(/\\/g, ""); cur.push(e => e.id === v); }
      else if ((m = /^\.([\w-]+)/.exec(s))) { const v = m[1]; cur.push(e => e.classList.contains(v)); }
      else if ((m = /^\[\s*([\w:-]+)\s*(?:([~^$*|]?=)\s*(?:"((?:[^"\\]|\\.)*)"|'([^']*)'|([^\]\s]+)))?\s*\]/.exec(s))) {
        const [, k, op] = m, v = (m[3] ?? m[4] ?? m[5] ?? "").replace(/\\(.)/g, "$1");
        cur.push(e => { const a = e.getAttribute(k); return a !== null && (!op || (op === "=" ? a === v : op === "^=" ? a.startsWith(v) : op === "$=" ? a.endsWith(v) : op === "*=" ? a.includes(v) : a.split(/\s+/).includes(v))); });
      }
      else if ((m = /^:not\(([^()]*)\)/.exec(s))) { const t = parse(m[1]); cur.push((e, r) => !t.some(x => fits(e, x, r))); }
      else if ((m = /^:scope/.exec(s))) cur.push((e, r) => e === r);
      else if ((m = /^:(first|last)-child/.exec(s))) { const f = m[1] === "first"; cur.push(e => (f ? e.parentNode?.firstElementChild : e.parentNode?.lastElementChild) === e); }
      else if ((m = /^:(checked|disabled)/.exec(s))) { const k = m[1]; cur.push(e => e[k]); }
      else if ((m = /^::?[\w-]+(?:\([^)]*\))?/.exec(s))) cur.push(() => false);   // :hover, :focus-visible: never, with no screen
      else if ((m = /^[\w-]+/.exec(s))) { const v = m[0].toLowerCase(); cur.push(e => e.localName === v); }
      else throw new Error(`_x-f-dom.mjs doesn't read the selector "${sel}"`);
    }
    s = s.slice(m[0].length);
  }
  flush(); out.push(steps); memo.set(sel, out); return out;
}
function fits(e, steps, root, i = steps.length - 1) {
  if (i < 0) return false;
  if (!steps[i].tests.every(t => t(e, root))) return false;
  if (i === 0) return true;
  const c = steps[i].comb;
  if (c === ">") return e.parentNode?.nodeType === 1 && fits(e.parentNode, steps, root, i - 1);
  if (c === "+") return !!e.previousElementSibling && fits(e.previousElementSibling, steps, root, i - 1);
  if (c === "~") { for (let n = e.previousElementSibling; n; n = n.previousElementSibling) if (fits(n, steps, root, i - 1)) return true; return false; }
  for (let n = e.parentNode; n?.nodeType === 1; n = n.parentNode) if (fits(n, steps, root, i - 1)) return true;
  return false;
}

/** Puts the page on globalThis (before the kit, which leaves a document that is already there). */
export function installPage() {
  const doc = new Nd(); doc.nodeType = 9;
  const html = new Elx("html"), head = new Elx("head"), body = new Elx("body"), log = new Elx("ol");
  globalThis.document = Object.assign(doc, { documentElement: html, head, body, activeElement: body, defaultView: globalThis, hidden: false, visibilityState: "visible", fonts: { ready: Promise.resolve(), add() {}, load: async () => [] },
    createElement: t => new Elx(t), createElementNS: (n, t) => new Elx(t), createTextNode: t => new Tx(t), createDocumentFragment: () => new Frag(), elementFromPoint: () => null, createTreeWalker: (root, what = 0xffffffff, f = null) => { const it = [...root._nodes()].filter(n => what & (n.nodeType === 3 ? 4 : 1)); let i = 0; return { currentNode: root, nextNode() { for (; i < it.length;) { const n = it[i++], a = typeof f === "function" ? f(n) : f?.acceptNode?.(n) ?? 1; if (a === 1) return (this.currentNode = n); } return null; } }; }, hasFocus: () => true });
  doc.append(html); html.append(head, body); log.id = "chat-log"; log.className = "chat-log"; body.append(log);
  Object.assign(globalThis, { window: globalThis, HTMLElement: Elx, Element: Elx, Node: Nd, Event: Ev, MouseEvent: Ev, KeyboardEvent: Ev, PointerEvent: Ev, CustomEvent: Ev, NodeFilter: { SHOW_ALL: 0xffffffff, SHOW_ELEMENT: 1, SHOW_TEXT: 4, FILTER_ACCEPT: 1, FILTER_REJECT: 2, FILTER_SKIP: 3 }, CSS: { escape: s => String(s).replace(/([^\w-])/g, "\\$1"), supports: () => true },
    addEventListener: (...a) => win.addEventListener(...a), removeEventListener: (...a) => win.removeEventListener(...a), dispatchEvent: e => win.dispatchEvent(e), getComputedStyle: e => ({ getPropertyValue: k => e?.style?.getPropertyValue?.(k) ?? "", display: "", visibility: "" }),
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }), innerWidth: 1600, innerHeight: 900, requestAnimationFrame: f => setTimeout(() => f(performance.now()), 4), cancelAnimationFrame: clearTimeout,
    ResizeObserver: class { observe() {} unobserve() {} disconnect() {} }, MutationObserver: class { observe() {} disconnect() {} takeRecords() { return []; } }, IntersectionObserver: class { observe() {} disconnect() {} } });
  return { doc, log, Ev, Elx };
}
