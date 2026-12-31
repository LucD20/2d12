// v0.0.362 (Lucas, 2026-11-11: mockup foundry/mockups/turn-breakdown.html, layout A): the Turn Breakdown as a dock at the bottom of the chat.
// It shows the current turn: the AP regained, the Guard of the unused AP, every Action, movement (live while it goes on) and Reaction of the
// turn with the AP pips, the Effects that tick down when this turn ends, and every Effect on the creature (with its rounds left, Guard
// included). Folded by default; each client unfolds it (a client setting); the "Turn" button that replaces Export Chat Log shows or hides it
// (Export Chat Log moves to the Journal tab). The AP tickers, the unused AP line and the duration lines are no longer chat messages: one line
// "End of X's Turn" is posted when a turn ends (it unfolds into that turn's breakdown). Past turns: the Encounter Log.
// v0.0.595 (Lucas, playtest 19: "It should be a 'X Turn' tracker now"; mockup foundry/mockups/turn-tracker, design C corrected, T1 to T7): the dock
// is "Kaela's Turn": the first line says what the turn started with and why (the AP regained at the end of the last turn, less what she paid
// since), Quickened is a line of its own, every Action and Reaction of the turn with what it cost and the turn's pips after it (always the
// turn's full AP: 4, a Minion 3, one more per Quickened; an AP gone before the turn or spent in it is faded, the one spent on that line ringed),
// other creatures' Reactions in their place, muted. The End of Turn line folds to "3 of 4 AP spent · 1 lost" and ends "Regained 4 AP for the
// next turn". Gone: "Turn start +0", the Reaction Point's diamond, the unused AP's Guard rows and the "apMax" flag.
import { eotWord, roundsSaid } from "./fxrules.mjs";   // v0.1.21
import { esc, perFrame } from "./util.mjs";
import { ICON } from "./ticker.mjs";
import { chatEdges, alignTimeBars } from "./chatedges.mjs";   // v0.1.61
import { hudTopAt } from "./hudtop.mjs";
import { TWOD12 } from "./config.mjs";
import { orderName } from "./sitnames.mjs";
import { maskEl } from "./namemask.mjs";   // v0.0.996
import { turnAt, turnAtPrior } from "./places.mjs";   // v0.1.21: the turn, whatever its index in the order now
const F = "twod12";
const num = v => Number(v) || 0;

/** Pure: the turn's key, as the Turn Log lines carry it ("round:turn"). */
export const turnKey = combat => `${combat?.round ?? 0}:${turnAt(combat) ?? 0}`;

/** Pure: an effect's rounds left as a short badge: "2 rd", "EoT", or "" (until removed). */
export function roundsLeft(fl) {
  const d = fl?.duration;
  if (eotWord(d?.until)) return eotWord(d.until);
  if (d?.until === "fading") return "Fading";   // v0.0.601
  if (d?.until === "rounds") { const r = num(fl.remaining ?? d.rounds); return r >= 60 ? roundsSaid(r) : r > 0 ? `${r} rd` : ""; }
  if (d?.until === "sleep") return "Sleep";
  return "";
}

/** Pure: the rows of "On <creature>": every Effect it has (given this turn too), then its Guard. effects: [{ name, flags, disabled }]; system: { guard }. */
export function onRows(effects, system = {}) {
  // v0.0.614 (Lucas, fx-guard-effects: "the effect on the dock should have the number of guard left of that effect, just like Vulnerable has a
  // number"): a Guard Effect's Guard left, else a valued effect's value, after its name (as the HUD's pill: hud.mjs num)
  const word = e => {
    const name = String(e.name ?? ""), g = Math.trunc(num(e.flags?.guardLeft)), v = Math.trunc(num(e.flags?.value)), n = g > 0 ? g : v > 0 ? v : 0;
    return n && !/\s\d+$/.test(name.replace(/\s*\([^)]*\)\s*$/, "")) ? `${name} ${n}` : name;
  };
  const rows = (effects ?? []).filter(e => !e.disabled).map(e => ({ name: word(e), badge: roundsLeft(e.flags) }));
  if (num(system.guard) > 0) rows.push({ name: `Guard ${num(system.guard)}`, badge: "", guard: true });
  return rows;
}

/** Pure: what a line cost: its AP, plus what the AP only for [Divine] Reactions paid (Tireless Vigil). */
const costOf = l => num(l?.s) + Math.max(0, num(l?.rb) - num(l?.ra));
const GAIN = new Set(["start", "regain"]);

/**
 * Pure: a turn's Turn Log cut in its parts: the regain that began it (the end of the last turn, or the encounter's start), what was paid
 * between the turns (pre), the turn's start (start: its Quickened) and the turn's own lines (turn).
 */
export function turnParts(lines) {
  const all = [...(lines ?? [])];
  const regain = all[0]?.k === "regain" ? all[0] : null;
  const rest = regain ? all.slice(1) : all;
  let si = -1; for (let i = rest.length - 1; i >= 0; i--) if (rest[i]?.k === "start") { si = i; break; }
  if (si < 0) return { regain, pre: rest.filter(l => !GAIN.has(l.k)), start: null, turn: [] };
  return { regain, pre: rest.slice(0, si).filter(l => !GAIN.has(l.k)), start: rest[si], turn: rest.slice(si + 1).filter(l => !GAIN.has(l.k)) };
}

