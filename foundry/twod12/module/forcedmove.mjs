// v0.0.835 (the movement reorganization, step 10; foundry/move-audit.md): Forced Movement's flow and its map tools.
// @Move[pushed|pulled|slid|reposition] chips (pushFlow): the order of several creatures (orderForced, v0.0.842), who is moved (pushPicker), Steadiness, an Immobilized creature's check, the squares
// it can end on shown on the map (choosePush for a Pushed or a Pulled, choosePath for a Slid or a Reposition), the move itself (moveThrough,
// as moveops.mjs "forced": no payment, no movement Reaction), Collision and its damage. Then the GM's Alt-drag, which moves any token as
// Forced Movement (forcedDrag, with its preview). The geometry is forcedgeo.mjs (pure); what blocks a forced move is move.mjs's (forcedWays).
import { tokenPic, ghostSprite } from "./tokenpic.mjs";   // v0.0.956: a token's picture at its size
import * as MK from "./mapmark.mjs";
import { esc } from "./roll.mjs";
import { fillCells, tokenCells, cellCenter, outlineCells, tokensInEmanation, cellAt, emanationCells } from "./template.mjs";
import { homePos } from "./lean.mjs";
import { TWOD12 } from "./config.mjs";
import { shiftKey, analyzePath, repositionShifts, pushShifts, pullShifts, pullIntoOrigin, pathStepProblem, pathChoice, lineShifts } from "./forcedgeo.mjs";
import { moveOpts, repositionOpts } from "./moveops.mjs";
import { forcedDir, offMap, forcedStat, setPathFlip, pathFlipHtml, forcedLine, askHtml } from "./sitframe.mjs";
import { tokenSquare, logPush, logDamageCard } from "./enclog.mjs";
import { stepCorners, solidCorner, creatureIn } from "./corners.mjs";
import { holdTokenClicks, wentTo } from "./util.mjs";
import { hazardIn } from "./areafx.mjs";
import { holds, pullAgainst, pullDc, pullFree } from "./held.mjs";
import { tierDistance } from "./inline.mjs";
import { steadinessOf } from "./defense.mjs";
import { pingLink, cardLink } from "./sitnames.mjs";
import { lineSteps } from "./linearea.mjs";
import { hasCore } from "./rulequery.mjs";
import { coverFromPoint } from "./cover.mjs";
import { dealDamageEx } from "./damage.mjs";
import { tokenOf, warn, targetTokens, contextActor, wallBetween, forcedWays, post, collisionWay, spaceInWall, moveDistance, heldMoveOutcome, heldDc, actionUuidOf, actionNameOf } from "./move.mjs";
import { sysLine } from "./sysmsg.mjs";
import { squaresLeft, shiftsInto, startOrigin, nearStart, onSide } from "./stood.mjs";

const F = "twod12", SOCKET = "system.twod12", num = v => Number(v) || 0;
function gfxLine(g, pts, color, width, alpha = 1) {
  if (pts.length < 2) return;
  if (typeof g.lineStyle === "function") { g.lineStyle(width, color, alpha); g.moveTo(pts[0].x, pts[0].y); for (const p of pts.slice(1)) g.lineTo(p.x, p.y); }
  else { g.moveTo(pts[0].x, pts[0].y); for (const p of pts.slice(1)) g.lineTo(p.x, p.y); g.stroke({ width, color, alpha }); }
}

const MOVE_LABEL = { push: "Pushed", pull: "Pulled", slid: "Slid", reposition: "Reposition" };

/**
 * v0.0.335 (Lucas: "Push needs a more detailed HUD like Evade / Advance: the movement, an End forced movement, maybe a link to the book"): the bottom
 * bar of a Forced Movement being chosen, in the Line bar's look: who moves, how far and from whom, the hovered square's result (updated as the
 * pointer moves), the book's rule, and End forced movement (it moves 0: a Forced Movement's value is a maximum). Returns { set(text), close() }.
 */
function forcedBar(mode, target, origin, N, onEnd) {
  if (typeof document === "undefined") return { set() {}, warn() {}, close() {} };
  document.querySelector(".twod12-forcedbar")?.remove();
  const label = mode === "reposition" ? "Repositioned" : MOVE_LABEL[mode];
  // v0.0.530 (Lucas on v0.0.529, sf-forced, his picture: the text began "in any direction: ..." under its title): the title says who moves and how
  // far, the text is a sentence of its own (capitalized), never the rest of the title's sentence
  // v0.0.591 (the Situational tab, G3 / P10 A and Lucas's batch 3): no small print and no how-to: the direction alone ("Away from X.", "Toward X.",
  // "In any direction.", "Within the area."), on the count's line when both fit one line (sitframe.mjs forcedLine), else the text; the status is
  // the count only ("Push 3 squares"), never the Collision's damage (the map's plate shows it)
  const line = forcedLine(mode, forcedDir(mode, esc(origin.name)), N);
  const bar = document.createElement("div");
  bar.className = "twod12-linebar twod12-setupbar twod12-forcedbar";
  // v0.0.529 (the sit-fixed mockup, rule A): the title "X is Pushed up to N squares", the text the rest (the Rules button opens the book), the
  // status a line of its own, the keys, then Rules and Back a step (off until a step was clicked) at the left, Don't move it at the right end
  // (v0.0.591: "Take back a step" is "Back a step": at 12 px the three buttons fit one row)
  const steps = mode === "slid" || mode === "reposition";
  bar.innerHTML = askHtml({ icon: mode === "pull" ? "fa-hand-back-fist" : "fa-hand", head: `${esc(target.name)} <span class="lb-pl">is ${label} up to ${N} square${N === 1 ? "" : "s"}</span>`,
    text: line.text, lines: 2,
    stat: line.stat(0), statCls: "res lb-now",
    keys: `${steps ? "<kbd>Enter</kbd> Move \u00b7 <kbd>Backspace</kbd> Back a step \u00b7 " : ""}<kbd>Esc</kbd> Don't move it`,   // v0.0.461 (the map notes, f / h)
    left: '<button type="button" class="lb-go lb-book"><i class="fa-solid fa-book-open"></i> Rules</button>'
      + (mode === "push" || mode === "pull" ? pathFlipHtml(false) : "")   // v0.0.593 (G3 / L3 B): the path, one button that flips (Tab too)
      + (steps ? '<button type="button" class="lb-go lb-back" disabled><i class="fa-solid fa-rotate-left"></i> Back a step</button>' : ""),
    give: '<button type="button" class="lb-give lb-end">Don\'t move it</button>' });
  // v0.0.404 (Lucas: "Put this in the HUD area as well, that area will become the area for stuff like this"): in the HUD's side panel when a
  // creature's bar is shown (else its middle), as the pick bar; at the bottom with no HUD
  let hud = null, side = false;
  try { hud = globalThis.__twod12Hud ?? null; } catch (e) { hud = null; }
  const slot = hud?.hudAskSlot?.() ?? null;
  if (slot) { side = !!slot.classList?.contains("hb-ask"); bar.classList.add("in-hud"); bar.classList.toggle("in-side", side); slot.append(bar); hud.hudAsking(true, side); } else document.body.append(bar);
  bar.querySelector(".lb-book").addEventListener("click", ev => { ev.preventDefault(); import("./inline.mjs").then(m => m.openBook({ ref: mode === "pull" ? "Pulled" : mode === "slid" ? "Slid" : mode === "push" ? "Pushed" : "Forced Movement", doc: "Chapter 3, Forced Movement" })).catch(() => {}); });
  bar.querySelector(".lb-end").addEventListener("click", ev => { ev.preventDefault(); onEnd?.(); });
  const now = bar.querySelector(".lb-now");
  // set(n): the status for n squares (0: none yet); warn(text): why a square can't be taken, in the warning color, on the same line
  return { set: n => { if (!now) return; now.innerHTML = line.stat(n); now.classList.remove("lb-warn"); }, warn: t => { if (!now) return; now.textContent = t ?? ""; now.classList.add("lb-warn"); }, canBack: on => { const b = bar.querySelector(".lb-back"); if (b) b.disabled = !on; }, close: () => { bar.remove(); try { (globalThis.__twod12Hud ?? hud)?.hudAsking?.(false); } catch (e) { /* gone */ } }, onBack: f => bar.querySelector(".lb-back")?.addEventListener("click", ev => { ev.preventDefault(); f(); }),
    setPath: (tie, pref) => setPathFlip(bar.querySelector(".lb-path"), tie, pref), onPath: f => bar.querySelector(".lb-path")?.addEventListener("click", ev => { ev.preventDefault(); f(); }) };
}

/**
 * Pure (v0.0.498, Pass 3): map a hovered grid cell to a Push/Pull/Reposition shift node.
 * For 1x1 targets, uses exact top-left offset. For Large+ (2x2, 3x3) targets, measures directional
 * offset from the target's nearest outer edge so hovering any side/diagonal square aims cleanly,
 * with a footprint-coverage fallback for edge cells.
 */
