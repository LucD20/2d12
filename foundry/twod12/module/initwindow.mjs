// The Initiative windows (v0.0.310, Lucas's design; since v0.1.12 the short list: "useful but too big, and for new players might be confusing", mockup
// foundry/mockups/init-window, design A).
//   The GM's window: what Roll will do in a sentence, the Check for everyone, a row per creature or squad by side; a row's settings open under it. Build Squad
//   puts the window away for a bar and clicks on the map. The model is initmodel.mjs, the HTML initview.mjs, the marks on the map initmap.mjs. The GM's
//   settings are the combatant flag twod12.init ({ who, attr, attrBy ("player": their own pick), fav, doom, boons, banes, side, last, sqId, sqOrder, num, by, rolledAttr, squad }) and the
//   Attribute called is the combat flag twod12.initCall ({ attr }), so a player's client reads them and its roll uses them.
//   The players' window: opened on each player who owns a creature (the socket, "initOpen"): their creatures with a Roll button, the party, who is in sight.
//   Rolls go through performCheck like any Check: the creature's effects (Boons, Banes, Favored, Doomed, Exhausted) are in it.
import { tokenPic } from "./tokenpic.mjs";   // v0.0.956: a token's picture at its size
import { ATTRS, applyClick, autoSquads, firstSquads, goesLast, isRolled, attrOf, nameText, numbersOf, openSquads, planOf, rollOf, sideDisp, sideOf, squadGroupsForRoll, squadUpdates, startBuild, unitOf, whoOf } from "./initmodel.mjs";
import { gmHtml, playerHtml } from "./initview.mjs";
import { InitMap, buildSquads } from "./initmap.mjs";
import { baseName } from "./together.mjs";
import { nameKept } from "./sitnames.mjs";
import { performCheck, combineRolls } from "./roll.mjs";
import { buildRollAnim } from "./rollanim.mjs";
import { modifierList, resolveModifiers } from "./effects.mjs";
import { TWOD12, unconsciousDoom, doomStatus } from "./config.mjs";
import { initCardData, initCardHtml } from "./initcard.mjs";
import { cleanName } from "./moment.mjs";
import { logOnlyChange } from "./util.mjs";
const F = "twod12", SOCKET = "system.twod12";
const { ApplicationV2 } = foundry.applications?.api ?? {};

/* ---------------------------------------------------------------- the settings, the socket, live updates */

export function registerInitiativeSettings() {
  game.settings.register(F, "initPlayersOpen", { name: "Open the Initiative window for players", hint: "When the GM starts Initiative. Off: players roll from their portraits.", scope: "world", config: true, type: Boolean, default: true });
  game.settings.register(F, "initNpcsForPlayers", { name: "NPCs in the players' Initiative window", hint: "Hidden tokens never show.", scope: "world", config: true, type: String, default: "visible",
    choices: { visible: "Show visible NPCs", afterStart: "Hide NPCs until combat starts" } });
}
const setting = (k, d) => { try { return game.settings.get(F, k); } catch (e) { return d; } };

export function registerInitiativeSocket() {
  import("./socket.mjs").then(({ registerSocketHandler }) => {
    registerSocketHandler("initOpen", data => {
      if (game.user.isGM || !setting("initPlayersOpen", true)) return;
      const combat = game.combats.get(data.combatId);
      if (combat && [...combat.combatants].some(c => c.isOwner && c.actor)) PlayerInitWindow.show(combat);
    });
  }).catch(() => {});
}

/* ---------------------------------------------------------------- the creatures */

/** The Attribute the GM calls (Instinct by default). */
export const callOf = combat => ({ attr: combat?.getFlag?.(F, "initCall")?.attr || "instinct" });

/** The player who owns an actor (its character's user first), or "". */
function ownerName(actor) {
  const users = [...(game.users ?? [])].filter(u => !u.isGM && actor?.testUserPermission?.(u, "OWNER"));
  return (users.find(u => u.character?.id === actor?.id) ?? users[0])?.name ?? "";
}

