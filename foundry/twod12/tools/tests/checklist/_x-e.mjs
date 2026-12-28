// Shared by group E's tests (NPC cards and hit effects: ash-*, n890-*, n892-*, n899-*, n902-*, n934-*, n984-orc-charge, last-gasp, w949-gm-looks):
// a fight where the system's own hooks run (turns, conditions, moments, areas, going Down) and an Action goes from its use to its landed damage.
// Nothing here stands in for a rule: it registers the modules' hooks as twod12.mjs does at init, and calls the functions the buttons call.
// What it plays for Foundry, by hand: the turn's end. K.endTurn moves combat.turn and fires combatTurnChange (updateCombat only when the round changes); the
// system's own Combat.nextTurn (combat.mjs: the turn's log, the squad's order) doesn't run. Every "ends with his turn" and "at the end of its turn" of these
// tests rests on that; Foundry's real order is the script's part (n984-orc-charge, n892-templar).
import { magicKit } from "./_c-magic.mjs";
export * from "./_kit.mjs";
export { aim, use } from "./_kit-chain.mjs";
const F = "twod12";
export const pause = ms => new Promise(r => setTimeout(r, ms));
/** Waits (up to 3 s) until ask() is true; returns its last answer. */
export async function until(ask, ms = 3000) { const t0 = Date.now(); let r = ask(); while (!r && Date.now() - t0 < ms) { await pause(15); r = ask(); } return r; }