/** Pure: the first line's reason ("4 regained at the end of round 1; Overwatch (1R) in Orc Warrior's turn"). who: the creature's name. */
export function startReason({ regain, pre }, who = "") {
  const out = [];
  if (regain?.enc) out.push(`${num(regain.a)} at the start of the encounter`);
  else if (regain) out.push(`${num(regain.a)} regained at the end of ${regain.rd ? `round ${regain.rd}` : "its last turn"}${num(regain.sl) ? ` (Slowed ${num(regain.sl)})` : ""}`);
  for (const l of pre ?? []) {
    const where = l.tn && l.tn !== who ? ` in ${l.tn}'s turn` : "";
    if (l.k === "lose") out.push(l.rg ? `${l.n} took ${costOf(l)} of them` : `${l.n} took ${costOf(l)} AP${where}`);
    else if (l.k === "react") out.push(`${l.n} (${costOf(l)}R)${where}`);
    else if (l.k === "move" && !costOf(l)) continue;
    else out.push(`${l.n} (${costOf(l)} AP)${where}`);
  }
  return out.join("; ");
}

/** Pure: the AP of a pip row: n pips, the first `on` filled, the next `sp` ringed (spent on that line), the rest faded. */
export function pipRow(n, on, sp = 0) {
  const out = [];
  for (let i = 0; i < Math.max(0, num(n)); i++) out.push(i < num(on) ? '<i class="on"></i>' : (i < num(on) + num(sp) ? '<i class="sp"></i>' : "<i></i>"));
  return `<span class="tt-pips">${out.join("")}</span>`;
}

/** Pure: the End of Turn line's lines: the turn's log the regain kept (endLog, when it names this turn: apTurn), else the Turn Log as it is. */
export function endLines(endLog, apTurn, turnLog, ap) {
  if (endLog?.key && endLog.key === apTurn) return { lines: endLog.lines ?? [], regain: endLog.regain ?? null, ap: endLog.regain ? num(endLog.regain.b) : num(ap) };
  return { lines: turnLog ?? [], regain: null, ap: num(ap) };
}

/**
 * Pure: the tracker's model. lines: the creature's Turn Log (turnParts); reacts: other creatures' lines in this turn ([{ who, line }]);
 * live: a movement under way { sq, of } or null; ticks: [{ name, on, step: "tick" | "end", rem }]; on: onRows(); ap: its AP now;
 * base: the AP a turn regains at most (4, a Minion 3); regain: for an ended turn, the regain that closed it (its "Regained N AP" line).
 */
export function dockModel({ who = "", round = 0, lines = [], reacts = [], live = null, ticks = [], on = [], ap = null, base = TWOD12.apPerTurn, regain = null }) {
  const parts = turnParts(lines);
  const { start } = parts;
  const q = start ? (start.q !== undefined ? num(start.q) : Math.max(0, num(start.a) - num(start.b))) : 0;
  const started = start ? num(start.b) : (parts.pre.at(-1)?.a ?? parts.regain?.a ?? num(ap));
  const full0 = num(start?.full ?? parts.regain?.full) || num(base) || TWOD12.apPerTurn;
  const rows = [];
  for (const l of parts.turn) {
    const moving = l.k === "move" && l.live;
    let name = String(l.n ?? "");
    if (l.k === "move" && moving && live) name += ` ${Math.round(num(live.sq) * 100) / 100}${num(live.of) ? ` of ${num(live.of)}` : ""} sq`;
    else if (l.k === "move" && (l.sq ?? null) !== null) name += ` ${l.sq} sq`;
    rows.push({ kind: l.k, name, cost: costOf(l), react: l.k === "react", live: moving, on: num(l.a), sp: num(l.s), t: l.t });
  }
  // T4: other creatures' Reactions in their place among the turn's lines (by when they happened), muted, costing her nothing
  for (const { who: w, line } of reacts ?? []) {
    const row = { kind: "react", name: `${w}: ${line.n}`, cost: costOf(line), other: true, t: line.t };
    const at = line.t === undefined ? -1 : rows.findIndex(r => r.t !== undefined && r.t > line.t);
    if (at < 0) rows.push(row); else rows.splice(at, 0, row);
  }
  const high = Math.max(0, ...rows.filter(r => !r.other).map(r => r.on + r.sp));
  const full = Math.max(full0 + q, started + q, high, num(ap));
  const spent = rows.filter(r => !r.other).reduce((n, r) => n + r.cost, 0);
  return { who, round, full, ap: ap === null || ap === undefined ? null : num(ap), started, q, gained: start ? Math.max(0, num(start.a) - num(start.b)) : 0,
    why: startReason(parts, who), rows, ticks: ticks ?? [], on: on ?? [], spent, lost: num(ap),
    regained: regain ? { n: num(regain.a), sl: num(regain.sl) } : null };
}

