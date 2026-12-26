// v0.1.6 (Lucas, after fight 2: "A Demoralize icon on the target token so you know you already Demoralized it, shown only while you target it"): a
// small struck Demoralize sign over a creature this user targets, when the creature this user plays now already used Demoralize on it (usage.mjs).
// It is the reader's own: nobody else sees it.
import { demoralizedTarget } from "./usage.mjs";
const NAME = "twod12-demoralized", ICON = "icons/svg/terror.svg";

/** Pure: does the sign show? Only on a target of this user, already Demoralized by the creature the user plays. */
export const showsMark = (actor, token, targets) => !!actor && !!targets?.has?.(token) && demoralizedTarget(actor, token?.document?.uuid ?? token?.actor?.uuid);
/** The creature this user plays now: the one selected, else the GM's acting creature, else the user's own character. */
export function readerActor() {
  const own = (globalThis.canvas?.tokens?.controlled ?? []).filter(t => t.actor);
  if (own.length) return own[0].actor;
  const acting = game.combat?.combatant?.actor;
  return acting?.isOwner ? acting : game.user?.character ?? null;
}
export function drawDemoralized(token) {
  if (!token || token.destroyed) return;
  for (const c of (token.children ?? []).filter(c => c.name === NAME)) { token.removeChild(c); c.destroy({ children: true }); }
  if (!showsMark(readerActor(), token, game.user?.targets)) return;
  const gs = globalThis.canvas?.grid?.size ?? 100, r = gs * 0.15, w = token.w ?? gs;
  const box = new PIXI.Container(), g = new PIXI.Graphics(), sp = PIXI.Sprite.from(ICON), bar = new PIXI.Graphics();
  box.name = NAME; box.eventMode = "none"; box.position.set(w / 2, -r * 0.2);
  g.lineStyle(Math.max(1.5, r * 0.12), 0xd2a75a, 1).beginFill(0x1f1c18, 0.95).drawCircle(0, 0, r).endFill();
  sp.anchor.set(0.5); sp.width = sp.height = r * 1.4;
  bar.lineStyle(Math.max(2, r * 0.18), 0xd9534a, 1).moveTo(-r * 0.7, r * 0.7).lineTo(r * 0.7, -r * 0.7);
  box.addChild(g, sp, bar);
  token.addChild(box);
}
const redraw = () => { if (globalThis.canvas?.ready) for (const t of canvas.tokens?.placeables ?? []) drawDemoralized(t); };
export function registerDemoralizedMark() {
  Hooks.on("targetToken", (user, token) => { if (user === game.user) drawDemoralized(token); });
  for (const h of ["controlToken", "updateCombat", "deleteCombat", "canvasReady"]) Hooks.on(h, redraw);
  Hooks.on("updateActor", (a, ch) => { if (ch?.flags?.twod12 && "usage" in ch.flags.twod12) redraw(); });
}