/** A creature's effects on an Attribute Check (the roll dialog's own pieces): Boons, Banes, Favored, Doomed and Exhausted, with chips. */
export function fxFor(actor, attr) {
  const out = { boons: 0, banes: 0, sources: [], fav: false, doom: false, favBy: [], doomBy: [], exh: 0, chips: [] };
  if (!actor) return out;
  try {
    const mods = modifierList(actor, new Set([attr, "__check"])).filter(m => m.match && !m.info && !m.once);
    const res = resolveModifiers(actor, mods.map(m => m.id));
    Object.assign(out, { boons: res.boons, banes: res.banes, sources: res.sources, fav: !!res.favored, doom: !!res.doomed, favBy: [...(res.favBy ?? [])], doomBy: [...(res.doomBy ?? [])] });
    for (const s of res.sources) { if (s.boons) out.chips.push(`${s.name}: ${s.boons} Boon${s.boons === 1 ? "" : "s"}`); if (s.banes) out.chips.push(`${s.name}: ${s.banes} Bane${s.banes === 1 ? "" : "s"}`); }
  } catch (e) { console.warn("twod12 | initiative effects", e); }
  if (unconsciousDoom(actor, attr, "Check")) { out.doom = true; out.doomBy.push(doomStatus(actor) || "Unconscious"); }
  for (const n of out.favBy) out.chips.push(`${n}: Favored`);
  for (const n of out.doomBy) out.chips.push(`${n}: Doomed`);
  out.exh = Math.max(0, Number(actor.system?.exhausted) || 0);
  if (out.exh) out.chips.unshift(`Exhausted ${out.exh}: −${out.exh}`);
  return out;
}

/** The number typed at the end of a name ("Goblin Sneak (3)", "Goblin Sneak 3"), or "". */
const typedNumber = n => /(?:\((\d+)\)|\s(\d+))\s*$/.exec(String(n ?? ""))?.slice(1).find(Boolean) ?? "";
/** Where a combatant stands, in squares; x null without a token. */
function placeOf(c) { const t = c.token, gs = Number(t?.parent?.grid?.size) || 100; return Number.isFinite(t?.x) ? { x: t.x / gs, y: t.y / gs, size: Number(t.width) || 1 } : { x: null, y: null, size: 1 }; }
/** Does this person's map show it? The GM's always; true for a creature of another scene. */
function seenHere(c) { const cv = globalThis.canvas, t = !game.user?.isGM && cv?.ready && c.sceneId === cv.scene?.id ? cv.tokens?.get?.(c.tokenId) : null; return t ? !!t.visible : true; }
/** One combatant as the model's creature. */
export function creatureOf(c, call) {
  const a = c.actor, set = c.getFlag?.(F, "init") ?? {};
  const disp = c.token?.disposition ?? (a?.type === "character" ? 1 : -1);
  const pc = a?.type === "character" && !!c.hasPlayerOwner, npc = a?.type === "npc";
  const st = k => !!a?.statuses?.has?.(k);
  const cr = { id: c.id, tokenId: c.tokenId ?? "", sceneId: c.sceneId ?? c.token?.parent?.id ?? "", name: cleanName(c.token?.name ?? c.name), num: "", base: cleanName(game.actors?.get(c.actorId)?.name ?? a?.name ?? c.name), img: tokenPic(c.token) || c.img || a?.img, actorId: c.actorId,
    pc, npc, role: npc ? String(a?.system?.role ?? "") : "", ally: npc && disp === 1, minion: npc && a?.system?.role === "minion" ? String(c.actorId || a.name) : "" /* v0.0.440: its kind, for the squads (v0.1.25: its creature alone; a token's own name, "Ash Acolyte 2", made each a kind of its own, with no squad) */, owner: pc ? ownerName(a) : "", disp, hidden: !!(c.hidden || c.token?.hidden), mine: !game.user?.isGM && !!c.isOwner && !!a,
    nameHidden: !game.user?.isGM && !nameKept(c.token, a), seen: seenHere(c), ...placeOf(c),
    mods: { ...(a?.system?.attributes ?? {}) }, rolled: c.initiative ?? null, rolledAttr: set.rolledAttr || "", rolledBy: set.by || "",
    dying: st("dying") ? "Dying" : st("shattered") ? "Shattered" : "", set };
  cr.fx = fxFor(a, attrOf(cr, call));
  return cr;
}
/** Every creature of an encounter, those that share a name numbered ("Goblin Sneak 2"): the number kept from before (init.num, which the Encounter Log reads
 *  too: together.mjs fightNumbers), else the one typed in its token's name, else the next free one. */
