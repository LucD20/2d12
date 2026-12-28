// Shared by group A's tests (sheets, cards, editors, typed messages): a small page and a small Handlebars, so the system's own windows can be drawn and
// pressed without Foundry. The page is NOT a browser: no layout, no styles, no sizes. What stands in for Foundry here, and only this:
//   page()          document, elements parsed from HTML, selectors, events that capture and bubble (installed as globalThis.document)
//   hbs(text, ctx)  Handlebars' own words (if, unless, each, with, inline, partials) and Foundry's helpers the two templates use
//   Sheet           ApplicationV2 / DocumentSheetV2: render() = _prepareContext, the template of PARTS.main, _onRender; a click on [data-action] runs the
//                   class's own DEFAULT_OPTIONS.actions; a changed field with a name saves the form (submitOnChange); a read-only sheet's fields are disabled
//   windows()       ApplicationV2's own drawing (_renderHTML, _replaceHTML, _onFirstRender, close): the roll window, the pick windows, Create Button
//   world()         all of it, with the system started by its own module/twod12.mjs (its init, setup and ready hooks), so every hook is registered by the
//                   system in its own order: { K, open(document, { editable }), chat(message), hud(actor), sent, hear(data) }
import { src } from "./_kit.mjs";
import { table } from "./_b-table.mjs";

