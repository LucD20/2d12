// The shared bench of group D's tests (PC rolls, spells and Conditions): the whole system started as Foundry starts it. module/twod12.mjs is loaded and
// its own init, setup and ready hooks run, on _kit.mjs's documents and on a small page (_dom-d.mjs), so a test uses an Action, reads the window or the
// card that the system itself made and presses its buttons with a click that reaches the system's own handlers. What is still not Foundry: no canvas
// drawing, no layout or style, one client, fixed dice (_kit-ash.mjs: every die on ash.face), the order of Foundry's own database.
//   const T = await bench();   T.K (the kit), T.windows() (the open windows), T.win(title), T.press(el or selector, root), T.post(msg) (a message's
//   element, its render hooks run), T.use(actor, item, onWindow), T.end() (End Turn), T.bar() (the question's bar), T.until(ask)
import { openPage, El, Ev, parseHtml } from "./_dom-d.mjs";
import { compile } from "./_hbs-d.mjs";
import { kit, src } from "./_kit.mjs";
import { ashKit } from "./_kit-ash.mjs";
export * from "./_kit.mjs";
export { El, Ev, parseHtml };
export const F = "twod12", pause = ms => new Promise(r => setTimeout(r, ms));
/** Waits (up to ms) until ask() gives something; returns its last answer. */
export async function until(ask, ms = 2500) { const t0 = Date.now(); let r = ask(); while (!r && Date.now() - t0 < ms) { await pause(8); r = ask(); } return r; }

/** Foundry's ApplicationV2, as far as the system's windows use it: the element, the first render, the redraw, the close. */
class App {
  static DEFAULT_OPTIONS = {}; static PARTS = {};
  constructor(o = {}) { let c = this.constructor, chain = []; while (c && c !== App) { if (Object.hasOwn(c, "DEFAULT_OPTIONS")) chain.unshift(c.DEFAULT_OPTIONS); c = Object.getPrototypeOf(c); }
    this.options = [...chain, o].reduce((a, b) => ({ ...a, ...b, window: { ...a.window, ...b?.window }, position: { ...a.position, ...b?.position } }), {}); this.position = { ...this.options.position }; this.rendered = false; this.element = null; this.id = this.options.id ?? `app-${App.n = (App.n ?? 0) + 1}`; }
  get title() { return this.options.window?.title ?? ""; } get window() { return { title: null, content: this.element?.querySelector(".window-content"), close: null }; } get hasFrame() { return true; } get minimized() { return false; }
  async _prepareContext() { return {}; } async _renderHTML() { return ""; } _replaceHTML(r, c) { c.replaceChildren(r); } async _onFirstRender() {} async _onRender() {} _onClose() {}
  setPosition(p) { Object.assign(this.position, p); return this.position; } bringToFront() {} async minimize() {} async maximize() {}
  async render(o = {}) {
    if (this.closed && !o?.force && o !== true) return this;
    const first = !this.element; this.closed = false;
    if (first) { this.element = document.createElement("div"); this.element.className = ["application", ...(this.options.classes ?? [])].join(" "); this.element.id = this.id; this.element.innerHTML = '<header class="window-header"><h1 class="window-title"></h1></header><section class="window-content"></section>'; this.element.querySelector(".window-title").textContent = this.title; }
    const ctx = await this._prepareContext(o), html = await this._renderHTML(ctx, o); if (this.closed) return this;
    this._replaceHTML(html, this.element.querySelector(".window-content"), o);
    if (first) { document.body.append(this.element); foundry.applications.instances.set(this.id, this); this.rendered = true; await this._onFirstRender(ctx, o); }
    await this._onRender(ctx, o); Hooks.callAll("renderApplicationV2", this, this.element, ctx, o); Hooks.callAll(`render${this.constructor.name}`, this, this.element, ctx, o); return this;
  }
  async close() { if (this.closed) return this; this.closed = true; this.rendered = false; this.element?.remove(); this.element = null; foundry.applications.instances.delete(this.id); this._onClose(); return this; }
}
/** Foundry's hook bus: an error in one listener is reported and the others still run (_kit.mjs's stops at it). */
function bus(errors) {
  const L = new Map(); let n = 0;
  const run = (name, x, a) => { try { return x.f(...a); } catch (e) { errors.push(`${name}: ${e.stack ?? e}`); } };
  return { on(name, f) { const id = ++n; if (!L.has(name)) L.set(name, []); L.get(name).push({ f, id }); return id; },
    once(name, f) { const id = ++n; if (!L.has(name)) L.set(name, []); L.get(name).push({ f, id, once: true }); return id; },
    off(name, x) { L.set(name, (L.get(name) ?? []).filter(y => y.f !== x && y.id !== x)); },
    call(name, ...a) { for (const x of [...(L.get(name) ?? [])]) { if (x.once) this.off(name, x.id); if (run(name, x, a) === false) return false; } return true; },
    callAll(name, ...a) { for (const x of [...(L.get(name) ?? [])]) { if (x.once) this.off(name, x.id); run(name, x, a); } return true; }, count: name => (L.get(name) ?? []).length };
}