export function creaturesOf(combat) {
  const docs = [...(combat?.combatants ?? [])].filter(c => c.actor), call = callOf(combat), raw = c => c.token?.name ?? c.name;
  const nums = numbersOf(docs.map(c => ({ id: c.id, root: baseName(raw(c)), own: c.getFlag?.(F, "init")?.num || typedNumber(raw(c)) })));
  return docs.map(c => { const cr = creatureOf(c, call), num = nums[c.id] ?? ""; return num ? { ...cr, num, root: baseName(raw(c)), name: `${baseName(raw(c))} ${num}` } : { ...cr, root: cr.name }; });
}

/* ---------------------------------------------------------------- rolling */

/** Roll these creatures (those not rolled and not going last), each with its own settings and effects; one chat card. by: "GM" or the player's name. */
export async function rollCreatures(combat, ids, by = "GM") {
  const call = callOf(combat), rows = [], rolls = [], updates = [];
  const curId = combat.started ? combat.combatant?.id : null;
  // v0.0.489: honor GM Squad Cards (custom squads, "solo" ungroups, and Minion auto-squads); each member still keeps its own turn
  const crs = new Map(creaturesOf(combat).map(c => [c.id, c]));
  const todoCrs = [...crs.values()].filter(c => ids.includes(c.id) && combat.combatants.get(c.id)?.isOwner && !isRolled(c) && !goesLast(c));
  const squads = squadGroupsForRoll(todoCrs);
  const follows = new Set(Object.values(squads).flatMap(m => m.slice(1)));
  for (const id of ids) {
    const c = combat.combatants.get(id);
    if (!c?.actor || !c.isOwner) continue;
    const cr = crs.get(c.id);
    if (isRolled(cr) || goesLast(cr) || follows.has(c.id)) continue;
    const ro = rollOf(cr, call);
    const r = await performCheck({ mod: ro.mod, boons: ro.boons, banes: ro.banes, manualBoons: ro.manualBoons, manualBanes: ro.manualBanes, favored: ro.favored, doomed: ro.doomed,
      adj: ro.adj, adjLabel: ro.adjLabel, sources: cr.fx.sources, noDoubles: true });
    rolls.push(...r.rolls);
    const sqMembers = squads[c.id] ?? [];
    updates.push({ _id: c.id, initiative: r.total, [`flags.${F}.initAttr`]: ro.mod, [`flags.${F}.init.by`]: by, [`flags.${F}.init.rolledAttr`]: ro.attr, [`flags.${F}.init.squad`]: "" });
    rows.push({ id: c.id, name: sqMembers.length > 1 ? nameText(sqMembers.map(id => crs.get(id))) : cr.name, side: sideDisp(sideOf(cr)), attr: ro.attr, mod: ro.mod, r });
    for (const m of sqMembers.slice(1)) updates.push({ _id: m, initiative: r.total, [`flags.${F}.initAttr`]: ro.mod, [`flags.${F}.init.by`]: by, [`flags.${F}.init.rolledAttr`]: ro.attr, [`flags.${F}.init.squad`]: c.id });   // its squad takes the leader's roll
  }
  if (!updates.length) return 0;
  await combat.updateEmbeddedDocuments("Combatant", updates);
  const all = combineRolls(rolls);
  const data = initCardData(rows, (combat.turns ?? []).map(c => c.id));
  const rollAnim = rows.length === 1 ? buildRollAnim(rows[0].r, { title: `${rows[0].name} · Initiative`, modLabel: TWOD12.attributes[rows[0].attr] ?? "Modifier", dc: null }) : null;
  await ChatMessage.create({ rolls: all ? [all] : [], content: initCardHtml(data), flags: { [F]: { ...(rollAnim ? { rollAnim } : {}), initiative: rows.map(x => ({ id: x.id, attr: x.attr, mod: x.mod, total: x.r.total })) } } });
  // Keep the creature whose turn it is as the current one when the order changes (the GM only can move the turn).
  if (curId && game.user.isGM) { const idx = combat.turns.findIndex(c => c.id === curId); if (idx >= 0 && idx !== combat.turn) await combat.update({ turn: idx }); }
  return updates.length;
}

