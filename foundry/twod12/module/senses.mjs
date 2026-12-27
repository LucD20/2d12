import { tokenLight, seenLight, tokenDistance, LIGHT_NAMES } from "./light.mjs";
import { registerSightGate, registerSightRefresh } from "./sightgate.mjs";
import { modeList, withMode } from "./modes.mjs";
import { rulesOfType, shortName, effectRules } from "./rulequery.mjs";
import { meetsNeed, needMode } from "./senseneeds.mjs";
import { obscuringBetween } from "./areafx.mjs";
import { hideStateOf, ALL as HIDE_ALL } from "./hide.mjs";   // v0.0.848: the hide map read with its "*" (Hidden to every creature)

// Perception statuses the GM puts on a token, for how the other side perceives it (see Senses in the rules):
//   Obscured: Actions against it take 1 bane; its Actions against others gain 1 boon.
//   Hidden: Actions against it are Doomed; its Actions against others are Favored (unless they perceive you as Hidden too). Shown to players as a sound ripple.
//   Unsensed: it can't be targeted; its Actions against others are Favored.
// [Area] Actions ignore Senses. Senses per creature (picking the best one by light and range) are not automated yet.
// Like PF2e, a token that is only sensed by hearing is shown to the players as a ripple ("sound wave") through a detection mode.
// Hearing (see Senses in the rules): you perceive creatures that make noise within 10 squares as Hidden, even through walls. A creature makes noise while it is in combat and not Unsensed
// (a creature that hides becomes Unsensed: the rules for hiding are not written yet, so the GM puts the Unsensed status on it).
const MODE_ID = "hearing";
export const HEARING_RANGE = 10;   // squares, unless the creature's Senses say otherwise (0 is deaf)

/** How far a creature hears, in squares; v0.1.7: 0 while a rule says it can't hear (Deafened: `senses` hearing "cantHear"). */
export const cantHear = actor => rulesOfType(actor, "senses").some(x => x.rule.hearing === "cantHear");
export const hearingRange = actor => { if (cantHear(actor)) return 0; const r = Number(actor?.system?.senses?.hearing); return Number.isFinite(r) && r >= 0 ? r : HEARING_RANGE; };

/** Does this token make noise? It is in the combat that has started (and not defeated), and it is not Unsensed (a hiding creature). */
export function makesNoise(token) {
  try {
    if (token?.actor?.statuses?.has?.("unsensed")) return false;
    const cb = game.combat, id = token?.document?.id ?? token?.id;
    if (!cb?.started || !id) return false;
    const c = cb.combatants.find(x => x.tokenId === id);
    return !!c && !(c.isDefeated ?? c.defeated);
  } catch (e) { return false; }
}

/** Does the observer hear the target: it makes noise and is within the observer's Hearing range. Walls don't matter, but a thick wall does (v0.0.525). Without two tokens there is nothing to measure: it is heard unless it is Hiding. */
export function hears(observer, target) {
  if (target?.actor?.statuses?.has?.("unsensed")) return false;
  if (!observer || !target) return true;
  return makesNoise(target) && noiseReaches(observer, target);
}
/** v0.1.7: does a noise the target makes now reach the observer (its Hearing range, a thick wall)? It asks nothing about hiding: an [Auditory] Action is its own noise. */
export function noiseReaches(observer, target) {
  const far = hearingRange(observer?.actor);
  return far > 0 && !observer?.actor?.statuses?.has?.("unconscious") && tokenDistance(observer, target) <= far && !thickWallBetween(observer, target);
}
/** v0.1.7 (book, Chapter 7, Visual): does the observer see the target: Sight gives something, and it is neither Hidden nor Unsensed to it. */
export function seesNow(observer, target, { loe = true } = {}) {
  const lv = perceive(observer, target, { loe }).level;
  return (lv === "clear" || lv === "obscured") && !!sightOf(observer, target, { loe });
}

/* ---- v0.0.669 (book, Chapter 3, "Rules Every Sense Follows": "A creature is on your ground when it stands, crawls or lies on the same ground or
   floor as you. A creature that flies, climbs, swims or is carried by something else isn't on your ground, and a floor above or below you is another
   ground"). A token's elevation is its floor; its movement action (Foundry's Fly, Climb, Swim) says it is off the ground. Carried: by the GM. */
