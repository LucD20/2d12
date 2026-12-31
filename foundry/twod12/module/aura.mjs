// Auras (Round 11 of the rules): an area that follows its origin. It reaches a number of squares from every square the creature occupies
// (the footprint of an Emanation around that creature) and moves with it. A creature inside gains the Aura's Effect as soon as it enters and
// loses it when it leaves. The origin decides whether it is affected itself. The GM's client keeps the scene's Auras up to date.
// An Aura is a setting of an Effect or of a passive (Feature or Talent): "Aura N around the creature: [who] inside gain [an Effect]".
import { zonesAuto } from "./autolevel.mjs";   // v0.1.54
import { offersIn } from "./zone.mjs";
import { insideFor, givesFor, rowTargetTerms } from "./fxrules.mjs";
import { homePos } from "./lean.mjs";
import { TWOD12 } from "./config.mjs";
import { perFrame, logOnlyChange, deleteEffects, givesInTurn, outOfReach } from "./util.mjs";
import { tokenDistance } from "./light.mjs";
import { sameLevel } from "./levels.mjs";
import { rulesOfType, flagOf, numberOf, areaTargetFits, shortName } from "./rulequery.mjs";
import { addOnTop, Z } from "./mapmark.mjs";
const F = "twod12";

/** Pure: which creatures are inside which Auras. sources: [{ key, token, aura: { size, who, self } }]; dist(a, b): squares (adjacent: 1); side(t): the disposition;
 *  fits(source, t): the row's terms about the creature (v0.1.3; none: only who is inside, on a side the row reaches). Returns Map(token id -> Map(key -> source)). */
export function auraPlan(sources, tokens, dist, side, fits = null) {
  const want = new Map();
  for (const src of sources) {
    for (const t of tokens) {
      const own = t.id === src.token.id;
      if (own) { if (!src.aura.self) continue; }
      else {
        // v0.0.327 (PACK ZONE): the shared Who of the areas: allies are the origin's side, everyone else an enemy (a neutral counts as an enemy)
        const ally = side(src.token) === side(t);
        const who = src.aura.who ?? "allies";
        if (!(who === "all" || (who === "allies" && ally) || (who === "enemies" && !ally))) continue;
        if (dist(src.token, t) > (Number(src.aura.size) || 1)) continue;
      }
      if (fits && !fits(src, t)) continue;
      if (!want.has(t.id)) want.set(t.id, new Map());
      want.get(t.id).set(src.key, src);
    }
  }
  return want;
}

/** The Auras of the creatures in the scene: one source per active carry row, or a draw-only source for Guard/Heal/HT/Diff Auras. */
export function sourcesOf(tokens) {
  const out = [];
  for (const t of tokens) {
    for (const { rule: r, effect: e, index: i, cause } of rulesOfType(t.actor, "aura")) {
      if (flagOf(e, "auraFrom")) continue;
      let o = null; try { o = e.origin ? fromUuidSync(e.origin) : null; } catch (err) { o = null; }
      const oa = o?.documentName === "Actor" ? o : o?.actor ?? t.actor;
      const size = Math.max(1, numberOf(r.size || "1", { actor: t.actor, effect: e, origin: oa, fallback: 1 }));
      const rows = insideFor(r.inside, cause, t.actor.uuid);   // v0.0.744: a row's `when` against its Effect's cause
      const carries = givesFor(r.inside, cause, t.actor.uuid).filter(c => c.row.effect?.uuid);
      const base = { name: shortName(e.name), size, formula: String(r.size || "1"), show: r.drawn !== false, outline: r.outlineColor || "", fill: r.fillColor || "", rows };
      const WHO = { everyone: "all", allies: "allies", enemies: "enemies" };   // the runtime's sides (TWOD12.auraColors)
      if (carries.length) {
        carries.forEach(({ row: c, n }) => {
          const key = n === 0 ? `${t.actor.uuid}|${e.id}|${i}` : `${t.actor.uuid}|${e.id}|${i}|${n}`;
          out.push({ key, token: t, aura: { ...base, who: WHO[c.affects] ?? "allies", self: !!c.alsoOrigin, fxUuid: c.effect.uuid, when: rowTargetTerms(c), cause } });
        });
      } else {
        const first = ["gainsGuard", "heals", "hazardousTerrain", "difficultTerrain", "obscuringTerrain", "notSolidGround"].map(k => rows.find(x => x.row === k)).find(Boolean);
        out.push({ key: `${t.actor.uuid}|${e.id}|${i}`, token: t, aura: { ...base, who: WHO[first?.affects] ?? "allies", self: false, fxUuid: "" } });
      }
    }
  }
  return out;
}

