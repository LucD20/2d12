// v0.0.963 (Lucas, 2026-12-23: "make the encounter window look similar to the encounter window mode in the action hud"; design B of
// foundry/mockups/combat-tab: "Build B"): what the Combat tab draws, docked in the sidebar and popped out. Pure: the HTML from a model; the pieces
// (seal, badges, marks, Move, Swap, Next turn) are the HUD's Order tab's own (hudview.mjs). tracker.mjs fills the model, mounts it and hears the clicks.
import { healthHtml } from "./healthshape.mjs";
import { orderSeal, orderBadges, orderCls, orderMoveHtml, orderBtnsHtml, nextTurnBtn, sideWord } from "./hudview.mjs";
import { picHtml } from "./tokenpic.mjs";
import { esc } from "./util.mjs";

const n0 = v => Math.trunc(Number(v) || 0);
const fa = k => `<i class="fa-solid ${k}"></i>`;
const btn = (attr, icon, label, tip, { off = false, cls = "" } = {}) => `<button type="button" class="tc-btn${cls ? ` ${cls}` : ""}${label ? "" : " ic"}" ${attr}${off ? " disabled" : ""} data-tooltip="${esc(tip)}" aria-label="${esc(tip)}">${icon ? fa(icon) : ""}${label ? ` ${label}` : ""}</button>`;
const word = w => `<span class="ct-w">${esc(w)}</span>`;

/** Pure: how an Effect's picture is drawn in a row: a one-color drawing (the system's conditions, Foundry's own svg set) takes the text's color; else the picture. */
export function fxPic(img) {
  const s = String(img ?? ""), m = s.match(/^(.*twod12\/icons\/conditions\/)(?:token\/|painted\/)?([^/]+\.svg)$/);
  if (m) return { src: `${m[1]}${m[2]}`, mask: true };
  return { src: s, mask: /(^|\/)icons\/svg\/[^/]+\.svg$/.test(s) };
}
const url = s => esc(`url("${String(s).replace(/["\\\n]/g, c => encodeURIComponent(c))}")`);
/** The Effects of a creature as small pictures: up to `max`, the last place reads "+N" when they don't all fit. fx: [{ name, img }]. */
export function fxHtml(fx, max = 3) {
  const list = fx ?? [];
  if (!list.length) return "";
  const shown = list.length > max ? list.slice(0, max - 1) : list, more = list.length - shown.length;
  const one = e => { const p = fxPic(e.img); return p.mask ? `<i class="ct-fxi" role="img" aria-label="${esc(e.name)}" style="-webkit-mask-image:${url(p.src)};mask-image:${url(p.src)}"></i>` : `<img class="ct-fxi" src="${esc(p.src)}" alt="${esc(e.name)}">`; };
  return `<span class="ct-fx">${shown.map(one).join("")}${more ? `<span class="ct-fxn">+${more}</span>` : ""}</span>`;
}
/** Vigor and Resolve left ("V 22/30 R 12/18"; the whole words from 400 px). pools: { v, vm, r, rm } or null when this player doesn't see them. */
export const poolsHtml = p => (p ? `<span class="ct-res v">V${word("igor")} <b>${n0(p.v)}/${n0(p.vm)}</b></span>${p.gm ? `<span class="ct-res g">G${word("rit")} <b>${n0(p.g)}/${n0(p.gm)}</b></span>` : ""}<span class="ct-res r">R${word("esolve")} <b>${n0(p.r)}/${n0(p.rm)}</b></span>` : "");
/** The same as bars, on a line of their own (healthshape.mjs); a Minion has its ticks in its numbers alone. */
const barsOf = p => (p && !p.ticks ? `<span class="ct-hp">${healthHtml("row", p, { key: p.key })}</span>` : "");

const TOOLS = [["hide", "fa-eye-slash", "Hide", r => r.hidden], ["dead", "fa-skull", "Defeated", r => r.defeated], ["ping", "fa-bullseye", "Ping", () => false], ["target", "fa-crosshairs", "Target", r => r.targeted]];
/** The opened creature's tools, one more line in its row: the GM's Hide and Defeated, everyone's Ping and Target, Fold for a squad's member, the AP
 *  of a creature this user owns; then its Effects by name. */