const OFF_GROUND = new Set(["fly", "climb", "swim"]);
/** Pure: two creatures on the same ground? a, b: { elevation, movement } (groundOf). */
export const onSameGround = (a = {}, b = {}) => (Number(a.elevation) || 0) === (Number(b.elevation) || 0) && !OFF_GROUND.has(a.movement) && !OFF_GROUND.has(b.movement);
export const groundOf = tok => ({ elevation: tok?.document?.elevation ?? 0, movement: tok?.document?.movementAction ?? "walk" });

/* ---- v0.0.525 (the cleanup audit, B3-077; book, Chapter 3, Senses: "A thick wall is a wall at least 1 square thick. A thick wall usually blocks
   Hearing and Tremorsense; the GM can rule otherwise"). A wall drawn in Foundry has no thickness, so the GM marks a thick one: the Wall settings'
   "Thick wall (2d12)" checkbox (the flag twod12.thick, as a Tile's "Solid (2d12)"). Foundry's own Sound restriction is not used: every new wall
   blocks sound by default, and the book's Hearing goes through walls. */
/** Pure: do the segments p1-p2 and q1-q2 cross (a touch at an end counts)? Points { x, y }. */
export function segmentsCross(p1, p2, q1, q2) {
  const o = (a, b, c) => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
  const on = (a, b, c) => Math.min(a.x, b.x) <= c.x && c.x <= Math.max(a.x, b.x) && Math.min(a.y, b.y) <= c.y && c.y <= Math.max(a.y, b.y);
  const d1 = o(q1, q2, p1), d2 = o(q1, q2, p2), d3 = o(p1, p2, q1), d4 = o(p1, p2, q2);
  if (d1 !== d2 && d3 !== d4) return true;
  return (d1 === 0 && on(q1, q2, p1)) || (d2 === 0 && on(q1, q2, p2)) || (d3 === 0 && on(p1, p2, q1)) || (d4 === 0 && on(p1, p2, q2));
}
/** Pure: is a thick wall between two points? walls: [{ c: [x1, y1, x2, y2], thick }] (a wall document's coordinates and its flag). */
export const thickBetween = (a, b, walls = []) => (walls ?? []).some(w => w?.thick && Array.isArray(w.c) && w.c.length >= 4 && segmentsCross(a, b, { x: w.c[0], y: w.c[1] }, { x: w.c[2], y: w.c[3] }));
/** A wall document marked thick by the GM (Wall settings). */
export const isThickWall = doc => !!(doc?.getFlag?.("twod12", "thick") ?? doc?.flags?.twod12?.thick);
const centerOf = t => { if (t?.center && Number.isFinite(t.center.x)) return t.center; const d = t?.document ?? t, g = globalThis.canvas?.grid?.size ?? 100; return { x: (d?.x ?? 0) + ((d?.width ?? 1) * g) / 2, y: (d?.y ?? 0) + ((d?.height ?? 1) * g) / 2 }; };
/** Foundry: a thick wall between two tokens (their centers)? No canvas or no walls: none. */
export function thickWallBetween(a, b) {
  try {
    const walls = (globalThis.canvas?.walls?.placeables ?? []).map(w => w.document ?? w).filter(isThickWall).map(d => ({ c: d.c, thick: true }));
    return walls.length ? thickBetween(centerOf(a), centerOf(b), walls) : false;
  } catch (e) { return false; }
}
/** The Wall settings' checkbox (the Tile's "Solid" way, corners.mjs tileConfigSolid). */
export function wallConfigThick(app, html) {
  const root = html instanceof HTMLElement ? html : html?.[0];
  const doc = app?.document;
  if (!root || !doc || root.querySelector("[name='flags.twod12.thick']")) return;
  const anchor = root.querySelector("[name='sound']")?.closest(".form-group") ?? root.querySelector(".form-group");
  if (!anchor) return;
  const g = document.createElement("div");
  g.className = "form-group";
  g.innerHTML = `<label>Thick wall (2d12)</label><div class="form-fields"><input type="checkbox" name="flags.twod12.thick" ${isThickWall(doc) ? "checked" : ""}></div><p class="hint">At least 1 square thick: it blocks Hearing and Tremorsense (Chapter 3, Senses). Leave it off for a wall that carries sound.</p>`;
  anchor.after(g);
}