let timer = null, running = false, again = false;
// v0.0.866 (Lucas, 2026-12-19: the Ash Acolyte's Aura applied one movement late): a movement says where it ends, and the document can still be on
// its way when the hooks fire (zone.mjs found the same in v0.0.270). Each moving token's destination is read in its place until it gets there.
const landing = new Map();
/** Pure: the token as the Auras read it: at its movement's destination while it is on its way there (dest: { x, y } or none). */
export function atLanding(t, dest) {
  const d = t?.document ?? t;
  if (!dest || !d || (d.x === dest.x && d.y === dest.y)) return t;
  return { id: t.id, document: Object.create(d, { x: { value: dest.x }, y: { value: dest.y } }) };
}
export function scheduleAuraRefresh() { clearTimeout(timer); timer = setTimeout(refreshAuras, 250); }

export async function refreshAuras() {
  if (!game.user?.isActiveGM || !canvas?.scene) return;
  if (running) { again = true; return; }
  running = true;
  try {
    const { createEffect, originInfo } = await import("./effects.mjs");
    const tokens = (canvas.tokens?.placeables ?? []).filter(t => t.actor && !t.actor.statuses?.has?.("dead") && !t.combatant?.isDefeated);
    for (const [id, dest] of landing) { const d = canvas.scene.tokens?.get?.(id); if (!d || (d.x === dest.x && d.y === dest.y)) landing.delete(id); }
    const at = t => atLanding(t, landing.get(t.id));
    // v0.1.3 (the Effects review): given by want (the row's terms about the creature too), taken away by inside: zone.mjs refreshZones says why
    // the sources with an Effect only: one that is drawn (its row is off now: givesFor) keeps nothing on a creature
    const srcs = sourcesOf(tokens).filter(s => s.aura.fxUuid), dist = (a, b) => (sameLevel(a, b) ? tokenDistance(at(a), at(b)) : Infinity), side = t => Number(t.document?.disposition ?? 0);
    const inside = auraPlan(srcs, tokens, dist, side), want = auraPlan(srcs, tokens, dist, side, (src, t) => areaTargetFits(src.aura.when, t.actor, src.aura.cause ?? null, src.token.actor.uuid));
    const items = new Map();
    const itemOf = async uuid => { if (!items.has(uuid)) items.set(uuid, await fromUuid(uuid)); return items.get(uuid); };
    const done = new Set(), held = [], offer = offersIn("aura", canvas.scene.id, tokens.map(t => [t.actor.uuid, inside.get(t.id)]));
    for (const t of tokens) {
      const actor = t.actor;
      if (done.has(actor.uuid)) continue;
      done.add(actor.uuid);
      const mine = want.get(t.id) ?? new Map(), still = inside.get(t.id) ?? new Map();
      const have = actor.effects.filter(e => e.getFlag(F, "auraFrom"));
      const stale = have.filter(e => !still.has(e.getFlag(F, "auraFrom"))).map(e => e.id);
      if (stale.length && zonesAuto()) await deleteEffects(actor, stale);
      outOfReach(actor.uuid, still);
      for (const [key, src] of mine) {
        if (have.some(e => e.getFlag(F, "auraFrom") === key)) continue;
        const item = await itemOf(src.aura.fxUuid);
        if (item && !zonesAuto()) { if (offer(key, actor)) held.push({ source: src.aura.name ?? "", hidden: !!t.document?.hidden, job: [actor, item, { ...originInfo(src.token.actor.uuid), ...(src.aura.cause ? { cause: src.aura.cause } : {}) }, null, { auraFrom: key }] }); continue; }   // v0.1.54
        if (item && givesInTurn(actor.uuid, key, item.name, [t, src.token].map(x => `${x.document?.x},${x.document?.y}`).join("|"))) continue;
        if (item) await createEffect(actor, item, { ...originInfo(src.token.actor.uuid), ...(src.aura.cause ? { cause: src.aura.cause } : {}) }, null, { auraFrom: key });   // v0.1.3: with what gave the Aura, as a Zone's
      }
    }
    if (held.length) await (await import("./byhand.mjs")).holdAreas(held);
  } catch (e) { console.warn("twod12 | auras", e); }
  finally { running = false; if (again) { again = false; scheduleAuraRefresh(); } }
}

