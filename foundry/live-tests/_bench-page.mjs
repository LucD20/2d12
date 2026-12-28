// The page, the map's recorder and the window class of the live runner's bench. A copy of the checklist tests' own bench (branch wip-B, tools/tests/checklist/
// _x-b.mjs), changed only where the runner needs more of Foundry: a setting's registration is kept, a die asks DiceTerm#randomFace, and what loads it from here.
// _bench.mjs stands on it and adds the documents, the scenes and the mouse on the map.
//
// Shared by group B's tests (the HUD, the turn order, Initiative, the Reactions windows): a small page, a drawing recorder and a window class, so the
// system's own code draws its real HTML into real elements and a test presses the real buttons, which reach the module's own listeners.
//   const B = await world();                 the kit (B.K) + the page + the modules; the system's Combat (combat.mjs TwoD12Combat) runs the turns
//   B.$(sel), B.$$(sel)                      an element of the page; B.press(el, { shiftKey }) a click as the mouse does it (pointerdown, then click)
//   B.over(el)                               the mouse over an element; B.key("Escape"), B.mapClick(token)
//   B.fight([[actor, initiative], ...])      a begun fight in that order (the places, the AP and the hooks are combat.mjs's)
//   B.drawn(root)                            what the map's marks drew: [{ op, args, at }]; B.words(root) their texts
// What it is NOT: a browser. No layout (a rect is 0 unless B.rect set it), no CSS, no focus rules but activeElement, no animation. So a position, a color, a
// size, what covers what, and Foundry's own part of a window or of a token stay for a script in Foundry.

