// Effects that end when their origin stops threatening their bearer (an Effect's end "originStopsThreatening", from a chip's |threaten: Pressed).
// Split out of move.mjs in v0.0.829 (the movement reorganization, step 4; foundry/move-audit.md): it is an Effect's end that listens to the map,
// not movement. The active GM checks after a token's position or height changes, a token is deleted, or a creature goes Unconscious or dead.
// Since v0.0.829 a move is checked once, in updateToken (it was checked twice: in moveToken too, with the same destination).
import { esc } from "./roll.mjs";
import { sysLine } from "./sysmsg.mjs";
import { tokenDistance } from "./light.mjs";
import { effectEnds } from "./rulequery.mjs";
import { moveKind } from "./moveops.mjs";   // v0.0.834: the kind of a move

/** Pure check: given an origin token's threat profile and distance to target, does it still threaten? */
export const stillThreatens = (profile, dist, originDown = false) => !originDown && (profile?.max ?? 0) > 0 && dist >= (profile?.min ?? 1) && dist <= profile.max;

const endingUnthreatened = new Set();

/** Active GM: end any effect flagged endWhenUnthreatened whose origin no longer threatens its bearer (e.g., Pressed that ends if you stop threatening). */
export async function checkUnthreatenedEffects(overrides = null, removedIds = null) {
  if (!game.user?.isActiveGM || !canvas?.tokens) return;
  const { threatProfile } = await import("./flanking.mjs");
  const toks = (canvas.tokens.placeables ?? []).filter(t => !removedIds?.has?.(t.document?.id ?? t.id));
  const at = t => {
    const id = t?.document?.id ?? t?.id, ov = id ? overrides?.get?.(id) : null;
    if (!ov) return t;
    const d = t.document ?? t;
    return { document: { x: ov.x ?? d.x, y: ov.y ?? d.y, width: d.width ?? 1, height: d.height ?? 1, elevation: ov.elevation ?? d.elevation ?? 0 } };
  };
  const byActor = new Map();
  for (const t of toks) if (t.actor) { byActor.set(t.actor.uuid, t); if (t.actor.id && !byActor.has(`Actor.${t.actor.id}`)) byActor.set(`Actor.${t.actor.id}`, t); }
  for (const t of toks) {
    const a = t.actor;
    if (!a) continue;
    for (const e of [...(a.effects ?? [])]) {
      if (e.disabled || !effectEnds(e).originStopsThreatening) continue;
      const origUuid = String(e.origin ?? "");
      if (!origUuid) continue;
      const ot = byActor.get(origUuid) ?? toks.find(x => x.document?.uuid === origUuid) ?? null;
      const oa = ot?.actor ?? null;
      const down = !oa || !!oa.system?.atZero || oa.statuses?.has?.("unconscious") || oa.statuses?.has?.("dead");
      const ok = ot && stillThreatens(threatProfile(oa), tokenDistance(at(ot), at(t)), down);
      if (!ok) {
        const key = e.uuid || `${a.uuid}|${e.id}`;
        if (endingUnthreatened.has(key) || !a.effects?.has?.(e.id)) continue;
        endingUnthreatened.add(key);
        try {
          const ename = String(e.name ?? "Effect"), oname = ot?.name ?? oa?.name ?? "its source";
          await e.delete();
          await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: a }), content: sysLine("fa-shield-halved", `<b>${esc(ename)}</b> ends on <b>${esc(t.name)}</b> (${esc(oname)} no longer threatens them).`, "fxm") });
        } catch (err) {
          if (!/does not exist/i.test(String(err?.message ?? err))) console.warn("twod12 | unthreatened check", err);
        } finally { endingUnthreatened.delete(key); }
      }
    }
  }
}

/** The hooks (twod12.mjs, at ready): every client listens, the active GM acts (checkUnthreatenedEffects). A Leaning token's nudge is not a move. */
export function registerUnthreatened() {
  const fail = e => console.warn("twod12 | unthreatened check", e);
  Hooks.on("updateToken", (doc, changes, options) => {
    if (moveKind(options) === "lean" || !("x" in changes || "y" in changes || "elevation" in changes)) return;
    const ov = new Map([[doc.id, { x: changes.x ?? doc.x, y: changes.y ?? doc.y, elevation: changes.elevation ?? doc.elevation ?? 0 }]]);
    checkUnthreatenedEffects(ov).catch(fail);
  });
  Hooks.on("deleteToken", doc => { checkUnthreatenedEffects(null, new Set([doc.id])).catch(fail); });
  Hooks.on("createActiveEffect", fx => {
    // v0.0.880 (Lucas, n829: "if I click to apply while not threatening it still does it until I move my token around"): such an Effect is
    // checked as it is made, so one given without a threat ends at once
    if (fx?.statuses?.has?.("unconscious") || fx?.statuses?.has?.("dead") || effectEnds(fx).originStopsThreatening) checkUnthreatenedEffects().catch(fail);
  });
}
