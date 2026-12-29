// v0.0.345 (Lucas, playtest 4: "selecting a Frightened creature should show where its origin is, so you know the direction and plan your turn"):
// while you control a creature with a Movement limit (Frightened: moving closer to its source is Difficult Terrain), the map draws a dashed line
// from it to the source, a ring on the source and a label. Faded, with "(not seen)", while the creature can't see its source (no effect then).
// Nothing is saved: it is drawn from the effects of the controlled tokens.
import { seesOrigin } from "./escalation.mjs";
import { activeEntries, effectRules } from "./rulequery.mjs";
import * as MK from "./mapmark.mjs";
const NAME = "twod12-fearline", PURPLE = 0xb06ad8, GOLD = MK.GOLD;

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
      // v0.0.673 (Lucas's checklist on v0.0.672: "a subtle cover to show who you are provoked by"): a rule with Banes on every target but its origin
      // (Provoked) draws a thinner gold line to it, read from the rule, not the name
      const w = JSON.stringify(r.when ?? []);
      const provoke = r.ruleType === "rolls" && w.includes('{"not":"action:targets:origin"}');
      if (!provoke && (r.ruleType !== "limits" || !r.movement)) continue;
      const o = e.origin || "", src = (canvas?.tokens?.placeables ?? []).find(t => t.document?.uuid === o || (t.actor && t.actor.uuid === o));
      if (!src || src.id === tok.id) continue;
      // Never leak a GM-hidden or non-visible token's coordinates to a player
      if (!gm && (src.document?.hidden || src.visible === false)) continue;
      let seen = true; if (w.includes('"self:sees:origin"')) { try { seen = seesOrigin(actor, e); } catch (err) { seen = true; } }
      if (provoke) { const v = Number(e.getFlag?.("twod12", "value")) || 0, n = (Number(r.boonsAndBanes?.banes) || 1) * (r.boonsAndBanes?.timesValue ? Math.max(1, v) : 1); out.push({ kind: "act", name: String(e.name ?? "").replace(/\s*\(.*\)\s*$/, ""), source: src.name, token: src, banes: n, seen }); continue; }
      out.push({ name: String(e.name ?? "").replace(/\s*\(.*\)\s*$/, ""), source: src.name, token: src, how: r.movement.is === "difficultTerrain" ? "difficult" : "cant", dir: r.movement.direction === "awayFromOrigin" ? "away" : "closer", seen });
    }
  }
  return out;
}

const host = () => canvas?.interface ?? canvas?.stage ?? null;
function clear() { const l = host(); for (const c of [...(l?.children ?? [])].filter(x => x.name === NAME)) { l.removeChild(c); c.destroy({ children: true }); } MK.clearPlateSpots("fear"); }
const center = t => t.center ?? { x: t.x + t.w / 2, y: t.y + t.h / 2 };
function draw() {
  queued = false;
  clear();
  if (!canvas?.ready) return;
  // v0.0.802 (Lucas: "The Provoked tooltip always shows above tokens when they're selected; it shouldn't show at all times"): Provoked's line and plate
  // go in their own box, shown 5 seconds after a selection, a hover or a target, then faded (mapmark.mjs trackLines); Frightened's stays while selected
  const box = new PIXI.Container(); box.name = NAME; box.eventMode = "none";
  const pbox = new PIXI.Container(); pbox.name = NAME; pbox.eventMode = "none";
  const fs = Math.max(12, Math.round((canvas.grid?.size ?? 100) * 0.16));
  for (const tok of canvas.tokens?.controlled ?? []) {
    const list = fearSources(tok);
    const topY = (tok.y ?? center(tok).y) - 6;
    // v0.1.25 (Lucas: the words over the tokens "um em cima do outro"): its plates look for a free place as every other overlay's do (they were drawn over a Reaction's)
    const place = (pl, x) => { const w = pl.width || 120, h = pl.height || 34, s = MK.claimPlateSpot("fear", x, topY - h / 2, w, h); pl.position.set(s.x, s.y + h / 2); };
    for (const f of list) {
      const act = f.kind === "act", col = act ? GOLD : PURPLE, wd = act ? 2.5 : 4;
      const a = center(tok), b = center(f.token), alpha = f.seen ? (act ? 0.75 : 0.95) : 0.4;
      const g = new PIXI.Graphics(), dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, dash = act ? 8 : 14, gap = act ? 8 : 9;
      g.lineStyle(wd, col, alpha);
      for (let s = 0; s < len; s += dash + gap) { const e = Math.min(len, s + dash); g.moveTo(a.x + (dx * s) / len, a.y + (dy * s) / len).lineTo(a.x + (dx * e) / len, a.y + (dy * e) / len); }
      const r = Math.max(f.token.w, f.token.h) / 2 + 6;
      g.lineStyle(wd, col, alpha).drawCircle(b.x, b.y, r);
      (act ? pbox : box).addChild(g);
      if (act) {
        const pl = MK.plate([`${f.name} by ${f.source}`, `${f.banes} Bane${f.banes === 1 ? "" : "s"} against any other creature`], { fs: Math.max(11, fs - 2) });
        place(pl, a.x); pbox.addChild(pl);
        continue;
      }
      const what = f.how === "difficult" ? `Moving ${f.dir === "away" ? "away" : "closer"} is Difficult Terrain` : `Can't move ${f.dir === "away" ? "away" : "closer"}`;
      const pl = MK.plate([`${f.name} of ${f.source}`, f.seen ? what : "Not seen (no effect now)"], { fs, color: f.seen ? 0xecd6fb : 0xbfb3c8 });
      place(pl, a.x);
      box.addChild(pl);
    }
  }
  if (box.children.length) MK.addOnTop(box, MK.Z.ACTIVE - 100); else box.destroy();
  if (pbox.children.length) { MK.addOnTop(pbox, MK.Z.ACTIVE - 100); MK.trackLines("provoked", pbox); } else { pbox.destroy(); MK.untrackLines("provoked"); }
}
let queued = false;
const redraw = () => { if (queued) return; queued = true; requestAnimationFrame(() => { try { draw(); } catch (e) { console.warn("twod12 | Frightened line", e); } }); };

export function registerFearLine() {
  for (const h of ["controlToken", "refreshToken", "updateToken", "sightRefresh", "createActiveEffect", "deleteActiveEffect", "updateActiveEffect", "canvasReady", "deleteToken"]) Hooks.on(h, redraw);
  MK.onZoomStep(redraw);
  Hooks.on("canvasTearDown", () => { queued = false; clear(); });
}