/** A player's roll of their own creatures (portrait, tracker, sheet): with the GM's settings; not a creature the GM rolls or one that goes last. */
export async function playerRoll(combat, ids) {
  const call = callOf(combat), ok = [];
  for (const id of ids) {
    const c = combat.combatants.get(id);
    if (!c?.isOwner || !c.actor || (c.initiative !== null && c.initiative !== undefined)) continue;
    const cr = creatureOf(c, call);
    if (goesLast(cr)) { ui.notifications.info(`${cr.name} goes last: no initiative roll.`); continue; }
    if (whoOf(cr) === "gm" && cr.set?.who === "gm") { ui.notifications.info(`The GM rolls ${cr.name}'s initiative.`); continue; }
    ok.push(id);
  }
  if (ok.length) await rollCreatures(combat, ok, game.user.name);
}

/** v0.1.30 (Lucas): a player picks the Attribute that their own creature rolls (the one called for everyone clears the choice). Not over a Check that the GM asked of this creature alone. */
export async function playerAttr(combat, id, attr) {
  const c = combat?.combatants?.get(id);
  if (!c?.isOwner || !ATTRS.includes(attr) || (c.initiative !== null && c.initiative !== undefined)) return false;
  const set = c.getFlag(F, "init") ?? {};
  if (set.attr && set.attrBy !== "player" && set.attr !== callOf(combat).attr) return false;
  await combat.updateEmbeddedDocuments("Combatant", [{ _id: id, [`flags.${F}.init.attr`]: attr === callOf(combat).attr ? "" : attr, [`flags.${F}.init.attrBy`]: "player" }]);
  return true;
}

/** The GM opens Initiative: Goes last turned on for a Dying or Shattered creature (once: the GM can turn it off), the numbers of creatures that share a name
 *  kept, the Minions nobody put in a squad yet paired with the nearest, the window, and the players' windows. */
export async function openInitiative(combat) {
  if (!combat || !game.user.isGM) return;
  const ups = [];
  for (const c of combat.combatants) {
    const st = k => !!c.actor?.statuses?.has?.(k), set = c.getFlag(F, "init") ?? {};
    if ((c.initiative === null || c.initiative === undefined) && (st("dying") || st("shattered")) && set.last === undefined) ups.push({ _id: c.id, [`flags.${F}.init.last`]: true });
  }
  if (ups.length) await combat.updateEmbeddedDocuments("Combatant", ups);
  const all = creaturesOf(combat), pairs = firstSquads(all), first = all.filter(c => pairs[c.id] || (c.num && String(c.set.num ?? "") !== c.num));
  if (first.length) await combat.updateEmbeddedDocuments("Combatant", first.map(c => ({ _id: c.id, [`flags.${F}.init`]: { ...(pairs[c.id] ?? {}), ...(c.num ? { num: c.num } : {}) } })));
  if (!combat.getFlag(F, "initCall")) await combat.setFlag(F, "initCall", { attr: "instinct" });
  InitWindow.show(combat);
  if (setting("initPlayersOpen", true)) game.socket.emit(SOCKET, { type: "initOpen", combatId: combat.id });
}

/* ---------------------------------------------------------------- the windows */

const LIVE = ["updateCombatant", "createCombatant", "deleteCombatant", "updateCombat", "updateActor", "createActiveEffect", "updateActiveEffect", "deleteActiveEffect", "updateToken"];

const idsAt = el => String(el?.closest?.("[data-ids]")?.dataset.ids ?? "").split(",").filter(Boolean);