function toolsHtml(r, o) {
  const tools = (o.gm ? TOOLS : TOOLS.slice(2)).map(([k, ic, w, on]) => btn(`data-ct="${k}" aria-pressed="${!!on(r)}"`, ic, word(w), w, { cls: on(r) ? "on" : "" })).join("")
    + (r.squad ? btn('data-ct="fold"', "fa-chevron-up", word("Fold"), "Fold Squad") : "");
  const ap = r.canAp ? `<span class="ct-ap"><span class="ct-apw">AP</span>${btn('data-ct="ap-"', "fa-minus", "", "Remove 1 AP")}<input type="number" min="0" data-ct="ap" value="${n0(r.ap)}" aria-label="Action Points">${btn('data-ct="ap+"', "fa-plus", "", "Add 1 AP")}${r.rapMax ? `<button type="button" class="ct-rap" data-ct="rap" aria-pressed="${r.rap > 0}" aria-label="Reaction AP"><span class="hm-r"><i${r.rap > 0 ? ' class="on"' : ""}></i></span></button>` : ""}</span>` : "";
  return `<div class="ct-tools"><span class="ct-tl">${tools}</span>${ap}${r.fx?.length ? `<span class="ct-det">${r.fx.map(e => esc(e.name)).join(", ")}</span>` : ""}</div>`;
}
/** The initiative: a die to roll it, a field while the GM types it, else the Order tab's seal. */
function sealHtml(r, ui) {
  if (ui.typing === r.id) return `<input class="tp-seal ct-type" type="number" step="any" data-ct="init" value="${r.init ?? ""}" aria-label="Initiative">`;
  if ((r.init === null || r.init === undefined) && r.canInit) return `<button type="button" class="tp-seal none ct-roll" data-ct="roll" aria-label="Roll initiative">${fa("fa-dice-d20")}</button>`;
  return orderSeal(r);
}
const marksHtmlOf = r => `<div class="tp-marks ${esc(r.marksKind ?? "react")}">${r.marks ?? ""}</div>`;
const rowAttrs = r => `data-ct="row" data-combatant-id="${esc(r.id)}"${r.tcc ? ` style="border-left-color:${esc(r.tcc)}"` : ""}`;
const frz = r => (r.frozen ? '<span class="ct-frz">Frozen</span>' : "");

function rowHtml(r, o, ui) {
  const sel = ui.sel === r.id, side = r.defeated ? "Defeated" : sideWord(r.side), badges = orderBadges(r) + frz(r);
  return `<div class="it-row ct-c ${orderCls(r)}${sel ? " sel" : ""}" ${rowAttrs(r)}>${sealHtml(r, ui)}<span class="it-por">${picHtml(r.img)}</span><span class="it-name">${esc(r.name)}</span>${badges ? `<span class="ct-bdg">${badges}</span>` : ""}${marksHtmlOf(r)}<span class="ct-sub"><span class="ct-sidew">${esc(side)}</span>${poolsHtml(r.pools)}</span>${fxHtml(r.fx, r.pools ? 3 : 6)}${barsOf(r.pools)}${sel ? toolsHtml(r, o) : ""}</div>`;
}
/** The acting creature: the same row, open: its movement, Swap and Next on a third line. */
function actingHtml(r, o, ui) {
  const sel = ui.sel === r.id;
  return `<div class="it-big ct-c ${orderCls(r)}${sel ? " sel" : ""}" ${rowAttrs(r)}><div class="it-por tp-por">${picHtml(r.img)}${sealHtml(r, ui)}${orderBadges(r)}</div><div class="it-name tp-name">${esc(r.name)}</div><div class="it-side tp-band">Acting</div><span class="ct-bigx">${poolsHtml(r.pools)}${fxHtml(r.fx, 3)}</span>${marksHtmlOf(r)}${barsOf(r.pools)}${orderMoveHtml(r, o)}${orderBtnsHtml(o)}${sel ? toolsHtml(r, o) : ""}</div>`;
}
/** A folded squad: one row for its members; a click opens it again. */
function squadHtml(list, key) {
  const f = list[0], up = list.filter(r => !r.defeated).length;
  const cls = orderCls({ side: f.side, init: f.init, acted: list.every(r => r.acted || r.defeated) && list.some(r => r.acted), hidden: list.every(r => r.hidden), defeated: !up, targeted: list.some(r => r.targeted) });
  return `<div class="it-row ct-fold ${cls}" data-ct="unfold" data-squad="${esc(key)}">${orderSeal(f)}<span class="it-por">${picHtml(f.img)}</span><span class="it-name">${esc(f.name.replace(/\s*[(#]?\d+\)?$/, ""))} <span class="ct-x">×${list.length}</span></span><button type="button" class="ct-unfold" aria-label="Unfold Squad">${fa("fa-chevron-down")}</button><span class="ct-sub"><span class="ct-sidew">Squad</span><span class="ct-up">${up} of ${list.length} up</span></span></div>`;
}
/**
 * The list in the real order. A squad's run is folded when its key is in ui.fold, but not while one of its members acts or can be picked for a swap:
 * then the player needs that member.
 */
export function listHtml(o, ui = {}) {
  const rows = o?.rows ?? [], out = [], one = r => (r.acting ? actingHtml(r, o, ui) : rowHtml(r, o, ui));
  for (let i = 0; i < rows.length;) {
    let j = i + 1;
    if (rows[i].squad) while (j < rows.length && rows[j].squad === rows[i].squad) j++;
    const run = rows.slice(i, j), folded = run.length > 1 && ui.fold?.has?.(rows[i].squad) && !run.some(x => x.acting || x.swapok);
    out.push(folded ? squadHtml(run, rows[i].squad) : run.map(one).join(""));
    i = j;
  }
  return out.join("");
}
/**
 * The whole tab. m = { gm, enc: { at, of }, order (carousel.mjs orderModel plus each row's pools, fx, ap, rap, rapMax, canAp, canInit; null with no
 * encounter), momentum, startsAt, score: { score, band, cls } | null }; ui = this window's own state: { sel, fold, typing, menu }.
 */