/** The squares an Aura covers around a token, as top-left pixels: every square whose distance (in squares, adjacent: 1) to the token is within the size. */
export function auraCells(token, size, gs, dist) {
  const d = token.document ?? token, w = Math.max(1, Math.round(d.width ?? 1)), h = Math.max(1, Math.round(d.height ?? 1));
  const out = [];
  for (let j = -size; j < h + size; j++) for (let i = -size; i < w + size; i++) {
    const hp = homePos(d), cell = { x: hp.x + i * gs, y: hp.y + j * gs, width: 1, height: 1 };
    if (dist(cell, token) <= size) out.push({ x: cell.x, y: cell.y });
  }
  return out;
}

/** The color of an Aura's outline and of its squares: its own ("#rrggbb"), else the default of who it affects. */
export const auraColors = aura => {
  const def = TWOD12.auraColors[aura?.who] ?? TWOD12.auraColors.allies, num = (v, d) => parseInt(/^#[0-9a-f]{6}$/i.test(String(v ?? "")) ? String(v).slice(1) : d.slice(1), 16);
  return { outline: num(aura?.outline, def), fill: num(aura?.fill, def) };
};

/** The edges of a set of squares, [[x1, y1, x2, y2]]: only the ones next to a square that is not in the set (the limits of the area). cells: top-left pixels. */
export function outlineSegments(cells, gs) {
  const has = new Set(cells.map(c => `${c.x},${c.y}`)), seg = [];
  for (const { x, y } of cells) {
    if (!has.has(`${x},${y - gs}`)) seg.push([x, y, x + gs, y]);
    if (!has.has(`${x},${y + gs}`)) seg.push([x, y + gs, x + gs, y + gs]);
    if (!has.has(`${x - gs},${y}`)) seg.push([x, y, x, y + gs]);
    if (!has.has(`${x + gs},${y}`)) seg.push([x + gs, y, x + gs, y + gs]);
  }
  return seg;
}

// On the map: during a combat the limits of every Aura are drawn (a line with a soft glow); hovering a token always shows its Aura, and also
// tints the squares it covers. Each Aura can have its own colors. Every client draws it (the GM's client is the one that applies the effects).
const LAYER = "twod12-aura", overlays = new Map();
let hoveredId = null, drawTimer = null;
const outlinesOn = () => { try { return game.settings.get("twod12", "auraOutlines") !== false; } catch (e) { return true; } };
const gridOk = () => !!(canvas?.ready && canvas.scene && canvas.grid && canvas.grid.type !== 0 && !canvas.grid.isHexagonal);

function strokeSegments(g, segs, color, width, alpha) {
  if (!segs.length) return;
  if (typeof g.lineStyle === "function") { g.lineStyle(width, color, alpha); for (const [a, b, c, d] of segs) { g.moveTo(a, b); g.lineTo(c, d); } }   // PixiJS 7
  else { for (const [a, b, c, d] of segs) { g.moveTo(a, b); g.lineTo(c, d); } g.stroke({ width, color, alpha, cap: "round", join: "round" }); }   // PixiJS 8
}
function clearOverlays() {
  for (const h of overlays.values()) { try { h.parent?.removeChild(h); h.destroy({ children: true }); } catch (e) { /* already gone */ } }
  overlays.clear();
  try { canvas?.interface?.grid?.clearHighlightLayer?.(LAYER); } catch (e) { /* nothing drawn */ }
}
export const clearAura = () => { hoveredId = null; clearOverlays(); };

export function redrawAuras() {
  clearOverlays();
  if (!gridOk()) return;
  try {
    const inCombat = !!game.combat?.started && outlinesOn(), gs = canvas.grid.size;
    // v0.0.866 (Lucas, 2026-12-19: "I can see the aura through the fog of war"): the interface layer is over the fog, so an Aura is drawn only for a
    // token seen now, and only its edges and squares in sight (Foundry's test; with no vision on, as the GM with no token, everything is in sight)
    const tokens = (canvas.tokens?.placeables ?? []).filter(t => t.actor && t.visible !== false && (game.user.isGM || !t.document.hidden));
    const seen = p => { try { const v = canvas.visibility; return !v?.tokenVision || !v.testVisibility || v.testVisibility(p, { tolerance: gs / 4 }); } catch (e) { return true; } };
    for (const t of tokens) {
      if (!inCombat && t.id !== hoveredId) continue;
      const sources = sourcesOf([t]);
      if (!sources.length) continue;
      const holder = new PIXI.Container(), grid = canvas.interface?.grid;
      for (const src of sources) {
        if (src.aura.show === false) continue;   // v0.0.323: "Shown on the map" off: it works, it isn't drawn
        const cells = auraCells(t, Math.max(1, Number(src.aura.size) || 1), gs, tokenDistance), { outline, fill } = auraColors(src.aura);
        const segs = outlineSegments(cells, gs).filter(([x1, y1, x2, y2]) => seen({ x: (x1 + x2) / 2, y: (y1 + y2) / 2 })), glow = new PIXI.Graphics(), line = new PIXI.Graphics();
        strokeSegments(glow, segs, outline, 8, 0.22);
        strokeSegments(line, segs, outline, 3, 0.95);
        holder.addChild(glow, line);
        if (t.id === hoveredId && grid?.highlightPosition) {   // the squares it covers, only on hover
          if (!grid.highlightLayers?.[LAYER]) grid.addHighlightLayer(LAYER);
          for (const c of cells) if (seen({ x: c.x + gs / 2, y: c.y + gs / 2 })) grid.highlightPosition(LAYER, { x: c.x, y: c.y, color: fill, border: fill, alpha: 0.22 });
        }
      }
      holder.eventMode = "none"; addOnTop(holder, Z.RINGS);   // v0.0.613 (B2): a perimeter on the floor, as the range rings
      const at = homePos(t.document);
      holder.auraBase = { x: at.x, y: at.y };   // v0.0.900: where it was drawn (followToken)
      overlays.set(t.id, holder);
    }
  } catch (e) { console.warn("twod12 | aura drawing", e); }
}
export function scheduleAuraDraw() { clearTimeout(drawTimer); drawTimer = setTimeout(redrawAuras, 120); }

/**
 * v0.0.900 (Lucas, n866: "the aura movement isnt smooth"): the outline was redrawn only after the movement, so it jumped to the token. It now goes
 * with the token on each frame of its animation (shifted from where it was drawn) and is redrawn in full once the token stops. A drag's preview is
 * no movement; an outline is hidden with its token. Returns true when it moved.
 */
export function followToken(token) {
  const h = overlays.get(token?.id);
  if (!h?.auraBase || token.isPreview || !token.document) return false;
  h.visible = token.visible !== false;
  const p = homePos(token.document), dx = p.x - h.auraBase.x, dy = p.y - h.auraBase.y;
  if ((h.position?.x ?? 0) === dx && (h.position?.y ?? 0) === dy) return false;
  h.position.set(dx, dy);
  if (token.id === hoveredId) { try { canvas?.interface?.grid?.clearHighlightLayer?.(LAYER); } catch (e) { /* nothing drawn */ } }   // its squares come back with the redraw
  scheduleAuraDraw();
  return true;
}

export function registerAuraHooks() {
  const poke = () => { scheduleAuraRefresh(); scheduleAuraDraw(); };
  // v0.0.361 (PACK PERF, D40): a hover draws the Auras once on the next frame (moving the mouse over several tokens drew them all each time)
  const hoverDraw = perFrame(redrawAuras);
  Hooks.on("hoverToken", (token, hovered) => { hoveredId = hovered ? token.id : (hoveredId === token.id ? null : hoveredId); hoverDraw(); });
  Hooks.on("canvasTearDown", () => { clearTimeout(drawTimer); clearAura(); });
  Hooks.on("refreshToken", followToken);   // v0.0.900
  Hooks.on("updateToken", (doc, ch) => { if (["x", "y", "elevation", "width", "height", "hidden", "disposition"].some(k => k in ch)) poke(); });
  Hooks.on("moveToken", (doc, movement) => { const d = movement?.destination; if (d && Number.isFinite(d.x) && Number.isFinite(d.y)) landing.set(doc.id, { x: d.x, y: d.y }); poke(); });   // v0.0.866
  for (const h of ["createToken", "deleteToken", "canvasReady", "createActiveEffect", "deleteActiveEffect", "updateActiveEffect", "createCombat", "deleteCombat", "combatStart", "createItem", "deleteItem", "updateItem"]) Hooks.on(h, poke);
  Hooks.on("updateCombat", (combat, ch) => { if (!logOnlyChange(ch)) poke(); });   // D40: not on a log line
  Hooks.on("sightRefresh", scheduleAuraDraw);
  Hooks.on("updateActor", (a, ch) => { if (ch?.system && "escalation" in ch.system) poke(); });
}
