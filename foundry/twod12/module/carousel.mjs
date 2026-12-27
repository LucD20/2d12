// A strip of portraits across the top of the screen while there is a combat (also while it is being prepared):
// turn order, the creature whose turn it is, and its Action Points as dots under the portrait.
import { orderName } from "./sitnames.mjs";
import { tokenPic, picHtml } from "./tokenpic.mjs";   // v0.0.956: a token's picture at its size
import { placeOf } from "./places.mjs";
import { getAP, setAP, apShownMax, apSlowedTaken, getRAP, setRAP, rapMaxOf, endTurnFor, swapCandidates, swapEmpties, swapWith, thawedNow, rollPendingInitiative, squadKeyOf, turnSnapshot, resetTurn } from "./combat.mjs";
import { stripMove, endMoveFor, evadeToAdvance, showRange, clearRange } from "./move.mjs";
import { groupColor } from "./config.mjs";
import { esc, perFrame, logOnlyChange } from "./util.mjs";
import { strikesUsed } from "./usage.mjs";
import { marksHtml } from "./hudview.mjs";
const F = "twod12", ID = "twod12-carousel";
let stripHovered = null;
const clearStripHover = () => {
  const tok = stripHovered;
  stripHovered = null;
  if (tok && tok._hover) try { tok._onHoverOut?.({ currentTarget: tok }); } catch (e) { /* gone */ }
};

/** v0.0.199 (Lucas, mockup "D2. Plates, condensed"): a creature's plate: the band (FOE / ALLY, or ACTING), the round portrait with the
 * initiative seal, the name and the AP pips; the active one also has its movement left and Swap. */