export function registerSenses() {
  try {
    const Base = foundry.canvas?.perception?.DetectionMode ?? globalThis.DetectionMode;
    const Outline = foundry.canvas?.rendering?.filters?.OutlineOverlayFilter ?? globalThis.OutlineOverlayFilter;
    if (!Base || !CONFIG.Canvas?.detectionModes) return console.warn("twod12 | detection modes are not available: Hidden tokens won't show as a sound wave.");
    class HearingMode extends Base {
      static getDetectionFilter() { return this._detectionFilter ??= Outline.create({ outlineColor: [1, 1, 1, 1], knockout: true, wave: true }); }
      _canDetect(visionSource, target) {
        // v0.0.315 (Lucas): a Blinded creature still hears (the ripple stays); only its Sight is gone
        // v0.0.669 (book, Chapter 4, Unconscious: "an Unconscious creature perceives nothing"; a sleeping creature is Unconscious): nor does it hear
        if (visionSource?.object?.actor?.statuses?.has?.("unconscious")) return false;
        const actor = target?.document?.actor ?? target?.actor;
        if (actor?.statuses?.has?.("unsensed")) return false;   // nobody perceives it: not even by its noise
        // v0.0.514 (Lucas on v0.0.513: "Kaela unsensed vs the goblin still allow the goblin to see the ripples"): Unsensed to this viewer from Hide
        if (hideStateOf(actor?.getFlag?.("twod12", "hide"), visionSource?.object?.document?.id ?? visionSource?.object?.id) === "unsensed") return false;
        if (actor?.statuses?.has?.("hidden") && hearingRange(visionSource?.object?.actor) > 0) return true;   // the GM's Hidden status
        // v0.0.530 (Lucas on v0.0.529, ox-pointout: "Blinded in Foundry is not even showing the ripples so cant target tokens"): a creature an ally
        // pointed out is Hidden to this viewer (perceive), out of Hearing's range or not, so it shows as the ripple and can be targeted
        if (pointedOutHolds(actor?.getFlag?.("twod12", "pointedOut")?.[visionSource?.object?.document?.id ?? visionSource?.object?.id], pointedOutNow(visionSource?.object, target))) return true;
        return !!visionSource?.object && !!target && visionSource.object !== target && hears(visionSource.object, target);   // a creature in combat within range
      }
    }
    CONFIG.Canvas.detectionModes[MODE_ID] = new HearingMode({ id: MODE_ID, label: "Hearing (Hidden)", type: Base.DETECTION_TYPES?.SOUND ?? 1, walls: false });
    // v0.0.677: the senses' looks on the map (SENSE_MODES)
    const Glow = foundry.canvas?.rendering?.filters?.GlowOverlayFilter ?? globalThis.GlowOverlayFilter;
    for (const m of SENSE_MODES) {
      class SenseMode extends Base {
        static getDetectionFilter() {
          return this._detectionFilter ??= (m.look.filter === "glow" && Glow ? Glow.create({ glowColor: m.look.color }) : Outline.create({ outlineColor: m.look.color, knockout: true, wave: !!m.look.wave }));
        }
        _canDetect(visionSource, target) { return senseModeDetects(m.needs, visionSource?.object, target); }
      }
      CONFIG.Canvas.detectionModes[m.id] = new SenseMode({ id: m.id, label: m.label, type: Base.DETECTION_TYPES?.[m.type] ?? 3, walls: false });
    }
  } catch (e) { console.warn("twod12 | could not register the Hearing detection mode", e); }
  registerSightGate();      // what Foundry shows as seen follows the rules of Light
  registerSightRefresh();   // and it is refreshed when a region, the combat, a status or the Senses change
}

/** New characters can hear: their token gets the Hearing detection mode (no range limit). */
export function giveHearing(actor) {
  try {
    const w = withMode(actor.prototypeToken?.toObject?.().detectionModes, MODE_ID);
    if (w.changed) actor.updateSource({ "prototypeToken.detectionModes": w.value });
  } catch (e) { console.warn("twod12 | could not add Hearing", e); }
}

