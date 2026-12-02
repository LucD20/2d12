// Phase 2 UI Overhaul (Option A): Dedicated MTG-style LIFO Active Reaction Stack Panel.
// Anchored to the canvas right edge (beside Foundry's chat sidebar, above the bottom HUD).
// Pure rendering helpers (stackPanelHtml, chainSummaryHtml, formatHeldDamage) have no DOM/Foundry dependency for unit tests (t336).
import { esc } from "./util.mjs";
import * as O from "./rxoverlay.mjs";
import { themePortals } from "./theme.mjs";

const PANEL_ID = "twod12-stack";
const active = new Map();   // momentId -> { st, msgId }
/** v0.0.588 (playtest 14: "undo movement when reactions are triggered disappeared"): the old chat card's Move back, on the stack's triggering row
 *  (the mover's owner or the GM; moment.mjs moveBack checks it). Shift+click: back to where the movement started. */
export const backBtnHtml = st => { const b = st?.base?.back ?? st?.back; return b && !b.used ? `<button type="button" class="ui-btn ui-btn-outline st-sm st-back" data-st-act="back" data-st-id="${esc(st.id)}" aria-label="Move ${esc(b.name ?? "it")} back (Shift: to where it started)"><i class="fa-solid fa-rotate-left" aria-hidden="true"></i> Back</button>` : ""; };
let handlers = null;        // { answer(st, choice, row, extra), openItem(r), moveBack(msgId, st, toStart) }

/** Pure: formats a held/dealt damage readout with pool coloring ([V] / [R]) when present. */
export function formatHeldDamage(text) {
  const s = esc(String(text ?? ""));
  return s
    .replace(/(\[V\]|\bVigor\b)/g, '<span class="st-vig">$1</span>')
    .replace(/(\[R\]|\bResolve\b)/g, '<span class="st-res">$1</span>');
}

const kindRank = r => (r?.kind === "interrupt" ? 0 : 1);

/** Pure: verifies a proposed LIFO slab order never places a Trigger ahead of an Interrupt. */
export function validStackOrder(rows = [], ids = []) {
  if (!Array.isArray(ids) || !ids.length) return false;
  let seenTrigger = false;
  for (const id of ids) {
    const r = rows.find(x => x.i === id);
    if (!r) return false;
    if (kindRank(r) === 1) seenTrigger = true;
    else if (seenTrigger) return false;
  }
  return true;
}