/* ---------------------------------------------------------------- the page */
const VOID = new Set(["img", "br", "input", "hr", "path", "circle", "rect", "line", "use", "polygon", "ellipse", "source", "link", "meta", "stop"]);
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0", times: "\u00d7", minus: "\u2212", mdash: "\u2014", ndash: "\u2013", middot: "\u00b7", rarr: "\u2192", larr: "\u2190", hellip: "\u2026" };
const decode = s => s.replace(/&(#x?[\da-f]+|\w+);/gi, (m, e) => (e[0] === "#" ? String.fromCodePoint(e[1] === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENT[e] ?? m));
const encode = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const kebab = k => k.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`), camel = k => k.replace(/-(\w)/g, (m, c) => c.toUpperCase());
const rects = new WeakMap();
let active = null;

export class Ev { constructor(type, o = {}) { this.type = type; this.bubbles = true; this.detail = 1; this.button = 0; Object.assign(this, o); this.defaultPrevented = false; } preventDefault() { this.defaultPrevented = true; } stopPropagation() { this.stopped = true; } stopImmediatePropagation() { this.stopped = this.halted = true; } composedPath() { return []; } }
class Target {
  constructor() { this.lis = []; }
  addEventListener(n, f, o) { if (!this.lis.some(l => l.n === n && l.f === f && l.cap === !!(o?.capture ?? o === true))) this.lis.push({ n, f, cap: !!(o?.capture ?? o === true), once: !!o?.once }); }
  removeEventListener(n, f, o) { this.lis = this.lis.filter(l => !(l.n === n && l.f === f && l.cap === !!(o?.capture ?? o === true))); }
  fire(ev, cap) { for (const l of [...this.lis]) if (l.n === ev.type && (cap === null || l.cap === cap) && !ev.halted) { if (l.once) this.lis = this.lis.filter(x => x !== l); ev.currentTarget = this; const r = (l.f.handleEvent ?? l.f).call(this, ev); if (r?.catch) { ev.waits ??= []; ev.waits.push(r); } } }
  dispatchEvent(ev) {
    ev.target ??= this; const path = []; for (let e = this; e; e = e.parentNode ?? (e === document ? null : e.ownerTop)) path.push(e); if (path.at(-1) === document) path.push(windowTarget);
    for (const e of [...path].reverse()) { if (ev.stopped) return !ev.defaultPrevented; if (e !== this) e.fire(ev, true); }
    if (!ev.stopped) { this.fire(ev, null); const h = this[`on${ev.type}`]; if (typeof h === "function") h.call(this, ev); }
    if (ev.bubbles) for (const e of path.slice(1)) { if (ev.stopped) break; e.fire(ev, false); }
    return !ev.defaultPrevented;
  }
}
class TextNode { constructor(t) { this.data = t; this.nodeType = 3; this.parentNode = null; } get textContent() { return this.data; } get outerHTML() { return encode(this.data); } remove() { this.parentNode?.removeChild(this); } }
export class El extends Target {
  constructor(tag = "div") { super(); this.localName = String(tag).toLowerCase(); this.nodeType = 1; this.attrs = new Map(); this.childNodes = []; this.parentNode = null; this.scrollTop = 0; this.scrollLeft = 0; this.styleMap = new Map();
    const el = this;
    this.style = new Proxy({ setProperty(k, v) { el.styleMap.set(k, String(v)); }, removeProperty(k) { el.styleMap.delete(k); }, getPropertyValue: k => el.styleMap.get(k) ?? "" }, { get: (t, k) => (k in t ? t[k] : typeof k !== "string" ? undefined : k === "cssText" ? [...el.styleMap].map(([a, b]) => `${a}:${b}`).join(";") : el.styleMap.get(kebab(k)) ?? ""),
      set: (t, k, v) => { if (k === "cssText") { el.styleMap.clear(); readStyle(el, v); } else if (v === "" || v == null) el.styleMap.delete(kebab(k)); else el.styleMap.set(kebab(k), String(v)); return true; } });
    this.dataset = new Proxy({}, { get: (t, k) => (typeof k === "string" ? el.attrs.get(`data-${kebab(k)}`) : undefined), set: (t, k, v) => { el.attrs.set(`data-${kebab(k)}`, String(v)); return true; }, has: (t, k) => el.attrs.has(`data-${kebab(String(k))}`), deleteProperty: (t, k) => { el.attrs.delete(`data-${kebab(k)}`); return true; },
      ownKeys: () => [...el.attrs.keys()].filter(k => k.startsWith("data-")).map(k => camel(k.slice(5))), getOwnPropertyDescriptor: (t, k) => ({ enumerable: true, configurable: true, value: el.attrs.get(`data-${kebab(k)}`) }) });
    const cls = () => (el.attrs.get("class") ?? "").split(/\s+/).filter(Boolean), put = l => el.attrs.set("class", l.join(" "));
    this.classList = { add: (...c) => put([...new Set([...cls(), ...c])]), remove: (...c) => put(cls().filter(x => !c.includes(x))), contains: c => cls().includes(c), toggle: (c, on) => { const now = on ?? !cls().includes(c); put(now ? [...new Set([...cls(), c])] : cls().filter(x => x !== c)); return !!now; }, replace: (a, b) => put(cls().map(x => (x === a ? b : x))), [Symbol.iterator]: () => cls()[Symbol.iterator](), get length() { return cls().length; } };
  }
  get tagName() { return this.localName.toUpperCase(); } get nodeName() { return this.tagName; } get ownerDocument() { return document; }
  get id() { return this.attrs.get("id") ?? ""; } set id(v) { this.attrs.set("id", v); }
  get className() { return this.attrs.get("class") ?? ""; } set className(v) { this.attrs.set("class", String(v)); }
  get hidden() { return this.attrs.has("hidden"); } set hidden(v) { this.toggleAttribute("hidden", !!v); }
  get disabled() { return this.attrs.has("disabled"); } set disabled(v) { this.toggleAttribute("disabled", !!v); }
  get checked() { return this._checked ?? this.attrs.has("checked"); } set checked(v) { this._checked = !!v; }
  get value() { return this._value ?? (this.localName === "select" ? (this.querySelector("option[selected]") ?? this.querySelector("option"))?.value : this.attrs.get("value")) ?? ""; } set value(v) { this._value = String(v); }
  get type() { return this.attrs.get("type") ?? ""; } set type(v) { this.attrs.set("type", v); } get src() { return this.attrs.get("src") ?? ""; } set src(v) { this.attrs.set("src", v); }
  get name() { return this.attrs.get("name") ?? ""; } get tabIndex() { return Number(this.attrs.get("tabindex") ?? -1); } set tabIndex(v) { this.attrs.set("tabindex", String(v)); }
  toggleAttribute(k, on = !this.attrs.has(k)) { if (on) this.attrs.set(k, ""); else this.attrs.delete(k); return on; }
  setAttribute(k, v) { if (k === "style") { this.styleMap.clear(); readStyle(this, v); } else this.attrs.set(k, String(v)); } getAttribute(k) { return this.attrs.get(k) ?? null; } hasAttribute(k) { return this.attrs.has(k); } removeAttribute(k) { this.attrs.delete(k); }
  get children() { return this.childNodes.filter(n => n.nodeType === 1); } get childElementCount() { return this.children.length; } get firstElementChild() { return this.children[0] ?? null; } get lastElementChild() { return this.children.at(-1) ?? null; } get firstChild() { return this.childNodes[0] ?? null; }
  get parentElement() { return this.parentNode?.nodeType === 1 ? this.parentNode : null; }
  get nextElementSibling() { const s = this.parentNode?.children ?? []; return s[s.indexOf(this) + 1] ?? null; } get previousElementSibling() { const s = this.parentNode?.children ?? []; return s[s.indexOf(this) - 1] ?? null; }
  get isConnected() { let e = this; while (e.parentNode) e = e.parentNode; return e === document; }
  get offsetParent() { return this.isConnected && !this.hidden ? this.parentElement : null; }
  get offsetWidth() { return this.getBoundingClientRect().width; } get offsetHeight() { return this.getBoundingClientRect().height; } get clientWidth() { return this.offsetWidth; } get clientHeight() { return this.offsetHeight; } get scrollWidth() { return this.offsetWidth; } get scrollHeight() { return this.offsetHeight; } get offsetLeft() { return this.getBoundingClientRect().left; } get offsetTop() { return this.getBoundingClientRect().top; }
  getBoundingClientRect() { const r = this.isConnected && !this.hidden ? rects.get(this) ?? ruled(this) ?? { left: 0, top: 0, width: 0, height: 0 } : { left: 0, top: 0, width: 0, height: 0 }; return { ...r, x: r.left, y: r.top, right: r.left + r.width, bottom: r.top + r.height }; }
  getClientRects() { return [this.getBoundingClientRect()]; }
  adopt(n) { const node = typeof n === "string" || typeof n === "number" ? new TextNode(String(n)) : n; node.parentNode?.removeChild?.(node); node.parentNode = this; return node; }
  removeChild(n) { const i = this.childNodes.indexOf(n); if (i >= 0) { this.childNodes.splice(i, 1); n.parentNode = null; } return n; }
  append(...c) { for (const n of c) { const x = this.adopt(n); this.childNodes.push(x); } } appendChild(n) { this.append(n); return n; } prepend(...c) { for (const n of c.reverse()) { const x = this.adopt(n); this.childNodes.unshift(x); } }
  insertBefore(n, ref) { const x = this.adopt(n), i = ref ? this.childNodes.indexOf(ref) : -1; this.childNodes.splice(i < 0 ? this.childNodes.length : i, 0, x); return n; }
  after(...c) { const p = this.parentNode; if (!p) return; let i = p.childNodes.indexOf(this) + 1; for (const n of c) { const x = p.adopt(n); i = Math.max(p.childNodes.indexOf(this) + 1, i); p.childNodes.splice(i++, 0, x); } } before(...c) { for (const n of c) this.parentNode?.insertBefore(n, this); }
  replaceChildren(...c) { for (const n of this.childNodes) n.parentNode = null; this.childNodes = []; this.append(...c); } replaceWith(...c) { this.before(...c); this.remove(); } remove() { this.parentNode?.removeChild(this); }
  contains(n) { for (let e = n; e; e = e.parentNode) if (e === this) return true; return false; }
  get textContent() { return this.childNodes.map(n => n.textContent).join(""); } set textContent(t) { this.replaceChildren(...(String(t ?? "") ? [new TextNode(String(t))] : [])); } get innerText() { return this.textContent; }
  get innerHTML() { return this.childNodes.map(n => n.outerHTML).join(""); } set innerHTML(h) { this.replaceChildren(); parse(String(h ?? ""), this); }
  get outerHTML() { const st = this.style.cssText; return `<${this.localName}${[...this.attrs].map(([k, v]) => (v === "" ? ` ${k}` : ` ${k}="${encode(v)}"`)).join("")}${st ? ` style="${encode(st)}"` : ""}>${VOID.has(this.localName) ? "" : `${this.innerHTML}</${this.localName}>`}`; }
  insertAdjacentHTML(where, h) { const d = new El("div"); d.innerHTML = h; const c = [...d.childNodes]; if (where === "beforeend") this.append(...c); else if (where === "afterbegin") this.prepend(...c); else if (where === "beforebegin") this.before(...c); else this.after(...c); } insertAdjacentElement(where, e) { if (where === "beforeend") this.append(e); else if (where === "afterbegin") this.prepend(e); else if (where === "beforebegin") this.before(e); else this.after(e); return e; }
  cloneNode(deep) { const d = new El("div"); parse(this.outerHTML, d); const c = d.firstElementChild; d.removeChild(c); if (!deep) c.replaceChildren(); return c; }
  matches(sel) { return selector(sel).some(s => hit(this, s, s.length - 1, null)); }
  closest(sel) { for (let e = this; e && e.nodeType === 1; e = e.parentNode) if (e.matches(sel)) return e; return null; }
  querySelectorAll(sel) { const ss = selector(sel), out = []; const walk = e => { for (const c of e.children) { if (ss.some(s => hit(c, s, s.length - 1, this))) out.push(c); walk(c); } }; walk(this); return out; }
  querySelector(sel) { return this.querySelectorAll(sel)[0] ?? null; }
  getElementsByClassName(c) { return this.querySelectorAll(`.${c}`); }
  focus() { if (!this.isConnected || this.disabled) return; const was = active; active = this; if (was !== this) { was?.dispatchEvent(new Ev("focusout", { relatedTarget: this })); this.dispatchEvent(new Ev("focus", { bubbles: false })); this.dispatchEvent(new Ev("focusin")); } } blur() { if (active === this) active = null; }
  click() { if (!this.disabled) this.dispatchEvent(new Ev("click")); }
  scrollIntoView() { this.scrolled = (this.scrolled ?? 0) + 1; } scrollTo(o) { if (o?.top !== undefined) this.scrollTop = o.top; if (o?.left !== undefined) this.scrollLeft = o.left; } scrollBy() {}
  getContext() { return new Proxy({}, { get: () => () => ({ addColorStop() {}, width: 10 }), set: () => true }); }
  animate() { return { finished: Promise.resolve(), cancel() {}, onfinish: null, addEventListener() {} }; } getAnimations() { return []; } setPointerCapture() {} releasePointerCapture() {} hasPointerCapture() { return false; } showPopover() {} hidePopover() {}
}
function readStyle(el, t) { for (const p of String(t).split(";")) { const i = p.indexOf(":"); if (i > 0) el.styleMap.set(p.slice(0, i).trim(), p.slice(i + 1).trim()); } }
function parse(html, into) {
  const re = /<!--[\s\S]*?-->|<\/([\w-]+)\s*>|<([\w-]+)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?|\s*\/(?=\s*>)|\s+)*)>/g;
  let at = 0, cur = into; const text = s => { if (s) { const n = new TextNode(decode(s)); n.parentNode = cur; cur.childNodes.push(n); } };
  for (let m; (m = re.exec(html));) {
    text(html.slice(at, m.index)); at = re.lastIndex;
    if (m[1]) { let e = cur; while (e && e !== into && e.localName !== m[1].toLowerCase()) e = e.parentNode; if (e && e !== into) cur = e.parentNode; continue; }
    if (!m[2]) continue;
    const el = new El(m[2]); el.parentNode = cur; cur.childNodes.push(el);
    for (const a of m[3].matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) { const v = decode(a[2] ?? a[3] ?? a[4] ?? ""); if (a[1] === "style") readStyle(el, v); else el.attrs.set(a[1], v); }
    if (!VOID.has(el.localName) && !/\/\s*$/.test(m[3])) cur = el;
  }
  text(html.slice(at));
}
/* Selectors: a list of compounds with their combinators; :not, :is, :scope, :disabled, :checked, :focus(-visible), :first-child, :last-child. A pseudo-class it
   doesn't know throws, so a test never passes on a selector read wrong. */
const cache = new Map();
function splitTop(s, sep) { const out = []; let d = 0, q = "", a = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if (q) { if (c === q) q = ""; } else if (c === '"' || c === "'") q = c; else if (c === "(" || c === "[") d++; else if (c === ")" || c === "]") d--; else if (c === sep && !d) { out.push(s.slice(a, i)); a = i + 1; } } out.push(s.slice(a)); return out; }
function selector(sel) {
  if (cache.has(sel)) return cache.get(sel);
  const out = splitTop(sel, ",").map(one => {
    const parts = []; let s = one.trim(), comb = " ";
    while (s) {
      const c = { comb, tests: [] }; let took = true;
      while (took && s) {
        took = false; let m;
        if ((m = /^(\*|[\w-]+)/.exec(s)) && !c.tests.length) { if (m[1] !== "*") { const t = m[1].toLowerCase(); c.tests.push(e => e.localName === t); } else c.tests.push(() => true); }
        else if ((m = /^#((?:[\w-]|\\.)+)/.exec(s))) { const v = m[1].replace(/\\/g, ""); c.tests.push(e => e.id === v); }
        else if ((m = /^\.((?:[\w-]|\\.)+)/.exec(s))) { const v = m[1].replace(/\\/g, ""); c.tests.push(e => e.classList.contains(v)); }
        else if ((m = /^\[\s*([\w-]+)\s*(?:([~^$*|]?=)\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|([^\]\s]+))\s*)?\]/.exec(s))) {
          const k = m[1], op = m[2], v = String(m[3] ?? m[4] ?? m[5] ?? "").replace(/\\(.)/g, "$1");
          c.tests.push(e => { const a = k === "style" ? e.style.cssText : e.getAttribute(k); if (a === null) return false; return !op || (op === "=" ? a === v : op === "^=" ? a.startsWith(v) : op === "$=" ? a.endsWith(v) : op === "*=" ? a.includes(v) : op === "~=" ? a.split(/\s+/).includes(v) : false); });
        } else if ((m = /^:(not|is|where|has)\(/.exec(s))) {
          let d = 0, i = m[0].length - 1; for (; i < s.length; i++) { if (s[i] === "(") d++; else if (s[i] === ")" && !--d) break; }
          const inner = s.slice(m[0].length, i), kind = m[1]; m = [s.slice(0, i + 1)];
          c.tests.push(kind === "not" ? e => !e.matches(inner) : kind === "has" ? e => !!e.querySelector(inner) : e => e.matches(inner));
        } else if ((m = /^:([\w-]+)/.exec(s))) {
          const f = { scope: (e, r) => e === r, disabled: e => e.disabled, enabled: e => !e.disabled, checked: e => e.checked, focus: e => active === e, "focus-visible": e => active === e, "focus-within": e => !!active && e.contains(active), hover: () => false, "first-child": e => !e.previousElementSibling, "last-child": e => !e.nextElementSibling, empty: e => !e.childNodes.length }[m[1]];
          if (!f) throw new Error(`_bench-page.mjs: the selector ${sel} uses :${m[1]}, which this page doesn't know`); c.tests.push(f);
        }
        if (m) { s = s.slice(m[0].length); took = true; }
      }
      if (!c.tests.length && parts.length + 1 && !/^[>+~\s]/.test(s)) throw new Error(`_bench-page.mjs: can't read the selector ${sel}`);
      if (c.tests.length) parts.push(c);
      const n = /^\s*([>+~])\s*|^\s+/.exec(s); if (!n) { if (s) throw new Error(`_bench-page.mjs: can't read the selector ${sel}`); break; }
      comb = n[1] ?? " "; s = s.slice(n[0].length);
    }
    return parts;
  });
  cache.set(sel, out); return out;
}
function hit(e, parts, i, scope) {
  if (!parts[i].tests.every(t => t(e, scope))) return false;
  if (i === 0) return true;
  const c = parts[i].comb;
  if (c === ">") return e.parentNode?.nodeType === 1 && hit(e.parentNode, parts, i - 1, scope);
  if (c === "+") return !!e.previousElementSibling && hit(e.previousElementSibling, parts, i - 1, scope);
  if (c === "~") { for (let p = e.previousElementSibling; p; p = p.previousElementSibling) if (hit(p, parts, i - 1, scope)) return true; return false; }
  for (let p = e.parentNode; p?.nodeType === 1; p = p.parentNode) if (hit(p, parts, i - 1, scope)) return true;
  return false;
}
const rectRules = [];
const ruled = el => { const r = rectRules.find(([s]) => el.matches(s))?.[1] ?? null; return typeof r === "function" ? r(el) : r; };