let made = null;
export async function bench() {
  if (made) return made;
  const errors = [], page = openPage(), getting = kit();   // the kit's globals are there as soon as it is called; what follows comes before any module
  foundry.applications.api.ApplicationV2 = App;
  // the sheets: their template is read (_hbs-d.mjs) and drawn with the context the sheet itself makes
  const tpl = new Map(), render = async (file, ctx) => { const f = file.replace(/^systems\/twod12\//, ""); if (!tpl.has(f)) tpl.set(f, compile(src(f))); return tpl.get(f)(ctx); };
  foundry.applications.api.HandlebarsApplicationMixin = Base => class extends Base { async _renderHTML(ctx) { const out = {}; for (const [k, p] of Object.entries(this.constructor.PARTS)) out[k] = await render(p.template, ctx); return out; }
    _replaceHTML(r, c) { c.replaceChildren(...Object.values(r).flatMap(h => parseHtml(h).filter(n => n instanceof El))); } };
  const DocSheet = class extends App { constructor(o = {}) { super(o); this.document = o.document; } get actor() { return this.document?.documentName === "Actor" ? this.document : null; } get item() { return this.document?.documentName === "Item" ? this.document : null; } get isEditable() { return true; } get token() { return this.document?.token ?? null; }
    async _prepareContext() { const d = this.document; return { document: d, source: d.toObject(), fields: {}, editable: true, user: game.user, rootId: this.id }; } _prepareSubmitData() { return {}; } };
  foundry.applications.sheets.ActorSheetV2 = class extends DocSheet {}; foundry.applications.sheets.ItemSheetV2 = class extends DocSheet {}; foundry.applications.handlebars.renderTemplate = render;
  CONFIG.TextEditor = { enrichers: [] };
  globalThis.$ = undefined;
  await getting; const K = await ashKit(); delete globalThis.__twod12RollDialog;   // the real roll window answers, not the Ash tests' door
  const H = bus(errors); globalThis.Hooks = H; K.world.hooks = H;
  // Foundry's own enrichHTML: the system's enrichers over the text (one pattern each)
  foundry.applications.ux.TextEditor.implementation.enrichHTML = async (t, o = {}) => {
    let s = String(t ?? "");
    for (const e of CONFIG.TextEditor.enrichers) { const out = []; let at = 0; for (const m of s.matchAll(e.pattern)) { const el = await e.enricher(m, o); out.push(s.slice(at, m.index), el ? el.outerHTML : m[0]); at = m.index + m[0].length; } out.push(s.slice(at)); s = out.join(""); }
    return s.replace(/@UUID\[([^\]]*)\]\{([^}]*)\}/g, (m, u, n) => `<a class="content-link" data-uuid="${u}">${n}</a>`);
  };
  game.user.isActiveGM = true; game.user.character = null; game.user.can = () => true; game.user.hasPermission = () => true; game.user.setFlag ??= async () => {};
  game.users.some = Array.prototype.some; game.scenes.set(K.scene.id, K.scene);
  // ---- what _kit.mjs's documents leave out
  const A = K.MiniActor.prototype, write = A.update;
  A.update = async function (c = {}, o = {}) { if (H.call("preUpdateActor", this, c, o, "gm") === false) return this; return write.call(this, c, o); };   // one options object before and after
  A.toggleStatusEffect ??= async function (id, { active } = {}) {
    const has = this.effects.filter(e => e.statuses.has(id)), on = active ?? !has.length;
    if (!on) { if (has.length) await this.deleteEmbeddedDocuments("ActiveEffect", has.map(e => e.id)); return false; }
    if (has.length) return true;
    const st = CONFIG.statusEffects.find(s => s.id === id), data = { name: st?.name ?? id, img: st?.img ?? "", statuses: [id], flags: {} };
    await this.createEmbeddedDocuments("ActiveEffect", [data]); return true;
  };
  A.reset = function () { this.prepare(); return this; }; A.render = function () { return this; };
  A.isOwner ??= true; A.getDependentTokens ??= function () { return this.token ? [this.token] : []; };
  const C = K.MiniCombat.prototype;
  /** Combat.nextTurn: the next turn or Round written, then combatTurnChange with the turn that ended (Foundry's order). */
  C.nextTurn = async function () {
    const old = this.combatant, prior = { round: this.round, turn: this.turn, combatantId: old?.id, tokenId: old?.tokenId }; let turn = this.turn + 1, round = this.round;
    if (turn >= this.turns.length) { turn = 0; round++; }
    this.previous = prior; H.callAll("combatTurn", this, { round, turn }, {}); await this.update({ round, turn }, { direction: 1 });
    this.current = { round, turn, combatantId: this.combatant?.id, tokenId: this.combatant?.tokenId }; H.callAll("combatTurnChange", this, prior, this.current); return this;
  };
  // a flag's key may be a path ("assess.ash-acolyte"), as Foundry's setFlag reads it
  const flag = hook => async function (s, k, v) { foundry.utils.setProperty((this.flags[s] ??= {}), k, v); H.callAll(hook, this, { flags: { [s]: foundry.utils.expandObject({ [k]: v }) } }, {}, "gm"); return this; };
  C.setFlag = flag("updateCombat"); const add = C.add; C.add = function (a) { const c = add.call(this, a); c.setFlag = flag("updateCombatant"); return c; };
  /** TokenDocument.move (V14): the token goes through these points; moveToken fires with the movement, as Foundry tells it. */
  K.MiniToken.prototype.move ??= async function (points, o = {}) {
    const origin = { x: this.x, y: this.y, elevation: this.elevation }, way = [].concat(points).map(p => ({ elevation: this.elevation, ...p })), destination = way.at(-1); if (!destination) return false;
    await this.update({ x: destination.x, y: destination.y, elevation: destination.elevation }, o); H.callAll("moveToken", this, { origin, destination, passed: { waypoints: way, distance: way.length, cost: way.length, spaces: way.length }, pending: { waypoints: [] }, method: o.method ?? "api", id: `mv${K.messages.length}` }, o, game.user); return true;
  };
  Object.assign(K.MiniToken.prototype, { isOwner: true, testUserPermission: () => true, unsetFlag: async function (s, k) { delete this.flags?.[s]?.[k]; return this; } });
  C.isOwner = true;
  Object.defineProperty(C, "size", { configurable: true, get() { return this.combatants.size; } });
  // ---- the map's drawing: every PIXI object keeps the calls it got (calls: [[name, ...arguments]]) and its children; nothing is drawn
  const pixi = (kind = "") => { const t = { kind, calls: [], children: [], destroyed: false, visible: true, alpha: 1, src: "" }, p = new Proxy(t, { get(o, k) { if (k in o) return o[k]; if (typeof k !== "string" || k === "then" || /^(poly|circle)$/.test(k)) return undefined; if (["position", "scale", "anchor", "pivot", "style"].includes(k)) return { set() {}, x: 1, y: 1 }; if (["width", "height", "x", "y"].includes(k)) return 10; if (k === "parent" || k === "name" || k === "mask") return null;
    return (...a) => { o.calls.push([k, ...a]); if (k === "addChild") { o.children.push(...a); return a[0]; } if (k === "removeChildren") return o.children.splice(0); if (k === "removeChild") { o.children = o.children.filter(c => !a.includes(c)); return a[0]; } if (k === "destroy") o.destroyed = true; return p; }; }, set(o, k, v) { o[k] = v; return true; } }); return p; };
  globalThis.PIXI = new Proxy({}, { get: (t, k) => (t[k] ??= Object.assign(function () { return pixi(k); }, { from: src => Object.assign(pixi(k), { src }) })) });
  const place = K.place; K.place = (...a) => { const t = place(...a), o = t.object; t.texture = { src: "", ...a[0].prototypeToken?.texture }; const g = pixi("Token"); for (const k of ["addChild", "removeChild", "removeChildren", "children", "destroyed", "sortableChildren", "getChildByName", "effects", "mesh", "bars"]) Object.defineProperty(o, k, { configurable: true, get: () => (k === "getChildByName" ? n => g.children.find(c => c.name === n) ?? null : ["effects", "mesh", "bars"].includes(k) ? pixi(k) : g[k]), set() {} }); return t; };
  canvas.interface = pixi(); canvas.controls = pixi(); canvas.primary = pixi(); canvas.app.view = new El("canvas");
  const mouse = {}; Object.assign(canvas.stage, { on: (n, f) => { (mouse[n] ??= new Set()).add(f); }, off: (n, f) => { mouse[n]?.delete(f); }, addChild: x => x, children: [], toLocal: p => p });
  // ---- an actor's sheet: the system's own class, not opened until a test renders it (the HUD reads a PC's Actions from it)
  const sheets = new WeakMap(), AS = {};
  Object.defineProperty(A, "sheet", { configurable: true, get() { if (!AS.m) return null; if (!sheets.has(this)) sheets.set(this, new (this.type === "npc" ? AS.m.NpcSheet : AS.m.CharacterSheet)({ document: this })); return sheets.get(this); } });
  CONFIG.Actor.documentClass = K.MiniActor; CONFIG.Item.documentClass = K.MiniItem; CONFIG.ActiveEffect.documentClass = K.MiniEffect; CONFIG.Combat.documentClass = K.MiniCombat; CONFIG.Token.documentClass = K.MiniToken;
  AS.m = await K.mod("actor-sheets");
  H.on("createRegion", r => { r.toObject ??= () => JSON.parse(JSON.stringify({ _id: r.id, name: r.name, color: r.color, visibility: r.visibility, shapes: r.shapes, behaviors: r.behaviors, flags: r.flags })); });
  await K.mod("twod12");
  for (const h of ["init", "i18nInit", "setup", "ready", "canvasReady"]) { H.callAll(h); await pause(60); }

  const T = made = { K, page, errors, /** The dice that come next, one face after the other, over again from the first (no luck; a die never shows its top face, so none explodes). */
    dice: (...l) => { let k = 0; Object.defineProperty(K.ash, "face", { configurable: true, get: () => l[k++ % l.length], set() {} }); },
    windows: () => [...foundry.applications.instances.values()], win: t => T.windows().find(w => (t instanceof RegExp ? t.test(w.title) : w.title === t)) ?? null,
    /** A press as the mouse makes it: the element's click, up to the page. Nothing to press is an error, never a skipped step. */
    press: async (x, root = page, wait = 25) => { const el = typeof x === "string" ? root.querySelector(x) : x; if (!el) { console.log(`NOTE nothing to press: ${typeof x === "string" ? x : "the button is missing"}`); return null; } el.click(); await pause(wait); return el; },   // the checks after it say FAIL
    /** The button of this text. */
    button: (words, root = page) => [...(root?.querySelectorAll("button, a") ?? [])].find(b => (words instanceof RegExp ? words.test(K.text(b.outerHTML)) : K.text(b.outerHTML) === words)) ?? null,
    /** A message drawn in the chat: its element, with every render hook of the system run (V14's renderChatMessageHTML). */
    post: async msg => { page.querySelector(`#chat-log [data-message-id="${msg.id}"]`)?.remove(); let log = page.getElementById("chat-log"); if (!log) { log = document.createElement("ol"); log.id = "chat-log"; page.body.append(log); }
      const li = document.createElement("li"); li.className = "chat-message message"; li.dataset.messageId = msg.id; li.innerHTML = `<header class="message-header"><h4 class="message-sender"></h4><span class="message-metadata"><time></time></span></header><div class="message-content">${msg.content}</div>`;
      log.append(li); H.callAll("renderChatMessageHTML", msg, li, {}); await pause(10); return li; },
    card: async msg => K.text((await T.post(msg)).innerHTML),
    /** The mouse moved over the map with nothing being asked there. */
    over: async (x, y) => { const e = { buttons: 0, getLocalPosition: () => ({ x: x * 100, y: y * 100 }), nativeEvent: { target: canvas.app.view, clientX: 10, clientY: 10, buttons: 0 } }; for (const f of [...(mouse.pointermove ?? [])]) f(e); await pause(40); },
    /** The mouse on the map at this grid corner or center (in squares), once an area or a square is being asked for there: moved to (hover), clicked (map). */
    hover: async (x, y, click = false) => { if (!await until(() => mouse.pointerdown?.size)) { console.log("NOTE no place is being asked for on the map"); return false; } const e = { button: 0, getLocalPosition: () => ({ x: x * 100, y: y * 100 }), stopPropagation() {}, preventDefault() {}, target: canvas.app.view, nativeEvent: { target: canvas.app.view } };
      for (const f of [...(mouse.pointermove ?? [])]) f(e); if (click) for (const f of [...mouse.pointerdown]) f(e); await pause(30); return true; }, map: (x, y) => T.hover(x, y, true), placing: () => !!mouse.pointerdown?.size,
    bar: () => [...page.querySelectorAll(".twod12-linebar")].at(-1) ?? null,
    /** The seals drawn on a creature's token (mark.mjs): for each, its shapes ({ points, stroke }), its rings' colors and its picture. */
    seals: actor => (actor.token?.object.children ?? []).filter(c => c.name === "twod12-quarry").map(box => { const g = box.children.filter(c => c.kind === "Graphics").map(c => c.calls), line = calls => { let col = 0; const out = []; for (const [k, ...a] of calls) { if (k === "lineStyle" && a[1] !== undefined) col = a[1]; if (k === "drawPolygon") out.push({ points: a.flat().length / 2, stroke: col }); if (k === "drawCircle" && a[2]) out.push({ circle: a[2], stroke: col }); } return out; };
      return { back: line(g[0] ?? []), rings: g.slice(1).flatMap(line), pic: box.children.find(c => c.kind === "Sprite")?.src ?? "" }; }),
    aim: (actor, ...targets) => { for (const t of [...game.user.targets]) t.setTarget(false); for (const t of targets) t.token.object.setTarget(true); canvas.tokens.releaseAll(); actor?.token?.object.control(); },
    /** The Action used as the sheet uses it (actions.mjs useAction). Every roll window that opens goes to onWindow(w, n), which presses its buttons; with none, it is closed.
     *  Any other window (a question) goes to ask(w, n). Returns the roll windows, the other windows and the messages, in their order. */
    use: async (actor, item, onWindow = null, opts = {}, ask = null) => {
      const it = typeof item === "string" ? K.own(actor, item, "action") : item; if (!it) throw new Error(`${actor.name} has no Action ${item}`);
      const n0 = K.messages.length, seen = new Set(), wins = [], asks = []; for (const w of T.windows()) seen.add(w); let over = false;
      const go = (await K.mod("actions")).useAction(actor, it, { noHandle: true, ...opts }).finally(() => { over = true; }); go.catch(() => {});
      const t0 = Date.now(); while (!over && Date.now() - t0 < 12000) { const w = T.windows().find(x => x.element?.classList.contains("rolldlg") && !seen.has(x)); if (w) { seen.add(w); wins.push({ w, inp: w.inp, st: w.st, html: w.element.innerHTML, text: K.text(w.element.innerHTML) }); await onWindow?.(w, wins.length); if (!onWindow && !w.done) await w.close(); }
        const q = T.windows().find(x => x.element && !seen.has(x)); if (q && !w) { seen.add(q); asks.push({ w: q, title: q.title, html: q.element.innerHTML, text: K.text(q.element.innerHTML), before: wins.length }); if (ask) await ask(q, asks.length); else await q.close(); } await pause(4); }
      if (!over) console.log(`NOTE ${it.name} is still waiting for an answer`); else await go; await pause(15); return { wins, asks, msgs: K.messages.slice(n0) };
    },
    /** Every folded group of a roll window opened, by its own heading. */
    unfold: async w => { for (let i = 0; i < 8; i++) { const b = w.element.querySelector('button[data-act="grp"][aria-expanded="false"]'); if (!b) return; await T.press(b, page, 8); } },
    /** A line of a roll window by its name: { on, amount, text }, or null. */
    line: (w, name) => { const l = [...w.element.querySelectorAll(".rd-line")].find(x => x.querySelector(".rd-lname")?.textContent === name); return l ? { on: l.classList.contains("on") || l.classList.contains("fixed"), amount: K.text(l.querySelector(".rd-amt")?.innerHTML), text: K.text(l.innerHTML) } : null; },
    /** In a roll window: force this Tier (the GM's own "force" on the card's Tier line), then press its Roll or Use. */
    roll: async (w, tier = 0, words = null) => { if (tier) w.st.forceTier = tier; const b = words ? T.button(words, w.element) : w.element.querySelector('button.rd-go[data-act="roll"]'); await T.press(b); },
    /** Runs fn, which may never end by itself (the system calling itself over and over leaves no timer a chance): after ms, whatever still reads a changed
     *  view of an Action (split.mjs, a Proxy) gets an error. Returns true when fn ended by itself. */
    ends: async (fn, ms = 2500) => { const get = Reflect.get, t0 = Date.now(); let hit = false; Reflect.get = function (...a) { if (Date.now() - t0 > ms) { hit = true; throw new Error("still running: stopped by the test"); } return get.apply(this, a); };
      try { await fn(); } catch (e) { if (!hit) throw e; } finally { Reflect.get = get; } return !hit; },
    /** An Action with Modes used, and its Mode picked on the card that opens beside it (its own Use button). */
    mode: async (actor, item, mode) => { const n0 = K.messages.length; (await K.mod("actions")).useAction(actor, K.own(actor, item, "action"), { noHandle: true }); await T.press(await until(() => page.querySelector(`.twod12-artcard [data-mode="${mode}"]`), 1500), page, 60);
      const w = await until(() => T.windows().find(x => x.element?.classList.contains("rolldlg")), 1500); if (w) await T.roll(w); await until(() => K.messages.length > n0, 1500); await pause(120); return K.messages.slice(n0); },
    /** A creature's Save rolled from its card: its row's Roll, then Roll in the window that opens, with these two dice. Returns the Tier it got. */
    save: async (msg, d1, d2, name = "") => { const li = await T.post(msg), row = [...li.querySelectorAll('button[data-twod12="saveRoll"]')].find(b => !name || K.text(b.parentElement.outerHTML).includes(name) || K.text(b.parentElement.parentElement.outerHTML).includes(name)) ?? null; T.dice(d1, d2);
      await T.press(row, page, 40); const w = await until(() => T.windows().find(x => / Save: /.test(x.title)), 1500); if (w) await T.press(w.element.querySelector('button.rd-go[data-act="roll"]'), page, 250); T.dice(1);
      return msg.getFlag(F, "saveCard")?.rows?.find(x => !name || x.name === name)?.result?.tier ?? 0; },
    /** An attack card's Damage pressed, then Roll damage in the window that opens, then Apply where the card still offers it. */
    damage: async (msg, apply = true) => { await T.press(T.button("Damage", await T.post(msg)), page, 60); const w = await until(() => T.windows().find(x => /^Damage /.test(x.title)), 1500); if (w) await T.press(w.element.querySelector('button.rd-go[data-act="roll"]'), page, 300); const b = (await T.post(msg)).querySelector('[data-twod12="ccApply"]'); if (b && apply) await T.press(b, page, 200); await pause(100); },
    /** The HUD of this creature, its token selected as a click selects it: the HUD's element, as hud.mjs draws it (it gathers what changes for 150 ms). */
    hud: async actor => { canvas.tokens.releaseAll(); actor.token.object.control(); H.callAll("controlToken", actor.token.object, true); await pause(260); return page.getElementById("twod12-hud") ?? new El("div"); },
    /** This actor's sheet drawn now, on this tab ("actions", "spells", "features"...): the whole sheet's element, and the tab's. */
    sheet: async (actor, tab = "actions") => { const s = actor.sheet; s._activeTab = tab; await s.render({ force: true }); await pause(20); return { el: s.element, tab: s.element.querySelector(`.tab[data-tab="${tab}"]`) }; },
    /** The Token HUD's status palette as Foundry draws it (a picture a status), then the system's own hook on it: the element, its rows ready to press. */
    palette: async actor => { page.getElementById("token-hud")?.remove(); const el = document.createElement("div"); el.id = "token-hud"; el.innerHTML = `<div class="palette status-effects active">${CONFIG.statusEffects.map(x => `<img class="effect-control" src="${x.img}" data-status-id="${x.id}">`).join("")}</div>`; page.body.append(el);
      H.callAll("renderTokenHUD", { document: actor.token, object: actor.token.object, element: el }, el, {}, {}); await pause(10); return el; },
    /** The AP a creature has now. */
    ap: actor => game.combat?.getCombatantByActor(actor)?.getFlag(F, "ap"), names: actor => actor.effects.map(e => e.name),
    /** A fight with these actors in this order (each [actor, col, row]), started as Foundry starts it, with the AP the system gives. */
    fight: async (...list) => {
      for (const x of game.combats) for (const c of x.combatants) c.defeated = false; game.combats.length = 0;
      for (const t of [...K.scene.tokens]) { if (t.actor) t.actor.token = null; K.scene.tokens.delete(t.id); } for (const r of [...K.scene.regions]) await r.delete();   // the map emptied: this fight stands alone
      for (const [a, c, r] of list) K.place(a, c, r);
      const c = K.combat(...list.map(x => x[0])); c.turns.forEach((t, i) => { t.initiative = 30 - i; });
      for (const cb of c.turns) { cb.token = cb.actor.token; cb.token.combatant = cb.token.object.combatant = cb; }
      H.callAll("combatStart", c, { round: 1, turn: 0 }); await until(() => c.combatant.getFlag(F, "apTurn") !== undefined || c.combatant.getFlag(F, "ap") !== undefined, 1500); await pause(60); return c;
    },
    /** End Turn; it waits for the system's own "End of X's Turn" line, which comes once everything of that end is done. */
    end: async () => { const n = K.messages.length, who = game.combat.combatant?.actor; await game.combat.nextTurn(); await until(() => K.messages.slice(n).some(m => /End of /.test(m.content) && /Turn/.test(m.content)), 2500); await pause(60); return who; }, until, pause };
  return T;
}