export const DISP_LABEL = { 1: "Ally", 0: "Neutral", "-1": "Foe", "-2": "Secret" };
const dispOf = c => {
  const side = c?.getFlag?.(F, "init")?.side;
  if (side === "ally") return 1;
  if (side === "foe") return -1;
  const d = c.token?.disposition;
  return d === undefined || d === null ? (c.actor?.type === "character" ? 1 : -1) : d;
};
const waitingRxActors = () => {
  const out = new Set();
  const msgs = game.messages?.contents ?? [];
  for (let i = msgs.length - 1; i >= Math.max(0, msgs.length - 20); i--) {
    const stx = msgs[i]?.getFlag?.(F, "rx");
    if (!stx || stx.done) continue;
    for (const r of stx.rows ?? []) if (r.state === "wait" && r.actorUuid) out.add(r.actorUuid);
  }
  return out;
};
/** The AP marks of a creature's plate or row (v0.0.941: the HUD's Order tab draws the same). { html, kind, dense }. */
function marksOf(combat, c, current, strikes = combat.started) {
  const ap = getAP(c), rap = combat.started ? getRAP(c) : 0;
  const frozen = !!c.getFlag(F, "frozen");
  // v0.0.201 (Lucas): three kinds of pips, by shape as well as color: its turn (discs), out of turn (diamonds: AP for Reactions), frozen (dashed rings).
  // v0.0.243 (pack R): the Reaction Point is the last pip (a diamond with an R); out of its turn the kept AP are Guard (the tooltip says how much).
  const kind = frozen ? "frozen" : (current ? "turn" : "react");
  // v0.0.390 (PACK HUD2, Lucas: "All your picks"): the HUD's marks, the same shapes on every turn (book/research/ui-marks-and-state.md): AP squares,
  // the Reaction Point a diamond, the Strikes left as slashes, a hairline between them; frozen keeps its dashed look (CSS) and its tooltip
  const slowed = apSlowedTaken(c);   // v0.0.762: what Slowed took at the last regain (a card's Slowed is gone by then)
  const rapMax = rapMaxOf(c);   // v0.0.535: 0 but with Tireless Vigil (no Reaction Point)
  const dense = Math.max(ap, apShownMax(c) + slowed) >= 6 || rapMax > 1;
  const html = marksHtml({ ap, max: Math.max(apShownMax(c), 1), slowed, rap, rapMax, strikes: combat.started ? strikesUsed(c.actor) : 0, showStrikes: !!strikes });
  return { html, kind, dense };
}
function card(combat, c, st) {
  const current = combat.started && combat.combatant?.id === c.id;
  const frozen = !!c.getFlag(F, "frozen");
  const mk = marksOf(combat, c, current);
  const pips = `<div class="tp-marks ${mk.kind}${mk.dense ? " dense" : ""}">${mk.html}</div>`;
  const strikes = "";   // v0.0.390: the Strikes are in the marks
  const htag = "";   // v0.0.453 (Lucas, playtest 6: "Remove the 'Bloodied' 'Dying' from the combat strip"): no state tag under the name
  const img = tokenPic(c.token) || c.img || "icons/svg/mystery-man.svg";
  const noInit = c.initiative === null || c.initiative === undefined;
  const d = dispOf(c), band = current ? "Acting" : frozen ? "Frozen" : (DISP_LABEL[d] ?? "");
  const swapOk = st.swapIds.has(c.id);
  const acted = combat.started && !current && st.curIdx >= 0 && st.idx < st.curIdx && !c.isDefeated && !frozen;
  const isTarget = !!(c.tokenId && st.targetIds.has(c.tokenId));
  const hasWaitRx = !!(c.actor?.uuid && st.rxActors.has(c.actor.uuid));
  let extra = "";
  if (current) {
    const m = stripMove(c);
    const move = m.n > 0
      ? `<div class="tp-move${m.evade ? " evade" : ""}" data-tc="endmove"><span>${m.evade ? "Evade" : "Move"}</span> <b>${m.n}</b> sq${m.evade && st.canAct ? ' <a class="tp-adv" data-tc="evadeadv" aria-label="Use the Evade as an Advance (it can trigger Reactions)"><i class="fa-solid fa-person-running"></i></a>' : ""}</div>`
      : `<div class="tp-move none">No move</div>`;
    const swap = `<button type="button" class="tp-swap${st.swapping ? " on" : ""}" data-tc="swap"${st.swapWhy ? ` disabled data-tooltip="${esc(st.swapWhy)}"` : ` aria-label="${st.swapping ? "Click an ally with the swap badge, or here to cancel" : "Swap initiative with an ally who hasn't had a turn this round (1 AP)"}"`}>${st.swapping ? '<i class="fa-solid fa-xmark"></i> Cancel</button>' : '<i class="fa-solid fa-right-left"></i> Swap</button>'}`;   // v0.0.394: the cost in the tooltip (it was cut off)
    const next = st.canAct ? `<button type="button" class="tp-next" data-tc="next" aria-label="End this turn">Next <i class="fa-solid fa-forward-step"></i></button>` : "";
    extra = move + `<div class="tp-act-btns">${swap}${next}</div>`;
  }
  const tip = current ? "" : `${noInit ? "Click to roll initiative · " : ""}${swapOk ? "Click to swap with this ally · " : ""}${esc(orderName(c))}`;
  const xCls = [acted ? "acted" : "", c.hidden ? "gmhid" : "", isTarget ? "targeted" : "", st.squadPos || ""].filter(Boolean).join(" ");
  const badges = [
    noInit ? "" : `<span class="tp-seal">${Math.round(c.initiative)}</span>`,
    swapOk ? '<span class="tp-swapb"><i class="fa-solid fa-right-left"></i></span>' : "",
    c.hidden && st.gm ? '<span class="tp-hid" aria-label="Hidden"><i class="fa-solid fa-eye-slash"></i></span>' : "",
    hasWaitRx ? '<span class="tp-rxw" aria-label="Waiting Reaction">R?</span>' : "",
    isTarget ? '<span class="tp-tgt" aria-label="Targeted"><i class="fa-solid fa-crosshairs"></i></span>' : ""
  ].join("");
  return `<div class="tp ${current ? "act" : ""} d${d < 0 ? "m" : ""}${Math.abs(d)} ${noInit ? "noinit" : ""} ${c.isDefeated ? "defeated" : ""} ${frozen ? "frozen" : ""} ${swapOk ? "swapok" : ""}${xCls ? ` ${xCls}` : ""}" data-combatant-id="${c.id}"${c.tokenId ? ` data-token-id="${esc(c.tokenId)}"` : ""} style="--tcc:${groupColor(c)}"${tip ? ` aria-label="${tip}"` : ""}>
    <div class="tp-band">${band}</div>
    <div class="tp-por">${picHtml(img)}${badges}</div>
    <div class="tp-name">${esc(orderName(c))}</div>
    ${pips}${strikes}${htag}${extra}</div>`;
}

/** v0.0.199: why the active creature can't swap now ("" when it can): Swapping Initiative, Core Rules Chapter 2. Pure. */
export function swapBlock({ mine, acted, down, ap, candidates, thawed = false }) {
  if (!mine) return "Only on your own turn";
  if (thawed) return "Already swapped this round: it carries on, it can't swap again";
  if (down) return "Not while Down";
  if (acted) return "Only before you take any Action this turn";
  if (ap < 1) return "It costs 1 AP";
  if (!candidates) return "No ally is left who hasn't had a turn this round, and no empty place";
  return "";
}
let swapping = null;
let lastActId = null;
let busy = false;

/** v0.0.201: the GM sets a creature's movement left this turn (an Evade under way stays an Evade). */
export async function setMoveLeft(c) {
  const m = stripMove(c);
  // v0.0.415 (pack CL): the pick window (was a DialogV2)
  const res = await (await import("./pickwindow.mjs")).pickInput({ title: `${c.name}: movement left`, name: "Movement left", sub: c.name, icon: "fa-shoe-prints", confirm: "Set", compact: true,
    fields: [{ key: "n", label: `Squares ${m.evade ? "of Evade" : "of movement"}`, type: "number", value: m.n, min: 0 }] });
  if (!res) return;
  const n = Math.max(0, Math.trunc(Number(res.n)) || 0);
  await c.update(m.evade ? { [`flags.${F}.evadeMove`]: n, [`flags.${F}.freeMove`]: 0, [`flags.${F}.moveLeft`]: 0 } : { [`flags.${F}.freeMove`]: n, [`flags.${F}.moveLeft`]: 0, [`flags.${F}.evadeMove`]: 0 });
  if (n > 0) showRange(c, n);
  else clearRange();
}   // the combatant id that is choosing an ally to swap with (this client only)

