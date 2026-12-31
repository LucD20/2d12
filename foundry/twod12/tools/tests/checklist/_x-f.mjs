// The table of group F's tests: several clients in one test. Each client is a worker thread with its own kit (_kit.mjs), its own page (_x-f-dom.mjs)
// and its own user (the GM, or a player with ownership), and it runs the WHOLE system as Foundry would load it: module/twod12.mjs, then its init,
// setup and ready hooks. Every handler, socket listener and card in these tests is therefore the system's own, on each side.
//
// What stands in for Foundry here (none of it is a rule of the game):
//   - the server: a document's change is asked of it by its owner or the GM (anyone else's throws, as Foundry's does), and it is made on every client in
//     one order, with the hooks Foundry calls and the user who asked; game.socket.emit reaches the others and never its sender
//   - the move of a token: preMoveToken on the client that drags, then moveToken and updateToken on all; the history of the movements, saved with the token
//   - ApplicationV2 (a window: rendered, closed, its element in the page), the chat log (renderChatMessageHTML at each draw), Combat's turns
//   - Roll: its dice come from X.faces (a queue), else a fixed face: no luck
//   - a player may create a Region and owns it (V14's permission REGION_CREATE, a Player's by default)
//   - a hidden token is not visible on a player's map (Foundry's canvas does that)
//   - Dice So Nice (dsn) and the browser's audio (audio): they write down what they were asked, and when
// It has no layout, no canvas drawing and no style.
//
//   const T = await seats({ users: [{ id: "gm", isGM: true }, { id: "p1", name: "Player" }], world: async (K, X) => { ... } });
//   await T.p1(async (K, X, a) => ..., a)     runs that function on p1's client (it is sent as text: it sees only K, X and its arguments)
//   T.wire                                    every socket message: [{ from, data }]
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { fileURLToPath } from "node:url";
const F = "twod12";

/* ================================================================ the test's side: the server */
/** options.speed: every client's clock and timers run that many times as fast (one clock for all), so a test that waits for animations is over sooner. */
export async function seats({ users, world, options = {} }) {
  options = { t0: Date.now(), ...options };
  const list = users.map(u => ({ name: u.isGM ? "Gamemaster" : u.id, isGM: false, active: true, ...u })), wire = [], links = new Map(), T = { wire, users: list };
  let seq = 0;
  const live = () => [...links.values()];
  const start = (user, snap) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { x: "seat", me: user.id, users: list, world: snap ? null : String(world), snap, options } });
    const c = { id: user.id, w, calls: new Map(), n: 0 };
    links.set(user.id, c);
    c.ready = new Promise((ok, no) => {
      w.on("error", e => { no(e); for (const p of c.calls.values()) p.no(e); });
      w.on("message", m => {
        if (m.t === "world") { c.snap?.(m.snap); }
        else if (m.t === "ready") ok();
        else if (m.t === "op") { const op = { ...m.op, seq: ++seq }; for (const o of live()) o.w.postMessage({ t: "op", op }); }
        else if (m.t === "sock") { wire.push({ from: user.id, data: m.data }); for (const o of live()) if (o !== c) o.w.postMessage({ t: "sock", data: m.data, from: user.id }); }
        else if (m.t === "res") { const p = c.calls.get(m.n); c.calls.delete(m.n); m.error ? p.no(new Error(`${user.id}: ${m.error}`)) : p.ok(m.value); }
      });
    });
    c.call = (fn, ...args) => new Promise((ok, no) => { const n = ++c.n; const late = setTimeout(() => { c.calls.delete(n); no(new Error(`${user.id}: no answer in 25 s from ${String(fn).slice(0, 200)}`)); }, 25000); c.calls.set(n, { ok: v => { clearTimeout(late); ok(v); }, no: e => { clearTimeout(late); no(e); } }); w.postMessage({ t: "run", n, fn: String(fn), args }); });
    T[user.id] = c.call;
    return c;
  };
  const gm = list.find(u => u.isGM && u.active), first = start(gm, null);
  const snap = await Promise.race([new Promise(ok => { first.snap = ok; }), first.ready.then(() => { throw new Error("no world"); })]);
  for (const u of list) if (u !== gm && u.active) start(u, snap);
  await Promise.all(live().map(c => c.ready));
  /** That client's page is loaded again (F5): its memory is gone; the documents are the server's (read from another client). */
  T.reload = async id => {
    const other = live().find(c => c.id !== id), s = await other.call((K, X) => X.snap());
    await links.get(id).w.terminate(); links.delete(id);
    await start(list.find(u => u.id === id), s).ready;
  };
  /** That user logs out: their client is gone and every other one knows it (userConnected). */
  T.leave = async id => { await links.get(id).w.terminate(); links.delete(id); list.find(u => u.id === id).active = false; await T.all((K, X, id) => { X.away(id); }, id); };
  T.all = async (fn, ...args) => Object.fromEntries(await Promise.all(live().map(async c => [c.id, await c.call(fn, ...args)])));
  T.stop = () => Promise.all(live().map(c => c.w.terminate()));
  return T;
}

