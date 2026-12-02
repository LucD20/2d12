// v0.0.345 (Lucas, playtest 4: "selecting a Frightened creature should show where its origin is, so you know the direction and plan your turn"):
// while you control a creature with a Movement limit (Frightened: moving closer to its source is Difficult Terrain), the map draws a dashed line
// from it to the source, a ring on the source and a label. Faded, with "(not seen)", while the creature can't see its source (no effect then).
// Nothing is saved: it is drawn from the effects of the controlled tokens.
import { seesOrigin } from "./escalation.mjs";
import { normGate } from "./fxrules.mjs";
import { activeEntries, effectRules } from "./rulequery.mjs";
import * as MK from "./mapmark.mjs";
const NAME = "twod12-fearline", PURPLE = 0xb06ad8;

/** Pure: the label for one limit. how: "difficult" | "cant"; dir: "closer" | "away". */
export function fearLabel({ name, source, how, dir, seen }) {
  const what = how === "difficult" ? `moving ${dir === "away" ? "away" : "closer"} is Difficult Terrain` : `can't move ${dir === "away" ? "away" : "closer"}`;
  return `${name} of ${source}: ${seen ? what : "not seen (no effect now)"}`;
}

/** The limits of a token's creature, each with its source token: [{ name, source, token, how, dir, seen }]. */
export function fearSources(tok) {
  const actor = tok?.actor, out = [];
  if (!actor) return out;
  const gm = !!globalThis.game?.user?.isGM;
  for (const e of activeEntries(actor)) {
    for (const r of effectRules(e)) {
      if (r.kind !== "limit" || !r.moveDir) continue;
      const g = normGate(r.gate, r);
      const o = g.origin || e.origin || "", src = (canvas?.tokens?.placeables ?? []).find(t => t.document?.uuid === o || (t.actor && t.actor.uuid === o));
      if (!src || src.id === tok.id) continue;
      // Never leak a GM-hidden or non-visible token's coordinates to a player
      if (!gm && (src.document?.hidden || src.visible === false)) continue;
      let seen = true; if (g.sees) { try { seen = seesOrigin(actor, g.origin ? { origin: g.origin } : e); } catch (err) { seen = true; } }
      out.push({ name: String(e.name ?? "").replace(/\s*\(.*\)\s*$/, ""), source: src.name, token: src, how: r.moveHow === "difficult" ? "difficult" : "cant", dir: r.moveDir === "away" ? "away" : "closer", seen });
    }
  }
  return out;
}

const host = () => canvas?.interface ?? canvas?.stage ?? null;
function clear() { const l = host(); for (const c of [...(l?.children ?? [])].filter(x => x.name === NAME)) { l.removeChild(c); c.destroy({ children: true }); } }
const center = t => t.center ?? { x: t.x + t.w / 2, y: t.y + t.h / 2 };
function draw() {
  queued = false;
  clear();
  if (!canvas?.ready) return;
  const box = new PIXI.Container(); box.name = NAME; box.eventMode = "none";
  const fs = Math.max(12, Math.round((canvas.grid?.size ?? 100) * 0.16));
  for (const tok of canvas.tokens?.controlled ?? []) {
    const list = fearSources(tok);
    let topY = (tok.y ?? center(tok).y) - 6;
    for (const f of list) {
      const a = center(tok), b = center(f.token), alpha = f.seen ? 0.95 : 0.4;
      const g = new PIXI.Graphics(), dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, dash = 14, gap = 9;
      g.lineStyle(4, PURPLE, alpha);
      for (let s = 0; s < len; s += dash + gap) { const e = Math.min(len, s + dash); g.moveTo(a.x + (dx * s) / len, a.y + (dy * s) / len).lineTo(a.x + (dx * e) / len, a.y + (dy * e) / len); }
      const r = Math.max(f.token.w, f.token.h) / 2 + 6;
      g.lineStyle(4, PURPLE, alpha).drawCircle(b.x, b.y, r);
      box.addChild(g);
      const what = f.how === "difficult" ? `Moving ${f.dir === "away" ? "away" : "closer"} is Difficult Terrain` : `Can't move ${f.dir === "away" ? "away" : "closer"}`;
      const pl = MK.plate([`${f.name} of ${f.source}`, f.seen ? what : "Not seen (no effect now)"], { fs, color: f.seen ? 0xecd6fb : 0xbfb3c8 });
      pl.position.set(a.x, topY);
      topY -= (pl.height || 36) + 4;
      box.addChild(pl);
    }
  }
  if (box.children.length) MK.addOnTop(box, MK.Z.ACTIVE - 100); else box.destroy();
}
let queued = false;
const redraw = () => { if (queued) return; queued = true; requestAnimationFrame(() => { try { draw(); } catch (e) { console.warn("twod12 | Frightened line", e); } }); };

export function registerFearLine() {
  for (const h of ["controlToken", "refreshToken", "updateToken", "sightRefresh", "createActiveEffect", "deleteActiveEffect", "updateActiveEffect", "canvasReady", "canvasPan"]) Hooks.on(h, redraw);
  Hooks.on("canvasTearDown", () => { queued = false; clear(); });
}
