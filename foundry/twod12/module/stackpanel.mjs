// Phase 2 UI Overhaul (Option A): the Reaction stack panel. v0.0.638 (Lucas, 2026-12-03, idea A): an order list, numbered from the first to resolve.
// Anchored to the canvas right edge (beside Foundry's chat sidebar, above the bottom HUD).
// Pure rendering helpers (stackPanelHtml, formatHeldDamage) have no DOM/Foundry dependency for unit tests (t336).
import { picHtml } from "./tokenpic.mjs";   // v0.0.956: a token's picture at its size
import { esc } from "./util.mjs";
import * as O from "./rxoverlay.mjs";
import { themePortals } from "./theme.mjs";
import { hudTopAt } from "./hudtop.mjs";
import { kindRank as KR, stackOrder } from "./stackorder.mjs";   // v0.0.638: one order for every reader
import { tokenNameShown } from "./sitnames.mjs";
import { landedWords, keyParts } from "./together.mjs";

const PANEL_ID = "twod12-stack";
const active = new Map();   // momentId -> { st, msgId }
/** v0.0.959 (Lucas: "The reactions window as well, a tiny bit longer"): a stack that ended stays this long (ms), to be read; nothing in it can be
 *  clicked, it counts as no live stack (runningRowOf, liveKeyed, waitingActors), and a new stack takes its place at once. */
export const STAY = 1500;
let ended = null, endTimer = null;   // the stack that ended: { st, msgId, ended: true }
const clearEnded = () => { ended = null; if (endTimer) clearTimeout(endTimer); endTimer = null; };
/** Take a stack out of the live ones; one that resolved (not cancelled) stays a moment, unless another is live. */
function retire(id, st = null) {
  const was = active.get(id);
  active.delete(id);
  if (ended?.st?.id === id) { if (st?.done) ended.st = st; return; }
  if (!was || !st?.done || st.cancelled || active.size) return;
  clearEnded();
  ended = { st, msgId: was.msgId, ended: true };
  endTimer = setTimeout(() => { clearEnded(); renderStackPanel(); }, STAY);
  endTimer?.unref?.();
}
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

const kindRank = KR;

/** Pure: verifies a proposed order (first to resolve first) never places a Trigger ahead of an Interrupt. */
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

/** Pure: the auto-skip clock: plain numbers in the header (v0.0.638, idea A, default 8); a click pauses it (the GM or one who answers a row). */
export function stackClockHtml(st, { mayPause = false, now = Date.now() } = {}) {
  if (!st?.deadline && !st?.paused) return "";
  const left = st.paused ? (st.left ?? 0) : (st.deadline || 0) - now;
  const dl = st.paused ? "" : ` data-deadline="${Number(st.deadline)}"`;
  const inner = `<span class="rx-left">${stackClockText(left)}</span>${st.paused ? " paused" : ""}`;
  if (mayPause) {
    return `<button type="button" class="st-tm${st.paused ? " paused" : ""}" data-st-act="pause" data-st-id="${esc(st.id)}"${dl} aria-label="${st.paused ? "Paused: click to resume" : "Auto-skip: click to pause"}">${inner}</button>`;
  }
  return `<span class="st-tm${st.paused ? " paused" : ""}"${dl}>${inner}</span>`;
}

/** Pure (v0.0.638): the rows in the order the list shows them: the used ones in the order they resolve (numbered), then the ones still
 *  deciding (Interrupts first, then the turn order), then the passed and skipped ones (dimmed, no number). */
export function listRows(rows = []) {
  const used = stackOrder(rows);
  const rest = state => rows.filter(r => state(r.state)).sort((x, y) => (kindRank(x) - kindRank(y)) || ((x.turn ?? 999) - (y.turn ?? 999)) || (x.i - y.i));
  return [...used, ...rest(s => s === "wait"), ...rest(s => s !== "wait" && s !== "use")];
}
/** Kept for older callers: the list's rows (v0.0.638: no longer last in, first out). */
export const lifoSlabs = listRows;

