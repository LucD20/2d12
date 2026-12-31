// v0.0.963: the Combat tab in the look of the HUD's Order tab (trackerview.mjs draws it). Foundry's own tracker keeps running underneath, hidden by
// one class on its container: its parts are replaced on every render, ours stays beside them; if ours can't be drawn, the class goes and Foundry's
// shows. The docked tab and the popped-out window (a right-click on the tab's icon) are two applications: each has its own mount, its own opened row
// and folded squads, and every listener is on the mount's own element.
import { healthOfSys } from "./healthshape.mjs";
import { trackerHtml } from "./trackerview.mjs";
import { orderModel, onOrderDraw, tcClick, plateClick, plateOpen, plateEnter, plateLeave, setMoveLeft } from "./carousel.mjs";
import { getAP, setAP, getRAP, setRAP, rapMaxOf, encounterScoreOf } from "./combat.mjs";
import { momentumNow, setMomentum } from "./escalation.mjs";
import { escalationStartAt } from "./roundrules.mjs";
import { shownEffects, effectNumber } from "./tokenfx.mjs";
import { perFrame } from "./util.mjs";
import { GROUPS, groupColor } from "./config.mjs";

const HOST = "twod12-trk", mounts = new Map();   // the container Foundry's parts are in -> { app, host, root, ui, acting }

/** Pure: an Effect's name with its value, once ("Vulnerable 2"). */
export const fxName = (name, n) => (n && !new RegExp(`\\b${n}\\b`).test(String(name)) ? `${name} ${n}` : String(name ?? ""));
/** The encounters of this scene (and those of no scene), as Foundry's own arrows go through them. */
const encounters = () => { try { return [...(game.combats?.combats ?? game.combats?.contents ?? [])]; } catch (e) { return []; } };

/** What the view draws, for this user. */
export function trackerModel() {
  const combat = game.combat, gm = !!game.user?.isGM, all = encounters();
  const base = { gm, enc: { at: combat ? Math.max(1, all.findIndex(c => c.id === combat.id) + 1) : 0, of: Math.max(all.length, combat ? 1 : 0) }, order: null, score: null, momentum: momentumNow() };
  if (!combat) return base;
  const order = orderModel({ every: true });
  for (const r of order.rows) {
    const c = combat.combatants.get(r.id), s = c?.actor?.system ?? {}, own = gm || !!c?.isOwner;
    r.ap = getAP(c); r.rap = getRAP(c); r.rapMax = rapMaxOf(c); r.canAp = own; r.canInit = own;
    // the GM sees every creature's Health; a player their own and their side's
    r.pools = (own || r.side === 1) && Number(s.pool) > 0 ? { ...healthOfSys(s), key: c?.actor?.uuid ?? "", ticks: !!s.isMinion } : null;
    { const col = String(groupColor(c)).toLowerCase(); r.tcc = GROUPS.some(g => g.color === col) ? "" : col; }   // a "Turn order color" the player changed; else the look's own green and red
    r.fx = shownEffects(c?.actor).filter(e => e?.img).map(e => ({ name: fxName(e.name, effectNumber(e)), img: e.img }));
  }
  return { ...base, order, startsAt: escalationStartAt(base.momentum), score: gm ? encounterScoreOf(combat) : null };
}

function draw(m, force = false) {
  const typing = m.root.contains?.(document.activeElement) && document.activeElement?.matches?.("input");
  if (typing && !force) { m.late = true; return; }   // a number is being typed: drawn again when the field is left
  m.late = false;
  const model = trackerModel(), ids = new Set((model.order?.rows ?? []).map(r => r.id));
  if (m.ui.sel && !ids.has(m.ui.sel)) m.ui.sel = "";
  if (m.ui.typing && !ids.has(m.ui.typing)) m.ui.typing = "";
  const top = m.root.querySelector(".ct-body")?.scrollTop ?? 0;
  m.root.innerHTML = trackerHtml(model, m.ui);
  const body = m.root.querySelector(".ct-body");
  if (body) {
    body.scrollTop = top;
    // the acting row is brought into sight when the turn passes, never while the list is only redrawn
    const act = model.order?.rows.find(r => r.acting)?.id ?? "", el = act ? body.querySelector(".it-big") : null;
    if (el && act !== m.acting) { const a = el.getBoundingClientRect(), b = body.getBoundingClientRect(); if (a.top < b.top || a.bottom > b.bottom) body.scrollTop += a.top - b.top - Math.max(0, (b.height - a.height) / 3); }
    if (body.clientHeight > 0) m.acting = act;   // a closed tab has no height: looked for again once it is open
  }
  if (m.ui.typing) { const f = m.root.querySelector("input.ct-type"); f?.focus?.(); f?.select?.(); }
}
function safeDraw(m, force = false) {
  try { draw(m, force); m.host.classList.add(HOST); } catch (e) { m.host.classList.remove(HOST); m.root.innerHTML = ""; console.error("2d12 | the Combat tab could not be drawn; Foundry's own shows", e); }
}
/** Every open Combat tab, once a frame. */
export const drawTrackers = perFrame(() => { for (const [host, m] of mounts) { if (host.isConnected === false) mounts.delete(host); else safeDraw(m); } });

