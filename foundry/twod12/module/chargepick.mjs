// v0.0.835 (the movement reorganization, step 10; foundry/move-audit.md): the two straight-line pickers, in one file.
// A Charge and a straight-line Advance (Lay On Hands' Setup, Shove's Follow) are aimed on the map, not dragged: the creature's squares
// along the line are checked one by one (chargePath: walls, creatures, corners, Difficult Terrain by moverules.mjs), the player clicks where
// it ends, and the token moves there as its own movement (moveops.mjs "own": movement Reactions are offered).
//   - chargePath: the line's squares, where it stops being legal and why, what it costs
//   - openChargePicker (a Charge: at least its minimum, it stops where its target is in the weapon's Range), runCharge (the move and its payment)
//   - pickStraightLine (an Advance of up to N squares toward a target)
// The two pickers share their geometry (chargeAims, chargePath, sitframe.mjs chargeEndAt) and keep their own map tools and bars. They are
// not merged into one function: that needs Foundry to try (foundry/foundry-backlog.md, THE MOVEMENT CODE'S AUDIT).
import { tokenPic, ghostSprite } from "./tokenpic.mjs";   // v0.0.956: a token's picture at its size
import * as MK from "./mapmark.mjs";
import { tokenCells, cellAt, outlineCells, emanationCells, fillCells } from "./template.mjs";
import { esc } from "./roll.mjs";
import { tokenSquare } from "./enclog.mjs";
import { offMap, chargeEndAt, tieFlipHtml, setTieFlip, chargeReason, chargeLineReason, askHtml, chargeWords, chargeEnds, chargeButtons } from "./sitframe.mjs";
import { tokenNameShown, cardLink, pingLink } from "./sitnames.mjs";
import { tokenDistance } from "./light.mjs";
import { homePos } from "./lean.mjs";
import { creatureRowHtml } from "./pickbar.mjs";
import { chargeAims, straightLineCosts } from "./movearea.mjs";
import { squareHard } from "./moverules.mjs";
import { newMoveAction } from "./moveseq.mjs";
import { lineSteps } from "./linearea.mjs";
import { combatantOf } from "./combat.mjs";
import { grantUpdate } from "./movestate.mjs";
import { moveThrough } from "./forcedmove.mjs";
import { measureSquares, wayKind, endMovement, creaturesInReach, chargeMovement, wallBetween, squaresFor, postCard, moverOf, moveLimitsOf, diagParOf, clearRange, chargeSquareProblem, chargeFollowUp } from "./move.mjs";
/** The Charge's squares from cell a to cell b (top-left cells of the space), side: { cells (a first), ties, bad (first illegal index or -1), problem, sq }. */
export function chargePath(doc, a, b, side = "left", { allowDt = false, par0 = 0 } = {}) {
  const w = Math.max(1, Math.round(doc.width ?? 1)), h = Math.max(1, Math.round(doc.height ?? 1));
  const steps = lineSteps({ x: a.j, y: a.i }, { x: b.j, y: b.i }, side);
  const cells = [{ i: a.i, j: a.j }, ...steps.map(c => ({ i: c.y, j: c.x }))];
  const size = canvas.grid.size, mid = c => { const t = canvas.grid.getTopLeftPoint({ i: c.i, j: c.j }); return { x: t.x + (w * size) / 2, y: t.y + (h * size) / 2 }; };
  const foot = c => { const out = []; for (let di = 0; di < h; di++) for (let dj = 0; dj < w; dj++) out.push({ i: c.i + di, j: c.j + dj }); return out; };
  // v0.0.833 (T3): the line's Difficult Terrain is the ruler's (moverules.mjs): it missed a Zone's, a Movement limit's and a clumsy mode's, and
  // counted terrain for a creature that ignores it
  const m = moverOf(doc), limits = moveLimitsOf(doc);
  const hardAt = (cur, prev) => { try { return m.ignoring ? { terrain: false, creature: false, hard: false } : squareHard(m, squaresFor(m, foot(cur), { from: prev, at: cur, limits })); } catch (e) { return { terrain: false, creature: false, hard: false }; } };
  const isDt = (cur, prev) => hardAt(cur, prev).hard;
  let bad = -1, problem = "";
  for (let n = 1; n < cells.length && bad < 0; n++) {
    const prev = cells[n - 1], cur = cells[n];
    let p = wallBetween(mid(prev), mid(cur)) ? "a wall is in the way" : chargeSquareProblem(doc, prev, cur, w, h, { allowDt, mover: m });
    if (!p && !allowDt && hardAt(cur, prev).terrain) p = "Difficult Terrain";
    if (p) { bad = n; problem = p; }
  }
  const tl = c => canvas.grid.getTopLeftPoint({ i: c.i, j: c.j });
  const sqs = allowDt ? straightLineCosts(cells, { par0, dtAt: isDt }) : null;
  return { cells, ties: steps.filter(s => s.tie).length, bad, problem, sq: allowDt ? (sqs.at(-1) ?? 0) : measureSquares(tl(a), tl(b)), sqs, tl };
}

const F = "twod12", num = v => Number(v) || 0;
let chargePick = null;
/** Is a picker open (the drag's hook opens the Charge's again only when none is)? */
export const chargePickOpen = () => !!chargePick;