/** v0.0.681: a record of detection modes in order: the other modes as they were, then the ids (each kept if there, else the entry added). Pure. */
export function orderModes(raw, ids, entry = { enabled: true, range: Infinity }) {
  const out = {};
  for (const [k, v] of Object.entries(raw ?? {})) if (!ids.includes(k)) out[k] = v;
  for (const id of ids) out[id] = raw?.[id] ?? { id, ...entry };
  return out;
}

/**
 * v0.0.319: every token has Hearing when Foundry prepares its data (nothing written to the world), whatever is stored: Foundry tests only the
 * modes a token lists, and NPC tokens had none (the book: "Every creature has Sight and Hearing").
 */
export function hearingOnPrepare() {
  const proto = CONFIG.Token?.documentClass?.prototype;
  const name = ["_prepareDetectionModes", "prepareBaseData"].find(n => typeof proto?.[n] === "function");
  if (!name || proto[name].twod12Hearing) return name ?? "";
  const inner = proto[name];
  const wrapped = function (...args) {
    const r = inner.apply(this, args);
    try {
      if (["character", "npc"].includes(this.actor?.type)) {
        // v0.0.677: the senses' modes too, put before Hearing (the first mode that detects gives the look: Tremorsense's waves before Hearing's)
        // v0.0.681 (the darkness audit): in memory a range is Infinity (Foundry's own prepared value; null only in the stored data), and on a record
        // (V14) the order is rebuilt: Foundry's modes, the senses', then Hearing (was: Hearing could come first, so it gave the look)
        const ids = [...SENSE_MODES.map(m => m.id), MODE_ID], entry = { enabled: true, range: Infinity };
        const raw = this.detectionModes;
        if (Array.isArray(raw)) {
          for (const id of ids) {
            const w = withMode(raw, id, entry);
            if (!w.changed) continue;
            const at = id === MODE_ID ? -1 : raw.findIndex(m => m?.id === MODE_ID); const e = w.value.at(-1); if (at < 0) raw.push(e); else raw.splice(at, 0, e);
          }
        } else if (raw && typeof raw === "object" && !raw.contents) this.detectionModes = orderModes(raw, ids, entry);
        else for (const id of ids) { const w = withMode(this.detectionModes, id, entry); if (w.changed) this.detectionModes = w.value; }
      }
    } catch (e) { /* the stored modes stay */ }
    return r;
  };
  wrapped.twod12Hearing = true;
  proto[name] = wrapped;
  return name;
}

/** game.twod12.addHearing(): give the Hearing detection mode to every existing creature (prototype token and placed tokens); v0.0.318: NPCs too. */
export async function addHearing({ quiet = false } = {}) {   // v0.0.318: every creature (NPCs too); v0.0.319: in the shape this Foundry stores
  let n = 0, failed = 0;
  for (const actor of game.actors.filter(a => a.type === "character" || a.type === "npc")) {
    const w = withMode(actor.prototypeToken.toObject().detectionModes, MODE_ID);
    if (w.changed) { try { await actor.update({ "prototypeToken.detectionModes": w.value }); n++; } catch (e) { failed++; console.warn("twod12 | Add Hearing", actor.name, e); } }
  }
  for (const scene of game.scenes) {
    const updates = [];
    for (const t of scene.tokens) {
      if (!["character", "npc"].includes(t.actor?.type)) continue;
      const w = withMode(t.toObject().detectionModes, MODE_ID);
      if (w.changed) updates.push({ _id: t.id, detectionModes: w.value });
    }
    if (updates.length) { try { await scene.updateEmbeddedDocuments("Token", updates); } catch (e) { failed++; console.warn("twod12 | Add Hearing (tokens)", scene.name, e); } }
  }
  if (!quiet || failed) ui.notifications[failed ? "warn" : "info"](`Hearing added to ${n} creature${n === 1 ? "" : "s"} and their tokens${failed ? ` (${failed} failed: see the console)` : ""}.`);
  return n;
}

/** How a creature is perceived by the other side, from the GM's statuses: "unsensed", "hidden", "obscured" or "" (Clear). */
export function perceptionOf(actor) {
  const st = actor?.statuses;
  if (st?.has?.("unsensed")) return "unsensed";
  if (st?.has?.("hidden")) return "hidden";
  if (st?.has?.("obscured")) return "obscured";
  return "";
}