export function pushNodeForCell(map, cells, hovered) {
  if (!map || !cells?.length || !hovered) return null;
  if (cells.length === 1) return map.get(shiftKey({ di: hovered.i - cells[0].i, dj: hovered.j - cells[0].j })) ?? null;
  let minI = Infinity, maxI = -Infinity, minJ = Infinity, maxJ = -Infinity;
  for (const c of cells) {
    if (c.i < minI) minI = c.i;
    if (c.i > maxI) maxI = c.i;
    if (c.j < minJ) minJ = c.j;
    if (c.j > maxJ) maxJ = c.j;
  }
  const di = hovered.i < minI ? hovered.i - minI : hovered.i > maxI ? hovered.i - maxI : 0;
  const dj = hovered.j < minJ ? hovered.j - minJ : hovered.j > maxJ ? hovered.j - maxJ : 0;
  if (di === 0 && dj === 0) return null;
  const direct = map.get(shiftKey({ di, dj }));
  if (direct && direct.steps) return direct;
  const ci = (minI + maxI) / 2, cj = (minJ + maxJ) / 2;
  let best = null, bestDist = Infinity;
  for (const n of map.values()) {
    if (!n.steps) continue;
    if (!cells.some(c => c.i + n.di === hovered.i && c.j + n.dj === hovered.j)) continue;
    const d = Math.hypot(ci + n.di - hovered.i, cj + n.dj - hovered.j);
    if (d < bestDist - 1e-6 || (Math.abs(d - bestDist) <= 1e-6 && n.steps > (best?.steps ?? 0))) { best = n; bestDist = d; }
  }
  return best;
}

/**
 * Drag the target to a square: only the squares the movement allows (Pushed: away from the origin; Pulled: toward it, or the origin's own square
 * for a Collision; Reposition: the old square in an Emanation) within N steps. Resolves to { path, result } or null.
 */
function choosePush(origin, target, N, mode = "push") {
  const repo = mode === "reposition", pull = mode === "pull";
  return new Promise(resolve => {
    const cells = tokenCells(target), tl = { i: Math.min(...cells.map(c => c.i)), j: Math.min(...cells.map(c => c.j)) };
    const oCells = tokenCells(origin);
    const map = repo ? repositionShifts(cells, oCells, N, origin.actor?.system?.reach ?? 1) : pull ? pullShifts(cells, oCells, N) : pushShifts(cells, oCells, N);
    // The origin is a creature in the way of a Pulled aimed at its own square (both take damage); a Pushed moves away from it.
    // v0.0.532 (Chapter 3, Collision): a dead creature is not in the way, a Prone or Unconscious one is passed through (passAt), not ended in;
    // v0.0.533: the moved one (dead or Down too) is never among them (forcedWays)
    const wayOf = t => (t.id === origin.id ? "block" : collisionWay(t));
    const occupiedAll = forcedWays(canvas.tokens.placeables, target.id, { originId: origin.id, originIn: repo || pull }).map(o => ({ ...o, set: new Set(tokenCells(o.t).map(c => `${c.i},${c.j}`)) }));
    const occupied = occupiedAll.filter(o => o.way === "block"), lying = occupiedAll.filter(o => o.way === "pass");
    const passAt = sh => lying.some(o => cells.some(c => o.set.has(`${c.i + sh.di},${c.j + sh.dj}`)));
    const pt = sh => {
      const pts = cells.map(c => cellCenter(c.i + sh.di, c.j + sh.dj));
      return { x: pts.reduce((a, p) => a + p.x, 0) / pts.length, y: pts.reduce((a, p) => a + p.y, 0) / pts.length };
    };
    const covered = [...new Map([...map.values()].flatMap(n => cells.map(c => ({ i: c.i + n.di, j: c.j + n.dj }))).map(c => [`${c.i},${c.j}`, c])).values()];
    const creatureAt = sh => occupied.find(o => cells.some(c => o.set.has(`${c.i + sh.di},${c.j + sh.dj}`)))?.t ?? null;
    // The whole creature must fit: every square it occupies is tested against walls (a Forced Movement never squeezes), and against the corners it cuts.
    const wallsOn = (a, b) => cells.some(c => wallBetween(cellCenter(c.i + a.di, c.j + a.dj), cellCenter(c.i + b.di, c.j + b.dj)));
    const w = Math.max(1, Math.round(target.document.width ?? 1)), h = Math.max(1, Math.round(target.document.height ?? 1));
    const cornerAt = (a, b) => stepCorners({ i: tl.i + a.di, j: tl.j + a.dj }, { i: tl.i + b.di, j: tl.j + b.dj }, { w, h, solidAt: solidCorner, creatureAt: c => { const t = creatureIn(c, [target]); return t && wayOf(t) === "block" ? t : null; } });   // v0.0.532
    const gfx = new PIXI.Graphics();
    MK.addOnTop(gfx);
    const prevInteractive = holdTokenClicks();   // v0.0.617: counted (util.mjs)
    let current = null;
    const fbar = forcedBar(mode, target, origin, N, () => done({ ended: true }));   // v0.0.335: the bottom bar
    // v0.0.250 (Lucas): an origin that is not a creature on the map (an area's center) is shown while the Push is chosen: its squares in gold and a diamond on the point
    const ghostOrigin = !canvas.tokens.get(origin.id);
    const originMark = () => {
      if (!ghostOrigin) return;
      fillCells(gfx, oCells, 0xf1c84b, 0.25); outlineCells(gfx, oCells, { color: 0xf1c84b, width: 2 });
      const pts = oCells.map(c => cellCenter(c.i, c.j)), cx = pts.reduce((a, p) => a + p.x, 0) / pts.length, cy = pts.reduce((a, p) => a + p.y, 0) / pts.length, r = canvas.grid.size * 0.22;
      gfxLine(gfx, [{ x: cx, y: cy - r }, { x: cx + r, y: cy }, { x: cx, y: cy + r }, { x: cx - r, y: cy }, { x: cx, y: cy - r }], 0xf1c84b, 4, 0.95);
    };
    // v0.0.461 (the map notes' redesign, f; Lucas: one set of colors for every kind): the squares to click are gold (a choice for you), the
    // origin's pale ring, the path in pale ink with an arrow pointing away (Pushed) or toward (Pulled), red where it stops; the result on a plate
    const plates = new PIXI.Container(); plates.eventMode = "none"; MK.addOnTop(plates);
    const draw = () => {
      gfx.clear();
      for (const k of plates.removeChildren()) k.destroy?.({ children: true });
      originMark();
      // v0.0.468 (Lucas: "Push from large creature looks weird"): no ring around a creature that pushes (its token shows where it comes from); an area's center keeps its mark (originMark)
      fillCells(gfx, covered, MK.GOLD, 0.16);
      outlineCells(gfx, covered, { color: MK.GOLD, width: 2 });
      if (pull) fillCells(gfx, oCells, 0xdd3333, 0.18);   // aiming at the origin's own square: a Collision
      if (!current) return;
      const gs = canvas.grid.size, pts = current.path.map(s => pt(s)), good = pts.slice(0, current.result.done + 1);
      gfxLine(gfx, good, MK.INK, 4, 0.95);
      if (good.length > 1) { const a = good[good.length - 2], z = good[good.length - 1], ang = Math.atan2(z.y - a.y, z.x - a.x), k = gs * 0.2; gfxLine(gfx, [{ x: z.x - k * Math.cos(ang - 0.5), y: z.y - k * Math.sin(ang - 0.5) }, z, { x: z.x - k * Math.cos(ang + 0.5), y: z.y - k * Math.sin(ang + 0.5) }], MK.INK, 4, 0.95); }
      const endSh = current.path[current.result.done] ?? current.path[0], endP = pts[current.result.done] ?? pts[0];
      // Ghost token preview + gold landing border (matching Charge) so Large creatures' exact landing footprint is obvious
      if (current.result.done > 0) {
        const landTl = canvas.grid.getTopLeftPoint({ i: tl.i + endSh.di, j: tl.j + endSh.dj });
        try { const sp = ghostSprite(target, { x: landTl.x, y: landTl.y, w: w * gs, h: h * gs }); if (sp) plates.addChildAt(sp, 0); } catch (e) { /* no picture */ }
        gfx.lineStyle(3, MK.GOLD, 1).drawRect(landTl.x + 2, landTl.y + 2, w * gs - 4, h * gs - 4);
      }
      // v0.0.468: the plate short (the HUD says the rest): "Pushed 2", or the Collision and its damage
      const R = current.result, short = !R.block ? `${repo ? "Repositioned" : MOVE_LABEL[mode]} ${R.done}${R.passEnd ? ": not in a lying creature's space" : ""}` : R.block.type === "loe" ? `Stops after ${R.done}: no Line of Effect` : repo ? `Stops after ${R.done}` : `Collision after ${R.done}: ${R.damage.self} Vigor${R.block.type === "creature" ? " each" : ""}`;
      const pl = MK.plate([short], { fs: Math.max(13, Math.round(gs * 0.17)), warn: !!R.block }); pl.position.set(endP.x, endP.y - (h * gs) / 2 - 4); plates.addChild(pl);
      if (current.result.block) {
        const bad = pts.slice(current.result.done, current.result.done + 2);
        gfxLine(gfx, bad, 0xdd3333, 5, 0.95);
        const e = bad[bad.length - 1], r = gs * 0.18;
        gfxLine(gfx, [{ x: e.x - r, y: e.y - r }, { x: e.x + r, y: e.y + r }], 0xdd3333, 6);
        gfxLine(gfx, [{ x: e.x - r, y: e.y + r }, { x: e.x + r, y: e.y - r }], 0xdd3333, 6);
      }
    };
    // v0.0.591 (the Situational tab, G3 / P10 A): the HUD's status is the count only (fbar.set); the wall, the creature in the way and the
    // Collision's damage are on the map's plate
    const hover = ev => {
      if (offMap(ev, canvas.app?.view)) return;   // v0.0.530: not while the mouse is on the HUD
      const p = ev.getLocalPosition ? ev.getLocalPosition(canvas.stage) : ev.data.getLocalPosition(canvas.stage);
      aimAt(canvas.grid.getOffset(p));
    };
    // v0.0.593 (G3 / L3 B): the square aimed at (kept, so the Path button and Tab redraw it with the other tie side)
    let pref = "straight", lastO = null, tieNow = false;
    const aimAt = o => {
      lastO = o;
      const node = pushNodeForCell(map, cells, o) ?? (pull ? pullIntoOrigin(cells, oCells, { i: o.i, j: o.j }, N) : null);
      if (!node || !node.steps) { current = null; tieNow = false; fbar.set(0); fbar.setPath?.(false, pref); try { canvas.app.view.style.cursor = ""; } catch (e) { /* no view */ } return draw(); }
      const ch = repo || node.intoOrigin ? { path: lineShifts(node), tie: false } : pathChoice(map, shiftKey(node), pref), path = ch.path;
      tieNow = ch.tie; fbar.setPath?.(ch.tie, pref);   // v0.0.593 (G3 / L3 B): the Path button on where the square has two straight lines
      const result = analyzePath(path, path.length - 1, { wallBetween: wallsOn, creatureAt, cornerAt, passAt });   // the audit, F1-006 (book, Collision): the unused squares are counted to the destination aimed at
      current = { path, result };
      fbar.set(result.done);   // v0.0.461: no pointer tip (the plate and the HUD say it); v0.0.591 (G3): the count only
      try { canvas.app.view.style.cursor = "pointer"; } catch (e) { /* no view */ }
      draw();
    };
    const done = v => {
      canvas.stage.off("pointermove", hover); canvas.stage.off("pointerdown", down);
      window.removeEventListener("keydown", esc_, true);
      prevInteractive();
      try { canvas.app.view.style.cursor = ""; } catch (e) { /* no view */ }
      gfx.destroy(); plates.destroy({ children: true }); fbar.close();
      resolve(v);
    };
    const down = ev => {
      if (ev.button !== 0) return;   // v0.0.343 (Lucas: a right-click by mistake cancelled the Push): only Esc or End forced movement cancel
      hover(ev);
      if (current) done(current);
    };
    // v0.0.593 (G3 / L3 B): the path flips (the Path button or Tab, before Foundry's own Tab), the hovered square drawn again
    const flipPath = () => { if (!tieNow) return; pref = pref === "straight" ? "diagonal" : "straight"; if (lastO) aimAt(lastO); };
    fbar.onPath?.(flipPath);
    const esc_ = ev => {
      if (ev.key === "Escape") done({ ended: true });   // v0.0.461 (choice 5A): Escape is "Don't move it": it moves 0, and the line says so
      if (ev.key === "Tab" && !repo) { ev.preventDefault(); ev.stopImmediatePropagation(); flipPath(); }
    };
    canvas.stage.on("pointermove", hover); canvas.stage.on("pointerdown", down);
    window.addEventListener("keydown", esc_, true);
    // v0.0.335: the bottom bar says it (no notification)
    draw();
  });
}