/** v0.0.995: one of several creatures by name; one whose name this user's token view hides is "Creature" and its place in the list. */
const nameFor = (t, n) => { let d = null; try { d = globalThis.fromUuidSync?.(t.targetUuid ?? t.uuid) ?? null; } catch (e) { d = null; } return d && !tokenNameShown(d) ? `Creature ${n + 1}` : esc(t.targetName ?? t.name); };
/** Pure (v0.0.638): the event as one line of text ("Grave Wisp goes Down", "Orc Warrior moves 4 sq.", "Orc Warrior → Sylwen: 8 [V] held"). */
export function eventText(st) {
  const b = st?.base ?? {}, who = b.face?.name ? esc(b.face.name) : "", tgt = b.target?.name ? esc(b.target.name) : "";
  if (b.kind === "move") return `${who} moves ${Number(b.squares) || 0} sq.`;
  if (b.kind === "stand") return `${who} stands up`;
  if (b.kind === "markdown") return `${who} goes Down`;
  if (b.kind === "turnend") return `${who} ends their turn`;
  if (b.kind === "turnstart") return `${who} starts their turn`;
  if (b.kind === "landed" && b.targets) return landedWords(b.targets.map((t, n) => ({ ...t, name: nameFor(t, n) })));   // v0.1.9
  if (b.kind === "landed") return b.label === "Down" ? `${tgt || who} goes Down` : `${tgt || who} takes ${formatHeldDamage(`${b.dealt ?? 0} [V]`)}`;
  if (b.kind === "against") return `${who} strikes ${tgt}`;
  if (st?.hold && b.targets) return `${who} &rarr; ${b.targets.map((t, n) => `${nameFor(t, n)} ${t.held}`).join(", ")} held`;   // v0.0.995
  if (st?.hold && b.held) return `${who}${tgt ? ` &rarr; ${tgt}` : ""}: ${formatHeldDamage(`${b.held} [V]`)} held`;
  return `${who}${tgt ? ` &rarr; ${tgt}` : ""}${b.label ? `: ${esc(b.label)}` : ""}`;
}

/** Pure (v0.0.638): a resolved row's result, in a few words. */
export function rowResult(r) {
  const o = r?.out ?? {};
  if (r?.result === "skipped") return "skipped";
  if (o.spent) return "spent";
  if (r?.result === "failed") return "not used";
  const parts = [];
  if (o.tier) parts.push(`Tier ${o.tier}${o.crit ? " Crit" : ""}`);
  if (o.blocked > 0) parts.push(`-${o.blocked}`);
  if (o.down) parts.push("Down");
  return parts.join(", ") || (r?.result === "done" ? "done" : "");
}

const faceHtml = r => `<span class="st-face${Number(r.disp) < 0 ? " foe" : Number(r.disp) > 0 ? " ally" : ""}" aria-hidden="true">${r.img ? picHtml(r.img, { framed: true }) : esc(r.ini ?? "")}</span>`;