class BaseInitWindow extends (ApplicationV2 ?? class {}) {
  constructor(combat, options = {}) { super(options); this.combat = combat; this._hooks = []; this.list = []; this.ui = {}; }
  _html() { return ""; }
  async _renderHTML() { this.list = creaturesOf(this.combat); const div = document.createElement("div"); div.innerHTML = this._html(); return div.firstElementChild ?? div; }
  _replaceHTML(result, content) {
    const body = content.querySelector(".iw-body"), scroll = body?.scrollTop ?? 0, act = document.activeElement, key = act && content.contains(act) ? keyOf(act) : "";
    content.replaceChildren(result);
    const nb = content.querySelector(".iw-body"); if (nb) nb.scrollTop = scroll;
    if (key) content.querySelector(key)?.focus({ preventScroll: true });
  }
  _onFirstRender(context, options) {
    super._onFirstRender?.(context, options);
    const soon = () => { clearTimeout(this._t); this._t = setTimeout(() => { if (this.rendered) this.render(); }, 60); };
    for (const h of LIVE) this._hooks.push([h, Hooks.on(h, (doc, ch) => { const cb = doc?.parent ?? doc; if (h === "updateCombat" && (doc?.id !== this.combat.id || logOnlyChange(ch))) return; if (h.endsWith("Combatant") && cb?.id !== this.combat.id) return; soon(); })]);
    this._hooks.push(["deleteCombat", Hooks.on("deleteCombat", doc => { if (doc?.id === this.combat.id) this.close(); })]);
    this._hooks.push(["hoverToken", Hooks.on("hoverToken", (token, on) => this._fromMap(on ? this.list.find(c => c.tokenId && c.tokenId === token?.id)?.id ?? "" : ""))]);
    const el = this.element;
    this.map = new InitMap(() => this.element);
    el.addEventListener("click", ev => this._click(ev));
    el.addEventListener("change", ev => this._change(ev));
    el.addEventListener("keydown", ev => this._key(ev));
    // the creature under the mouse, or with the keyboard's focus, on the map
    el.addEventListener("pointerover", ev => this._light(idsAt(ev.target)));
    el.addEventListener("pointerleave", () => this._light([]));
    el.addEventListener("focusin", ev => { if (ev.target.matches?.(":focus-visible")) this._light(idsAt(ev.target)); });
    el.addEventListener("focusout", ev => { if (!el.contains(ev.relatedTarget)) this._light([]); });
  }
  _onRender(context, options) {
    super._onRender?.(context, options);
    this._mark(); this.map?.sync(this.list);
    // a row's settings make the window taller: it stays on the screen
    if (this.rendered && !this.element.hidden) try { this.setPosition({}); } catch (e) { /* closing */ }
  }
  /** The window lights these creatures on the map. */
  _light(ids) { this._hot = ids; this._mark(); this.map?.light(ids); }
  /** The map's token under the mouse marks its row here. */
  _fromMap(id) { if (this.element?.hidden) return; this._hot = id ? [id] : []; this._mark(); if (id) this.element?.querySelector("[data-unit].hot")?.scrollIntoView({ block: "nearest" }); }
  _mark() { const ids = this._hot ?? []; for (const el of this.element?.querySelectorAll("[data-unit], .ix-no, .ix-m") ?? []) el.classList.toggle("hot", ids.some(id => el.dataset.ids?.split(",").includes(id))); }
  /** v0.1.25: Foundry calls _onClose only once the window has faded out: the marks on the map, and Build Squad's bar, go as the closing begins. */
  async _preClose(options) { this.building?.close(); this.building = null; this.map?.close(); this.map = null; return super._preClose?.(options); }
  async _onClose(options) { clearTimeout(this._t); for (const [h, id] of this._hooks) Hooks.off(h, id); this._hooks = []; this.map?.close(); this.map = null; return super._onClose?.(options); }
  _click() {}
  _change() {}
  _key(ev) { if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); this.close(); } }
}
const keyOf = el => (el?.dataset?.act ? `[data-act="${el.dataset.act}"]${el.dataset.v ? `[data-v="${CSS.escape(el.dataset.v)}"]` : ""}` : "");