// ---------- the page
const VOID = new Set("area base br col embed hr img input link meta param source track wbr".split(" ")), RAW = new Set(["script", "style", "textarea", "title"]);
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0", mdash: "\u2014", ndash: "\u2013", middot: "\u00b7", hellip: "\u2026", times: "\u00d7", minus: "\u2212", check: "\u2713", laquo: "\u00ab", raquo: "\u00bb", rarr: "\u2192", larr: "\u2190" };
const decode = s => String(s).replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, k) => (k[0] === "#" ? String.fromCodePoint(/^#x/i.test(k) ? parseInt(k.slice(2), 16) : Number(k.slice(1))) : ENT[k] ?? m));
const escT = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), escA = s => escT(s).replace(/"/g, "&quot;");
const camel = k => k.replace(/-(\w)/g, (m, c) => c.toUpperCase()), dash = k => k.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`);

class N {
  constructor(type) { this.nodeType = type; this.parentNode = null; this.childNodes = []; }
  get parentElement() { return this.parentNode?.nodeType === 1 ? this.parentNode : null; }
  get ownerDocument() { return globalThis.document; }
  get nextSibling() { const l = this.parentNode?.childNodes ?? []; return l[l.indexOf(this) + 1] ?? null; }
  get previousSibling() { const l = this.parentNode?.childNodes ?? []; return l[l.indexOf(this) - 1] ?? null; }
  get isConnected() { let x = this; while (x.parentNode) x = x.parentNode; return x === globalThis.document?.documentElement; }
  remove() { const l = this.parentNode?.childNodes, i = l ? l.indexOf(this) : -1; if (i >= 0) l.splice(i, 1); this.parentNode = null; }
  _at(i, list) { for (const x of list.flatMap(n => (n?.nodeType === 11 ? [...n.childNodes] : [n]))) { const n = x?.nodeType ? x : text(x); const at = n.parentNode === this ? this.childNodes.indexOf(n) : -1; n.remove(); if (at >= 0 && at < i) i--; this.childNodes.splice(i++, 0, n); n.parentNode = this; } }
  before(...n) { this.parentNode?._at(this.parentNode.childNodes.indexOf(this), n); }
  after(...n) { this.parentNode?._at(this.parentNode.childNodes.indexOf(this) + 1, n); }
  replaceWith(...n) { const p = this.parentNode; if (!p) return; const i = p.childNodes.indexOf(this); this.remove(); p._at(i, n); }
  contains(n) { for (let x = n; x; x = x.parentNode) if (x === this) return true; return false; }
}
class T extends N { constructor(t, type = 3) { super(type); this.data = String(t); } get textContent() { return this.nodeType === 8 ? "" : this.data; } set textContent(v) { this.data = String(v); } get nodeValue() { return this.data; } get nodeName() { return this.nodeType === 8 ? "#comment" : "#text"; } get outerHTML() { return this.nodeType === 8 ? `<!--${this.data}-->` : escT(this.data); } cloneNode() { return new T(this.data, this.nodeType); } }
const text = t => new T(t);
const bool = k => ({ get() { return this.hasAttribute(k); }, set(v) { this.toggleAttribute(k, !!v); } }), str = k => ({ get() { return this.getAttribute(k) ?? ""; }, set(v) { this.setAttribute(k, v); } });

export class Elem extends N {
  constructor(tag) {
    super(1); this.localName = tag.toLowerCase(); this.tagName = this.nodeName = tag.toUpperCase(); this._a = new Map(); this._ev = []; this.scrollTop = 0; this.scrollLeft = 0;
    const el = this;
    this.dataset = new Proxy({}, { get: (t, k) => (typeof k === "string" ? el._a.get(`data-${dash(k)}`) : undefined), set: (t, k, v) => { el.setAttribute(`data-${dash(k)}`, v); return true; }, has: (t, k) => el._a.has(`data-${dash(String(k))}`), deleteProperty: (t, k) => { el._a.delete(`data-${dash(k)}`); return true; },
      ownKeys: () => [...el._a.keys()].filter(k => k.startsWith("data-")).map(k => camel(k.slice(5))), getOwnPropertyDescriptor: (t, k) => (el._a.has(`data-${dash(String(k))}`) ? { value: el._a.get(`data-${dash(String(k))}`), enumerable: true, configurable: true, writable: true } : undefined) });
    this.style = { _p: new Map(), setProperty(k, v) { this._p.set(k, String(v)); }, removeProperty(k) { this._p.delete(k); }, getPropertyValue(k) { return this._p.get(k) ?? ""; }, set cssText(v) { el._a.set("style", v); }, get cssText() { return el._a.get("style") ?? ""; } };
    const list = () => (el._a.get("class") ?? "").split(/\s+/).filter(Boolean), put = l => el._a.set("class", [...new Set(l)].join(" "));
    this.classList = { add: (...c) => put([...list(), ...c]), remove: (...c) => put(list().filter(x => !c.includes(x))), contains: c => list().includes(c), toggle: (c, on) => { const has = list().includes(c), to = on ?? !has; put(to ? [...list(), c] : list().filter(x => x !== c)); return to; }, replace: (a, b) => put(list().map(x => (x === a ? b : x))), get length() { return list().length; }, [Symbol.iterator]: () => list()[Symbol.iterator]() };
  }
  getAttribute(k) { return this._a.get(k) ?? null; } setAttribute(k, v) { this._a.set(k, String(v)); } hasAttribute(k) { return this._a.has(k); } removeAttribute(k) { this._a.delete(k); }
  toggleAttribute(k, on) { const to = on ?? !this._a.has(k); if (to) this._a.set(k, ""); else this._a.delete(k); return to; }
  get attributes() { return [...this._a].map(([name, value]) => ({ name, value })); }
  get className() { return this._a.get("class") ?? ""; } set className(v) { this._a.set("class", String(v)); }
  get children() { return this.childNodes.filter(n => n.nodeType === 1); } get childElementCount() { return this.children.length; }
  get firstChild() { return this.childNodes[0] ?? null; } get lastChild() { return this.childNodes.at(-1) ?? null; } get firstElementChild() { return this.children[0] ?? null; } get lastElementChild() { return this.children.at(-1) ?? null; }
  get nextElementSibling() { const l = this.parentNode?.childNodes ?? []; return l.slice(l.indexOf(this) + 1).find(n => n.nodeType === 1) ?? null; }
  get previousElementSibling() { const l = this.parentNode?.childNodes ?? []; return l.slice(0, l.indexOf(this)).reverse().find(n => n.nodeType === 1) ?? null; }
  get textContent() { return this.childNodes.map(n => n.textContent).join(""); } set textContent(v) { this.replaceChildren(...(v === "" || v == null ? [] : [text(v)])); } get innerText() { return this.textContent; } set innerText(v) { this.textContent = v; }
  get innerHTML() { return this.childNodes.map(n => (RAW.has(this.localName) && n.nodeType === 3 && this.localName !== "textarea" ? n.data : n.outerHTML)).join(""); }
  set innerHTML(v) { this.replaceChildren(...parse(v)); delete this._v; }
  get outerHTML() { const a = [...this._a].map(([k, v]) => (v === "" ? ` ${k}` : ` ${k}="${escA(v)}"`)).join(""); return VOID.has(this.localName) ? `<${this.localName}${a}>` : `<${this.localName}${a}>${this.innerHTML}</${this.localName}>`; }
  append(...n) { this._at(this.childNodes.length, n); } prepend(...n) { this._at(0, n); } appendChild(n) { this.append(n); return n; } insertBefore(n, ref) { this._at(ref ? this.childNodes.indexOf(ref) : this.childNodes.length, [n]); return n; } removeChild(n) { n.remove(); return n; }
  replaceChildren(...n) { for (const c of [...this.childNodes]) if (!n.includes(c)) c.remove(); this._at(this.childNodes.length, n); }
  insertAdjacentHTML(w, h) { this.insertAdjacentNodes(w, parse(h)); } insertAdjacentElement(w, e) { this.insertAdjacentNodes(w, [e]); return e; }
  insertAdjacentNodes(w, n) { ({ beforebegin: () => this.before(...n), afterbegin: () => this.prepend(...n), beforeend: () => this.append(...n), afterend: () => this.after(...n) })[w](); }
  cloneNode(deep) { const e = new Elem(this.localName); e._a = new Map(this._a); if (deep) e.append(...this.childNodes.map(c => c.cloneNode(true))); return e; }
  all() { return this.children.flatMap(c => [c, ...c.all()]); }
  querySelectorAll(s) { const f = compile(s); return this.all().filter(e => f(e, this)); } querySelector(s) { const f = compile(s); return this.all().find(e => f(e, this)) ?? null; }
  matches(s) { return compile(s)(this, this); } closest(s) { const f = compile(s); for (let x = this; x?.nodeType === 1; x = x.parentNode) if (f(x, this)) return x; return null; }
  getElementsByClassName(c) { return this.querySelectorAll(`.${c}`); } getElementsByTagName(t) { return this.querySelectorAll(t); }
  addEventListener(n, f, o) { this._ev.push({ n, f, cap: o === true || !!o?.capture, once: !!o?.once }); } removeEventListener(n, f) { this._ev = this._ev.filter(x => !(x.n === n && x.f === f)); }
  dispatchEvent(ev) {
    ev.target ??= this; const path = []; for (let x = this; x; x = x.parentNode) path.push(x);
    const go = (el, cap) => { ev.currentTarget = el; for (const l of [...(el._ev ?? [])]) { if (l.n !== ev.type || l.cap !== cap || ev._now) continue; if (l.once) el._ev = el._ev.filter(x => x !== l); const r = l.f.handleEvent ? l.f.handleEvent(ev) : l.f.call(el, ev); if (r?.then) waits.push(r); } };
    for (const el of [...path].reverse()) if (!ev._stop) go(el, true);
    for (const el of path) { if (ev._stop || (!ev.bubbles && el !== this)) break; go(el, false); const h = el[`on${ev.type}`]; if (h) h.call(el, ev); }
    return !ev.defaultPrevented;
  }
  click() { return fire(this, "click"); } focus() { globalThis.document.activeElement = this; } blur() {} select() {} scrollIntoView() {} setPointerCapture() {} animate() { return { finished: Promise.resolve(), cancel() {} }; }
  setSelectionRange(a, b) { this.selectionStart = a; this.selectionEnd = b; }
  setRangeText(t, a = this.selectionStart ?? 0, b = this.selectionEnd ?? a) { const v = this.value; this.value = v.slice(0, a) + t + v.slice(b); this.selectionStart = this.selectionEnd = a + t.length; }
  getBoundingClientRect() { return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0 }; } get offsetWidth() { return 0; } get offsetHeight() { return 0; } get clientWidth() { return 0; } get clientHeight() { return 0; } get scrollHeight() { return 0; } get scrollWidth() { return 0; } get offsetParent() { return this.parentElement; }
  get options() { return this.querySelectorAll("option"); } get selectedIndex() { return this.options.findIndex(o => o.value === this.value); } get form() { return this.closest("form"); }
  get value() { if (this._v !== undefined) return this._v; if (this.localName === "select") { const o = this.options.find(x => x.hasAttribute("selected")) ?? this.options[0]; return o?.value ?? ""; } if (this.localName === "textarea") return this.textContent; if (this.localName === "option") return this.getAttribute("value") ?? this.textContent.trim(); return this.getAttribute("value") ?? (this.type === "checkbox" ? "on" : ""); }
  set value(v) { this._v = String(v ?? ""); }
  get checked() { return this._c ?? this.hasAttribute("checked"); } set checked(v) { this._c = !!v; }
  get type() { return this.getAttribute("type") ?? (this.localName === "input" ? "text" : this.localName === "button" ? "submit" : ""); } set type(v) { this.setAttribute("type", v); }
}
for (const k of ["disabled", "hidden", "open", "selected", "readOnly", "draggable"]) Object.defineProperty(Elem.prototype, k, bool(k.toLowerCase()));
for (const k of ["id", "name", "src", "href", "title", "placeholder"]) Object.defineProperty(Elem.prototype, k, str(k));

/** HTML as nodes. */
export function parse(html) {
  const root = new Elem("x-root"); let cur = root; const s = String(html ?? ""), re = /<!--([\s\S]*?)-->|<(\/?)([a-zA-Z][\w:-]*)((?:[^<>"']|"[^"]*"|'[^']*')*)>/g; let at = 0, m;
  const put = n => { cur.childNodes.push(n); n.parentNode = cur; };
  while ((m = re.exec(s))) {
    if (m.index > at) put(text(decode(s.slice(at, m.index)))); at = re.lastIndex;
    if (m[1] !== undefined) { put(new T(m[1], 8)); continue; }
    const tag = m[3].toLowerCase();
    if (m[2]) { for (let x = cur; x !== root; x = x.parentNode) if (x.localName === tag) { cur = x.parentNode; break; } continue; }
    const e = new Elem(tag); for (const a of m[4].matchAll(/([^\s=\/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"']+)))?/g)) if (!e._a.has(a[1].toLowerCase())) e._a.set(a[1].toLowerCase(), decode(a[2] ?? a[3] ?? a[4] ?? ""));
    put(e);
    if (VOID.has(tag) || (/\/$/.test(m[4]) && /^(path|circle|rect|line|use|polygon|polyline|ellipse|image|stop|g|svg)$/.test(tag))) continue;
    if (RAW.has(tag)) { const end = s.toLowerCase().indexOf(`</${tag}`, at), t = s.slice(at, end < 0 ? undefined : end); if (t) { const n = text(tag === "textarea" ? decode(t.replace(/^\n/, "")) : t); e.childNodes.push(n); n.parentNode = e; } at = end < 0 ? s.length : s.indexOf(">", end) + 1; re.lastIndex = at; continue; }
    cur = e;
  }
  if (at < s.length) put(text(decode(s.slice(at))));
  const out = [...root.childNodes]; for (const n of out) n.parentNode = null; return out;
}

// selectors: tag, #id, .class, [attr op "v"], :not() :is() :where() :has() :scope :checked :disabled :first-child :last-child :empty, and the four combinators
const cache = new Map();
const splitTop = (s, sep) => { const out = []; let d = 0, q = "", cur = ""; for (const c of s) { if (q) { if (c === q) q = ""; } else if (c === '"' || c === "'") q = c; else if ("([".includes(c)) d++; else if (")]".includes(c)) d--; if (c === sep && !d && !q) { out.push(cur); cur = ""; } else cur += c; } return [...out, cur]; };
function compile(sel) {
  if (cache.has(sel)) return cache.get(sel);
  const alts = splitTop(sel, ",").map(x => chain(x.trim())), f = (e, scope) => alts.some(a => a(e, scope)); cache.set(sel, f); return f;
}
function chain(s) {
  const parts = []; let i = 0, comb = " ";
  while (i < s.length) {
    let d = 0, q = "", j = i; for (; j < s.length; j++) { const c = s[j]; if (q) { if (c === q) q = ""; continue; } if (c === '"' || c === "'") q = c; else if ("([".includes(c)) d++; else if (")]".includes(c)) d--; else if (!d && /[\s>+~]/.test(c)) break; }
    if (j > i) parts.push([comb, simple(s.slice(i, j))]);
    const m = /^\s*([>+~]?)\s*/.exec(s.slice(j)); comb = m[1] || " "; i = j + m[0].length; if (!m[0].length) break;
  }
  const test = (k, e, scope) => { const [c, f] = parts[k]; if (!e || e.nodeType !== 1 || !f(e, scope)) return false; if (!k) return c === ">" ? e.parentNode === scope : true;
    if (c === ">") return test(k - 1, e.parentNode, scope); if (c === "+") return test(k - 1, e.previousElementSibling, scope); if (c === "~") { for (let x = e.previousElementSibling; x; x = x.previousElementSibling) if (test(k - 1, x, scope)) return true; return false; }
    for (let x = e.parentNode; x; x = x.parentNode) if (test(k - 1, x, scope)) return true; return false; };
  return (e, scope) => test(parts.length - 1, e, scope);
}
function simple(s) {
  const fs = [], re = /^(\*|[a-zA-Z][\w-]*)|^#([\w-]+)|^\.((?:[\w-]|\\.)+)|^\[\s*([\w-]+)\s*(?:([~|^$*]?=)\s*(?:"([^"]*)"|'([^']*)'|([^\]\s]+)))?\s*\]|^::?([\w-]+)/; let r = s;
  while (r) {
    const m = re.exec(r); if (!m) throw new Error(`the test page can't read the selector "${s}"`); r = r.slice(m[0].length);
    if (m[1]) { if (m[1] !== "*") fs.push(e => e.localName === m[1].toLowerCase()); } else if (m[2]) fs.push(e => e.id === m[2]); else if (m[3]) fs.push(e => e.classList.contains(m[3]));
    else if (m[4]) { const v = m[6] ?? m[7] ?? m[8], k = m[4]; fs.push(e => { const x = e.getAttribute(k); if (x === null) return false; return !m[5] || { "=": x === v, "^=": x.startsWith(v), "$=": x.endsWith(v), "*=": x.includes(v), "~=": x.split(/\s+/).includes(v), "|=": x === v || x.startsWith(`${v}-`) }[m[5]]; }); }
    else { let arg = null; if (r[0] === "(") { let d = 0, j = 0; for (; j < r.length; j++) { if (r[j] === "(") d++; if (r[j] === ")" && !--d) break; } arg = r.slice(1, j); r = r.slice(j + 1); }
      const P = { not: e => !compile(arg)(e, e), is: e => compile(arg)(e, e), where: e => compile(arg)(e, e), has: e => e.querySelectorAll(arg.replace(/^\s*>/, ":scope >")).length > 0, checked: e => e.checked || e.selected, disabled: e => e.disabled, enabled: e => !e.disabled, "first-child": e => !e.previousElementSibling, "last-child": e => !e.nextElementSibling, empty: e => !e.childNodes.length, hover: () => false, focus: () => false, "focus-within": () => false, root: e => !e.parentElement };
      const n = m[9]; if (n === "scope") fs.push((e, scope) => e === scope); else if (P[n]) fs.push(P[n]); else throw new Error(`the test page doesn't know :${n}`); }
  }
  return (e, scope) => fs.every(f => f(e, scope));
}