const RANK = { unsensed: 0, hidden: 1, obscured: 2, clear: 3 };
/** v0.0.525 (B2-030): a Point Out kept for one observer ({ x, y }: where the target was) holds while the target is still there (pure). */
// v0.0.666 (Lucas, 2026-12-04; book, Chapter 3, "Finding a hidden creature"): a target Unsensed for another reason is Hidden to the ally "until the
// target leaves its square, uses Hide, or becomes Unsensed to it again through a newer effect". entry: { x, y, fx } kept by hide.mjs pointOut (fx: the
// Unsensed effects there were then, unsensingFx); now: { x, y, fx } today. Hide clears the flag (hide.mjs applyHide). Pure.
export function pointedOutHolds(entry, now = null) {
  if (!entry) return false;
  if (!now) return true;
  if (entry.x != null && (Number(now.x) !== Number(entry.x) || Number(now.y) !== Number(entry.y))) return false;
  const had = new Set(entry.fx ?? []);
  return !(now.fx ?? []).some(id => !had.has(id));
}
const BLIND_IDS = () => ["blinded", CONFIG.specialStatusEffects?.BLIND ?? "blind"];
/** The effects that make the target Unsensed to this observer: on the target, an effect with the Unsensed status; on the observer, one that Blinds it
 *  (the Blinded status or a sense rule with no Sight). Ids "<actor id>.<effect id>". */
export function unsensingFx(observerActor, targetActor) {
  const out = [];
  for (const e of targetActor?.effects ?? []) if (!e.disabled && e.statuses?.has?.("unsensed")) out.push(`${targetActor.id}.${e.id}`);
  for (const e of observerActor?.effects ?? []) {
    if (e.disabled) continue;
    const blinds = BLIND_IDS().some(s => e.statuses?.has?.(s)) || effectRules(e).some(r => r?.ruleType === "senses" && r.sight === "cantSee");
    if (blinds) out.push(`${observerActor.id}.${e.id}`);
  }
  return out;
}
/** Where the target stands and the Unsensed effects now (pointedOutHolds' now). */
export const pointedOutNow = (observerTok, targetTok) => ({ x: targetTok?.document?.x, y: targetTok?.document?.y, fx: unsensingFx(observerTok?.actor, targetTok?.actor ?? targetTok?.document?.actor) });
/**
 * v0.0.410 (pack F2; book, Senses: the two questions): what you gain from how the target perceives you ("boon": 1 Field Boon, "favored", or "").
 * Only when it perceives you worse than you perceive it, and never against a creature that is Hidden (or Unsensed) to you. seen: how you perceive
 * it, mine: how it perceives you ("" or "clear", "obscured", "hidden", "unsensed"). Two creatures each Obscured to the other gain nothing.
 */
const PERC_STEPS = ["unsensed", "hidden", "obscured", "clear"];
/** Pure: shift a perception tuple [level, why] by `shift` steps (-1 = one step better: Hidden→Obscured, Obscured→Clear; +1 = one step worse). */
export function shiftPerception(best, shift, label = "") {
  const n = Math.trunc(Number(shift) || 0);
  if (!n || !best) return best;
  const i = PERC_STEPS.indexOf(best[0]);
  if (i < 0) return best;
  if (n < 0) {
    if (i === 0 || i === PERC_STEPS.length - 1) return best;   // Unsensed and Clear stay
    const next = PERC_STEPS[Math.min(PERC_STEPS.length - 1, i - n)];
    return [next, label ? `${best[1]} (${label})` : best[1]];
  }
  const next = PERC_STEPS[Math.max(0, i - n)];
  return next === best[0] ? best : [next, label ? `${best[1]} (${label})` : best[1]];
}
/** Pure: one step better (Hidden as Obscured, Obscured as Clear; Unsensed and Clear stay). */
export const calledOut = best => shiftPerception(best, -1, "Called Out");
/** ally: a creature on your side: never a gain (book, Chapter 3, Senses: "nor against a willing ally"; the audit, R2-016). */
export function youGain(seen, mine, ally = false) {
  if (ally) return "";
  const r = v => RANK[v || "clear"] ?? 3, sv = seen || "clear", mv = mine || "clear";
  if (sv === "hidden" || sv === "unsensed" || r(mv) >= r(sv)) return "";
  return mv === "obscured" ? "boon" : "favored";
}
const CAP = { unsensed: "Unsensed", hidden: "Hidden", obscured: "Obscured", clear: "Clear" };