function updateScrollChevrons(el) {
  const lst = el?.querySelector?.(".tp-list");
  const prev = el?.querySelector?.(".tc-nav.prev"), next = el?.querySelector?.(".tc-nav.next");
  if (!lst || !prev || !next) return;
  const over = lst.scrollWidth > lst.clientWidth + 4;
  prev.hidden = !over;
  next.hidden = !over;
  if (!over) return;
  prev.disabled = lst.scrollLeft <= 2;
  next.disabled = lst.scrollLeft >= lst.scrollWidth - lst.clientWidth - 2;
}

/** v0.0.941 (the order as a HUD tab; Lucas, 2026-12-23): where this player reads the turn order: "strip" (across the top, as always) or "tab" (the
 *  HUD's Order tab; the strip is not drawn). With the HUD hidden there is no tab, so the strip shows. */
export const orderMode = () => { try { return game.settings.get(F, "turnOrder") === "tab" && game.settings.get(F, "hudShow") !== false ? "tab" : "strip"; } catch (e) { return "strip"; } };

/** The state the strip and the Order tab share: the creatures this player sees in turn order, who can swap, the targets, the waiting Reactions,
 *  the squads, the bookend's numbers. */
function stripState(combat, { every = false } = {}) {
  const gm = game.user.isGM, started = combat.started;
  const cur = started ? combat.combatant : null;
  const mine = !!cur?.isOwner;
  let hideDead = false;
  if (!every) try { hideDead = game.settings.get("twod12", "carouselHideDead"); } catch (e) { /* not registered */ }
  // v0.0.189: a creature added after the combat started may not be in the turn order yet: it is shown at the end until it is.
  const turns = combat.turns?.length ? [...combat.turns] : [];
  for (const c of combat.combatants) if (!turns.includes(c)) turns.push(c);
  const list = turns.filter(c => (gm || !c.hidden) && !(hideDead && c.isDefeated));
  const visIds = new Set(list.map(x => x.id));
  // v0.0.199: Swap on the active plate (Core Rules, Swapping Initiative); while choosing, the allies it can swap with are marked.
  const cands = cur ? swapCandidates(combat, cur).filter(x => gm || visIds.has(x.id)) : [];
  const swapWhy = cur ? swapBlock({ mine: mine || gm, acted: !!cur.getFlag(F, "acted"), down: !!cur.actor?.system?.atZero, ap: getAP(cur), candidates: cands.length + swapEmpties(combat, cur).length, thawed: thawedNow(combat, cur) }) : "Not started";
  if (swapping && (swapping !== cur?.id || swapWhy)) swapping = null;
  const curIdx = cur ? list.findIndex(x => x.id === cur.id) : -1;
  const targetIds = new Set([...(game.user?.targets ?? [])].map(t => t.id));
  const rxActors = waitingRxActors();
  // Squad runs among visible adjacent plates (2+ members sharing a squadKeyOf)
  const sKeys = list.map(c => squadKeyOf(c, list));
  const squadPosAt = i => {
    const k = sKeys[i];
    if (!k) return "";
    const prev = i > 0 && sKeys[i - 1] === k, next = i < sKeys.length - 1 && sKeys[i + 1] === k;
    if (!prev && !next) return "";
    return prev && next ? "sq-mid" : prev ? "sq-end" : "sq-start";
  };
  const baseSt = { swapWhy, swapping: !!swapping, swapIds: new Set(swapping ? cands.map(x => x.id) : []), canAct: mine || gm, gm, curIdx, targetIds, rxActors };
  const unrolled = list.filter(c => c.initiative === null || c.initiative === undefined).length;
  const hasSnap = started && !!turnSnapshot(combat);
  return { gm, started, cur, mine, list, baseSt, squadPosAt, sKeys, unrolled, hasSnap };
}

/** v0.0.941: what the HUD's Order tab draws (hudview.mjs orderPaneHtml): the rows in turn order with the strip's marks and badges, the acting one,
 *  the Round and the GM's buttons. null without a combat. every: the defeated too, whatever the strip's setting says, and the Strikes on the acting one alone (the Combat tab, tracker.mjs). */