const waits = [];
/** An event on an element, as the browser sends it; what its listeners started is awaited by settle(). */
export function fire(el, type, o = {}) {
  const ev = { type, bubbles: true, defaultPrevented: false, button: 0, key: "", ctrlKey: false, shiftKey: false, altKey: false, metaKey: false, preventDefault() { this.defaultPrevented = true; }, stopPropagation() { this._stop = true; }, stopImmediatePropagation() { this._stop = this._now = true; }, composedPath() { return [el]; }, ...o };
  if (type === "click" && el.disabled) return ev;   // a disabled control hears no click
  el.dispatchEvent(ev); return ev;
}
export const pause = ms => new Promise(r => setTimeout(r, ms));
/** Waits until every listener's work and every redraw is done (one that waits for an answer, as a roll window's, is left after 0.4 s). */
export async function settle(ms = 20) { do { let t; await Promise.race([Promise.all(waits.splice(0)), new Promise(r => { t = setTimeout(r, 400); })]); clearTimeout(t); await pause(ms); } while (waits.length); }
/** A field gets a value as a person gives it: input, then change. */
export async function type(el, value) { if (!el) throw new Error("no such field"); if (el.type === "checkbox") el.checked = value; else el.value = value; fire(el, "input"); fire(el, "change"); await settle(); }
export async function press(el, o) { if (!el) throw new Error("no such button"); fire(el, "click", o); await settle(); }
export const words = el => (el ? String(typeof el === "string" ? parse(el).map(n => n.textContent).join(" ") : el.textContent).replace(/\s+/g, " ").trim() : "");

