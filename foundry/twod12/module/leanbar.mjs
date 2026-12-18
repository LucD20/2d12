// v0.0.843 (the Lean redesign; Lucas, checklist on v0.0.835: "Lets rework it so it looks more intuitive and easy to click"; the mockup
// foundry/mockups/lean-rework, Lucas's pick "B with A visual"): while a creature is Leaning, a bar in the HUD's ask slot (the pick bar's frame)
// lays out the four corners of its square as they are on the map, each with what it changes ("Goblin: Total → No cover"), numpad 7 9 1 3 pick
// them, and Stop Leaning removes the condition. After a pick it folds to one line with Change. Hovering a corner (here or its bracket on the map,
// lean.mjs) shows the preview: a ghost of the token at that corner, the Line of Effect lines and the cover before and after on each creature it
// changes. The pure parts first (tests t567), then Foundry.
import { esc, deleteEffects } from "./util.mjs";
import { askHtml } from "./sitframe.mjs";
import { leanOf, homePos, pickPeek, leanTo, setLeanUi, redrawLean, leaningEffects } from "./lean.mjs";
import { coverBetween, wallBlocks } from "./cover.mjs";
import { tokenNameShown } from "./sitnames.mjs";
import { GREEN as LOE_GREEN, RED as LOE_RED, CASE, RING } from "./loe.mjs";
import * as MK from "./mapmark.mjs";
import { themePortals } from "./theme.mjs";

/** The corners in the bar's order (as on the map: top row, then bottom row), their names and their numpad keys. */
export const ORDER = ["tl", "tr", "bl", "br"];
export const NAMES = { tl: "Top-left", tr: "Top-right", bl: "Bottom-left", br: "Bottom-right" };
export const KEYS = { tl: 7, tr: 9, bl: 1, br: 3 };
export const KEY_CODES = { Numpad7: "tl", Numpad9: "tr", Numpad1: "bl", Numpad3: "br" };
/** The cover levels in short (0 none … 4 Total). */
export const LEVELS = ["No cover", "Low", "Medium", "High", "Total"];

/** Pure: "Total → No cover". */
export const shiftText = (before, after) => `${LEVELS[before] ?? "?"} → ${LEVELS[after] ?? "?"}`;
/** Pure: a corner's second line: "No change", "Goblin: Total → No cover", or the first one and "+2 more". changes: [{ name, before, after }]. */
export function cornerWhy(changes = []) {
  if (!changes.length) return "No change";
  const [c] = changes, first = `${c.name ? `${c.name}: ` : ""}${shiftText(c.before, c.after)}`;
  return changes.length > 1 ? `${first}, +${changes.length - 1} more` : first;
}
/** Pure: the key a keydown picks (numpad 7 9 1 3), or null; never while typing in a field. ev: { code, target: { tagName, isContentEditable } }. */
export function keyCorner(ev) {
  const tag = String(ev?.target?.tagName ?? "");
  if (/^(input|textarea|select)$/i.test(tag) || ev?.target?.isContentEditable) return null;
  if (ev?.ctrlKey || ev?.altKey || ev?.metaKey) return null;
  return KEY_CODES[ev?.code] ?? null;
}

/**
 * Pure: the bar's HTML. o: { name (the creature's), corner (the one picked, or ""), open (the four corners shown), rows: { tl: { why, dim } … } }.
 * Open: "Lean", "Pick a corner of Aveline's square.", the four corners two a row, Stop Leaning. Folded: "Leaning", "Bottom-right corner. Your
 * cover is 1 level lower.", Change and Stop Leaning.
 */
export function leanBarHtml({ name = "", corner = "", open = true, rows = {} } = {}) {
  const stop = '<button type="button" class="lb-give lb-stop" data-lean="stop">Stop Leaning</button>';
  if (!open && corner) {
    return askHtml({ icon: "fa-eye", head: "Leaning", text: `${esc(NAMES[corner] ?? "")} corner. Your cover is 1 level lower.`, lines: 1,
      left: '<button type="button" class="lb-change" data-lean="change">Change</button>', give: stop });
  }
  const opts = ORDER.map(k => {
    const r = rows[k] ?? {}, on = k === corner;
    return `<button type="button" class="lb-corner${on ? " on" : ""}${r.dim ? " dim" : ""}" data-corner="${k}"${on ? ' aria-pressed="true"' : ""}>`
      + `<kbd>${KEYS[k]}</kbd><span class="tx"><span class="nm">${NAMES[k]}</span><span class="why">${esc(r.why ?? "No change")}</span></span></button>`;
  }).join("");
  const who = name ? `${esc(name)}'s` : "your";
  return askHtml({ icon: "fa-eye", head: "Lean", text: `Pick a corner of ${who} square.`, lines: 1, opts, optsCls: "lb-corners", give: stop });
}