const foundryClick = (m, action) => { const b = [...m.host.querySelectorAll(`[data-action="${action}"]`)].find(x => !m.root.contains(x)); b?.click(); return !!b; };
async function onClick(m, ev) {
  // a double click is on the creature the first click was on: opening its tools closes another's, so the row under the mouse may have moved (its
  // second click could land on another creature's button)
  const first = m.first;
  m.first = null;
  if (ev.detail >= 2 && first) {
    const cb = game.combat;
    if (ev.detail > 2 || !cb?.combatants.get(first.id)) return;
    if (first.seal && game.user.isGM) { m.ui.typing = first.id; return safeDraw(m, true); }
    return plateOpen(cb, first.id);
  }
  const t = ev.target.closest?.("[data-tc], [data-ct]");
  if (!t || t.disabled || ev.target.closest("input")) return;
  const combat = game.combat, row = t.closest("[data-combatant-id]"), c = row ? combat?.combatants.get(row.dataset.combatantId) : null, ui = m.ui;
  if (t.dataset.tc) return combat ? tcClick(combat, t.dataset.tc) : undefined;
  const k = t.dataset.ct;
  if (k !== "menu" && ui.menu) ui.menu = false;
  if (k === "row" && c) {
    if (ev.target.closest(".ct-tools")) return;   // between two buttons
    const swapok = row.classList.contains("swapok"), swapping = !!m.root.querySelector(".tp-swap.on");
    if (!swapping && !ev.shiftKey) { m.first = { id: c.id, seal: !!ev.target.closest(".tp-seal") }; ui.sel = ui.sel === c.id ? "" : c.id; safeDraw(m); }
    return plateClick(combat, c.id, { swapok, shiftKey: ev.shiftKey, roll: false });
  }
  if (k === "unfold") { ui.fold.delete(t.dataset.squad); return safeDraw(m); }
  if (k === "fold" && c) { const key = orderModel({ every: true })?.rows.find(r => r.id === c.id)?.squad; if (key) ui.fold.add(key); ui.sel = ""; return safeDraw(m); }
  if (k === "roll" && c) return m.app?._onRollInitiative ? m.app._onRollInitiative(c) : combat.rollInitiative([c.id]);
  if (k === "hide" && c) return m.app?._onToggleHidden ? m.app._onToggleHidden(c) : c.update({ hidden: !c.hidden });
  if (k === "dead" && c) return m.app?._onToggleDefeatedStatus ? m.app._onToggleDefeatedStatus(c) : c.update({ defeated: !c.isDefeated });
  if (k === "ping" && c) return m.app?._onPingCombatant?.(c);
  if (k === "target" && c) return plateClick(combat, c.id, { shiftKey: true });
  if ((k === "ap-" || k === "ap+") && c) return setAP(c, Math.max(0, getAP(c) + (k === "ap+" ? 1 : -1)), "edited");
  if (k === "rap" && c) return setRAP(c, getRAP(c) ? 0 : rapMaxOf(c));
  if (k === "momentum") { await setMomentum(Number(t.dataset.n), "set by the GM"); return drawTrackers(); }
  if (k === "builder") return (await import("./encounterbuilder.mjs")).openEncounterBuilder();
  if (k === "menu") { ui.menu = !ui.menu; return safeDraw(m); }
  if (k === "encprev" || k === "encnext") { const all = encounters(), to = all[all.findIndex(x => x.id === combat?.id) + (k === "encnext" ? 1 : -1)]; return to?.activate(); }
  if (k === "encnew") return foundryClick(m, "createCombat") ? undefined : Combat.create({ scene: canvas.scene?.id ?? null, active: true });
  safeDraw(m);   // a menu's line: the menu closes, then it acts
  if (k === "set-config") { if (!foundryClick(m, "trackerSettings")) { const W = foundry.applications?.apps?.CombatTrackerConfig; if (W) new W().render({ force: true }); } return; }
  if (k === "set-rollall") return combat?.rollAll();
  if (k === "set-rollnpc") return combat?.rollNPC();
  if (k === "set-reset") return combat?.resetAll();
}
/** A typed number: the AP, or a creature's initiative. */
async function onChange(m, ev) {
  ev.stopPropagation();   // Foundry's tracker listens for its own initiative fields
  const f = ev.target, c = game.combat?.combatants.get(f.closest("[data-combatant-id]")?.dataset.combatantId), n = Number(f.value), k = f.dataset.ct, ok = f.value !== "" && Number.isFinite(n);
  m.ui.typing = "";
  f.blur?.();
  if (c && ok && k === "ap") await setAP(c, Math.max(0, Math.trunc(n)), "edited");
  if (c && ok && k === "init" && game.user.isGM) await game.combat.setInitiative(c.id, n);
  drawTrackers();
}