/** Pure: formats milliseconds remaining as M:SS. */
export const stackClockText = ms => {
  const s = Math.max(0, Math.ceil((Number(ms) || 0) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** Pure: renders the auto-skip countdown pill (clickable Pause/Resume for GM or row answerers, read-only for observers). */
export function stackClockHtml(st, { mayPause = false, now = Date.now() } = {}) {
  if (!st?.deadline && !st?.paused) return "";
  const left = st.paused ? (st.left ?? 0) : (st.deadline || 0) - now;
  const ico = st.paused ? '<i class="fa-solid fa-pause" aria-hidden="true"></i>' : '<i class="fa-regular fa-clock" aria-hidden="true"></i>';
  const dl = st.paused ? "" : ` data-deadline="${Number(st.deadline)}"`;
  const inner = `${ico}<span class="rx-left">${stackClockText(left)}</span>`;
  if (mayPause) {
    return `<button type="button" class="st-tm${st.paused ? " paused" : ""}" data-st-act="pause" data-st-id="${esc(st.id)}"${dl} aria-label="${st.paused ? "Paused: click to resume" : "Auto-skip: click to pause"}">${inner}</button>`;
  }
  return `<span class="st-tm${st.paused ? " paused" : ""}"${dl}>${inner}</span>`;
}

/** Pure: orders active/waiting rows in LIFO display order (top resolves first). */
export function lifoSlabs(rows = []) {
  const used = rows
    .filter(r => r.state === "use")
    .sort((a, b) => kindRank(a) - kindRank(b) || (b.order || 0) - (a.order || 0) || a.i - b.i);
  const waiting = rows.filter(r => r.state === "wait");
  return [...waiting, ...used];
}

/** Pure: describes the base triggering event cleanly for the bottom slab of the stack. */
function baseSummary(st) {
  const b = st.base ?? {};
  const who = b.face?.name ? esc(b.face.name) : "";
  const lbl = esc(b.label || "Action");
  const tgt = b.target?.name ? ` &rarr; ${esc(b.target.name)}` : "";
  const title = who ? `${who} &middot; ${lbl}` : lbl;
  let sub = "";
  if (b.kind === "move") {
    const res = b.back?.resume;
    sub = res?.steps ? `Paused &middot; Resumes ${Number(res.steps)} sq.${tgt}` : `Moves ${Number(b.squares) || 0} sq.${tgt}`;
  } else if (b.kind === "stand") sub = "Stands up";
  else if (st.hold && b.held) sub = `${formatHeldDamage(`${b.held} [V]`)} held${tgt}`;
  else if (b.dealt) sub = `${formatHeldDamage(`${b.dealt} [V]`)} dealt${tgt}`;
  else sub = tgt ? tgt.replace(/^\s*&rarr;\s*/, "Target: ") : "";
  return { title, sub };
}

/**
 * Pure: renders the live LIFO Stack Panel HTML for all active moments.
 * opts: { userId, isGM, now }
 */
export function stackPanelHtml(moments = [], { userId = "", isGM = false, now = Date.now() } = {}) {
  const live = moments.filter(m => m?.st && !m.st.done);
  if (!live.length) return "";
  const totalWaiting = live.reduce((n, m) => n + (m.st.rows ?? []).filter(r => r.state === "wait" || r.state === "use").length, 0);

  const blocks = live.map(({ st, msgId }) => {
    const slabs = lifoSlabs(st.rows ?? []);
    const usedCount = (st.rows ?? []).filter(r => r.state === "use").length;
    const allDoneAns = (st.rows ?? []).every(r => r.state !== "wait");
    const mayPause = isGM || (!!userId && (st.rows ?? []).some(r => r.answerer === userId));
    const clock = stackClockHtml(st, { mayPause, now });
    const base = baseSummary(st);

    const slabHtml = slabs.map((r, idx) => {
      const topNum = slabs.length - idx + 1;
      const isTop = idx === 0;
      const mayAnswer = isGM || (!!userId && r.answerer === userId);
      const isWait = r.state === "wait";
      const isRun = r.result === "run";
      const kindLbl = r.kind === "interrupt" ? "Interrupt" : "Trigger";
      const apNote = r.ap ? `-${r.ap} AP next` : "0 AP";
      const canDrag = isGM && r.state === "use" && usedCount > 1 && !st.resolving;
      const grip = canDrag
        ? `<span class="st-grip" data-stack-drag="${r.i}" aria-label="Drag to reorder">&#8942;&#8942;</span>`
        : "";
      const tag = `<span class="st-rank${isTop ? " top" : ""}">${isTop ? `TOP &middot; #${topNum}` : `#${topNum}`}</span>`;
      const stripe = !isWait && r.color ? ` style="border-left-color:${esc(r.color)}"` : "";
      let controls = "";
      if (isRun) {
        controls = '<div class="st-status">Resolving&hellip;</div>';
      } else if (isWait) {
        controls = mayAnswer
          ? `<div class="st-btns"><button type="button" class="ui-btn ui-btn-rx st-use" data-st-act="use" data-st-id="${esc(st.id)}" data-st-row="${r.i}">Trigger ${esc(r.itemName)}</button><button type="button" class="ui-btn ui-btn-secondary st-pass" data-st-act="pass" data-st-id="${esc(st.id)}" data-st-row="${r.i}">Pass</button></div>`
          : '<div class="st-deciding">Deciding&hellip;</div>';
      } else {
        controls = `<div class="st-status queued">Queued &middot; ${kindLbl}</div>`;
      }
      return `<div class="st-slab ${isWait ? "wait" : "used"}${isRun ? " run" : ""}"${stripe}${canDrag ? ' draggable="true" data-st-drag="1"' : ""} data-st-id="${esc(st.id)}" data-st-row="${r.i}" data-rx-hover="${r.i}" data-actor="${esc(r.actorUuid ?? "")}">
        <div class="st-slab-h">
          <div class="st-slab-l">${grip}${tag}<button type="button" class="st-name ui-sc" data-st-act="open" data-st-id="${esc(st.id)}" data-st-row="${r.i}">${esc(r.name)} &middot; ${esc(r.itemName)}</button></div>
          <span class="st-meta">${esc(apNote)}</span>
        </div>
        ${r.targetName ? `<div class="st-sub">Target: <b>${esc(r.targetName)}</b> &middot; ${esc(kindLbl)}</div>` : ""}
        ${controls}
      </div>`;
    }).join("");

    const gmFoot = isGM
      ? `<div class="st-foot">
          ${!allDoneAns ? `<button type="button" class="ui-btn ui-btn-secondary st-sm" data-st-act="skipAll" data-st-id="${esc(st.id)}">Skip Others</button>` : ""}
          ${st.ready && usedCount > 1 ? `<button type="button" class="ui-btn ui-btn-ok st-sm" data-st-act="resolve" data-st-id="${esc(st.id)}">Resolve Stack</button>` : ""}
          <button type="button" class="ui-btn ui-btn-outline st-sm st-right" data-st-act="cancel" data-st-id="${esc(st.id)}">Cancel</button>
        </div>`
      : "";

    return `<div class="st-moment" data-st-id="${esc(st.id)}" data-msg-id="${esc(msgId ?? "")}">
      ${clock ? `<div class="st-moment-bar"><span class="st-muted">Auto-skip timer</span>${clock}</div>` : ""}
      ${slabHtml}
      <div class="st-base" data-st-id="${esc(st.id)}" data-rx-hover="base">
        <div class="st-base-l">
          <div class="ui-sc st-base-t">#1 &middot; ${base.title} <span class="st-muted">(${st.hold ? "Paused" : "Triggering"})</span></div>
          ${base.sub ? `<div class="st-base-s">${base.sub}</div>` : ""}
        </div>
        ${backBtnHtml(st)}<span class="st-chip">${st.hold ? "Held" : "Active"}</span>
      </div>
      ${gmFoot}
    </div>`;
  }).join("");

  return `<div class="twod12-ui ui-frame st-panel" role="region" aria-label="Active Reaction Stack">
    <div class="ui-band st-head">
      <span class="st-ttl">Reaction Stack &middot; ${totalWaiting} Pending</span>
      <span class="st-order">Top resolves first (LIFO)</span>
    </div>
    <div class="st-body">${blocks}</div>
  </div>`;
}

/**
 * Pure: renders the compact in-place Reaction chain summary appended to a triggering Chat card
 * once the stack resolves (replaces delete-and-repost reprintCard churn).
 */
export function chainSummaryHtml(st) {
  const used = (st?.rows ?? [])
    .filter(r => r.state === "use")
    .sort((a, b) => (a.kind === "interrupt" ? 0 : 1) - (b.kind === "interrupt" ? 0 : 1) || (b.order || 0) - (a.order || 0) || a.i - b.i);
  if (!used.length) return "";
  const isInterrupt = used.some(r => r.kind === "interrupt");
  const label = isInterrupt ? "Interrupted" : "Triggered";
  const rows = used.map(r => {
    const parts = [];
    if (r.out?.spent) parts.push("spent");
    else if (r.result === "failed") parts.push("not used");
    else {
      if (r.out?.tier) parts.push(`Tier ${r.out.tier}${r.out.crit ? " Crit" : ""}`);
      if (r.out?.blocked > 0) parts.push(`-${r.out.blocked}`);
      if (r.out?.down) parts.push("Down");
    }
    const res = parts.length ? ` <span class="rxc-res">(${esc(parts.join(", "))})</span>` : "";
    return `<div class="rxc-row"><span class="rxc-lead">&#8627; ${esc(label)}: <b>${esc(r.name)}</b> &middot; ${esc(r.itemName)}</span>${res}</div>`;
  }).join("");
  return `<div class="twod12-rx-chain" data-rx-chain="${esc(st.id ?? "")}">${rows}</div>`;
}

/* ------------------------------------------------------------------ Live DOM mount */

function ensureHost() {
  if (typeof document === "undefined") return null;
  let host = document.getElementById(PANEL_ID);
  if (!host) {
    host = document.createElement("aside");
    host.id = PANEL_ID;
    host.className = "twod12-stack-host";
    document.body.appendChild(host);
    try { themePortals(host); } catch (e) { /* no body */ }
  }
  return host;
}

/* ------------------------------------------------------------------ v0.0.597 (playtest 20): the window can be dragged, per client */
/** Pure: a dragged place kept on screen: the panel's top-left so that its title bar stays reachable (8 px from each edge). */
export function clampStackPos({ left, top, w = 340, h = 120, W = 1920, H = 1080 } = {}) {
  const ww = Math.max(0, Number(w) || 0), hh = Math.max(0, Number(h) || 0);
  const x = Math.min(Math.max(8, Number(left) || 0), Math.max(8, W - ww - 8));
  const y = Math.min(Math.max(8, Number(top) || 0), Math.max(8, H - Math.min(hh, 40) - 8));
  return { left: Math.round(x), top: Math.round(y) };
}
const savedPos = () => { try { const p = globalThis.game?.settings?.get?.("twod12", "stackPos"); return p && Number.isFinite(p.left) && Number.isFinite(p.top) ? p : null; } catch (e) { return null; } };
const savePos = async p => { try { await globalThis.game?.settings?.set?.("twod12", "stackPos", p ?? {}); } catch (e) { /* not registered */ } };
/** The saved place (none: the default, at the right above the HUD, from the stylesheet). */
function placeHost(host) {
  const p = savedPos();
  if (!p) { host.classList.remove("moved"); host.style.left = ""; host.style.top = ""; return; }
  const r = host.getBoundingClientRect();
  const c = clampStackPos({ left: p.left, top: p.top, w: r.width || 340, h: r.height || 120, W: window.innerWidth, H: window.innerHeight });
  host.classList.add("moved");
  host.style.left = `${c.left}px`;
  host.style.top = `${c.top}px`;
}
function bindDrag(host) {
  const head = host.querySelector(".st-head");
  if (!head) return;
  head.addEventListener("dblclick", async ev => { ev.preventDefault(); await savePos(null); placeHost(host); });
  head.addEventListener("pointerdown", ev => {
    if (ev.button !== 0) return;
    const r = host.getBoundingClientRect(), dx = ev.clientX - r.left, dy = ev.clientY - r.top;
    let moved = false;
    const move = e => {
      const c = clampStackPos({ left: e.clientX - dx, top: e.clientY - dy, w: r.width, h: r.height, W: window.innerWidth, H: window.innerHeight });
      if (!moved && Math.hypot(e.clientX - ev.clientX, e.clientY - ev.clientY) < 3) return;
      moved = true;
      host.classList.add("moved");
      host.style.left = `${c.left}px`;
      host.style.top = `${c.top}px`;
    };
    const up = async () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      if (moved) await savePos({ left: parseFloat(host.style.left) || 0, top: parseFloat(host.style.top) || 0 });
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  });
}

function bindReorder(host) {
  if (!handlers) return;
  for (const box of host.querySelectorAll(".st-moment[data-st-id]")) {
    const id = box.dataset.stId, entry = active.get(id), st = entry?.st;
    if (!st || st.resolving) continue;
    const usedSlabs = () => [...box.querySelectorAll('.st-slab.used[data-st-drag="1"]')];
    if (usedSlabs().length < 2) continue;
    const allSlabs = () => [...box.querySelectorAll(".st-slab[data-st-row]")];
    const usedIds = () => usedSlabs().map(s => Number(s.dataset.stRow));
    const rowOf = s => st.rows?.find?.(r => r.i === Number(s?.dataset?.stRow)) ?? null;
    const renumber = () => {
      const list = allSlabs();
      list.forEach((s, idx) => {
        const topNum = list.length - idx + 1, isTop = idx === 0;
        const tag = s.querySelector(".st-rank");
        if (tag) {
          tag.classList.toggle("top", isTop);
          tag.innerHTML = isTop ? `TOP &middot; #${topNum}` : `#${topNum}`;
        }
      });
    };
    let dragged = null, start = "", snapshot = [];
    for (const s of usedSlabs()) {
      s.addEventListener("dragstart", e => {
        e.stopPropagation();
        dragged = s;
        snapshot = usedSlabs();
        start = usedIds().join(",");
        s.classList.add("st-drag");
        try { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", "twod12-stack"); } catch (x) { /* */ }
      });
      s.addEventListener("dragend", e => {
        e.stopPropagation();
        s.classList.remove("st-drag");
        const now = usedIds();
        dragged = null;
        try { O.previewOrder(st.id, null); } catch (x) { /* no canvas */ }
        if (!validStackOrder(st.rows, now)) {
          const base = box.querySelector(".st-base");
          for (const node of snapshot) box.insertBefore(node, base ?? null);
          renumber();
          return;
        }
        if (now.join(",") !== start) handlers.answer?.(st, "order", -1, { ids: now });
      });
    }
    box.addEventListener("dragover", e => {
      if (!dragged) return;
      e.preventDefault();
      e.stopPropagation();
      const over = e.target.closest?.('.st-slab.used[data-st-drag="1"]');
      if (!over || over === dragged) return;
      if (kindRank(rowOf(dragged)) !== kindRank(rowOf(over))) return;
      const r = over.getBoundingClientRect(), after = e.clientY > r.top + r.height / 2;
      box.insertBefore(dragged, after ? over.nextSibling : over);
      renumber();
      try { O.previewOrder(st.id, usedIds()); } catch (x) { /* no canvas */ }
    });
    box.addEventListener("drop", e => { if (dragged) { e.preventDefault(); e.stopPropagation(); } });
  }
}

function bindPanel(host) {
  bindDrag(host);
  bindReorder(host);
  host.querySelectorAll("[data-st-act]").forEach(btn => {
    btn.addEventListener("click", async ev => {
      ev.preventDefault();
      ev.stopPropagation();
      const id = btn.dataset.stId, act = btn.dataset.stAct, rowIdx = Number(btn.dataset.stRow);
      const entry = active.get(id);
      if (!entry || !handlers) return;
      if (act === "open") return handlers.openItem?.(entry.st.rows?.[rowIdx]);
      if (act === "back") return handlers.moveBack?.(entry.msgId, entry.st, !!ev.shiftKey);
      btn.disabled = true;
      await handlers.answer?.(entry.st, act, Number.isFinite(rowIdx) ? rowIdx : -1);
    });
  });

  host.querySelectorAll("[data-rx-hover]").forEach(el => {
    const id = el.dataset.stId;
    const row = el.dataset.rxHover === "base" ? "base" : Number(el.dataset.rxHover);
    el.addEventListener("mouseenter", () => { try { O.setHover(id, row); } catch (e) { /* no canvas */ } });
    el.addEventListener("mouseleave", () => { try { O.setHover(null); } catch (e) { /* no canvas */ } });
  });
}

export function renderStackPanel() {
  if (typeof document === "undefined") return;
  const host = ensureHost();
  if (!host) return;
  const list = [...active.values()];
  const html = stackPanelHtml(list, {
    userId: globalThis.game?.user?.id ?? "",
    isGM: !!globalThis.game?.user?.isGM
  });
  host.innerHTML = html;
  host.hidden = !html;
  if (html) { bindPanel(host); placeHost(host); }
}

/** Syncs a moment state into (or out of) the live Stack Panel. */
export function syncStackPanel(st, msgId = "") {
  if (!st?.id) return;
  if (st.done || st.cancelled) active.delete(st.id);
  else active.set(st.id, { st, msgId });
  renderStackPanel();
}

export function dropStackMoment(id) {
  if (!id || !active.has(id)) return;
  active.delete(id);
  renderStackPanel();
}

export function registerStackPanel(h) {
  handlers = h;
  if (typeof Hooks === "undefined") return;
  // v0.0.597: where this client dragged the window ({}: the default place; a double-click on its title bar goes back to it)
  try { if (!globalThis.game?.settings?.settings?.has?.("twod12.stackPos")) game.settings.register("twod12", "stackPos", { scope: "client", config: false, type: Object, default: {} }); } catch (e) { console.warn("twod12 | stack position", e); }
  Hooks.on("canvasReady", () => {
    active.clear();
    for (const m of globalThis.game?.messages?.contents?.slice(-30) ?? []) {
      const st = m.getFlag?.("twod12", "rx");
      if (st?.v === 2 && !st.done) active.set(st.id, { st, msgId: m.id });
    }
    renderStackPanel();
  });
  Hooks.on("deleteChatMessage", m => {
    const st = m?.getFlag?.("twod12", "rx");
    if (st?.id) dropStackMoment(st.id);
  });
}