/** Line of Effect from the origin (any square it occupies) to the target's space moved by a shift (book: any corner of the space, unblocked). */
function loeTo(origin, target, sh) {
  try {
    const s = canvas.grid.size, d = target.document, h = homePos(d);
    const ghost = { id: target.id, actor: null, document: { x: h.x + sh.dj * s, y: h.y + sh.di * s, width: d.width, height: d.height, flags: {} } };
    const others = [];   // creatures don't block Line of Effect
    return tokenCells(origin).some(c => !coverFromPoint(cellCenter(c.i, c.j), ghost, { others })?.noLoE);
  } catch (e) { console.warn("twod12 | Line of Effect on the path", e); return true; }
}

/**
 * The path tool (Slid and Reposition, v0.0.174): click the squares of the path one by one (each next to the previous one; diagonals count 1).
 * Click the last square again, or press Enter, to move; right-click takes back the last square (or cancels with none); Esc cancels.
 * Slid: a wall, a solid corner, a creature or the origin on the path is a Collision there. Reposition: it stops before them, with no damage,
 * can't enter Hazardous Terrain, and (Relocate: withinReach) the target must stay within the origin's Reach. Both: if the origin would lose
 * Line of Effect, the movement ends before that square (no damage). Resolves to { path, result } or null.
 */