function mount(app, host) {
  const root = document.createElement("div");
  root.className = "twod12-ctw";
  const m = { app, host, root, acting: null, over: "", late: false, first: null, ui: { sel: "", fold: new Set(), typing: "", menu: false } };
  root.addEventListener("click", ev => onClick(m, ev));
  root.addEventListener("change", ev => onChange(m, ev));
  root.addEventListener("focusout", ev => { if (!ev.target.matches?.("input")) return; setTimeout(() => { if (m.ui.typing && !root.contains(document.activeElement)) m.ui.typing = ""; else if (!m.late) return; drawTrackers(); }, 0); });
  root.addEventListener("keydown", ev => { if (ev.key === "Escape" && ev.target.matches?.("input")) { ev.stopPropagation(); m.ui.typing = ""; ev.target.value = ev.target.defaultValue; ev.target.blur(); drawTrackers(); } });
  root.addEventListener("contextmenu", ev => { if (game.user.isGM && ev.target.closest(".tp-move") && game.combat?.combatant) { ev.preventDefault(); ev.stopPropagation(); setMoveLeft(game.combat.combatant); } });
  // the mouse over a row lights its token (the GM's floating AP buttons stay the strip's: here the AP is in the row's tools)
  const over = row => { const id = row?.dataset.combatantId ?? ""; if (id === m.over) return; if (m.over) plateLeave({ dataset: { combatantId: m.over } }, game.combat, false); m.over = id; if (id) plateEnter(row, game.combat, false); };
  root.addEventListener("mouseover", ev => over(ev.target.closest(".ct-c")));
  root.addEventListener("mouseleave", () => over(null));
  mounts.set(host, m);
  // Foundry's right-click menu on a creature, on our rows: its own entries (and what modules add to them)
  try { app._createContextMenu?.(() => app._getEntryContextOptions(), ".twod12-ctw .ct-c", { fixed: true, hookName: "getCombatantContextOptions", parentClassHooks: false }); } catch (e) { console.warn("2d12 | the Combat tab has no right-click menu", e); }
  if (app?.isPopout) try { app.setPosition({ width: 420, height: Math.max(320, Math.min(640, window.innerHeight - 80)) }); } catch (e) { /* Foundry's own size */ }
  return m;
}

/** The popped-out Combat window can be made larger (Foundry's has a fixed size). v0.1.26: said in the options each window is built with, since
 *  Foundry's pop-out passes over the class's own defaults (seen in the live run: true on the class, false on the window). Called at init, before any is built. */
export function growable(T) {
  try {
    if (!T) return;
    T.DEFAULT_OPTIONS = { ...T.DEFAULT_OPTIONS, window: { ...T.DEFAULT_OPTIONS?.window, resizable: true } };
    const init = T.prototype._initializeApplicationOptions;
    if (init) T.prototype._initializeApplicationOptions = function (o) { const r = init.call(this, o); return { ...r, window: { ...r?.window, resizable: true } }; };
  } catch (e) { /* its own size */ }
}

export function registerTracker() {
  Hooks.on("renderCombatTracker", (app, html) => {
    const el = html instanceof HTMLElement ? html : html?.[0];
    if (!el) return;
    const host = el.querySelector(".window-content") ?? el, m = mounts.get(host) ?? mount(app, host);
    if (m.root.parentElement !== host) host.append(m.root);
    safeDraw(m);
  });
  onOrderDraw(drawTrackers);   // what redraws the strip and the Order tab redraws the Combat tab (carousel.mjs registerCarousel)
  const mine = a => !!game.combat?.combatants?.some(c => c.actorId === a?.id || c.actor === a);
  Hooks.on("updateActor", (a, ch) => { if (ch?.system && mine(a)) drawTrackers(); });   // Vigor, Resolve, and what moves the Encounter Score
  Hooks.on("targetToken", user => { if (user === game.user) drawTrackers(); });
  Hooks.on("updateSetting", s => { if (s?.key === "twod12.momentum") drawTrackers(); });
  document.addEventListener("pointerdown", ev => { for (const m of mounts.values()) if (m.ui.menu && !ev.target.closest?.(".ct-menu, [data-ct='menu']")) { m.ui.menu = false; safeDraw(m); } }, true);
  if (ui.combat?.rendered) ui.combat.render();
}