export function orderModel({ every = false } = {}) {
  const combat = game.combat;
  if (!combat) return null;
  const s = stripState(combat, { every });
  const rows = s.list.map((c, idx) => {
    const current = s.started && s.cur?.id === c.id;
    const frozen = !!c.getFlag(F, "frozen");
    const noInit = c.initiative === null || c.initiative === undefined;
    const mk = marksOf(combat, c, current, every ? current : s.started);
    const m = current ? stripMove(c) : null;
    return { id: c.id, name: orderName(c), img: tokenPic(c.token) || c.img || "icons/svg/mystery-man.svg", init: noInit ? null : Math.round(c.initiative), side: dispOf(c),
      acting: current, frozen, acted: s.started && !current && s.baseSt.curIdx >= 0 && idx < s.baseSt.curIdx && !c.isDefeated && !frozen, hidden: !!c.hidden && s.gm,
      defeated: !!c.isDefeated, swapok: s.baseSt.swapIds.has(c.id), targeted: !!(c.tokenId && s.baseSt.targetIds.has(c.tokenId)), rxw: !!(c.actor?.uuid && s.baseSt.rxActors.has(c.actor.uuid)),
      squadPos: s.squadPosAt(idx), squad: s.squadPosAt(idx) ? s.sKeys[idx] : "", actorUuid: c.actor?.uuid ?? "", ap: getAP(c), apMax: Math.max(apShownMax(c), 1), slowed: apSlowedTaken(c), marks: mk.html, marksKind: `${mk.kind}${mk.dense ? " dense" : ""}`, move: m ? { n: m.n, evade: !!m.evade } : null };
  });
  return { started: s.started, round: combat.round, gm: s.gm, canAct: s.mine || s.gm, swapping: !!swapping, swapWhy: s.baseSt.swapWhy, unrolled: s.unrolled, hasSnap: s.hasSnap, rows };
}

/** v0.0.941: the HUD redraws its Order tab when the strip would redraw. */
function redrawOrder() { if (orderMode() === "tab") import("./hud.mjs").then(m => m.renderHud?.()).catch(() => null); }