function choosePath(origin, target, N, mode = "slid", { withinReach = false, reach: useReach = 0, into = null } = {}) {
  const repo = mode === "reposition";
  // v0.0.464 (Lucas, 2026-11-20: "it should limit by reach, its like you are moving the person"; book, Chapter 3, Reposition): every Reposition
  // stays within the mover's Reach the whole way (it was Relocate's own rule); an origin that isn't a creature on the map (an area) keeps no limit
  if (repo && globalThis.canvas?.tokens?.get?.(origin?.id)) withinReach = true;
  return new Promise(resolve => {
    const cells = tokenCells(target), tl = { i: Math.min(...cells.map(c => c.i)), j: Math.min(...cells.map(c => c.j)) };
    const oCells = tokenCells(origin), reach = Math.max(1, num(useReach) || num(origin.actor?.system?.reach) || 1);   // useReach: a Relocate with a weapon (hands.mjs reachWith)
    const w = Math.max(1, Math.round(target.document.width ?? 1)), h = Math.max(1, Math.round(target.document.height ?? 1));
    // v0.0.532 (Chapter 3, Collision): a dead creature is not in the way, a Prone or Unconscious one is passed through (passAt), not ended in
    const wayOf = t => (t.id === origin.id ? "block" : collisionWay(t));
    const occupiedAll = forcedWays(canvas.tokens.placeables.filter(t => t.actor && !t.document?.hidden), target.id, { originId: origin.id }).map(o => ({ ...o, set: new Set(tokenCells(o.t).map(c => `${c.i},${c.j}`)) }));   // v0.0.533
    const occupied = occupiedAll.filter(o => o.way === "block"), lying = occupiedAll.filter(o => o.way === "pass");
    const foot = sh => cells.map(c => ({ i: c.i + sh.di, j: c.j + sh.dj }));
    const creatureAt = sh => occupied.find(o => foot(sh).some(c => o.set.has(`${c.i},${c.j}`)))?.t ?? null;
    const passAt = sh => lying.some(o => foot(sh).some(c => o.set.has(`${c.i},${c.j}`)));
    const wallsOn = (a, b) => cells.some(c => wallBetween(cellCenter(c.i + a.di, c.j + a.dj), cellCenter(c.i + b.di, c.j + b.dj)));
    const cornerAt = (a, b) => stepCorners({ i: tl.i + a.di, j: tl.j + a.dj }, { i: tl.i + b.di, j: tl.j + b.dj }, { w, h, solidAt: solidCorner, creatureAt: c => { const t = creatureIn(c, [target]); return t && wayOf(t) === "block" ? t : null; } });
    const loeAt = sh => loeTo(origin, target, sh);
    const inReach = sh => foot(sh).some(c => oCells.some(o => { const a = Math.abs(c.i - o.i), b = Math.abs(c.j - o.j); return Math.max(a, b) + Math.floor(Math.min(a, b) / 2) <= reach; }));   // v0.1.1: every second diagonal 2, as the outline and every distance (it let a Reach 2 corner square be picked, 3 away)
    const reachOutline = withinReach ? emanationCells(oCells, reach) : [];
    const path = [{ di: 0, dj: 0 }];
    let hover = null;
    const analyze = p => analyzePath(p, p.length - 1, { wallBetween: wallsOn, creatureAt, cornerAt, loeAt, damageless: repo, passAt });
    // v0.1.58 (Footwork Lure; into: the squares its user left): one step onto them, where it fits; with one way to do it, nothing is asked
    const fits = into ? shiftsInto(cells, into).filter(sh => !analyze([path[0], sh]).block) : null;
    if (fits && fits.length < 2) return resolve(fits.length ? { path: [path[0], fits[0]], result: analyze([path[0], fits[0]]) } : null);
    const why = sh => {
      const p = pathStepProblem(path, sh, fits ? 1 : N);
      if (p) return p;
      if (fits && !fits.some(f => f.di === sh.di && f.dj === sh.dj)) return `their space must include a square ${origin.name} left`;
      if (repo && hazardIn(foot(sh), undefined, foot(path[path.length - 1]))) return "a Reposition can't move a creature into Hazardous Terrain they aren't in";
      if (withinReach && !inReach(sh)) return `the target must remain within ${origin.name}'s Reach (${reach})`;
      return "";
    };
    const gfx = new PIXI.Graphics();
    MK.addOnTop(gfx);
    const nums = new PIXI.Container(); nums.eventMode = "none"; MK.addOnTop(nums);
    const prevInteractive = holdTokenClicks();   // v0.0.617: counted (util.mjs)
    const pt = sh => { const ps = foot(sh).map(c => cellCenter(c.i, c.j)); return { x: ps.reduce((a, p) => a + p.x, 0) / ps.length, y: ps.reduce((a, p) => a + p.y, 0) / ps.length }; };
    // v0.0.591 (the Situational tab, G3 / P10 A and R6): the HUD's status is the count only (fbar.set; no "Click the last square again, or press
    // Enter"); what stops it and the Collision's damage are on the map's plate
    const shortPlate = (r, stepsCount) => {
      if (!r.block) return `${repo ? "Reposition" : MOVE_LABEL[mode]} ${r.done}${stepsCount > 0 ? " · Click again / Enter" : ""}`;
      if (r.block.type === "loe") return `Stops after ${r.done}: no Line of Effect`;
      return repo ? `Stops after ${r.done}` : `Collision after ${r.done}: ${r.damage.self} Vigor${r.block.type === "creature" ? " each" : ""}`;
    };
    // v0.0.175: the squares the path can still reach (like the area Pushed and Pulled show): within the steps left from the last square,
    // not into Hazardous Terrain (Reposition), and within the origin's Reach (Relocate).
    const reachable = () => {
      const last = path[path.length - 1], left = N - (path.length - 1), out = [];
      for (let di = -left; di <= left; di++) for (let dj = -left; dj <= left; dj++) {
        const sh = { di: last.di + di, dj: last.dj + dj };
        if ((!di && !dj) || path.some(p => p.di === sh.di && p.dj === sh.dj)) continue;
        if ((repo && hazardIn(foot(sh), undefined, foot(last))) || (withinReach && !inReach(sh)) || (fits && why(sh))) continue;
        out.push(...foot(sh));
      }
      return [...new Map(out.map(c => [`${c.i},${c.j}`, c])).values()];
    };
    const draw = () => {
      gfx.clear();
      const gs = canvas.grid.size;
      const r = analyze(path), area = reachable();
      // Reposition: faint pale dashed Reach boundary so the limit is visible before hovering invalid squares
      if (reachOutline.length) {
        const rset = new Set(reachOutline.map(x => `${x.i},${x.j}`));
        for (const x of reachOutline) {
          const t = canvas.grid.getTopLeftPoint({ i: x.i, j: x.j });
          if (!rset.has(`${x.i - 1},${x.j}`)) MK.dashLine(gfx, { x: t.x, y: t.y }, { x: t.x + gs, y: t.y }, { color: MK.INK, alpha: 0.45, width: 1.5 });
          if (!rset.has(`${x.i + 1},${x.j}`)) MK.dashLine(gfx, { x: t.x, y: t.y + gs }, { x: t.x + gs, y: t.y + gs }, { color: MK.INK, alpha: 0.45, width: 1.5 });
          if (!rset.has(`${x.i},${x.j - 1}`)) MK.dashLine(gfx, { x: t.x, y: t.y }, { x: t.x, y: t.y + gs }, { color: MK.INK, alpha: 0.45, width: 1.5 });
          if (!rset.has(`${x.i},${x.j + 1}`)) MK.dashLine(gfx, { x: t.x + gs, y: t.y }, { x: t.x + gs, y: t.y + gs }, { color: MK.INK, alpha: 0.45, width: 1.5 });
        }
      }
      // v0.0.461 (the map notes, f): the squares it can go to in gold (a choice), the path in pale ink with its steps numbered, red where it stops
      if (area.length) { fillCells(gfx, area, MK.GOLD, 0.16); outlineCells(gfx, area, { color: MK.GOLD, width: 2 }); }
      fillCells(gfx, path.slice(1).flatMap(foot), MK.INK, 0.12);
      const pts = path.map(pt);
      gfxLine(gfx, pts.slice(0, r.done + 1), MK.INK, 4, 0.95);
      for (const k of nums.removeChildren()) k.destroy?.({ children: true });
      pts.slice(1).forEach((p, k) => { const t = new PIXI.Text(String(k + 1), { fontFamily: MK.FONT, fontSize: Math.max(12, Math.round(gs * 0.2)), fontWeight: "700", fill: MK.INK, stroke: 0x1f1c18, strokeThickness: 3 }); t.anchor?.set?.(0.5, 0.5); t.position.set(p.x, p.y); nums.addChild(t); });
      if (r.block) {
        const bad = pts.slice(r.done, r.done + 2);
        gfxLine(gfx, bad, 0xdd3333, 5, 0.95);
        const e = bad[bad.length - 1], xr = gs * 0.18;
        gfxLine(gfx, [{ x: e.x - xr, y: e.y - xr }, { x: e.x + xr, y: e.y + xr }], 0xdd3333, 6);
        gfxLine(gfx, [{ x: e.x - xr, y: e.y + xr }, { x: e.x + xr, y: e.y - xr }], 0xdd3333, 6);
      }
      const endSh = path[r.done] ?? path[0];
      const showGhost = sh => {
        const landTl = canvas.grid.getTopLeftPoint({ i: tl.i + sh.di, j: tl.j + sh.dj });
        try { const sp = ghostSprite(target, { x: landTl.x, y: landTl.y, w: w * gs, h: h * gs }); if (sp) nums.addChildAt(sp, 0); } catch (e) { /* no picture */ }
        gfx.lineStyle(3, MK.GOLD, 1).drawRect(landTl.x + 2, landTl.y + 2, w * gs - 4, h * gs - 4);
      };
      const fs = Math.max(12, Math.round(gs * 0.16));
      if (hover) {
        const last = path[path.length - 1], sameLast = hover.di === last.di && hover.dj === last.dj && path.length > 1;
        const bad = sameLast ? "" : why(hover);
        fillCells(gfx, foot(hover), bad ? 0xdd3333 : 0xffffff, bad ? 0.25 : 0.3);
        const hp = pt(hover);
        if (sameLast) {
          showGhost(endSh);
          const pl = MK.plate([shortPlate(r, path.length - 1)], { fs, warn: !!r.block });
          pl.position.set(hp.x, hp.y - (h * gs) / 2 - 4); nums.addChild(pl);
        } else if (bad) {
          const pl = MK.plate([bad], { fs, warn: true });
          pl.position.set(hp.x, hp.y - (h * gs) / 2 - 4); nums.addChild(pl);
        } else {
          const rNext = analyze([...path, hover]);
          showGhost(rNext.block ? path[rNext.done] ?? hover : hover);
          if (rNext.block) { const xr = gs * 0.18; gfxLine(gfx, [{ x: hp.x - xr, y: hp.y - xr }, { x: hp.x + xr, y: hp.y + xr }], 0xdd3333, 6); gfxLine(gfx, [{ x: hp.x - xr, y: hp.y + xr }, { x: hp.x + xr, y: hp.y - xr }], 0xdd3333, 6); }
          const pl = MK.plate([rNext.block ? shortPlate(rNext, path.length) : `Step ${path.length} · Click to add`], { fs, warn: !!rNext.block });
          pl.position.set(hp.x, hp.y - (h * gs) / 2 - 4); nums.addChild(pl);
        }
      } else if (path.length > 1) {
        showGhost(endSh);
        const ep = pt(endSh), pl = MK.plate([shortPlate(r, path.length - 1)], { fs, warn: !!r.block });
        pl.position.set(ep.x, ep.y - (h * gs) / 2 - 4); nums.addChild(pl);
      }
      return r;
    };
    const posOf = ev => { const p = ev.getLocalPosition ? ev.getLocalPosition(canvas.stage) : ev.data.getLocalPosition(canvas.stage); const o = canvas.grid.getOffset(p); return { di: o.i - tl.i, dj: o.j - tl.j }; };
    const showTip = (ev, r, bad = "") => { if (bad) fbar?.warn(`Not here: ${bad}.`); else fbar?.set(r?.done ?? 0); };   // v0.0.461 (choice 8A): no pointer tip: the HUD's readout says it
    const move = ev => {
      if (offMap(ev, canvas.app?.view)) return;   // v0.0.530 (sf-forced): the result under the mouse stays while it is on the HUD's buttons
      hover = posOf(ev); const r = draw(); const last = path[path.length - 1], sameLast = hover.di === last.di && hover.dj === last.dj && path.length > 1, bad = sameLast ? "" : why(hover);
      try { canvas.app.view.style.cursor = bad ? "not-allowed" : "pointer"; } catch (e) { /* no view */ }
      showTip(ev, sameLast ? r : (bad ? null : analyze([...path, hover])), bad);
    };
    const fbar = forcedBar(mode, target, origin, N, () => finish({ ended: true }));   // v0.0.335: the bottom bar
    const finish = v => {
      canvas.stage.off("pointermove", move); canvas.stage.off("pointerdown", down);
      window.removeEventListener("keydown", keys);
      prevInteractive();
      try { canvas.app.view.style.cursor = ""; } catch (e) { /* no view */ }
      gfx.destroy(); nums.destroy({ children: true }); fbar.close();
      resolve(v);
    };
    const confirm = () => (path.length > 1 ? finish({ path: [...path], result: analyze(path) }) : finish({ ended: true }));
    const takeBack = () => { if (path.length > 1) { path.pop(); draw(); fbar?.set(analyze(path).done); } fbar?.canBack?.(path.length > 1); };   // v0.0.529: Take back a step off with no step   // v0.0.461 (choice 6A): Backspace and the button
    const down = ev => {
      if (ev.button !== 0) return;   // v0.0.461 (choice 6A): a right-click is Foundry's (it pans the map); Backspace takes a square back
      const sh = posOf(ev), last = path[path.length - 1];
      if (sh.di === last.di && sh.dj === last.dj) return confirm();
      const bad = why(sh);
      if (bad) return fbar?.warn(`Not here: ${bad}.`);   // v0.0.461: in the HUD, not a notification
      path.push(sh); fbar?.canBack?.(path.length > 1); move(ev);
    };
    const keys = ev => { if (/input|textarea|select/i.test(ev.target?.tagName ?? "")) return; if (ev.key === "Escape") finish({ ended: true }); else if (ev.key === "Enter") confirm(); else if (ev.key === "Backspace") { ev.preventDefault(); takeBack(); } };   // v0.0.461: Escape is "Don't move it" (5A)
    fbar.onBack?.(takeBack);
    canvas.stage.on("pointermove", move); canvas.stage.on("pointerdown", down);
    window.addEventListener("keydown", keys);
    // v0.0.461: no notification (the HUD's bar and its key line say it)
    draw();
  });
}

