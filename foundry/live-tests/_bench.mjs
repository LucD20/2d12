// The live runner's bench: the whole 2d12 system started on a small page (_bench-page.mjs), and around it as much of Foundry as the runner itself talks to:
// documents that are created, changed and deleted through their hooks, scenes that are viewed, settings with their registrations, the world's clock, a user's
// flags, a map that pans and zooms, the mouse on it (a click selects a token, a drag moves it), what lies under a point of the screen.
// What it can't show: a layout, a style sheet, Foundry's own code. A recipe that passes here has its steps and its reads right; only Foundry says if they hold there.
import { world, Ev, El, pause } from "./_bench-page.mjs";
import { sheetOf } from "../twod12/tools/tests/checklist/_b-table.mjs";
import { Coll, ROOTURL } from "../twod12/tools/tests/checklist/_kit.mjs";
export { pause, El, Ev };
const F = "twod12", GS = 100;

export async function bench() {
  const B = await world(), { K } = B, U = foundry.utils;
  const quiet = globalThis.__benchErrors = [];
  Object.assign(game, { world: { id: "bench" }, version: "14.371 (the bench)", paused: false }); game.modules.contents ??= [];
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
  /** The real sheet's class (the HUD reads its rows from it), its window a plain one with two tabs: the sheet's own page isn't drawn here. */
  class Sheet extends foundry.applications.api.ApplicationV2 { async _renderHTML() { const d = document.createElement("div"); d.className = "twod12 sheet"; d.innerHTML = '<a data-tab-target="actions" class="tabbtn">Actions</a><a data-tab-target="health" class="tabbtn">Health</a>'; for (const b of d.children) b.addEventListener("click", () => { for (const x of d.children) x.classList.toggle("active", x === b); }); return d; } }
  const dress = async a => { a.sheet ??= await sheetOf(K, a); if (Object.hasOwn(a.sheet, "render")) return; const w = new Sheet({ id: `sheet-${a.id}`, window: { title: a.name } }); for (const k of ["rendered", "element"]) Object.defineProperty(a.sheet, k, { configurable: true, get: () => w[k], set() {} }); a.sheet.render = o => w.render(o); a.sheet.close = o => w.close(o); };
  const say = ChatMessage.create; ChatMessage.create = async function (data = {}, o) { const out = []; for (const x of [data].flat()) { const m = born("ChatMessage", x, null, d => d); if (m) out.push(await say.call(ChatMessage, m, o)); } return Array.isArray(data) ? out : out[0]; };
  const msgGone = ChatMessage.prototype.delete; ChatMessage.prototype.delete = async function () { if (Hooks.call("preDeleteChatMessage", this, {}, "gm") === false) return this; return msgGone.call(this); };
  const msgUp = ChatMessage.prototype.update; ChatMessage.prototype.update = async function (ch, o) { if (Hooks.call("preUpdateChatMessage", this, ch, o ?? {}, "gm") === false) return this; return msgUp.call(this, ch, o); };
  Object.defineProperty(ChatMessage.prototype, "documentName", { configurable: true, get: () => "ChatMessage" });
  Object.defineProperty(Combat.prototype, "documentName", { configurable: true, get: () => "Combat" });
  const makeCombat = CONFIG.Combat.documentClass;
  Combat.create = async data => born("Combat", data, null, d => { const c = new makeCombat(); Object.defineProperty(c, "turns", { value: [], writable: true, configurable: true }); c.flags = d.flags ?? {}; c.sceneId = d.scene; c.name = "fight"; game.combat = c; game.combats.push(c); game.combats.active = game.combats.viewed = c; return c; });
  Combat.prototype.createEmbeddedDocuments = async function (type, rows) { const out = []; for (const r of rows) { const t = K.scene.tokens.get(r.tokenId); out.push(await B.join(this, t.actor, r.initiative)); } this.setupTurns(); return out; };
  const fightGone = Combat.prototype.delete; Combat.prototype.delete = async function () { if (Hooks.call("preDeleteCombat", this, {}, "gm") === false) return this; return fightGone.call(this); };
  Combat.prototype.activate = async function () { game.combat = game.combats.active = game.combats.viewed = this; return this; };

  for (const p of ["pcs", "npcs"]) { const rows = K.raw[p].map(j => ({ _id: j._id, id: j._id, name: j.name, documentName: "Actor", pack: p, toObject: () => U.deepClone(j) })); game.packs.set(`${F}.${p}`, Object.assign(new Coll(rows.map(r => [r.id, r])), { collection: `${F}.${p}`, documentName: "Actor", getIndex: async () => rows, getDocument: async id => rows.find(r => r.id === id) ?? null })); }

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
      const a = game.actors.get(d.actorId), t = K.place(a, d.x / GS, d.y / GS); Object.assign(t, { name: d.name, elevation: d.elevation ?? 0, flags: d.flags ?? {}, hidden: !!d.hidden, ...(d.disposition === undefined ? {} : { disposition: d.disposition }) });
      t.parent = S; t.move = (w, o) => walk(t, w, o); t.delete = async () => gone("Token", t, () => { S.tokens.delete(t.id); }); t.measureMovementPath = p => canvas.grid.measurePath(p); t.object.mouseInteractionManager = { isDragging: false, cancel() { mouse.drag = null; this.isDragging = false; } }; Object.defineProperty(t.object, "movementAnimationPromise", { get: () => null });
      return t;
    }
    const doc = { ...d, id: d._id ?? U.randomID(), documentName: type, parent: S, toObject: () => U.deepClone(d), flags: d.flags ?? {}, getFlag(s, k) { return this.flags?.[s]?.[k]; }, async setFlag(s, k, v) { (this.flags[s] ??= {})[k] = v; return this; }, async update(ch) { if (Hooks.call(`preUpdate${type}`, this, ch, {}, "gm") === false) return this; U.mergeObject(this, ch); Hooks.callAll(`update${type}`, this, ch, {}, "gm"); return this; } };
    doc.uuid = `Scene.${S.id}.${type}.${doc.id}`; if (type === "Region") { const l = new Coll(); for (const b of d.behaviors ?? []) l.set(U.randomID(), b); doc.behaviors = l; } doc.delete = async () => gone(type, doc, () => S[coll].delete(doc.id)); S[coll].set(doc.id, doc); return doc;
  };
  S.createEmbeddedDocuments = async (type, rows) => { if (type === "Token") for (const r of rows) await dress(game.actors.get(r.actorId)); return rows.map(r => born(type, r, S, d => place(d, type, inScene[type]))).filter(Boolean); };
  S.deleteEmbeddedDocuments = async (type, ids) => { for (const id of ids) await S[inScene[type]].get(id)?.delete(); };
  S.getEmbeddedCollection = type => S[inScene[type]];
  /** A token's movement as V14 tells it: preMoveToken may refuse, then the document, then moveToken. */
  async function walk(t, w, { method = "api" } = {}) {
    const p = [w].flat(), to = p.at(-1), from = { x: t.x, y: t.y, elevation: t.elevation }, n = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y)) / GS, op = {}, mv = { id: U.randomID(), method, origin: from, destination: { elevation: 0, ...to }, passed: { waypoints: p, distance: n, cost: n }, pending: { waypoints: [], distance: 0, cost: 0 } };
    if (Hooks.call("preMoveToken", t, mv, op) === false) return false;
    await t.update({ x: to.x, y: to.y }, op); Hooks.callAll("moveToken", t, mv, op, game.user); return true;
  }

  /* ---------------- the clock, the user, the sidebar, Foundry's own settings */
  game.time = { worldTime: 1000, async advance(s) { return this.set(this.worldTime + s); }, async set(v) { const d = v - this.worldTime; this.worldTime = v; Hooks.callAll("updateWorldTime", v, d, {}, "gm"); return v; } };
  Object.assign(game.user, { documentName: "User", async unsetFlag(s, k) { delete this.flags?.[s]?.[k]; return this; } });
  ui.sidebar = { expanded: false, tabGroups: { primary: "combat" }, changeTab(t) { this.tabGroups.primary = t; }, toggleExpanded(v = !this.expanded) { this.expanded = v; } };
  game.settings.register("core", "uiConfig", { scope: "client", type: Object, default: { colorScheme: { interface: "light", applications: "" }, uiScale: 1 } });
  game.settings.register("core", "rollMode", { scope: "client", type: String, default: "publicroll" });

  /* ---------------- the map on the screen: pan and zoom, what lies under a point, the mouse */
  B.screen = { w: innerWidth, h: innerHeight }; Object.assign(canvas.stage, { pivot: { x: 1500, y: 1500 }, scale: { x: 1, y: 1 } });
  canvas.pan = ({ x, y, scale } = {}) => { const s = canvas.stage; if (x !== undefined) s.pivot.x = x; if (y !== undefined) s.pivot.y = y; if (scale) s.scale.x = s.scale.y = scale; };
  canvas.clientCoordinatesFromCanvas = p => { const s = canvas.stage; return { x: (p.x - s.pivot.x) * s.scale.x + B.screen.w / 2, y: (p.y - s.pivot.y) * s.scale.y + B.screen.h / 2 }; };
  canvas.canvasCoordinatesFromClient = p => { const s = canvas.stage; return { x: (p.x - B.screen.w / 2) / s.scale.x + s.pivot.x, y: (p.y - B.screen.h / 2) / s.scale.y + s.pivot.y }; };
  canvas.tokens.activate = () => {}; canvas.tokens._draggedToken = null;
  B.rect("#board", { left: 0, top: 0, width: innerWidth, height: innerHeight }); B.rect("#twod12-hud", { left: 300, top: 700, width: 900, height: 200 }); B.rect("#lt-panel", { left: 120, top: 64, width: 330, height: 120 }); B.rect("#lt-panel button", { left: 130, top: 150, width: 60, height: 24 });
  document.elementFromPoint = (x, y) => { let hit = null; const walk1 = (e, off) => { for (const c of e.children) { if (c.hidden) continue; const pe = c.style.pointerEvents, no = pe ? pe === "none" : off, r = c.getBoundingClientRect(); if (!no && r.width && r.height && x >= r.left && x < r.right && y >= r.top && y < r.bottom) hit = c; walk1(c, no); } }; walk1(document.body, false); return hit; };
  const mouse = { down: null, drag: null }, view = canvas.app.view, under = p => canvas.tokens.placeables.find(t => p.x >= t.x && p.x < t.x + t.w && p.y >= t.y && p.y < t.y + t.h) ?? null, tell = (n, ev, p) => { let stop = false; for (const f of [...(canvas.stage.lis[n] ?? [])]) f({ button: ev.button, getLocalPosition: () => p, nativeEvent: ev, stopPropagation() { stop = true; } }); return stop; };
  view.addEventListener("pointerdown", ev => { const p = canvas.canvasCoordinatesFromClient({ x: ev.clientX, y: ev.clientY }); if (ev.halted || ev.stopped) return; const n = canvas.stage.lis.pointerdown?.size; tell("pointerdown", ev, p); if (!n) mouse.down = { p, t: under(p), at: ev }; });
  view.addEventListener("pointermove", ev => { const p = canvas.canvasCoordinatesFromClient({ x: ev.clientX, y: ev.clientY }); tell("pointermove", ev, p); if (B.noDrag || !mouse.down?.t || !(ev.buttons & 1)) return; if (!mouse.drag && Math.hypot(ev.clientX - mouse.down.at.clientX, ev.clientY - mouse.down.at.clientY) > 10) { mouse.drag = mouse.down.t; mouse.drag.mouseInteractionManager.isDragging = true; } if (mouse.drag) mouse.last = p; });
  view.addEventListener("pointerup", ev => { const d = mouse.down, t = mouse.drag; mouse.down = mouse.drag = null; if (t) { t.mouseInteractionManager.isDragging = false; const c = Math.floor(mouse.last.x / GS), r = Math.floor(mouse.last.y / GS); walk(t.document, { x: c * GS, y: r * GS }, { method: "dragging" }); } else if (d?.t && ev.button === 0) d.t.control({ releaseOthers: true }); else if (d) canvas.tokens.releaseAll(); });

  Object.assign(B, { his, quiet, mouse });
  return B;
}