let windowTarget = null;
function installPage() {
  const doc = new El("#document"); doc.nodeType = 9; globalThis.document = doc;
  windowTarget = new Target();
  const html = new El("html"), head = new El("head"), body = new El("body"); doc.append(html); html.append(head, body);
  Object.assign(doc, { documentElement: html, head, body, createElement: t => new El(t), createElementNS: (n, t) => new El(t), createTextNode: t => new TextNode(t), createDocumentFragment: () => new El("fragment"), getElementById: id => doc.querySelectorAll(`#${id}`)[0] ?? null, hasFocus: () => true, visibilityState: "visible", fonts: { ready: Promise.resolve(), load: async () => [] } });
  Object.defineProperty(doc, "activeElement", { get: () => (active?.isConnected ? active : body) });
  Object.assign(globalThis, { window: globalThis, HTMLElement: El, Element: El, Node: El, HTMLInputElement: class extends El {}, Event: Ev, MouseEvent: Ev, CustomEvent: Ev, KeyboardEvent: Ev, PointerEvent: Ev, innerWidth: 1600, innerHeight: 900, devicePixelRatio: 1, CSS: { escape: s => String(s).replace(/[^\w-]/g, "\\$&"), supports: () => true }, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    getComputedStyle: e => new Proxy({}, { get: (t, k) => (k === "getPropertyValue" ? n => e.style.getPropertyValue(n) : e.style[k] || (k === "fontSize" ? "13px" : "")) }), ResizeObserver: class { observe() {} unobserve() {} disconnect() {} }, MutationObserver: class { observe() {} disconnect() {} takeRecords() { return []; } }, IntersectionObserver: class { observe() {} disconnect() {} },
    addEventListener: (...a) => windowTarget.addEventListener(...a), removeEventListener: (...a) => windowTarget.removeEventListener(...a), requestAnimationFrame: f => setTimeout(() => f(performance.now()), 4), cancelAnimationFrame: clearTimeout });
  const store = new Map(); Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: k => store.get(k) ?? null, setItem: (k, v) => { store.set(k, String(v)); }, removeItem: k => { store.delete(k); }, key: i => [...store.keys()][i] ?? null, get length() { return store.size; } } });
  for (const id of ["interface", "sidebar", "players", "hotbar", "board"]) { const e = new El(id === "board" ? "canvas" : "div"); e.id = id; body.append(e); }
}