/** The GM's window (one at a time). */
export class InitWindow extends BaseInitWindow {
  // it opens at the left: the map, where the creatures light up, stays in view
  static DEFAULT_OPTIONS = { id: "twod12-initiative", classes: ["twod12", "iwin", "iwx"], window: { title: "Initiative", resizable: true }, position: { width: 400, height: "auto", left: 120, top: 70 } };
  static last = null;   // where it was closed, this session
  static show(combat) {
    const open = foundry.applications.instances?.get?.("twod12-initiative");
    if (open) { if (open.combat !== combat) { open._endBuild(); open.combat = combat; } open.render({ force: true }); open.bringToFront?.(); return open; }
    return new InitWindow(combat, InitWindow.last ? { position: { ...InitWindow.last } } : {}).render({ force: true });
  }
  constructor(combat, options = {}) { super(combat, options); this.ui = { sel: "", scope: "one", shut: {} }; }
  _html() { return gmHtml(this.list, callOf(this.combat), this.ui); }
  _onFirstRender(context, options) {
    super._onFirstRender(context, options);
    // a creature selected on the map while the window is open: its settings
    this._hooks.push(["controlToken", Hooks.on("controlToken", (token, on) => {
      if (!on || this.building || Date.now() < (this._quiet ?? 0) || (globalThis.canvas?.tokens?.controlled?.length ?? 0) > 1) return;
      const c = this.list.find(x => x.tokenId && x.tokenId === token?.id);
      if (c && !unitOf(this.list, this.ui.sel).some(x => x.id === c.id)) this._select(c.id);
    })]);
  }
  _onRender(context, options) { super._onRender(context, options); this.building?.sync(this.list); if (this._into) { this._into = false; this.element.querySelector(".ix-row.open")?.scrollIntoView({ block: "nearest" }); } }
  async _onClose(options) { this._endBuild(); const { left, top } = this.position ?? {}; if (Number.isFinite(left) && Number.isFinite(top)) InitWindow.last = { left, top }; return super._onClose(options); }
  _select(id) { this.ui.sel = id; this.ui.scope = "one"; this.ui.shut = { ...this.ui.shut, ...(id ? { [sideOf(this.list.find(c => c.id === id))]: false } : {}) }; this._into = !!id; return this.render(); }
  async _save(byId) {
    const ups = Object.entries(byId).map(([id, set]) => ({ _id: id, [`flags.${F}.init`]: set }));
    if (ups.length) { await this.combat.updateEmbeddedDocuments("Combatant", ups); if (this.rendered) this.render(); }
  }
  /** The creatures a settings control changes. */
  _set(el) { const ids = String(el.closest("[data-set]")?.dataset.set ?? "").split(",").filter(Boolean), all = creaturesOf(this.combat); return ids.map(id => all.find(c => c.id === id)).filter(Boolean); }
  /** The squads after f changed them (arrays of ids, in order). */
  _squads(f) { const all = creaturesOf(this.combat); return this._save(squadUpdates(all, f(openSquads(all)))); }
  async _click(ev) {
    const b = ev.target.closest("button[data-act]");
    if (!b || b.disabled) return;
    ev.preventDefault();
    const act = b.dataset.act, v = b.dataset.v ?? "", call = callOf(this.combat);
    if (act === "cancel") return this.close();
    if (act === "roll") return this._roll();
    if (act === "call") return this.combat.setFlag(F, "initCall", { attr: v });
    if (act === "fold") { this.ui.shut = { ...this.ui.shut, [v]: !this.ui.shut[v] }; return this.render(); }
    if (act === "sel") {
      const open = unitOf(this.list, this.ui.sel).some(c => c.id === v);
      if (!open) for (const c of unitOf(this.list, v).slice(0, 1)) this.map?.show(c);
      return this._select(open ? "" : v);
    }
    if (act === "scope") { this.ui.scope = v; return this.render(); }
    if (act === "gmAll") return this._save(applyClick(creaturesOf(this.combat).filter(c => c.pc && !isRolled(c)), call, "gmAll"));
    if (act === "build") return this._build();
    if (act === "partner") return this._build({ open: v });
    if (act === "add") return this._build({ add: v });
    if (act === "auto") return this._squads(() => autoSquads(creaturesOf(this.combat)));
    if (act === "ungroupAll") return this._squads(() => []);
    if (act === "ungroup") return this._squads(sqs => sqs.filter(s => !s.includes(v)));
    if (act === "swap") return this._squads(sqs => sqs.map(s => (s.includes(v) ? [...s.slice(1), s[0]] : s)));   // the next one acts first
    if (act === "sqRemove") { const rest = unitOf(this.list, v).find(c => c.id !== v); if (this.ui.sel === v && rest) this.ui.sel = rest.id; return this._squads(sqs => sqs.map(s => s.filter(id => id !== v))); }
    const ms = this._set(b);
    if (!ms.length) return;
    if (act === "reroll") return this.combat.updateEmbeddedDocuments("Combatant", ms.map(c => ({ _id: c.id, initiative: null, [`flags.${F}.init.who`]: "gm", [`flags.${F}.init.by`]: "", [`flags.${F}.init.rolledAttr`]: "", [`flags.${F}.init.squad`]: "" })));
    return this._save(applyClick(ms, call, act, v));
  }
  async _change(ev) {
    const s = ev.target.closest("select[data-act]"), ms = s ? this._set(s) : [];
    if (!ms.length) return;
    const next = applyClick(ms, callOf(this.combat), s.dataset.act, s.value);
    // a whole squad moved to another side stays a squad (the Heroes have none)
    if (s.dataset.act === "side" && s.value !== "friendly") for (const sq of openSquads(creaturesOf(this.combat))) if (sq.every(id => next[id])) for (const id of sq) next[id].sqId = ms.find(c => c.id === id).set.sqId ?? "";
    await this._save(next);
  }
  _key(ev) {
    if (ev.key === "Escape" && this.ui.sel) { ev.preventDefault(); ev.stopPropagation(); this._select(""); return; }
    if (ev.key === "Enter" && !ev.target.closest('select, textarea, input, [data-act="cancel"], .window-header')) { ev.preventDefault(); this._roll(); return; }
    super._key(ev);
  }
  /** Build Squad: the window makes way for the bar and the map. */
  _build(o) {
    if (this.building) return;
    this._light([]); this.element.hidden = true; this.map?.pause(true);
    const back = () => { this._endBuild(); this._quiet = Date.now() + 400;   // the selection the bar put aside comes back: no click of the GM's
      if (!this.rendered) return; this.render(); this.element.querySelector('[data-act="build"]')?.focus({ preventScroll: true }); };
    this.building = buildSquads(startBuild(this.list, o), this.list, { cancel: back, done: async b => { this.building = null; await this._save(squadUpdates(creaturesOf(this.combat), b.sqs)); back(); } });
  }
  _endBuild() { this.building?.close(); this.building = null; if (this.element) this.element.hidden = false; this.map?.pause(false); }
  async _roll() {
    if (this._rolling || this.building) return;
    const p = planOf(creaturesOf(this.combat), callOf(this.combat));
    if (!p.n) return ui.notifications.info(p.theirs.length ? "Nothing for the GM to roll: the players are rolling." : "Nobody left for the GM to roll.");
    this._rolling = true;
    try { await rollCreatures(this.combat, p.ids, "GM"); } finally { this._rolling = false; }
    if (!planOf(creaturesOf(this.combat), callOf(this.combat)).theirs.length) this.close();
  }
}

