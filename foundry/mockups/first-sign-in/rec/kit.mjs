// The stage: the least of Foundry the live map and chat modules ask for (on the gallery's own stand-ins, foundry/gallery/looks/rest/lib.mjs), a map
// with tokens on pixi2d.mjs, a chat column, a pointer that moves and clicks.
import "./pixi2d.mjs";
import { loadTexture, textureOf } from "./pixi2d.mjs";
const realFetch = window.fetch.bind(window);
window.fetch = (u, o) => realFetch(String(u).endsWith("data.json") ? new URL("../../../gallery/data.json", import.meta.url) : u, o);
export const M = "../../../twod12/module/";
export const mod = n => import(`${M}${n}.mjs`);
const L = await import("../../../gallery/looks/rest/lib.mjs");
export const { SETTINGS, esc, IMG, A, win, THEME, LOOK, q } = L;
const MORE = { equals: "M5 9h14M5 15h14" };
const more = h => h.replace(/<i class="(fa-(?:solid|regular) fa-([a-z0-9-]+))([^"]*)"([^>]*)><\/i>/g, (m, c, n, r, a) => (MORE[n] ? `<i class="${c}${r} mk-fa"${a}><svg class="ic ln" viewBox="0 0 24 24" aria-hidden="true"><path d="${MORE[n]}"/></svg></i>` : m));
export const html = s => L.icons(L.art(more(String(s).replace(/ loading="lazy"/g, ""))));
Object.assign(SETTINGS, { floatText: true, floatStyle: "slash", mapMotion: true, areaFx: "subtle", conditionDiscs: true, triggerCallouts: true, rollAnim: false, combatSfx: false, combatOverlay: true, rxFloat: true, look: LOOK });
const hooks = new Map();
globalThis.Hooks = { on(n, f) { hooks.set(n, [...(hooks.get(n) ?? []), f]); return 1; }, once(n, f) { this.on(n, f); }, off() {}, call(n, ...a) { return this.callAll(n, ...a); }, callAll(n, ...a) { for (const f of hooks.get(n) ?? []) try { f(...a); } catch (e) { console.error(n, e); } return true; } };
CONFIG.TextEditor ??= {}; globalThis.CONST ??= { TEXT_ANCHOR_POINTS: { TOP: 1, BOTTOM: 2 } };
foundry.canvas = { primary: {}, placeables: {}, containers: {}, layers: {}, loadTexture };
const tex = src => textureOf(src);

export const stage = document.getElementById("stage");
export const S = { t: ms => new Promise(r => setTimeout(r, ms)) };
export const wait = S.t;