/** v0.0.963: who else draws the order (the Combat tab): called with every draw of the strip, also when the strip itself is off. */
const orderDraws = new Set();
export const onOrderDraw = fn => { orderDraws.add(fn); };
export function renderCarousel() { try { drawStrip(); } finally { for (const fn of orderDraws) fn(); } }
function drawStrip() {
  const combat = game.combat;
  let el = document.getElementById(ID);
  let show = true;
  try { show = game.settings.get("twod12", "carousel"); } catch (e) { /* not registered yet */ }
  if (!combat || !show || orderMode() === "tab") {
    clearStripHover();
    el?.remove();
    if (!combat) swapping = null;
    lastActId = null;
    // the Order tab's rows have the AP buttons too: a click on them draws the order again, and they stay (watchFloat takes them away)
    if (!combat || orderMode() !== "tab") closeFloat();
    redrawOrder();
    return;
  }
  if (!el) { el = document.createElement("div"); el.id = ID; document.body.append(el); }
  const { gm, started, cur, list, baseSt, squadPosAt, unrolled, hasSnap } = stripState(combat);
  const btn = (k, icon, label, tip, off = false, extraCls = "") => `<button type="button" class="tc-btn${extraCls ? ` ${extraCls}` : ""}" data-tc="${k}"${off ? ` disabled data-tooltip="${tip}"` : ` aria-label="${tip}"`}><i class="fa-solid ${icon}"></i>${label ? ` ${label}` : ""}</button>`;
  // v0.0.718 (E1 Option A): top .tc-head bar removed to reclaim canvas height; Round + GM controls live in a slim left bookend card.
  const bookend = started
    ? `<div class="tp-bookend"><div class="tp-bk-rnd"><small>Round</small><b>${combat.round}</b></div>${gm ? `<div class="tp-bk-btns">${btn("prev", "fa-backward-step", "", "Previous turn")}${btn("reset", "fa-rotate-left", "", hasSnap ? "Reset this turn to how it started" : "No turn snapshot available", !hasSnap)}${btn("end", "fa-power-off", "End", "End the encounter", false, "wide")}</div>` : ""}</div>`
    : `<div class="tp-bookend prep"><div class="tp-bk-rnd"><small>Prep</small><b>&mdash;</b></div>${gm ? `<div class="tp-bk-btns">${btn("init", "fa-dice-d20", unrolled ? `${unrolled}` : "Init", "Roll initiative for creatures that haven't rolled", false, "wide")}${btn("begin", "fa-play", "Begin", "Begin the combat", false, "wide pri")}${btn("end", "fa-power-off", "End", "End the encounter", false, "wide")}</div>` : ""}</div>`;
  clearStripHover();
  const oldScroll = el.querySelector(".tp-list")?.scrollLeft ?? 0;
  el.innerHTML = `<div class="tp-wrap"><button type="button" class="tc-nav prev" aria-label="Scroll left" hidden><i class="fa-solid fa-chevron-left"></i></button><div class="tc-list tp-list">${bookend}${list.map((c, idx) => card(combat, c, { ...baseSt, idx, squadPos: squadPosAt(idx) })).join("")}</div><button type="button" class="tc-nav next" aria-label="Scroll right" hidden><i class="fa-solid fa-chevron-right"></i></button></div>`;
  el.onmouseleave = () => { clearStripHover(); if (gm) hideApButtons(); };
  el.querySelectorAll(".tp").forEach(div => {
    div.addEventListener("click", ev => { if (!ev.target.closest("[data-tc]")) plateClick(combat, div.dataset.combatantId, { swapok: div.classList.contains("swapok"), shiftKey: ev.shiftKey }); });
    div.addEventListener("dblclick", ev => { if (!ev.target.closest("[data-tc]")) plateOpen(combat, div.dataset.combatantId); });
    div.addEventListener("mouseenter", () => plateEnter(div, combat));
    div.addEventListener("mouseleave", () => plateLeave(div, combat));
  });
  el.querySelectorAll("[data-tc]").forEach(b => b.addEventListener("click", ev => { ev.stopPropagation(); tcClick(combat, b.dataset.tc, b.dataset.id); }));
  placeCarousel();
  // v0.0.202: the mouse wheel scrolls the plates sideways when they don't all fit.
  const lst = el.querySelector(".tp-list");
  lst?.addEventListener("wheel", ev => { if (lst.scrollWidth <= lst.clientWidth || Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return; ev.preventDefault(); lst.scrollLeft += ev.deltaY; }, { passive: false });
  lst?.addEventListener("scroll", () => updateScrollChevrons(el), { passive: true });
  el.querySelector(".tc-nav.prev")?.addEventListener("click", () => lst?.scrollBy?.({ left: -240, behavior: "smooth" }));
  el.querySelector(".tc-nav.next")?.addEventListener("click", () => lst?.scrollBy?.({ left: 240, behavior: "smooth" }));
  // v0.0.205 (Lucas): the new list starts where the old one was scrolled, then glides to the acting plate ONLY when the active combatant changes.
  if (lst) {
    lst.scrollTo?.({ left: oldScroll, behavior: "instant" });
    const actId = cur?.id ?? null;
    const act = lst.querySelector(".tp.act");
    if (act && actId !== lastActId) {
      if (lastActId !== null) {
        act.classList.add("tp-turn-in");
        if (cur?.actor?.isOwner && !gm) import("./rollaudio.mjs").then(m => m.playRollCue("turnTick")).catch(() => {});
      }
      const goal = Math.max(0, Math.min(lst.scrollWidth - lst.clientWidth, act.offsetLeft - lst.offsetLeft - (lst.clientWidth - act.offsetWidth) / 2));
      if (Math.abs(goal - lst.scrollLeft) > 2) lst.scrollTo?.({ left: goal, behavior: "smooth" });
    }
    lastActId = actId;
    updateScrollChevrons(el);
  }
  // v0.0.201 (Lucas): the GM can set the movement left by hand (right-click the MOVE row).
  if (gm && cur) el.querySelector(".tp-move")?.addEventListener("contextmenu", async ev => { ev.preventDefault(); ev.stopPropagation(); await setMoveLeft(cur); });
}

/** A click on a creature's plate or row (v0.0.941: the Order tab's rows too): while choosing a swap, the badged ally swaps and anything else cancels;
 *  a creature with no initiative rolls it (v0.0.190); Shift targets; else its token is selected and the map pans to it. */
export async function plateClick(combat, id, { swapok = false, shiftKey = false, roll = true } = {}) {
  const c = combat.combatants.get(id), cur = combat.started ? combat.combatant : null;
  // v0.0.199: choosing who to swap with: an ally with the swap badge swaps; anything else cancels.
  if (swapping) {
    const a = cur; swapping = null;
    if (c && a && swapok) { if (busy) return; busy = true; try { return await swapWith(combat, a, c.id); } finally { busy = false; } }
    renderCarousel(); redrawOrder(); return;
  }
  // v0.0.190 (Lucas): a creature with no initiative yet (a new encounter, or added later) rolls it when its portrait is clicked.
  if (roll && c && !shiftKey && (c.initiative === null || c.initiative === undefined) && (c.isOwner || game.user.isGM)) { combat.rollInitiative([c.id]); return; }
  const tok = c?.token?.object;
  if (shiftKey && tok) { tok.setTarget(!tok.isTargeted, { releaseOthers: false }); return; }
  if (tok?.isOwner) tok.control({ releaseOthers: true });
  if (tok) canvas.animatePan({ x: tok.center.x, y: tok.center.y });
}
/** A double click: the creature's sheet. */
export function plateOpen(combat, id) {
  const c = combat.combatants.get(id);
  if (c?.actor && (c.isOwner || game.user.isGM)) c.actor.sheet?.render(true);
}
/** The mouse over a plate or row: its token lights up on the map; the GM gets the AP buttons under it. */
export function plateEnter(div, combat = game.combat, apButtons = true) {
  if (!combat) return;
  const gm = game.user.isGM, c = combat.combatants.get(div.dataset.combatantId);
  const tok = c?.token?.object;
  if (stripHovered && stripHovered !== tok) clearStripHover();
  if (tok && !tok._hover && (gm || tok.visible)) {
    tok._onHoverIn?.({ currentTarget: tok }, { hoverOutOthers: true });
    stripHovered = tok;
  }
  if (apButtons && gm && combat.started && c && !c.isDefeated) showApButtons(div, combat);
}
export function plateLeave(div, combat = game.combat, apButtons = true) {
  const c = combat?.combatants.get(div.dataset.combatantId);
  const tok = c?.token?.object;
  if (tok && (tok._hover || tok === stripHovered)) {
    tok._onHoverOut?.({ currentTarget: tok });
    if (tok === stripHovered) stripHovered = null;
  }
  if (apButtons && game.user.isGM) hideApButtons();
}
/** The strip's buttons (data-tc), on the strip or in the Order tab: Swap, the AP +/-, End move, Next, the GM's Previous / Reset / End, Prep's Init / Begin. */
export async function tcClick(combat, k, id = "") {
  const cur = combat.started ? combat.combatant : null, c = id ? combat.combatants.get(id) : null;
  if (k === "swap" && cur && !swapping && swapEmpties(combat, cur).length) {   // an empty place can't be clicked in the order: a window lists them with the allies
    const sees = c => game.user.isGM || !c.hidden, allies = swapCandidates(combat, cur).filter(sees), { pickOne } = await import("./pickwindow.mjs");
    const before = x => combat.turns.filter(c => !c.isDefeated && placeOf(c) !== null && placeOf(c) > x.place && c !== cur && sees(c)).at(-1);   // the last one before it this player sees
    const empties = swapEmpties(combat, cur).map(x => ({ k: `place:${x.place}`, l: "An empty place", sub: before(x) ? `just after ${orderName(before(x))}` : "" }));
    const pick = await pickOne({ title: "Swap Initiative", text: `1 AP: whose place does ${orderName(cur)} take?`, options: [...allies.map(c => ({ k: c.id, l: orderName(c), sub: "acts now" })), ...empties] });
    if (!pick || combat.combatant?.id !== cur.id || busy) return;
    busy = true;
    try { return await (pick.startsWith("place:") ? swapWith(combat, cur, null, Number(pick.slice(6))) : swapWith(combat, cur, pick)); } finally { busy = false; }
  }
  if (k === "swap" && cur) { swapping = swapping ? null : cur.id; renderCarousel(); redrawOrder(); return; }
  if (k === "applus" && c) return setAP(c, getAP(c) + 1, "edited");
  if (k === "apminus" && c) return setAP(c, Math.max(0, getAP(c) - 1), "edited");
  if (busy) return;
  busy = true;
  try {
    if (k === "endmove" && cur) return await endMoveFor(cur.id);
    if (k === "evadeadv" && cur) return await evadeToAdvance(cur.id);
    if (k === "next") return await endTurnFor(combat);
    if (k === "prev") return await combat.previousTurn();
    if (k === "prevround") return await combat.previousRound();
    if (k === "nextround") return await combat.nextRound();
    if (k === "reset") return await resetTurn(combat);
    if (k === "init") return rollPendingInitiative(combat);   // v0.0.273: only the ones still to roll, not left out
    if (k === "begin") return await combat.startCombat();
    if (k === "end") return await combat.endCombat();   // Foundry asks for confirmation itself
  } finally { busy = false; }
}
/** v0.0.941: the Order tab's clicks (hud.mjs): kind "row" (a creature; ev.detail 2 opens its sheet), "tc" (a button). */
export function orderClick(kind, id, { swapok = false, shiftKey = false, dbl = false } = {}) {
  const combat = game.combat;
  if (!combat) return;
  if (kind === "tc") return tcClick(combat, id);
  if (dbl) return plateOpen(combat, id);
  return plateClick(combat, id, { swapok, shiftKey });
}

/** +/- Action Points & Reaction AP for the GM: a small floating bar under the portrait, outside of the strip so the strip does not change size. */
let hideTimer = null;
/** Pure: is the mouse (on this element) still on the AP buttons or on the plate or row they are for? */
export const floatKept = (target, id) => !!target?.closest?.("#twod12-apfloat") || (!!id && target?.closest?.("#twod12-carousel .tp, .h3-p-init [data-combatant-id]")?.dataset?.combatantId === id);
/** v0.0.965: while the buttons show, the mouse itself says when they go: a redraw replaces the row they are for, and a row taken away never says that the
 *  mouse left it. */
function watchFloat(ev) {
  if (floatKept(ev.target, document.getElementById("twod12-apfloat")?.dataset.id)) { clearTimeout(hideTimer); hideTimer = null; } else if (!hideTimer) hideApButtons();
}
function closeFloat() {
  clearTimeout(hideTimer); hideTimer = null;
  document.removeEventListener?.("pointermove", watchFloat, true);
  const f = document.getElementById("twod12-apfloat");
  if (f) f.style.display = "none";
}
function ensureFloat() {
  let f = document.getElementById("twod12-apfloat");
  if (!f) {
    f = document.createElement("div"); f.id = "twod12-apfloat";
    f.innerHTML = '<button type="button" data-tc="apminus" aria-label="Remove 1 AP">&minus;</button><span class="af-lbl">AP</span><button type="button" data-tc="applus" aria-label="Add 1 AP">+</button><span class="af-sep"></span><button type="button" data-tc="raptog" aria-label="Toggle Reaction AP">R</button>';
    f.addEventListener("mouseenter", () => { clearTimeout(hideTimer); hideTimer = null; });
    f.addEventListener("mouseleave", hideApButtons);
    f.addEventListener("click", async ev => {
      const b = ev.target.closest("[data-tc]"); if (!b) return;
      const c = game.combat?.combatants.get(f.dataset.id); if (!c) return;
      if (b.dataset.tc === "raptog") {
        const curR = getRAP(c), maxR = Math.max(1, rapMaxOf(c));
        await setRAP(c, curR > 0 ? curR - 1 : maxR);
        return;
      }
      await setAP(c, Math.max(0, getAP(c) + (b.dataset.tc === "applus" ? 1 : -1)), "edited");
    });
    document.body.append(f);
  }
  return f;
}
function showApButtons(div, combat) {
  clearTimeout(hideTimer); hideTimer = null;
  const c = combat?.combatants?.get?.(div.dataset.combatantId);
  const f = ensureFloat(), r = div.getBoundingClientRect();
  f.dataset.id = div.dataset.combatantId;
  const showR = !!c && rapMaxOf(c) > 0;
  const rBtn = f.querySelector('[data-tc="raptog"]');
  if (rBtn && c) { rBtn.classList.toggle("on", getRAP(c) > 0); rBtn.hidden = !showR; }   // v0.0.535: only with Tireless Vigil's AP
  const sep = f.querySelector(".af-sep");
  if (sep && c) sep.hidden = !showR;
  f.style.display = "flex";
  document.addEventListener("pointermove", watchFloat, true);
  const fw = f.offsetWidth || 100;
  const at = floatPlace(r, fw, f.offsetHeight || 24, window.innerWidth, window.innerHeight, div.classList.contains("it-c") ? "right" : "under");
  f.style.left = `${at.x}px`;
  f.style.top = `${at.y}px`;
}
/** Where the AP buttons go: under a plate; beside a row of the Order tab (v0.0.941: under it they covered the next row, or left the screen). Pure. */
export function floatPlace(r, w, h, W, H, side = "under") {
  const x = side === "right" ? r.right + 2 : r.left + r.width / 2 - w / 2;
  const y = side === "under" ? r.bottom + 6 : Math.max(8, Math.min(H - h - 8, r.top + r.height / 2 - h / 2));
  return { x: Math.max(8, Math.min(W - w - 8, x)), y };
}
function hideApButtons() { clearTimeout(hideTimer); hideTimer = setTimeout(closeFloat, 200); }

/**
 * v0.0.202 (Lucas): the strip fits between the left controls and the sidebar (open or collapsed), so its buttons always show;
 * the plates scroll sideways inside it.
 */
export function placeCarousel() {
  const el = typeof window !== "undefined" ? document.getElementById(ID) : null;
  if (!el?.style) return;
  const sb = document.getElementById("sidebar");
  const sbParts = [sb, document.getElementById("sidebar-tabs"), document.getElementById("sidebar-content")].filter(Boolean);
  const rightCandidates = sbParts.map(x => x.getBoundingClientRect?.()).filter(r => r && r.width > 0 && r.left > window.innerWidth * 0.5).map(r => r.left);
  const fxTray = document.getElementById("twod12-effects");
  const fxR = fxTray && fxTray.childElementCount > 0 ? fxTray.getBoundingClientRect?.() : null;
  if (fxR && fxR.width > 0 && fxR.height > 0 && fxR.top < 120 && fxR.left > window.innerWidth * 0.5) rightCandidates.push(fxR.left);
  const right = rightCandidates.length ? Math.min(...rightCandidates) : window.innerWidth;
  // the left column: Foundry's scene controls (the tools under them included), not the players list below
  const ctl = document.getElementById("scene-controls") ?? document.getElementById("controls");
  // v0.0.203 (Lucas): and the scene navigation ("Default Scene"), which sits at the top beside them and covered the strip's left buttons.
  // V14 uses position:fixed on #scene-navigation (offsetParent is null), so check bounding rect + visibility instead.
  const nav = document.getElementById("scene-navigation") ?? document.getElementById("navigation");
  const navVis = nav && getComputedStyle(nav).display !== "none" && getComputedStyle(nav).visibility !== "hidden";
  const navR = navVis ? nav.getBoundingClientRect?.() : null;
  const navEdge = navR && navR.width > 0 && navR.height > 0 && navR.top < 90 && navR.right < window.innerWidth * 0.4 ? navR.right : 0;
  const edge = Math.max(0, navEdge, ...[ctl, ...(ctl?.querySelectorAll?.("menu, ol") ?? [])].map(x => x?.getBoundingClientRect?.().right ?? 0).filter(n => n < window.innerWidth / 3));
  const left = (edge || 90) + 8;
  const w = Math.max(240, right - 8 - left);
  el.style.left = `${left + w / 2}px`;
  el.style.maxWidth = `${w}px`;
  updateScrollChevrons(el);
}

export function registerCarousel() {
  game.settings.register("twod12", "carouselHideDead", { name: "Hide defeated creatures on the Combat Strip", hint: "Off: they stay, greyed.", scope: "client", config: true, type: Boolean, default: false, onChange: renderCarousel });
  game.settings.register("twod12", "carousel", { name: "Show the Combat Strip", hint: "The turn order across the top, with each creature's AP.", scope: "client", config: true, type: Boolean, default: true, onChange: renderCarousel });
  // v0.0.361 (PACK PERF, D30): at most one draw per animation frame, and one more 60 ms after the last change (once Foundry has set the new
  // turn order, v0.0.189); a log line or the old snapshot alone draws nothing (it drew the strip twice per line, on every client)
  const draw = perFrame(renderCarousel);
  let late = null;
  const poke = () => { draw(); clearTimeout(late); late = setTimeout(draw, 60); };
  for (const h of ["createCombat", "updateCombat", "deleteCombat", "createCombatant", "updateCombatant", "deleteCombatant", "combatStart", "combatTurnChange", "canvasReady"]) Hooks.on(h, (doc, ch) => { if (h === "updateCombat" && logOnlyChange(ch)) return; poke(); });
  // v0.0.224: Strike pips, Down state (atZero), Slowed/Frozen ActiveEffects, Token appearance/disposition, and Reaction badges stay in sync.
  Hooks.on("updateActor", (a, ch) => {
    if (!game.combat?.combatants?.some?.(c => c.actor === a)) return;
    if ((ch?.flags?.twod12 && "usage" in ch.flags.twod12) || ch?.system?.damage !== undefined || ch?.system?.atZero !== undefined) poke();
  });
  for (const h of ["createActiveEffect", "updateActiveEffect", "deleteActiveEffect"]) Hooks.on(h, ef => {
    const a = ef?.parent;
    if (a && game.combat?.combatants?.some?.(c => c.actor === a)) poke();
  });
  Hooks.on("updateToken", doc => { if (game.combat?.combatants?.some?.(c => c.tokenId === doc.id)) poke(); });
  // v0.0.597 (playtest 20: "After Pass, the R on the combat strip stays"): a moment where every Reaction was passed deletes its message
  // (moment.mjs, v0.0.392) without updating it, so the strip is drawn again on the deletion too
  for (const h of ["createChatMessage", "updateChatMessage", "deleteChatMessage"]) Hooks.on(h, msg => { if (msg?.getFlag?.(F, "rx") && game.combat) poke(); });
  Hooks.on("targetToken", (user, token, targeted) => {
    if (user !== game.user) return;
    const plate = document.querySelector(`#twod12-carousel .tp[data-token-id="${CSS.escape(token.id)}"]`);
    if (!plate) return;
    plate.classList.toggle("targeted", !!targeted);
    const por = plate.querySelector(".tp-por");
    if (!por) return;
    const existing = por.querySelector(".tp-tgt");
    if (targeted && !existing) { const sp = document.createElement("span"); sp.className = "tp-tgt"; sp.setAttribute("aria-label", "Targeted"); sp.innerHTML = '<i class="fa-solid fa-crosshairs"></i>'; por.append(sp); }
    else if (!targeted && existing) existing.remove();
  });
  Hooks.on("hoverToken", (token, hovered) => {
    const plate = document.querySelector(`#twod12-carousel .tp[data-token-id="${CSS.escape(token.id)}"]`);
    plate?.classList.toggle("tok-hov", !!hovered);
  });
  window.addEventListener("keydown", ev => { if (ev.key === "Escape" && swapping) { swapping = null; renderCarousel(); } });
  renderCarousel();
  for (const h of ["collapseSidebar", "renderSidebar", "renderSceneControls", "renderSceneNavigation", "collapseSceneNavigation"]) Hooks.on(h, () => { setTimeout(placeCarousel, 0); setTimeout(placeCarousel, 450); });   // again once the sidebar's slide has ended
  // v0.0.205 (Lucas): collapsing the sidebar didn't re-fit the strip; follow its size and its slide.
  const sb = document.getElementById("sidebar");
  if (sb && typeof ResizeObserver !== "undefined") {
    let cRaf = 0;
    new ResizeObserver(() => { if (!cRaf) cRaf = requestAnimationFrame(() => { cRaf = 0; placeCarousel(); }); }).observe(sb);
  }
  sb?.addEventListener("transitionend", () => placeCarousel());
  window.addEventListener("resize", placeCarousel);
}