/** Opens the picker for a combatant that has a Charge to make (its "charge" flag: { min, max }). */
export function openChargePicker(c, token) {
  const doc = token?.document ?? token;
  const ch = c?.getFlag?.(F, "charge");
  if (!doc || !ch || !canvas?.ready) return false;
  if (chargePick) chargePick.close(false);
  const gfx = new PIXI.Graphics();
  gfx.eventMode = "none";   // v0.0.518 (Lucas on v0.0.516: the GM couldn't select a creature the Charge can reach): the gold fill over its squares caught the click
  MK.addOnTop(gfx);
  // v0.0.516 (Lucas on v0.0.515: "targeting is the only thing that causes the charge to target, and click is now free to work normally"): the
  // tokens stay clickable (selecting as usual); the Charge's enemy is the creature you target (T, or Foundry's targeting), or one picked in the bar
  const a = cellAt({ x: homePos(doc).x + 2, y: homePos(doc).y + 2 });
  // v0.0.525 (B2-014): the Charge stops at the normal Range of the weapon it attacks with (chargeStopRange, kept on its flag); none kept: its Reach
  const reach = Math.max(1, num(ch.stopRange) || num(c.actor?.system?.reach) || 1);
  const RW = num(ch.stopRange) > Math.max(1, num(c.actor?.system?.reach) || 1) ? "Range" : "Reach";   // the word its texts use
  // v0.0.219 (Lucas): the limit is outlined (every square within its maximum, counted from your space), so nobody has to guess how far it goes.
  const limit = emanationCells(tokenCells(doc), Math.max(0, Math.floor(num(ch.max))));
  let side = "left", cur = null, info = null, endAt = -1;
  const bar = document.createElement("div");
  bar.className = "twod12-linebar twod12-chargebar";
  const back = Math.max(0, num(ch.refund));
  // v0.0.592 (the Situational tab's build, step 5; decisions.md G7, foundry/mockups/sit-review final.html): the frame: the title "Charge" (its name
  // opens its card, R8) with its range as the tag ("3 to 7 sq., then 1A"), the sentence ("Which enemy?", then the card's), every enemy a row of the
  // list (R7) with the reason under each one that can't be Charged (P11 B), the chosen one in a gold frame (P5 A); then Charge, the Ties as one
  // button that flips ("Tie: Left", P12 C; Tab does the same) and Give up at the right end. Where it ends: its end squares are clicked on the map (L2 B).
  bar.innerHTML = askHtml({ icon: "fa-person-running-fast", head: "Charge", text: "", lines: 3, opts: "", optsCls: "lb-cl lb-chg", keys: "",
  // v0.0.592 (G7): not .lb-go (always filled): Charge is filled only when it is the thing to click (chargeButtons), outlined when blocked
    left: `<button type="button" class="lb-w-go" disabled>Charge</button>${tieFlipHtml(false)}`, give: `<button type="button" class="lb-give">Give up${back ? ` · ${back} AP back` : ""}</button>` });
  // v0.0.453 (Lucas, playtest 6: "Charge should show in the situational section of the hud"): it asks there, as End movement and a Setup do
  let hud = globalThis.__twod12Hud ?? null, slot = hud?.hudAskSlot?.() ?? null;
  const inSide = !!slot?.classList?.contains("hb-ask");
  if (slot) { bar.classList.add("in-hud"); bar.classList.toggle("in-side", inSide); slot.append(bar); hud.hudAsking(true, inSide); } else document.body.append(bar);
  // v0.0.512 (playtest 7: "Charge, then deselecting and reselecting the token, loses the HUD"): the bar follows the HUD's redraw, as the pick bar
  // does (pickbar.mjs place, v0.0.473): a new selection puts it back in the HUD's ask slot
  const placeBar = (n = 0) => {
    if (!bar.isConnected && chargePick?.bar !== bar) return;
    const h = globalThis.__twod12Hud ?? null, sl = h?.hudAskSlot?.() ?? null, sideNow = !!sl?.classList?.contains("hb-ask");
    if (sl && sl.contains(bar)) return;
    if (!sl) { if (n < 6) return setTimeout(() => placeBar(n + 1), 250); if (!bar.isConnected) { bar.classList.remove("in-hud", "in-side"); document.body.append(bar); } return; }
    if (!sideNow && n < 6) return setTimeout(() => placeBar(n + 1), 250);
    if (slot && hud && slot !== sl) { try { hud.hudAsking(false); } catch (e) { /* gone */ } }
    hud = h; slot = sl;
    bar.classList.add("in-hud"); bar.classList.toggle("in-side", sideNow); sl.append(bar); h.hudAsking(true, sideNow);
  };
  let dockHook = null;
  try { dockHook = Hooks.on("controlToken", () => setTimeout(() => placeBar(0), 150)); } catch (e) { dockHook = null; }
  // the title: the Charge's own card (R8)
  let cardUuid = "", cardName = "Charge";
  try { if (ch.actorUuid && ch.itemId) { const it = fromUuidSync(`${ch.actorUuid}.Item.${ch.itemId}`); if (it) { cardUuid = it.uuid; cardName = it.name || cardName; } } } catch (e) { cardUuid = ""; }
  // v0.0.224 (Lucas, playtest 3): with a target, the line goes toward it (to the square of its space nearest to you) and stops on the first
  // square from which it is within Reach. v0.0.592 (L2 B): an end square clicked on the map ends it there instead.
  let target = ch.targetId ? canvas.tokens?.get?.(ch.targetId) : null;   // v0.0.453 (playtest 6): a click on another creature changes it
  // v0.0.453 (Lucas, playtest 6: "Charge is allowing to end movement on an ally's space"): no movement ends in another creature's space, so the
  // Charge stops on the last free square before it (its path is cut there)
  const W = Math.max(1, Math.round(doc.width ?? 1)), H = Math.max(1, Math.round(doc.height ?? 1));
  const footOf = cell => { const out = []; for (let di = 0; di < H; di++) for (let dj = 0; dj < W; dj++) out.push(`${cell.i + di},${cell.j + dj}`); return out; };
  const taken = () => { const set = new Set(); for (const t of canvas.tokens?.placeables ?? []) { if (t.id === doc.id || t.document?.hidden) continue; for (const x of tokenCells(t)) set.add(`${x.i},${x.j}`); } return set; };
  const freeBack = (cells, idx, occ = taken()) => { let n = idx; while (n > 0 && footOf(cells[n]).some(k => occ.has(k))) n--; return n; };
  const tl0 = cell => canvas.grid.getTopLeftPoint({ i: cell.i, j: cell.j });
  const virtAt = cell => { const t = tl0(cell); return { id: doc.id, document: { id: doc.id, x: t.x, y: t.y, width: doc.width, height: doc.height, elevation: doc.elevation, disposition: doc.disposition } }; };
  // the line toward a creature on one tie side: the default end (where it is in Range, or where it is blocked / runs out), and every square it may end on
  // v0.0.694 (Lucas: "the nearest legal square"): the lines from each square of its space to each square of the target's, nearest first; the
  // first that reaches the target (not blocked, not too far, the target in Reach where it stops); none: the nearest, to show why it fails
  const computeFor = (tgt, sd) => {
    const aims = chargeAims(a, W, H, tokenCells(tgt));
    let first = null;
    for (const aim of aims) {
      const r = computeAim(tgt, sd, aim);
      if (!r.def.path || r.def.path.bad >= 0 || r.def.tooFar || !r.def.inReach.some(t => t.id === tgt.id)) { first ??= r; continue; }
      return r;
    }
    return first ?? computeAim(tgt, sd, { i: a.i, j: a.j });
  };
  const computeAim = (tgt, sd, aim) => {
    // v0.0.877 (E11, Battering Charge): a line that may cross Difficult Terrain (ch.allowDt); its minimum counts squares moved (sqs), its maximum
    // the movement spent (cost: Difficult Terrain at its usual price)
    const full = chargePath(doc, a, aim, sd, { allowDt: !!ch.allowDt });
    const sqs = full.cells.map(c => measureSquares(tl0(a), tl0(c))), cost = full.sqs ?? sqs;
    let reachAt = -1;
    for (let n = 1; n < full.cells.length; n++) { if (tokenDistance(virtAt(full.cells[n]), tgt) <= reach) { reachAt = n; break; } }
    const blockedFirst = full.bad >= 0 && (reachAt < 0 || full.bad <= reachAt);
    let end = blockedFirst ? full.bad : (reachAt >= 0 ? reachAt : full.cells.length - 1), tooFar = false;
    // Beyond its maximum (Speed): it goes as far as it can and the target is not in Reach (disrupted).
    const lim = blockedFirst ? end - 1 : end;
    if (cost[lim] > ch.max + 1e-6) { let n = lim; while (n > 0 && cost[n] > ch.max + 1e-6) n--; end = n; tooFar = true; }
    const blocked = blockedFirst && !tooFar, occ = taken();
    if (!blocked) end = freeBack(full.cells, end, occ);
    // L2 B: the squares it may end on: legal (before a block, within its maximum, not in a creature's space), from the minimum on
    let last = full.bad >= 0 ? full.bad - 1 : full.cells.length - 1;
    while (last > 0 && cost[last] > ch.max + 1e-6) last--;
    const ends = chargeEnds(sqs, ch.min, last).filter(n => !footOf(full.cells[n]).some(k => occ.has(k)));
    const cells = full.cells.slice(0, end + 1);
    const stop = blocked ? cells[end - 1] : cells[end], stopSq = measureSquares(tl0(a), tl0(stop));
    const path = { cells, ties: full.ties, bad: blocked ? end : -1, problem: blocked ? full.problem : "", sq: stopSq, tl: tl0 };
    return { full, sqs, ends, def: { key: `T|${sd}|${tgt.id}`, path, stop, stopTl: tl0(stop), stopSq, inReach: creaturesInReach(virtAt(stop), reach), target: true, reachAt, tooFar } };
  };
  // L2 B: the Charge ending on square n of its line (an end chosen on the map)
  const endWith = (inf, n) => {
    const cells = inf.full.cells.slice(0, n + 1), stop = cells[n], stopSq = inf.sqs[n];
    return { key: `E|${side}|${target.id}|${n}`, path: { cells, ties: inf.full.ties, bad: -1, problem: "", sq: stopSq, tl: tl0 }, stop, stopTl: tl0(stop), stopSq, inReach: creaturesInReach(virtAt(stop), reach), target: true, reachAt: -1, tooFar: false, chosen: n };
  };
  // v0.0.461 (choice 3A): no destination square any more (compute(p) went): a Charge always has a target
  const computeTarget = () => { info = computeFor(target, side); return endAt >= 0 && info.ends.includes(endAt) ? endWith(info, endAt) : info.def; };
  // v0.0.461 (e): the enemies it can Charge and the others, with their reason. v0.0.592 (P11 B): "Too close", "Too far", or "No straight line" (on
  // both tie sides a wall or a creature stops it before its minimum); the ones it can Charge first, numbered as the map marks them
  const me = doc.object ?? token;
  // v0.0.985: the reason comes from the line itself (sitframe.mjs chargeLineReason)
  const sidesOf = t => ["left", "right"].map(sd => { const d = computeFor(t, sd).def; return { stopSq: d.stopSq, blocked: d.path.bad >= 0, tooFar: d.tooFar, reached: d.inReach.some(x => x.id === t.id) }; });
  const cands = (canvas.tokens?.placeables ?? []).filter(t => t.id !== doc.id && t.actor && !t.document?.hidden && t.visible !== false && Number(t.document?.disposition) !== Number(doc.disposition)).map(t => {
    let d = 0; try { d = Math.round(tokenDistance(me, t)); } catch (e) { d = 0; }
    const need = Math.max(0, d - reach);
    let why = "";
    try { why = chargeLineReason(sidesOf(t), { need, min: ch.min, max: ch.max }); } catch (e) { why = chargeReason({ need, min: ch.min, max: ch.max }); }
    return { t, n: 0, ok: !why, why };
  }).sort((x, y) => Number(y.ok) - Number(x.ok));
  cands.forEach((x, k) => { x.n = k + 1; });
  const marks = new PIXI.Container(); marks.eventMode = "none"; MK.addOnTop(marks);
  const gsz = () => canvas.grid?.size ?? 100;
  const boxOf = t => { const cs = tokenCells(t), gs = gsz(), i0 = Math.min(...cs.map(c => c.i)), j0 = Math.min(...cs.map(c => c.j)), i1 = Math.max(...cs.map(c => c.i)), j1 = Math.max(...cs.map(c => c.j)); const w = (j1 - j0 + 1) * gs, h = (i1 - i0 + 1) * gs; return { x: j0 * gs, y: i0 * gs, w, h, c: { x: j0 * gs + w / 2, y: i0 * gs + h / 2 } }; };
  const pickEl = bar.querySelector(".lb-opts");
  // v0.0.592 (R7, P5 A): every enemy a row (its picture, number, the name where this user may see it), the reason under the ones it can't Charge,
  // the chosen one in a gold frame; the token under the mouse on the map outlines its row (P6 A)
  let hoverId = "";
  const drawCands = () => {
    pickEl.innerHTML = cands.map(x => creatureRowHtml({ id: x.t.id, label: x.t.name, img: tokenPic(x.t) || x.t.actor?.img || "", num: String(x.n), hideName: !tokenNameShown(x.t), why: x.ok ? "" : x.why, on: target?.id === x.t.id, off: !x.ok, cls: hoverId === x.t.id ? "hover" : "" })).join("");
  };
  pickEl.addEventListener("click", async ev => { const b = ev.target.closest(".lb-opt[data-id]"); if (!b || b.disabled) return; ev.preventDefault(); ev.stopPropagation(); const t = canvas.tokens?.get?.(b.dataset.id); if (t && t.id !== target?.id) await setTarget(t); });
  const hoverHook = Hooks.on("hoverToken", (tok, on) => { const id = on && cands.some(x => x.t.id === tok?.id) ? tok.id : ""; if (id === hoverId && on) return; if (!on && tok?.id !== hoverId) return; hoverId = id; pickEl.querySelectorAll(".lb-opt").forEach(b => b.classList.toggle("hover", !!id && b.dataset.id === id)); });
  const draw = () => {
    gfx.clear();
    for (const ch2 of marks.removeChildren()) ch2.destroy?.({ children: true });
    const gs = gsz(), fs = Math.max(13, Math.round(gs * 0.18));
    // the limit: a faint pale edge (gold is for a choice)
    outlineCells(gfx, limit, { color: MK.INK, width: 2, alpha: 0.7 });   // v0.0.466 (Lucas: "very very faint"): stronger
    const r = cur?.path ?? null, blocked = !!r && (r.bad >= 0 || cur.tooFar), short = !!r && r.bad < 0 && !cur.tooFar && r.sq + 1e-6 < ch.min;
    // v0.0.592 (G7): the title and its tag, the sentence (sitframe.mjs chargeWords); the target's name pings its token (R8)
    const words = chargeWords({ none: !cands.some(x => x.ok), target: !!(target && cur), min: ch.min, max: ch.max, rw: RW, blocked: !!r && r.bad >= 0, tooFar: !!cur?.tooFar, short, inReach: !!cur && cur.inReach.some(t => t.id === target?.id), stopSq: cur?.stopSq ?? 0, name: target ? pingLink(target.name, target.document?.uuid ?? target.id) : "" });
    const hd = bar.querySelector(".lb-head");
    if (hd) hd.innerHTML = `<b>${cardLink(cardName, cardUuid)}</b> <span class="lb-tag">${esc(words.tag)}</span>`;
    bar.querySelector(".lb-text").innerHTML = words.text;
    drawCands();
    const keys = bar.querySelector(".lb-keys");
    // v0.0.219 (Lucas): the bar keeps one size; the tie button keeps its place so Give up never moves (off with no tie, rule A)
    setTieFlip(bar.querySelector(".lb-tie"), !!r?.ties, side);
    const go = bar.querySelector(".lb-w-go"), give = bar.querySelector(".lb-give");
    const setGo = st => { const b = chargeButtons(st); go.disabled = b.goOff; go.textContent = b.goLabel; go.classList.toggle("fill", b.goFill); give.classList.toggle("fill", b.giveFill); };
    if (!target) {
      for (const x of cands) {
        const b = boxOf(x.t);
        if (x.ok) { fillCells(gfx, tokenCells(x.t), MK.GOLD, 0.22); MK.attentionRing(marks, b.c, Math.max(b.w, b.h) * 0.62); const pin = MK.numberPin(x.n, { fs: Math.max(12, Math.round(gs * 0.16)) }); pin.position.set(b.c.x + Math.max(b.w, b.h) * 0.46, b.c.y - Math.max(b.w, b.h) * 0.46); marks.addChild(pin); }
        else { const pl = MK.plate([x.why], { fs: Math.round(fs * 0.85), color: 0xb3a68e }); pl.position.set(b.c.x, b.y - 4); marks.addChild(pl); }
      }
      setGo({ target: false });   // v0.0.529: Charge off, in its place (it was hidden)
      keys.innerHTML = "<kbd>Esc</kbd> Give up";
      return;
    }
    const tb = boxOf(target);
    MK.attentionRing(marks, tb.c, Math.max(tb.w, tb.h) * 0.62, { hot: true });
    if (!cur) return;
    const ctr = c => { const t = r.tl(c); return { x: t.x + (W * gs) / 2, y: t.y + (H * gs) / 2 }; };
    const legal = r.bad >= 0 ? r.cells.slice(0, r.bad) : r.cells, illegal = r.bad >= 0 ? r.cells.slice(r.bad) : [];
    // L2 B: the squares it may end on, a thin gold outline each (the one chosen is the gold frame below); a click on one ends the Charge there
    for (const n of info?.ends ?? []) { if (n === cur.chosen || info.full.cells[n] === cur.stop) continue; const t = r.tl(info.full.cells[n]); gfx.lineStyle(1.5, MK.GOLD, 0.6); gfx.drawRect(t.x + 6, t.y + 6, W * gs - 12, H * gs - 12); }
    // the straight line in pale ink, a dot a square; past the stop, faint red; a red cross where it is blocked
    gfx.lineStyle(5, MK.INK, short ? 0.45 : 1);
    legal.forEach((c, k) => { const p = ctr(c); if (k) gfx.lineTo(p.x, p.y); else gfx.moveTo(p.x, p.y); });
    gfx.lineStyle(0); legal.slice(1).forEach(c => { const p = ctr(c); gfx.beginFill(MK.INK, short ? 0.45 : 1).drawCircle(p.x, p.y, Math.max(4, gs * 0.07)).endFill(); });
    if (illegal.length) {
      gfx.lineStyle(2, MK.RED, 0.45); const p0 = ctr(legal.at(-1) ?? r.cells[0]); gfx.moveTo(p0.x, p0.y); for (const c of illegal) { const p = ctr(c); gfx.lineTo(p.x, p.y); }
      const x0 = ctr(illegal[0]), k = gs * 0.18; gfx.lineStyle(4, MK.RED, 1).moveTo(x0.x - k, x0.y - k).lineTo(x0.x + k, x0.y + k).moveTo(x0.x + k, x0.y - k).lineTo(x0.x - k, x0.y + k);
    }
    // the faint portrait where it stops
    try { if (cur.stop && !short) { const t = r.tl(cur.stop), sp = ghostSprite(doc, { x: t.x, y: t.y, w: W * gs, h: H * gs }); if (sp) marks.addChildAt(sp, 0); } } catch (e) { /* no picture */ }
    if (cur.stop && !short) { const t = r.tl(cur.stop); gfx.lineStyle(3, MK.GOLD, 1); gfx.drawRect(t.x + 2, t.y + 2, W * gs - 4, H * gs - 4); }   // v0.0.466: where it stops, outlined in gold
    if (cur.stop) {
      const p = ctr(cur.stop), who = cur.inReach.some(t => t.id === target.id);
      const lines = short ? ["Too close", `a Charge moves at least ${ch.min}`] : (blocked || !who) ? [`Stops after ${cur.stopSq}`, who ? `${target.name} in ${RW}` : `${target.name} not in ${RW}: disrupted`] : [`${r.sq} squares · in ${RW}`, `then Basic Attack (1A) on ${target.name}`];
      const pl = MK.plate(lines, { fs, warn: blocked || short || !who }); pl.position.set(p.x, p.y - (H * gs) / 2 - 4); marks.addChild(pl);
    }
    setGo({ target: true, short, blocked: blocked || !cur.inReach.some(t => t.id === target.id) });   // v0.0.592: one word, "Charge", in every state
    keys.innerHTML = short ? "<kbd>Esc</kbd> Give up" : "<kbd>Enter</kbd> Charge · <kbd>Tab</kbd> Tie · <kbd>Esc</kbd> Give up";
  };
  const setTarget = async t => {
    target = t; endAt = -1;
    // a line its own side can't run (stopped before the minimum) and the other side can: that side first
    try { const l = computeFor(t, side).def, o = side === "left" ? "right" : "left"; if (l.stopSq + 1e-6 < ch.min && computeFor(t, o).def.stopSq + 1e-6 >= ch.min) side = o; } catch (e) { /* keep the side */ }
    try { await c.setFlag(F, "charge", { ...ch, targetId: t.id }); ch.targetId = t.id; } catch (e) { /* the flag is only a record */ }
    cur = computeTarget(); draw();
  };
  const flip = () => { side = side === "left" ? "right" : "left"; endAt = -1; if (target) cur = computeTarget(); draw(); };
  bar.querySelector(".lb-tie").addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); if (cur?.path?.ties) flip(); });   // v0.0.592 (P12 C): one button that flips
  bar.querySelector(".lb-give").addEventListener("click", ev => { ev.preventDefault(); close(true); });
  // v0.0.343 (Lucas, playtest 4): "Charge!" next to Give up: the line shown (toward the target, or the last square pointed at) goes, as a confirmed click
  bar.querySelector(".lb-w-go").addEventListener("click", async ev => { ev.preventDefault(); ev.stopPropagation(); await confirm(); });
  // the target you set is the Charge's enemy (one it can Charge; you and your allies are left alone)
  const onTarget = (user, tok, on) => { if (user !== game.user || !on || !tok || tok.id === doc.id) return; if (tok.id !== target?.id && cands.some(x => x.ok && x.t.id === tok.id)) setTarget(tok); };
  const targetHook = Hooks.on("targetToken", onTarget);
  // v0.0.592 (L2 B): an end square clicked on the map ends the Charge there (the gold frame moves to it); clicked again, the Charge goes. The
  // creature stays selected (Foundry's click on an empty square releases it: it is controlled again at once)
  const held = (canvas.tokens?.controlled ?? []).map(t => t.id);
  const reselect = () => { try { for (const id of held) { const t = canvas.tokens?.get?.(id); if (t && !t.destroyed && !t.controlled) t.control?.({ releaseOthers: false }); } } catch (e) { /* gone */ } };
  const down = ev => {
    if (ev.button !== 0 || !target || !info || offMap(ev, canvas.app?.view)) return;
    const p = ev.getLocalPosition ? ev.getLocalPosition(canvas.stage) : ev.data.getLocalPosition(canvas.stage);
    const n = chargeEndAt(info.full.cells, info.ends, cellAt(p), W, H);
    if (n < 0) return;
    setTimeout(reselect, 0); setTimeout(reselect, 250);
    if (cur?.chosen === n || (cur && info.full.cells[n] === cur.stop && endAt < 0)) { confirm(); return; }
    endAt = n; cur = computeTarget(); draw();
  };
  const move_ = ev => { if (!info || !target || offMap(ev, canvas.app?.view)) return; const p = ev.getLocalPosition ? ev.getLocalPosition(canvas.stage) : ev.data.getLocalPosition(canvas.stage); try { canvas.app.view.style.cursor = chargeEndAt(info.full.cells, info.ends, cellAt(p), W, H) >= 0 ? "pointer" : ""; } catch (e) { /* gone */ } };
  canvas.stage.on("pointerdown", down);
  canvas.stage.on("pointermove", move_);
  const confirm = async () => {
    if (!target || !cur) return;
    const r = cur.path;
    if (r.cells.length < 2 || (r.bad < 0 && !cur.tooFar && r.sq + 1e-6 < ch.min)) return;
    const go = cur;
    close(false);
    await runCharge(c, doc, go, reach);
  };
  const key_ = ev => {
    if (ev.key === "Escape") { ev.preventDefault(); ev.stopImmediatePropagation(); close(true); }
    if (ev.key === "Enter" && !/input|textarea/i.test(ev.target?.tagName ?? "")) { ev.preventDefault(); ev.stopImmediatePropagation(); confirm(); }   // v0.0.461: Enter confirms
    if (ev.key === "Tab") { ev.preventDefault(); ev.stopImmediatePropagation(); if (cur?.path.ties) flip(); }
  };
  const close = giveUp => {
    try { Hooks.off("targetToken", targetHook); } catch (e) { /* gone */ }
    try { Hooks.off("hoverToken", hoverHook); } catch (e) { /* gone */ }
    try { canvas.stage.off("pointerdown", down); canvas.stage.off("pointermove", move_); } catch (e) { /* gone */ }
    window.removeEventListener("keydown", key_, true);
    try { gfx.destroy(); marks.destroy({ children: true }); } catch (e) { /* gone */ }
    try { canvas.app.view.style.cursor = ""; } catch (e) { /* gone */ }
    bar.remove();
    if (dockHook !== null) { try { Hooks.off("controlToken", dockHook); } catch (e) { /* gone */ } dockHook = null; }   // v0.0.512
    try { (globalThis.__twod12Hud ?? hud)?.hudAsking?.(false); } catch (e) { /* gone */ }
    chargePick = null;
    if (giveUp) endMovement(c.id).catch(() => {});
  };
  window.addEventListener("keydown", key_, true);
  chargePick = { c, close, bar };
  // v0.0.516: a creature you already target, that it can Charge, is its enemy at once
  if (target && !cands.some(x => x.ok && x.t.id === target.id)) target = null;   // v0.0.592: never one it can't Charge
  if (!target) { const tg = [...(game.user?.targets ?? [])].filter(t => t.id !== doc.id && cands.some(x => x.ok && x.t.id === t.id)); if (tg.length === 1) { target = tg[0]; c.setFlag(F, "charge", { ...ch, targetId: target.id }).catch(() => {}); } }
  if (target) { cur = computeTarget(); }
  draw();
  return true;
}