/** v0.1.7: what Sight alone gives the observer: ["clear" | "obscured", why], or null (Blinded, Darkness, no Line of Effect). perceive reads it. */
export function sightOf(observer, target, { loe = true } = {}) {
  const o = observer?.actor, os = o?.system?.senses ?? {};
  const oSense = rulesOfType(o, "senses");
  const blind = oSense.some(x => x.rule.sight === "cantSee") || !!o?.statuses?.has?.(CONFIG.specialStatusEffects?.BLIND ?? "blind");   // v0.0.316: the system's Blinded
  const halfBlindRule = oSense.find(x => x.rule.sight === "obscured");
  const halfBlind = !!halfBlindRule;
  if (loe && !blind && target) {
    const ot = obscuringBetween(observer, target);
    if (ot?.level !== "hidden") {
      const raw = tokenLight(target), light = seenLight(raw, os);
      const how = light === raw ? `Sight, ${LIGHT_NAMES[raw]} light` : `Sight (${os.darksight ? "Dark Sight" : "Dim-light Sight"}), ${LIGHT_NAMES[raw]} light`;
      // v0.0.409 (pack F2; book, Chapter 8, Half-Blinded): its Sight perceives no creature better than Obscured
      if (light === "bright") {
        if (ot?.level === "obscured") return ["obscured", `${how} (${ot.name} [OT])`];
        return halfBlind ? ["obscured", `${how} (${shortName(halfBlindRule.effect.name)})`] : ["clear", how];
      } else if (light === "dim") return ["obscured", ot?.level === "obscured" ? `${how} (${ot.name} [OT])` : how];
    }
  }
  return null;
}

/**
 * How the observer's token perceives the target's token, with its best sense (see Senses in the rules):
 * Sight (light at the target's brightest square, after Dim-light Sight / Dark Sight; needs Line of Effect),
 * Hearing (Hidden: the target is in combat, not Unsensed and within the Hearing range; the GM's Hidden status counts as heard too), and the observer's other senses within their range and condition.
 * The GM's Obscured / Hidden / Unsensed statuses on the target only ever make it worse.
 * Returns { level: "clear" | "obscured" | "hidden" | "unsensed", why }.
 */