/* ------------------------------------------------------------------------------------------------ Foundry */

const L = { bar: null, id: "", corner: "", changing: false, key: "", rows: {}, html: "" };
let pv = null;   // the preview's PIXI container

const rectOf = d => { const s = canvas.grid.size, h = homePos(d); return { x: h.x, y: h.y, w: d.width * s, h: d.height * s }; };
/** Is this corner closed by a wall (she can only lean inside her square there)? */
const closed = (rect, k) => pickPeek(rect, k, canvas.grid.size, wallBlocks).mode === "inside";
/** The creatures the preview counts: this user's targets, or else every creature on the map she could see. */
function others(t) {
  const tg = [...(game.user?.targets ?? [])].filter(o => o.id !== t.id && o.document?.parent === canvas.scene);
  if (tg.length) return tg;
  return (canvas.tokens?.placeables ?? []).filter(o => o.id !== t.id && o.actor && o.visible !== false && !o.document?.hidden && !o.document?.flags?.twod12?.placed);
}
/** What leaning from corner k changes, against standing in her square's center: [{ token, name, before, after }]. */
function changesAt(t, k, list = others(t)) {
  const out = [];
  for (const o of list) {
    const b = coverBetween(t, o, { from: "center" }), a = coverBetween(t, o, { from: k });
    if (b && a && a.level !== b.level) out.push({ token: o, name: tokenNameShown(o) ? String(o.name ?? "").replace(/\s*\(.*\)\s*$/, "") : "", before: b.level, after: a.level, cover: a });
  }
  return out;
}
const stateKey = (t, list) => [t.id, t.document.x, t.document.y, leanOf(t.document)?.corner ?? "", ...list.map(o => `${o.id}:${o.document.x},${o.document.y}`)].join("|");

function clearPreview() {
  MK.clearPlateSpots("leanpv");
  if (pv && !pv.destroyed) { pv.parent?.removeChild(pv); pv.destroy({ children: true }); }
  pv = null;
}
/** The preview for corner k ("center": the ghost back in her square), or none (k null). */
function preview(d, k) {
  clearPreview();
  const t = d?.object;
  if (!k || !t || !canvas?.ready) return;
  const s = canvas.grid.size, r = rectOf(d);
  const p = k === "center" ? { x: r.x, y: r.y } : pickPeek(r, k, s, wallBlocks);
  pv = new PIXI.Container(); pv.eventMode = "none";
  // the ghost: her token's picture where she would stand, faint
  try {
    const sp = new PIXI.Sprite(t.texture ?? t.mesh?.texture);
    sp.width = r.w; sp.height = r.h; sp.position.set(p.x, p.y); sp.alpha = 0.42;
    pv.addChild(sp);
  } catch (e) {
    const g = new PIXI.Graphics(); g.lineStyle(2, MK.INK, 0.6).drawCircle(p.x + r.w / 2, p.y + r.h / 2, Math.min(r.w, r.h) * 0.42); pv.addChild(g);
  }
  if (k !== "center") {
    const g = new PIXI.Graphics(), fs = Math.max(13, Math.round(s * 0.16));
    for (const c of changesAt(t, k)) {
      const o = c.cover.origin;
      for (const q of c.cover.corners) {
        MK.dashLine(g, o, q, { color: CASE, alpha: 0.55, width: 4.8, dash: 9, gap: 6 });
        MK.dashLine(g, o, q, { color: q.blocked ? LOE_RED : LOE_GREEN, alpha: 0.96, width: 2.6, dash: 9, gap: 6 });
        g.lineStyle(1.5, RING, 0.95).beginFill(q.blocked ? LOE_RED : LOE_GREEN, 1).drawCircle(q.x, q.y, 4.5).endFill();
      }
      const pl = MK.plate([shiftText(c.before, c.after)], { fs, color: c.after < c.before ? LOE_GREEN : MK.RED });
      const b = pl.getLocalBounds?.() ?? { width: 120, height: 24 }, sc = pl.scale?.x || 1, w = b.width * sc, h = b.height * sc;
      const tx = c.token.center?.x ?? c.token.x, spot = MK.claimPlateSpot("leanpv", tx, (c.token.y ?? 0) - 8 - h / 2, w, h, { prefer: "up" });
      pl.position.set(spot.x, spot.y + h / 2);
      pv.addChild(pl);
    }
    pv.addChildAt(g, 0);
  }
  MK.addOnTop(pv, MK.Z.LOE);
}