/** Pure (v0.0.638): one row, one line: [grip] [number] face, the Reaction, its cost and its creature, its state or its buttons. */
function rowHtml(st, r, { num = 0, kid = false, isGM = false, userId = "", canDrag = false, next = false } = {}) {
  const mayAnswer = isGM || (!!userId && r.answerer === userId);
  const isRun = r.result === "run";
  let ctl = "";
  if (r.state === "wait") {
    // v0.0.995: a Reaction for one of several creatures: a button each
    ctl = mayAnswer && r.opts
      ? `${r.opts.map((o, n) => (o.why ? "" : `<button type="button" class="st-b rx" data-st-act="use" data-st-id="${esc(st.id)}" data-st-row="${r.i}" data-st-pick="${n}" >${nameFor(o, n)}</button>`)).join("")}<button type="button" class="st-b" data-st-act="pass" data-st-id="${esc(st.id)}" data-st-row="${r.i}">Pass</button>`
      : mayAnswer
      ? `<button type="button" class="st-b rx" data-st-act="use" data-st-id="${esc(st.id)}" data-st-row="${r.i}">Use</button><button type="button" class="st-b" data-st-act="pass" data-st-id="${esc(st.id)}" data-st-row="${r.i}">Pass</button>`
      : '<span class="st-mute">deciding&hellip;</span>';
  } else if (r.state === "use") {
    if (isRun) ctl = r.waitLand ? "" : '<span class="st-now">Resolving</span>';
    else if (r.result) ctl = `<span class="st-mute">${esc(rowResult(r))}</span>`;
    else if (st.resolving && next) ctl = '<span class="st-faint">Next</span>';
    else if (!st.resolving) ctl = '<span class="st-ok">Used</span>';
  } else ctl = `<span class="st-mute">${r.state === "skip" ? "Skipped" : "Passed"}</span>`;
  const cls = ["st-row", r.state === "wait" && r.opts && mayAnswer ? "many" : "", isRun ? "run" : "", kid ? "kid" : "", r.state !== "use" && r.state !== "wait" ? "passed" : "", r.state === "wait" ? "wait" : ""].filter(Boolean).join(" ");
  const grip = canDrag ? `<span class="st-grip" aria-label="Drag to change the order">&#8942;&#8942;</span>` : "";
  const n = num ? `<span class="st-num">${num}</span>` : (kid ? "" : '<span class="st-num"></span>');
  const tgt = r.targetName && r.targetName !== r.name ? ` &rarr; ${esc(r.targetName)}` : "";
  return `<div class="${cls}"${canDrag ? ' draggable="true" data-st-drag="1"' : ""} data-st-id="${esc(st.id)}" data-st-row="${r.i}" data-rx-hover="${r.i}" data-actor="${esc(r.actorUuid ?? "")}">${grip}${n}${faceHtml(r)}<span class="st-nm"><button type="button" class="st-name" data-st-act="open" data-st-id="${esc(st.id)}" data-st-row="${r.i}">${esc(r.itemName)}</button> <span class="st-cost">${Number(r.ap) || 0}R</span> <span class="st-who">${esc(r.name)}${tgt}</span></span><span class="st-ctl">${ctl}</span></div>`;
}

/** Pure (v0.0.638): the moments a row brought (an Interrupt on its Strike): live ones with their rows, resolved ones as lines. */
function kidsHtml(st, r, kids, opts) {
  const out = [];
  for (const k of r.kids ?? []) out.push(`<div class="st-row kid done"><span class="st-face blank" aria-hidden="true"></span><span class="st-nm"><b>${esc(k.itemName)}</b> <span>${esc(k.name)}</span></span><span class="st-ctl"><span class="st-mute">${esc(rowResult(k))}</span></span></div>`);
  for (const c of kids.filter(m => m.st.parent?.id === st.id && m.st.parent?.row === r.i)) {
    const b = c.st.base ?? {};
    if (c.st.hold && b.targets) out.push(`<div class="st-held">${b.targets.map((t, n) => `${nameFor(t, n)} ${t.held}`).join(", ")} held</div>`);
    else if (c.st.hold && b.held) out.push(`<div class="st-held">${esc(b.target?.name ?? "")} would take ${formatHeldDamage(`${b.held} [V]`)}</div>`);
    for (const x of listRows(c.st.rows ?? [])) out.push(rowHtml(c.st, x, { ...opts, kid: true, canDrag: false }));
    const used = stackOrder(c.st.rows ?? []).length;
    if (opts.isGM && !c.st.resolving) {
      const waiting = (c.st.rows ?? []).some(x => x.state === "wait");
      const btn = waiting ? `<button type="button" class="st-b" data-st-act="skipAll" data-st-id="${esc(c.st.id)}">Skip the rest</button>` : c.st.ready && used > 1 ? `<button type="button" class="st-b pri" data-st-act="resolve" data-st-id="${esc(c.st.id)}">Begin</button>` : "";
      if (btn) out.push(`<div class="st-held st-kidft">${btn}</div>`);
    }
  }
  return out.join("");
}