/* ---------------------------------------------------------------- the map's drawing: every call kept, on its object */
class Gfx {
  constructor(kind, text = "", style = {}) { this.kind = kind; this.text = text; this.styleOf = style; this.ops = []; this.children = []; this.parent = null; this.destroyed = false; this.visible = true; this.alpha = 1; this.x = 0; this.y = 0;
    const self = this; this.position = { set(x, y = x) { self.x = x; self.y = y; }, get x() { return self.x; }, get y() { return self.y; } }; for (const k of ["scale", "anchor", "pivot"]) this[k] = { x: k === "scale" ? 1 : 0, y: 0, set(x, y = x) { this.x = x; this.y = y; } };
    return new Proxy(self, { get: (t, k) => { if (k in t) return typeof t[k] === "function" ? t[k].bind(t) : t[k]; if (typeof k !== "string" || k === "then" || /^(filters|mask|hitArea|zIndex|style|label|name|cursor|eventMode|sortableChildren|interactive|on\w*|__\w+)$/.test(k) || !/^[a-z]/.test(k)) return undefined; return (...a) => { t.ops.push({ op: k, args: a }); return t.me; }; }, set: (t, k, v) => { t[k] = v; return true; } });
  }
  get width() { return this.w_ ?? (this.kind === "Text" ? String(this.text).length * 7 : 10); } set width(v) { this.w_ = v; } get height() { return this.h_ ?? 14; } set height(v) { this.h_ = v; }
  addChild(...c) { for (const x of c) { x.parent?.removeChild?.(x); x.parent = this; this.children.push(x); } return c[0]; } addChildAt(c, i) { c.parent = this; this.children.splice(i, 0, c); return c; } getChildIndex(c) { return this.children.indexOf(c); }
  removeChild(...c) { this.children = this.children.filter(x => !c.some(y => x === y || raw(x) === raw(y))); return c[0]; } removeChildren() { return this.children.splice(0); } sortChildren() {}
  clear() { this.ops = []; return this.me ?? this; } destroy() { this.destroyed = true; for (const c of this.children) c.destroy?.(); this.parent?.removeChild?.(this); this.parent = null; }
  on() { return this; } off() { return this; } once() { return this; } emit() {} getBounds() { return { x: this.x, y: this.y, width: this.width, height: this.height }; } toLocal(p) { return p; } toGlobal(p) { return p; }
}
const raw = g => g?.self ?? g;
const make = kind => class { constructor(text, style) { const g = new Gfx(kind, kind === "Text" ? text : "", style); g.self = undefined; g.me = g; return g; } };
function installMap() {
  globalThis.PIXI = { Graphics: make("Graphics"), Container: make("Container"), Text: make("Text"), BitmapText: make("Text"), Sprite: make("Sprite"), TextStyle: class {}, Rectangle: class { constructor(x, y, width, height) { Object.assign(this, { x, y, width, height }); } }, Circle: class {}, Polygon: class {}, Point: class { constructor(x = 0, y = 0) { this.x = x; this.y = y; } }, BLEND_MODES: {}, filters: {}, Texture: { from: () => ({}) } };
  PIXI.Sprite.from = src => { const x = new PIXI.Sprite(); x.src = src; return x; };
  const layer = () => new PIXI.Container();
  Object.assign(canvas, { interface: layer(), controls: layer(), primary: layer(), clientCoordinatesFromCanvas: p => ({ x: p.x, y: p.y }), canvasCoordinatesFromClient: p => ({ x: p.x, y: p.y }), mousePosition: { x: 0, y: 0 } });
  canvas.dimensions.rect = { x: 0, y: 0, width: 3000, height: 3000 };
  const on = {}; canvas.stage = { scale: { x: 1 }, on: (n, f) => { (on[n] ??= new Set()).add(f); }, off: (n, f) => { on[n]?.delete(f); }, addChild: x => x, children: [], lis: on };
  canvas.app = { view: document.getElementById("board"), ticker: { add() {}, remove() {} }, renderer: { events: {} } };
  canvas.pans = []; canvas.animatePan = async o => { canvas.pans.push(o); };
}
/** Every drawing under this layer that is on the map: { op, args, at: its object's place }. */
export const drawn = (g = canvas.interface, x = 0, y = 0) => (g.destroyed || g.visible === false ? [] : [...g.ops.map(o => ({ ...o, at: { x: x + g.x, y: y + g.y } })), ...g.children.flatMap(c => drawn(c, x + g.x, y + g.y))]);
/** Every object of the drawing under this layer (a Sprite: its src, width). */
export const objects = (g = canvas.interface) => (g.destroyed || g.visible === false ? [] : [g, ...g.children.flatMap(objects)]);
/** Every text on the map: [{ text, x, y }]. */
export const words = (g = canvas.interface, x = 0, y = 0) => (g.destroyed || g.visible === false ? [] : [...(g.kind === "Text" ? [{ text: String(g.text), x: x + g.x, y: y + g.y }] : []), ...g.children.flatMap(c => words(c, x + g.x, y + g.y))]);