// v0.0.601 (Chapter 2, Fading): a Fading condition's count lowers its value: "Fading 2 → 1", "now 1"
const tickBadge = t => (t.step === "end" ? `<span class="tt-bd end">${t.done ? "ended" : "ends"}</span>` : t.fading ? `<span class="tt-bd">${t.done ? `now ${t.rem}` : `Fading ${t.rem + 1} → ${t.rem}`}</span>` : `<span class="tt-bd">${t.done ? `${t.rem} rd left` : `${t.rem + 1} → ${t.rem} rd`}</span>`);
const shield = '<i class="fa-solid fa-shield-halved"></i>';
const possessive = n => `${n}'s`;

/** Pure: the body (the turn's lines, the end of the turn, the creature's Effects; after an ended turn, the AP regained). done: the turn has ended. */
export function bodyHtml(m, { done = false } = {}) {
  const first = `<div class="tt-r tt-first"><span class="tt-ic ap">${ICON.start}</span><span class="tt-nm">Started with ${m.started} AP${m.why ? `<small>${esc(m.why)}</small>` : ""}</span>${pipRow(m.full, m.started)}</div>`;
  const quick = m.q ? `<div class="tt-r"><span class="tt-ic ap">${ICON.start}</span><span class="tt-nm">Quickened ${m.q}, +${m.gained}</span>${pipRow(m.full, m.started + m.gained)}</div>` : "";
  const row = r => {
    if (r.other) return `<div class="tt-r tt-oth"><span class="tt-ic rx">${ICON.react}</span><span class="tt-nm">${esc(r.name)} <span class="tt-on">(their ${r.cost}R)</span></span><span></span></div>`;
    const live = r.live && !done;
    const cls = r.kind === "move" ? "mv" : (r.react ? "rx" : "ap");
    const cost = r.cost || r.kind !== "move" ? ` <span class="tt-cst">−${r.cost}${r.react ? "R" : ""}</span>` : "";
    return `<div class="tt-r${live ? " now" : ""}"><span class="tt-ic ${cls}">${ICON[r.kind] ?? ICON.act}</span><span class="tt-nm">${esc(r.name)}${cost}${live ? '<span class="tt-live" aria-label="Still moving"></span>' : ""}</span>${pipRow(m.full, r.on, r.sp)}</div>`;
  };
  const led = `<div class="tt-led">${first}${quick}${m.rows.map(row).join("")}</div>`;
  const ticks = m.ticks.length ? `<div class="tt-sec">${done ? "When the turn ended" : "At the end of this turn"}</div>${m.ticks.map(t => `<div class="tt-r"><span class="tt-ic">⏳</span><span class="tt-nm">${esc(t.name)}${t.on ? ` <span class="tt-on">on ${esc(t.on)}</span>` : ""}</span>${tickBadge({ ...t, done })}</div>`).join("")}` : "";
  const on = `<div class="tt-sec">On ${esc(m.who)}</div>${m.on.length ? m.on.map(r => `<div class="tt-r"><span class="tt-ic${r.guard ? " gd" : ""}">${r.guard ? shield : "●"}</span><span class="tt-nm${r.guard ? " gd" : ""}">${esc(r.name)}</span><span class="tt-bd">${esc(r.badge ?? "")}</span></div>`).join("") : '<div class="tt-r tt-none">No Effects.</div>'}`;
  const after = done && m.regained ? `<div class="tt-sec">After the turn</div><div class="tt-r"><span class="tt-ic ap">${ICON.start}</span><span class="tt-nm tt-wrap">Regained <b class="tt-apn">${m.regained.n} AP</b> for the next turn${m.regained.sl ? ` <span class="tt-on">(Slowed ${m.regained.sl})</span>` : ""}</span><span></span></div>` : "";
  return `${led}${ticks}${on}${after}`;
}

/** Pure: the dock. open: unfolded on this client. */
export function dockHtml(m, open = false) {
  const ap = m.ap ?? 0;
  return `<div class="twod12 twod12-dock tt${open ? " open" : ""}"><div class="tt-hd" data-twod12-dock="fold"><span class="tt-ttl">${esc(possessive(m.who))} Turn</span><span class="tt-rd">Round ${esc(String(m.round))}</span><span class="tt-sp">${pipRow(m.full, ap)}<span class="tt-sum"><b class="tt-apn">${ap}</b>/${m.full}</span><span class="tt-chev">▲</span></span></div><div class="tt-body">${bodyHtml(m)}</div></div>`;
}

/** Pure: the folded End of Turn line's words (T5): "3 of 4 AP spent · 1 lost". */
export function endSummary(m) {
  return `${m.spent} of ${m.started + m.gained} AP spent${m.lost ? ` · <span class="tt-lost">${m.lost} lost</span>` : ""}`;
}

