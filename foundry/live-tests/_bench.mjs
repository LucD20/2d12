// The live runner's bench: the whole 2d12 system started on a small page (_bench-page.mjs), and around it as much of Foundry as the runner and the recipes talk to:
// documents that are created, changed and deleted through their hooks, scenes that are viewed, settings with their registrations, the world's clock, a user's
// flags, a map that pans and zooms, the mouse on it (a click selects a token, a drag moves it with its ruler's label, two clicks open a Region), what lies under a
// point of the screen; the real sheets, buttons in the chat's texts, Regions with their price and light, walls, a tooltip, the Combat tab, sound that is silent.
// It is what the six groups' own benches had, put together. What it can't show: a layout (every element that is shown has the same small box in the corner, unless
// smoke-rects*.json gives it one), Foundry's own code. A recipe that passes here has its steps and its reads right; only Foundry says if they hold there.
import { world, Ev, El, pause, engine, rollSheets } from "./_bench-page.mjs";
import { Coll, ROOTURL } from "../twod12/tools/tests/checklist/_kit.mjs";
export { pause, El, Ev };
const F = "twod12", GS = 100;

export async function bench() {
  const B = await world(), { K } = B, U = foundry.utils;
  Object.assign(game, { world: { id: "bench" }, version: "14.371 (a stand-in)", paused: false }); game.modules.contents ??= [];
  navigator.userAgent ??= "node";
  const tag = document.createElement("script"); tag.src = `${ROOTURL}module/twod12.mjs`; document.head.append(tag);

  /* ---------------- documents */
  /** Foundry's order for a new document: the pre hook (which may change it, or refuse it), the document, the create hook. */
  const born = (type, data, parent, make) => {
    const d = U.deepClone(data), pending = { documentName: type, name: d.name, parent, flags: d.flags ?? {}, updateSource: ch => { U.mergeObject(d, ch); }, toObject: () => U.deepClone(d) };
    if (Hooks.call(`preCreate${type}`, pending, d, {}, game.user.id) === false) return null;
    const doc = make(d); if (type !== "ChatMessage") Hooks.callAll(`create${type}`, doc, {}, game.user.id); return doc;
  };
  const gone = async (type, doc, out) => { if (Hooks.call(`preDelete${type}`, doc, {}, game.user.id) === false) return doc; out(); Hooks.callAll(`delete${type}`, doc, {}, game.user.id); return doc; };
  Actor.create = async data => born("Actor", data, null, d => { const a = new K.MiniActor({ ...d, flags: d.flags }); game.actors.set(a.id, a); return a; });
  K.MiniActor.prototype.delete = async function () { return gone("Actor", this, () => game.actors.delete(this.id)); };
  K.MiniActor.prototype.getTokenDocument = async function (d = {}) { const o = { ...U.deepClone(this.prototypeToken ?? {}), name: this.name, ...d, actorId: this.id }; return { toObject: () => o }; };
  // the real sheets, drawn again when their document changes
  { const AS = await K.mod("actor-sheets"), IS = await K.mod("item-sheet");
    Object.defineProperty(K.MiniActor.prototype, "sheet", { configurable: true, get() { if (!this._sheet) { this._sheet = new (this.type === "npc" ? AS.NpcSheet : AS.CharacterSheet)({ document: this }); const r = this._sheet; Object.defineProperty(r, "render", { configurable: true, value: o => Object.getPrototypeOf(r).render.call(r, o) }); } return this._sheet; }, set(v) { this._sheet = v; } });
    K.MiniActor.prototype.render = function () { if (this._sheet?.rendered) this._sheet.render({}); return this; };
    Object.defineProperty(K.MiniItem.prototype, "sheet", { configurable: true, get() { return (this._sheet ??= new IS.TwoD12ItemSheet({ document: this })); }, set(v) { this._sheet = v; } });
    const redraw = d => { for (let x = d; x; x = x.parent) if (x._sheet?.rendered) x._sheet.render({}); for (const i of d?.items ?? []) if (i._sheet?.rendered) i._sheet.render({}); };
    for (const h of ["updateActor", "updateItem", "createItem", "deleteItem", "createActiveEffect", "updateActiveEffect", "deleteActiveEffect"]) Hooks.on(h, redraw); }
  // an actor's change reaches its hooks as an object, not as paths
  { const up = K.MiniActor.prototype.update; K.MiniActor.prototype.update = async function (ch = {}, op = {}) { return up.call(this, U.expandObject(ch), op); }; Object.assign(K.MiniActor.prototype.update, { pre: true }); }
  K.MiniActor.prototype.getActiveTokens = function (linked, documents) { return this.token ? [documents ? this.token : this.token.object] : []; };
  // Items of the world's own
  Item.create = async data => born("Item", data, null, d => { delete d._id; const it = new K.MiniItem(d); it.prepare(); it.flags = d.flags ?? it.flags; game.items.set(it.id, it); return it; });
  { const del = K.MiniItem.prototype.delete; K.MiniItem.prototype.delete = async function () { return this.parent ? del.call(this) : gone("Item", this, () => game.items.delete(this.id)); };
    game.items.importFromCompendium = async (pack, id, over = {}) => Item.create({ ...(await pack.getDocument(id)).toObject(), ...over });
    class Loose extends K.MiniItem { updateSource(d) { const all = this.toObject(); U.mergeObject(all, d); this.name = all.name; this.system._load(all.system); } } Item.implementation = Loose; }
  const say = ChatMessage.create; ChatMessage.create = async function (data = {}, o) { const out = []; for (const x0 of [data].flat()) { const x = { ...x0, speaker: { alias: "GM", ...(x0.speaker ?? {}) } }; const m = born("ChatMessage", x, null, d => d); if (m) out.push(await say.call(ChatMessage, m, o)); } return Array.isArray(data) ? out : out[0]; };
  const msgGone = ChatMessage.prototype.delete; ChatMessage.prototype.delete = async function () { if (Hooks.call("preDeleteChatMessage", this, {}, "gm") === false) return this; return msgGone.call(this); };
  const msgUp = ChatMessage.prototype.update; ChatMessage.prototype.update = async function (ch, o) { if (Hooks.call("preUpdateChatMessage", this, ch, o ?? {}, "gm") === false) return this; return msgUp.call(this, ch, o); };
  Object.defineProperty(ChatMessage.prototype, "documentName", { configurable: true, get: () => "ChatMessage" });
  Object.defineProperty(Combat.prototype, "documentName", { configurable: true, get: () => "Combat" });
  const makeCombat = CONFIG.Combat.documentClass;
  Combat.create = async data => born("Combat", data, null, d => { const c = new makeCombat(); Object.defineProperty(c, "turns", { value: [], writable: true, configurable: true }); c.flags = d.flags ?? {}; c.sceneId = d.scene; c.name = "fight"; game.combat = c; game.combats.push(c); game.combats.active = game.combats.viewed = c; return c; });
  Combat.prototype.createEmbeddedDocuments = async function (type, rows) { const out = []; for (const r of rows) { const t = K.scene.tokens.get(r.tokenId); { const c = await B.join(this, t.actor, r.initiative), up = c.update; c.update = async function (...b) { await null; return up.apply(this, b); }; out.push(c); } }   // a combatant's write lands after the code that asked for it
    this.setupTurns(); for (const c of out) Hooks.callAll("createCombatant", c, {}, "gm"); return out; };
  // a flag's key may be a path ("assess.ash-acolyte")
  { const C = makeCombat.prototype, set = C.setFlag; if (!("isOwner" in C)) C.isOwner = true; C.setFlag = async function (s, k, v) { if (!String(k).includes(".")) return set.call(this, s, k, v); U.setProperty((this.flags[s] ??= {}), k, v); Hooks.callAll("updateCombat", this, { flags: { [s]: U.expandObject({ [k]: v }) } }, {}, "gm"); return this; }; }
  const fightGone = Combat.prototype.delete; Combat.prototype.delete = async function () { if (Hooks.call("preDeleteCombat", this, {}, "gm") === false) return this; return fightGone.call(this); };
  Combat.prototype.activate = async function () { game.combat = game.combats.active = game.combats.viewed = this; return this; };

  for (const p of ["pcs", "npcs"]) { const rows = K.raw[p].map(j => ({ _id: j._id, id: j._id, name: j.name, documentName: "Actor", pack: p, toObject: () => U.deepClone(j) })); game.packs.set(`${F}.${p}`, Object.assign(new Coll(rows.map(r => [r.id, r])), { collection: `${F}.${p}`, documentName: "Actor", getIndex: async () => rows, getDocument: async id => rows.find(r => r.id === id) ?? null })); }
  { const maps = K.raw.scenes ?? []; if (maps.length) game.packs.set(`${F}.scenes`, { collection: `${F}.scenes`, documentName: "Scene", getIndex: async () => maps.map(s => ({ _id: s._id, name: s.name })), getDocument: async id => { const s = maps.find(x => x._id === id); return s ? { ...s, toObject: () => U.deepClone(s) } : null; } }); }

  /* ---------------- scenes: K.scene is the canvas's own, so it plays the tests' scene; his scene is a plain one */
  const inScene = { Token: "tokens", Region: "regions", Wall: "walls", AmbientLight: "lights", Drawing: "drawings", Tile: "tiles", Note: "notes", AmbientSound: "sounds" };
  const S = K.scene; Object.assign(S, { drawings: new Coll(), notes: new Coll(), sounds: new Coll() });
  const sceneOf = (o, id) => Object.assign(o, { id, documentName: "Scene", flags: {}, active: false, uuid: `Scene.${id}`,
    async view() { canvas.ready = false; await pause(5); canvas.scene = this; game.scenes.viewed = this; canvas.pan({ x: 1500, y: 1000, scale: 1 }); canvas.ready = true; Hooks.callAll("canvasReady", canvas); return this; },
    async activate() { if (Hooks.call("preUpdateScene", this, { active: true }, {}, "gm") === false) return this; for (const s of game.scenes) s.active = false; this.active = true; game.scenes.active = this; return this.view(); },
    async update(ch) { if (Hooks.call("preUpdateScene", this, ch, {}, "gm") === false) return this; U.mergeObject(this, ch); return this; },
    async delete() { return gone("Scene", this, () => { game.scenes.delete(id); for (const c of Object.values(inScene)) this[c]?.clear?.(); }); } });
  const his = sceneOf({ name: "His scene", tokens: new Coll(), regions: new Coll(), walls: new Coll() }, "hisScene"); his.active = true; game.scenes.clear(); game.scenes.set(his.id, his); Object.assign(game.scenes, { active: his, viewed: his, current: his }); canvas.scene = his;
  Scene = { create: async data => born("Scene", data, null, d => { sceneOf(S, S.id); const { flags, ...rest } = d; U.mergeObject(S, rest); S.flags = flags ?? {}; S.grid.size = GS; game.scenes.set(S.id, S); return S; }) };
  const place = (d, type, coll) => {
    if (type === "Token") {
      // an unlinked token has an actor of its own, with the world actor's id
      const w = game.actors.get(d.actorId); let a = w; if (d.actorLink === false) { a = new K.MiniActor(U.deepClone(w.toObject())); const own = U.randomID(); Object.defineProperty(a, "uuid", { get: () => (a.token ? `${a.token.uuid}.Actor.${a.id}` : `Actor.${own}`) }); game.actors.set(d.actorId, a); }
      const t = K.place(a, d.x / GS, d.y / GS); game.actors.set(d.actorId, w); Object.assign(t, { name: d.name, elevation: d.elevation ?? 0, flags: d.flags ?? {}, hidden: !!d.hidden, actorLink: d.actorLink !== false, ...(d.disposition === undefined ? {} : { disposition: d.disposition }) }); if (d.light) t.light = U.deepClone(d.light);
      if (a !== w) { K.world.byUuid.set(a.uuid, a); for (const x of [...a.items, ...a.effects]) K.world.byUuid.set(x.uuid, x); }
      Object.assign(t, { parent: S, isOwner: true, testUserPermission: () => true, move: (to, o) => walk(t, to, o), delete: async () => gone("Token", t, () => { S.tokens.delete(t.id); }), measureMovementPath: (p, { cost } = {}) => canvas.grid.measurePath(p, { cost }) });   // as V14's: with no cost function handed to it, the cost is the bare distance
      const o = t.object; o.measureMovementPath = p => price(t, p); const dim = () => Number(t.light?.dim) || 0, bright = () => Number(t.light?.bright) || 0;
      o.mouseInteractionManager = { isDragging: false, cancel() { endDrag(); } }; Object.defineProperty(o, "movementAnimationPromise", { get: () => null }); for (const k of ["x", "y"]) if (!(k in o)) Object.defineProperty(o, k, { get: () => t[k] });
      Object.defineProperty(o, "light", { configurable: true, get: () => ({ active: dim() > 0, radius: dim() * GS, data: { radius: dim() * GS }, object: o }) }); Object.defineProperty(o, "brightRadius", { configurable: true, get: () => (bright() ? bright() * GS + 50 : 0) });
      o.mesh = { position: { set(x, y) { o.mesh.x = x; o.mesh.y = y; } }, scale: { x: 1, y: 1, set(x, y) { this.x = x; this.y = y; } }, get x() { return this._x ?? t.x + 50; }, set x(v) { this._x = v; }, get y() { return this._y ?? t.y + 50; }, set y(v) { this._y = v; }, destroyed: false }; o.renderFlags = { set() { o.mesh._x = o.mesh._y = undefined; } };
      return t;
    }
    const doc = { ...d, id: d._id ?? U.randomID(), documentName: type, parent: S, toObject: () => U.deepClone(d), flags: d.flags ?? {}, getFlag(s, k) { return this.flags?.[s]?.[k]; }, async setFlag(s, k, v) { (this.flags[s] ??= {})[k] = v; return this; }, async update(ch) { if (Hooks.call(`preUpdate${type}`, this, ch, {}, "gm") === false) return this; U.mergeObject(this, ch); Hooks.callAll(`update${type}`, this, ch, {}, "gm"); return this; } };
    doc.uuid = `Scene.${S.id}.${type}.${doc.id}`; if (type === "Region") { const l = new Coll(); for (const b of d.behaviors ?? []) l.set(U.randomID(), b); doc.behaviors = l; } doc.delete = async () => gone(type, doc, () => S[coll].delete(doc.id)); S[coll].set(doc.id, doc); if (type === "Region") areaOf(doc); return doc;
  };
  S.createEmbeddedDocuments = async (type, rows) => { return rows.map(r => born(type, r, S, d => place(d, type, inScene[type]))).filter(Boolean); };
  S.deleteEmbeddedDocuments = async (type, ids) => { for (const id of ids) await S[inScene[type]].get(id)?.delete(); };
  S.getEmbeddedCollection = type => S[inScene[type]];
  /** A Region on the map: its test of a point, its box, whether it is drawn. */
  const inShape = (h, p) => { if (h.type !== "polygon") return p.x >= h.x && p.x < h.x + h.width && p.y >= h.y && p.y < h.y + h.height; let on = false; const q = h.points; for (let a = 0, b = q.length - 2; a < q.length; b = a, a += 2) if ((q[a + 1] > p.y) !== (q[b + 1] > p.y) && p.x < (q[b] - q[a]) * (p.y - q[a + 1]) / (q[b + 1] - q[a + 1]) + q[a]) on = !on; return on; };
  const areas = new Map(), areaOf = r => { if (!areas.has(r.id)) { r.testPoint = p => (r.shapes ?? []).some(h => inShape(h, p)); r.document ??= r; areas.set(r.id, { document: r, id: r.id, visible: r.visibility !== 0, get bounds() { const xs = [], ys = []; for (const h of r.shapes ?? []) if (h.type === "polygon") h.points.forEach((v, i) => (i % 2 ? ys : xs).push(v)); else { xs.push(h.x, h.x + h.width); ys.push(h.y, h.y + h.height); } const x = Math.min(...xs), y = Math.min(...ys); return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y }; } }); } return areas.get(r.id); };
  let layerOn = "tokens"; Object.defineProperty(canvas, "regions", { configurable: true, value: { get placeables() { return [...S.regions].map(r => areaOf(r[1] ?? r)); }, activate() { layerOn = "regions"; }, get(id) { return this.placeables.find(p => p.id === id); } } });
  /** The ruler: every second diagonal is 2, a step priced by the token's own rule. */
  const sq = p => ({ i: Math.floor((p.y + 1) / GS), j: Math.floor((p.x + 1) / GS) });
  canvas.grid.measurePath = (pts, { cost } = {}) => { let d = 0, c = 0, g = 0, prev = sq(pts[0]); for (const q of pts.slice(1).map(sq)) while (prev.i !== q.i || prev.j !== q.j) { const n = { i: prev.i + Math.sign(q.i - prev.i), j: prev.j + Math.sign(q.j - prev.j) }, st = n.i !== prev.i && n.j !== prev.j ? (++g % 2 ? 1 : 2) : 1; d += st; c += typeof cost === "function" ? cost(prev, n, st, {}) : st; prev = n; } return { distance: d, cost: c, spaces: d }; };
  // the token's own measure: a step is asked once for each square of its space and the middle price counts (Token#_getMovementCostFunction)
  const price = (t, pts) => { const f = CONFIG.Token.movement.actions.walk.getCostFunction(t.object, {}), w = Math.max(1, Math.round(t.width ?? 1)), h = Math.max(1, Math.round(t.height ?? 1)), cost = (from, to, ...o) => { const all = []; for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) all.push(f({ i: from.i + i, j: from.j + j }, { i: to.i + i, j: to.j + j }, ...o)); return all.includes(Infinity) ? Infinity : all.sort((a, b) => a - b)[(all.length - 1) >> 1]; }; return canvas.grid.measurePath(pts, { cost }); };
  /** The points Foundry adds to a way at the edge of a Region with a price. */
  const edges = (t, a, b) => { const priced = [...S.regions.values()].filter(r => [...(r.behaviors?.values?.() ?? [])].some(x => /modifyMovementCost|difficultTerrain/.test(x.type) && !x.disabled)), out = [], N = 400, h = 50; for (const r of priced) areaOf(r); const on = p => priced.filter(r => r.testPoint({ x: p.x + h, y: p.y + h })).length, at = f => ({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }); let was = on(a); for (let n = 1; n <= N && priced.length; n++) { const now = on(at(n / N)); if (now !== was) for (const f of [(n - 1) / N, n / N]) { const p = at(f); out.push({ x: Math.round(p.x), y: Math.round(p.y), intermediate: true }); } was = now; } return out; };
  /** A token's movement as V14 tells it: preMoveToken may refuse, then the document, then moveToken; its price, its way, its options passed on. */
  async function walk(t, w, { method = "api", ...rest } = {}) {
    const pts = [w].flat().map(p => ({ elevation: t.elevation, ...p })), to = pts.at(-1), from = { x: t.x, y: t.y, elevation: t.elevation }, r = price(t, [from, ...pts]), op = { ...rest }, via = pts.flatMap((p, k) => [...edges(t, k ? pts[k - 1] : from, p), p]);
    const mv = { id: U.randomID(), method, origin: from, destination: to, passed: { waypoints: via, distance: r.distance, cost: r.cost, spaces: r.spaces }, pending: { waypoints: [], distance: 0, cost: 0 } };
    if (Hooks.call("preMoveToken", t, mv, op) === false) return false;
    await t.update({ x: to.x, y: to.y, ...(to.elevation === from.elevation ? {} : { elevation: to.elevation }) }, op); Hooks.callAll("moveToken", t, mv, op, game.user); return true;
  }
  // light: a token's own
  const lit = () => canvas.tokens.placeables.filter(k => k.light?.active); canvas.effects ??= {}; Object.defineProperty(canvas.effects, "lightSources", { configurable: true, get: () => lit().map(k => ({ object: k, active: true, data: { x: k.x + 50, y: k.y + 50, bright: k.brightRadius, dim: k.light.radius + 50 }, shape: { contains: (x, y) => Math.hypot(x - k.x - 50, y - k.y - 50) <= Math.max(k.light.radius, k.brightRadius - 50) + 50 } })) });
  canvas.effects.testInsideLight = (p, { condition = () => true } = {}) => lit().some(k => Math.hypot(p.x - k.center.x, p.y - k.center.y) <= k.light.radius);
  // walls stop sight and movement
  { const side = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x)), cross = (a, b) => [...S.walls.values()].some(w => { const [x0, y0, x1, y1] = w.c, p = { x: x0, y: y0 }, q = { x: x1, y: y1 }; return side(a, b, p) * side(a, b, q) < 0 && side(p, q, a) * side(p, q, b) < 0; });
    CONFIG.Canvas ??= {}; CONFIG.Canvas.polygonBackends = Object.fromEntries(["sight", "move", "light", "sound"].map(k => [k, { testCollision: (a, b) => cross(a, b) }])); for (const ev of ["createWall", "deleteWall"]) Hooks.on(ev, () => setTimeout(() => Hooks.callAll("sightRefresh", canvas.visibility), 0));
    Object.defineProperty(canvas.walls, "placeables", { configurable: true, get: () => [...S.walls.values()].map(d => ({ document: { move: 20, sight: 20, door: 0, ...d } })) }); }
  Object.assign(canvas.dimensions, { size: GS, sceneX: 0, sceneY: 0, sceneWidth: 3000, sceneHeight: 2000 });

  /* ---------------- the clock, the user, the sidebar, Foundry's own settings */
  game.time = { worldTime: 1000, async advance(s) { return this.set(this.worldTime + s); }, async set(v) { const d = v - this.worldTime; this.worldTime = v; Hooks.callAll("updateWorldTime", v, d, {}, "gm"); return v; } };
  Object.assign(game.user, { documentName: "User", async unsetFlag(s, k) { delete this.flags?.[s]?.[k]; Hooks.callAll("updateUser", this, {}, {}, "gm"); return this; } }); { const set = game.user.setFlag; game.user.setFlag = async function (...a) { const r = await set.apply(this, a); Hooks.callAll("updateUser", this, {}, {}, "gm"); return r; }; }
  ui.sidebar = { expanded: false, tabGroups: { primary: "combat" }, changeTab(t) { this.tabGroups.primary = t; }, toggleExpanded(v = !this.expanded) { this.expanded = v; } };
  game.settings.register("core", "uiConfig", { scope: "client", type: Object, default: { colorScheme: { interface: "light", applications: "" }, uiScale: 1 } });
  game.settings.register("core", "rollMode", { scope: "client", type: String, default: "publicroll" });

  /* ---------------- the map on the screen: pan and zoom, what lies under a point, the mouse */
  B.screen = { w: innerWidth, h: innerHeight }; Object.assign(canvas.stage, { pivot: { x: 1500, y: 1500 }, scale: { x: 1, y: 1 } });
  canvas.pan = ({ x, y, scale } = {}) => { const s = canvas.stage; if (x !== undefined) s.pivot.x = x; if (y !== undefined) s.pivot.y = y; if (scale) s.scale.x = s.scale.y = scale; Hooks.callAll("canvasPan", canvas, { ...s.pivot, scale: s.scale.x }); };
  canvas.clientCoordinatesFromCanvas = p => { const s = canvas.stage; return { x: (p.x - s.pivot.x) * s.scale.x + B.screen.w / 2, y: (p.y - s.pivot.y) * s.scale.y + B.screen.h / 2 }; };
  canvas.canvasCoordinatesFromClient = p => { const s = canvas.stage; return { x: (p.x - B.screen.w / 2) / s.scale.x + s.pivot.x, y: (p.y - B.screen.h / 2) / s.scale.y + s.pivot.y }; };
  canvas.tokens.activate = () => { layerOn = "tokens"; }; canvas.tokens._draggedToken = null; canvas.stage.getLocalPosition ??= () => canvas.mousePosition;
  // no layout: every element that is shown has a small box in the corner, so that "is it there" can be asked; one that a style hides has none
  const C = engine(new URL("../twod12", import.meta.url).pathname), rollCss = rollSheets(new URL("../twod12/styles", import.meta.url).pathname), FRAME = new Set(["html", "body"]), PLAIN = new Set(["interface", "sidebar", "board", "players", "hotbar"]);
  globalThis.getComputedStyle = (el, pe) => (el?.nodeType === 1 && el.closest("#twod12-rollanim-layer, .twod12-trig-feed") ? rollCss(el, pe) : C.get(el, pe));
  B.rect("*", el => { if (FRAME.has(el.localName) || PLAIN.has(el.id) || el.closest("#lt-panel")) return null; for (let e = el; e?.nodeType === 1; e = e.parentElement) if (e.hidden || C.off(e)) return null; const w = el.closest(".rolldlg"), b = w && w !== el ? w.getBoundingClientRect() : null; return b ? { left: b.left + 10, top: b.top + 40, width: 22, height: 22 } : { left: 6, top: 6, width: 22, height: 22 }; });
  Object.defineProperty(El.prototype, "offsetWidth", { configurable: true, get() { return this.classList.contains("ra-num") ? 38 : this.getBoundingClientRect().width; } });
  B.rect("#board", { left: 0, top: 0, width: innerWidth, height: innerHeight }); B.rect("#twod12-hud", { left: 300, top: 700, width: 900, height: 200 }); B.rect("#lt-panel", { left: 120, top: 64, width: 330, height: 120 }); B.rect("#lt-panel button", { left: 130, top: 150, width: 60, height: 24 });
  B.rect(".rolldlg", el => { const w = [...foundry.applications.instances.values()].find(x => x.element === el); return { left: w?.position?.left ?? 400, top: w?.position?.top ?? 100, width: 580, height: 560 }; });
  B.rect("#twod12-stack", e => ({ left: e.style.left ? parseFloat(e.style.left) : 860, top: e.style.top ? parseFloat(e.style.top) : 440, width: 340, height: 120 }));
  document.elementFromPoint = (x, y) => { let hit = null; const walk1 = (e, off) => { for (const c of e.children) { if (c.hidden) continue; const pe = c.style.pointerEvents, no = pe ? pe === "none" : off, r = c.getBoundingClientRect(); if (!no && r.width && r.height && x >= r.left && x < r.right && y >= r.top && y < r.bottom) hit = c; walk1(c, no); } }; walk1(document.body, false); return hit; };
  const mouse = { down: null, drag: null }, view = canvas.app.view, under = p => canvas.tokens.placeables.find(t => p.x >= t.x && p.x < t.x + t.w && p.y >= t.y && p.y < t.y + t.h) ?? null, tell = (n, ev, p) => { let stop = false; for (const f of [...(canvas.stage.lis[n] ?? [])]) f({ button: ev.button, getLocalPosition: () => p, nativeEvent: ev, stopPropagation() { stop = true; } }); return stop; };
  view.addEventListener("pointerdown", ev => { const p = canvas.canvasCoordinatesFromClient({ x: ev.clientX, y: ev.clientY }); if (ev.halted || ev.stopped) return; const n = canvas.stage.lis.pointerdown?.size; tell("pointerdown", ev, p); if (!n) mouse.down = { p, t: under(p), at: ev }; });
  // a drag has Foundry's preview and its ruler's label
  const labelEl = document.createElement("div"); labelEl.className = "waypoint-label"; labelEl.hidden = true; document.body.append(labelEl); B.rect(".waypoint-label", { left: 10, top: 10, width: 60, height: 20 });
  function endDrag() { const o = mouse.drag; mouse.drag = mouse.down = null; if (!o) return; labelEl.hidden = true; canvas.tokens._draggedToken = null; o.mouseInteractionManager.isDragging = false; canvas.tokens.preview = { children: [] }; Hooks.callAll("refreshToken", o); }
  view.addEventListener("pointermove", ev => {
    const p = canvas.canvasCoordinatesFromClient({ x: ev.clientX, y: ev.clientY }); canvas.mousePosition = p; tell("pointermove", ev, p);
    if (!(ev.buttons & 1)) { const t = layerOn === "tokens" ? under(p) : null; if (t !== mouse.over) { mouse.over?._onHoverOut?.(); mouse.over = t; canvas.tokens.hover = t; t?._onHoverIn?.(); } }
    if (B.noDrag || !mouse.down?.t || !(ev.buttons & 1)) return; const t = mouse.down.t;
    if (!mouse.drag && Math.hypot(ev.clientX - mouse.down.at.clientX, ev.clientY - mouse.down.at.clientY) > 10) { mouse.drag = t; canvas.tokens._draggedToken = t; t.mouseInteractionManager.isDragging = true; canvas.tokens.preview = { children: [1] }; Hooks.callAll("refreshToken", Object.assign(new PIXI.Container(), { isPreview: true, _original: t, document: t.document, id: t.id, w: t.w, h: t.h })); }
    if (mouse.drag) { const d = t.document; mouse.to = { x: Math.round((d.x + p.x - mouse.down.p.x) / GS) * GS, y: Math.round((d.y + p.y - mouse.down.p.y) / GS) * GS }; labelEl.hidden = false; labelEl.textContent = `${price(d, [{ x: d.x, y: d.y }, mouse.to]).cost} sq`; }
  });
  view.addEventListener("pointerup", ev => { const d = mouse.down, t = mouse.drag, to = mouse.to; if (t) { endDrag(); walk(t.document, to, { method: "dragging" }); return; } mouse.down = null; if (d?.t && ev.button === 0) d.t.control({ releaseOthers: true }); else if (d) canvas.tokens.releaseAll(); });
  // two clicks on a Region, on its own layer, open its window
  let lastDown = 0; view.addEventListener("pointerdown", ev => { if (layerOn !== "regions") return; mouse.down = null; const p = canvas.canvasCoordinatesFromClient({ x: ev.clientX, y: ev.clientY }), n = performance.now(), r = canvas.regions.placeables.find(x => x.document.testPoint(p)); if (r && n - lastDown < 250) Hooks.callAll("renderRegionConfig", { document: r.document, close() {} }); lastDown = n; });

  /* ---------------- the rest of Foundry's page: the Combat tab, the tooltip, the notices, the scene controls, the Token HUD, Configure Sheet, its two schemes, sound */
  B.tab = B.tracker(); { const own = document.createElement("button"); own.dataset.action = "createCombat"; own.addEventListener("click", () => Combat.create({ scene: S.id, active: true })); document.querySelector("#combat .combat-tracker-header").append(own); }
  ui.combat = { rendered: true, popout: null, render() {}, async renderPopout() { const p = B.tracker({ popout: true }), a = p.app; Object.assign(a, { id: "combat-popout", rendered: true, title: "Combat", constructor: { name: "CombatTracker" }, async close() { this.rendered = false; p.el.remove(); foundry.applications.instances.delete(this.id); ui.combat.popout = null; return this; }, setPosition(o) { this.place = o; const c = p.el.querySelector(".window-content"); B.rect(p.el, { left: 700, top: 60, width: o.width, height: o.height }); B.rect(c, { left: 700, top: 90, width: o.width, height: o.height - 30 }); B.rect(p.list() ?? p.el, { left: 700, top: 90, width: o.width, height: o.height - 30 }); const b = p.el.querySelector(".ct-body"); if (b) B.rect(b, { left: 700, top: 150, width: o.width, height: o.height - 90 }); return o; } }); foundry.applications.instances.set(a.id, a); a.setPosition(a.place ?? { width: 420, height: 640 }); ui.combat.popout = a; return a; } };
  { const tip = document.createElement("aside"); tip.id = "tooltip"; document.body.append(tip); let timer = 0; game.tooltip = { element: null, tooltip: tip, deactivate() { clearTimeout(timer); this.element = null; tip.textContent = ""; } };
    document.addEventListener("pointerenter", ev => { const el = ev.target; if (!el?.dataset?.tooltip) return; clearTimeout(timer); timer = setTimeout(() => { game.tooltip.element = el; tip.textContent = el.dataset.tooltip; }, 500); }, true); document.addEventListener("pointerleave", ev => { if (ev.target === game.tooltip.element) game.tooltip.deactivate(); else if (ev.target?.dataset?.tooltip) clearTimeout(timer); }, true); }
  { const c = document.createElement("div"); c.id = "scene-controls"; c.innerHTML = '<button type="button" data-tool="twod12-tools">x</button>'; document.body.append(c); const T = await K.mod("toolbox"); c.firstElementChild.addEventListener("click", () => T.toggleToolbox()); B.rect("#scene-controls button", { left: 10, top: 90, width: 30, height: 30 });
    const n = document.createElement("ol"); n.id = "notifications"; document.body.append(n); B.rect("#notifications li", { left: 500, top: 5, width: 500, height: 30 }); for (const k of ["info", "warn"]) { const f = ui.notifications[k]; ui.notifications[k] = function (s, ...a) { const li = document.createElement("li"); li.textContent = String(s); n.append(li); setTimeout(() => li.remove(), 5000); return f.call(this, s, ...a); }; } }
  canvas.hud ??= {}; canvas.hud.token = { rendered: false, element: null, async bind(k) { this.close(); const el = document.createElement("div"); el.id = "token-hud"; el.innerHTML = `<div class="palette status-effects" data-palette="effects">${CONFIG.statusEffects.map(x => `<img class="effect-control" src="${x.img}" data-status-id="${x.id}">`).join("")}</div>`; document.body.append(el); Object.assign(this, { element: el, object: k, document: k.document, rendered: true }); Hooks.callAll("renderTokenHUD", this, el, {}, {}); return this; }, togglePalette(n, on) { this.element?.querySelector(`[data-palette="${n}"]`)?.classList.toggle("active", on); }, async close() { this.element?.remove(); Object.assign(this, { element: null, rendered: false }); } };
  foundry.applications.apps ??= {}; foundry.applications.apps.DocumentSheetConfig = class extends foundry.applications.api.ApplicationV2 { constructor(o) { super({ window: { title: "Configure Sheet" } }); this.document = o.document; } async _renderHTML() { const f = document.createElement("form"); f.innerHTML = '<select name="defaultTheme"><option value="">Default</option><option value="light">Light</option><option value="dark">Dark</option></select><select name="theme"><option value=""></option></select><button type="submit">Save</button>'; return f; }
    _onFirstRender() { Hooks.callAll("renderDocumentSheetConfig", this, this.element); const f = this.element.querySelector("form"); f.querySelector("button").addEventListener("click", async () => { f.dispatchEvent(new Ev("submit")); await game.settings.set("core", "sheetThemes", { defaults: { Actor: { character: "light" } }, documents: {} }); await this.close(); }); } };
  { const T = await K.mod("theme"), mode = () => (document.body.classList.contains("theme-light") ? "light" : "dark"), scheme = () => { const m = game.settings.get("core", "uiConfig")?.colorScheme?.interface || "dark"; for (const k of ["dark", "light"]) document.body.classList.toggle(`theme-${k}`, k === m); T.themePortals?.(document, m); }; Hooks.on("updateSetting", x => { if (/uiConfig/.test(x?.key ?? "")) scheme(); }); for (const k of ["append", "appendChild"]) { const f = document.body[k]; document.body[k] = function (...a) { const r = f.apply(this, a); T.themePortals?.(document, mode()); return r; }; } scheme(); }
  { const ramp = () => ({ value: 0, setValueAtTime(v) { this.value = v; }, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} }); globalThis.AudioContext = class { currentTime = 0; state = "running"; destination = {}; sampleRate = 44100; resume() {} createGain() { return { gain: ramp(), connect: x => x, disconnect() {} }; } createBuffer() { return { getChannelData: () => new Float32Array(4) }; } createBufferSource() { return { connect: x => x, disconnect() {}, start() {}, stop() {}, playbackRate: { value: 1 } }; } createBiquadFilter() { return { frequency: ramp(), Q: ramp(), gain: ramp(), connect: x => x }; } createOscillator() { return { frequency: ramp(), detune: ramp(), connect: x => x, disconnect() {}, start() {}, stop() {} }; } }; }
  canvas.app.renderer.events.domElement ??= view;

  Object.assign(B, { his, mouse, css: C });
  return B;
}