/* ---------------------------------------------------------------- a window: ApplicationV2's own order of calls (render, replace, first render, render) */
class App {
  static DEFAULT_OPTIONS = {};
  constructor(o = {}) { const all = []; for (let c = this.constructor; c && c !== Function.prototype; c = Object.getPrototypeOf(c)) if (Object.hasOwn(c, "DEFAULT_OPTIONS")) all.unshift(c.DEFAULT_OPTIONS); this.options = [...all, o].reduce((a, b) => foundry.utils.mergeObject(a, foundry.utils.deepClone({ ...b, actions: undefined }), { inplace: false }), {}); this.options.actions = Object.assign({}, ...all.map(x => x.actions ?? {}), o.actions ?? {});
    this.id = String(this.options.id ?? `app-${++App.n}`).replace("{id}", ++App.n); this.position = { ...(this.options.position ?? {}) }; this.rendered = false; this.element = null; this.calls = []; }
  static n = 0;
  get title() { return this.options.window?.title ?? ""; } get window() { return { title: this.element?.querySelector(".window-title"), content: this.content, header: this.element?.querySelector(".window-header") }; }
  async _prepareContext() { return {}; } async _renderHTML() { return ""; } _replaceHTML(r, c) { c.replaceChildren(r); } _onFirstRender() {} _onRender() {} _onClose() {} _canRender() {}
  async render(o = {}) {
    const first = !this.rendered;
    if (first && o?.force === false) return this;
    if (!this.element) { const el = this.element = document.createElement("div"); el.id = this.id; el.className = ["application", ...(this.options.classes ?? [])].join(" "); el.innerHTML = '<header class="window-header"><h1 class="window-title"></h1><button type="button" data-action="close"></button></header><section class="window-content"></section>'; this.content = el.querySelector(".window-content");
      el.addEventListener("click", ev => { const b = ev.target.closest("[data-action]"); if (!b || !el.contains(b)) return; if (b.dataset.action === "close") { this.close(); return; } this.options.actions[b.dataset.action]?.call?.(this, ev, b); }); }
    this.element.querySelector(".window-title").textContent = this.title;
    const ctx = await this._prepareContext(o), res = await this._renderHTML(ctx, o); this._replaceHTML(res, this.content, o);
    if (first) { document.body.append(this.element); foundry.applications.instances.set(this.id, this); this.rendered = true; await this._onFirstRender(ctx, o); }
    await this._onRender(ctx, o); return this;
  }
  async close(o = {}) { if (!this.rendered) return this; this.rendered = false; await this._onClose(o); this.element.remove(); foundry.applications.instances.delete(this.id); return this; }
  setPosition(p) { Object.assign(this.position, p); return this.position; } bringToFront() {} minimize() {} maximize() {}
  addEventListener() {}
}