/**
 * Pure: renders the live Reaction stack (v0.0.638, Lucas 2026-12-03, idea A "the order list"): per event, a header (Reactions, the event, the
 * clock, and since v0.0.998 (mockup compact-reactions, A: no footer) the GM's buttons), one line per Reaction (numbered 1, 2, 3 from the first to resolve; the GM's grips once everyone answered), an Interrupt under the row
 * it answers; the GM's buttons are Skip the rest / Cancel / Resolve; while resolving, Skip.
 * opts: { userId, isGM, now }
 */
export function stackPanelHtml(moments = [], { userId = "", isGM = false, now = Date.now() } = {}) {
  const live = moments.filter(m => m?.st && (!m.st.done || m.ended));
  if (!live.length) return "";
  const ids = new Set(live.map(m => m.st.id));
  const tops = live.filter(m => !(m.st.parent?.id && ids.has(m.st.parent.id)));
  const kids = live.filter(m => m.st.parent?.id && ids.has(m.st.parent.id));
  const blocks = tops.map(({ st, msgId, ended: over }, n) => {
    const rows = st.rows ?? [], list = listRows(rows), order = stackOrder(rows), nums = new Map(order.map((r, k) => [r.i, k + 1]));
    const waiting = rows.filter(r => r.state === "wait").length;
    const mayPause = isGM || (!!userId && rows.some(r => r.answerer === userId));
    const clock = over ? "" : stackClockHtml(st, { mayPause, now });
    const at = order.findIndex(r => r.result === "run");
    const nextI = st.resolving ? order.find(r => !r.result)?.i : undefined;
    const canDrag = isGM && !waiting && order.length > 1 && !st.resolving;
    const opts = { isGM, userId };
    const body = list.map(r => rowHtml(st, r, { ...opts, num: nums.get(r.i) ?? 0, canDrag: canDrag && r.state === "use", next: r.i === nextI }) + kidsHtml(st, r, kids, opts)).join("");
    let note = "", btns = "";
    if (over) note = "Done";
    else if (st.resolving) {
      const cur = order[at], kidLive = kids.some(c => c.st.parent?.id === st.id && !c.st.done);
      note = `Resolving ${Math.max(1, at + 1)} of ${order.length}${kidLive ? ": waits on the Interrupt" : ""}`;   // v0.0.969 (Lucas: "Its damage next" stayed after Judge resolved): nothing about the damage, only Continue
      // the GM's Skip passes the row being resolved; once it ran and only waits on its damage, the same button reads Continue
      if (isGM) btns = `<button type="button" class="st-b" data-st-act="skipRun" data-st-id="${esc(st.id)}">${cur?.waitLand && !kidLive ? "Continue" : "Skip"}</button>`;
    } else if (waiting) {
      if (isGM) btns = `<button type="button" class="st-b" data-st-act="skipAll" data-st-id="${esc(st.id)}">Skip the rest</button><button type="button" class="st-b quiet" data-st-act="cancel" data-st-id="${esc(st.id)}">Cancel</button>`;
    } else {
      note = order.length > 1 ? "1 resolves first" : "";
      if (isGM) btns = `<button type="button" class="st-b quiet" data-st-act="cancel" data-st-id="${esc(st.id)}">Cancel</button>${st.ready && order.length > 1 ? `<button type="button" class="st-b pri" data-st-act="resolve" data-st-id="${esc(st.id)}">Begin</button>` : ""}`;
    }
    return `<div class="st-moment${over ? " ended" : ""}" data-st-id="${esc(st.id)}" data-msg-id="${esc(msgId ?? "")}">
      <div class="st-head${n ? " st-head2" : ""}" data-st-id="${esc(st.id)}" data-rx-hover="base"><b class="st-ttl">Reactions</b><span class="st-ev">${eventText(st)}</span>${clock}${over ? "" : backBtnHtml(st)}${note ? `<span class="st-note">${note}</span>` : ""}${btns ? `<span class="st-hb">${btns}</span>` : ""}</div>
      ${body}
    </div>`;
  }).join("");
  return `<div class="twod12-ui st-panel" role="region" aria-label="Reactions">${blocks}</div>`;
}


