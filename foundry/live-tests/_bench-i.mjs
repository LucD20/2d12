// What group I's recipes need on the bench (smoke.mjs) and _bench.mjs hasn't got: Foundry's own interface. recipes-i.mjs loads it only there; it is not in dist.
// A STAND-IN: the ids and classes are the ones core.css, look-classic.css (section 37) and coreui.mjs aim at, drawn as gallery/looks/core.mjs draws them; the paint
// under ours is gallery/looks/core-foundry.css. It shows that the recipes read what they say they read and that a wrong color turns them red. It says nothing of V14's page.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { engine } from "./_bench-page.mjs";
const SYS = new URL("../twod12/", import.meta.url).pathname, U = foundry.utils;
let dressed = false;

/* ---------------------------------------------------------------- the cascade: Foundry's sheet under ours, and a background or a border said by one variable */
const top = (s, sep) => { const out = []; let d = 0, a = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === "(" || c === "[") d++; else if (c === ")" || c === "]") d--; else if (c === sep && !d) { out.push(s.slice(a, i).trim()); a = i + 1; } } out.push(s.slice(a).trim()); return out.filter(Boolean); };
/** Foundry's sheet sits in lower layers: here each of its selectors counts nothing, so that every rule of ours wins over it. */
function low(css) {
  let s = css.replace(/\/\*[\s\S]*?\*\//g, ""), out = "";
  for (let at; (at = s.search(/@layer\s+\w+\s*\{/)) >= 0;) { let i = s.indexOf("{", at), d = 0, j = i; for (; j < s.length; j++) { if (s[j] === "{") d++; else if (s[j] === "}" && !--d) break; } out += s.slice(i + 1, j); s = s.slice(j + 1); }
  return (out + s).replace(/([^{}]+)\{([^{}]*)\}/g, (m, sel, body) => `${top(sel, ",").map(x => { const p = /::?(before|after)$/.exec(x); return p ? `:where(${x.slice(0, p.index) || "*"})::${p[1]}` : `:where(${x})`; }).join(", ")} {${body}}\n`);
}
/** The shorthand kept whole beside its parts, so that paint() below can read it once its variables are known. */
const keepWhole = css => css.replace(/(^|[;{\s])(background(?:-color|-image)?)\s*:\s*([^;{}]+)/g, (m, a, p, v) => `${a}${p}: ${v}; --lt-${{ background: "bg", "background-color": "bc", "background-image": "bi" }[p]}: ${v}`);
function cascade() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "2d12-core-ui-")), styles = JSON.parse(fs.readFileSync(`${SYS}system.json`, "utf8")).styles, names = styles.map((f, i) => `${i + 1}.css`);
  fs.writeFileSync(path.join(dir, "0.css"), keepWhole(low(fs.readFileSync(new URL("../gallery/looks/core-foundry.css", import.meta.url), "utf8") + MORE)));
  styles.forEach((f, i) => fs.writeFileSync(path.join(dir, names[i]), keepWhole(fs.readFileSync(SYS + f, "utf8").replace(/\/\*[\s\S]*?\*\//g, ""))));
  fs.writeFileSync(path.join(dir, "system.json"), JSON.stringify({ styles: ["0.css", ...names] }));
  const C = engine(dir); for (const f of ["0.css", ...names, "system.json"]) fs.unlinkSync(path.join(dir, f)); fs.rmdirSync(dir); return C;
}
const MORE = `
  .chat-message.whisper .whisper-to { color: #4b4a44; }
  input:is([type="checkbox"], [type="radio"]) { border: 0; background: none; }
  /* what Lucas's V14.368 said of itself (the report of 2027-01-01): a box is the letter U+f0c8, solid in the dark and an outline in the light; a slider's thumb, the pickers, a table's
     head and the journal's window have colors of their own, and the journal's head no line */
  input:is([type="checkbox"], [type="radio"])::before { content: "\uf0c8"; font-weight: 700; color: var(--checkbox-background-color, #302831); }
  .theme-light input:is([type="checkbox"], [type="radio"])::before { font-weight: 400; }
  input[type="range"] { --range-thumb-background-color: rgba(11, 10, 19, 0.9); }
  file-picker, color-picker { background: #302831; }
  thead { border-bottom: 1px solid #302831; }
  .journal-sheet.theme-dark { background-color: rgba(11, 10, 19, 0.9); }
  .journal-entry-page { background-color: var(--background); }
  .journal-sidebar .page-title { color: #f7f3e8; }   /* in both schemes (the report of 2027-01-02) */
  .journal-sheet > .window-header { border-bottom-width: 0; }
  input[type="checkbox"]:checked::after { content: "v"; color: var(--checkbox-checked-color, #ee9b3a); }
  .faded-ui, #scene-controls .ui-control, #sidebar-tabs .ui-control, #players > * { opacity: 0.25; }
  #scene-navigation:not(.expanded) #scene-navigation-inactive { display: none; }
  .tab.off { color: #302831; }
  #chat-message { border: 0; }
  #sidebar-content { border-left: 1px solid #302831; }
  #context-menu .context-item:hover { color: var(--hover-text-color); background: var(--hover-entry-background); border-color: var(--hover-entry-border); }
  nav.tabs [data-tab]:hover { color: #fff; }
  table { border: 0; }
`;
const nums = c => c && `rgba(${c.map((x, i) => (i < 3 ? Math.round(x) : +x.toFixed(4))).join(", ")})`;
function rgb(s) {
  s = String(s ?? "").trim(); if (!s || s === "none" || s === "transparent") return [0, 0, 0, 0];
  let m = /^#([\da-f]{3,8})$/i.exec(s); if (m) { const h = m[1].length < 6 ? [...m[1]].map(x => x + x).join("") : m[1]; return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).concat(h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1); }
  m = /^rgba?\(([^)]*)\)$/i.exec(s); if (m) { const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; }
  m = /^color-mix\(\s*in srgb\s*,([\s\S]*)\)$/i.exec(s); if (m) { const [a, b] = top(m[1], ",").map(x => { const p = /\s([\d.]+)%$/.exec(x); return { c: rgb(p ? x.slice(0, p.index) : x), p: p ? p[1] / 100 : null }; }), k = a.p ?? 1 - (b.p ?? 0.5), q = 1 - k, al = a.c[3] * k + b.c[3] * q; return al ? [0, 1, 2].map(i => (a.c[i] * a.c[3] * k + b.c[i] * b.c[3] * q) / al).concat(al) : [0, 0, 0, 0]; }
  return null;
}
/** The engine forgets what it worked out after 8 ms, and a whole sheet read twice takes longer: for the length of one piece of synchronous code (where a recipe reads, it changes nothing) its clock stands still. */
let tick = 0, stamp = 1e7; const clock = performance.now;
function held(f) { if (!tick) { stamp += 10; tick = 1; setImmediate(() => { tick = 0; }); } const was = performance.now; performance.now = () => stamp; try { return f(); } finally { performance.now = was === undefined ? clock : was; } }
const later = (a, b) => { if (!a) return false; if (!b) return true; for (let i = 0; i < a.w.length; i++) if (a.w[i] !== b.w[i]) return a.w[i] > b.w[i]; return true; };
/** The engine reads the sheets once: a <style> put in the page while a part runs counts here for the one thing the recipes ask of it that the bench can show, a full opacity. */
const fullOf = el => [...document.head.querySelectorAll("style")].some(s => [...s.textContent.matchAll(/([^{}]+)\{[^{}]*opacity:\s*1\s*!important/g)].some(m => el.matches(m[1].trim())));
function stylesOf(C, was) {
  const SIDES = { "border-top-color": 0, "border-right-color": 1, "border-bottom-color": 2, "border-left-color": 3 }, dash = k => k.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`);
  return (el, pseudo = null) => {
    if (el?.nodeType !== 1 || el.closest("#lt-panel, #twod12-rollanim-layer, .twod12-trig-feed")) return was(el, pseudo);
    const base = held(() => C.get(el, pseudo)), pe = String(pseudo ?? "").replace(/^::?/, ""), get = n => {
      if (n === "background-color" || n === "background-image") {
        if (["background", "background-color", "background-image"].some(k => el.styleMap?.has?.(k))) return base.getPropertyValue(n);
        base.color; const sh = C.why(el, "--lt-bg", pe), one = C.why(el, n === "background-color" ? "--lt-bc" : "--lt-bi", pe); if (!sh && !one) return base.getPropertyValue(n);
        const say = k => base.getPropertyValue(k); if (later(one, sh)) return n === "background-color" ? nums(rgb(say("--lt-bc"))) ?? base.getPropertyValue(n) : say("--lt-bi") || "none";
        const layers = top(say("--lt-bg"), ","), bits = layers.map(l => top(l, " ")), img = bits.flat().filter(x => /^(?:url|[\w-]*gradient)\(/.test(x)); if (n === "background-image") return img.join(", ") || "none";
        return nums(rgb((bits.at(-1) ?? []).find(x => /^(?:#|rgb|color-mix|transparent$)/.test(x)) ?? "")) ?? "rgba(0, 0, 0, 0)";
      }
      if (n === "opacity" && fullOf(el)) return "1";
      if (n in SIDES) { const w = C.why(el, n, pe), v = /^var\((--[\w-]+)\)$/.exec(w?.v ?? ""); if (v) { const l = top(base.getPropertyValue(v[1]), " "); if (l.length > 1) { const c = rgb(l[SIDES[n]] ?? l[SIDES[n] - 2] ?? l[0]); if (c) return nums(c); } } }
      return base.getPropertyValue(n);
    };
    return new Proxy({}, { get: (t, k) => (k === "getPropertyValue" ? n => held(() => get(n)) : typeof k !== "string" ? undefined : held(() => get(dash(k)))) });
  };
}

/* ---------------------------------------------------------------- the page */
const ctl = (icon, on, more = "") => `<li><button type="button" class="control ui-control icon fa-solid ${icon} ${more}" aria-pressed="${on}"></button></li>`;
const scheme = k => game.settings.get("core", "uiConfig")?.colorScheme?.[k] || "dark";
function page() {
  const $ = id => document.getElementById(id), log = document.querySelector(".chat-log"), make = (tag, id, html = "", cls = "") => { const e = $(id) ?? document.createElement(tag); e.id = id; e.innerHTML = html; if (cls) e.className = cls; return e; };
  // what the system's own code holds in the scene controls stays
  $("scene-controls").insertAdjacentHTML("beforeend", `<menu id="scene-controls-layers">${ctl("fa-user", true, "layer")}${ctl("fa-map", false, "layer")}</menu><menu id="scene-controls-tools">${ctl("fa-expand", true, "tool")}${ctl("fa-ruler", false, "tool")}</menu>`);
  document.body.append(make("nav", "scene-navigation", `<menu id="scene-navigation-active"><li class="scene ui-control"><span class="scene-name">The Old Road</span></li></menu><menu id="scene-navigation-inactive"><li class="scene ui-control view"><span class="scene-name">Live tests</span><ul class="scene-players"><li class="scene-player" style="background-color: rgb(204, 102, 51)">L</li></ul></li></menu>`));
  // the tests' scene is viewed, not active: it is in the part of the list that is folded
  const nav = $("scene-navigation"); ui.nav = { get expanded() { return nav.classList.contains("expanded"); }, toggleExpanded(on = !this.expanded) { nav.classList.toggle("expanded", on); } };
  make("aside", "players", `<div id="players-active"><ol class="players-list"><li class="player"><span class="player-active" style="background-color: rgb(204, 102, 51)"></span><span class="player-name">Lucas [GM]</span></li></ol></div>`);
  make("aside", "hotbar", `<menu id="action-bar">${[1, 2, 3].map(n => `<li class="slot" data-slot="${n}"><span class="key">${n}</span></li>`).join("")}</menu>`);
  const side = $("sidebar"), tab = (k, i) => `<li><button type="button" class="ui-control plain icon fa-solid ${i}" data-action="tab" data-tab="${k}" aria-pressed="false"></button></li>`;
  side.insertAdjacentHTML("afterbegin", `<nav id="sidebar-tabs"><menu>${tab("chat", "fa-comments")}${tab("combat", "fa-swords")}${tab("actors", "fa-users")}</menu></nav><div id="sidebar-content" class="flexcol"><section id="chat" class="tab sidebar-tab chat-sidebar"><form class="chat-form"><div class="chat-controls"></div>
    <prose-mirror id="chat-message" class="chat-input editor prosemirror active"><div class="menu-container"><menu class="editor-menu"><li class="text"><button type="button" class="pm-dropdown format"><span>Format</span></button></li><li class="text"><button type="button"><i class="fa-solid fa-image"></i></button></li></menu></div>
    <div class="editor-container"><p>Enter message</p></div></prose-mirror></form></section><section id="actors" class="tab sidebar-tab directory"><ol class="directory-list"></ol></section></div>`);
  $("chat").prepend(log);
  for (const id of ["scene-controls", "scene-navigation", "players", "hotbar", "sidebar-tabs"]) $(id).classList.add("faded-ui");
  // the HUD holds the macros (the default), and is drawn again once, a moment after the hotbar was let out: hud.mjs placeHotbar hides it anew
  const c = document.body.classList, take = c.remove, dock = "twod12-hot-docked"; let turns = 0; c.add(dock); c.remove = function (...k) { const had = c.contains(dock); take.apply(c, k); if (had && k.includes(dock) && turns++ % 2 === 0) requestAnimationFrame(() => c.add(dock)); };
  // the lists, the tabs, the closed sidebar
  const S = ui.sidebar, show = () => { const k = S.tabGroups.primary, c = $("sidebar-content"); c.className = `flexcol active-${k}${S.expanded ? " expanded" : ""}`; for (const b of side.querySelectorAll("#sidebar-tabs [data-tab]")) b.setAttribute("aria-pressed", String(b.dataset.tab === k)); for (const s of ["chat", "actors"]) $(s).classList.toggle("active", s === k); for (const s of [$("chat"), $("actors")]) s.hidden = !S.expanded || s.id !== k; };
  const ct = S.changeTab, te = S.toggleExpanded; S.changeTab = function (...a) { ct.apply(this, a); show(); }; S.toggleExpanded = function (...a) { te.apply(this, a); show(); }; show();
  const list = document.querySelector("#actors .directory-list"), names = () => { list.innerHTML = [...game.actors.values()].map(a => `<li class="directory-item entry document actor" data-entry-id="${a.id}"><a class="entry-name">${a.name}</a></li>`).join(""); };
  for (const h of ["createActor", "deleteActor"]) Hooks.on(h, () => setTimeout(names, 0)); names();
  $("actors").addEventListener("contextmenu", ev => { if (!ev.target.closest("[data-entry-id]")) return; $("context-menu")?.remove(); const n = document.createElement("nav"); n.id = "context-menu"; n.className = `themed theme-${scheme("interface")}`; n.innerHTML = `<menu class="context-items">${["View Character Art", "Configure Ownership", "Duplicate", "Delete"].map(x => `<li class="context-item"><i class="fa-solid fa-eye"></i><span>${x}</span></li>`).join("")}</menu>`; document.body.append(n); ui.context = { async close() { n.remove(); ui.context = null; } }; });
}
/** The chat: its own reading of a typed line, and a message drawn light, a whisper and a roll as Foundry marks them. */
function chat() {
  ui.chat = Object.assign(ui.chat ?? {}, { async processMessage(s) {
    const w = /^\/w\s+(\S+)\s+([\s\S]+)$/.exec(s), r = /^\/r\s+(.+)$/.exec(s);
    return ChatMessage.create(w ? { content: w[2], whisper: [game.user.id], flags: { bench: { kind: "whisper" } } } : r ? { content: `<div class="dice-roll"><div class="dice-result"><div class="dice-formula">${r[1]}</div><h4 class="dice-total">17</h4></div></div>`, flags: { bench: { kind: "roll" } } } : { content: s });
  } });
  const call = Hooks.callAll; Hooks.callAll = function (n, m, li, ...a) { if (n === "renderChatMessageHTML" && li?.classList) { li.classList.add("themed", "theme-light"); if (m.flags?.bench?.kind === "whisper") { li.classList.add("whisper"); li.querySelector(".message-header")?.insertAdjacentHTML("beforeend", '<span class="whisper-to">To: Lucas</span>'); } } return call.call(this, n, m, li, ...a); };
}
const group = (label, field, hint = "") => `<div class="form-group"><label>${label}</label><div class="form-fields">${field}</div>${hint ? `<p class="hint">${hint}</p>` : ""}</div>`;
function windows() {
  const App = foundry.applications.api.ApplicationV2, mark = app => { app.element.classList.add("themed", `theme-${scheme("applications")}`); app.element.classList.remove(`theme-${scheme("applications") === "dark" ? "light" : "dark"}`); app.element.querySelector('[data-action="close"]')?.classList.add("header-control", "icon"); };
  const win = (o, html) => class extends App { constructor() { super(o); } async _renderHTML() { const d = document.createElement("div"); d.innerHTML = html(this); return d; } _onFirstRender() { mark(this); Hooks.callAll("renderApplicationV2", this, this.element, {}, {}); } };
  const Settings = win({ id: "settings-config", classes: ["settings-config", "sheet"], window: { title: "Configure Settings" } }, () => `<aside class="sidebar"><nav class="tabs vertical">${[["core", "Core", 1], ["system", "2d12 System"], ["quick-insert", "Quick Insert"]].map(([k, n, on]) => `<button type="button" data-action="tab" data-tab="${k}" class="${on ? "active" : ""}"><span>${n}</span></button>`).join("")}</nav>
    <button type="button" class="reset">Reset Defaults</button></aside><section>${group("Language", "<select><option>English</option></select>", "The language of the interface.")}
    ${group("Chat Bubbles", '<input type="checkbox" checked>')}${group("Pan to Speaker", '<input type="checkbox">')}${group("Maximum Framerate", '<input type="range" value="50">')}${group("Address", '<input type="text" disabled style="color: rgb(48, 40, 49)" value="https://">')}${group("Port", '<input type="text" readonly style="color: rgb(48, 40, 49)" value="30000">')}
    <div class="tab" data-tab="hidden"><input type="text" style="color: rgb(48, 40, 49)" value="On another tab"></div></section><footer class="form-footer"><button type="submit">Save Changes</button></footer>`);
  game.settings.sheet = new Settings();
  const Scene1 = win({ id: "scene-config", classes: ["scene-config", "sheet"], window: { title: "Configure Scene" } }, () => `<nav class="tabs sheet-tabs"><button type="button" data-tab="basics" class="active">Basics</button><button type="button" data-tab="grid">Grid</button><button type="button" data-tab="lighting">Lighting</button></nav><fieldset><legend>Details</legend>${group("Scene Name", '<input type="text" value="Ruined Chapel">')}${group("Background Image", '<file-picker name="bg"><input type="text" value="chapel.webp"></file-picker>')}${group("Darkness", '<input type="range" style="--range-fill-color: linear-gradient(#000, #fff)" value="0">')}</fieldset><footer class="form-footer"><button type="submit">Save Changes</button></footer>`);
  const sheetOf = Object.getPrototypeOf(canvas.scene); const s = new Scene1(); try { Object.defineProperty(sheetOf === Object.prototype ? canvas.scene : sheetOf, "sheet", { configurable: true, get: () => s }); } catch (e) { canvas.scene.sheet = s; }
  // a world journal entry of the tests'
  globalThis.JournalEntry = class { static async create(d) {
    const p = { documentName: "JournalEntry", name: d.name, flags: {}, updateSource: ch => U.mergeObject(d, ch) }; if (Hooks.call("preCreateJournalEntry", p, d, {}, game.user.id) === false) return null;
    const e = Object.assign(new JournalEntry(), { documentName: "JournalEntry", id: U.randomID(), name: d.name, flags: d.flags ?? {}, pages: d.pages }); e.uuid = `JournalEntry.${e.id}`; game.journal.set(e.id, e);
    const J = win({ id: `journal-${e.id}`, classes: ["journal-sheet", "journal-entry", "sheet"], window: { title: d.name } }, () => `<aside class="sidebar journal-sidebar"><ol class="toc"><li class="page active"><a class="page-title">${d.pages[0].name}</a></li></ol></aside><article class="journal-entry-page text"><section class="journal-page-content"><h1>${d.pages[0].name}</h1>${d.pages[0].text.content}</section></article>`); e.sheet = new J();
    e.delete = async () => { game.journal.delete(e.id); return e; }; Hooks.callAll("createJournalEntry", e, {}, game.user.id); return e; } };
  game.journal ??= new Map();
}
export async function dress() {
  if (dressed) return; dressed = true; globalThis.CSS ??= {}; CSS.supports ??= (p, v) => (p === "color" ? !!rgb(v) : true);
  const C = cascade(); globalThis.getComputedStyle = stylesOf(C, globalThis.getComputedStyle); page(); chat(); windows();
}