export function trackerHtml(m, ui = {}) {
  const o = m.order, gm = !!m.gm, enc = m.enc ?? { at: 0, of: 0 };
  const menu = ui.menu ? `<nav class="ct-menu">${[["set-config", "Tracker Settings"], ...(o ? [["set-rollall", "Roll All"], ["set-rollnpc", "Roll NPCs"], ["set-reset", "Reset Initiative"]] : [])].map(([k, w]) => `<button type="button" data-ct="${k}">${w}</button>`).join("")}</nav>` : "";
  const encLine = gm ? `<nav class="ct-enc">${btn('data-ct="encprev"', "fa-chevron-left", "", "Previous encounter", { off: enc.at <= 1 })}<span class="ct-encn">${o ? `Encounter <b>${n0(enc.at)}</b> of ${n0(enc.of)}` : "No encounter"}</span>${btn('data-ct="encnext"', "fa-chevron-right", "", "Next encounter", { off: enc.at >= enc.of })}<span class="ct-encb">${btn('data-ct="encnew"', "fa-plus", "", "New encounter")}${btn(`data-ct="menu" aria-expanded="${!!ui.menu}"`, "fa-gear", "", "Settings")}</span>${menu}</nav>` : "";
  const foot = gm ? `<footer class="ct-foot"><span class="ct-score">${m.score ? `Encounter Score <b>${m.score.score}</b> · <span class="es-band is-${m.score.cls}">${m.score.band}</span>` : ""}</span>${btn('data-ct="builder"', "fa-scale-balanced", "Builder", "Encounter Builder")}</footer>` : "";
  const wrap = (cls, head, body) => `<section class="twod12-ct h3-init dB${gm ? " gm" : ""}${cls}"><header class="ct-head">${head}</header><div class="ct-body">${body}</div>${foot}</section>`;
  if (!o) return wrap(" none", encLine, `<div class="ct-none"><span class="h3-empty-msg">No encounter</span>${gm ? btn('data-ct="encnew"', "fa-plus", "New Encounter", "New encounter", { cls: "pri" }) : ""}</div>`);
  const at = o.rows.findIndex(r => r.acting);
  const round = o.started ? `<span class="it-round"><small>Round</small> <b>${n0(o.round)}</b>${at >= 0 ? ` <span class="ct-turn">· turn ${at + 1} of ${o.rows.length}</span>` : ""}</span>` : '<span class="it-round"><small>Not started</small></span>';
  // a player rolls for their own creatures still to roll (the GM's opens the Initiative window)
  const own = !gm && !o.started && o.rows.some(r => r.canInit && (r.init === null || r.init === undefined)) ? `<span class="it-gm">${btn('data-tc="init"', "fa-dice-d20", "Roll Initiative", "Roll your Initiative", { cls: "pri" })}</span>` : !gm && o.started && o.canAct ? `<span class="it-gm">${nextTurnBtn(o)}</span>` : "";
  const gmBtns = !gm ? own : `<span class="it-gm">${o.started
    ? btn('data-tc="prevround"', "fa-angles-left", "", "Previous round") + btn('data-tc="prev"', "fa-backward-step", "", "Previous turn") + nextTurnBtn(o) + btn('data-tc="nextround"', "fa-angles-right", "", "Next round") + btn('data-tc="reset"', "fa-rotate-left", "", o.hasSnap ? "Reset this turn" : "No turn snapshot available", { off: !o.hasSnap })
    : btn('data-tc="init"', "fa-dice-d20", o.unrolled ? `Init ${n0(o.unrolled)}` : "Init", "Roll initiative for creatures that haven't rolled") + btn('data-tc="begin"', "fa-play", "Begin", "Begin the combat", { cls: "pri" })}${btn('data-tc="end"', "fa-power-off", "End", "End the encounter")}</span>`;
  const prep = !gm || o.started ? "" : `<div class="ct-prep"><span class="ct-mow">Momentum</span><span class="ct-mo">${[0, 1, 2, 3, 4].map(n => `<button type="button" class="tc-btn${n === m.momentum ? " on" : ""}" data-ct="momentum" data-n="${n}" aria-pressed="${n === m.momentum}">${n}</button>`).join("")}</span><span class="ct-mot">PCs start at Escalation ${n0(m.startsAt)}</span></div>`;
  return wrap(o.started ? "" : " prep", `${encLine}<div class="it-head">${round}${gmBtns}</div>${prep}`, o.rows.length ? listHtml(o, ui) : '<div class="ct-none"><span class="h3-empty-msg">No creatures in the encounter</span></div>');
}