export function perceive(observer, target, { loe = true, noHide = false } = {}) {
  const o = observer?.actor, t = target?.actor;
  if (o?.statuses?.has?.("unconscious")) return { level: "unsensed", why: "Unconscious: every creature is Unsensed to you", name: CAP.unsensed };   // the Unconscious rule
  const options = [];
  const seen = sightOf(observer, target, { loe }); if (seen) options.push(seen);
  if (hears(observer, target)) options.push(["hidden", "Hearing"]);
  else if (t?.statuses?.has?.("hidden") && hearingRange(o) > 0) options.push(["hidden", "the GM's Hidden status"]);   // the GM says it is heard
  for (const s of sensesReaching(observer, target)) options.push([s.gives, `${s.name} (${s.range} sq.)`]);
  let best = options.reduce((a, c) => (!a || RANK[c[0]] > RANK[a[0]] ? c : a), null) ?? ["unsensed", "no sense reaches it"];
  // v0.0.525 (the cleanup audit, B2-030; book, Point Out: "Unsensed becomes Hidden, whatever the reason"): an ally's Point Out makes this observer
  // perceive the target as Hidden at least, while the target stays in the square it was pointed out in (hide.mjs pointOut)
  if (observer?.document?.id && target?.document && RANK[best[0]] < RANK.hidden && pointedOutHolds(t?.getFlag?.("twod12", "pointedOut")?.[observer.document.id], pointedOutNow(observer, target))) best = ["hidden", "Point Out"];
  // General sense rule: perception shift on the target (e.g. -1 = perceived one step better, +1 = one step worse), filtered by observer side & optional excludeOrigin
  if (t && observer?.document && target?.document) {
    const sameSide = Number(observer.document.disposition) === Number(target.document.disposition);
    for (const { rule: r, effect: fx, origin: by } of rulesOfType(t, "senses")) {
      const sh = Math.trunc(Number(r.perceivedShift) || 0);
      if (!sh) continue;
      const who = r.perceivedBy || "enemies";
      if ((who === "enemies" && sameSide) || (who === "allies" && !sameSide)) continue;
      if (r.exceptOrigin && by) {
        let caller = null; try { caller = globalThis.fromUuidSync?.(by) ?? null; } catch (e) { caller = null; }
        const callerActor = caller?.documentName === "Actor" ? caller : caller?.actor ?? null;
        if (callerActor) {
          if (observer.actor?.uuid === callerActor.uuid) continue;
          const callerDisp = Number(callerActor.token?.disposition ?? callerActor.getActiveTokens?.()[0]?.document?.disposition ?? callerActor.prototypeToken?.disposition);
          if (who === "enemies" && Number.isFinite(callerDisp) && Number(observer.document.disposition) !== callerDisp) continue;
        }
      }
      best = shiftPerception(best, sh, shortName(fx.name));
    }
  }
  // v0.0.848 (book, Chapter 3, "Hidden to every creature"): the Hidden status writes the hide map's "*"; while it is there the map says it (a
  // creature that found it sees with its own senses), not the status
  const hmap = t?.getFlag?.("twod12", "hide"), st = perceptionOf(t);
  if (st && !(st === "hidden" && hmap?.[HIDE_ALL]) && RANK[st] < RANK[best[0]]) best = [st, `${CAP[st]} (status)`];
  // v0.0.513 (the Hide package; book, Chapter 3, Hiding): Hidden or Unsensed from Hide, against this observer only; the worse of it and the senses
  if (!noHide && observer?.document?.id) { const hs = hideStateOf(hmap, observer.document.id); if (hs && RANK[hs] < RANK[best[0]]) best = [hs, `${CAP[hs]} (${hmap?.[observer.document.id] ? "Hide" : "to every creature"})`]; }
  return { level: best[0], why: best[1], name: CAP[best[0]] };
}

/**
 * The observer's other senses (its Senses list) that reach this target: within range, and their condition met (Heat: the target has heat;
 * Same ground: on the observer's ground with no thick wall between). v0.0.677: also read by the senses' detection modes (the map's look).
 */
/** v0.0.682: what a need's test reads (senseneeds.mjs): the two tokens, the target's actor, and the checks that ask Foundry, run only when asked. */
export const needContext = (observer, target, targetActor = target?.actor) => ({
  observer, target, targetActor,
  sameGround: () => onSameGround(groundOf(observer), groundOf(target)),
  thickWall: () => thickWallBetween(observer, target)
});
/** Pure: combine an actor's explicit Senses list with the senses its active `senses` rules give (givesSense), in the list's shape. */
export function actorOtherSenses(actor) {
  const base = Array.isArray(actor?.system?.senses?.list) ? actor.system.senses.list : [];
  const granted = rulesOfType(actor, "senses").map(x => x.rule?.givesSense).filter(g => g?.name && g?.perceivesAs).map(g => ({ name: g.name, range: g.range, gives: g.perceivesAs, needs: g.needs ?? "none", note: g.note ?? "" }));
  return granted.length ? [...base, ...granted] : base;
}

export function sensesReaching(observer, target) {
  if (!observer || !target) return [];
  const t = target.actor;
  const dist = tokenDistance(observer, target), out = [];
  let ctx;
  for (const s of actorOtherSenses(observer.actor)) {
    if (!s?.name || !RANK[s.gives] || dist > (Number(s.range) || 0)) continue;
    // v0.0.682 (Lucas: "Do your proposal"): the sense's need is one test of senseneeds.mjs (heat, ground, and each new one as its sense is made)
    if (!meetsNeed(s.needs, ctx ??= needContext(observer, target, t))) continue;
    out.push(s);
  }
  return out;
}

/**
 * v0.0.677 (Lucas on v0.0.672, senses-ground: "the map looks the same, foundry has some cool effects for that, I think there is one thats pink,
 * one that seems like there is waves leaving your token"): a creature perceived only by one of the observer's other senses shows on the map in
 * that sense's own look, Foundry's detection filters: Same ground (Tremorsense) the pink waves (Foundry's Feel Tremor), Heat an orange glow,
 * any other a pale blue outline (Foundry's Sense All). One detection mode each; what they detect is sensesReaching's, by the sense's condition.
 */