/* ---------------------------------------------------------------- the world */
export const pause = ms => new Promise(r => setTimeout(r, ms));
const NOISE = /detection modes are not available|text enrichers are not available|light radius: Foundry's light|default scene|findMovementPath not found|test checklist could not load/;   // what the start says for want of Foundry
let made = null;
/** settings: the system's settings for this test (they are on before the system starts). The whole system starts, as on a page: twod12.mjs's init, setup and ready. */
export async function world({ settings = {} } = {}) {
  if (made) return made;
  installPage();
  const { kit } = await import("../twod12/tools/tests/checklist/_kit.mjs"), K = await kit();
  foundry.applications.api.ApplicationV2 = App; installMap(); CONFIG.Actor.documentClass = K.MiniActor;
  CONFIG.ui = { combat: class { static DEFAULT_OPTIONS = { id: "combat", window: { title: "Combat" } }; } }; game.user.isActiveGM = true; game.user.color = "#fff"; canvas.scene.grid.size = 100;
  const { table, sheetOf } = await import("../twod12/tools/tests/checklist/_b-table.mjs"); await table();
  K.setting("hudHotbar", false); K.setting("rxChime", false); K.setting("mapMotion", false); K.setting("turnOrder", "tab"); K.setting("testChecklist", false); for (const [k, v] of Object.entries(settings)) K.setting(k, v);
  // dice with no luck: each die shows the next of B.faces, else its middle, by turns the two of them (a d12: 7, 6), so no doubles
  const faces = []; let odd = 0;
  foundry.dice ??= {}; foundry.dice.terms ??= {}; foundry.dice.terms.DiceTerm = class { constructor(faces) { this.faces = faces; } randomFace() { return Math.floor(this.faces / 2) + 1 - (odd++ % 2); } };
  globalThis.Roll = class { constructor(f) { this.formula = String(f); this.terms = []; this.dice = []; this.total = 0; this.flags = {}; this.options = {}; }
    async evaluate() { let t = 0; for (const m of this.formula.replace(/\s+/g, "").matchAll(/([+-]?)(?:(\d*)d(\d+)|(\d+(?:\.\d+)?))/gi)) { const k = m[1] === "-" ? -1 : 1; if (m[3]) { const d = { faces: Number(m[3]), number: Number(m[2] || 1), results: [] }; for (let i = 0; i < d.number; i++) d.results.push({ result: Math.min(d.faces, faces.shift() ?? new foundry.dice.terms.DiceTerm(d.faces).randomFace()), active: true }); d.total = d.results.reduce((a, r) => a + r.result, 0); this.dice.push(d); this.terms.push(d); t += k * d.total; } else { this.terms.push({ number: k * Number(m[4]) }); t += k * Number(m[4]); } } this.total = t; this._evaluated = true; return this; }
    async toMessage() { return null; } toJSON() { return { formula: this.formula, total: this.total }; } static create(f) { return new this(f); } static fromTerms(terms) { return Object.assign(new this(""), { terms, total: terms.reduce((a, x) => a + (Number(x.total) || 0), 0), dice: terms.filter(x => x?.faces) }); } }; foundry.dice ??= {}; foundry.dice.terms ??= {}; foundry.dice.terms.OperatorTerm ??= class {};
  // a setting changed in the settings' window: its own onChange runs, as in Foundry
  const on = {}, reg = game.settings.register; game.settings.register = (s, k, o) => { on[k] = o; game.settings.settings.set(`${s}.${k}`, { ...o, namespace: s, key: k }); reg(s, k, o); }; const set = game.settings.set; game.settings.set = async (s, k, v) => { await set(s, k, v); on[k]?.onChange?.(v); Hooks.callAll("updateSetting", { key: `${s}.${k}` }); return v; };
  // a token's selection and targeting tell the hooks, one selected at a time unless said otherwise (Foundry's Token#control, #setTarget)
  const place = K.place;
  K.place = (a, c, r, o) => { const t = place(a, c, r, o), b = t.object; t.displayName ??= 50; for (const k of ["texture", "ring"]) t[k] = foundry.utils.deepClone(a.prototypeToken?.[k] ?? {}); t.sceneId = K.scene.id;
    b.control = function (x = {}) { if (x.releaseOthers !== false) for (const u of canvas.tokens.placeables) if (u !== b && u.controlled) { u.controlled = false; Hooks.callAll("controlToken", u, false); } if (!b.controlled) { b.controlled = true; Hooks.callAll("controlToken", b, true); } return true; };
    b.release = () => { if (b.controlled) { b.controlled = false; Hooks.callAll("controlToken", b, false); } return true; };
    b.setTarget = (n = true, x = {}) => { if (n && x.releaseOthers !== false) for (const u of [...game.user.targets]) if (u !== b) { game.user.targets.delete(u); Hooks.callAll("targetToken", game.user, u, false); } const had = game.user.targets.has(b); if (n) game.user.targets.add(b); else game.user.targets.delete(b); if (had !== n) Hooks.callAll("targetToken", game.user, b, n); };
    // a token is drawn on too (a mark's seal, a sign): its own layer, read with B.drawn(B.onToken(actor))
    const g = new PIXI.Container(); g.x = 0; g.y = 0; b.gfx = g; for (const k of ["addChild", "addChildAt", "removeChild", "getChildIndex"]) b[k] = (...a) => g[k](...a); Object.defineProperty(b, "children", { get: () => g.children }); b.sortChildren = () => {};
    b._onHoverIn = () => { b._hover = b.hover = true; Hooks.callAll("hoverToken", b, true); }; b._onHoverOut = () => { b._hover = b.hover = false; Hooks.callAll("hoverToken", b, false); };
    return t; };
  canvas.tokens.releaseAll = () => { for (const t of [...canvas.tokens.placeables]) t.release(); };
  game.user.updateTokenTargets = (ids = []) => { for (const t of [...game.user.targets]) if (!ids.includes(t.id)) t.setTarget(false, { releaseOthers: false }); };
  // as little of Foundry's Combat as combat.mjs TwoD12Combat stands on (as tools/tests/_order-table.mjs): the turns are the system's own
  const P = K.MiniCombat.prototype, state = c => ({ round: c.round, turn: c.turn, combatantId: c.combatant?.id ?? null, tokenId: c.combatant?.tokenId ?? null });
  P.setupTurns = function () { this.turns = this.combatants.contents.sort((a, b) => (b.initiative ?? -Infinity) - (a.initiative ?? -Infinity)); this.current = {}; return this.turns; };
  P.startCombat = async function () { this.started = true; this.round = 1; this.turn = 0; this.setupTurns(); Hooks.callAll("combatStart", this, {}); Hooks.callAll("updateCombat", this, { round: 1, turn: 0 }, {}, "gm"); return this; };
  P.update = async function (ch = {}, options = {}) { const prior = state(this); foundry.utils.mergeObject(this, ch); this.setupTurns(); Hooks.callAll("updateCombat", this, foundry.utils.expandObject(ch), options, "gm"); if (options.turnEvents !== false && ("turn" in ch || "round" in ch)) Hooks.callAll("combatTurnChange", this, prior, state(this)); return this; };
  P.nextTurn = async function () { let { turn, round } = this; do { turn += 1; if (turn >= this.turns.length) { turn = 0; round += 1; } } while (this.turns[turn]?.defeated); return this.update(round === this.round ? { turn } : { round, turn }); };
  P.previousTurn = async function () { return this.turn > 0 ? this.update({ turn: this.turn - 1 }) : this; };
  P.updateEmbeddedDocuments = async function (type, rows, options = {}) {
    const list = rows.map(({ _id, ...rest }) => [this.combatants.get(_id), foundry.utils.expandObject(rest)]);
    for (const [c, ch] of list) { Hooks.call("preUpdateCombatant", c, ch, options, "gm"); foundry.utils.mergeObject(c, ch); }
    if (typeof options.combatTurn === "number") this.turn = options.combatTurn;
    this.setupTurns(); for (const [c, ch] of list) Hooks.callAll("updateCombatant", c, ch, options, "gm"); return list.map(e => e[0]);
  };
  P.delete = async function () { game.combats.splice(game.combats.indexOf(this), 1); game.combat = game.combats.active = game.combats.viewed = null; Hooks.callAll("deleteCombat", this, {}, "gm"); return this; };
  P.endCombat = async function () { B.asked = (B.asked ?? 0) + 1; return B.endAnswer === false ? this : this.delete(); };   // Foundry asks first; the answer is the test's
  // the chat log: each message drawn as Foundry draws it (its content in .message-content), then the hook the system binds its cards on
  const log = document.createElement("ol"); log.className = "chat-log"; document.getElementById("sidebar").append(log);
  const draw = m => { const li = document.createElement("li"); li.className = "chat-message message"; li.dataset.messageId = m.id; li.innerHTML = '<header class="message-header"><h4 class="message-sender"></h4><span class="message-metadata"></span></header><div class="message-content"></div>'; li.querySelector(".message-content").innerHTML = m.content; const was = log.querySelector(`[data-message-id="${m.id}"]`); if (was) was.replaceWith(li); else log.append(li); Hooks.callAll("renderChatMessageHTML", m, li, {}); };
  // who speaks: Foundry's getSpeaker finds the actor's token on the scene (one selected first)
  game.scenes.set(K.scene.id, K.scene); ChatMessage.getSpeaker = ({ actor = null, token = null, alias = "" } = {}) => { const all = actor?.getActiveTokens?.() ?? [], t = token?.document ?? token ?? (all.find(x => x.controlled) ?? all[0])?.document ?? null; return { scene: t ? K.scene.id : null, token: t?.id ?? null, actor: (t?.actor ?? actor)?.id ?? null, alias: alias || (t && !actor ? t.name : actor?.name) || "" }; };
  const Msg = K.MiniMessage.prototype, del = Msg.delete; Msg.delete = async function () { await del.call(this); log.querySelector(`[data-message-id="${this.id}"]`)?.remove(); Hooks.callAll("deleteChatMessage", this, {}, "gm"); return this; };
  Msg.setFlag = async function (a, k, v) { return this.update({ [`flags.${a}.${k}`]: v }); }; Object.defineProperty(Msg, "isAuthor", { get: () => true }); Object.defineProperty(Msg, "isOwner", { get: () => true }); Object.defineProperty(Msg, "alias", { get() { return this.speaker?.alias ?? ""; } });
  Hooks.on("createChatMessage", m => queueMicrotask(() => draw(m))); Hooks.on("updateChatMessage", m => queueMicrotask(() => { if (K.messages.includes(m)) draw(m); }));
  // the system itself, from its first line
  const say = console.warn, err = console.error, quiet = f => (...a) => { if (!a.some(x => NOISE.test(String(x)))) f.apply(console, a); }; console.warn = quiet(say); console.error = quiet(err);
  await K.mod("twod12"); for (const h of ["init", "setup", "ready"]) { Hooks.callAll(h); await pause(40); }
  await pause(120);
  const HUD = await K.mod("hud"), CAR = await K.mod("carousel"), C = await K.mod("combat");
  const B = made = { K, C, HUD, CAR, faces, drawn, words, pause, Ev, El,
    mod: K.mod, $: (s, r = document) => r.querySelector(s), $$: (s, r = document) => r.querySelectorAll(s), text: e => (e?.textContent ?? "").replace(/\s+/g, " ").trim(),
    rect(what, r) { if (typeof what === "string") rectRules.unshift([what, r]); else rects.set(what, r); },
    /** A press of the mouse on this element: what an off button or a covered one would ignore is ignored; waits for the listener's own work. */
    async press(el, o = {}) { if (!el) { console.log("NOTE a press on nothing: the element is not on the page"); return false; } el.dispatchEvent(new Ev("pointerdown", { ...o })); if (el.closest("button")?.disabled || !el.isConnected) return false; const ev = new Ev("click", { ...o }); el.dispatchEvent(ev); await Promise.all((ev.waits ?? []).map(p => Promise.race([p.catch(e => { throw e; }), pause(o.wait ?? 400)]))); return true; },
    async context(el) { const ev = new Ev("contextmenu", { button: 2 }); el.dispatchEvent(ev); await Promise.all(ev.waits ?? []); return ev; },
    over(el) { el.dispatchEvent(new Ev("mouseenter", { bubbles: false })); el.dispatchEvent(new Ev("pointerover")); }, out(el) { el.dispatchEvent(new Ev("mouseleave", { bubbles: false })); el.dispatchEvent(new Ev("pointerout")); },
    key(k, el = document.activeElement ?? document.body) { const ev = new Ev("keydown", { key: k }); el.dispatchEvent(ev); return ev; },
    /** A click on the map at this token's middle (or a point in pixels), as the canvas and the page hear it. */
    async mapClick(t, o = {}) { const p = t.token ? t.token.object.center : t, view = canvas.app.view, dom = new Ev("pointerdown", { clientX: p.x, clientY: p.y, ...o }); view.dispatchEvent(dom); if (!dom.halted) for (const f of [...(canvas.stage.lis.pointerdown ?? [])]) f({ button: 0, getLocalPosition: () => p, nativeEvent: { target: view }, stopPropagation() {}, ...o }); view.dispatchEvent(new Ev("click", { clientX: p.x, clientY: p.y, ...o })); await pause(20); return dom; },
    async until(ask, ms = 3000) { const t0 = Date.now(); let r = ask(); while (!r && Date.now() - t0 < ms) { await pause(15); r = ask(); } return r; },
    /** The HUD drawn after all that waits (its redraw is 150 to 300 ms after a change). */
    async hud(ms = 340) { await pause(ms); return document.getElementById("twod12-hud"); },
    /** A creature joins this encounter. */
    async join(c, a, init = null, { players = true, same = [] } = {}) { a.sheet ??= await sheetOf(K, a); if (!a.token) K.place(a, K.scene.tokens.size * 2, 0); const x = c.add(a); Object.assign(x, { initiative: init ?? null, sceneId: K.scene.id, hidden: false, hasPlayerOwner: players && a.type === "character" }); if (same.includes(a)) Object.defineProperty(x, "actorId", { configurable: true, value: same[0].id }); Object.defineProperty(x, "isDefeated", { configurable: true, get() { return !!this.defeated || !!a.statuses.has("dead"); } }); a.hasPlayerOwner = players && a.type === "character"; return x; },
    /** A fight: [[actor, initiative], ...] in any order. begin: false leaves it prepared; players: false: no player owns the PCs (the GM alone, a new
     *  world); same: tokens of one actor (four Goblin Sneak dragged from the compendium's one). */
    async fight(list, { begin = true, players = true, same = [] } = {}) {
      const c = new C.TwoD12Combat(); Object.defineProperty(c, "turns", { value: [], writable: true, configurable: true }); game.combat = c; game.combats.push(c); game.combats.active = game.combats.viewed = c; c.sceneId = K.scene.id;
      for (const [a, init] of list) await this.join(c, a, init, { players, same });
      c.setupTurns(); if (begin) { await c.startCombat(); await pause(80); } return c; },
    /** An attack's damage card (n Vigor for each target; a [Melee, Strike] unless strike: false), which lands by itself (the setting Apply damage, on by default): over ends once all of it has landed, after the Reactions. */
    async hit(actor, targets, n, { strike = true, title = "Basic Attack", tier = 2 } = {}) {
      const CD = await K.mod("ccdamage"), o = { landed: false };
      o.over = CD.postCcDamage({ actor, title, originUuid: actor.token.uuid, strike, save: false, traits: strike ? ["arms", "melee", "strike", "weapon"] : ["power"], groups: [{ tier, comps: [{ pool: "B", sub: "Sl", total: n, formula: `${n}` }] }], targets: targets.map(a => ({ uuid: a.token.uuid, name: a.name, tier, g: 0 })) }).then(m => { o.msg = m; o.landed = true; });
      await pause(30); return o; },
    /** A token dragged to a square, as Foundry V14 tells it (preMoveToken, the document, moveToken); false: the system refused it. */
    async drag(a, x, y) {
      const d = a.token, from = { x: d.x, y: d.y, elevation: 0 }, to = { x: x * 100, y: y * 100, elevation: 0 }, n = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y)) / 100, op = {};
      const mv = { id: `m${++App.n}`, method: "dragging", origin: from, destination: to, passed: { waypoints: [to], distance: n, cost: n }, pending: { waypoints: [], distance: 0, cost: 0 } };
      if (Hooks.call("preMoveToken", d, mv, op) === false) return false;
      await d.update({ x: to.x, y: to.y }, op); Hooks.callAll("moveToken", d, mv, op, game.user); await pause(250); return true; },
    /** Foundry's Combat tab, docked or popped out, as its render hook gives it (its own parts are there, as in Foundry); the system mounts its list in it. */
    tracker({ popout = false } = {}) {
      const el = document.createElement("div"); el.id = popout ? "combat-popout" : "combat"; el.className = popout ? "application combat-sidebar" : "tab sidebar-tab combat-sidebar active";
      el.innerHTML = `${popout ? '<header class="window-header"><h1 class="window-title">Combat</h1></header><section class="window-content">' : ""}<header class="combat-tracker-header"></header><ol class="combat-tracker"><li class="combatant">Foundry's row</li></ol>${popout ? "</section>" : ""}`;
      (popout ? document.body : document.getElementById("sidebar")).append(el); const app = { isPopout: popout, element: el, place: null, setPosition(o) { this.place = o; }, _createContextMenu() {}, _getEntryContextOptions: () => [] }; Hooks.callAll("renderCombatTracker", app, el, {}, {}); return { app, el, list: () => el.querySelector(".twod12-ctw") }; },
    /** What a token wears (a mark's seal, a sign): B.drawn(B.onToken(actor)). */
    onToken: a => a.token.object.gfx,
    /** What happens while nothing that waits 60 to 300 ms may go on (the HUD's gathered redraw is one): what f() still shows is drawn at once. */
    async atOnce(f) { const st = globalThis.setTimeout, held = []; globalThis.setTimeout = (g, ms, ...a) => { if (!(ms >= 60 && ms <= 300)) return st(g, ms, ...a); const h = { g, a, on: true }; held.push(h); return h; }; const ct = globalThis.clearTimeout; globalThis.clearTimeout = h => { if (h && held.includes(h)) h.on = false; else ct(h); };
      try { return await f(); } finally { globalThis.setTimeout = st; globalThis.clearTimeout = ct; for (const h of held) if (h.on) st(h.g, 0, ...h.a); } },
    /** The GM's Cancel on every Reactions window still up (a Reaction to an earlier turn that the test isn't about). */
    async dismiss() { const M = await K.mod("moment"); for (const x of this.live()) await M.hostAnswer(x.id, -1, "cancel", game.user.id); await pause(30); },
    /** The live Reactions windows' states. */
    live: () => K.messages.map(m => m.getFlag?.("twod12", "rx")).filter(x => x && !x.done),
    /** The turn ends; what it writes at its end and at the next one's start is written. */
    async next(c) { await c.nextTurn(); await pause(120); return c.combatant; },
    order: c => c.turns.map(x => x.name), comb: (c, a) => c.turns.find(x => x.actor === a) };
  return B;
}