/* ================================================================ a client's side */
if (!isMainThread && workerData?.x === "seat") {
  const { me, users, world: worldFn, snap: given, options } = workerData;
  if (options.speed) { const k = options.speed, now = Date.now, pn = performance.now.bind(performance); for (const n of ["setTimeout", "setInterval"]) { const old = globalThis[n]; globalThis[n] = (f, ms = 0, ...a) => old(f, ms / k, ...a); } Date.now = () => Math.round(options.t0 + (now() - options.t0) * k); performance.now = () => pn() * k; }
  const { installPage } = await import("./_x-f-dom.mjs");
  const page = installPage(), X = { me, page, warnings: [], log: [], faces: [], ops: 0 };
  X.at = () => Date.now();
  X.pause = ms => new Promise(r => setTimeout(r, ms));
  /** Waits (up to ms) until ask() is true; returns its last answer. */
  X.until = async (ask, ms = 8000) => { const t0 = Date.now(); let r = await ask(); while (!r && Date.now() - t0 < ms) { await X.pause(10); r = await ask(); } return r; };
  const say = console.warn; console.warn = (...a) => { X.warnings.push(a.map(x => x?.stack ?? String(x)).join(" ")); if (options.debug) say(`[${me}]`, ...a); };
  console.error = console.warn; console.info = console.debug = console.log = () => {};
  process.on("unhandledRejection", e => console.warn("unhandled", e));

  /* ---- the globals, changed as the kit sets them (before any module of the system reads them) ---- */
  const late = (name, patch) => { let v; Object.defineProperty(globalThis, name, { configurable: true, get: () => v, set: x => { v = x; patch(x); } }); };
  const anything = () => { const own = new Map(), p = new Proxy(function () {}, { get: (t, k) => (own.has(k) ? own.get(k) : k === "then" ? undefined : k === "destroyed" ? false : k === "children" ? [] : k === "prototype" ? t.prototype : k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : p), set: (t, k, v) => (own.set(k, v), true), apply: () => p, construct: () => anything() }); return p; };   // what is only drawn
  late("foundry", f => { f.applications.api.ApplicationV2 = AppV2; f.dice = { terms: { Die: DieTerm, OperatorTerm: Op } }; f.applications.ux.TextEditor.implementation.enrichHTML = enrich; f.canvas = anything(); });
  late("canvas", c => { for (const k of ["interface", "primary", "controls", "foreground", "stage", "app", "effects", "masks", "overlay", "notes", "mousePosition"]) c[k] = anything(); const on = new Map(); c.stage.on = (n, f) => { (on.get(n) ?? on.set(n, new Set()).get(n)).add(f); }; c.stage.off = (n, f) => { on.get(n)?.delete(f); }; X.stage = on; });
  /** While something is placed on the map: the mouse moved there and clicked, at this grid corner or center (in squares). */
  X.clickMap = async (x, y, ms = 3000) => { if (!(await X.until(() => X.stage.get("pointerdown")?.size, ms))) return false; const ev = { button: 0, shiftKey: false, getLocalPosition: () => ({ x: x * 100, y: y * 100 }), preventDefault() {}, stopPropagation() {} }; for (const n of ["pointermove", "pointerdown"]) { for (const f of [...(X.stage.get(n) ?? [])]) f(ev); await X.pause(20); } return true; };
  globalThis.PIXI = anything();

  class AppV2 {   // a window, without its look
    static DEFAULT_OPTIONS = {};
    constructor(o = {}) { const chain = []; for (let C = this.constructor; C && C !== Function.prototype; C = Object.getPrototypeOf(C)) if (Object.hasOwn(C, "DEFAULT_OPTIONS")) chain.unshift(C.DEFAULT_OPTIONS); this.options = [...chain, o].reduce((a, b) => foundry.utils.mergeObject(a, b ?? {}, { inplace: false }), {}); this.position = { ...(this.options.position ?? {}) }; this.rendered = false; this.id = this.options.id ?? `app-${foundry.utils.randomID()}`; }
    get title() { return this.options.window?.title ?? ""; } get element() { return this._el ?? null; }
    async _prepareContext() { return {}; } async _renderHTML() { return ""; } _replaceHTML(r, c) { c.replaceChildren(...[].concat(r ?? [])); } _onFirstRender() {} _onRender() {} async _onClose() {} async _preClose() {} setPosition(p) { Object.assign(this.position, p); return this.position; } bringToFront() {} async minimize() {} async maximize() {}
    async render(o = {}) {
      const first = !this._el, ctx = await this._prepareContext(o), res = await this._renderHTML(ctx, o); if (this._gone) return this;
      if (!this._el) { const el = document.createElement("div"); el.id = this.id; el.className = `application ${(this.options.classes ?? []).join(" ")}`; el.innerHTML = '<header class="window-header"><h1 class="window-title"></h1></header><section class="window-content"></section>'; this._el = el; el.addEventListener("click", ev => { const b = ev.target.closest?.("[data-action]"), a = b && this.options.actions?.[b.dataset.action]; if (a) (a.handler ?? a).call(this, ev, b); }); }
      this._el.querySelector(".window-title").textContent = this.title;
      this._replaceHTML(res, this._el.querySelector(".window-content"), o); if (!this._el.parentNode) document.body.append(this._el);
      foundry.applications.instances.set(this.id, this);
      if (first) await this._onFirstRender(ctx, o); this.rendered = true; await this._onRender(ctx, o); Hooks.callAll("renderApplicationV2", this, this._el);
      return this;
    }
    async close(o = {}) { this._gone = true; if (!this._el) return this; await this._preClose(o); this.rendered = false; this._el.remove(); foundry.applications.instances.delete(this.id); await this._onClose(o); return this; }
  }
  X.windows = () => [...foundry.applications.instances.values()].filter(a => a.rendered);

  /* ---- the dice ---- */
  class DieTerm { static MODIFIERS = {}; constructor(o) { Object.assign(this, { number: 1, results: [], modifiers: [] }, o); } get total() { return this.results.reduce((s, r) => s + (r.active === false ? 0 : r.count ?? r.result), 0); } }
  class Op { constructor(o) { Object.assign(this, o); } }
  let turnOf12 = 0;
  const face = f => (X.faces.length ? X.faces.shift() : f === 12 ? [5, 7][turnOf12++ % 2] : Math.ceil(f / 2));
  class Dice {
    constructor(formula = "", data) { this.formula = String(formula); this.terms = []; this._total = 0; this.data = data; }
    async evaluate() {
      for (const m of this.formula.matchAll(/([+\-\u2212])|(\d*)d(\d+)(xs|!)?|(\d+)/g)) {
        if (m[1]) { this.terms.push(new Op({ operator: m[1] === "+" ? "+" : "-" })); continue; }
        if (m[5]) { this.terms.push({ number: Number(m[5]), total: Number(m[5]) }); continue; }
        const t = new DieTerm({ faces: Number(m[3]), number: Number(m[2] || 1) });
        for (let i = 0; i < t.number; i++) { let r; do { r = { result: face(t.faces), active: true }; if (m[4] && r.result === t.faces) Object.assign(r, { exploded: true, count: r.result - 1 }); t.results.push(r); } while (r.exploded); }
        this.terms.push(t);
      }
      return this._sum();
    }
    _sum() { let s = 1, n = 0; for (const t of this.terms) { if (t instanceof Op) { s = t.operator === "-" ? -1 : 1; continue; } n += s * (t.total ?? 0); s = 1; } this._total = n; this._evaluated = true; return this; }
    get total() { return this._total; } get dice() { return this.terms.filter(t => t.faces); } get result() { return String(this._total); }
    toJSON() { return { formula: this.formula, terms: JSON.parse(JSON.stringify(this.terms)), total: this._total }; }
    static fromTerms(terms) { const r = new this(terms.map(t => t.operator ?? (t.faces ? `${t.number}d${t.faces}` : t.number)).join(" ")); r.terms = terms; return r._sum(); }
    static fromData(d) { const r = new this(d.formula); r.terms = d.terms.map(t => (t.operator ? new Op(t) : t.faces ? new DieTerm(t) : t)); r._total = d.total; return r; }
    static create(f) { return new this(f); }
  }

  const enrich = async t => {   // Foundry's enrichHTML with the enrichers the system registers
    let s = String(t ?? "");
    for (const e of CONFIG.TextEditor.enrichers) { const parts = []; let at = 0; for (const m of s.matchAll(e.pattern)) { const el = await e.enricher(m, {}); parts.push(s.slice(at, m.index), el ? el.outerHTML : m[0]); at = m.index + m[0].length; } s = parts.join("") + s.slice(at); }
    return s;
  };

  const { kit } = await import("./_kit.mjs"), K = await kit();
  globalThis.Roll = Dice; globalThis.PIXI = anything();
  const H = globalThis.Hooks, raw = { call: H.call, callAll: H.callAll }, W = K.world, Doc = Object.getPrototypeOf(K.MiniActor.prototype);
  X.K = K;

  /* ---- who sits here ---- */
  const seatOf = u => ({ ...u, targets: new Set(), character: null, flags: {}, isSelf: u.id === me, color: "#888888", role: u.isGM ? 4 : 1, viewedScene: K.scene.id, hasRole: () => !!u.isGM, can: () => true, hasPermission: () => true, getFlag(s, k) { return this.flags?.[s]?.[k]; },
    async setFlag(s, k, v) { (this.flags[s] ??= {})[k] = v; return this; }, async update(c) { foundry.utils.mergeObject(this, c); return this; }, updateTokenTargets() {}, broadcastActivity() {}, get isActiveGM() { return this === game.users.activeGM; } });
  const us = users.map(seatOf); game.user = us.find(u => u.id === me); game.userId = me;
  game.users = Object.assign([...us], { get: id => us.find(u => u.id === id) ?? null, contents: us, players: us.filter(u => !u.isGM) }); Object.defineProperty(game.users, "activeGM", { get: () => us.find(u => u.isGM && u.active) ?? null });
  const LV = { NONE: 0, LIMITED: 1, OBSERVER: 2, OWNER: 3 }, rank = (o, u) => Math.max(Number(o?.default) || 0, Number(o?.[u.id]) || 0), actorAt = d => (d?.documentName === "Actor" ? d : d?.actor ?? (d?.parent ? actorAt(d.parent) : null));
  const may = (d, u, lv = 3) => u.isGM || (d?.documentName === "ChatMessage" ? d.author?.id === u.id : rank(actorAt(d)?.ownership, u) >= (LV[lv] ?? lv));
  Object.defineProperty(Doc, "isOwner", { configurable: true, get() { return may(this, game.user); } });
  Doc.testUserPermission = function (u, lv = "OWNER") { return may(this, u, lv); }; Doc.canUserModify = function (u) { return may(this, u); };
  Doc.updateSource = function (c) { foundry.utils.mergeObject(this, c); return this; };
  Object.defineProperty(K.MiniActor.prototype, "hasPlayerOwner", { get() { return us.some(u => !u.isGM && may(this, u)); } });
  Object.defineProperty(K.MiniActor.prototype, "limited", { get() { return false; } });

  /* ---- Foundry's own parts the kit leaves out (before the system wraps or extends them) ---- */
  Object.assign(CONFIG, { TextEditor: { enrichers: [] }, Canvas: { ...CONFIG.Canvas, detectionModes: {} } }); CONFIG.Actor.documentClass = K.MiniActor; CONFIG.Combat.documentClass = K.MiniCombat;
  const CB = K.MiniCombat.prototype;
  Object.defineProperty(CB, "turns", { configurable: true, get() { return this._turns ?? this.combatants.contents; }, set(v) { this._turns = v; } });
  Object.defineProperty(CB, "isOwner", { get: () => game.user.isGM });
  K.MiniToken.prototype.testUserPermission = function (u, lv = "OWNER") { return may(this.actor, u, lv); };
  Object.assign(CB, { documentName: "Combat", settings: { skipDefeated: false },
    setupTurns() { return (this._turns = [...this.combatants.contents].sort((a, b) => (b.initiative ?? -Infinity) - (a.initiative ?? -Infinity))); },
    async startCombat() { const u = { round: 1, turn: 0 }; H.callAll("combatStart", this, u); return this.update(u, { direction: 1 }); },
    async nextTurn() { if (this.turn + 1 >= this.turns.length) return this.nextRound(); const u = { round: this.round, turn: this.turn + 1 }; H.callAll("combatTurn", this, u, { direction: 1 }); return this.update(u, { direction: 1 }); },
    async nextRound() { const u = { round: this.round + 1, turn: 0 }; H.callAll("combatRound", this, u, { direction: 1 }); return this.update(u, { direction: 1 }); } });
  const base = { actor: K.MiniActor.prototype.update, item: K.MiniItem.prototype.update, effect: K.MiniEffect.prototype.update, token: K.MiniToken.prototype.update, combat: CB.update, msg: K.MiniMessage.prototype.update, make: K.MiniActor.prototype.createEmbeddedDocuments, drop: K.MiniActor.prototype.deleteEmbeddedDocuments, unset: Doc.unsetFlag, add: CB.add };
  K.MiniActor.prototype.toggleStatusEffect = async function (id, { active } = {}) {
    const has = this.effects.filter(e => e.statuses.has(id)), on = active ?? !has.length, st = CONFIG.statusEffects.find(s => s.id === id);
    if (!on) { if (has.length) await this.deleteEmbeddedDocuments("ActiveEffect", has.map(e => e.id)); return false; }
    return has.length ? true : (await this.createEmbeddedDocuments("ActiveEffect", [{ name: st?.name ?? id, img: st?.img ?? "", statuses: [id] }]))[0];
  };

  /* ---- the wire ---- */
  const FD = foundry.data.operators.ForcedDeletion, FR = foundry.data.operators.ForcedReplacement;
  const enc = (v, d = 0) => (v === undefined || typeof v === "function" || d > 30 ? undefined : v === null || typeof v !== "object" ? v : v instanceof FD ? { $del: 1 } : v instanceof FR ? { $rep: enc(v.v, d + 1) } : v instanceof Dice ? { $roll: v.toJSON() } : v instanceof Set ? [...v].map(x => enc(x, d + 1))
    : Array.isArray(v) ? v.map(x => enc(x, d + 1) ?? null) : v.documentName || v instanceof page.Elx ? undefined : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x, d + 1)]).filter(e => e[1] !== undefined)));
  const dec = v => (v === null || typeof v !== "object" ? v : Array.isArray(v) ? v.map(dec) : v.$del ? new FD() : "$rep" in v ? FR.create(dec(v.$rep)) : v.$roll ? Dice.fromData(v.$roll) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dec(x)])));
  let live = false, by = null, nReq = 0, ids = 0;
  const wait = new Map(), newId = () => `${me}${String(++ids).padStart(4, "0")}`.padEnd(16, options.salt ?? "z").slice(0, 16);
  if (given) ids = 5000;   // a page loaded later makes its own ids
  foundry.utils.randomID = () => newId();
  const send = op => new Promise((ok, no) => { const r = ++nReq; wait.set(r, { ok, no }); parentPort.postMessage({ t: "op", op: { ...op, user: me, r } }); });
  /** Runs fn as a change made by this user: the kit's hooks then name them, and its "pre" hooks are left out (they ran on the client that asked). */
  const as = (user, fn) => { const old = by; by = user; try { return fn(); } finally { by = old; } };
  const who = (n, a) => (by && a.at(-1) === "gm" && /^(create|update|delete)/.test(n) ? [...a.slice(0, -1), by] : a);
  H.call = (n, ...a) => (by && /^pre(Create|Update|Delete)/.test(n) ? true : raw.call(n, ...a));
  H.callAll = (n, ...a) => { const b = who(n, a), old = by; by = null; try { for (const fn of [...hooksOf(n)]) try { fn(...b); } catch (e) { console.warn(`hook ${n}`, e); } } finally { by = old; } return true; };
  const lists = new Map(), hooksOf = n => lists.get(n) ?? [];   // the kit's bus keeps its lists to itself: the same functions, kept here too
  { const on = H.on, off = H.off, nums = new Map(); H.on = (n, fn) => { (lists.get(n) ?? lists.set(n, []).get(n)).push(fn); const id = on(n, fn); nums.set(id, [n, fn]); return id; };
    H.off = (n, x) => { const fn = typeof x === "function" ? x : nums.get(x)?.[1], l = lists.get(n) ?? [], i = l.indexOf(fn); if (i >= 0) l.splice(i, 1); return off(n, x); };
    H.once = (n, fn) => { const id = H.on(n, (...a) => { H.off(n, id); return fn(...a); }); return id; }; }
  const docAt = u => W.byUuid.get(u) ?? null, reg = d => W.byUuid.set(d.uuid, d);
  const deny = (d, what) => { X.denied = (X.denied ?? 0) + 1; throw new Error(`User ${game.user.name} lacks permission to ${what} ${d.documentName} [${d.id}]`); };
  const known = d => live && docAt(d.uuid) === d;
  const upd = kind => async function (changes = {}, opts = {}) {
    if (!known(this)) return base[kind].call(this, changes, opts);
    if (!this.isOwner) deny(this, "update");
    opts = { ...opts }; if (raw.call(`preUpdate${this.documentName}`, this, changes, opts, me) === false) return this;
    if (kind === "token" && ["x", "y", "elevation"].some(k => k in changes && changes[k] !== this[k])) return moveToken(this, changes, opts, opts.method ?? "api");
    await send({ k: "update", kind, uuid: this.uuid, changes: enc(changes), options: enc(opts) }); return this;
  };
  for (const [kind, C] of Object.entries({ actor: K.MiniActor, item: K.MiniItem, effect: K.MiniEffect, token: K.MiniToken, combat: K.MiniCombat, msg: K.MiniMessage })) C.prototype.update = upd(kind);
  const flagBy = { async setFlag(s, k, v) { return this.update({ [`flags.${s}.${k}`]: v }); }, async unsetFlag(s, k) { return this.update({ [`flags.${s}.${k}`]: new FD() }); } };
  for (const P of [Doc, K.MiniToken.prototype, CB, K.MiniMessage.prototype]) Object.assign(P, flagBy);
  K.MiniActor.prototype.createEmbeddedDocuments = async function (kind, list = [], opts = {}) {
    if (!known(this)) return base.make.call(this, kind, list, opts);
    if (!this.isOwner) deny(this, `create ${kind} in`);
    const out = [], C = kind === "Item" ? K.MiniItem : K.MiniEffect;
    for (const d0 of list) {
      const data = { ...(d0.toObject?.() ?? d0) }; data._id = opts.keepId && data._id ? data._id : newId();
      const t = new C(dec(enc(data)), { parent: this }); W.byUuid.delete(t.uuid); t.updateSource = c => { foundry.utils.mergeObject(data, c); foundry.utils.mergeObject(t, c); return t; };
      if (raw.call(`preCreate${kind}`, t, data, opts, me) !== false) out.push(data);
    }
    if (out.length) await send({ k: "make", uuid: this.uuid, kind, list: enc(out), options: enc(opts) });
    return out.map(d => (kind === "Item" ? this.items : this.effects).get(d._id)).filter(Boolean);
  };
  K.MiniActor.prototype.deleteEmbeddedDocuments = async function (kind, list = [], opts = {}) {
    if (!known(this)) return base.drop.call(this, kind, list, opts);
    if (!this.isOwner) deny(this, `delete ${kind} in`);
    const col = kind === "Item" ? this.items : this.effects, gone = list.map(i => col.get(i)).filter(d => d && raw.call(`preDelete${kind}`, d, opts, me) !== false);
    if (gone.length) await send({ k: "drop", uuid: this.uuid, kind, ids: gone.map(d => d.id), options: enc(opts) });
    return gone;
  };

  /* ---- a combat's creatures ---- */
  const combatant = (cb, c) => {
    Object.defineProperties(c, { uuid: { get: () => `Combat.${cb.id}.Combatant.${c.id}` }, documentName: { value: "Combatant" }, isOwner: { configurable: true, get: () => may(c.actor, game.user) }, hasPlayerOwner: { get: () => c.actor.hasPlayerOwner }, isDefeated: { get: () => !!c.defeated || c.actor.statuses.has("dead") }, hidden: { get: () => !!c.token?.hidden }, sceneId: { get: () => K.scene.id }, players: { get: () => us.filter(u => !u.isGM && may(c.actor, u)) } });
    c.update = async (ch = {}, o = {}) => { if (!live) { foundry.utils.mergeObject(c, ch); return c; } if (!c.isOwner) deny(c, "update"); await send({ k: "combatants", uuid: cb.uuid, list: enc([{ ...ch, _id: c.id }]), options: enc(o) }); return c; };
    Object.assign(c, flagBy, { testUserPermission: (u, lv = "OWNER") => may(c.actor, u, lv) }); return c;
  };
  CB.add = function (actor) { const c = combatant(this, base.add.call(this, actor)); this.setupTurns(); return c; };
  CB.updateEmbeddedDocuments = async function (t, list, o = {}) { for (const u of list) if (!this.combatants.get(u._id)?.isOwner) deny(this.combatants.get(u._id), "update"); await send({ k: "combatants", uuid: this.uuid, list: enc(list), options: enc(o) }); return list.map(u => this.combatants.get(u._id)); };

  /* ---- a token's moves ---- */
  const at = p => ({ x: p.x, y: p.y, elevation: p.elevation ?? 0 });
  async function moveToken(doc, changes, opts, method, revert = "") {
    const origin = at(doc), destination = { ...origin, ...Object.fromEntries(["x", "y", "elevation"].filter(k => k in changes).map(k => [k, changes[k]])) }, n = Math.max(Math.abs(destination.x - origin.x), Math.abs(destination.y - origin.y)) / 100;
    const mv = { id: newId(), method, origin, destination, chain: [], passed: { waypoints: [{ ...destination, action: "walk" }], distance: n, cost: n, spaces: n, diagonals: 0 }, pending: { waypoints: [], distance: 0, cost: 0, spaces: 0, diagonals: 0 }, history: {}, recorded: true };
    if (raw.call("preMoveToken", doc, mv, opts) === false) return revert ? false : doc;
    await send({ k: "move", uuid: doc.uuid, mv, changes: enc(changes), options: enc(opts), revert }); return revert ? true : doc;
  }
  K.MiniToken.prototype.revertRecordedMovement = async function (id) { const h = this.movementHistory, i = id ? h.findIndex(w => w.movementId === id) : 0; if (i < 0 || !h.length) return false; const b = i ? h[i - 1] : h[0]; return moveToken(this, at(b), {}, "undo", id || "*"); };
  K.MiniToken.prototype.clearMovementHistory = async function () { return this.update({ movementHistory: [] }); };
  /** The token's owner drags it to a square (col, row). True when the move went through. */
  X.drag = async (tok, col, row) => { const x = tok.x, y = tok.y; await moveToken(tok, { x: col * 100, y: row * 100 }, {}, "dragging"); return tok.x !== x || tok.y !== y; };
  const dress = t => {   // the token's own object, as this user's map has it
    t.movementHistory ??= []; const o = t.object; Object.defineProperties(t, { isOwner: { get: () => may(t.actor, game.user) }, combatant: { get: () => game.combat?.combatants.find(c => c.tokenId === t.id) ?? null }, hasStatusEffect: { value: s => t.actor.statuses.has(s) } });
    for (const k of ["isOwner"]) Object.defineProperty(o, k, { get: () => t.isOwner }); for (const k of ["visible", "isVisible"]) Object.defineProperty(o, k, { get: () => game.user.isGM || !t.hidden || t.isOwner });
    o.setTarget = function (on = true, { releaseOthers = true } = {}) { const s = game.user.targets; if (on && releaseOthers) s.clear(); on ? s.add(o) : s.delete(o); H.callAll("targetToken", game.user, o, on); }; o.control = function ({ releaseOthers = true } = {}) { if (!t.isOwner) return false; if (releaseOthers) canvas.tokens.releaseAll(); o.controlled = true; H.callAll("controlToken", o, true); return true; };
    return t;
  };
  const place = K.place; K.place = (...a) => dress(place(...a));
  X.target = (...toks) => { game.user.targets.clear(); for (const t of toks) t.object.setTarget(true, { releaseOthers: false }); };

  /* ---- the chat ---- */
  const MM = K.MiniMessage;
  Object.defineProperties(MM.prototype, { documentName: { value: "ChatMessage" }, isAuthor: { get() { return this.author?.id === me; } }, isOwner: { get() { return may(this, game.user); } }, visible: { get() { return game.user.isGM || this.isAuthor || !this.whisper?.length || this.whisper.includes(me); } }, isContentVisible: { get() { return this.visible; } } });
  Object.assign(MM.prototype, { toObject() { return { _id: this.id, content: this.content, flags: dec(enc(this.flags)), speaker: { ...this.speaker }, whisper: [...this.whisper], rolls: [...this.rolls], author: this.author?.id, timestamp: this.timestamp, blind: !!this.blind }; }, async delete() { if (!this.isOwner) deny(this, "delete"); await send({ k: "msgDrop", uuid: this.uuid }); return this; } });
  const addMsg = d => { const m = new MM(d); m.id = d._id; m.author = us.find(u => u.id === d.author) ?? null; m.timestamp = d.timestamp; m.blind = !!d.blind; m.sound = d.sound !== undefined ? d.sound : (m.rolls?.length && globalThis.CONFIG?.sounds?.dice) || null; m.updateSource = c => foundry.utils.mergeObject(m, c); W.messages.push(m); reg(m); return m; };   // Foundry gives a message with rolls its dice sound (once a test sets CONFIG.sounds)
  MM.create = async function (data = {}, o = {}) {
    const list = [].concat(data).map(d => ({ ...d, _id: newId(), author: me, timestamp: Date.now() }));
    for (const d of list) raw.call("preCreateChatMessage", d, d, o, me);
    if (live) await send({ k: "msgMake", list: enc(list), options: enc(o) }); else list.forEach(d => addMsg(dec(enc(d))));
    const out = list.map(d => docAt(`ChatMessage.${d._id}`)); return Array.isArray(data) ? out : out[0];
  };
  const drawMsg = m => { if (!m.visible) return; const li = document.createElement("li"); li.className = "chat-message message"; li.dataset.messageId = m.id; li.innerHTML = `<div class="message-content">${m.content}</div>`; H.callAll("renderChatMessageHTML", m, li, {}); const old = X.el(m); old ? old.replaceWith(li) : page.log.append(li); };
  /** The message as this client's chat log shows it now. */
  X.el = m => page.log.children.find(e => e.dataset.messageId === m?.id) ?? null;
  X.words = e => K.text(e?.innerHTML ?? "").replace(/\s+/g, " ").trim();

  /* ---- a change, made on this client ---- */
  function apply(op) {
    const d = op.uuid ? docAt(op.uuid) : null, o = dec(op.options ?? {}), ch = op.changes ? dec(op.changes) : null;
    if (op.k === "update") {
      if (!d) return;
      if (op.kind === "msg" && ch.rolls) ch.rolls = ch.rolls.map(r => (typeof r === "string" ? Dice.fromData(JSON.parse(r)) : r));   // Foundry reads a message's rolls back from their JSON
      if (op.kind !== "combat") { as(op.user, () => base[op.kind].call(d, ch, o)); if (op.kind === "msg") drawMsg(d); return; }
      const prior = { round: d.round, turn: d.turn, combatantId: d.combatant?.id ?? null, tokenId: d.combatant?.tokenId ?? null };
      foundry.utils.mergeObject(d, ch); d.started = d.round > 0; d.setupTurns();
      if (("turn" in ch || "round" in ch) && (d.round !== prior.round || d.turn !== prior.turn)) H.callAll("combatTurnChange", d, prior, { round: d.round, turn: d.turn, combatantId: d.combatant?.id ?? null, tokenId: d.combatant?.tokenId ?? null });
      H.callAll("updateCombat", d, foundry.utils.expandObject(ch), o, op.user);
    }
    else if (op.k === "make") as(op.user, () => base.make.call(d, op.kind, dec(op.list), o));
    else if (op.k === "drop") as(op.user, () => base.drop.call(d, op.kind, op.ids, o));
    else if (op.k === "combatants") { const list = dec(op.list); for (const u of list) { const c = d.combatants.get(u._id), { _id, ...rest } = u; if (c) foundry.utils.mergeObject(c, rest); } if (list.some(u => "initiative" in u || Object.keys(u).some(k => /place|init/i.test(k)))) d.setupTurns(); for (const u of list) { const { _id, ...rest } = u; H.callAll("updateCombatant", d.combatants.get(_id), foundry.utils.expandObject(rest), o, op.user); } }
    else if (op.k === "move") {
      if (op.revert) d.movementHistory = op.revert === "*" ? [] : d.movementHistory.filter(w => w.movementId !== op.revert); else if (op.mv.method !== "undo") d.movementHistory = [...(d.movementHistory.length ? d.movementHistory : [{ ...op.mv.origin, movementId: op.mv.id }]), { ...op.mv.destination, movementId: op.mv.id }];
      if (d.movementHistory.length === 1) d.movementHistory = [];
      foundry.utils.mergeObject(d, ch); const u = us.find(x => x.id === op.user); H.callAll("moveToken", d, op.mv, o, u); H.callAll("updateToken", d, foundry.utils.expandObject(ch), o, op.user);
    }
    else if (op.k === "msgMake") for (const m of dec(op.list).map(addMsg)) { H.callAll("createChatMessage", m, o, op.user); drawMsg(m); if (m.sound) X.log.push({ at: X.at(), what: "foundry", sound: m.sound }); }   // the log plays a message's sound once it is drawn
    else if (op.k === "msgDrop") { if (!d) return; W.messages.splice(W.messages.indexOf(d), 1); W.byUuid.delete(d.uuid); X.el(d)?.remove(); H.callAll("deleteChatMessage", d, o, op.user); }
    else if (op.k === "setting") { K.setting(op.key, dec(op.value)); game.settings.settings.get(`${F}.${op.key}`)?.onChange?.(dec(op.value)); }
    else if (op.k === "time") { game.time.worldTime += op.dt; H.callAll("updateWorldTime", game.time.worldTime, op.dt, {}, op.user); }
    else if (op.k === "regions") for (const r of dec(op.list)) { const g = addRegion(r); H.callAll("createRegion", g, o, op.user); }
    else if (op.k === "region") { const g = docAt(op.uuid); if (!g) return; if (op.drop) { K.scene.regions.delete(g.id); W.byUuid.delete(g.uuid); H.callAll("deleteRegion", g, o, op.user); } else { foundry.utils.mergeObject(g, ch); H.callAll("updateRegion", g, foundry.utils.expandObject(ch), o, op.user); } }
  }
  /* ---- the map's Regions, the settings, the clock ---- */
  const addRegion = d => {
    const g = { ...d, id: d._id, flags: d.flags ?? {}, behaviors: new K.Coll(), parent: K.scene, documentName: "Region", uuid: `Scene.${K.scene.id}.Region.${d._id}`, getFlag(s, k) { return this.flags?.[s]?.[k]; }, isOwner: game.user.isGM || rank(d.ownership, game.user) >= 3, toObject: () => dec(enc(d)), ...flagBy,
      async update(c = {}, o = {}) { if (!g.isOwner) deny(g, "update"); await send({ k: "region", uuid: g.uuid, changes: enc(c), options: enc(o) }); return g; }, async delete(o = {}) { if (!g.isOwner) deny(g, "delete"); await send({ k: "region", uuid: g.uuid, drop: true, options: enc(o) }); return g; } };
    g.object = { document: g, visible: true }; K.scene.regions.set(g.id, g); W.byUuid.set(g.uuid, g); return g;
  };
  Object.assign(K.scene, { documentName: "Scene", async createEmbeddedDocuments(kind, list, o = {}) { if (kind !== "Region") throw new Error(`_x-f.mjs makes no ${kind}`); const l = list.map(d => ({ ...d, _id: newId(), ownership: { default: 0, [me]: 3 } })); for (const d of l) raw.call("preCreateRegion", { ...d, updateSource: c => foundry.utils.mergeObject(d, c), toObject: () => d, parent: K.scene }, d, o, me); await send({ k: "regions", list: enc(l), options: enc(o) }); return l.map(d => K.scene.regions.get(d._id)); }, async setFlag() { return this; }, async update() { return this; } });
  Object.defineProperty(K.scene, "isOwner", { get: () => game.user.isGM }); W.byUuid.set(K.scene.uuid, K.scene);
  const S = game.settings, reg0 = S.register, set0 = S.set;
  S.register = (s, k, o) => { S.settings.set(`${s}.${k}`, { ...o, namespace: s, key: k }); reg0(s, k, o); };
  S.set = async (s, k, v) => { const c = S.settings.get(`${s}.${k}`); if (s === F && c?.scope === "world") { if (!game.user.isGM) throw new Error(`User ${game.user.name} lacks permission to change the world setting ${k}`); await send({ k: "setting", key: k, value: enc(v) }); return v; } await set0(s, k, v); c?.onChange?.(v); return v; };
  game.time.advance = async dt => { if (!game.user.isGM) throw new Error("only the GM moves the clock"); await send({ k: "time", dt }); return game.time.worldTime; };
  game.combats.get = id => [...game.combats].find(c => c.id === id) ?? null;
  const keys = new Map(); game.keybindings.register = (s, k, o) => { keys.set(k, o); };
  /** The key the system registered under this name, pressed (its own onDown). True when the system took it. */
  X.key = name => keys.get(name).onDown({}) === true;
  const ears = []; game.socket = { on: (ch, fn) => ears.push([ch, fn]), off() {}, emit: (ch, data) => { parentPort.postMessage({ t: "sock", data: { ch, data: JSON.parse(JSON.stringify(data)) } }); } };

  /* ---- the world, as data (a page that loads later, or again) ---- */
  X.snap = () => enc({ actors: game.actors.contents.map(a => ({ ...a.toObject(), ownership: { ...a.ownership } })), time: game.time.worldTime, regions: K.scene.regions.map(r => ({ ...r.toObject(), flags: r.flags })),
    tokens: K.scene.tokens.map(t => Object.fromEntries(["id", "actorId", "name", "x", "y", "elevation", "width", "height", "hidden", "disposition", "flags", "movementHistory", "detectionModes", "sight", "light", "displayName"].map(k => [k, t[k]]))),
    combats: [...game.combats].map(c => ({ id: c.id, round: c.round, turn: c.turn, flags: c.flags, list: c.combatants.map(x => ({ id: x.id, actorId: x.actorId, initiative: x.initiative, flags: x.flags, defeated: x.defeated })) })), messages: W.messages.map(m => m.toObject()) });
  const load = s0 => {
    const s = dec(s0), kinds = {};
    for (const a of s.actors) game.actors.set(a._id, new K.MiniActor(a));
    const placed = s.tokens.map(t => { const d = K.place(game.actors.get(t.actorId), 0, 0); K.scene.tokens.delete(d.id); W.byUuid.delete(d.uuid); return [d, t]; });   // the ids the kit gave are given back before the world's own are written
    for (const [d, t] of placed) { Object.assign(d, t); d.object.id = t.id; K.scene.tokens.set(d.id, d); reg(d); }
    for (const c of s.combats) { const cb = new K.MiniCombat(); cb.id = c.id; cb.flags = c.flags; const news = c.list.map(x => { const n = cb.add(game.actors.get(x.actorId)); cb.combatants.delete(n.id); return [n, x]; }); for (const [n, x] of news) { Object.assign(n, { id: x.id, initiative: x.initiative, flags: x.flags, defeated: x.defeated }); cb.combatants.set(n.id, n); reg(n); } cb.round = c.round; cb.turn = c.turn; cb.started = c.round > 0; fightHere(cb); }
    s.messages.forEach(addMsg); s.regions.forEach(addRegion); game.time.worldTime = s.time; return kinds;
  };
  const fightHere = cb => { if (![...game.combats].includes(cb)) game.combats.push(cb); game.combat = game.combats.active = game.combats.viewed = cb; reg(cb); for (const c of cb.combatants) reg(c); cb.setupTurns(); };
  K.combat = (...actors) => { const cb = new K.MiniCombat(); for (const a of actors) { if (!a.token) K.place(a, K.scene.tokens.size * 3, 0); cb.add(a); } cb.turns.forEach((c, i) => { c.initiative = 40 - i * 5; }); fightHere(cb); return cb; };
  X.away = id => { const u = us.find(x => x.id === id); u.active = false; H.callAll("userConnected", u, false); };
  /** This user of the table owns the actor. */
  X.own = (actor, id) => { actor.ownership = { ...(actor.ownership ?? {}), [id]: 3 }; const u = us.find(x => x.id === id); if (u) u.character ??= actor; return actor; };
  X.actor = name => game.actors.find(a => a.name.replace(/ \(level \d+\)$/, "") === name || a.name === name) ?? null;
  X.c = name => game.combat?.combatants.find(c => c.actor === X.actor(name)) ?? null;
  X.flag = (d, k) => d?.getFlag(F, k);

  /* ---- Dice So Nice and the browser's audio: what they were asked, and when ---- */
  X.dsn = (ms = 60) => { const running = new Map(); let on = true;
    game.dice3d = { isEnabled: () => on, turn: v => { on = v; }, showForRoll: async (roll, user) => { X.log.push({ at: X.at(), what: "throw", dice: roll.dice.map(d => d.faces) }); await X.pause(ms); X.log.push({ at: X.at(), what: "landed" }); return true; }, waitFor3DAnimationByMessageID: async id => { await null; return running.get(id) ?? true; } };   // the module's own answer lets every createChatMessage listener run first, then waits for a throw that is on
    const had = new Map(), play = (m, dice) => { if (!on || !dice.length) return; X.log.push({ at: X.at(), what: "throw", msg: m.id, dice }); running.set(m.id, (async () => { await X.pause(2); H.callAll("diceSoNiceRollStart", m.id, { roll: m.rolls.at(-1) }); await X.pause(ms); X.log.push({ at: X.at(), what: "landed", msg: m.id }); H.callAll("diceSoNiceRollComplete", m.id); running.delete(m.id); return true; })()); };
    for (const m of W.messages) had.set(m.id, m.rolls.length);
    H.on("createChatMessage", m => { had.set(m.id, m.rolls.length); play(m, m.rolls.flatMap(r => r.dice.map(d => d.faces))); });   // a message's rolls, and those an update adds to it
    H.on("updateChatMessage", m => { const n = had.get(m.id) ?? 0, more = m.rolls.slice(n); had.set(m.id, m.rolls.length); play(m, more.flatMap(r => r.dice.map(d => d.faces))); }); };
  X.audio = ({ rings = 2 } = {}) => {   // a riff file is read from the system's folder (a missing one can't be played), its sound isn't decoded: it "rings" for `rings` seconds
    game.settings.set("core", "globalInterfaceVolume", 0.5);
    const par = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime(v) { this.fade = v; X.log.push({ at: X.at(), what: "fade" }); } }), node = extra => ({ gain: par(), frequency: par(), Q: par(), connect() {}, stop() {}, ...extra });
    globalThis.AudioContext = class { state = "running"; sampleRate = 100; get currentTime() { return X.at() / 1000; } destination = {}; createGain() { return node(); } createBiquadFilter() { return node(); } createBuffer(c, n) { return { getChannelData: () => new Float32Array(n) }; }
      createOscillator() { return node({ start: () => X.log.push({ at: X.at(), what: "steel" }) }); } createBufferSource() { const n = node({ buffer: null, start: () => X.log.push({ at: X.at(), what: n.buffer?.riff ? "riff" : "steel", riff: n.buffer?.riff }) }); return n; } async close() {} };
    globalThis.OfflineAudioContext = class { async decodeAudioData(b) { return { riff: b.riff, sampleRate: 100, getChannelData: () => new Float32Array(rings * 100).fill(0.5) }; } };
    const old = globalThis.fetch; globalThis.fetch = async u => { const m = /systems\/twod12\/(sounds\/riffs\/(\w+\/\w+\/\w+)\.ogg)/.exec(String(u)); if (!m) return old(u); const fs = await import("node:fs"), { ROOT } = await import("./_kit.mjs"), ok = fs.existsSync(`${ROOT}/${m[1]}`) && fs.statSync(`${ROOT}/${m[1]}`).size > 0; return { ok, status: ok ? 200 : 404, arrayBuffer: async () => ({ riff: m[2] }) }; };
  };

  K.setting("refreshAskedFor", game.system.version);   // a world already asked about this version's compendium
  /** The open window of this class (rolldlg, pickwin...), waited for. */
  X.win = (cls, ms = 3000) => X.until(() => X.windows().find(a => a.element.classList.contains(cls)), ms);

  /** The [Chain] card this client shows now: { id, head, rule, rows: [{ i, num, name, cls, words, roll }], foot, words, el }. */
  X.chainEl = () => page.log.children.findLast(e => e.querySelector(".cc-card.chn")) ?? null;
  X.chain = () => {
    const e = X.chainEl(); if (!e) return null; const w = s => X.words(e.querySelector(s));
    return { id: e.dataset.messageId, last: page.log.lastElementChild === e, head: X.words(e.querySelectorAll(".cc-savehead").at(-1)), rule: w(".chn-rule"), foot: w(".chn-ft") || w(".chn-end"), settled: !!e.querySelector(".cc-card.settled"), fold: w(".cc-foldsum"), words: X.words(e), btns: e.querySelectorAll("[data-chn]").map(b => b.dataset.chn),
      rows: e.querySelectorAll(".chn-it").map(r => ({ i: Number(r.dataset.i), num: X.words(r.querySelector(".chn-num")), name: X.words(r.querySelector(".cc-cname")).replace(/ \(level \d+\)$/, ""), cls: r.className, words: X.words(r), roll: !!r.querySelector('[data-chn="roll"]') })) };
  };
  /** A button of the chain's card: "begin", "roll", "up"... on the row of this creature when it is named. */
  X.press = (what, name = null, k = 0) => { const e = X.chainEl(), at = name ? e.querySelectorAll(".chn-it").find(r => X.words(r.querySelector(".cc-cname")).startsWith(name)) : e, b = at?.querySelectorAll(what.startsWith(".") || what.startsWith("[") ? what : `[data-chn="${what}"]`)[k]; if (!b) return false; b.click(); return true; };
  /** An Action used from here against these creatures: its real window opens and Roll (or Use) is pressed in it. */
  X.use = async (actor, item, toks, faces = []) => { X.target(...toks); actor.token.object.control(); const n = W.messages.length, p = (async () => (await K.mod("actions")).useAction(actor, item, {}))(); p.catch(e => console.warn("use", e)); const w = await X.win("rolldlg"); if (!w) return null; X.faces.push(...faces); w.element.querySelector('[data-act="roll"]').click(); await X.until(() => W.messages.length > n); await p; await X.pause(60); return W.messages.slice(n); };

  /* ---- the client starts ---- */
  const queue = [];
  parentPort.on("message", async m => {
    if (m.t === "op") { if (queue.on) return void queue.push(m); X.ops++; let err = null; try { apply(m.op); } catch (e) { err = e; console.warn("op", m.op.k, e); } if (m.op.user === me) { const w = wait.get(m.op.r); wait.delete(m.op.r); err ? w?.no(err) : w?.ok(); } }
    else if (m.t === "sock") { for (const [ch, fn] of ears) if (ch === m.data.ch) try { fn(JSON.parse(JSON.stringify(m.data.data)), m.from); } catch (e) { console.warn("socket", e); } }
    else if (m.t === "run") { try { const v = await (0, eval)(`(${m.fn})`)(K, X, ...m.args); parentPort.postMessage({ t: "res", n: m.n, value: v === undefined ? undefined : JSON.parse(JSON.stringify(v)) }); } catch (e) { parentPort.postMessage({ t: "res", n: m.n, error: e?.stack ?? String(e) }); } }
  });
  if (given) load(given); else { await (0, eval)(`(${worldFn})`)(K, X); for (const a of game.actors) a.prepare(); parentPort.postMessage({ t: "world", snap: X.snap() }); }
  live = true;
  await import("../../../module/twod12.mjs");
  for (const cb of game.combats) { Object.setPrototypeOf(cb, CONFIG.Combat.documentClass.prototype); }
  { const S = await K.mod("actor-sheets"); Object.defineProperty(K.MiniActor.prototype, "sheet", { configurable: true, get() { if (!this._sheet) { const C = this.type === "npc" ? S.NpcSheet : S.CharacterSheet; this._sheet = Object.create(C.prototype); for (const k of ["actor", "document"]) Object.defineProperty(this._sheet, k, { value: this }); Object.defineProperty(this._sheet, "rendered", { value: false, writable: true }); this._sheet.render = () => {}; } return this._sheet; } }); }
  H.callAll("init");
  for (const cb of game.combats) { Object.setPrototypeOf(cb, CONFIG.Combat.documentClass.prototype); cb.setupTurns(); }
  H.callAll("setup"); for (const a of game.actors) a.prepare();
  H.callAll("canvasReady", canvas); H.callAll("ready");
  await X.pause(options.settle ?? 250);
  parentPort.postMessage({ t: "ready" });
}