/**
 * Pure (v0.0.986; Lucas's log: every Charge read "P6 to P6"): where a line's move ended. doc.x can still be the first square here (the animation), so it is
 * the saved position when that has left the first square (a move stopped on the way too), else the line's own last square.
 */
export function settledAt(doc, go) {
  const s = doc?._source, line = go.path ?? go, first = line.tl(line.cells[0]);
  const moved = s && first && Number.isFinite(s.x) && Number.isFinite(s.y) && (Math.abs(s.x - first.x) > 1 || Math.abs(s.y - first.y) > 1);
  return { ...(moved ? { x: s.x, y: s.y } : line.tl(go.stop)), elevation: s?.elevation ?? doc?.elevation };
}

/** Moves the token along the Charge's squares (to its last legal one), spends the movement, and checks Reach for the Weapon Attack (1A). */
async function runCharge(c, doc, go, reach) {
  const r = go.path, end = r.bad >= 0 ? r.bad - 1 : r.cells.length - 1;
  const points = r.cells.slice(1, end + 1).map(cell => r.tl(cell));
  if (!points.length) return endMovement(c.id);
  const chargeMsgId = c.getFlag(F, "charge")?.messageId ?? "";   // v0.0.512: its card, for the HUD's Basic Attack (1A)
  const chargeWith = c.getFlag(F, "charge")?.use ?? {};   // v0.0.532: the weapon chosen for its stop
  // v0.0.617 (Lucas, checklist v0.0.616 mg-pt23-log: "charge doesnt say who it charged against in the log"): the Charge's line names its enemy
  const chargeVs = (() => { try { return canvas.tokens?.get?.(c.getFlag(F, "charge")?.targetId)?.name ?? ""; } catch (e) { return ""; } })();
  await c.unsetFlag(F, "charge").catch(() => {});
  if (r.bad >= 0) await postCard("Charge", `${esc(c.name)}'s Charge stops early`, `${esc(r.problem[0].toUpperCase() + r.problem.slice(1))}: it ends on the last legal square (${go.stopSq} squares).`, "chargemsg");
  const chargeFrom = tokenSquare(doc);   // v0.0.712
  await moveThrough(doc, points, "own", { charge: true });
  // The Charge is one movement: its free squares are spent (the rest is dropped).
  await chargeMovement(c, go.stopSq, null, { logMode: "Charge", logVs: chargeVs, at: { from: chargeFrom, to: tokenSquare(doc, settledAt(doc, go)) } });
  await c.update({ [`flags.${F}.freeMove`]: 0 });
  clearRange();
  chargeFollowUp(c, doc, reach, go.stopTl, chargeMsgId, chargeWith);
}

