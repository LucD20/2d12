// What group D's recipes need on the bench (smoke.mjs) and _bench.mjs hasn't got. recipes-d.mjs loads it only there; it is not in dist.
const F = "twod12", U = foundry.utils;
let dressed = false;
export async function dress() {
  if (dressed) return; dressed = true;
  // the system's enrichers: they are given when the system starts, to a list that the bench hasn't got yet
  CONFIG.TextEditor = { enrichers: [] }; (await import("../twod12/module/inline.mjs")).registerInline();
  await sheets(); document.body.prepend(canvas.app.view);   // the map lies under the page's own parts (elementFromPoint)
  // TokenDocument#move gives its options on to the hooks and the update (a forced movement says so in them), as V14 does
  Hooks.on("createToken", d => { d.isOwner ??= true; d.testUserPermission ??= () => true; d.move = async (w, o = {}) => {
    const { method = "api", ...op } = o, way = [w].flat().map(p => ({ elevation: d.elevation, ...p })), to = way.at(-1), from = { x: d.x, y: d.y, elevation: d.elevation }, n = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y)) / 100;
    const mv = { id: U.randomID(), method, origin: from, destination: to, passed: { waypoints: way, distance: n, cost: n, spaces: n }, pending: { waypoints: [], distance: 0, cost: 0 } };
    if (Hooks.call("preMoveToken", d, mv, op) === false) return false;
    await d.update({ x: to.x, y: to.y }, op); Hooks.callAll("moveToken", d, mv, op, game.user); return true;
  }; });
  // Foundry's enrichHTML: those enrichers over the text, one pattern each (as tools/tests/checklist/_x-d.mjs has it)
  foundry.applications.ux.TextEditor.implementation.enrichHTML = async (t, o = {}) => {
    let s = String(t ?? "");
    for (const e of CONFIG.TextEditor?.enrichers ?? []) { const out = []; let at = 0; for (const m of s.matchAll(e.pattern)) { const el = await e.enricher(m, o); out.push(s.slice(at, m.index), el ? el.outerHTML : m[0]); at = m.index + m[0].length; } out.push(s.slice(at)); s = out.join(""); }
    return s.replace(/@UUID\[([^\]]*)\]\{([^}]*)\}/g, (m, u, n) => `<a class="content-link" data-uuid="${u}">${n}</a>`);
  };
  // a world Item, and Foundry's tooltip under the mouse (game.tooltip)
  Item.create = async d => { const pending = { documentName: "Item", name: d.name, flags: d.flags ?? {}, updateSource: ch => U.mergeObject(d, ch) }; if (Hooks.call("preCreateItem", pending, d, {}, game.user.id) === false) return null; const i = new Item({ ...d }); i.prepare(); i.flags = d.flags ?? {}; game.items.set(i.id, i); i.delete = async () => { game.items.delete(i.id); return i; }; Hooks.callAll("createItem", i, {}, game.user.id); return i; };
  const tip = document.createElement("aside"); tip.id = "tooltip"; document.body.append(tip); game.tooltip = { element: null, tooltip: tip, deactivate() { this.element = null; tip.textContent = ""; } };
  document.addEventListener("pointerenter", ev => { const el = ev.target; if (el?.dataset?.tooltip) { game.tooltip.element = el; tip.textContent = el.dataset.tooltip; } }, true);
  // a flag's key may be a path ("assess.ash-acolyte"), as Foundry's setFlag reads it
  const C = CONFIG.Combat.documentClass.prototype, set = C.setFlag; if (!("isOwner" in C)) C.isOwner = true;
  C.setFlag = async function (s, k, v) { if (!String(k).includes(".")) return set.call(this, s, k, v); U.setProperty((this.flags[s] ??= {}), k, v); Hooks.callAll("updateCombat", this, { flags: { [s]: U.expandObject({ [k]: v }) } }, {}, "gm"); return this; };
}
/** The Token HUD's palette as Foundry's template has it, given to the system's own hook. */
export function palette(h) {
  document.getElementById("token-hud")?.remove(); const el = document.createElement("div"); el.id = "token-hud";
  el.innerHTML = `<div class="palette status-effects active">${CONFIG.statusEffects.map(x => `<img class="effect-control" src="${x.img}" data-status-id="${x.id}">`).join("")}</div>`;
  for (const i of el.querySelectorAll("img")) { i.complete = true; i.naturalWidth = 32; }
  document.body.append(el); Hooks.callAll("renderTokenHUD", { document: h.doc, object: h.token, element: el }, el, {}, {}); return el;
}

/* ---------------- the real sheet: its class, its template (read by the checklist tests' own reader), in the bench's window */
export async function sheets() {
  const [{ CharacterSheet, NpcSheet }, { compile }, fs] = await Promise.all([import("../twod12/module/actor-sheets.mjs"), import("../twod12/tools/tests/checklist/_hbs-d.mjs"), import("node:fs")]);
  const App = foundry.applications.api.ApplicationV2, tpl = compile(fs.readFileSync(new URL("../twod12/templates/actor-sheet-pc.hbs", import.meta.url), "utf8")), ground = Object.getPrototypeOf(CharacterSheet.prototype);
  ground._prepareContext ??= async function () { const d = this.document; return { document: d, source: d.toObject(), fields: {}, editable: true, user: game.user, rootId: this.id }; };
  if (!("isEditable" in ground)) Object.defineProperty(ground, "isEditable", { get: () => true });
  const actions = {}; for (let c = NpcSheet, l = []; c && c !== Function.prototype; c = Object.getPrototypeOf(c)) l.unshift(c), Object.assign(actions, ...l.map(x => x.DEFAULT_OPTIONS?.actions ?? {}));
  class Win extends App {
    constructor(sheet, a) { super({ id: `sheet-${a.id}`, window: { title: a.name } }); this.sheet = sheet; this.options.actions = Object.fromEntries(Object.entries(actions).filter(e => typeof e[1] === "function").map(([k, f]) => [k, (ev, b) => f.call(sheet, ev, b)])); }
    async _renderHTML() { const d = document.createElement("div"); d.innerHTML = tpl(await this.sheet._prepareContext({})); for (const i of d.querySelectorAll("img")) { i.complete = true; i.naturalWidth = i.src ? 32 : 0; } return d.firstElementChild; }
    async _onRender(c, o) { await this.sheet._onRender(c, o); Hooks.callAll("renderActorSheetV2", this.sheet, this.element, c, o); }
  }
  const make = Actor.create;
  Actor.create = async d => {
    const a = await make(d); if (!a) return a;
    const s = new (a.type === "npc" ? NpcSheet : CharacterSheet)(), w = new Win(s, a);
    for (const k of ["actor", "document"]) Object.defineProperty(s, k, { value: a }); for (const k of ["rendered", "element", "position", "id", "window", "options"]) Object.defineProperty(s, k, { configurable: true, get: () => w[k], set() {} });
    s.render = o => w.render(o); s.close = o => w.close(o); s.setPosition = p => w.setPosition(p); a.sheet = s;
    a.render = function () { if (w.rendered) w.render(); return this; };
    for (const h of ["updateActor", "createActiveEffect", "deleteActiveEffect", "updateActiveEffect", "createItem", "updateItem", "deleteItem"]) Hooks.on(h, x => { if (w.rendered && (x === a || x.parent === a)) w.render(); });   // Foundry draws an open sheet again when its document changes
    return a;
  };
}
/** A module's text, as fetch gives it in Foundry. */
export const source = async name => (await import("node:fs")).readFileSync(new URL(`../twod12/module/${name}.mjs`, import.meta.url), "utf8");