export function page() {
  if (globalThis.document?._x) return globalThis.document;
  const html = new Elem("html"), body = new Elem("body"), head = new Elem("head"); html.append(head, body);
  const doc = { _x: true, nodeType: 9, documentElement: html, body, head, activeElement: body, hidden: false, createElement: t => new Elem(t), createElementNS: (n, t) => new Elem(t), createTextNode: text, createDocumentFragment: () => { const f = new Elem("x-frag"); f.nodeType = 11; return f; }, getElementById: id => html.all().find(e => e.id === id) ?? null, querySelector: s => html.querySelector(s), querySelectorAll: s => html.querySelectorAll(s), addEventListener: (...a) => html.addEventListener(...a), removeEventListener: (...a) => html.removeEventListener(...a), elementFromPoint: () => null, createRange: () => ({ selectNodeContents() {}, setStart() {}, setEnd() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }) }), execCommand: () => false, createTreeWalker: root => { const l = [root, ...root.all()].flatMap(e => e.childNodes.filter(n => n.nodeType === 3)); let i = -1; return { get currentNode() { return l[i] ?? root; }, nextNode: () => l[++i] ?? null }; }, fonts: { ready: Promise.resolve() } };
  globalThis.document = doc; globalThis.HTMLElement = Elem; globalThis.Element = Elem; globalThis.Node = N; globalThis.HTMLInputElement = Elem;
  globalThis.Event = class { constructor(t, o = {}) { Object.assign(this, { type: t, bubbles: false, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, stopPropagation() { this._stop = true; }, stopImmediatePropagation() { this._stop = this._now = true; } }, o); } }; globalThis.CustomEvent = globalThis.Event; globalThis.MouseEvent = globalThis.Event; globalThis.KeyboardEvent = globalThis.Event;
  globalThis.getComputedStyle = e => ({ getPropertyValue: k => e?.style?.getPropertyValue?.(k) ?? "", display: "", position: "" }); globalThis.ResizeObserver = class { observe() {} disconnect() {} unobserve() {} }; globalThis.MutationObserver = class { observe() {} disconnect() {} takeRecords() { return []; } }; globalThis.IntersectionObserver = globalThis.ResizeObserver;
  globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, addListener() {} }); globalThis.innerWidth ??= 1600; globalThis.innerHeight ??= 900; globalThis.CSS ??= { escape: s => String(s) };
  globalThis.DOMParser = class { parseFromString(h) { const b = new Elem("body"); b.append(...parse(h)); return { body: b, documentElement: b, querySelector: s => b.querySelector(s), querySelectorAll: s => b.querySelectorAll(s) }; } };
  return doc;
}