/** A player's window: their creatures (a Roll button each), the party, and who is in sight (never a number, nor whether an enemy has rolled). */
export class PlayerInitWindow extends BaseInitWindow {
  static DEFAULT_OPTIONS = { id: "twod12-initiative-player", classes: ["twod12", "iwin", "iwx", "iwpl"], window: { title: "Initiative", resizable: true }, position: { width: 330, height: "auto" } };
  static show(combat) {
    const open = foundry.applications.instances?.get?.("twod12-initiative-player");
    if (open) { open.combat = combat; open.render({ force: true }); open.bringToFront?.(); return open; }
    return new PlayerInitWindow(combat).render({ force: true });
  }
  _html() { return playerHtml(this.list, callOf(this.combat), { npcMode: setting("initNpcsForPlayers", "visible"), started: !!this.combat.started }, this.ui); }
  async _click(ev) {
    const b = ev.target.closest("button[data-act]");
    if (!b || b.disabled) return;
    ev.preventDefault();
    if (b.dataset.act === "foes") { this.ui.foes = !this.ui.foes; return this.render(); }
    if (b.dataset.act === "pattr") {
      const [id, attr] = b.dataset.v.split(":"), card = b.closest(".ix-you")?.querySelectorAll("button") ?? [];
      for (const x of card) x.disabled = true;   // a Roll pressed before the pick is stored would roll the old Attribute
      try { await playerAttr(this.combat, id, attr); } finally { if (this.rendered) await this.render(); }
      return;
    }
    if (b.dataset.act === "proll") { b.disabled = true; await playerRoll(this.combat, [b.dataset.v]); }
  }
}
