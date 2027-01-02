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
// At its end: the system's own style sheets read as a cascade (no layout), and a canvas that holds pixels.
// What it is NOT: a browser. No layout (a rect is 0 unless B.rect set it), no CSS, no focus rules but activeElement, no animation. So a position, a color, a
// size, what covers what, and Foundry's own part of a window or of a token stay for a script in Foundry.

/* ---------------------------------------------------------------- the page */
import fs from "node:fs";
import path from "node:path";
const VOID = new Set(["img", "br", "input", "hr", "path", "circle", "rect", "line", "use", "polygon", "ellipse", "source", "link", "meta", "stop"]);
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0", times: "\u00d7", minus: "\u2212", mdash: "\u2014", ndash: "\u2013", middot: "\u00b7", rarr: "\u2192", larr: "\u2190", hellip: "\u2026" };
const decode = s => s.replace(/&(#x?[\da-f]+|\w+);/gi, (m, e) => (e[0] === "#" ? String.fromCodePoint(e[1] === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENT[e] ?? m));
const encode = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const kebab = k => k.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`), camel = k => k.replace(/-(\w)/g, (m, c) => c.toUpperCase());
const rects = new WeakMap();
let active = null;

export class Ev { constructor(type, o = {}) { this.type = type; this.bubbles = true; this.detail = 1; this.button = 0; Object.assign(this, o); this.defaultPrevented = false; } preventDefault() { this.defaultPrevented = true; } stopPropagation() { this.stopped = true; } stopImmediatePropagation() { this.stopped = this.halted = true; } composedPath() { return []; } }
/** The browser's own channel between two tabs of one address; Node's builds its messages from the global MessageEvent, which is this page's Ev. */
class Channel { static all = new Set(); constructor(name) { this.name = String(name); this.onmessage = null; Channel.all.add(this); } postMessage(data) { for (const c of Channel.all) if (c !== this && c.name === this.name) setTimeout(() => { if (Channel.all.has(c)) c.onmessage?.(new Ev("message", { data: structuredClone(data) })); }, 0); } close() { Channel.all.delete(this); } }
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
/** The classes a class attribute says, read once for each different one. */
const classBook = new Map(), classesOf = s => { let c = classBook.get(s); if (!c) { const all = Object.freeze(s.split(/\s+/).filter(Boolean)); classBook.set(s, c = { all, set: new Set(all) }); } return c; };
class TextNode { constructor(t) { this.data = t; this.nodeType = 3; this.parentNode = null; } get textContent() { return this.data; } get outerHTML() { return encode(this.data); } remove() { this.parentNode?.removeChild(this); } }
export class El extends Target {
  constructor(tag = "div") { super(); this.localName = String(tag).toLowerCase(); this.nodeType = 1; this.attrs = new Map(); this.childNodes = []; this.parentNode = null; this.scrollTop = 0; this.scrollLeft = 0; this.styleMap = new Map();
    const el = this;
    this.style = new Proxy({ setProperty(k, v) { el.styleMap.set(k, String(v)); }, removeProperty(k) { el.styleMap.delete(k); }, getPropertyValue: k => el.styleMap.get(k) ?? "" }, { get: (t, k) => (k in t ? t[k] : typeof k !== "string" ? undefined : k === "cssText" ? [...el.styleMap].map(([a, b]) => `${a}:${b}`).join(";") : el.styleMap.get(kebab(k)) ?? ""),
      set: (t, k, v) => { if (k === "cssText") { el.styleMap.clear(); readStyle(el, v); } else if (v === "" || v == null) el.styleMap.delete(kebab(k)); else el.styleMap.set(kebab(k), String(v)); return true; } });
    this.dataset = new Proxy({}, { get: (t, k) => (typeof k === "string" ? el.attrs.get(`data-${kebab(k)}`) : undefined), set: (t, k, v) => { el.attrs.set(`data-${kebab(k)}`, String(v)); return true; }, has: (t, k) => el.attrs.has(`data-${kebab(String(k))}`), deleteProperty: (t, k) => { el.attrs.delete(`data-${kebab(k)}`); return true; },
      ownKeys: () => [...el.attrs.keys()].filter(k => k.startsWith("data-")).map(k => camel(k.slice(5))), getOwnPropertyDescriptor: (t, k) => ({ enumerable: true, configurable: true, value: el.attrs.get(`data-${kebab(k)}`) }) });
    const cls = () => classesOf(el.attrs.get("class") ?? "").all, put = l => el.attrs.set("class", l.join(" "));
    this.classList = { add: (...c) => put([...new Set([...cls(), ...c])]), remove: (...c) => put(cls().filter(x => !c.includes(x))), contains: c => classesOf(el.attrs.get("class") ?? "").set.has(c), toggle: (c, on) => { const now = on ?? !cls().includes(c); put(now ? [...new Set([...cls(), c])] : cls().filter(x => x !== c)); return !!now; }, replace: (a, b) => put(cls().map(x => (x === a ? b : x))), [Symbol.iterator]: () => cls()[Symbol.iterator](), get length() { return cls().length; } };
  }
  get tagName() { return this.localName.toUpperCase(); } get nodeName() { return this.tagName; } get ownerDocument() { return document; }
  get id() { return this.attrs.get("id") ?? ""; } set id(v) { this.attrs.set("id", v); }
  get className() { return this.attrs.get("class") ?? ""; } set className(v) { this.attrs.set("class", String(v)); }
  get hidden() { return this.attrs.has("hidden"); } set hidden(v) { this.toggleAttribute("hidden", !!v); }
  get disabled() { return this.attrs.has("disabled"); } set disabled(v) { this.toggleAttribute("disabled", !!v); }
  get checked() { return this._checked ?? this.attrs.has("checked"); } set checked(v) { this._checked = !!v; }
  get value() { return this._value ?? (this.localName === "select" ? (this.querySelector("option[selected]") ?? this.querySelector("option"))?.value : this.localName === "textarea" ? this.textContent : this.localName === "option" ? this.attrs.get("value") ?? this.textContent.trim() : this.attrs.get("value")) ?? ""; } set value(v) { this._value = String(v); }
  get type() { return this.attrs.get("type") ?? ""; } set type(v) { this.attrs.set("type", v); } get src() { return this.attrs.get("src") ?? ""; } set src(v) { this.attrs.set("src", v); }
  get href() { return this.attrs.get("href") ?? ""; } set href(v) { this.attrs.set("href", String(v)); } get readOnly() { return this.attrs.has("readonly"); } set readOnly(v) { this.toggleAttribute("readonly", !!v); }
  get open() { return this.attrs.has("open"); } set open(v) { this.toggleAttribute("open", !!v); } get options() { return this.querySelectorAll("option"); }
  /** A picture is there when its file is (128 px, whatever it really is), or when it isn't one of the system's. */
  get complete() { return true; } get naturalWidth() { if (this.localName !== "img") return undefined; const s = this.src; if (!s) return 0; const f = FILES(s); return f === null || f ? 128 : 0; } get naturalHeight() { return this.naturalWidth; }
  setSelectionRange(a, b) { this.selectionStart = a; this.selectionEnd = b; } setRangeText(t, a = this.selectionStart ?? 0, b = this.selectionEnd ?? a) { const v = this.value; this.value = v.slice(0, a) + t + v.slice(b); this.selectionStart = this.selectionEnd = a + t.length; } select() { this.setSelectionRange(0, this.value.length); }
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
  getContext() { for (const k of ["width", "height"]) this[k] = Number(this[k]) || 0; return (this.ctx2d ??= new Ctx(this)); }
  animate() { return { finished: Promise.resolve(), cancel() {}, onfinish: null, addEventListener() {} }; } getAnimations() { return []; } setPointerCapture() {} releasePointerCapture() {} hasPointerCapture() { return false; } showPopover() {} hidePopover() {}
}
/** Of an address: is it a file of the system that exists; null: no file of the system. */
const FILES = s => { const m = /(?:^|\/)(?:systems\/twod12\/)?((?:icons|art|assets|styles|module|templates)\/[^?#]*)/.exec(String(s)); if (!m) return null; const own = /systems\/twod12\//.test(s), f = path.join(SYSTEM, decodeURIComponent(m[1])); return fs.existsSync(f) ? true : own ? false : null; };
const SYSTEM = new URL("../twod12", import.meta.url).pathname;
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

let windowTarget = null, elsewhere = null;
function installPage() {
  const doc = new El("#document"); doc.nodeType = 9; globalThis.document = doc;
  windowTarget = new Target();
  const html = new El("html"), head = new El("head"), body = new El("body"); doc.append(html); html.append(head, body);
  Object.assign(doc, { documentElement: html, head, body, createElement: t => new El(t), createElementNS: (n, t) => new El(t), createTextNode: t => new TextNode(t), createDocumentFragment: () => new El("fragment"), getElementById: id => doc.querySelectorAll(`#${id}`)[0] ?? null, hasFocus: () => true, visibilityState: "visible", fonts: { ready: Promise.resolve(), load: async () => [] } });
  Object.defineProperty(doc, "activeElement", { get: () => (active?.isConnected ? active : body) });
  Object.assign(globalThis, { window: globalThis, BroadcastChannel: Channel, HTMLElement: El, Element: El, Node: El, HTMLInputElement: class extends El {}, Event: Ev, MouseEvent: Ev, CustomEvent: Ev, KeyboardEvent: Ev, PointerEvent: Ev, DragEvent: Ev, DataTransfer: class { constructor() { this.m = new Map(); } setData(k, v) { this.m.set(k, String(v)); } getData(k) { return this.m.get(k) ?? ""; } get types() { return [...this.m.keys()]; } }, innerWidth: 1600, innerHeight: 900, devicePixelRatio: 1, CSS: { escape: s => String(s).replace(/[^\w-]/g, "\\$&"), supports: () => true }, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    getComputedStyle: e => new Proxy({}, { get: (t, k) => (k === "getPropertyValue" ? n => e.style.getPropertyValue(n) : e.style[k] || (k === "fontSize" ? "13px" : "")) }), ResizeObserver: class { observe() {} unobserve() {} disconnect() {} }, MutationObserver: class { observe() {} disconnect() {} takeRecords() { return []; } }, IntersectionObserver: class { observe() {} disconnect() {} },
    addEventListener: (...a) => windowTarget.addEventListener(...a), removeEventListener: (...a) => windowTarget.removeEventListener(...a), dispatchEvent: ev => { ev.target ??= windowTarget; windowTarget.fire(ev, null); return !ev.defaultPrevented; }, requestAnimationFrame: f => setTimeout(() => f(performance.now()), 4), cancelAnimationFrame: clearTimeout });
  for (const name of ["localStorage", "sessionStorage"]) { const store = new Map(); Object.defineProperty(globalThis, name, { configurable: true, value: { getItem: k => store.get(k) ?? null, setItem: (k, v) => { store.set(k, String(v)); }, removeItem: k => { store.delete(k); }, key: i => [...store.keys()][i] ?? null, get length() { return store.size; } } }); }
  doc.styleSheets = []; doc.createRange = () => ({ selectNodeContents() {}, setStart() {}, setEnd() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }) });
  doc.addEventListener("click", ev => { const s = ev.target?.closest?.("summary"); if (s && !ev.defaultPrevented) s.parentElement.open = !s.parentElement.open; });
  globalThis.Image = class { set src(u) { this._src = u; this.naturalWidth = FILES(new URL(u, "http://x/systems/twod12/styles/").pathname) === false ? 0 : 128; setTimeout(() => (this.naturalWidth ? this.onload : this.onerror)?.(), 1); } get src() { return this._src; } };
  for (const id of ["board", "interface", "sidebar", "players", "hotbar"]) { const e = new El(id === "board" ? "canvas" : "div"); e.id = id; body.append(e); }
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
  clear() { this.ops = []; return this.me ?? this; } destroy() { const p = this.parent; this.destroyed = true; for (const c of [...this.children]) c.destroy?.(); p?.removeChild?.(this); if (p?.children) p.children = p.children.filter(c => !c.destroyed); this.parent = null; }
  get geometry() { return { containsPoint: p => this.ops.some(o => o.op === "drawRect" && p.x >= o.args[0] && p.x < o.args[0] + o.args[2] && p.y >= o.args[1] && p.y < o.args[1] + o.args[3]) }; }
  /** Its place on the screen: its own and its parents' places and scales, then the map's pan and zoom. */
  getBounds() { const w = this.width, h = this.height; let x = -(this.anchor.x || 0) * w, y = -(this.anchor.y || 0) * h, k = 1; for (let o = this; o; o = o.parent) { const s = Number(o.scale?.x) || 1; if (o !== this) { x *= s; y *= s; } k *= s; x += o.x || 0; y += o.y || 0; } const p = canvas.clientCoordinatesFromCanvas({ x, y }), z = canvas.stage?.scale?.x || 1; return { x: p.x, y: p.y, width: w * k * z, height: h * k * z }; }
  on() { return this; } off() { return this; } once() { return this; } emit() {} toLocal(p) { return p; } toGlobal(p) { return p; }
}
const raw = g => g?.self ?? g;
const make = kind => class { constructor(text, style) { const g = new Gfx(kind, kind === "Text" ? text : "", style); g.self = undefined; g.me = g; if (kind === "Text") g.style = style; if (kind === "Sprite") g.texture = text; return g; } static [Symbol.hasInstance](o) { return o?.kind === kind; } };
function installMap() {
  globalThis.PIXI = { Graphics: make("Graphics"), Container: make("Container"), Text: make("Text"), BitmapText: make("Text"), Sprite: make("Sprite"), TextStyle: class {}, Rectangle: class { constructor(x, y, width, height) { Object.assign(this, { x, y, width, height }); } }, Circle: class {}, Polygon: class {}, Point: class { constructor(x = 0, y = 0) { this.x = x; this.y = y; } }, BLEND_MODES: {}, filters: {}, Texture: { from: c => ({ canvas: c, valid: true, width: c?.width ?? 0, height: c?.height ?? 0, baseTexture: { resource: { src: typeof c === "string" ? c : "" } }, destroyed: false, destroy() { this.destroyed = true; } }) }, SCALE_MODES: { NEAREST: 0, LINEAR: 1 } };
  foundry.canvas ??= {}; foundry.canvas.containers = { ...(foundry.canvas.containers ?? {}), PreciseText: PIXI.Text };
  PIXI.Sprite.from = src => { const x = new PIXI.Sprite(); x.src = src; return x; };
  const layer = () => new PIXI.Container();
  Object.assign(canvas, { interface: layer(), controls: layer(), primary: layer(), clientCoordinatesFromCanvas: p => ({ x: p.x, y: p.y }), canvasCoordinatesFromClient: p => ({ x: p.x, y: p.y }), mousePosition: { x: 0, y: 0 } });
  canvas.dimensions.rect = { x: 0, y: 0, width: 3000, height: 3000 };
  const on = {}; canvas.stage = { scale: { x: 1 }, on: (n, f) => { (on[n] ??= new Set()).add(f); }, off: (n, f) => { on[n]?.delete(f); }, addChild: x => x, children: [], lis: on };
  canvas.app = { view: document.getElementById("board"), ticker: { deltaMS: 16, steps: new Set(), add(f) { this.steps.add(f); }, remove(f) { this.steps.delete(f); } }, renderer: { events: {}, extract: { canvas: o => o.texture?.canvas ?? Object.assign(document.createElement("canvas"), { width: 1, height: 1 }) } } };
  setInterval(() => { for (const f of [...canvas.app.ticker.steps]) try { f(1); } catch (e) { console.error(e); } }, 16);
  canvas.pans = []; canvas.animatePan = async o => { canvas.pans.push(o); canvas.pan?.(o); };
}
/** Every drawing under this layer that is on the map: { op, args, at: its object's place }. */
export const drawn = (g = canvas.interface, x = 0, y = 0) => (g.destroyed || g.visible === false ? [] : [...g.ops.map(o => ({ ...o, at: { x: x + g.x, y: y + g.y } })), ...g.children.flatMap(c => drawn(c, x + g.x, y + g.y))]);
/** Every object of the drawing under this layer (a Sprite: its src, width). */
export const objects = (g = canvas.interface) => (g.destroyed || g.visible === false ? [] : [g, ...g.children.flatMap(objects)]);
/** Every text on the map: [{ text, x, y }]. */
export const words = (g = canvas.interface, x = 0, y = 0) => (g.destroyed || g.visible === false ? [] : [...(g.kind === "Text" ? [{ text: String(g.text), x: x + g.x, y: y + g.y }] : []), ...g.children.flatMap(c => words(c, x + g.x, y + g.y))]);