export const SENSE_MODES = [
  { id: "twod12Ground", needs: "ground", label: "Senses: same ground", type: "MOVE", look: { filter: "outline", color: [1, 0, 1, 1], wave: true } },
  { id: "twod12Heat", needs: "heat", label: "Senses: heat", type: "OTHER", look: { filter: "glow", color: [1, 0.45, 0.1, 1] } },
  { id: "twod12Sense", needs: "none", label: "Senses: other", type: "OTHER", look: { filter: "outline", color: [0.6, 0.8, 1, 1], wave: false } }
];

/** Pure: does a sense of this kind (needs) let the observer detect the target on the map? Unconscious perceives nothing; Unsensed is never shown. */
export function senseModeDetects(needs, observer, target) {
  if (!observer || !target || observer === target) return false;
  if (observer.actor?.statuses?.has?.("unconscious")) return false;
  const actor = target.document?.actor ?? target.actor;
  if (!actor || actor.statuses?.has?.("unsensed")) return false;
  if (hideStateOf(actor.getFlag?.("twod12", "hide"), observer.document?.id ?? observer.id) === "unsensed") return false;
  // v0.0.748 (Lucas on v0.0.747, stone-sense: "the purple ripple is showing out of combat tokens"): the same-ground look (Tremorsense) is the
  // Hearing ripple's rule: only a creature of a started combat (makesNoise) or one the GM marked Hidden
  if (needs === "ground" && !makesNoise(target) && !actor.statuses?.has?.("hidden")) return false;
  return sensesReaching(observer, target).some(s => needMode(s.needs) === needs);   // v0.0.682: a need gives its look (senseneeds.mjs mode)
}

/**
 * v0.0.317 (Lucas: a Blinded token shows no ripples): game.twod12.hearInfo(): for each controlled token, whether it can hear and what it hears.
 * A ripple needs: the Hearing mode on the observer's token (enabled), a started combat with the target in it (a creature makes noise only in
 * combat) or the GM's Hidden status on the target, and the target within the Hearing range. Prints a line per creature and returns it.
 */
export function hearInfo() {
  const sel = canvas?.tokens?.controlled ?? [];
  if (!sel.length) { ui.notifications.warn("Select the token that should hear (the Blinded one)."); return []; }
  const out = [];
  for (const o of sel) {
    const raw = o.document?.detectionModes, modes = modeList(raw), hm = modes.find(m => m.id === MODE_ID);
    const shape = Array.isArray(raw) ? "a list" : raw?.contents ? "a collection" : raw && typeof raw === "object" ? "a record" : String(raw);
    let stored = ""; try { stored = JSON.stringify(o.document?.toObject?.().detectionModes); } catch (e) { stored = "?"; }
    out.push(`${o.name}: its modes (${shape}): ${modes.map(m => `${m.id}${m.enabled === false ? " (off)" : ""}`).join(", ") || "none"}; stored: ${stored}; vision ${o.document?.sight?.enabled !== false ? "on" : "OFF"}`);
    const head = `${o.name}: Hearing mode ${hm ? (hm.enabled === false ? "OFF on the token" : `on (range ${hm.range ?? "none"})`) : "MISSING on the token (Add Hearing)"}; Blinded ${!!o.actor?.statuses?.has?.("blinded")}; combat started ${!!game.combat?.started}; hearing range ${hearingRange(o.actor)} sq.`;
    out.push(head);
    for (const t of canvas.tokens.placeables) {
      if (t === o || !t.actor) continue;
      out.push(`  ${t.name}: makes noise ${makesNoise(t)} (in the combat: ${!!game.combat?.combatants?.find?.(c => c.tokenId === t.id)}), GM Hidden ${!!t.actor.statuses?.has?.("hidden")}, Unsensed ${!!t.actor.statuses?.has?.("unsensed")}, ${Math.round(tokenDistance(o, t) * 10) / 10} sq. away -> heard ${hears(o, t) || !!t.actor.statuses?.has?.("hidden")}; shown now ${t.visible}`);
    }
  }
  console.log(out.join("\n"));
  ui.notifications.info("Hearing: the details are in the console (F12).");
  return out;
}