/**
 * v0.0.175: move a token along a path in ONE movement, square after square (a path of shifts from where it stands; the first is { di: 0, dj: 0 }).
 * v0.0.174 sent one update per square without waiting for the animation, so the steps ran over each other. Foundry 13+ has TokenDocument#move
 * with waypoints (one animation along them); older Foundry gets the steps one at a time, each waiting for the last one's animation.
 */
export function pathWaypoints(home, path, size) {
  return path.slice(1).map(s => ({ x: home.x + s.dj * size, y: home.y + s.di * size }));
}

async function moveAlong(doc, path, { reposition = false } = {}) {
  const size = canvas.grid.size, home = homePos(doc), points = pathWaypoints(home, path, size);
  if (!points.length) return;
  if (!doc.isOwner) { game.socket.emit(SOCKET, { type: "pushPath", tokenUuid: doc.uuid, points, reposition }); return; }
  await moveThrough(doc, points, "forced", { reposition });
}

export async function moveThrough(doc, points, kind = "forced", { reposition = false, charge = false } = {}) {   // kind (moveops.mjs): "own" for the mover's own movement (Charge, a line move): it ends Hide (v0.0.726) and offers movement Reactions (v0.0.834)
  const opts = (reposition ? repositionOpts : more => moveOpts(kind, more))({ ...(charge ? { twod12Charge: true } : {}), animate: true, animation: { movementSpeed: TWOD12.pushSpeed } });
  if (typeof doc.move === "function") {
    try { await doc.move(points.map(p => ({ ...p, snapped: true, explicit: true })), { ...opts, method: "api", constrainOptions: { ignoreWalls: true, ignoreCost: true } }); return; }
    catch (e) { console.warn("twod12 | TokenDocument#move failed, moving square by square", e); }
  }
  for (const p of points) {
    await doc.update({ x: p.x, y: p.y }, opts);
    try { await doc.object?.movementAnimationPromise; } catch (e) { /* no animation to wait for */ }
  }
}

async function moveToken(doc, dx, dy) {
  const size = canvas.grid.size, x = doc.x + dx * size, y = doc.y + dy * size;
  if (doc.isOwner) await doc.update({ x, y }, moveOpts("forced", { animate: true, animation: { movementSpeed: TWOD12.pushSpeed, easing: "easeOutCubic" } }));
  else game.socket.emit(SOCKET, { type: "pushMove", tokenUuid: doc.uuid, x, y });
}

/**
 * v0.0.532 (playtest 11: "Backhand's 2 damage is in the Adjust column, not in Raw": the 2 was the Collision of its Pushed 2): a Collision's damage
 * is written to the Encounter Log as a card's damage (Raw, the origin's, collision), not left to the by-hand line of the actor's update.
 * The audit, X1-003 (book, Chapter 1, Resistance): Lethal Blunt Vigor, so a Resistance to Blunt lowers it, whatever it already lowered of the same Action.
 * Returns the words for the card's line when something lowered it ("" when it landed whole).
 */
async function collisionDamage(actor, n, origin = null) {
  const before = actor?.system?.damage ?? {}, sum = d => (Number(d.bodyLethal) || 0) + (Number(d.bodyNonlethal) || 0) + (Number(d.mindLethal) || 0) + (Number(d.mindNonlethal) || 0);
  const was = sum(before);
  const dealt = await dealDamageEx(actor, [{ pool: "B", sub: "Bl", total: n, formula: `${n}` }], { src: { originUuid: (origin?.actor ?? origin)?.uuid ?? "" } });
  try { const took = actor?.isOwner ? Math.max(0, sum(actor?.system?.damage ?? {}) - was) : n;   /* through the GM: as aimed */ await logDamageCard({ origin: origin?.actor ?? origin ?? null, target: actor, v: took, r: 0, raw: n, reducedBy: Math.max(0, n - took), collision: true, note: "Collision" }); } catch (e) { console.warn("twod12 | the Collision's log line", e); }
  return dealt.mods.length || /Guard/.test(dealt.text) ? ` <small>(${esc(actor.name)}: ${esc(dealt.text)})</small>` : "";
}

/** The value of a Forced Movement or Reposition against a creature with this Steadiness (never below 0; a negative Steadiness counts as 0). */
export const reducedValue = (N, steady) => Math.max(0, num(N) - Math.max(0, num(steady)));

/** Pure (the core rework batch 2; book, Chapter 3, Steadiness, "Below 0"): the value after Steadiness for a movement of this mode: a positive one
 *  reduces it (Forced Movement and Reposition); a negative one adds to a Forced Movement only (never a Reposition) and always applies. */
export const steadyValue = (N, steady, mode = "push") => (num(steady) < 0 ? (mode === "reposition" ? num(N) : num(N) - num(steady)) : reducedValue(N, steady));

/** Pure (v0.0.418, playtest 5, H1): is the Steadiness question asked? Only when the creature moving it is its ally (a willing creature can choose
 *  not to apply it); against an enemy it simply applies. */
export const asksSteadiness = (origin, target) => {
  const d = t => t?.document?.disposition ?? t?.disposition;
  return !!origin && !!target && origin !== target && d(origin) !== undefined && d(origin) !== 0 && d(origin) === d(target);   // v0.0.421: a neutral is nobody's ally
};

/**
 * Steadiness (v0.0.169): the value of a Forced Movement or Reposition is reduced by the target's Steadiness. A creature can choose not to apply it
 * (a willing creature: the dialog asks when the target has Steadiness). Returns { N: the value to use, steady, applied }.
 */
async function applySteadiness(target, N, label, origin = null, mode = "push") {
  const st = steadinessOf(target.actor, { user: origin?.actor ?? null }), steady = st.total;   // v0.0.174: with the bonuses of Features, Talents and effects; v0.1.3: those against who moves it too
  if (!steady) return { N, steady: 0, applied: false };
  // the core rework batch 2: a negative Steadiness (Bloodied) adds to a Forced Movement, never to a Reposition, and is never asked
  if (steady < 0) return { N: steadyValue(N, steady, mode), steady, applied: mode !== "reposition" };
  const eff = reducedValue(N, steady);
  if (!asksSteadiness(origin, target)) return { N: eff, steady, applied: true };
  const from = st.parts.length ? ` (${st.base} + ${st.parts.map(p => `${p.name} ${p.bonus >= 0 ? "+" : "\u2212"}${Math.abs(p.bonus)}`).join(", ")})` : "";
  // v0.0.421 (the audit): the moved creature's player chooses (on their own screen, the bottom bar; ccdamage.mjs askOwner), not the mover; no
  // answer in time: it applies (the default)
  const { askOwner } = await import("./ccdamage.mjs");
  const choice = await askOwner(target.actor, `<b>${esc(target.name)}</b> has Steadiness ${steady}${esc(from)}: ${label} ${N} becomes ${label} ${eff}. A willing creature can choose not to apply its Steadiness.`,
    [{ id: "apply", label: `Apply Steadiness (${label} ${eff})` }, { id: "ignore", label: `Don't apply it (${label} ${N})` }]);
  return choice === "ignore" ? { N, steady, applied: false } : { N: eff, steady, applied: true };
}