/** Pure: the chat line posted when a turn ends: one line that unfolds into the turn. */
export function endCardHtml(m) {
  return `<details class="twod12 chat turnend tt"><summary class="tt-hd"><span class="tt-ttl">End of ${esc(possessive(m.who))} Turn</span><span class="tt-sp"><span class="tt-sum">${endSummary(m)}</span><span class="tt-chev">▶</span></span></summary><div class="tt-body">${bodyHtml(m, { done: true })}</div></details>`;
}

/* ------------------------------------------------------------------ reading the world */

/** The Effects that tick or end when this combatant's turn ends (the same rule the durations use: effects.mjs durationStep). */
export function ticksAt(combat, c) {
  if (!combat || !c) return [];
  try {
    return pendingSteps(combat, c, { round: combat.round, turn: combat.turn, combatantId: c.id }).map(x => ({ name: x.name, on: x.on, step: x.step, rem: x.rem, ...(x.fading ? { fading: true } : {}) }));
  } catch (e) { return []; }
}
let stepper = null;   // effects.mjs pendingSteps, set by registerTurnDock (no import cycle)
const pendingSteps = (...a) => (stepper ? stepper(...a) : []);

/** The model for a combatant's turn, read from the world. ticks: given (the end card passes what happened), else what will happen. */
export function modelFor(combat, c, { ticks = null, key = null, round = null, ended = false, nameOf = x => x?.name ?? "" } = {}) {   // key / round: an ended turn's (the end card)
  // nameOf: the dock's, for this user (v0.0.996); an end card is written for everyone, and covered in each chat (namemask.mjs)
  const a = c?.actor;
  key ??= turnKey(combat);
  // v0.0.595: an ended turn reads the log its regain kept (endLog), else the Turn Log as it is (no regain: a swap)
  const end = ended ? endLines(c?.getFlag?.(F, "endLog"), c?.getFlag?.(F, "apTurn"), c?.getFlag?.(F, "turnLog"), c?.getFlag?.(F, "ap")) : null;
  const lines = end ? end.lines : (c?.getFlag?.(F, "turnLog") ?? []);
  const reacts = [];
  for (const o of combat?.combatants ?? []) {
    if (o.id === c?.id || (o.hidden && !game.user?.isGM)) continue;
    for (const l of o.getFlag?.(F, "turnLog") ?? []) if (l.k === "react" && l.at === key) reacts.push({ who: firstName(nameOf(o)), line: l });
  }
  let live = null;
  if (!end && lines.some(l => l.live)) { const L = lines.findLast(l => l.live); const left = num(c.getFlag(F, "freeMove")) + num(c.getFlag(F, "evadeMove")) + num(c.getFlag(F, "moveLeft")); live = { sq: Math.max(0, num(L.g) - left), of: num(L.g) }; }
  const fx = [...(a?.effects ?? [])].map(e => ({ name: e.name, disabled: e.disabled, flags: e.flags?.[F] ?? {} }));
  return dockModel({ who: firstName(nameOf(c)), round: round ?? combat?.round ?? 0, lines, reacts, live, ticks: ticks ?? ticksAt(combat, c), on: onRows(fx, a?.system ?? {}),
    ap: end ? end.ap : (c?.getFlag?.(F, "ap") ?? null), base: num(a?.system?.apPerTurn) || TWOD12.apPerTurn, regain: end?.regain ?? null });
}
const firstName = n => String(n ?? "").replace(/\s*\(.*\)\s*$/, "");

/* ------------------------------------------------------------------ the dock in the chat, the Turn button, Export Chat Log on the Journal tab */
// v0.0.617 (Lucas, checklist v0.0.616: "Leave current turn chat dock on by default"): the Turn button hides the dock for this session only;
// every load starts with it on (it was a client setting, turnDockShown, that stayed off once clicked).
let dockOn = true;
const shown = () => dockOn;
const opened = () => { try { return !!game.settings.get(F, "turnDockOpen"); } catch (e) { return false; } };

/**
 * v0.0.363 (Lucas: "can't click on it"; it floated over the map): the dock is an element of its own (in the body, so no Foundry layer takes its
 * clicks), placed right above the chat's input wherever V14 shows it: in the sidebar's chat tab, or floating at the bottom right (the
 * notifications area, when the sidebar is collapsed or on another tab). In the sidebar the log gets room at its bottom so no message hides under it.
 */