// just enough of an <a> for inline.mjs's enricher to write its buttons, read back as text
class El {
  constructor(tag) { this.tag = tag; this.cls = new Set(); this.dataset = {}; this.attrs = {}; this.inner = ""; this.classList = { add: (...c) => c.forEach(x => this.cls.add(x)), remove: (...c) => c.forEach(x => this.cls.delete(x)), toggle: (c, on) => { if (on ?? !this.cls.has(c)) this.cls.add(c); else this.cls.delete(c); }, contains: c => this.cls.has(c) }; }
  set innerHTML(v) { this.inner = v; } get innerHTML() { return this.inner; } set className(v) { this.cls = new Set(String(v).split(" ")); }
  querySelector(q) { const m = this.inner.includes(q.replace(/^\./, "").split(" ")[0]); return m ? ((this.parts ??= {})[q] ??= new El("i")) : null; } querySelectorAll() { return []; }
  addEventListener(n, f) { (this.on ??= {})[n] = f; } removeEventListener() {} remove() { this.gone = true; } contains() { return false; } closest() { return null; } getBoundingClientRect() { return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }; }
  setAttribute(k, v) { this.attrs[k] = v; } append(...c) { for (const x of c) this.inner += typeof x === "string" ? x : x.outerHTML; }
  get outerHTML() { const q = v => foundry.utils.escapeHTML(String(v)); return `<${this.tag} class="${[...this.cls].join(" ")}"${Object.entries(this.dataset).map(([k, v]) => ` data-${k.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)}="${q(v)}"`).join("")}${Object.entries(this.attrs).map(([k, v]) => ` ${k}="${q(v)}"`).join("")}>${this.inner}</${this.tag}>`; }
}
const unq = s => s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
/** The 2d12 buttons an HTML text holds: [{ kind, cfg, label }]. */
export const chipsIn = html => [...String(html ?? "").matchAll(/<a\b[^>]*data-twod12-inline="(\w+)"[^>]*data-cfg="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map(m => ({ kind: m[1], cfg: JSON.parse(unq(m[2])), label: m[3].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() }));

/** PIXI objects that keep what is done to them: film.t is the clock (ms), film.sprites and film.texts every one made. */
export function recorder(film) {
  const spot = o => ({ get x() { return o._x ?? 0; }, get y() { return o._y ?? 0; }, set(x, y = x) { o._x = x; o._y = y; } });
  class Thing { constructor() { this.children = []; this.destroyed = false; this.position = spot(this.p = {}); this.scale = spot(this.s = { _x: 1, _y: 1 }); this.anchor = spot({}); this.born = film.t; this.track = []; }
    get width() { return this._w ?? Math.max(0, ...this.children.map(c => c.width || 0)); } set width(v) { this._w = v; } get height() { return this._ht ?? Math.max(0, ...this.children.map(c => c.height || 0)); } set height(v) { this._ht = v; }
    addChild(c) { c.parent = this; this.children.push(c); return c; } removeChild(c) { this.children = this.children.filter(x => x !== c); c.parent = null; c.gone = film.t; return c; } destroy() { this.destroyed = true; this.gone ??= film.t; } }
  class Sprite extends Thing { constructor(tx) { super(); film.sprites.push(this); this.pics = []; this.texture = tx; } set texture(v) { this._tx = v; if (v) this.pics.push({ at: film.t, tx: v }); } get texture() { return this._tx; } }
  class Text extends Thing { constructor(text, style) { super(); Object.assign(this, { text, style, width: String(text).length * 7, height: 14 }); film.texts.push(this); } }
  class Graphics extends Thing { constructor() { super(); return new Proxy(this, { get: (o, k, me) => (k in o ? o[k] : typeof k === "string" && k !== "then" ? () => me : undefined), set: (o, k, v) => { o[k] = v; return true; } }); } }
  return { Thing, Sprite, Text, Graphics };
}

export async function npcKit() {
  const K = await magicKit();
  // Foundry's enrichHTML, for the system's own enricher only (inline.mjs registerInline): a text's @Condition[...] becomes its button
  CONFIG.TextEditor = { enrichers: [] }; const IN = await K.mod("inline"); IN.registerInline();
  foundry.applications.ux.TextEditor.implementation.enrichHTML = async (t, options = {}) => {
    let s = String(t ?? "");
    for (const { pattern, enricher } of CONFIG.TextEditor.enrichers) {
      const parts = []; let at = 0;
      for (const m of s.matchAll(pattern)) { const old = globalThis.document; globalThis.document = { createElement: tag => new El(tag) }; let p; try { p = enricher(m, options); } finally { globalThis.document = old; } const el = await p; parts.push(s.slice(at, m.index), el ? el.outerHTML : m[0]); at = m.index + m[0].length; }
      s = parts.join("") + s.slice(at);
    }
    return s;
  };
  // Foundry's toggleStatusEffect and preUpdateActor, which the kit's actor leaves out (as _b-table.mjs table())
  K.MiniActor.prototype.toggleStatusEffect ??= async function (id, { active } = {}) {
    const has = this.effects.filter(e => e.statuses.has(id)), on = active ?? !has.length;
    if (!on) { if (has.length) await this.deleteEmbeddedDocuments("ActiveEffect", has.map(e => e.id)); return; }
    if (has.length) return;
    const st = CONFIG.statusEffects.find(s => s.id === id), item = K.item(st?.name ?? "", "conditions");
    if (item) return (await K.mod("effects")).createEffect(this, item, null);
    return (await this.createEmbeddedDocuments("ActiveEffect", [{ name: st?.name ?? id, statuses: [id] }]))[0];
  };
  const write = K.MiniActor.prototype.update;
  if (!write.pre) { K.MiniActor.prototype.update = async function (changes = {}, options = {}) { const ch = foundry.utils.expandObject(changes); if (Hooks.call("preUpdateActor", this, ch, options, "gm") === false) return this; return write.call(this, ch, options); }; K.MiniActor.prototype.update.pre = true; }
  // the hooks twod12.mjs registers at init that these tests need
  (await K.mod("combat")).registerCombatHooks(); (await K.mod("effects")).registerEffectHooks(); (await K.mod("conditions")).registerConditionRules();
  (await K.mod("moment")).registerMomentHooks(); (await K.mod("evadeafter")).registerEvadeAfter(); (await K.mod("down")).registerDownHooks(); (await K.mod("aura")).registerAuraHooks();
  globalThis.document = undefined;   // no page: an Emanation around its user is confirmed by itself (template.mjs), a movement's bar isn't drawn
  // a Region as Foundry gives it (combat.mjs takes the turn's snapshot of the scene)
  const make = K.scene.createEmbeddedDocuments;
  K.scene.createEmbeddedDocuments = async (...a) => { const l = await make(...a); for (const r of l) r.toObject = () => JSON.parse(JSON.stringify({ _id: r.id, name: r.name, shapes: r.shapes, flags: r.flags })); return l; };
  // a drawing surface that takes every call and draws nothing
  const ink = () => { const t = { children: [], destroyed: false }; return new Proxy(t, { get: (o, k, self) => (k in o ? o[k] : typeof k !== "string" || ["then", "parent"].includes(k) ? undefined : ["position", "scale", "anchor", "pivot", "style"].includes(k) ? { set() {} } : ["x", "y", "width", "height"].includes(k) ? 0 : k === "removeChildren" ? () => [] : () => self), set: (o, k, v) => { o[k] = v; return true; } }); };
  globalThis.PIXI = new Proxy({}, { get: () => class { constructor() { return ink(); } } });
  canvas.interface = ink(); canvas.app.view = { style: {} }; 
  const heard = {}; canvas.stage.on = (n, f) => { (heard[n] ??= new Set()).add(f); }; canvas.stage.off = (n, f) => heard[n]?.delete(f);
  /** The mouse on the map: a move onto that square, then a click. */
  K.mapClick = (col, row) => { const p = { x: col * 100 + 50, y: row * 100 + 50 }, ev = { button: 0, getLocalPosition: () => p, data: { getLocalPosition: () => p }, target: { tagName: "CANVAS" }, preventDefault() {}, stopPropagation() {} }; for (const n of ["pointermove", "pointerdown"]) for (const f of [...(heard[n] ?? [])]) f(ev); };
  // the grid's path measure with the system's price for each step (as n1001-grabbed.mjs; every second diagonal counts 2)
  const sq = p => ({ i: Math.floor((p.y + 1) / 100), j: Math.floor((p.x + 1) / 100) });
  canvas.grid.measurePath = (pts, { cost } = {}) => {
    let d = 0, c = 0, g = 0, prev = sq(pts[0]);
    for (const q of pts.slice(1).map(sq)) while (prev.i !== q.i || prev.j !== q.j) {
      const n = { i: prev.i + Math.sign(q.i - prev.i), j: prev.j + Math.sign(q.j - prev.j) }, st = n.i !== prev.i && n.j !== prev.j ? (++g % 2 ? 1 : 2) : 1;
      d += st; c += typeof cost === "function" ? cost(prev, n, st, {}) : st; prev = n;
    }
    return { distance: d, cost: c, spaces: d };
  };
  (await K.mod("move")).registerMovement();
  // the Check's dice by hand (K.dice: the next faces of 1d12); the others as _kit-ash.mjs rolls them
  K.dice = []; const Roll0 = globalThis.Roll;
  globalThis.Roll = class extends Roll0 { static fromTerms(terms) { return Object.assign(new this("0"), { terms }); } async evaluate() { await super.evaluate(); if (this.formula === "1d12" && K.dice.length) { this.total = K.dice.shift(); this.dice = [{ faces: 12, number: 1, results: [{ result: this.total, active: true }], total: this.total }]; } return this; } };
  const A = await K.mod("actions"), CD = await K.mod("ccdamage"), MO = await K.mod("moment");
  return Object.assign(K, {
    /** These creatures placed ([[actor, col, row], ...]) and in a started fight in that order, Initiative going down, each with its AP. */
    async start(...list) {
      for (const [a, c, r] of list) { K.place(a, c, r); a.token.isOwner = true; a.token.disposition = a.type === "character" ? 1 : -1; }
      const c = await K.fight(...list.map(l => l[0]));
      c.turns.forEach((t, i) => { t.initiative = 100 - i; });
      // Foundry's update of several combatants, which puts the turns in the order of their Initiative
      c.updateEmbeddedDocuments = async (kind, rows) => {
        for (const { _id, ...ch } of rows) await c.combatants.get(_id).update(ch);
        const l = c.combatants.contents.sort((a, b) => (b.initiative ?? -999) - (a.initiative ?? -999)); c.combatants.clear(); for (const x of l) c.combatants.set(x.id, x);
      };
      return c;
    },
    /** What the floating texts show from here on (floattext.mjs, drawn by a clock the test turns): K.floats, each { on, text, color, kind, pool, crit, hit }. */
    async floating() {
      const FT = await K.mod("floattext"), steps = new Set(); K.floats = [];
      canvas.app.ticker = { add: f => steps.add(f), remove: f => steps.delete(f), deltaMS: 16 };
      K.setting("rollAudio", false);
      if (!K.floatOn) { K.floatOn = true; FT.registerFloatText(); }
      FT.renderers.line = (t, token) => { K.floats.push({ on: token.name, ...t, hit: false }); return { view: ink(), h: 20, frame: () => ({ alpha: 1, out: 0, scale: 1 }), show() {}, destroy() {} }; };
      FT.renderers.hit = (token, t) => { const f = K.floats.findLast(x => x.on === token.name && x.text === t.text); if (f) f.hit = true; };
      /** Turns the clock until nothing waits to be shown. */
      K.floated = async () => { await pause(10); for (let i = 0; i < 12; i++) { for (const f of [...steps]) f(); await pause(12); } return K.floats; };
    },
    /** Runs fn with a page: every bar the system puts on it is handed to onBar(bar) (its text in bar.inner), which presses its buttons (press(bar, ".lb-go")). */
    async paged(fn, onBar) {
      const old = globalThis.document, show = (...l) => { for (const x of l) if (x instanceof El) setTimeout(() => onBar(x), 0); };
      const body = new El("body"); body.append = show; body.appendChild = x => { show(x); return x; };
      globalThis.document = { body, documentElement: new El("html"), createElement: tag => new El(tag), querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, addEventListener() {}, removeEventListener() {} };
      try { return await fn(); } finally { globalThis.document = old; }
    },
    /** Runs fn with the system's real roll window (rollwindow.mjs), never drawn: K.windows gets each one that opens ({ title, inp, html }), then it is closed unanswered. */
    async realWindow(fn) {
      const { RollWindow } = await K.mod("rollwindow"), RD = await K.mod("rolldlg"), draw = RollWindow.prototype.render, door = globalThis.__twod12RollDialog; K.windows = [];
      delete globalThis.__twod12RollDialog;
      RollWindow.prototype.render = function () { if (this.told) return this; this.told = true; K.windows.push({ inp: this.inp, st: this.st, html: RD.dialogHtml(this.inp, this.st), lines: RD.ledger(this.inp, this.st).flatMap(g => (g.lines ?? []).map(l => ({ ...l, group: g.id }))) }); setTimeout(() => this.close(), 0); return this; };
      try { await fn(); } finally { RollWindow.prototype.render = draw; globalThis.__twod12RollDialog = door; }
      return K.windows;
    },
    press: (bar, q) => bar.querySelector(q)?.on?.click?.({ preventDefault() {}, stopPropagation() {}, target: { closest: () => null } }),
    /** A drag of its owner along these squares ([[col, row], ...], its own square first), through Foundry's hooks: "" or why it was refused. */
    async drag(actor, path) {
      const t = actor.token, px = path.map(([x, y]) => ({ x: x * 100, y: y * 100 })), n = K.notes.length, r = canvas.grid.measurePath(px), from = px[0], to = px.at(-1);
      const mv = { id: `d${n}`, method: "dragging", origin: from, destination: to, passed: { waypoints: px.slice(1), distance: r.distance, cost: r.cost }, pending: { waypoints: [], distance: 0, cost: 0 } };
      if (Hooks.call("preMoveToken", t, mv, {}) === false) { await pause(30); return K.notes.slice(n).map(x => x.text).join(" ") || "refused"; }
      Object.assign(t, to); Hooks.callAll("moveToken", t, mv, {}, game.user); Hooks.callAll("updateToken", t, to, {}, "gm"); await pause(150); return "";
    },
    /** The creature as at a new turn of its own: 4 AP, no Strike and no Frequency used. */
    async fresh(...actors) { for (const a of actors) { await a.unsetFlag(F, "usage"); const c = game.combat.combatants.find(x => x.actor === a); if (c) await c.update({ "flags.twod12.ap": 4, "flags.twod12.rap": 1, "flags.twod12.usedHere": null, "flags.twod12.turnLog": [] }); } },
    /** Uses the Action against these targets, its roll window answered with this Tier; returns the messages it posted. */
    async act(actor, name, targets = [], tier = 2, opts = {}) {
      const n = K.messages.length; K.ash.tier = tier; K.ash.target(...targets); canvas.tokens.releaseAll(); actor.token.object.control();
      let late; const stuck = new Promise((ok, no) => { late = setTimeout(() => no(new Error(`${actor.name}'s ${name} asks something this test doesn't answer${K.live().map(s => `: ${s.rows.map(r => r.itemName)}`).join("")}`)), 4000); });
      try { await Promise.race([stuck, A.useAction(actor, typeof name === "string" ? K.own(actor, name, "action") : name, { noHandle: true, ...opts })]); } finally { K.ash.tier = 0; clearTimeout(late); }
      await pause(30);
      const made = K.messages.slice(n), its = m => K.ccOf(m)?.name === (typeof name === "string" ? name : name.name);   // the Action's own card first (a Reactions message can come between)
      return [...made.filter(its), ...made.filter(m => !its(m))];
    },
    /** Every Reaction still asked is passed. */
    async passAll() { await pause(60); for (const st of K.live()) for (const r of st.rows) if (r.state === "wait") await K.rxClick(st, "rxPass", r.i); await pause(20); },
    ccOf: m => m?.getFlag?.(F, "cc") ?? null,
    dmgOf: m => m?.getFlag?.(F, "ccDmg") ?? null,
    chips: m => chipsIn(m?.content),
    /** A click on a card's button, as twod12.mjs's click listener passes it on. */
    async chipClick(msg, chip) { await IN.handleInline(chip.kind, chip.cfg, { message: msg }); await pause(20); },
    /** The attack card's Roll Damage button: returns the damage message. */
    async rollDamage(msg) { const n = K.messages.length; await A.rollDamage(msg, { win: null }); await pause(20); return K.messages.slice(n).find(m => K.dmgOf(m)) ?? (K.dmgOf(msg) ? msg : null); },
    /** The damage message's Apply all button. `over`: a promise, since an Interrupt may hold the damage. */
    applyAll: msg => CD.ccDamageClick("ccApplyAll", { dataset: {} }, msg),
    /** The Save card's Roll button of its creature (by actor), on dice that give this Tier with no Doubles. */
    async save(msg, actor, tier) {
      const st = msg.getFlag(F, "saveCard"), i = st.rows.findIndex(r => fromUuidSync(r.uuid)?.actor === actor), need = st.cfg.dc + 3 - (actor.system.attributes[st.cfg.attr] ?? 0);
      K.dice = tier === 1 ? [1, 2, 3] : tier === 3 ? [11, 10, 9] : [Math.ceil(need / 2) + 1, need - Math.ceil(need / 2) - 1, 1];   // the third: a Favored Save's
      // its real roll window (checkwindow.mjs), never drawn: Roll is pressed as it opens; K.saveWindow keeps what it lists
      const { CheckRollWindow } = await K.mod("checkwindow"), draw = CheckRollWindow.prototype.render, doc = globalThis.document;
      CheckRollWindow.prototype.render = function () { K.saveWindow = { title: this.st.title, mods: (this.st.mods ?? []).filter(m => m.match && !m.info).map(m => ({ name: m.name, boons: m.boons || 0, banes: m.banes || 0 })) }; queueMicrotask(() => this._submit()); return this; };
      globalThis.document = { createElement: tag => new El(tag), querySelector: () => null, querySelectorAll: () => [], getElementById: () => null };
      K.saveWindow = null;
      try { await IN.saveRoll(msg, i); } finally { CheckRollWindow.prototype.render = draw; globalThis.document = doc; K.dice = []; }
      await pause(20);
      return msg.getFlag(F, "saveCard").rows[i]?.result ?? null;
    },
    /** Writes this damage on the creature: `left` Health left in its pool. */
    wound: (a, left) => a.update({ "system.damage.bodyLethal": a.system.pool - left }),
    /** The combatant of a creature, and one of its flags. */
    flag: (a, k) => game.combat.combatants.find(x => x.actor === a)?.getFlag(F, k),
    /** Runs fn with a wall across every line of the map (no sight, no Line of Effect). */
    async walled(fn) {
      const { forgetSeen } = await K.mod("conditions"), old = CONFIG.Canvas.polygonBackends, shut = { testCollision: () => true };
      CONFIG.Canvas.polygonBackends = { sight: shut, move: shut }; forgetSeen();   // conditions.mjs keeps an answer 2 seconds
      try { return await fn(); } finally { CONFIG.Canvas.polygonBackends = old; forgetSeen(); }
    },
    /** This use's roll-window lines that count, by name: { "Daunted (Wolf)": "\u25bc1" }. Rolled with this Tier (1: a Shove's Pushed would wait for a click on the map). */
    async counted(actor, name, target, tier = 1) {
      K.ash.turnOf(actor); await K.fresh(actor); K.ash.target(target); canvas.tokens.releaseAll(); actor.token.object.control();
      const { use } = await import("./_kit-chain.mjs"), r = await use(K, actor, K.own(actor, name, "action"), { tier });
      return { opened: r.windows, on: Object.fromEntries(r.lines.filter(l => l.group === "roll" && l.state === "on").map(l => [l.name, l.amount])), msgs: r.msgs, all: r.lines };
    },
    /** The Reactions messages still open, and the click on one of their rows. */
    live: () => K.messages.map(m => m.getFlag?.(F, "rx")).filter(s => s && !s.done),
    rxClick: (st, k, i) => MO.rxClick(K.messages.find(m => m.getFlag?.(F, "rx")?.id === st.id), { dataset: { twod12: k, row: String(i) }, tagName: "DIV" }),
    /** End Turn, with the hook Foundry calls for it. late: the hook's prior state already names the creature whose turn begins (the case v0.0.984 fixed). */
    async endTurn({ late = false } = {}) {
      const c = game.combat, prior = { round: c.round, turn: c.turn, combatantId: c.combatant.id, tokenId: c.combatant.tokenId };
      c.turn += 1; if (c.turn >= c.turns.length) { c.turn = 0; c.round += 1; Hooks.callAll("updateCombat", c, { round: c.round, turn: c.turn }, {}, "gm"); }
      if (late) Object.assign(prior, { round: c.round, turn: c.turn, combatantId: c.combatant.id, tokenId: c.combatant.tokenId });
      Hooks.callAll("combatTurnChange", c, prior, {}); await pause(120);
    },
    vigorLost: a => (a.system.damage?.bodyLethal ?? 0) + (a.system.damage?.bodyNonlethal ?? 0),
    resolveLost: a => (a.system.damage?.mindLethal ?? 0) + (a.system.damage?.mindNonlethal ?? 0),
    fx: (a, name) => a.effects.find(e => e.name.startsWith(name)) ?? null
  });
}