function place(bar) {
  const hud = globalThis.__twod12Hud ?? null, slot = hud?.hudAskSlot?.() ?? null;
  if (slot) {
    if (bar.parentElement === slot) return;
    const side = !!slot.classList?.contains("hb-ask");
    bar.classList.add("in-hud"); bar.classList.toggle("in-side", side); slot.append(bar); hud.hudAsking(true, side);
  } else if (!bar.isConnected || !bar.closest(".twod12-hud")) {
    if (bar.parentElement !== document.body) { bar.classList.remove("in-hud", "in-side"); document.body.append(bar); }
  }
}
function closeBar() {
  clearPreview();
  if (!L.bar) return;
  L.bar.remove(); L.bar = null; L.html = ""; L.key = "";
  try { globalThis.__twod12Hud?.hudAsking?.(false); } catch (e) { /* gone */ }
}
const subjectDoc = () => canvas?.tokens?.get?.(L.id)?.document ?? null;
async function stopLeaning(d) {
  const a = d?.actor, ids = leaningEffects(a).map(e => e.id);
  if (ids.length) await deleteEffects(a, ids);
}
function pick(d, k) { clearPreview(); L.changing = false; leanTo(d, k); }
function makeBar() {
  const bar = document.createElement("div");
  bar.className = "twod12-linebar twod12-leanbar";
  bar.addEventListener("click", ev => {
    const b = ev.target.closest("button"), d = subjectDoc();
    if (!b || !d) return;
    ev.preventDefault();
    if (b.dataset.corner) return pick(d, b.dataset.corner);
    if (b.dataset.lean === "change") { L.changing = true; L.html = ""; redrawLean(); return; }
    if (b.dataset.lean === "stop") { closeBar(); stopLeaning(d).catch(e => console.warn("twod12 | Stop Leaning", e)); }
  });
  bar.addEventListener("mouseover", ev => { const b = ev.target.closest("button[data-corner]"); if (b && !b.contains(ev.relatedTarget)) preview(subjectDoc(), b.dataset.corner); });
  bar.addEventListener("mouseout", ev => { const b = ev.target.closest("button[data-corner]"); if (b && !b.contains(ev.relatedTarget)) clearPreview(); });
  return bar;
}
/** lean.mjs calls this on every redraw with the creature whose corners are shown (or null). */
function sync(t) {
  if (typeof document === "undefined") return;
  if (!t) return closeBar();
  const d = t.document, corner = leanOf(d)?.corner ?? "";
  if (L.id !== t.id) Object.assign(L, { id: t.id, changing: false, key: "", rows: {} });
  if (corner !== L.corner) { L.corner = corner; L.changing = false; }
  const open = !corner || L.changing;
  if (open) {
    const list = others(t), key = stateKey(t, list);
    if (key !== L.key) {
      const r = rectOf(d);
      L.rows = Object.fromEntries(ORDER.map(k => [k, { why: cornerWhy(changesAt(t, k, list)), dim: closed(r, k) }]));
      L.key = key;
    }
  }
  const html = leanBarHtml({ name: t.name ?? "", corner, open, rows: L.rows });
  const fresh = !L.bar;
  if (fresh) { L.bar = makeBar(); L.bar.dataset.askKey = `lean-${t.id}`; }
  if (html !== L.html) { L.bar.innerHTML = html; L.html = html; }
  place(L.bar);
  if (fresh) { try { themePortals(L.bar); } catch (e) { /* no theme */ } }
}

export function registerLeanBar() {
  setLeanUi({ sync, preview, closed });
  // the corners by key: numpad 7 9 1 3, while the bar is up and not waiting behind another question, never while typing
  window.addEventListener("keydown", ev => {
    if (!L.bar?.isConnected || L.bar.classList.contains("ask-wait")) return;
    const k = keyCorner(ev), d = k ? subjectDoc() : null;
    if (!d) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    pick(d, k);
  }, true);
  Hooks.on("canvasTearDown", () => { clearPreview(); closeBar(); });
}