/** v0.0.638: the row being resolved whose creature is this one, in any live stack this client shows ({ id, row, host }), or null. */
export function runningRowOf(actorUuid) {
  for (const { st } of active.values()) {
    const r = (st?.rows ?? []).find(x => x.result === "run" && x.actorUuid === actorUuid);
    if (r && !st.done) return { id: st.id, row: r.i, host: st.host ?? "" };
  }
  return null;
}
/** v0.0.638: the live, unresolved stack of an event (its key), as this client shows it ({ id, host }), or null. */
export function liveKeyed(key) {
  if (!key) return null;
  for (const { st } of active.values()) if (keyParts(st?.key).includes(key) && !st.done && !st.resolving) return { id: st.id, host: st.host ?? "" };
  return null;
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
/** Pure: default right/bottom offsets for the Reaction Stack so it tracks the sidebar edge and sits above the HUD and floating Turn Dock. */
export function defaultStackAnchor({ W = 1920, H = 1080, sidebarLeft = null, hudTop = null, dockTop = null } = {}) {
  const rightEdge = Number.isFinite(sidebarLeft) && sidebarLeft > W * 0.5 ? sidebarLeft : W;
  const right = Math.max(12, Math.round(W - rightEdge + 8));
  const tops = [hudTop, dockTop].filter(v => Number.isFinite(v) && v > 0);
  const floor = tops.length ? Math.min(...tops) : H - 182;
  const bottom = Math.max(12, Math.round(H - floor + 8));
  return { right, bottom };
}
/** The saved place (none: the default, at the right above the HUD and floating Turn Dock). */
function placeHost(host) {
  const p = savedPos();
  if (!p) {
    host.classList.remove("moved");
    host.style.left = "";
    host.style.top = "";
    host.style.maxHeight = "";
    try {
      const W = window.innerWidth, H = window.innerHeight;
      const sbParts = [document.getElementById("sidebar"), document.getElementById("sidebar-tabs"), document.getElementById("sidebar-content")].filter(Boolean);
      const sbLefts = sbParts.map(x => x.getBoundingClientRect?.()).filter(r => r && r.width > 0 && r.left > W * 0.5).map(r => r.left);
      const sidebarLeft = sbLefts.length ? Math.min(...sbLefts) : W;
      const hud = document.querySelector(".twod12-hud:not([hidden])");
      const hr = hud?.getBoundingClientRect?.();
      const hudTop = hudTopAt(hr, sidebarLeft - 348, sidebarLeft);   // v0.0.990: above the glance at the turn order too
      const dock = document.querySelector("#twod12-dock.floating:not([hidden])");
      const dr = dock && getComputedStyle(dock).display !== "none" ? dock.getBoundingClientRect?.() : null;
      const dockTop = dr && dr.width > 0 && dr.height > 0 ? dr.top : null;
      const { right, bottom } = defaultStackAnchor({ W, H, sidebarLeft, hudTop, dockTop });
      host.style.right = `${right}px`;
      host.style.bottom = `${bottom}px`;
    } catch (e) { /* headless */ }
    return;
  }
  const r = host.getBoundingClientRect();
  const c = clampStackPos({ left: p.left, top: p.top, w: r.width || 340, h: r.height || 120, W: window.innerWidth, H: window.innerHeight });
  host.classList.add("moved");
  freeCorner(host, c.top);
  host.style.left = `${c.left}px`;
  host.style.top = `${c.top}px`;
}
/** v0.1.25: a dragged window stands from its top: with the style sheet's bottom left on, its box reached down over the map and the HUD, unseen, and took their clicks. */
function freeCorner(host, top) {
  host.style.right = host.style.bottom = "auto";
  host.style.maxHeight = `${Math.max(120, window.innerHeight - top - 8)}px`;
}
function bindDrag(host) {
  const head = host.querySelector(".st-head");
  if (!head) return;
  head.addEventListener("dblclick", async ev => { if (ev.target.closest?.(".st-hb")) return; ev.preventDefault(); await savePos(null); placeHost(host); });
  head.addEventListener("pointerdown", ev => {
    if (ev.button !== 0 || ev.target.closest?.(".st-hb")) return;   // v0.0.998: the GM's buttons stand in the title bar
    const r = host.getBoundingClientRect(), dx = ev.clientX - r.left, dy = ev.clientY - r.top;
    let moved = false;
    const move = e => {
      const c = clampStackPos({ left: e.clientX - dx, top: e.clientY - dy, w: r.width, h: r.height, W: window.innerWidth, H: window.innerHeight });
      if (!moved && Math.hypot(e.clientX - ev.clientX, e.clientY - ev.clientY) < 3) return;
      moved = true;
      host.classList.add("moved");
      freeCorner(host, c.top);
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
    const dragRows = () => [...box.querySelectorAll('.st-row[data-st-drag="1"]')];
    if (dragRows().length < 2) continue;
    const ids = () => dragRows().map(s => Number(s.dataset.stRow));
    const rowOf = s => st.rows?.find?.(r => r.i === Number(s?.dataset?.stRow)) ?? null;
    // v0.0.638: the numbers follow the drag (1 resolves first)
    const renumber = () => dragRows().forEach((s, k) => { const n = s.querySelector(".st-num"); if (n) n.textContent = String(k + 1); });
    let dragged = null, start = "", snapshot = [], anchor = null;
    for (const s of dragRows()) {
      s.addEventListener("dragstart", e => {
        e.stopPropagation();
        dragged = s;
        snapshot = dragRows();
        anchor = snapshot[snapshot.length - 1]?.nextSibling ?? null;
        start = ids().join(",");
        s.classList.add("st-drag");
        try { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", "twod12-stack"); } catch (x) { /* */ }
      });
      s.addEventListener("dragend", e => {
        e.stopPropagation();
        s.classList.remove("st-drag");
        const now = ids();
        dragged = null;
        try { O.previewOrder(st.id, null); } catch (x) { /* no canvas */ }
        if (!validStackOrder(st.rows, now)) {
          for (const node of snapshot) box.insertBefore(node, anchor);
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
      const over = e.target.closest?.('.st-row[data-st-drag="1"]');
      if (!over || over === dragged) return;
      if (kindRank(rowOf(dragged)) !== kindRank(rowOf(over))) return;   // a drag never crosses the line between Interrupts and Triggers
      const r = over.getBoundingClientRect(), after = e.clientY > r.top + r.height / 2;
      box.insertBefore(dragged, after ? over.nextSibling : over);
      renumber();
      try { O.previewOrder(st.id, ids()); } catch (x) { /* no canvas */ }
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
      await handlers.answer?.(entry.st, act, Number.isFinite(rowIdx) ? rowIdx : -1, btn.dataset.stPick !== undefined ? { pick: Number(btn.dataset.stPick) } : {});
      if (btn.isConnected) btn.disabled = false;   // v0.1.27: a taken answer draws the panel anew; one that wasn't taken can be pressed again
    });
  });

  host.querySelectorAll("[data-rx-hover]").forEach(el => {
    const id = el.dataset.stId;
    const row = el.dataset.rxHover === "base" ? "base" : Number(el.dataset.rxHover);
    el.addEventListener("mouseenter", () => { try { O.setHover(id, row); } catch (e) { /* no canvas */ } });
    el.addEventListener("mouseleave", () => { try { O.setHover(null); } catch (e) { /* no canvas */ } });
  });
}

const seenMoments = new Set();
let lastRunKey = "";
export function renderStackPanel() {
  if (typeof document === "undefined") return;
  const host = ensureHost();
  if (!host) return;
  if (active.size) clearEnded();
  const list = ended ? [ended] : [...active.values()];
  const html = stackPanelHtml(list, {
    userId: globalThis.game?.user?.id ?? "",
    isGM: !!globalThis.game?.user?.isGM
  });
  host.innerHTML = html;
  host.hidden = !html;
  if (html) {
    const liveIds = new Set(list.map(x => x.st?.id).filter(Boolean));
    for (const id of [...seenMoments]) if (!liveIds.has(id)) seenMoments.delete(id);
    for (const m of host.querySelectorAll(".st-moment[data-st-id]")) {
      const id = m.dataset.stId;
      if (id && !seenMoments.has(id)) { seenMoments.add(id); m.classList.add("st-in"); }
    }
    const runRow = host.querySelector(".st-row.run");
    const runKey = runRow ? `${runRow.closest(".st-moment")?.dataset.stId ?? ""}:${runRow.dataset.stRow ?? ""}` : "";
    if (runKey && runKey !== lastRunKey) {
      runRow.classList.add("st-step");
      import("./rollaudio.mjs").then(m => m.playRollCue("rxStep")).catch(() => {});
    }
    lastRunKey = runKey;
    bindPanel(host);
    placeHost(host);
  } else {
    seenMoments.clear();
    lastRunKey = "";
  }
  // v0.0.641 (Lucas: "The canvas is showing \"Judge?\" and \"Mark fell..\" together"): who has a Reaction waiting here (mark.mjs hides its sign)
  try { globalThis.Hooks?.callAll?.("twod12StackWaiting", waitingActors(list)); } catch (e) { /* no hooks */ }
}
/** v0.0.641: pure: the creatures with a Reaction still waiting for its answer in a live stack. */
export function waitingActors(list = [...active.values()]) {
  const out = new Set();
  for (const { st } of list) if (st && !st.done) for (const r of st.rows ?? []) if (r.state === "wait") out.add(r.actorUuid);
  return out;
}

/** Syncs a moment state into (or out of) the live Stack Panel. */
export function syncStackPanel(st, msgId = "") {
  if (!st?.id) return;
  if (st.done || st.cancelled) retire(st.id, st);
  else active.set(st.id, { st, msgId });
  renderStackPanel();
}

/** `st`: the stack as it ended (moment.mjs), so its last results show; none: it goes at once. */
export function dropStackMoment(id, st = null) {
  if (!id || !active.has(id)) return;
  retire(id, st);
  renderStackPanel();
}

export function registerStackPanel(h) {
  handlers = h;
  if (typeof Hooks === "undefined") return;
  // v0.0.597: where this client dragged the window ({}: the default place; a double-click on its title bar goes back to it)
  try { if (!globalThis.game?.settings?.settings?.has?.("twod12.stackPos")) game.settings.register("twod12", "stackPos", { scope: "client", config: false, type: Object, default: {} }); } catch (e) { console.warn("twod12 | stack position", e); }
  Hooks.on("canvasReady", () => {
    active.clear(); clearEnded();
    for (const m of globalThis.game?.messages?.contents?.slice(-30) ?? []) {
      const st = m.getFlag?.("twod12", "rx");
      if (st?.v === 2 && !st.done) active.set(st.id, { st, msgId: m.id });
    }
    renderStackPanel();
  });
  // v0.1.25: the sidebar folds or opens while Reactions wait: the HUD and its glance move, and the window goes with them (as the Turn dock does)
  for (const h of ["collapseSidebar", "changeSidebarTab"]) Hooks.on(h, () => { for (const ms of [450, 1200]) setTimeout(() => { const host = document.getElementById(PANEL_ID); if (host && !host.hidden && !savedPos()) placeHost(host); }, ms)?.unref?.(); });
  Hooks.on("deleteChatMessage", m => {
    const st = m?.getFlag?.("twod12", "rx");
    if (st?.id) dropStackMoment(st.id);
  });
}