async function pushOne(origin, target, N0, mode = "push", opts = {}) {
  const label = MOVE_LABEL[mode];
  // v0.0.736 (Rooted Line): a Forced Movement (not a Reposition) is held for the "would be moved by Forced Movement" Interrupts first, so the
  // Steadiness read below counts an Effect they put on it
  if (mode !== "reposition") { try { await (await import("./moment.mjs")).forcedMoveMoment(target, { by: opts.by?.document ? opts.by : origin, label, n: N0, msg: opts.msg ?? null }); } catch (e) { console.warn("twod12 | the would-be-moved moment", e); } }
  const st = await applySteadiness(target, N0, label, opts.by?.document ? opts.by : origin, mode), N = st.N;
  const { postFollow } = await import("./followup.mjs");   // v0.0.347 (Step 3): the lines go into the card that moved it (opts.msg)
  // v0.0.404 (Lucas: "just say 'X was Pushed Y by Z', one line, done, and merge with the Action that caused it"): one line into the card (opts.msg)
  const byName = esc((opts.by ?? origin)?.name ?? "");
  if (N <= 0) { await postFollow(opts.msg, "fa-hand", `<b>${esc(target.name)}</b> was not ${mode === "reposition" ? "Repositioned" : label} (Steadiness ${st.steady}).`, { cls: "pushmsg" }); return; }
  const pathTool = mode === "slid" || mode === "reposition";
  const pick = pathTool ? await choosePath(origin, target, N, mode, opts) : await choosePush(origin, target, N, mode);
  // v0.0.461 (choice 5A): Escape or "Don't move it": it moves 0 and the line says so (Escape was silent)
  if (!pick || pick.ended) { await postFollow(opts.msg, "fa-hand", `<b>${esc(target.name)}</b> was ${mode === "reposition" ? "Repositioned" : label} 0 by <b>${byName}</b>.`, { cls: "pushmsg" }); return; }
  const { result } = pick, f = result.final;
  const pushFrom = tokenSquare(target.document);   // v0.0.712
  // v0.1.6: where it ends, worked out here: on another client's token the move is still on its way when the line is written ("from K6 to K6")
  const endCell = pathTool ? pick.path[Math.min(result.done, pick.path.length - 1)] : null, gs = canvas.grid.size;
  const pushTo = tokenSquare(target.document, endCell ? pathWaypoints(homePos(target.document), [null, endCell], gs)[0] : { x: target.document.x + (f.dj || 0) * gs, y: target.document.y + (f.di || 0) * gs });
  if (pathTool) await moveAlong(target.document, pick.path.slice(0, result.done + 1), { reposition: mode === "reposition" });   // one movement along the path (v0.0.175)
  else if (f.di || f.dj) await moveToken(target.document, f.dj, f.di);
  // v0.0.247 (Lucas): when the origin is another creature (a Push away from the target), the line names who pushes and whom it is away from
  // the core rework D7 (Lucas, 2026-11-21; book, Chapter 3, Collision, "Stopped at once"): aimed farther but stopped before its first square (a wall or
  // a creature right behind it), it moves 0 squares, takes the Collision for every square, and still counts as moved and as leaving its square
  const stoppedAtOnce = mode !== "reposition" && result.done === 0 && result.block && result.block.type !== "loe";
  if (stoppedAtOnce && target.actor && (game.user.isGM || target.actor.isOwner)) { try { const { endLeaveEffects } = await import("./hooks.mjs"); await endLeaveEffects(target.actor); } catch (e) { console.warn("twod12 | stopped at once", e); } }
  if ((result.done > 0 || stoppedAtOnce) && target.actor) { const AF = await import("./affected.mjs"), of = AF.actionOfCard(opts.msg); if (of) await AF.noteAffected({ ...of, target: target.actor, how: "move" }); }   // v0.1.35
  const lines = [stoppedAtOnce ? `<b>${esc(target.name)}</b> was ${label} by <b>${byName}</b> but stopped at once (0 squares; it still counts as moved).` : `<b>${esc(target.name)}</b> was ${mode === "reposition" ? "Repositioned" : label} ${result.done} by <b>${byName}</b>.`];
  if (result.block?.type === "loe") lines.push(`They stop: <b>${esc(origin.name)}</b> would lose Line of Effect to them (no damage).`);
  else if (result.block && mode === "reposition") lines.push(`It stops short: ${result.block.type === "wall" ? (result.block.corner ? "a solid corner" : "a wall") : `<b>${esc(result.block.token.name)}</b>`} is in the way.`);
  else if (result.block) {
    const d = result.damage;
    const dx = (f.dj || (target.x - (origin?.x ?? target.x))) || 1, dy = f.di || (target.y - (origin?.y ?? target.y)) || 0;
    if (result.block.type === "wall") {
      try { (await import("./impactfx.mjs")).emitImpact({ kind: "wall", tokenId: target.id, dx, dy }); } catch (e) { /* no canvas */ }
      lines.push(`It hits ${result.block.corner ? "a solid corner" : "a wall"} with ${result.unused} unused: <b>${d.self} Vigor</b> damage.`);
      if (target.actor && d.self) lines.push(await collisionDamage(target.actor, d.self, origin));
    } else {
      const o = result.block.token;
      try { (await import("./impactfx.mjs")).emitImpact({ kind: "creature", tokenId: target.id, otherId: o?.id ?? "", dx, dy }); } catch (e) { /* no canvas */ }
      lines.push(`They hit <b>${esc(o.name)}</b>${result.block.corner ? " (they can't pass diagonally between two creatures)" : ""} with ${result.unused} unused: both take <b>${d.self} Vigor</b> damage.`);
      if (target.actor && d.self) lines.push(await collisionDamage(target.actor, d.self, origin));
      if (o.actor && d.other) lines.push(await collisionDamage(o.actor, d.other, origin));
    }
  }
  // v0.0.725 (Lucas on v0.0.720: "remove the 'on squares it left' [...] what if Reach is longer than 1 [...] just do in a straight line towards the
  // last square of the Push"): the Follow goes in a straight line toward the target, which stands on the Push's last square (line:target)
  if (mode === "push" && result.done > 0 && opts.follow) {
    try {
      const chip = await foundry.applications.ux.TextEditor.implementation.enrichHTML(`@Move[advance|distance:${result.done}|line:${target.id ?? target.document?.id ?? "target"}]{Follow (Advance ${result.done})}`);
      lines.push(chip);
    } catch (e) { /* no enricher */ }
  }
  await postFollow(opts.msg, "fa-hand", lines.filter(Boolean).join(" "), { cls: "pushmsg" });
  try { logPush(origin, target, mode === "reposition" ? "Repositioned" : label, result.done, result.block ? (result.block.type === "wall" ? "hits a wall" : result.block.type === "loe" ? "stops" : `hits ${result.block.token?.name ?? "a creature"}`) : "", { from: pushFrom, to: result.done > 0 ? pushTo : pushFrom }); } catch (e) { /* no log */ }
}

/** Immobilized (v0.0.174): checked before Steadiness in both pushFlow and pushPicker. Returns true if `t` may be moved. */
export async function checkImmobilizedPush(origin, t, mode, f, state) {
  if (!hasCore(t?.actor, "forcedMoveLock")) return true;
  // v0.1.1 (book, Grabbed): the holder's own movement of the creature ignores its Immobilized; v0.1.55 (Pulling): unless another holder isn't willing
  const others = holds(origin?.actor, t.actor) ? pullAgainst(origin.actor, t.actor) : null;
  if (others && !others.length) return true;
  const dc = others ? pullDc(others) : heldDc(t.actor), save = !!f?.traits?.includes?.("save");
  const res = f?.results?.find?.(r => r.uuid === (t.document?.uuid ?? t.uuid)), rolls = !!f && (Number.isFinite(f.total) || Number.isFinite(res?.total));
  if (others && !rolls && !save) return pullFree(origin.actor, t);
  if (save && state.saveTotal === null) {
    // v0.0.616 (Lucas, checklist v0.0.615 pushpicker-immob, image 5: "the chat card is using foundry's default chat card"): the system's Check card
    const { rollCheck } = await import("./roll.mjs");
    const r = await rollCheck({ actor: origin.actor ?? null, label: `${MOVE_LABEL[mode]} an Immobilized creature (${origin.name})`, mod: num(f.attrVal), dc, chips: [`Modifier ${num(f.attrVal) >= 0 ? "+" : "\u2212"}${Math.abs(num(f.attrVal))}`] });
    state.saveTotal = r.total;
  }
  const out = heldMoveOutcome({ rolls, total: res?.total ?? f?.total, save, saveTotal: state.saveTotal, dc });
  if (!out.moved) { await post(`<b>${esc(t.name)}</b> is Immobilized and isn't moved: ${out.why}.`); return false; }
  await post(`<b>${esc(t.name)}</b> is Immobilized, but ${out.why}: they can be moved.`);
  return true;
}

/** The Reach of the origin for the Action of this card (hands.mjs reachWith); 0: its own. */
async function reachOfAction(origin, f) {
  const item = origin?.actor && f?.itemId ? origin.actor.items?.get?.(f.itemId) : null;
  return item ? (await import("./hands.mjs")).reachWith(origin.actor, item) : 0;
}