/**
 * v0.0.714 (A2, Lay on Hands' Setup: "You Advance 5 squares in a straight line toward the target"):
 * Reuses Charge's straight-line tool (chargeAims, chargePath with allowDt, chargeEndAt, moveThrough, chargeMovement)
 * so a straight-line Advance cannot be dragged off-line. free: its squares cost no AP (a Setup's; a chip's were granted before). Resolves true on confirm (moving along the line), false on cancel.
 */
export async function pickStraightLine(actor, token, { max = 5, target = null, title = "Advance", text = "", item = null, free = false } = {}) {
  const doc = token?.document ?? token;
  if (!doc || !canvas?.ready) return true;
  if (chargePick) chargePick.close(false);
  const c = game.combat?.started ? combatantOf(actor, game.combat) : null;
  const par0 = c ? diagParOf(c) : 0;
  const a = cellAt({ x: doc.x + 2, y: doc.y + 2 });
  const W = Math.max(1, Math.round(doc.width ?? 1)), H = Math.max(1, Math.round(doc.height ?? 1));
  const footOf = cell => { const out = []; for (let di = 0; di < H; di++) for (let dj = 0; dj < W; dj++) out.push(`${cell.i + di},${cell.j + dj}`); return out; };
  const taken = () => { const set = new Set(); for (const t of canvas.tokens?.placeables ?? []) { if (t.id === doc.id || t.document?.hidden || wayKind(t, doc) === "none") continue; for (const x of tokenCells(t)) set.add(`${x.i},${x.j}`); } return set; };
  const tl0 = cell => canvas.grid.getTopLeftPoint({ i: cell.i, j: cell.j });
  const limit = emanationCells(tokenCells(doc), Math.max(0, Math.floor(num(max))));
  const cands = (canvas.tokens?.placeables ?? []).filter(t => t.id !== doc.id && t.actor && !t.document?.hidden && t.visible !== false && wayKind(t, doc) !== "none");
  let tgt = target && target.id !== doc.id ? target : (cands.length === 1 ? cands[0] : null);
  let side = "left", info = null, cur = null, endAt = -1;

  const computeAim = (t, sd, aim) => {
    const full = chargePath(doc, a, aim, sd, { allowDt: true, par0 });
    const sqs = full.sqs ?? full.cells.map(cl => measureSquares(tl0(a), tl0(cl)));
    const tCells = new Set(tokenCells(t).map(x => `${x.i},${x.j}`));
    let last = full.bad >= 0 ? full.bad - 1 : full.cells.length - 1;
    while (last > 0 && (sqs[last] > max + 1e-6 || footOf(full.cells[last]).some(k => tCells.has(k)))) last--;
    const occ = taken();
    const ends = [0];
    for (let n = 1; n <= last; n++) if (!footOf(full.cells[n]).some(k => occ.has(k))) ends.push(n);
    const defIdx = ends.at(-1) ?? 0;
    return { full, sqs, ends, defIdx };
  };
  const computeFor = (t, sd) => {
    const aims = chargeAims(a, W, H, tokenCells(t));
    let best = null;
    for (const aim of aims) {
      const r = computeAim(t, sd, aim);
      if (!best || r.defIdx > best.defIdx) best = r;
      if (r.full.bad < 0 && r.defIdx > 0) return r;
    }
    return best ?? computeAim(t, sd, { i: a.i, j: a.j });
  };
  const pickAt = (inf, n) => {
    const cells = inf.full.cells.slice(0, n + 1), stop = cells[n], stopSq = inf.sqs[n] ?? 0;
    return { cells, stop, stopSq, ties: inf.full.ties, bad: inf.full.bad, problem: inf.full.problem, chosen: n, tl: tl0 };
  };
  const computeTarget = () => {
    if (!tgt) return null;
    info = computeFor(tgt, side);
    const n = endAt >= 0 && info.ends.includes(endAt) ? endAt : info.defIdx;
    return pickAt(info, n);
  };

  let back = async () => {};
  try { back = await (await import("./template.mjs")).stepAside(); } catch (e) { /* nothing to minimize */ }

  const res = await new Promise(resolve => {
    const gfx = new PIXI.Graphics(); gfx.eventMode = "none"; MK.addOnTop(gfx);
    const marks = new PIXI.Container(); marks.eventMode = "none"; MK.addOnTop(marks);
    const gsz = () => canvas.grid?.size ?? 100;
    const bar = document.createElement("div");
    bar.className = "twod12-linebar twod12-chargebar";
    bar.innerHTML = askHtml({
      icon: "fa-person-running", head: esc(title), text: esc(text || `Advance up to ${max} squares in a straight line toward the target.`), lines: 2,
      opts: "", optsCls: "lb-cl lb-chg", keys: "",
      left: `<button type="button" class="lb-w-go fill" disabled>Advance</button>${tieFlipHtml(false)}`,
      give: `<button type="button" class="lb-give">Cancel the Action</button>`
    });
    const hud = globalThis.__twod12Hud ?? null, slot = hud?.hudAskSlot?.() ?? null, inSide = !!slot?.classList?.contains("hb-ask");
    if (slot) { bar.classList.add("in-hud"); bar.classList.toggle("in-side", inSide); slot.append(bar); hud.hudAsking(true, inSide); } else document.body.append(bar);
    const hd = bar.querySelector(".lb-head");
    if (hd) hd.innerHTML = `<b>${item?.uuid ? cardLink(title, item.uuid) : esc(title)}</b> <span class="lb-tag">Straight line &middot; up to ${max} sq</span>`;

    const draw = () => {
      gfx.clear();
      for (const ch2 of marks.removeChildren()) ch2.destroy?.({ children: true });
      const gs = gsz(), fs = Math.max(13, Math.round(gs * 0.18));
      outlineCells(gfx, limit, { color: MK.INK, width: 2, alpha: 0.7 });
      const go = bar.querySelector(".lb-w-go"), keys = bar.querySelector(".lb-keys");
      setTieFlip(bar.querySelector(".lb-tie"), !!cur?.ties, side);
      const pickEl = bar.querySelector(".lb-opts");
      if (pickEl) {
        pickEl.innerHTML = tgt ? "" : cands.map((t, k) => creatureRowHtml({ id: t.id, label: t.name, img: tokenPic(t) || t.actor?.img || "", num: String(k + 1), hideName: !tokenNameShown(t), on: false, off: false })).join("");
      }
      if (!tgt || !cur) {
        go.disabled = true; go.textContent = "Advance";
        keys.innerHTML = "<kbd>Esc</kbd> Cancel";
        return;
      }
      const ctr = cl => { const t = tl0(cl); return { x: t.x + (W * gs) / 2, y: t.y + (H * gs) / 2 }; };
      for (const n of info?.ends ?? []) {
        if (n === cur.chosen) continue;
        const t = tl0(info.full.cells[n]);
        gfx.lineStyle(1.5, MK.GOLD, 0.6); gfx.drawRect(t.x + 6, t.y + 6, W * gs - 12, H * gs - 12);
      }
      if (cur.cells.length > 1) {
        gfx.lineStyle(5, MK.INK, 1);
        cur.cells.forEach((cl, k) => { const p = ctr(cl); if (k) gfx.lineTo(p.x, p.y); else gfx.moveTo(p.x, p.y); });
        gfx.lineStyle(0);
        cur.cells.slice(1).forEach(cl => { const p = ctr(cl); gfx.beginFill(MK.INK, 1).drawCircle(p.x, p.y, Math.max(4, gs * 0.07)).endFill(); });
      }
      if (cur.bad >= 0 && info.full.cells[cur.bad]) {
        const x0 = ctr(info.full.cells[cur.bad]), k = gs * 0.18;
        gfx.lineStyle(4, MK.RED, 1).moveTo(x0.x - k, x0.y - k).lineTo(x0.x + k, x0.y + k).moveTo(x0.x + k, x0.y - k).lineTo(x0.x - k, x0.y + k);
      }
      if (cur.stop) {
        try { if (cur.chosen > 0) { const t = tl0(cur.stop), sp = ghostSprite(doc, { x: t.x, y: t.y, w: W * gs, h: H * gs }); if (sp) marks.addChildAt(sp, 0); } } catch (e) { /* no picture */ }
        const t = tl0(cur.stop);
        gfx.lineStyle(3, MK.GOLD, 1); gfx.drawRect(t.x + 2, t.y + 2, W * gs - 4, H * gs - 4);
        const p = ctr(cur.stop);
        const pl = MK.plate([cur.stopSq ? `${cur.stopSq} square${cur.stopSq === 1 ? "" : "s"} toward ${tgt.name}` : `Stay (0 squares)`], { fs, warn: false });
        pl.position.set(p.x, p.y - (H * gs) / 2 - 4);
        marks.addChild(pl);
      }
      go.disabled = false;
      go.textContent = cur.stopSq ? `Advance ${cur.stopSq} sq` : "Continue";
      keys.innerHTML = "<kbd>Enter</kbd> Confirm &middot; <kbd>Tab</kbd> Tie &middot; <kbd>Esc</kbd> Cancel";
    };

    const pickEl = bar.querySelector(".lb-opts");
    pickEl?.addEventListener("click", ev => {
      const b = ev.target.closest(".lb-opt[data-id]"); if (!b || b.disabled) return;
      ev.preventDefault(); ev.stopPropagation();
      const t = canvas.tokens?.get?.(b.dataset.id); if (t && t.id !== doc.id) { tgt = t; endAt = -1; cur = computeTarget(); draw(); }
    });
    const onTarget = (user, tok, on) => { if (user !== game.user || !on || !tok || tok.id === doc.id) return; tgt = tok; endAt = -1; cur = computeTarget(); draw(); };
    const targetHook = Hooks.on("targetToken", onTarget);
    const flip = () => { side = side === "left" ? "right" : "left"; endAt = -1; if (tgt) cur = computeTarget(); draw(); };
    bar.querySelector(".lb-tie").addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); if (cur?.ties) flip(); });
    const confirm = async () => {
      if (!tgt || !cur) return;
      const go = cur;
      close(null);
      const points = go.cells.slice(1).map(cl => tl0(cl));
      if (points.length) {
        const fromSq = tokenSquare(doc);
        if (c) newMoveAction(c.id);
        await moveThrough(doc, points, "own");
        // v0.1.25: the squares moved are given and paid at once: none is left over, another movement's free squares stay, and Move back has none to return
        if (c && free) await c.update(grantUpdate({ kind: "walk", had: c.getFlag("twod12", "freeMove"), n: go.stopSq }));
        if (c) await chargeMovement(c, go.stopSq, null, { logMode: "Advance", at: { from: fromSq, to: tokenSquare(doc, settledAt(doc, go)) } });
      }
      resolve(true);
    };
    const close = cancelVal => {
      try { Hooks.off("targetToken", targetHook); } catch (e) { /* gone */ }
      try { canvas.stage.off("pointerdown", down); canvas.stage.off("pointermove", move_); } catch (e) { /* gone */ }
      window.removeEventListener("keydown", key_, true);
      try { gfx.destroy(); marks.destroy({ children: true }); } catch (e) { /* gone */ }
      try { canvas.app.view.style.cursor = ""; } catch (e) { /* gone */ }
      bar.remove();
      try { (globalThis.__twod12Hud ?? hud)?.hudAsking?.(false); } catch (e) { /* gone */ }
      if (chargePick?.bar === bar) chargePick = null;
      if (cancelVal !== null) resolve(cancelVal);
    };
    bar.querySelector(".lb-give").addEventListener("click", ev => { ev.preventDefault(); close(false); });
    bar.querySelector(".lb-w-go").addEventListener("click", async ev => { ev.preventDefault(); ev.stopPropagation(); await confirm(); });
    const down = ev => {
      if (ev.button !== 0 || !tgt || !info || offMap(ev, canvas.app?.view)) return;
      const p = ev.getLocalPosition ? ev.getLocalPosition(canvas.stage) : ev.data.getLocalPosition(canvas.stage);
      const n = chargeEndAt(info.full.cells, info.ends, cellAt(p), W, H);
      if (n < 0) return;
      if (cur?.chosen === n) { confirm(); return; }
      endAt = n; cur = computeTarget(); draw();
    };
    const move_ = ev => { if (!info || !tgt || offMap(ev, canvas.app?.view)) return; const p = ev.getLocalPosition ? ev.getLocalPosition(canvas.stage) : ev.data.getLocalPosition(canvas.stage); try { canvas.app.view.style.cursor = chargeEndAt(info.full.cells, info.ends, cellAt(p), W, H) >= 0 ? "pointer" : ""; } catch (e) { /* gone */ } };
    canvas.stage.on("pointerdown", down);
    canvas.stage.on("pointermove", move_);
    const key_ = ev => {
      if (ev.key === "Escape") { ev.preventDefault(); ev.stopImmediatePropagation(); close(false); }
      if (ev.key === "Enter" && !/input|textarea/i.test(ev.target?.tagName ?? "")) { ev.preventDefault(); ev.stopImmediatePropagation(); confirm(); }
      if (ev.key === "Tab") { ev.preventDefault(); ev.stopImmediatePropagation(); if (cur?.ties) flip(); }
    };
    window.addEventListener("keydown", key_, true);
    chargePick = { c, close: () => close(false), bar };
    cur = computeTarget();
    draw();
  });

  await back();
  return res;
}