/* ---------------------------------------------------------------- a window: ApplicationV2's own order of calls (render, replace, first render, render) */
/** Foundry folds a window as it closes: for that long it isn't rendered any more, but its element is still on the page, its buttons dead. CLOSING=400 node smoke.mjs ... does so here. */
const FOLD = Number(globalThis.process?.env?.CLOSING) || 0;
class App {
  static DEFAULT_OPTIONS = {};
  constructor(o = {}) { const all = []; for (let c = this.constructor; c && c !== Function.prototype; c = Object.getPrototypeOf(c)) if (Object.hasOwn(c, "DEFAULT_OPTIONS")) all.unshift(c.DEFAULT_OPTIONS); this.options = [...all, o].reduce((a, b) => foundry.utils.mergeObject(a, foundry.utils.deepClone({ ...b, actions: undefined }), { inplace: false }), {}); this.options.actions = Object.assign({}, ...all.map(x => x.actions ?? {}), o.actions ?? {});
    this.id = String(this.options.id ?? `app-${++App.n}`).replace("{id}", ++App.n); this.position = { ...(this.options.position ?? {}) }; this.rendered = false; this.element = null; this.calls = []; }
  static n = 0;
  get title() { return this.options.window?.title ?? ""; } get window() { return { title: this.element?.querySelector(".window-title"), content: this.content, header: this.element?.querySelector(".window-header") }; }
  async _prepareContext() { return {}; } async _renderHTML() { return ""; } _replaceHTML(r, c) { c.replaceChildren(r); } _onFirstRender() {} _onRender() {} _onClose() {} async _preClose() {} _canRender() {}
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
  async close(o = {}) { if (!this.rendered) return this; await this._preClose(o); this.rendered = false; await this._onClose(o); if (o?.animate !== false && FOLD) await pause(FOLD); this.element.remove(); foundry.applications.instances.delete(this.id); return this; }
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
  foundry.applications.api.ApplicationV2 = App; installMap(); CONFIG.Actor.documentClass = K.MiniActor; await foundryParts(K);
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
  const on = {}, reg = game.settings.register; game.settings.register = (s, k, o) => { on[k] = o; game.settings.settings.set(`${s}.${k}`, { ...o, namespace: s, key: k }); reg(s, k, o); }; const set = game.settings.set; elsewhere = (s, k, v) => { set(s, k, v); Hooks.callAll("updateSetting", { key: `${s}.${k}` }); }; game.settings.set = async (s, k, v) => { await set(s, k, v); on[k]?.onChange?.(v); Hooks.callAll("updateSetting", { key: `${s}.${k}` }); return v; };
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
  canvas.tokens.setTargets = (ids = []) => {   /* TokenLayer#setTargets: Foundry 14 has no User#updateTokenTargets */ for (const t of [...game.user.targets]) if (!ids.includes(t.id)) t.setTarget(false, { releaseOthers: false }); };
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
  P.endCombat = async function () { const me = this; return new Promise(done => { class DialogV2 extends App { async _renderHTML() { const d = document.createElement("div"); d.innerHTML = '<button type="button" data-action="yes">Yes</button><button type="button" data-action="no">No</button>'; return d; } } const d = new DialogV2({ id: "end-combat", window: { title: "End Combat?" }, actions: { yes: async () => { await d.close(); await me.delete(); done(me); }, no: async () => { await d.close(); done(me); } } }); d.render({ force: true }); }); };   // Foundry asks first
  // the chat log: each message drawn as Foundry draws it (its content in .message-content), then the hook the system binds its cards on
  const log = document.createElement("ol"); log.className = "chat-log"; document.getElementById("sidebar").append(log);
  const plainText = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const draw = m => setTimeout(async () => {
    if (!K.messages.includes(m)) return; const li = document.createElement("li"); li.className = "chat-message message flexcol"; li.dataset.messageId = m.id;
    li.innerHTML = `<header class="message-header flexrow"><h4 class="message-sender">${plainText(m.speaker?.alias || "GM")}</h4><span class="message-metadata"><time class="message-timestamp">now</time><a class="message-delete" data-action="deleteMessage"><i class="fa-solid fa-trash"></i></a></span></header><div class="message-content">${await foundry.applications.ux.TextEditor.implementation.enrichHTML(m.content, { relativeTo: m })}</div>`;
    const was = log.querySelector(`[data-message-id="${m.id}"]`); if (!K.messages.includes(m)) return; if (was) was.replaceWith(li); else log.append(li); Hooks.callAll("renderChatMessageHTML", m, li, {});
  }, 1);
  log.addEventListener("click", ev => { const b = ev.target.closest('[data-action="deleteMessage"]'); if (b) K.messages.find(m => m.id === b.closest("[data-message-id]").dataset.messageId)?.delete(); });
  // who speaks: Foundry's getSpeaker finds the actor's token on the scene (one selected first)
  game.scenes.set(K.scene.id, K.scene); ChatMessage.getSpeaker = ({ actor = null, token = null, alias = "" } = {}) => { const all = actor?.getActiveTokens?.() ?? [], t = token?.document ?? token ?? (all.find(x => x.controlled) ?? all[0])?.document ?? null; return { scene: t ? K.scene.id : null, token: t?.id ?? null, actor: (t?.actor ?? actor)?.id ?? null, alias: alias || (t && !actor ? t.name : actor?.name) || "" }; };
  const Msg = K.MiniMessage.prototype, del = Msg.delete; Msg.delete = async function () { await del.call(this); log.querySelector(`[data-message-id="${this.id}"]`)?.remove(); Hooks.callAll("deleteChatMessage", this, {}, "gm"); return this; };
  Msg.setFlag = async function (a, k, v) { return this.update({ [`flags.${a}.${k}`]: v }); }; Msg.canUserModify ??= () => true; if (!Msg.toObject) Msg.toObject = function () { return foundry.utils.deepClone({ _id: this.id, content: this.content, speaker: this.speaker, flags: this.flags, whisper: this.whisper ?? [], rolls: [] }); }; Object.defineProperty(Msg, "isAuthor", { get: () => true }); Object.defineProperty(Msg, "isOwner", { get: () => true }); Object.defineProperty(Msg, "alias", { get() { return this.speaker?.alias ?? ""; } });
  Hooks.on("createChatMessage", m => queueMicrotask(() => draw(m))); Hooks.on("updateChatMessage", m => queueMicrotask(() => { if (K.messages.includes(m)) draw(m); }));
  // the system itself, from its first line
  const say = console.warn, err = console.error, quiet = f => (...a) => { if (!a.some(x => NOISE.test(String(x)))) f.apply(console, a); }; console.warn = quiet(say); console.error = quiet(err);
  await K.mod("twod12"); for (const h of ["init", "setup", "ready"]) { Hooks.callAll(h); await pause(40); }
  await pause(120);
  if (Number(process.env.DSN)) dice3d(K, Number(process.env.DSN));
  const HUD = await K.mod("hud"), CAR = await K.mod("carousel"), C = await K.mod("combat");
  const B = made = { elsewhere, K, C, HUD, CAR, faces, drawn, words, pause, Ev, El,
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


/* ---------------------------------------------------------------- the parts of Foundry that the system finds as it starts */
/** The real sheets' base (their templates drawn by the checklist tests' small Handlebars), the texts' enrichers, the system's own files. */
async function foundryParts(K) {
  const { hbs } = await import("../twod12/tools/tests/checklist/_x-a.mjs"), { src } = await import("../twod12/tools/tests/checklist/_kit.mjs");
  const chain = C => { const l = []; for (let k = C; k && k !== Function.prototype; k = Object.getPrototypeOf(k)) if (Object.hasOwn(k, "DEFAULT_OPTIONS")) l.unshift(k.DEFAULT_OPTIONS); return l; };
  class DocSheet extends App {
    constructor(o = {}) { super({ ...o, document: undefined }); this.document = o.document; const all = chain(this.constructor); this.options.classes = ["sheet", ...all.flatMap(x => x.classes ?? [])]; this.options.form = Object.assign({}, ...all.map(x => x.form ?? {})); this.options.actions = Object.assign({}, ...all.map(x => x.actions ?? {})); this.id = `${this.constructor.name}-${o.document.uuid.replace(/\./g, "-")}`; }
    get actor() { return this.document; } get item() { return this.document; } get isEditable() { return !this.document.pack; } get title() { return this.document.name; }
    async _prepareContext() { return { document: this.document, source: this.document.toObject?.() ?? {}, fields: {}, editable: this.isEditable, user: game.user, rootId: this.id }; } async _preRender() {}
    async _renderHTML(ctx, o) { await this._preRender(ctx, o); const d = document.createElement("div"); d.innerHTML = hbs(src(Object.values(this.constructor.PARTS)[0].template.replace(/^systems\/twod12\//, "")), ctx); return d; }
    _replaceHTML(r, c) { c.replaceChildren(...r.childNodes); if (!this.isEditable) for (const e of c.querySelectorAll("input, select, textarea, button")) e.disabled = true; if (!this._wired) { this._wired = true; this.element.addEventListener("change", ev => { if (this.options.form.submitOnChange && this.isEditable && ev.target.name) this._submit(ev); }); this.element.addEventListener("submit", ev => { ev.preventDefault(); this._submit(ev); }); } }
    render(o = {}) { if (o === true) o = { force: true }; if (!this.rendered && !o?.force) return Promise.resolve(this); const p = (this._job ?? Promise.resolve()).then(async () => { const r = await super.render(o); Hooks.callAll("renderApplicationV2", this, this.element, {}, {}); return r; }); this._job = p.catch(e => { console.error(e); }); return p; }
    _processFormData(ev, form, fd) { return foundry.utils.expandObject(fd.object); } _prepareSubmitData(ev, form, fd) { return this._processFormData(ev, form, fd); }
    async _submit(ev) { const o = {}; for (const e of this.element.querySelectorAll("[name]")) { if (e.disabled || !e.name || (e.type === "radio" && !e.checked)) continue; o[e.name] = e.type === "checkbox" ? e.checked : e.type === "number" ? (e.value === "" ? null : Number(e.value)) : e.value; } await this.document.update(this._prepareSubmitData(ev, this.element, { object: o }, {})); }
  }
  for (const n of ["ActorSheetV2", "ItemSheetV2"]) Object.defineProperty(foundry.applications.sheets, n, { configurable: true, get: () => DocSheet });
  CONFIG.TextEditor = { enrichers: [] }; CONFIG.Token.movement ??= {}; CONFIG.Token.movement.actions = { walk: { label: "Walk", getCostFunction: () => (a, b, step) => step } };
  const TE = foundry.applications.ux.TextEditor, enrichHTML = async (html, opts = {}) => {
    const box = document.createElement("div"); box.innerHTML = String(html ?? "").replace(/@UUID\[([^\]]*)\]\{([^}]*)\}/g, (m, u, n) => `<a class="content-link" data-uuid="${u}">${n}</a>`); const texts = e => e.childNodes.flatMap(n => (n.nodeType === 3 ? [n] : texts(n)));
    for (const { pattern, enricher } of CONFIG.TextEditor.enrichers) for (const n of texts(box)) { const out = []; let at = 0; for (const m of n.data.matchAll(pattern)) { const el = await enricher(m, opts); if (!el) continue; if (m.index > at) out.push(document.createTextNode(n.data.slice(at, m.index))); out.push(el); at = m.index + m[0].length; } if (out.length) { if (at < n.data.length) out.push(document.createTextNode(n.data.slice(at))); const p = n.parentNode; for (const x of out) p.insertBefore(x, n); n.remove(); } }
    return box.innerHTML;
  };
  TE.implementation.enrichHTML = enrichHTML; TE.enrichHTML = enrichHTML;
  { const P = foundry.abstract.TypeDataModel.prototype; if (!Object.getOwnPropertyDescriptor(P, "schema")) Object.defineProperty(P, "schema", { get() { return this.constructor.schema; } }); }
  globalThis.fetch = async u => { const f = path.join(SYSTEM, String(u).replace(/^.*systems\/twod12\//, "").split("?")[0]); let b = null; try { b = fs.readFileSync(f); } catch (e) { /* no such file */ } return { ok: b !== null, status: b === null ? 404 : 200, headers: { get: () => (/\.svg$/.test(f) ? "image/svg+xml" : "") }, text: async () => String(b ?? ""), json: async () => JSON.parse(b ?? "{}") }; };
}

/* ---------------------------------------------------------------- the system's style sheets: the cascade (specificity, order, @scope, var, color-mix, em), no layout */
const cssTop = (s, sep) => { const out = []; let d = 0, q = "", a = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if (q) { if (c === "\\") i++; else if (c === q) q = ""; } else if (c === '"' || c === "'") q = c; else if (c === "(" || c === "[") d++; else if (c === ")" || c === "]") d--; else if (!d && c === sep) { out.push(s.slice(a, i)); a = i + 1; } } out.push(s.slice(a)); return out; };
const spec = sel => { let a = 0, b = 0, c = 0, s = sel; for (;;) { const m = /:(is|not|has|where|nth-child|nth-of-type|nth-last-child)\(/.exec(s); if (!m) break; let d = 0, i = m.index + m[0].length - 1; for (; i < s.length; i++) { if (s[i] === "(") d++; else if (s[i] === ")" && !--d) break; } const inner = s.slice(m.index + m[0].length, i); if (/^nth/.test(m[1])) b++; else if (m[1] !== "where") { const best = cssTop(inner, ",").map(spec).sort((x, y) => y[0] - x[0] || y[1] - x[1] || y[2] - x[2])[0]; a += best[0]; b += best[1]; c += best[2]; } s = s.slice(0, m.index) + " " + s.slice(i + 1); }
  s = s.replace(/\[[^\]]*\]/g, () => (b++, "")); s = s.replace(/::[\w-]+/g, () => (c++, "")); s = s.replace(/#(?:[\w-]|\\.)+/g, () => (a++, "")); s = s.replace(/\.(?:[\w-]|\\.)+/g, () => (b++, "")); s = s.replace(/:[\w-]+/g, () => (b++, "")); s.replace(/[a-zA-Z][\w-]*/g, () => { c++; return ""; }); return [a, b, c]; };
const INHERIT = new Set(["color", "font-size", "font-weight", "font-family", "font-style", "line-height", "visibility", "text-align", "white-space", "letter-spacing", "text-transform", "cursor"]);
const NAMED = { transparent: [0, 0, 0, 0], white: [255, 255, 255, 1], black: [0, 0, 0, 1], none: [0, 0, 0, 0], red: [255, 0, 0, 1] };
export function engine(root) {
  const rules = []; let order = 0;
  const walk = (css, file, scope, on) => { let i = 0; const n = css.length;
    while (i < n) { let j = i, q = ""; for (; j < n; j++) { const c = css[j]; if (q) { if (c === "\\") j++; else if (c === q) q = ""; } else if (c === '"' || c === "'") q = c; else if (c === "{" || c === ";") break; }
      if (j >= n) break; const head = css.slice(i, j).trim(); if (css[j] === ";") { i = j + 1; continue; }
      let d = 0, k = j; q = ""; for (; k < n; k++) { const c = css[k]; if (q) { if (c === "\\") k++; else if (c === q) q = ""; } else if (c === '"' || c === "'") q = c; else if (c === "{") d++; else if (c === "}" && !--d) break; }
      const body = css.slice(j + 1, k); i = k + 1;
      if (head.startsWith("@scope")) { const m = /@scope\s*\(([\s\S]*?)\)\s*(?:to\s*\(([\s\S]*?)\))?\s*$/.exec(head); walk(body, file, m ? { root: m[1].trim(), limit: m[2]?.trim() ?? "" } : null, on); }
      else if (head.startsWith("@media") || head.startsWith("@container")) { if (/min-width/.test(head)) walk(body, file, scope, on); }
      else if (head[0] === "@") continue;
      else { const decls = cssTop(body, ";").map(x => { const p = x.indexOf(":"); return p < 0 ? null : [x.slice(0, p).trim(), x.slice(p + 1).trim()]; }).filter(Boolean).flatMap(([p, v]) => { const imp = /!important\s*$/.test(v); return expand(p.startsWith("--") ? p : p.toLowerCase(), v.replace(/\s*!important\s*$/, "")).map(([a, b]) => [a, b, imp]); });
        const list = []; for (let s of cssTop(head, ",")) { s = s.trim().replace(/\s+/g, " "); if (!s) continue; const pe = /::?(before|after|placeholder|marker|-webkit[\w-]*|-moz[\w-]*|backdrop|selection|first-letter|first-line)\b.*$/.exec(s); const sel = (pe ? s.slice(0, pe.index) || "*" : s).replace(/:hover/g, ".lt-hover").replace(/:root/g, "html").replace(/:has\(>/g, ":has(:scope >"); if (/:active/.test(sel)) continue; list.push({ sel, pe: pe ? pe[1] : "", sp: spec(s) }); }
        for (const l of list) { const r = { ...l, decls, order: order++, scope, file }; const last = l.sel.replace(/\([^()]*(?:\([^()]*(?:\([^()]*(?:\([^()]*\)[^()]*)*\)[^()]*)*\)[^()]*)*\)/g, "").split(/[\s>+~]+/).filter(Boolean).at(-1) ?? ""; r.key = /\.((?:[\w-]|\\.)+)/.exec(last)?.[1] ?? null; rules.push(r); } } } };
  const styles = JSON.parse(fs.readFileSync(path.join(root, "system.json"), "utf8")).styles;
  for (const f of styles) walk(fs.readFileSync(path.join(root, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, ""), f, null, true);
  const by = new Map(), any = []; for (const r of rules) (r.key ? by.get(r.key) ?? by.set(r.key, []).get(r.key) : any).push(r);
  const bad = new Set();
  /** An element's root in an @scope, and how far up it is; kept for the same moment as the styles read (fresh). */
  const scopeOf = (el, sc) => { let m = scopes.get(sc); if (!m) scopes.set(sc, m = new Map()); if (m.has(el)) return m.get(el); let v = null; if (sc.root && el.matches(sc.root)) v = { s: el, n: 0 }; else if (!(sc.limit && el.matches(sc.limit)) && el.parentElement) { const up = scopeOf(el.parentElement, sc); v = up && { s: up.s, n: up.n + 1 }; } m.set(el, v); return v; };
  const matches = (el, r) => { try { if (r.scope) { if (!r.sel.includes(":scope")) { if (/(^|[\s>+~])(html|:root)\b/.test(r.sel) || !el.matches(r.sel)) return null;   /* it starts below the scope's root, as in Chrome: one that names <html> reaches nothing */
      const at = scopeOf(el, r.scope); return at && { prox: at.n }; }
      const s = scopeOf(el, r.scope)?.s ?? null; if (!s) return null;
      const sel = r.sel.replace(/:scope/g, '[data-xscope="1"]'); s.setAttribute("data-xscope", "1"); try { if (!el.matches(sel)) return null; } finally { s.removeAttribute("data-xscope"); } let n = 0; for (let y = el; y !== s; y = y.parentElement) n++; return { prox: n }; }
    return el.matches(r.sel) ? { prox: 1e9 } : null; } catch (e) { bad.add(r.sel); return null; } };
  function declared(el, pe = "", only = "") {
    const hits = [], seen = new Set(), pool = [...any]; for (const c of el.classList) if (!seen.has(c)) { seen.add(c); pool.push(...(by.get(c) ?? [])); }
    for (const r of pool) { if (r.pe !== pe || (only && !r.decls.some(d => d[0] === only))) continue; const m = matches(el, r); if (m) hits.push([r, m]); }
    const out = new Map(); const put = (p, v, w) => { const was = out.get(p); if (!was || cmp(w, was.w) >= 0) out.set(p, { v, w }); };
    for (const [r, m] of hits) for (const [p, v, imp] of r.decls) put(p, v, [imp ? 2 : 0, ...r.sp, -m.prox, r.order]);
    if (!pe) for (const [k, v] of el.styleMap ?? []) for (const [p, x] of expand(k, String(v))) put(p, x, [1, 0, 0, 0, 0, 0]);
    return out;
  }
  // is this element itself hidden by a style (display: none)? Only the rules that say a display are asked; kept while its classes, its parent and its attributes stay
  const dis = new Map(), disAny = []; for (const r of rules) if (!r.pe && r.decls.some(d => d[0] === "display")) (r.key ? dis.get(r.key) ?? dis.set(r.key, []).get(r.key) : disAny).push(r);
  const kept = new WeakMap();
  const off = el => { fresh(); const sig = `${el.className}|${el.parentElement?.className}|${[...el.attrs.keys()].length}|${el.styleMap.get("display") ?? ""}|${el.childNodes.length}`, was = kept.get(el); if (was && was.sig === sig && performance.now() - was.at < 400) return was.v; const inl = el.styleMap.get("display"); let best = inl ? { w: [1, 0, 0, 0, 0, 0], v: inl } : null; const pool = [...disAny]; for (const c of new Set(el.classList)) pool.push(...(dis.get(c) ?? [])); for (const r of pool) { const m = matches(el, r); if (!m) continue; for (const [p, v, imp] of r.decls) if (p === "display") { const w = [imp ? 2 : 0, ...r.sp, -m.prox, r.order]; if (!best || cmp(w, best.w) >= 0) best = { w, v }; } } const v = best?.v === "none"; kept.set(el, { sig, v, at: performance.now() }); return v; };
  const cmp = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; };
  let memo = new Map(), scopes = new Map(), stamp = 0; const fresh = () => { const now = performance.now(); if (now - stamp > 8) { memo = new Map(); scopes = new Map(); stamp = now; } };
  const decl = (el, pe) => { const k = pe || "."; let m = memo.get(el); if (!m) memo.set(el, m = {}); return (m[k] ??= declared(el, pe)); };
  const raw = (el, p, pe = "") => { const d = decl(el, pe).get(p); let v = d ? sub(d.v, el, pe) : undefined; if (v === "inherit") v = undefined, p = p; if (v === undefined || v === null || v === "unset") { if (p.startsWith("--") || INHERIT.has(p) || d?.v === "inherit") { const up = pe ? el : el.parentElement; return up ? raw(up, p) : undefined; } } return v ?? undefined; };
  function sub(v, el, pe) { let s = v, n = 0; while (s.includes("var(") && n++ < 60) { const i = s.lastIndexOf("var("); let d = 0, j = i + 3; for (; j < s.length; j++) { if (s[j] === "(") d++; else if (s[j] === ")" && !--d) break; } const [name, ...fb] = cssTop(s.slice(i + 4, j), ","); let x = raw(el, name.trim(), pe); if (x === undefined && fb.length) x = fb.join(",").trim(); if (x === undefined) return null; s = s.slice(0, i) + x + s.slice(j + 1); } return s.trim(); }
  const color = (s, el) => { s = String(s ?? "").trim(); if (/^currentcolor$/i.test(s)) return color(raw(el, "color") ?? "#000", el); if (NAMED[s]) return NAMED[s]; let m = /^#([\da-f]{3,8})$/i.exec(s); if (m) { const h = m[1].length < 6 ? [...m[1]].map(x => x + x).join("") : m[1]; return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).concat(h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1); }
    m = /^rgba?\(([^)]*)\)$/i.exec(s); if (m) { const p = m[1].split(/[\s,/]+/).filter(Boolean); return [+p[0], +p[1], +p[2], p[3] === undefined ? 1 : /%/.test(p[3]) ? parseFloat(p[3]) / 100 : +p[3]]; }
    m = /^color-mix\(\s*in srgb\s*,([\s\S]*)\)$/i.exec(s); if (m) { const [a, b] = cssTop(m[1], ",").map(x => { const p = /([\d.]+)%/.exec(x.replace(/\([^)]*\)/g, "")); return { c: color(x.replace(/\s*[\d.]+%\s*$/, "").replace(/^\s*[\d.]+%\s*/, "").trim(), el), p: p ? +p[1] / 100 : null }; }); let pa = a.p, pb = b.p; if (pa === null && pb === null) pa = pb = 0.5; else if (pa === null) pa = 1 - pb; else if (pb === null) pb = 1 - pa; if (!a.c || !b.c) return null; const t = pa + pb, al = (a.c[3] * pa + b.c[3] * pb) / t; return al ? [0, 1, 2].map(i => (a.c[i] * a.c[3] * pa + b.c[i] * b.c[3] * pb) / t / al).concat(al) : [0, 0, 0, 0]; }
    return null; };
  const px = (s, el, base) => { const m = /^(-?[\d.]+)(px|em|rem|%)?$/.exec(String(s).trim()); return m ? +m[1] * (m[2] === "em" ? base : m[2] === "rem" ? 16 : m[2] === "%" ? base / 100 : 1) : NaN; };
  const size = (el, pe = "") => { const k = `size${pe}`; let kept1 = memo.get(el); if (!kept1) memo.set(el, kept1 = {}); return (kept1[k] ??= size1(el, pe)); }, size1 = (el, pe) => { const d = (memo.get(el)?.[pe || "."] ?? declared(el, pe, "font-size")).get("font-size"), up = pe ? size(el) : el.parentElement ? size(el.parentElement) : 14; if (!d) return up; const v = sub(d.v, el, pe); const n = px(v ?? "", el, up); return Number.isFinite(n) ? n : up; };
  const cs = c => (c ? `rgba(${c.map((x, i) => (i < 3 ? Math.round(x) : +x.toFixed(4))).join(", ")})` : "rgba(0, 0, 0, 0)");
  const compute = (el, p, pe) => { if (p === "font-size") return `${size(el, pe)}px`; const v = raw(el, p, pe); if (p === "color") return cs(color(v ?? "#000", el)); if (/color$/.test(p)) return v === undefined ? (p === "background-color" ? "rgba(0, 0, 0, 0)" : compute(el, "color", pe)) : cs(color(v, el)); if (p === "opacity") return v ?? "1"; if (p === "display") return v ?? (el.hidden ? "none" : "block"); if (/^border-.*-width$/.test(p)) { const st = raw(el, p.replace("width", "style"), pe); return !st || st === "none" ? "0px" : v ?? "0px"; } if (/^border-.*-style$/.test(p)) return v ?? "none"; if (/^(background-image|box-shadow)$/.test(p)) return v ?? "none"; if (p === "font-weight") return v === "bold" ? "700" : v === "normal" ? "400" : v ?? (/^(b|strong|h\d)$/.test(el.localName) ? "700" : "400"); if (p === "visibility") return v ?? "visible"; if (p === "content") return v ?? "none"; return v ?? ""; };
  const get = (el, pseudo) => { fresh(); const pe = String(pseudo ?? "").replace(/^::?/, ""); return new Proxy({}, { get: (t, k) => { if (k === "getPropertyValue") return n => (n.startsWith("--") ? raw(el, n, pe) ?? "" : compute(el, n, pe)); if (typeof k !== "string") return undefined; return compute(el, k.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`), pe); } }); };
  return { get, off, rules, bad, why: (el, p, pe = "") => decl(el, pe).get(p) };
}
function expand(p, v) {
  if (p === "background") { const url = /url\(|gradient\(/.test(v) || /var\(--art/.test(v), parts = cssTop(v, " ").filter(Boolean); if (/^(none|transparent|0 0)$/.test(v)) return [["background-color", "transparent"], ["background-image", "none"]]; if (!url && parts.length === 1) return [["background-color", v], ["background-image", "none"]]; const c = parts.filter(x => /^(#|rgb|color-mix|var\()/.test(x)).at(-1), im = parts.find(x => /^(url|[\w-]*gradient)\(/.test(x)) ?? parts.find(x => /^var\(--art/.test(x)); return [["background-color", c && c !== im ? c : "transparent"], ["background-image", im ?? "none"]]; }
  const side = /^border(?:-(left|right|top|bottom))?$/.exec(p); if (side) { const sides = side[1] ? [side[1]] : ["left", "right", "top", "bottom"], parts = cssTop(v, " ").filter(Boolean), st = parts.find(x => /^(solid|dashed|dotted|double|none|hidden)$/.test(x)) ?? (v === "0" ? "none" : "none"), w = parts.find(x => /^[\d.]+(px|em)?$/.test(x)) ?? (/var\(--[\w-]*w/.test(v) ? parts.find(x => /^var/.test(x)) : "1px"), c = parts.find(x => x !== st && x !== w) ?? "currentcolor"; return sides.flatMap(s => [[`border-${s}-style`, st], [`border-${s}-width`, w], [`border-${s}-color`, c]]); }
  const m = /^border-(width|style|color)$/.exec(p); if (m) { const l = cssTop(v, " ").filter(Boolean), g = [l[0], l[1] ?? l[0], l[2] ?? l[0], l[3] ?? l[1] ?? l[0]]; return ["top", "right", "bottom", "left"].map((s, i) => [`border-${s}-${m[1]}`, g[i]]); }
  if (p === "padding") { const l = cssTop(v, " ").filter(Boolean), g = [l[0], l[1] ?? l[0], l[2] ?? l[0], l[3] ?? l[1] ?? l[0]]; return ["top", "right", "bottom", "left"].map((x, i) => [`padding-${x}`, g[i]]); }
  if (p === "font") { const z = /(?:^|\s)([\d.]+(?:px|em|rem|%)|var\([^)]*\)|calc\([^)]*\))(?=\s|\/)/.exec(v), w = /(?:^|\s)(bold|normal|[1-9]00)\s/.exec(v); return [...(z ? [["font-size", z[1]]] : []), ["font-weight", w ? w[1] : "400"]]; }
  return [[p, v]];
}


/* ---------------------------------------------------------------- a canvas that holds pixels, and the style sheets read once more, roughly, for the numbers that fly over the map
   (their pseudo-elements, gradients, animations) */
const hexOf = s => { const x = String(s); let m = /^#([\da-f]{6})/i.exec(x); if (m) return [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)).concat(255); m = /^rgba?\(([^)]+)\)/.exec(x); if (m) { const v = m[1].split(",").map(Number); return [v[0], v[1], v[2], Math.round((v[3] ?? 1) * 255)]; } return [0, 0, 0, 255]; };
export class Ctx {
  constructor(c) { this.canvas = c; this.font = ""; this.fillStyle = "#000000"; this.strokeStyle = "#000000"; this.globalCompositeOperation = "source-over"; this.t = [1, 0, 0]; this.pts = []; }
  get px() { const c = this.canvas, n = c.width * c.height * 4; if (c.pixels?.length !== n) c.pixels = new Uint8ClampedArray(n); return c.pixels; }
  scale(k) { this.t[0] *= k; } translate(x, y) { this.t[1] += x * this.t[0]; this.t[2] += y * this.t[0]; } at(x, y) { const [k, a, b] = this.t; return [x * k + a, y * k + b]; }
  save() {} restore() {} beginPath() { this.pts = []; } closePath() {} moveTo(x, y) { this.pts.push(this.at(x, y)); } lineTo(x, y) { this.pts.push(this.at(x, y)); }
  set1(x, y, c) { const w = this.canvas.width; if (x < 0 || y < 0 || x >= w || y >= this.canvas.height || !c[3]) return; const i = (y * w + x) * 4, p = this.px; p[i] = c[0]; p[i + 1] = c[1]; p[i + 2] = c[2]; p[i + 3] = 255; }
  fill() { const c = hexOf(this.fillStyle), P = this.pts, H = this.canvas.height; for (let y = 0; y < H; y++) { const xs = []; for (let i = 0; i < P.length; i++) { const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % P.length], q = y + 0.5; if ((y0 <= q) !== (y1 <= q)) xs.push(x0 + ((q - y0) / (y1 - y0)) * (x1 - x0)); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) this.set1(x, y, c); } }
  block(x, y, w, h, c) { const [a, b] = this.at(x, y), k = this.t[0]; for (let j = Math.round(b); j < Math.round(b + h * k); j++) for (let i = Math.round(a); i < Math.round(a + w * k); i++) this.set1(i, j, c); }
  fillRect(x, y, w, h) { if (this.globalCompositeOperation === "source-over") this.block(x, y, w, h, hexOf(this.fillStyle)); }
  size() { return parseInt(/(\d+(?:\.\d+)?)px/.exec(this.font)?.[1] ?? "10"); } measureText(s) { return { width: String(s).length * this.size() * 0.55 }; }
  fillText(s, x, y) { if (this.globalCompositeOperation === "source-over") this.block(x, y - this.size() * 0.35, this.measureText(s).width, this.size() * 0.7, hexOf(this.fillStyle)); }
  strokeText(s, x, y) { this.block(x - 2, y - this.size() * 0.35 - 2, this.measureText(s).width + 4, this.size() * 0.7 + 4, hexOf(this.strokeStyle)); }
  clearRect(x, y, w, h) { const W = this.canvas.width, p = this.px; for (let j = y; j < Math.min(y + h, this.canvas.height); j++) for (let i = x; i < Math.min(x + w, W); i++) p[(j * W + i) * 4 + 3] = 0; }
  drawImage(im, x, y, w, h) { if (!im.pixels && !im.getContext) return this.block(x, y, w, h, [216, 74, 58, 255]); const S = im.pixels ?? im.getContext("2d").px, k = this.t[0]; w ??= im.width; h ??= im.height; const [a, b] = this.at(x, y); for (let j = 0; j < h * k; j++) for (let i = 0; i < w * k; i++) { const u = Math.floor((i / (w * k)) * im.width), v = Math.floor((j / (h * k)) * im.height), q = (v * im.width + u) * 4; if (S[q + 3]) this.set1(Math.round(a + i), Math.round(b + j), [S[q], S[q + 1], S[q + 2], 255]); } }
  getImageData(x, y, w, h) { const W = this.canvas.width, p = this.px, o = new Uint8ClampedArray(w * h * 4); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) for (let k = 0; k < 4; k++) o[(j * w + i) * 4 + k] = p[((y + j) * W + x + i) * 4 + k] ?? 0; return { data: o, width: w, height: h }; }
  createImageData(w, h) { return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } putImageData(im) { this.canvas.pixels = im.data.slice(); }
}

/* ---------------- the style sheets */
export function rollSheets(dir) {
  const rules = []; let n = 0;
  const read = css => { let i = 0; while (i < css.length) { const o = css.indexOf("{", i); if (o < 0) break; const head = css.slice(i, o).trim(); let d = 1, j = o + 1; for (; d && j < css.length; j++) d += css[j] === "{" ? 1 : css[j] === "}" ? -1 : 0; const body = css.slice(o + 1, j - 1); i = j; if (/^@(keyframes|font-face|-webkit)/.test(head) || /reduced-motion|max-width|print/.test(head)) continue; if (head[0] === "@") { read(body); continue; }
    const decl = body.split(/;(?![^(]*\))/).map(x => /^\s*([\w-]+)\s*:\s*([\s\S]+)$/.exec(x)).filter(Boolean).map(m => [m[1], m[2].replace(/!important/, "").trim(), /!important/.test(m[2])]);
    const sel = []; { let p = 0, s = ""; for (const c of head.replace(/^@[^;]*;/, "")) { if (c === "(") p++; if (c === ")") p--; if (c === "," && !p) { sel.push(s.trim()); s = ""; } else s += c; } sel.push(s.trim()); }
    for (const s of sel) { const m = /::?(after|before)$/.exec(s), t = m ? s.slice(0, m.index) : s, w = (t.match(/#/g)?.length ?? 0) * 100 + (t.match(/[.[]|:(?!is|where|not)/g)?.length ?? 0) * 10 + (t.match(/(^|[\s>+~(])[a-z]/g)?.length ?? 0); rules.push({ s: t.trim(), pseudo: m?.[1] ?? "", w, n: n++, decl }); } } };
  for (const f of ["theme.css", "tokens.css", "primitives.css", "overlays.css", "look-classic-tokens.css", "look-classic.css"]) read(fs.readFileSync(path.join(dir, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, ""));
  const memo = new Map();
  const own = (el, pseudo) => { const k = `${pseudo}|${el.className}|${document.documentElement.className}|${document.body.className}`; let m = memo.get(el); if (m?.k === k) return m.o; const hits = rules.filter(r => { if (r.pseudo !== pseudo) return false; try { return el.matches(r.s); } catch (e) { return false; } }).sort((a, b) => a.w - b.w || a.n - b.n), o = {}; for (const imp of [false, true]) for (const r of hits) for (const [p, v, i] of r.decl) if (i === imp) o[p] = v; for (const [p, v] of el.styleMap ?? []) o[p] = v; memo.set(el, { k, o }); return o; };
  const varOf = (el, name, d = 0) => { for (let e = el; e?.nodeType === 1; e = e.parentNode) { const v = own(e, "")[name]; if (v !== undefined) return solve(e, v, d + 1); } return ""; };
  const solve = (el, v, d = 0) => { let s = String(v); for (let i = 0; i < 20 && d < 12; i++) { const at = s.lastIndexOf("var("); if (at < 0) break; let p = 0, j = at + 3; for (; j < s.length; j++) { if (s[j] === "(") p++; if (s[j] === ")" && !--p) break; } const [name, ...alt] = s.slice(at + 4, j).split(","); s = s.slice(0, at) + (varOf(el, name.trim(), d) || alt.join(",").trim()) + s.slice(j + 1); } return s.replace(/color-mix\(in srgb,\s*(#[\da-f]{6})\s+(\d+)%,\s*transparent\)/gi, (m, c, n) => `rgba(${hexOf(c).slice(0, 3).join(", ")}, ${n / 100})`); };
  const colorIn = s => /(#[\da-f]{3,8}\b|rgba?\([^)]*\))/i.exec(s ?? "")?.[1] ?? "";
  const get = (el, pseudo, k) => { const p = k.startsWith("--") ? k : kebab(k), o = own(el, pseudo), r = x => (o[x] === undefined ? undefined : solve(el, o[x])); if (p.startsWith("--")) return pseudo ? r(p) ?? varOf(el, p) : varOf(el, p);
    let m = /^border-(top|bottom|left)-color$/.exec(p); if (m) return colorIn(r(p) ?? r("border-color") ?? r(`border-${m[1]}`) ?? r("border")); if (p === "background-color") return r(p) ?? (/^(#|rgb)/.test((r("background") ?? "").split(/,(?![^(]*\))/).at(-1).trim()) ? colorIn((r("background") ?? "").split(/,(?![^(]*\))/).at(-1)) : ""); if (p === "background-image") return (r("background") ?? "").split(/,(?![^(]*\))/).filter(x => /gradient|url/.test(x)).join(", ").replace(/\s+/g, " ").trim() || "none";
    if (p === "color") { for (let e = el; e?.nodeType === 1; e = e.parentNode) { const v = own(e, e === el ? pseudo : "").color; if (v) return solve(e, v); } return "#000000"; } if (p === "opacity") return r(p) ?? "1"; if (p === "animation-name") return (r("animation") ?? "none").split(" ")[0]; if (p === "animation-timing-function") return r(p) ?? /(step-end|steps\([^)]*\)|ease[\w-]*|linear|cubic-bezier\([^)]*\))/.exec(r("animation") ?? "")?.[1] ?? "ease"; if (p === "transform") return pseudo && /rotate/.test(r("transform") ?? "") ? "matrix(0.913, -0.406, 0.406, 0.913, 0, 0)" : r(p) ?? "none"; if (p === "width" && pseudo) return `${(el.offsetWidth || 38) + 8}px`; return r(p) ?? ""; };
  return (el, pseudo) => { const ps = String(pseudo ?? "").replace(/:/g, ""); return new Proxy({}, { get: (t, k) => (k === "getPropertyValue" ? n => get(el, ps, n) : typeof k === "string" ? get(el, ps, k) : undefined) }); };
}

/** DSN=3000: a stand-in for Dice So Nice, as its ThrowPipeline.js and Dice3D.js do it (6.4.6, 7.1.0): one throw after another, each this long; diceSoNiceRollStart for
 *  each throw, diceSoNiceRollComplete only for a message's; the wait answers at once for a message that isn't being thrown. */
function dice3d(K, ms) {
  let line = Promise.resolve(); const had = new WeakMap(), count = m => m.rolls?.length ?? 0;
  const show = (roll, user, sync, users, blind, id = null) => (line = line.then(async () => { Hooks.callAll("diceSoNiceRollStart", id, { roll }); await new Promise(r => setTimeout(r, ms)); return true; }));
  game.dice3d = { isEnabled: () => true, showForRoll: show, waitFor3DAnimationByMessageID: async id => { await null; const m = game.messages.get(id); if (!m?._dice3danimating) return true; return new Promise(r => { const k = Hooks.on("diceSoNiceRollComplete", x => { if (x === id) { Hooks.off("diceSoNiceRollComplete", k); r(true); } }); }); } };
  const thrown = m => { const n = count(m); if (n <= (had.get(m) ?? 0)) return; had.set(m, n); m._dice3danimating = (m._dice3danimating ?? 0) + 1; show(m.rolls.at(-1), null, false, null, false, m.id).then(() => { if (!--m._dice3danimating) delete m._dice3danimating; Hooks.callAll("diceSoNiceRollComplete", m.id, []); }); };
  Hooks.on("createChatMessage", thrown); Hooks.on("updateChatMessage", thrown);
}