export async function pushFlow(cfg, ctx, mode = "push") {
  if (!canvas.ready || !canvas.grid?.isSquare) return warn(`${MOVE_LABEL[mode]} needs a scene with a square grid.`);
  const actor0 = contextActor(ctx);
  const N = Math.max(1, moveDistance(cfg, actor0) ?? 0);
  const actor = actor0;
  // v0.0.246: from:target: the card's (first) target is the origin of the movement (a Push away from the creature that was hit)
  const first = cfg.from === "start" ? targetTokens(ctx)[0] : null;   // v0.1.58 (Tempest Strike): away from where the target stood before this card moved anybody
  const origin = (cfg.from === "target" ? targetTokens(ctx)[0] : first ? startOrigin(ctx, first) : cfg.from === "area" ? areaOrigin(ctx) : null) ?? tokenOf(actor) ?? canvas.tokens.controlled[0];
  if (!origin) return warn(`Select the token that is the origin of the ${MOVE_LABEL[mode]}.`);
  if (cfg.pick) return pushPicker(cfg, ctx, mode, origin, N);
  const by = ["target", "area", "start"].includes(cfg.from) ? tokenOf(actor) : null;
  // v0.0.343 (Lucas: "Target the creature to move first" with the creature targeted): a chip clicked by hand took the selected tokens first, and the
  // selected one is usually the pusher (the origin, left out): then the targeted creatures, then the card's
  let targets = targetTokens(ctx).filter(t => t.id !== origin.id);
  if (!targets.length && !ctx?.targets) targets = [...game.user.targets].filter(t => t.id !== origin.id);
  if (!targets.length && !ctx?.targets) targets = targetTokens({ ...ctx, targets: ctx?.message?.getFlag?.(F, "action")?.targets ?? [] }).filter(t => t.id !== origin.id);
  if (!targets.length) { wentTo(ctx, []); return warn("Target the creature to move first."); }
  // v0.1.58 (Footwork Lure): into:start: only a creature next to a square its user left, and only if it fits there
  const into = cfg.into === "start" ? squaresLeft(ctx, origin) : null;
  if (into) {
    if (!into.length) return warn(`${origin.name} hasn't left their square yet: move them first.`);
    const near = targets.filter(t => shiftsInto(tokenCells(t), into).length);
    if (!near.length) return warn(`${targets.map(t => t.name).join(", ")}: not next to a square ${origin.name} left.`);
    targets = near;
  }
  // Immobilized (v0.0.174): checked before Steadiness. The card says whether the Action rolled (its result, per target) or is a Save Action
  // (then the origin rolls 2d12 + its Modifier once, for every Immobilized creature it would move).
  const f = ctx?.message?.getFlag?.(F, "action") ?? null, reach = await reachOfAction(origin, f);
  const follow = !!cfg.follow;   // v0.0.727 (Lucas: "Is this hard coded btw? It will likely be used more times"): the chip's follow:yes, no card's name
  const immState = { saveTotal: null };
  // v0.0.842 (Lucas, checklist on v0.0.835: "Moving a creature with forced movement should ask the order"): several creatures are moved one at a
  // time, and where the first ends changes where the next can go, so the order is asked first, as [Chain]'s is (orderpick.mjs: drag, arrows,
  // remove), by whoever resolves the movement. The book doesn't say who orders them (book/rules-backlog.md); the origin chooses the destinations.
  targets = await orderForced(targets, { cfg, ctx, mode, origin, N });
  if (!targets) return;
  for (const t of targets) {
    if (typeof canvas.tokens?.get === "function" && !canvas.tokens.get(t.id)) continue;   // its token was deleted since the order was set
    if (!(await checkImmobilizedPush(origin, t, mode, f, immState))) continue;
    await pushOne(origin, t, distanceFor(cfg, ctx, t, N), mode, { withinReach: !!cfg.withinReach, reach, by, msg: ctx?.message ?? null, follow, into });
    wentTo(ctx, t);
  }
}

/** Pure: the creatures in the order chosen (idx: askOrder's answer; null: cancelled → null; a creature left out is not moved). */
export const inOrder = (targets, idx) => (Array.isArray(idx) ? idx.map(i => targets[i]).filter(Boolean) : null);
/** v0.0.842: 2 or more creatures to move: their order is asked (null: cancelled, nothing is moved). One creature: no question. */
async function orderForced(targets, { cfg, ctx, mode, origin, N }) {
  if (targets.length < 2) return targets;
  const label = MOVE_LABEL[mode], actName = actionNameOf(ctx);
  const { askOrder } = await import("./orderpick.mjs");
  const idx = await askOrder({
    title: `${label}: the order`, name: actName || `${label} ${N}`, sub: actName ? forcedStat(mode, N).replace(/ squares?$/, "") : "", icon: "fa-list-ol",
    text: `${targets.length} creatures are moved one at a time: each is placed before the next.`,
    rows: targets.map(t => { const d = distanceFor(cfg, ctx, t, N); return { name: t.name, img: tokenPic(t) || t.actor?.img || "", note: d === N ? "" : `${label} ${d}` }; }),
    verb: "Don't move", confirm: "Begin", count: n => (n ? `${n} to move, top first` : "None is moved")
  });
  return inOrder(targets, idx);
}

/** v0.0.249: the chip's distance for this creature: its Tier's (t2:1|t3:2 on the chip, read from the damage card's rows) or the chip's. */
function distanceFor(cfg, ctx, token, N) {
  const row = (ctx?.targets ?? []).find(t => { try { return fromUuidSync(t.uuid)?.object?.id === token.id; } catch (e) { return false; } });
  const d = row?.tier ? tierDistance(cfg, row.tier) : null;
  return d ?? N;
}

/** v0.0.249 (Word of Radiance): the placed area's Point of Origin as the origin of a Forced Movement: a stand-in token on the squares around the point (a Burst sits on a corner). */
function areaOrigin(ctx) {
  const p = ctx?.areaPoint ?? ctx?.message?.getFlag?.(F, "action")?.areaPoint ?? ctx?.message?.getFlag?.(F, "dmgCard")?.areaPoint ?? ctx?.message?.getFlag?.(F, "dmgMulti")?.areaPoint;
  if (!p || !canvas?.grid) return null;
  const s = canvas.grid.size, tl = canvas.grid.getTopLeftPoint({ x: p.x - 1, y: p.y - 1 });
  const onCorner = Math.abs(p.x - Math.round(p.x / s) * s) < 2 && Math.abs(p.y - Math.round(p.y / s) * s) < 2;
  return onCorner ? { id: "__area", name: "the area's center", actor: null, document: { id: "__area", x: p.x - s, y: p.y - s, width: 2, height: 2, disposition: 0, flags: {} } }
    : { id: "__area", name: "the area's center", actor: null, document: { id: "__area", x: tl.x, y: tl.y, width: 1, height: 1, disposition: 0, flags: {} } };
}

/** v0.0.533 (book, Chapter 3: a creature the Action just killed is still moved): the creatures a pick:yes movement offers: never its origin, never
 *  yourself unless self; a dead or Down creature stays (it is moved like anyone). Pure. */
export const pushCandidates = (list, originId, meId = null, self = false) => (list ?? []).filter(t => t && t.id !== originId && (self || t.id !== meId));

/**
 * v0.0.246 (cards 1, Smite 3 AP: "the other creatures in the light are Pushed 1, away from the target"): pick:yes lists the creatures the movement
 * can reach (area:N: those in an N Emanation around the card's target, the target left out; else the card's targets) and moves them one at a time:
 * click a name, place it, and the list comes back without it, until Done. from:target makes the card's target the origin (the Push goes away from it).
 */
async function pushPicker(cfg, ctx, mode, origin, N) {
  const label = MOVE_LABEL[mode];
  const cardTargets = targetTokens(ctx);
  const meTok = tokenOf(contextActor(ctx));
  let list = cfg.from === "start" && cfg.area > 0 && cardTargets[0] ? nearStart(ctx, cardTargets[0], cfg.area) : cfg.area > 0 ? tokensInEmanation(cardTargets, cfg.area) : cfg.near > 0 && meTok ? tokensInEmanation([meTok], cfg.near).filter(t => t.document.disposition === meTok.document.disposition) : cardTargets;   // v0.0.254: near:N: the allies within N of you
  const me = tokenOf(contextActor(ctx));
  list = pushCandidates(list, origin.id, me?.id, !!cfg.self);   // v0.0.248 (Lucas): never yourself, unless self:yes; v0.0.533: a dead or Down one stays
  list = onSide(list, me, cfg.side);   // v0.1.58: side:enemies, side:allies
  if (!list.length) return warn(`${label} ${N}: no ${cfg.side === "enemies" ? "enemy" : cfg.side === "allies" ? "ally" : "creature"} ${cfg.area > 0 ? `within ${cfg.area} of the target` : "among the targets"} to move.`);
  const by = ["target", "area", "start"].includes(cfg.from) ? tokenOf(contextActor(ctx)) : null;
  const { pickBar } = await import("./pickbar.mjs");   // v0.0.247 (Lucas): the list is a bar at the bottom, in the Line bar's look, not a Foundry window
  // v0.0.402 (Lucas: "Not even after the last push"): the tokens selected when the push started are selected again when it ends
  const heldIds = (canvas.tokens?.controlled ?? []).map(t => t.id);
  const giveBack = () => { for (const id of heldIds) { const t = canvas.tokens?.get?.(id); if (t && !t.destroyed && !t.controlled) t.control?.({ releaseOthers: false }); } };
  const f = ctx?.message?.getFlag?.(F, "action") ?? null, reach = await reachOfAction(origin, f);
  const immState = { saveTotal: null };
  try {
  // v0.0.529 (the sit-fixed mockup, rule A): a creature already moved keeps its square in the row, shown off (it left the row and the others slid
  // left, under the mouse); the bar asks again until every one is moved or Done
  const all = [...list], movedIds = new Set(), actName = actionNameOf(ctx), actUuid = actionUuidOf(ctx);
  while (all.some(t => !movedIds.has(t.id))) {
    // v0.0.461 (the map notes, g): one end button ("Done: the rest stay"; Done and Stop did the same); how many are moved
    // v0.0.591 (the Situational tab, R1 / P29 A, R6): the Action's name the title, "Push 3" its tag, the direction the sentence; no "click a creature
    // (here or its token) to move it", and no "1 of 3 moved" line (a moved creature is drawn off)
    // v0.0.592 (the Situational tab, step 3; R7, R8): the Action's name opens its card, the origin's name pings its token; each creature a row of
    // the list, its own distance (or "Moved") under its name
    const oName = pingLink(origin.name, origin.document?.uuid ?? origin.id);
    const pick = await pickBar({ icon: "fa-hand", done: "Done: the rest stay", cancel: false,
      text: actName ? `<b>${cardLink(actName, actUuid)}</b> <span class="lb-tag">${forcedStat(mode, N).replace(/ squares?$/, "")}</span>${forcedDir(mode, oName)}` : `<b>${forcedStat(mode, N).replace(/ squares?$/, "")}</b>: ${forcedDir(mode, oName)}`,
      options: all.map((t, n) => { const d = distanceFor(cfg, ctx, t, N); return { id: String(n), label: t.name, why: movedIds.has(t.id) ? "Moved" : d === N ? "" : `${label} ${d}`, token: t, img: tokenPic(t) || t.actor?.img || "", off: movedIds.has(t.id) }; }) });   // v0.0.397: a square with its picture   // v0.0.248: its token on the map can be clicked too; v0.0.249: its own distance by Tier
    if (pick == null || pick === "done") break;
    const t = all[Number(pick)];
    if (!t || movedIds.has(t.id)) break;
    if (await checkImmobilizedPush(origin, t, mode, f, immState)) {
      await pushOne(origin, t, distanceFor(cfg, ctx, t, N), mode, { withinReach: !!cfg.withinReach, reach, by, msg: ctx?.message ?? null });
      wentTo(ctx, t);
    }
    movedIds.add(t.id);
    giveBack();
  }
  } finally { try { giveBack(); setTimeout(giveBack, 300); } catch (e) { /* gone */ } }
}