// ---------- Handlebars, enough for templates/*.hbs
const toks = s => { const out = []; let m; const re = /'[^']*'|"[^"]*"|\(|\)|[^\s()"'=]+=|[^\s()]+/g; while ((m = re.exec(s))) out.push(m[0]); return out; };
function expr(tk) {   // [name, args, hash]
  const args = [], hash = {}; let key = null;
  while (tk.length && tk[0] !== ")") { const t = tk.shift(); let v; if (t === "(") { v = expr(tk); tk.shift(); } else if (/^[^"'].*=$/.test(t)) { key = t.slice(0, -1); continue; } else v = t; if (key) { hash[key] = v; key = null; } else args.push(v); }
  return { h: args[0], args: args.slice(1), hash };
}
function parseHbs(t) {
  const re = /\{\{!--[\s\S]*?--\}\}|\{\{![\s\S]*?\}\}|\{\{\{([\s\S]*?)\}\}\}|\{\{(~?)([\s\S]*?)(~?)\}\}/g, root = { b: [] }, st = [root]; let at = 0, m, trim = false;
  const add = x => { const n = st.at(-1); (n.inElse ? n.e : n.b).push(x); };
  while ((m = re.exec(t))) {
    let s = t.slice(at, m.index); if (trim) s = s.trimStart(); if (m[2]) s = s.trimEnd(); trim = !!m[4]; if (s) add(s); at = re.lastIndex;
    if (m[0].startsWith("{{!")) continue;
    const raw = m[1] !== undefined, w = (m[1] ?? m[3]).trim();
    if (w[0] === "/") { let n; do n = st.pop(); while (n.chained); continue; }
    if (w === "else" || w === "^") { const n = st.at(-1); n.inElse = true; n.e = []; continue; }
    if (/^else\s/.test(w)) { const n = st.at(-1); n.inElse = true; n.e = []; const x = { ...expr(toks(w.slice(5))), b: [], k: "block", chained: true }; n.e.push(x); st.push(x); continue; }
    if (w[0] === "#") { const inl = /^#\*inline\s+"([^"]+)"/.exec(w), x = inl ? { k: "inline", name: inl[1], b: [] } : { ...expr(toks(w.slice(1))), k: "block", b: [] }; add(x); st.push(x); continue; }
    if (w[0] === ">") { add({ ...expr(toks(w.slice(1).trim())), k: "partial" }); continue; }
    add({ ...expr(toks(w)), k: "v", raw });
  }
  const s = t.slice(at); if (s) add(trim ? s.trimStart() : s); return root.b;
}
const truthy = v => (Array.isArray(v) ? v.length > 0 : !!v), entries = v => (Array.isArray(v) ? v.map((x, i) => [i, x]) : v instanceof Map ? [...v] : v?.[Symbol.iterator] && typeof v !== "string" ? [...v].map((x, i) => [i, x]) : Object.entries(v ?? {}));
class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
const HELP = {
  eq: (a, b) => a === b, ne: (a, b) => a !== b, gt: (a, b) => a > b, gte: (a, b) => a >= b, lt: (a, b) => a < b, lte: (a, b) => a <= b, not: a => !a, and: (...a) => a.every(Boolean), or: (...a) => a.some(Boolean), ifThen: (c, a, b) => (c ? a : b), localize: s => s, checked: v => (v ? "checked" : ""), disabled: v => (v ? "disabled" : ""), concat: (...a) => a.join(""),
  selectOptions: (choices, h) => new Safe(`${h.blank !== undefined ? `<option value="">${escT(h.blank)}</option>` : ""}${Object.entries(choices ?? {}).map(([k, v]) => `<option value="${escA(k)}"${String(h.selected ?? "") === k ? " selected" : ""}>${escT(typeof v === "object" ? v.label : v)}</option>`).join("")}`),
  formInput: (field, h) => new Safe(`<div class="form-input" data-field="${escA(h.name ?? "")}">${h.enriched ?? escT(h.value instanceof Set ? [...h.value].join(", ") : h.value ?? "")}</div>`)
};
const ast = new Map();
/** A template drawn with a context. */
export function hbs(t, ctx) {
  if (!ast.has(t)) ast.set(t, parseHbs(t));
  const parts = {}, look = (p, f) => {
    if (typeof p === "object") return call(p, f); if (/^["']/.test(p)) return p.slice(1, -1); if (/^-?\d+(\.\d+)?$/.test(p)) return Number(p); if (p === "true" || p === "false") return p === "true"; if (p === "undefined" || p === "null") return undefined;
    while (p.startsWith("../")) { f = f.up ?? f; p = p.slice(3); } if (p === "..") return (f.up ?? f).c;
    let x; if (p.startsWith("@root")) { x = ctx; p = p.slice(5).replace(/^\./, ""); } else if (p[0] === "@") { const [k, ...r] = p.slice(1).split("."); let g = f; while (g && !(k in (g.d ?? {}))) g = g.up; x = g?.d?.[k]; p = r.join("."); } else x = f.c;
    p = p.replace(/^this\b\.?/, "").replace(/^\.\/?/, ""); return p ? p.split(".").reduce((o, k) => { const v = o?.[k.replace(/^\[|\]$/g, "")]; return typeof v === "function" ? v.call(o) : v; }, x) : x; };
  const call = (n, f) => (HELP[n.h] && (n.args.length || Object.keys(n.hash).length) ? HELP[n.h](...n.args.map(a => look(a, f)), ...(["selectOptions", "formInput"].includes(n.h) ? [Object.fromEntries(Object.entries(n.hash).map(([k, v]) => [k, look(v, f)]))] : [])) : look(n.h, f));
  const draw = (l, f) => l.map(n => {
    if (typeof n === "string") return n; if (n.k === "inline") { parts[n.name] = n.b; return ""; }
    if (n.k === "v") { const v = call(n, f); return v === undefined || v === null || v === false ? "" : n.raw || v instanceof Safe ? String(v) : escA(v).replace(/'/g, "&#x27;"); }
    if (n.k === "partial") { const c = n.args.length ? look(n.args[0], f) : f.c, h = Object.fromEntries(Object.entries(n.hash).map(([k, v]) => [k, look(v, f)])); if (!parts[n.h]) throw new Error(`no partial ${n.h}`); return draw(parts[n.h], { c: Object.keys(h).length ? Object.assign(Object.create(c), h) : c, up: f.up, d: f.d }); }
    const v = n.args.length ? look(n.args[0], f) : undefined;
    if (n.h === "if" || n.h === "unless") return draw((n.h === "if") === truthy(v) ? n.b : n.e ?? [], f);
    if (n.h === "with") return truthy(v) ? draw(n.b, { c: v, up: f }) : draw(n.e ?? [], f);
    if (n.h === "each") { const es = v ? entries(v) : []; return es.length ? es.map(([k, x], i) => draw(n.b, { c: x, up: f, d: { index: i, key: k, first: !i, last: i === es.length - 1 } })).join("") : draw(n.e ?? [], f); }
    throw new Error(`the test's Handlebars has no block ${n.h}`);
  }).join("");
  const all = l => { for (const n of l) if (n?.k === "inline") parts[n.name] = n.b; }; all(ast.get(t));
  return draw(ast.get(t), { c: ctx });
}

// ---------- a document's sheet
const options = C => { const chain = []; for (let k = C; k && k !== Function.prototype; k = Object.getPrototypeOf(k)) if (Object.hasOwn(k, "DEFAULT_OPTIONS")) chain.unshift(k.DEFAULT_OPTIONS); return { actions: Object.assign({}, ...chain.map(o => o.actions ?? {})), classes: chain.flatMap(o => o.classes ?? []), form: Object.assign({}, ...chain.map(o => o.form ?? {})), window: Object.assign({}, ...chain.map(o => o.window ?? {})), position: Object.assign({}, ...chain.map(o => o.position ?? {})) }; };
export class Sheet {
  static DEFAULT_OPTIONS = {}; static PARTS = {}; static cameAs = [];   // the theme classes Foundry's own drawing would have put on a new window
  constructor(o = {}) { this.document = o.document; this.options = { ...options(this.constructor), ...o }; this._editable = o.editable ?? true; this.position = this.options.position; this.window = {}; this.draws = 0; }
  get actor() { return this.document; } get item() { return this.document; } get isEditable() { return this._editable; } get id() { return `sheet-${this.document.id}`; } get title() { return this.document.name; } get rendered() { return !!this.element; }
  async _prepareContext() { return { document: this.document, editable: this.isEditable }; }
  async _preRender() {} _onRender() {} _processFormData(ev, form, fd) { return foundry.utils.expandObject(fd.object); } _prepareSubmitData(ev, form, fd) { return this._processFormData(ev, form, fd); }
  setPosition() {} bringToFront() {} close() { this.element?.remove(); this.element = null; foundry.applications.instances.delete(this.id); }
  render() { const p = (this._job ?? Promise.resolve()).then(() => this._draw()); this._job = p.catch(() => {}); waits.push(p); return p.then(() => this); }
  async _draw() {
    const first = !this.element, ctx = await this._prepareContext({}); await this._preRender(ctx, {});
    if (first) { this.element = new Elem("form"); this.element.className = ["application", "sheet", ...this.options.classes, ...Sheet.cameAs].join(" "); this.element.id = this.id; this.element.innerHTML = '<header class="window-header"></header><section class="window-content"></section>'; document.body.append(this.element); foundry.applications.instances.set(this.id, this);
      this.element.addEventListener("click", ev => { const b = ev.target.closest("[data-action]"), f = b && this.options.actions[b.dataset.action]; if (f && !b.disabled) return (f.handler ?? f).call(this, ev, b); });
      this.element.addEventListener("change", ev => (this.options.form.submitOnChange && this.isEditable && ev.target.name ? this._submit(ev) : undefined)); }
    const wc = this.element.querySelector(".window-content");
    wc.innerHTML = hbs(src(Object.values(this.constructor.PARTS)[0].template.replace(/^systems\/twod12\//, "")), ctx);
    if (!this.isEditable) for (const e of wc.querySelectorAll("input, select, textarea, button")) e.disabled = true;
    this.draws++; this._onRender(ctx, {}); Hooks.callAll("renderApplicationV2", this, this.element, ctx, {});
  }
  async _submit(ev) {
    const o = {}; for (const e of this.element.querySelectorAll("[name]")) { if (e.disabled || !e.name || (e.type === "radio" && !e.checked)) continue; o[e.name] = e.type === "checkbox" ? e.checked : e.type === "number" ? (e.value === "" ? null : Number(e.value)) : e.value; }
    const d = this._prepareSubmitData(ev, this.element, { object: o }, {}); await this.document.update(d);
  }
}
/** The system's sheets on that base. open(doc) draws the document's own sheet class; every update of it (or of its items and effects) draws it again. */
export async function sheets(K) {
  page(); foundry.applications.api.HandlebarsApplicationMixin = C => C; foundry.applications.sheets.ActorSheetV2 = Sheet; foundry.applications.sheets.ItemSheetV2 = Sheet;
  const P = foundry.abstract.TypeDataModel.prototype; if (!Object.getOwnPropertyDescriptor(P, "schema")) Object.defineProperty(P, "schema", { get() { return this.constructor.schema; } });   // a DataModel's schema, which the item sheet reads
  const AS = await K.mod("actor-sheets"), IS = await K.mod("item-sheet"), up = new Map();
  if (AS.CharacterSheet.prototype instanceof Sheet !== true || IS.TwoD12ItemSheet.prototype instanceof Sheet !== true) throw new Error("the sheets were loaded before _x-a.mjs sheets()");
  const redraw = d => { for (let x = d; x; x = x.parent) { const s = up.get(x); if (s?.element) s.render(); } for (const i of d?.items ?? []) up.get(i)?.element && up.get(i).render(); };
  for (const h of ["updateActor", "updateItem", "createItem", "deleteItem", "createActiveEffect", "updateActiveEffect", "deleteActiveEffect"]) Hooks.on(h, redraw);
  const open = async (doc, { editable = true } = {}) => { const C = doc.documentName === "Item" ? IS.TwoD12ItemSheet : doc.type === "npc" ? AS.NpcSheet : AS.CharacterSheet, s = new C({ document: doc, editable }); up.set(doc, s); doc.sheet = s; await s.render(); await settle(); return s; };
  return { AS, IS, open };
}

// ---------- the windows of the system
const shown = new Set();
/** ApplicationV2 as the system uses it: options (position, window), its element with a window-content, the class's own hooks, close(). */
export class AppV2 {
  static DEFAULT_OPTIONS = {};
  constructor(o = {}) { const d = options(this.constructor); this.options = { ...d, ...o }; this.position = { left: 100, top: 100, ...d.position, ...(o.position ?? {}) }; this.element = null; }
  get rendered() { return !!this.element && !this._gone; } get title() { return this.options.window?.title ?? ""; }
  render() { const p = (this._job ?? Promise.resolve()).then(async () => {
    if (this._gone) return this;
    const first = !this.element;
    if (first) { this.element = new Elem("div"); this.element.className = ["application", ...options(this.constructor).classes].join(" "); if (this.options.id ?? this.constructor.DEFAULT_OPTIONS?.id) this.element.id = this.options.id ?? this.constructor.DEFAULT_OPTIONS.id; this.element.innerHTML = '<header class="window-header"></header><section class="window-content"></section>'; document.body.append(this.element); shown.add(this); }
    const html = await this._renderHTML?.({}, {}); this._replaceHTML?.(html, this.element.querySelector(".window-content"), {});
    if (first) this._onFirstRender?.({}, {}); this._onRender?.({}, {}); Hooks.callAll("renderApplicationV2", this, this.element, {}, {});
    return this; }); this._job = p.catch(() => {}); waits.push(p); return p; }
  async close() { this._gone = true; this.element?.remove(); shown.delete(this); this._onClose?.({}); return this; }
  bringToFront() {} setPosition(p = {}) { return Object.assign(this.position, p); } _onFirstRender() {} _onRender() {}
}
export function windows() { foundry.applications.api.ApplicationV2 = AppV2; }
/** The open windows whose root has this selector (or whose class has this name). */
export const openWindows = (what = "") => [...shown].filter(w => !what || w.constructor.name === what || w.element.matches(what));

/** Foundry's enrichHTML, the part the system adds to: its own enrichers (CONFIG.TextEditor.enrichers) run on every text of the HTML. */
async function enrichHTML(html, opts = {}) {
  const box = new Elem("div"); box.innerHTML = String(html ?? "");
  for (const { pattern, enricher } of CONFIG.TextEditor.enrichers) for (const n of [box, ...box.all()].flatMap(e => e.childNodes.filter(c => c.nodeType === 3))) {
    const out = []; let at = 0;
    for (const m of n.data.matchAll(pattern)) { const el = await enricher(m, opts); if (!el) continue; if (m.index > at) out.push(text(n.data.slice(at, m.index))); out.push(el); at = m.index + m[0].length; }
    if (out.length) { if (at < n.data.length) out.push(text(n.data.slice(at))); n.replaceWith(...out); }
  }
  return box.innerHTML;
}

/** The map's drawing, which draws nothing: containers hold their children, every other call is kept (calls) and answers the object itself. */
class Pix { constructor() { this.children = []; this.visible = true; this.alpha = 1; this.width = this.height = 0; const pt = () => ({ x: 0, y: 0, set(x, y) { this.x = x; this.y = y ?? x; }, copyFrom() {} }); this.position = pt(); this.scale = pt(); this.anchor = pt(); this.pivot = pt(); this.style = {};
  return new Proxy(this, { get: (o, k) => (k in o || typeof k === "symbol" || k === "then" ? o[k] : /^(on|off|once|lineStyle|begin|draw|move|line|end|arc|close|clear|bezier|quadratic|stroke|fill|rect|circle|poly|emit|destroy|sort|update|cache|hit|toGlobal|getBounds|getLocalBounds)/i.test(k) ? function (...a) { (o.calls ??= []).push([k, ...a]); return /Bounds/.test(k) ? { x: 0, y: 0, width: 0, height: 0 } : this; } : undefined) }); }
  addChild(...c) { for (const x of c) { this.children.push(x); x.parent = this; } return c[0]; } addChildAt(c) { return this.addChild(c); } removeChild(c) { this.children = this.children.filter(x => x !== c); return c; } removeChildren() { return this.children.splice(0); } }

/** No luck: every d12 rolls 5, then 7, then 5... (never Doubles); every other die its half. A formula's numbers are added. */
let turn = 0;
class XRoll {
  constructor(f) { this.formula = String(f ?? "0"); this.total = 0; this.terms = []; this.dice = []; this._evaluated = false; }
  static create(f) { return new this(f); } static fromTerms(terms) { const r = new this(terms.map(t => t.formula ?? t.operator).join(" ")); r.terms = terms; r.dice = terms.filter(t => t.faces); r.total = terms.reduce((n, t) => n + (Number(t.total) || 0), 0); r._evaluated = true; return r; }
  async evaluate() { for (const m of this.formula.replace(/\s+/g, "").matchAll(/([+-]?)(?:(\d*)d(\d+)[a-z!]*|(\d+))/gi)) { const s = m[1] === "-" ? -1 : 1, N = Number(m[3]), n = N ? Number(m[2]) || 1 : 0, f = N === 12 ? (turn++ % 2 ? 7 : 5) : Math.max(1, Math.floor(N / 2)), t = N ? n * f : Number(m[4]);
      if (N) { const d = { faces: N, number: n, total: s * t, formula: `${n}d${N}`, results: Array.from({ length: n }, () => ({ result: f, active: true })) }; this.dice.push(d); this.terms.push(d); } else this.terms.push({ number: t, total: s * t, formula: String(t) }); this.total += s * t; } this._evaluated = true; return this; }
  async roll() { return this.evaluate(); } async toMessage() { return null; } async render() { return ""; } toJSON() { return { formula: this.formula, total: this.total }; }
}

let made = null;
export async function world() {
  if (made) return made;
  page(); const K = await table(); windows();
  CONFIG.Token.movement ??= { actions: { walk: {} } };
  globalThis.Roll = XRoll; foundry.dice ??= {}; foundry.dice.terms ??= {}; foundry.dice.terms.OperatorTerm = class { constructor(o) { this.operator = o.operator; } };
  globalThis.PIXI = new Proxy({}, { get: (t, k) => (typeof k === "string" && k !== "then" ? Pix : undefined), has: () => true });
  for (const k of ["interface", "stage", "effects", "primary", "controls"]) canvas[k] = Object.assign(new Pix(), canvas[k] ?? {}); canvas.stage.scale.x = 1;
  const { open, AS, IS } = await sheets(K);
  if (!((await K.mod("rollwindow")).RollWindow.prototype instanceof AppV2)) throw new Error("a window's class was loaded before world()");
  CONFIG.TextEditor = { enrichers: [] }; foundry.applications.ux.TextEditor.implementation.enrichHTML = enrichHTML; foundry.applications.ux.TextEditor.enrichHTML = enrichHTML;
  K.MiniMessage.prototype.canUserModify ??= () => true; Object.defineProperty(K.MiniMessage.prototype, "documentName", { get: () => "ChatMessage", configurable: true }); Object.defineProperty(K.MiniMessage.prototype, "alias", { get() { return this.speaker?.alias || this.author?.name; }, configurable: true });
  K.MiniMessage.prototype.setFlag = async function (s, k, v) { return this.update({ [`flags.${s}.${k}`]: v }); };   // Foundry's setFlag is an update, with its hook
  const heard = []; game.socket = { on: (n, f) => heard.push(f), emit: (n, d) => sent.push(d) }; const sent = [];   // sent: what this client sent; hear(data, from): the system's own listeners get it, as another client's would
  game.time.advance = async n => { game.time.worldTime += Number(n) || 0; Hooks.callAll("updateWorldTime", game.time.worldTime, Number(n) || 0, {}, "gm"); await settle(); return game.time.worldTime; };
  // a setting's own onChange runs when it is set, as in Foundry
  const reg = game.settings.register, put = game.settings.set, onChange = new Map();
  game.settings.register = (s, k, o) => { reg(s, k, o); if (o?.onChange) onChange.set(`${s}.${k}`, o.onChange); }; game.settings.set = async (s, k, v) => { const was = game.settings.get(s, k); await put(s, k, v); if (was !== v) onChange.get(`${s}.${k}`)?.(v); return v; };
  // the system started as Foundry starts it; what this page lacks (layers, a file to fetch) is told on the console, and kept quiet
  const warn = console.warn, err = console.error, said = []; console.warn = console.error = (...a) => said.push(a.map(x => x?.message ?? x).join(" "));
  globalThis.Scene.create = async () => null; globalThis.fetch = async () => ({ ok: false, json: async () => ({}), text: async () => "" });
  await K.mod("twod12"); for (const h of ["init", "setup", "ready"]) Hooks.callAll(h);
  await pause(120); console.warn = warn; console.error = err;
  K.MiniActor.prototype.getActiveTokens = function (linked, documents) { return this.token ? [documents ? this.token : this.token.object] : []; };   // Foundry's second argument: the documents
  Object.defineProperty(K.MiniActor.prototype, "sheet", { get() { return (this._sheet ??= new (this.type === "npc" ? AS.NpcSheet : AS.CharacterSheet)({ document: this })); }, set(v) { this._sheet = v; }, configurable: true });
  Object.defineProperty(K.MiniItem.prototype, "sheet", { get() { return (this._sheet ??= new IS.TwoD12ItemSheet({ document: this, editable: !this.pack })); }, set(v) { this._sheet = v; }, configurable: true });
  // Foundry's grid measures a path step by step, each priced by the cost function it is given (the kit's gives the distance alone)
  canvas.grid.measurePath = (pts, { cost: price } = {}) => { let distance = 0, cost = 0, at = canvas.grid.getOffset(pts[0]); for (const p of pts.slice(1)) { const to = canvas.grid.getOffset(p); while (at.i !== to.i || at.j !== to.j) { const next = { i: at.i + Math.sign(to.i - at.i), j: at.j + Math.sign(to.j - at.j) }; distance += 1; cost += price ? price(at, next, 1) : 1; at = next; } } return { distance, cost, spaces: distance }; };
  /** A token dragged to a square, through Foundry's hooks in their order (preMoveToken, the place, moveToken, updateToken). false: refused. */
  const drag = async (doc, col, row) => { const from = { x: doc.x, y: doc.y }, to = { x: col * 100, y: row * 100 }, mv = { id: `m${++moves}`, method: "dragging", origin: from, destination: to, passed: { waypoints: [to], distance: 0, cost: 0 }, pending: { waypoints: [] } }, op = {};
    if (Hooks.call("preMoveToken", doc, mv, op) === false) { await settle(60); return false; } Object.assign(doc, to); Hooks.callAll("moveToken", doc, mv, op); Hooks.callAll("updateToken", doc, to, op, "gm"); await settle(150); return true; }; let moves = 0;
  // Foundry's own chat log: the message's li (templates/sidebar/chat-message.hbs: sender, time, the delete button), its content enriched, then the hook
  const log = new Elem("ol"); log.id = "chat-log"; log.className = "chat-log"; document.body.append(log);
  const draw = async msg => { const li = new Elem("li"); li.className = "chat-message message flexcol"; li.dataset.messageId = msg.id;
    li.innerHTML = `<header class="message-header flexrow"><h4 class="message-sender">${escT(msg.alias)}</h4><span class="message-metadata"><time class="message-timestamp">now</time><a class="message-delete" data-action="deleteMessage"><i class="fa-solid fa-trash"></i></a></span></header><div class="message-content">${await enrichHTML(msg.content, { relativeTo: msg })}</div>`;
    Hooks.callAll("renderChatMessageHTML", msg, li, {}); const old = log.children.find(x => x.dataset.messageId === msg.id); if (old) old.replaceWith(li); else log.append(li); return li; };
  Hooks.on("updateChatMessage", m => { if (log.children.some(x => x.dataset.messageId === m.id)) waits.push(draw(m)); });
  const hud = async actor => {
    const H = await K.mod("hud"); if (!actor.token) K.place(actor, 0, 0);
    canvas.tokens.releaseAll(); actor.token.object.control(); H.renderHud(); await settle(260); return document.getElementById("twod12-hud"); };
  return (made = { K, open, chat: draw, hud, said, drag, sent, hear: async (d, from = "player") => { for (const f of heard) waits.push(Promise.resolve(f(d, from))); await settle(); } });
}
/** An Item dropped on an open sheet (or on a part of it), as a drag from the sidebar or a compendium ends: the sheet's own drop listener. */
export async function dropOn(el, doc) { fire(el, "drop", { dataTransfer: { getData: () => JSON.stringify({ type: "Item", uuid: doc?.uuid }) } }); await settle(150); }
/** The user's targets are exactly these. */
export const target = (...actors) => { for (const t of [...game.user.targets]) t.setTarget(false); for (const a of actors) (a.token?.object ?? a).setTarget(true); };