const visible = el => { if (!el?.getBoundingClientRect) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden"; };
// v0.0.937 (Lucas's screenshots on v0.0.935: the sidebar on the Actors tab, the strip floating beside the sidebar's tabs above the HUD while
// the chat's input sat at the bottom right): V14's input is a rich-text editor that Foundry moves between the sidebar, the popout and the
// notifications area and redraws often, so it is no longer looked up by V13's ids alone. Any visible part of it (the editor, its form, a
// roll-mode button) leads to the block around it (inputBlock), and the strip sits above that block wherever it is; it floats only when no
// input is on screen (the chat popped out, an animation). The sidebar collapsed no longer forces the float: the input shows in the
// notifications area then too, and the strip belongs above it.
const INPUT_PARTS = '#chat-message, textarea[name="message"], .chat-form, #chat-form, .chat-input, .chat-controls, [data-action="messageMode"]';
const COLUMNS = "#chat, #chat-notifications, #sidebar, #sidebar-content, #sidebar-tabs, #ui-right, #ui-bottom, .chat-popout, .window-content, body, html";
const CARDS = ".chat-message, .message, [data-message-id]";
const domRead = p => ({ column: !p.matches || p.matches(COLUMNS), card: !!p.querySelector?.(CARDS), top: p.getBoundingClientRect?.().top ?? 0 });
/**
 * Pure (v0.0.937): the chat input's block from one of its parts: the widest ancestor that still sits in the screen's lower part (top at or
 * below a third of H), holds no chat card (the log, the new messages) and is not a column of the interface (the chat's section, the
 * notifications area, the sidebar). read(p) says of an ancestor whether it is a column, whether it holds a card, and its top.
 */
export function inputBlock(el, H, read = domRead) {
  let block = el;
  for (let p = el?.parentElement; p; p = p.parentElement) {
    const r = read(p);
    if (r.column || r.card || !(r.top >= H / 3)) break;
    block = p;
  }
  return block;
}
let lastVia = "none";
function chatInput() {
  const H = window.innerHeight;
  const parts = [...document.querySelectorAll(INPUT_PARTS)].filter(el => visible(el) && !el.closest('.chat-popout, [id^="chat-popout"]') && el.getBoundingClientRect().top >= H / 3);
  // the editor first (one element, inside the block), then a form, then a button
  const part = parts.find(el => el.matches('#chat-message, textarea[name="message"]')) ?? parts.find(el => el.matches("form, .chat-form, .chat-input")) ?? parts[0] ?? null;
  const block = part ? inputBlock(part, H) : null;
  lastVia = part ? `${tag(part)} → ${tag(block)}` : "none";
  return block;
}
const tag = el => (el ? `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}${el.classList?.length ? `.${[...el.classList].join(".")}` : ""}` : "none");
let padded = null, lifted = null;
function padLog(px) {
  const log = px ? (document.querySelector("#sidebar #chat .chat-scroll") ?? document.querySelector("#sidebar .chat-scroll")) : null;
  if (padded && padded !== log) { padded.style.paddingBottom = ""; padded = null; }
  if (log) { log.style.paddingBottom = `${px}px`; padded = log; }
}
// v0.0.810 (Lucas, a screenshot on v0.0.809: "Orc Warrior's Turn" over the Goblin Sneak's Jeer card): with the chat's input floating outside the
// sidebar, the new messages Foundry shows above it are lifted by the dock's height, so the dock never covers them
function notesList(form = null) {
  const box = form ? form.closest("#chat-notifications") : document.getElementById("chat-notifications");
  return box ? [...box.children].find(el => (!form || (el !== form && !el.contains(form))) && el.id !== "twod12-dock" && !el.matches?.(".chat-form, form")) ?? null : null;
}
function liftNotes(form, px) {
  const list = px && form ? notesList(form) : null;
  if (lifted && lifted !== list) { lifted.style.marginBottom = ""; lifted = null; }
  if (list) { list.style.marginBottom = `${px}px`; lifted = list; }
}
/**
 * Pure (Lucas's checklist on v0.0.835, n810-dock-notes: the floating dock at "bottom: 186px" still over the new chat cards): how far the new
 * messages Foundry shows at the bottom right (#chat-notifications) are lifted so they end above the floating dock. notes: their list's box with
 * no lift (left, right, bottom); dock: the dock's box (left, right, top); 0 when they don't share a column or already end above it.
 */
export function noteLift(notes, dock, gap = 6) {
  if (!notes || !dock) return 0;
  if (!(notes.right > dock.left && notes.left < dock.right)) return 0;
  return Math.max(0, Math.ceil(notes.bottom - (dock.top - gap)));
}
let lastLift = 0;
function liftOverFloat(dock) {
  const list = notesList();
  if (lifted && lifted !== list) { lifted.style.marginBottom = ""; lifted = null; }
  if (!list) { lastLift = 0; return; }
  const was = parseFloat(list.style.marginBottom) || 0, r = list.getBoundingClientRect(), box = list.parentElement?.getBoundingClientRect?.() ?? r, d = dock.getBoundingClientRect();
  // an empty list has no width: its column is its box's (#chat-notifications)
  const cols = r.width > 0 ? r : box;
  lastLift = noteLift({ left: cols.left, right: cols.right, bottom: r.bottom + was }, { left: d.left, right: d.right, top: d.top });
  list.style.marginBottom = lastLift ? `${lastLift}px` : "";
  lifted = lastLift ? list : null;
}
/**
 * Pure (v0.0.597, playtest 20: "The X Turn tracker shows only at the end of the turn"): where the dock floats when the chat's input isn't on
 * screen (the sidebar collapsed or on another tab): at the right, beside the sidebar's edge, just above the HUD (or the screen's bottom).
 * W, H: the window; hudTop: the HUD's top (null: none); rightEdge: the sidebar's left edge (W: none).
 */
export function floatBox({ W, H, hudTop = null, rightEdge = null, width = 270 }) {
  const edge = Number.isFinite(rightEdge) && rightEdge > W * 0.5 ? rightEdge : W;
  const w = Math.max(180, Math.min(width, W - 16));
  const left = Math.max(8, Math.round(edge - 8 - w));
  const bottom = Math.max(8, Math.round(H - (Number.isFinite(hudTop) && hudTop > H * 0.4 ? hudTop : H) + 8));
  return { left, width: w, bottom };
}
function floatDock(dock) {
  const W = window.innerWidth, H = window.innerHeight, vr = el => { const r = el?.getBoundingClientRect?.(); return r && r.width > 0 && r.height > 0 ? r : null; };
  const hud = [...document.querySelectorAll(".twod12-hud")].map(vr).filter(Boolean).sort((a, b) => b.bottom - a.bottom)[0] ?? null;
  const side = [document.getElementById("sidebar"), document.getElementById("sidebar-tabs")].map(vr).filter(r => r && r.left > W * 0.5).map(r => r.left);
  const edge = side.length ? Math.min(...side) : W;
  const b = floatBox({ W, H, hudTop: hudTopAt(hud, edge - 278, edge), rightEdge: edge });
  dock.style.display = "";
  dock.style.left = `${b.left}px`;
  dock.style.width = `${b.width}px`;
  dock.style.bottom = `${b.bottom}px`;
  dock.classList.add("floating");
  padLog(0); liftOverFloat(dock);
}
export function placeDock() {
  if (typeof document === "undefined") return;
  const dock = document.getElementById("twod12-dock");
  if (!dock) return;
  if (dock.hidden) { dock.style.display = "none"; padLog(0); liftNotes(null, 0); return; }
  // v0.0.371 (Lucas: "while the chat is collapsed, the dock appears at the top"): not on the chat's input while the sidebar is collapsed, nor
  // when the input is measured somewhere absurd (an animation, a hidden floating input). v0.0.597 (playtest 20: Lucas plays with the chat
  // closed and saw the tracker only as the End of Turn line): then it floats at the right, above the HUD, so the turn can be followed
  // v0.0.937: the collapsed sidebar no longer forces the float (see chatInput)
  const form = chatInput();
  if (!form || form.getBoundingClientRect().top < window.innerHeight / 3) { floatDock(dock); return; }
  dock.classList.remove("floating");
  dock.style.display = "";
  const r = form.getBoundingClientRect();
  const e = chatEdges(form.closest("#sidebar") ? document.getElementById("chat") : document.getElementById("chat-notifications"), form) ?? r;   // v0.1.61: the messages' edges, not the input's block
  dock.style.left = `${e.left}px`;
  dock.style.width = `${e.right - e.left}px`;
  dock.style.bottom = `${Math.round(window.innerHeight - r.top + 4)}px`;
  const hgt = Math.ceil(dock.getBoundingClientRect().height + 8);
  padLog(form.closest("#sidebar") ? hgt : 0);
  liftNotes(form, form.closest("#sidebar") ? 0 : hgt);
}
const placeSoon = perFrame(() => { alignTimeBars(); placeDock(); });
// v0.0.937: the areas the input moves between (and the input's block itself) watched for their size: a redraw places the strip again
const watched = new WeakSet();
let areaRO = null;
function watchAreas() {
  if (typeof ResizeObserver === "undefined" || typeof document === "undefined") return;
  areaRO ??= new ResizeObserver(placeSoon);
  const els = ["chat-notifications", "sidebar", "sidebar-content", "chat"].map(id => document.getElementById(id)).concat([...document.querySelectorAll(INPUT_PARTS)]);
  for (const el of els) if (el && !watched.has(el)) { watched.add(el); areaRO.observe(el); }
}
function dockEl() {
  let dock = document.getElementById("twod12-dock");
  if (!dock) { dock = document.createElement("div"); dock.id = "twod12-dock"; dock.className = "twod12-dockwrap"; document.body.append(dock); }
  return dock;
}
/**
 * Pure (v0.0.613, checklist turn-tracker: "only End of turn showed; no Sylwen's Turn during the turn"): why the tracker is not drawn, or "" when
 * it is. Every reason has its words, so `await game.twod12.dockInfo()` says which one hid it.
 */
export function dockReason({ shown: on = true, combat = null, combatant = null, isGM = false } = {}) {
  if (!on) return "hidden by the Turn button (off until Foundry is reloaded)";
  if (!combat) return "no combat viewed on this scene";
  if (!combat.started) return "the combat has not begun";
  if (!combatant) return "the combat has no current turn";
  if (combatant.hidden && !isGM) return "the current creature is hidden from you";
  return "";
}
let lastReason = "", lastError = "";
export function renderDock() {
  if (typeof document === "undefined") return;
  const dock = dockEl();
  const combat = game.combat, c = combat?.combatant;
  lastReason = dockReason({ shown: shown(), combat, combatant: c, isGM: !!game.user?.isGM });
  if (lastReason) { dock.innerHTML = ""; dock.hidden = true; placeDock(); return; }
  let html;
  try { html = dockHtml(modelFor(combat, c, { nameOf: orderName }), opened()); lastError = ""; }
  catch (e) {
    // v0.0.613: a model that fails no longer leaves the dock empty for the whole turn: its head ("X's Turn", the round, the AP) still shows
    console.warn("twod12 | Turn Breakdown", e);
    lastError = String(e?.message ?? e);
    try { html = dockHtml(dockModel({ who: firstName(orderName(c)), round: combat.round ?? 0, ap: c.getFlag?.(F, "ap") ?? null, base: num(c.actor?.system?.apPerTurn) || TWOD12.apPerTurn }), opened()); }
    catch (e2) { html = ""; }
  }
  dock.innerHTML = html; maskEl(dock);
  dock.hidden = !html;
  placeDock();
}
/** Console: where the dock and the Turn button went (for a screenshot that looks wrong). */
export function dockInfo() {
  try { renderDock(); } catch (e) { lastError = String(e?.message ?? e); }   // v0.0.613: drawn now, so the reason below is the current one
  const form = chatInput(), exp = document.querySelector('[data-action="export"]'), btn = document.querySelector(".twod12-turnbtn");
  const where = el => (el ? `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}.${[...el.classList].join(".")} in ${el.closest("#sidebar") ? "the sidebar" : (el.closest("#chat-notifications") ? "#chat-notifications" : el.parentElement?.id || el.parentElement?.className || "?")}` : "none");
  const d = document.getElementById("twod12-dock");   // v0.0.597: whether it is drawn at all (the setting, the combat, an empty dock) and where
  // v0.0.616 (Lucas's console, checklist v0.0.615: the reason was folded away as "…"): the reason first, so a folded line shows it
  const info = { reason: lastReason || "drawn", input: where(form), inputVia: lastVia, sidebarExpanded: globalThis.ui?.sidebar?.expanded ?? "?", exportButton: where(exp), turnButton: where(btn), turnButtonParent: where(btn?.parentElement), dock: d?.style.cssText ?? "none",
    shownSetting: shown(), hidden: !!d?.hidden, floating: !!d?.classList?.contains("floating"), drawn: (d?.innerHTML?.length ?? 0) > 0, combatStarted: !!game.combat?.started,
    // v0.0.613: why it is not drawn, the last error, its box on screen and what covers its head (another element on top of it)
    lastError: lastError || "none", box: null, coveredBy: "nothing", notes: "none", notesLift: lastLift };
  const nl = notesList(), nr = nl?.getBoundingClientRect?.();   // the new messages' list (#chat-notifications) and how far it is lifted
  if (nr) info.notes = `${where(nl)}: ${Math.round(nr.left)},${Math.round(nr.top)} ${Math.round(nr.width)}x${Math.round(nr.height)}, margin-bottom ${nl.style.marginBottom || "0"}`;
  const r = d?.getBoundingClientRect?.();
  if (r && r.width > 0 && r.height > 0) {
    info.box = `${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)} (window ${window.innerWidth}x${window.innerHeight}), z-index ${getComputedStyle(d).zIndex}`;
    const top = document.elementFromPoint?.(r.left + r.width / 2, r.top + Math.min(12, r.height / 2));
    if (top && !d.contains(top)) info.coveredBy = where(top);
  } else info.box = "not on screen (no size)";
  console.log("twod12 | Turn Breakdown:", info);
  return info;
}
const drawSoon = perFrame(renderDock);

/** The Turn button, where Foundry's Export Chat Log was (its button is hidden; Export Chat Log is on the Journal tab). */
/**
 * v0.0.364 (Lucas: the button sat at the very bottom and Export Chat Log stayed; dockInfo: the button was in section#chat, the floppy-disk
 * Export button in the sidebar): V14 draws the chat's buttons after the chat itself, so at that moment there was no Export button to replace.
 * Now every Export Chat Log button that appears (the sidebar's, the floating input's) gets the Turn button in its place and is hidden, whenever
 * Foundry draws it; a Turn button left anywhere else is removed.
 */
function makeTurnButton() {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "ui-control icon fa-solid fa-list-check twod12-turnbtn";
  b.setAttribute("aria-pressed", String(shown()));
  b.setAttribute("aria-label", "Turn Breakdown: show or hide");   // v0.0.616: its state is drawn (chrome.css: on, bronze; off, faint and struck)
  b.addEventListener("click", async ev => { ev.preventDefault(); ev.stopPropagation(); dockOn = !dockOn; document.querySelectorAll(".twod12-turnbtn").forEach(x => x.setAttribute("aria-pressed", String(shown()))); renderDock(); });
  return b;
}
export function ensureTurnButtons() {
  if (typeof document === "undefined") return;
  const exps = [...document.querySelectorAll('[data-action="export"]')].filter(e => e.closest("#sidebar, #chat-notifications, #chat, .chat-form"));
  for (const exp of exps) {
    exp.classList.add("twod12-hidden");
    if (!exp.previousElementSibling?.classList?.contains("twod12-turnbtn")) exp.before(makeTurnButton());
  }
  for (const b of document.querySelectorAll(".twod12-turnbtn")) if (!b.nextElementSibling?.matches?.('[data-action="export"]')) b.remove();
}
const turnButtonsSoon = perFrame(ensureTurnButtons);
/** Export Chat Log, moved to the Journal tab's footer. */
function journalExport(root) {
  if (!root?.querySelector || root.querySelector(".twod12-exportchat")) return;
  const foot = root.querySelector(".directory-footer, footer") ?? root;
  const b = document.createElement("button");
  b.type = "button"; b.className = "twod12-exportchat";
  b.innerHTML = '<i class="fa-solid fa-file-export"></i> Export Chat Log';
  b.setAttribute("aria-label", "Save the chat log as a text file");
  b.addEventListener("click", ev => { ev.preventDefault(); try { (game.messages?.export ?? (() => ui.chat?.exportLog?.())).call(game.messages); } catch (e) { console.warn("twod12 | export chat", e); } });
  foot.append(b);
}

export function registerTurnDock({ pendingSteps: ps } = {}) {
  if (ps) stepper = ps;
  game.settings.register(F, "turnDockOpen", { scope: "client", config: false, type: Boolean, default: false });
  const el = h => (h instanceof HTMLElement ? h : h?.[0]);
  Hooks.on("renderChatLog", () => { try { turnButtonsSoon(); drawSoon(); } catch (e) { console.warn("twod12 | Turn button", e); } });
  Hooks.on("renderJournalDirectory", (app, html) => { try { journalExport(app?.element ?? el(html)); } catch (e) { console.warn("twod12 | Export Chat Log", e); } });
  // registered at ready (twod12.mjs): the chat and the Journal tab are already drawn
  if (typeof document !== "undefined") { try { ensureTurnButtons(); const j = document.querySelector("#journal"); if (j) journalExport(j); } catch (e) { /* drawn on their next render */ } drawSoon(); }
  // v0.0.363: the dock follows the chat input (the sidebar opened, closed or on another tab, the window resized)
  // v0.0.937: a second late try (V14 moves the input after the tab's animation), and the areas it moves between watched for their size
  for (const h of ["collapseSidebar", "changeSidebarTab", "renderSidebar", "renderChatLog", "controlToken"]) Hooks.on(h, () => { placeSoon(); setTimeout(placeDock, 450); setTimeout(placeDock, 1200); watchAreas(); });   // v0.0.597: controlToken (the HUD under a floating dock shows or hides)
  Hooks.on("renderChatMessageHTML", placeSoon);   // v0.1.61: the first message, or the scroll bar it brings, moves the column's edge
  if (typeof window !== "undefined") window.addEventListener("resize", placeSoon);
  if (typeof document !== "undefined") watchAreas();
  // v0.0.364: Foundry redraws the chat's buttons on its own (a part of the chat, the input moving to the floating area): watch for them.
  // v0.0.937: and the input itself, wherever a part of it appears or goes: the strip follows
  const isPart = n => n.nodeType === 1 && (n.matches?.(INPUT_PARTS) || n.querySelector?.(INPUT_PARTS));
  if (typeof MutationObserver !== "undefined" && typeof document !== "undefined") new MutationObserver(muts => {
    if (muts.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && (n.matches?.('[data-action="export"]') || n.querySelector?.('[data-action="export"]'))))) turnButtonsSoon();
    if (muts.some(m => [...m.addedNodes, ...m.removedNodes].some(isPart))) { placeSoon(); watchAreas(); }
  }).observe(document.body, { childList: true, subtree: true });
  for (const h of ["createCombat", "deleteCombat", "updateCombat", "combatStart", "combatTurnChange", "createCombatant", "updateCombatant", "deleteCombatant",
    "createActiveEffect", "updateActiveEffect", "deleteActiveEffect", "updateRegion", "deleteRegion", "canvasReady"]) Hooks.on(h, drawSoon);
  Hooks.on("updateActor", (a, ch) => { if (ch?.system && "guard" in ch.system) drawSoon(); });
  // the fold, per client
  if (typeof document !== "undefined") document.addEventListener("click", async ev => {
    const hd = ev.target?.closest?.('[data-twod12-dock="fold"]');
    if (!hd) return;
    await game.settings.set(F, "turnDockOpen", !opened());
    renderDock();
  });
}

/** GM, when a turn ends: the "End of X's Turn" line (what ticked and ended is passed by the durations hook, after it applied them). */
export async function postTurnEnd(combat, c, ticks, prior = null) {
  if (!c || !combat || typeof globalThis.ChatMessage === "undefined") return;
  // v0.0.595: the log its regain kept (endLog), so the turn's Actions are on the line (playtest 19: the regain wiped them)
  const m = modelFor(combat, c, { ticks, key: prior ? `${prior.round}:${turnAtPrior(combat, prior) ?? 0}` : null, round: prior?.round ?? null, ended: true });
  return ChatMessage.create({ content: endCardHtml(m), flags: { [F]: { turnEnd: { combatantId: c.id, round: combat.round } } } });
}