/**
 * v0.0.350 (Lucas, playtest 4: "hold Alt while moving and it is Forced Movement, as Codex (Draw Steel) does; moving against something causes a
 * Collision"; GM only): the token goes in a straight line toward the square it was dropped on, any distance, no Reactions, no movement spent,
 * Difficult Terrain ignored; it stops before the first wall or creature and the squares left are a Collision (book: Forced Movement).
 */
export function forcedDragPath(cells, { wallAt, creatureAt, passAt = null }) {
  let done = 0, block = null, lastFree = 0;
  for (let n = 1; n < cells.length; n++) {
    if (wallAt(cells[n - 1], cells[n])) { block = { type: "wall" }; break; }
    const t = creatureAt(cells[n]);
    if (t) { block = { type: "creature", token: t }; break; }
    done = n;
    if (!passAt || !passAt(cells[n])) lastFree = n;   // v0.0.532: a Prone or Unconscious creature passed through, not ended in
  }
  done = lastFree;
  const total = cells.length - 1, unused = block ? total - done : 0, k = TWOD12.collision;
  const damage = !block ? { self: 0, other: 0 } : block.type === "wall" ? { self: unused * k.wall, other: 0 } : { self: unused * k.creature, other: unused * k.creature };
  return { done, block, unused, damage, total };
}

/** The Alt-drag's plan: { r (forcedDragPath), cells, end (the top-left point it stops on), w, h }. */
function forcedDragPlan(doc, dest) {
  const w = Math.max(1, Math.round(doc.width ?? 1)), h = Math.max(1, Math.round(doc.height ?? 1)), size = canvas.grid.size;
  const a = cellAt({ x: homePos(doc).x + 2, y: homePos(doc).y + 2 }), b = cellAt({ x: dest.x + 2, y: dest.y + 2 });
  const cells = [a, ...lineSteps({ x: a.j, y: a.i }, { x: b.j, y: b.i }, "left").map(c => ({ i: c.y, j: c.x }))];
  const mid = c => { const t = canvas.grid.getTopLeftPoint({ i: c.i, j: c.j }); return { x: t.x + (w * size) / 2, y: t.y + (h * size) / 2 }; };
  const all = forcedWays((canvas.tokens?.placeables ?? []).filter(t => t.document?.id !== doc.id && t.actor), doc.id).map(o => ({ ...o, set: new Set(tokenCells(o.t).map(c => `${c.i},${c.j}`)) }));   // v0.0.533
  const others = all.filter(o => o.way === "block"), lying = all.filter(o => o.way === "pass");   // v0.0.532 (Chapter 3, Collision)
  const foot = c => { const out = []; for (let di = 0; di < h; di++) for (let dj = 0; dj < w; dj++) out.push(`${c.i + di},${c.j + dj}`); return out; };
  const r = forcedDragPath(cells, { wallAt: (p, q) => wallBetween(mid(p), mid(q)) || spaceInWall(q, w, h), creatureAt: c => others.find(o => foot(c).some(k => o.set.has(k)))?.t ?? null, passAt: c => lying.some(o => foot(c).some(k => o.set.has(k))) });
  const end = canvas.grid.getTopLeftPoint({ i: cells[r.done].i, j: cells[r.done].j });
  return { r, cells, end, w, h };
}

export async function forcedDrag(doc, dest) {
  const { r, end } = forcedDragPlan(doc, dest);
  clearDragPreview();
  if (r.done > 0) await doc.update({ x: end.x, y: end.y }, moveOpts("forced", { animate: true, animation: { movementSpeed: TWOD12.pushSpeed, easing: "easeOutCubic" } }));
  const lines = [`<b>${esc(doc.name)}</b> is Force Moved ${r.done} square${r.done === 1 ? "" : "s"} (GM, Alt-drag).`];
  if (r.block?.type === "wall") { lines.push(`It hits a wall with ${r.unused} unused: <b>${r.damage.self} Vigor</b> damage.`); if (doc.actor && r.damage.self) lines.push(await collisionDamage(doc.actor, r.damage.self)); }
  else if (r.block) { lines.push(`They hit <b>${esc(r.block.token.name)}</b> with ${r.unused} unused: both take <b>${r.damage.self} Vigor</b> damage.`); if (doc.actor && r.damage.self) lines.push(await collisionDamage(doc.actor, r.damage.self)); if (r.block.token.actor && r.damage.other) lines.push(await collisionDamage(r.block.token.actor, r.damage.other)); }
  await ChatMessage.create({ content: sysLine("fa-hand", lines.filter(Boolean).join(" "), "pushmsg") });
}

/**
 * v0.0.351 (Lucas: "show the preview of where the token will stop plus the damage it will take while holding Alt"): while the GM drags a token
 * with Alt held, its path to the drop square is drawn in STYLE-3 (ink path, 35% ghost + gold landing border, red X on collision, dark plate).
 */
let dragGfx = null;
/** Is the Alt-drag preview on the map? */
export const dragPreviewShown = () => !!dragGfx;

export function clearDragPreview() { try { dragGfx?.destroy({ children: true }); } catch (e) { /* gone */ } dragGfx = null; }

export function drawDragPreview(preview) {
  const orig = canvas.tokens?.get(preview.document?.id);
  if (!orig) return clearDragPreview();
  const { r, cells, w, h } = forcedDragPlan(orig.document, { x: preview.document.x, y: preview.document.y });
  clearDragPreview();
  dragGfx = new PIXI.Container(); dragGfx.eventMode = "none";
  const g = new PIXI.Graphics(), gs = canvas.grid.size;
  const foot = c => { const out = []; for (let di = 0; di < h; di++) for (let dj = 0; dj < w; dj++) out.push({ i: c.i + di, j: c.j + dj }); return out; };
  const ctr = c => { const t = canvas.grid.getTopLeftPoint({ i: c.i, j: c.j }); return { x: t.x + (w * gs) / 2, y: t.y + (h * gs) / 2 }; };
  // Path squares in subtle pale ink + centerline dots
  if (r.done > 1) fillCells(g, cells.slice(1, r.done).flatMap(foot), MK.INK, 0.14);
  if (r.done > 0) {
    g.lineStyle(4, MK.INK, 0.9);
    for (let k = 0; k <= r.done; k++) { const p = ctr(cells[k]); if (k) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y); }
    g.lineStyle(0);
    for (let k = 1; k <= r.done; k++) { const p = ctr(cells[k]); g.beginFill(MK.INK, 0.9).drawCircle(p.x, p.y, Math.max(4, gs * 0.06)).endFill(); }
  }
  const at = canvas.grid.getTopLeftPoint({ i: cells[r.done].i, j: cells[r.done].j });
  if (r.done > 0) {
    fillCells(g, foot(cells[r.done]), MK.GOLD, 0.22);
    g.lineStyle(3, MK.GOLD, 1).drawRect(at.x + 2, at.y + 2, w * gs - 4, h * gs - 4);
  }
  if (r.block && cells[r.done + 1]) {
    fillCells(g, foot(cells[r.done + 1]), MK.RED, 0.35);
    const x0 = ctr(cells[r.done + 1]), k = gs * 0.2;
    g.lineStyle(4, MK.RED, 1).moveTo(x0.x - k, x0.y - k).lineTo(x0.x + k, x0.y + k).moveTo(x0.x + k, x0.y - k).lineTo(x0.x - k, x0.y + k);
  }
  dragGfx.addChild(g);
  if (r.done > 0) {
    try {
      const sp = ghostSprite(orig, { x: at.x, y: at.y, w: w * gs, h: h * gs });
      if (sp) dragGfx.addChild(sp);
    } catch (e) { /* no picture */ }
  }
  const txt = `Forced: ${r.done} sq.${r.block ? ` · hits ${r.block.type === "wall" ? "a wall" : r.block.token?.name ?? "a creature"}: ${r.damage.self} Vigor${r.block.type === "creature" ? " each" : ""}` : ""}`;
  const pl = MK.plate([txt], { fs: Math.max(13, Math.round(gs * 0.19)), warn: !!r.block });
  pl.position.set(at.x + (w * gs) / 2, at.y - 6);
  dragGfx.addChild(pl);
  MK.addOnTop(dragGfx, MK.Z.ACTIVE);
}