/* ---------- the map ---------- */
const G = 100;
class Mesh extends PIXI.Sprite { constructor(t) { super(t); this.elevation = 0; this.sort = 0; this.sortLayer = 700; } }
export class Token extends PIXI.Container {
  constructor(id, o) {
    super(); this.id = id; this.w = this.h = G * (o.size ?? 1); this.position.set(o.x, o.y); this.name = o.name;
    this.document = { x: o.x, y: o.y, object: this, id, uuid: `T.${id}`, width: o.size ?? 1, height: o.size ?? 1, disposition: o.disp ?? 1, elevation: 0, hidden: false, texture: { src: o.img }, actor: null, name: o.name };
    this.effects = new PIXI.Container(); this.effects.bg = new PIXI.Graphics(); this.effects.addChild(this.effects.bg);
    this.bars = new PIXI.Container(); this.bar1 = new PIXI.Graphics(); this.bars.addChild(this.bar1); this.addChild(this.bars, this.effects);
    const s = { bdt: 26, mdt: 18, pool: 44, guard: 0, damage: { bodyLethal: 0, bodyNonlethal: 0, mindLethal: 0, mindNonlethal: 0 }, ...o.sys, damage: { bodyLethal: 0, bodyNonlethal: 0, mindLethal: 0, mindNonlethal: 0, ...o.sys?.damage } };
    this.actor = { id, uuid: `A.${id}`, name: o.name, type: o.pc ? "character" : "npc", documentName: "Actor", isOwner: true, system: s, statuses: new Set(), effects: [], items: [], itemTypes: { feature: [], weapon: [], action: [] }, getFlag: () => undefined, getActiveTokens: () => [this], get temporaryEffects() { return this.effects; }, get appliedEffects() { return this.effects; } };
    this.document.actor = this.actor; this.showBar = o.bar !== false; this.isOwner = true;
    this.mesh = new Mesh(tex(o.img)); this.mesh.anchor.set(0.5); this.mesh.width = this.mesh.height = this.w * (o.zoom ?? 1); this.mesh.position.set(o.x + this.w / 2, o.y + this.h / 2);
    this.renderFlags = { set: () => this.refresh() };
  }
  get center() { return { x: this.x + this.w / 2, y: this.y + this.h / 2 }; }
  _drawBar() { return true; }
  refresh() { if (!this.jolt) this.mesh.position.set(this.x + this.w / 2, this.y + this.h / 2); if (this.showBar) this._drawBar(0, this.bar1, { attribute: "health" }); Hooks.callAll("refreshToken", this); }
  at(x, y) { this.position.set(x, y); this.document.x = x; this.document.y = y; this.refresh(); return this; }
}
globalThis.Token = foundry.canvas.placeables.Token = Token;
foundry.canvas.primary.PrimarySpriteMesh = Mesh;
export const COND = "systems/twod12/icons/conditions/";
export let map = null;
/** x, y, w, h: its place on the stage; cx, cy: the world point in its middle; scale; bg: a scene of twod12/art/scenes. */
export async function makeMap({ x = 0, y = 0, w = 480, h = 240, cx = 1300, cy = 600, scale = 0.8, bg = "burnt-chapel", grid = true }) {
  const el = document.createElement("canvas"); el.className = "k-map"; el.width = w * 2; el.height = h * 2; el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; stage.append(el);
  const ctx = el.getContext("2d"), ground = await loadTexture(`${A}scenes/${bg}.webp`);
  const root = new PIXI.Container(), primary = new PIXI.Container(), tokens = new PIXI.Container(), inter = new PIXI.Container(), floor = new PIXI.Container();
  root.scale.set(scale); root.position.set(w / 2, h / 2); root.pivot.set(cx, cy); root.addChild(floor, primary, tokens, inter); inter.sortableChildren = true;
  const tick = new Set();
  Object.assign(canvas, { ready: true, stage: root, primary, interface: inter, tokens: { placeables: [], controlled: [], get: id => canvas.tokens.placeables.find(t => t.id === id) }, dimensions: { size: G }, grid: { size: G, type: 1, isSquare: true, getOffset: p => ({ i: Math.floor(p.y / G + 1e-6), j: Math.floor(p.x / G + 1e-6) }), getTopLeftPoint: c => ({ x: c.j * G, y: c.i * G }), getCenterPoint: c => ({ x: (c.j + .5) * G, y: (c.i + .5) * G }) }, walls: { placeables: [], checkCollision: () => false }, scene: { id: "s", grid: { size: G } },
    app: { view: el, ticker: { add: f => tick.add(f), remove: f => tick.delete(f) }, renderer: { render(box, { renderTexture }) { const c = renderTexture.baseTexture.src.getContext("2d"); c.clearRect(0, 0, 999, 999); box.render(c); } } }, animatePan() {} });
  const draw = () => {
    for (const f of [...tick]) f(1);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#111"; ctx.fillRect(0, 0, el.width, el.height); ctx.scale(2, 2);
    const s = root.scale.x, ox = root.x - root.pivot.x * s, oy = root.y - root.pivot.y * s;
    ctx.imageSmoothingQuality = "high"; ctx.drawImage(ground.baseTexture.src, ox, oy, 2400 * s, 1600 * s);
    if (grid) { ctx.strokeStyle = "rgba(0,0,0,.22)"; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i <= 24; i++) { ctx.moveTo(ox + i * G * s, 0); ctx.lineTo(ox + i * G * s, h); } for (let i = 0; i <= 16; i++) { ctx.moveTo(0, oy + i * G * s); ctx.lineTo(w, oy + i * G * s); } ctx.stroke(); }
    root.render(ctx);
    requestAnimationFrame(draw);
  };
  map = { el, root, floor, scale, x, y, w, h, toWorld: p => ({ x: (p.x - x - w / 2) / scale + root.pivot.x, y: (p.y - y - h / 2) / scale + root.pivot.y }), toStage: p => ({ x: x + (p.x - root.pivot.x) * scale + w / 2, y: y + (p.y - root.pivot.y) * scale + h / 2 }), draw };
  if (!makeMap.done) { makeMap.done = true; (await mod("healthbar")).registerHealthBar(); (await mod("tokenhalo")).registerTokenHalo(); const TF = await mod("tokenfx"); Hooks.on("refreshToken", t => TF.drawTokenIcons(t)); }
  Hooks.callAll("canvasReady"); draw(); return map;
}
/** Walls: [[x0, y0, x1, y1]] in world points; the movement area (move.mjs showRange) asks Foundry's collision test, answered here. */
export function walls(list) {
  const side = (a, b, c) => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)), hit = (a, b, w) => { const c = { x: w[0], y: w[1] }, d = { x: w[2], y: w[3] }; return side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b); };
  CONFIG.Canvas.polygonBackends = { move: { testCollision: (a, b) => list.some(w => hit(a, b, w)) } };
}
export async function token(id, o) { await loadTexture(o.img); const t = new Token(id, o); canvas.tokens.placeables.push(t); canvas.primary.addChild(t.mesh); map.tokens ??= t.parent; canvas.stage.children[2].addChild(t); t.refresh(); return t; }
/** A condition or an Effect comes onto a token: its disc (tokenhalo.mjs) and its line over the token (floattext.mjs). */
export async function give(t, name, { img, value = 0, float = true, pol } = {}) {
  const src = img ?? `${COND}${name.toLowerCase().replace(/\W+/g, "-")}.svg`, tx = await loadTexture(src); await loadTexture(src.replace(/conditions\/(?!painted)/, "conditions/painted/")).catch(() => null);
  const e = { id: `e${t.actor.effects.length}${name}`, name: value ? `${name} ${value}` : name, img: src, flags: { twod12: value ? { value } : {} }, statuses: new Set(), showIcon: 2, isTemporary: true, active: true, parent: t.actor, getFlag: (s, k) => (k === "value" ? value || undefined : undefined), system: { rules: [] } };
  t.actor.effects.push(e); const sp = new PIXI.Sprite(tx); sp.width = sp.height = 20; sp.fxId = e.id; t.effects.addChild(sp); t.refresh(); await wait(0); t.refresh();
  if (float) (await mod("floattext")).floatOver(t.actor, [{ text: `+ ${e.name}`, color: "#efe6d5", kind: "fx", img: html(`<img src="${src.replace(/conditions\/(?!painted)/, "conditions/painted/")}">`).match(/src="([^"]+)"/)[1] }]);
  return e;
}
export async function drop(t, e, { float = true } = {}) {
  t.actor.effects.splice(t.actor.effects.indexOf(e), 1); const s = t.effects.children.find(c => c.fxId === e.id); if (s) t.effects.removeChild(s); t.refresh();
  if (float) (await mod("floattext")).floatOver(t.actor, [{ text: `\u2212 ${e.name}`, color: "#efe6d5", kind: "fx", down: true, img: html(`<img src="${e.img.replace(/conditions\/(?!painted)/, "conditions/painted/")}">`).match(/src="([^"]+)"/)[1] }]);
}
export async function hurt(t, taken, { crit = false, float = true, say = 0 } = {}) {   // taken: { bodyLethal, mindLethal }
  const FT = await mod("floattext"), prev = { ...t.actor.system.damage }; for (const [k, v] of Object.entries(taken)) t.actor.system.damage[k] += v;
  t.refresh(); if (float) FT.floatOver(t.actor, FT.damageTexts(prev, t.actor.system.damage).map(x => ({ ...x, crit, ...(say ? { text: `\u2212${say}` } : {}) })));
}
/** Slides a token through world points, about `ms` a square. */
export async function walk(t, pts, ms = 170, each = null) {
  for (const p of pts) { const a = { x: t.x, y: t.y }, d = Math.max(1, Math.max(Math.abs(p.x - a.x), Math.abs(p.y - a.y)) / G) * ms; await tween(d, u => { t.at(a.x + (p.x - a.x) * u, a.y + (p.y - a.y) * u); each?.(t); }, x => x); }
}
export const tween = (ms, f, ease = u => (u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2)) => new Promise(r => { const t0 = performance.now(); const go = () => { const u = Math.min(1, (performance.now() - t0) / ms); f(ease(u)); if (u < 1) requestAnimationFrame(go); else r(); }; requestAnimationFrame(go); });

/* ---------- the chat ---------- */
export function makeChat({ x, y = 0, w = 300, h = 240 }) { const el = document.createElement("div"); el.className = "k-chat"; el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; el.innerHTML = `<ol class="chat-log" id="chat-log"></ol>`; stage.append(el); return el; }
export function post(content, { still = false, id = "m1" } = {}) { const li = document.createElement("li"); li.className = `chat-message message flexcol${still ? "" : " k-in"}`; li.dataset.messageId = id; li.innerHTML = `<div class="message-content">${html(content)}</div>`; stage.querySelector("#chat-log").append(li); return li; }
export const repost = (li, content) => { li.querySelector(".message-content").innerHTML = html(content); };
export function box(content, { x, y, w, z = 5, cls = "", still = true, scale = 1 } = {}) { const el = document.createElement("div"); el.className = `k-box ${cls}${still ? "" : " k-in"}`; el.style.cssText = `left:${x}px;top:${y}px;${w ? `width:${w}px;` : ""}z-index:${z};${scale !== 1 ? `zoom:${scale};` : ""}`; el.innerHTML = html(content); stage.append(el); return el; }
export const notice = async text => { const el = document.createElement("div"); el.className = "k-note k-in"; el.textContent = text; stage.append(el); el.style.animation = "none"; el.style.opacity = 0; await tween(180, u => { el.style.opacity = u; }); return el; };

/* ---------- the pointer ---------- */
const cur = document.createElement("div"); cur.className = "k-cur"; cur.style.display = "none";
cur.innerHTML = '<svg viewBox="0 0 22 22" width="22" height="22"><path d="M3 1.500 L3 17 L7 13.400 L9.600 19.300 L12.400 18.100 L9.800 12.300 L15.200 12 Z" fill="#fff" stroke="#111" stroke-width="1.400" stroke-linejoin="round"/></svg>'.replace(/\.(\d)00/g, ".$1");
stage.append(cur); let cp = { x: 0, y: 0 };
const put = p => { cp = p; cur.style.transform = `translate(${p.x - 3}px,${p.y - 1.5}px)`; };
export const spot = (el, fx = .5, fy = .55) => { if (el?.x !== undefined && !el.getBoundingClientRect) return el; const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect(); return { x: r.left - s.left + r.width * fx, y: r.top - s.top + r.height * fy }; };
export const pointer = {
  el: cur, show(p) { stage.append(cur); put(p); cur.style.display = ""; }, hide() { cur.style.display = "none"; }, get at() { return cp; },
  async to(target, ms = 520, fx, fy, during = null) { const a = cp, b = spot(target, fx, fy); await tween(ms, u => { put({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }); during?.(cp); }); },
  async click(el = null) { const r = document.createElement("div"); r.className = "k-ring"; r.style.left = `${cp.x}px`; r.style.top = `${cp.y}px`; stage.append(r); el?.classList?.add("k-press"); await wait(130); el?.classList?.remove("k-press"); setTimeout(() => r.remove(), 400); }
};
export async function preload(list) { await Promise.all(list.map(s => loadTexture(s).catch(e => console.error("no picture", s)))); }
