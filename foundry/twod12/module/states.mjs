// Health states (v0.0.243, pack R; book, Chapter 4): Bloodied and Strained (v0.0.535: Bloodied lowers Steadiness by 1 and opens its space, Strained lowers Speed by 2; the book, Chapter 4) are also hooks: every creature knows when a
// creature it perceives becomes one, so the system says so in the chat (a system line), and the class's Escalation hooks read them: an "Escalation hook"
// setting on a Feature (Kindled Wrath: an ally within 5 squares becomes Bloodied or goes Down; Thrill of the Kill: the mark goes Down, mark.mjs).
// The active GM's client does it after a damage update.
import { rulesOfType, shortName, momentFacts, triggerTest, hostFacts } from "./rulequery.mjs";
import { whenNames } from "./facts.mjs";
import { raiseEscalation, escalationOf, elitePhases } from "./escalation.mjs";
import { tokenDistance } from "./light.mjs";
import { areEnemies } from "./engaged.mjs";
const F = "twod12";

/** Pure: what changed between two states { bloodied, strained, down }: the words to announce ([] when nothing new). */
export function stateChanges(before, after) {
  const out = [];
  if (!before?.bloodied && after?.bloodied) out.push("Bloodied");
  if (!before?.strained && after?.strained) out.push("Strained");
  if (!before?.down && after?.down) out.push("Down");
  return out;
}

/** The Escalation hooks of a creature's Features, Talents and effects that work now: its atMoment rules at stateChange that raise it, [{ rule, when, source }].
 *  v0.0.771 (stage 7b): one moment; each hook's `when` says whose state change (an ally's, the creature it marked, an enemy it damaged). */
export function escHooksOf(actor) {
  const out = [];
  for (const { rule: r, effect: e } of rulesOfType(actor, "atMoment")) {
    if (r.does !== "raisesEscalation" || r.moment !== "stateChange") continue;
    out.push({ rule: r, effect: e, when: r.when ?? [], source: shortName(e.name) });
  }
  return out;
}
/**
 * v0.0.771 (stage 7b): does a hook hold for a creature's state change, seen by the hook's bearer (rulequery.mjs momentFacts, triggerTest)? target:
 * { actor, side ("ally" | "enemy" | null), distance, becomes (a Set: bloodied, strained, down), marks (a Set of mark slugs, when the caller knows
 * them) }; rel: the relations the caller knows ({ "self:damaged:target": () => bool }). Pure over its arguments.
 */
export function hookHolds(hook, bearer, target, rel = {}) {
  const mf = momentFacts("stateChange", { self: bearer, targets: [target] });
  return triggerTest(hook.when, { facts: hostFacts(mf.facts, hook.effect, hook.rule), targets: mf.targets }, { rel: () => rel }).answer === "holds";
}
/** v0.0.771: where a hook is asked: the creature it marked (mark.mjs, when the mark ends), an enemy it damaged (mark.mjs, the hurtBy record), any other (here). */
export const hookSite = h => (whenNames(h.when, "target:mark") ? "mark" : whenNames(h.when, "self:damaged") ? "damaged" : "state");

const tokensOf = a => (a?.isToken && a.token ? [a.token.object ?? a.token] : (a?.getActiveTokens?.() ?? []));
/** How the hooked creature sees the other: its side (token dispositions) and the nearest of their tokens' distance; null without tokens. */
export function seenBy(hooked, other) {
  if (hooked === other) return null;
  const A = tokensOf(hooked), B = tokensOf(other);
  if (!A.length || !B.length) return null;
  let side = null, distance = Infinity;
  for (const a of A) for (const b of B) {
    const da = a.document?.disposition ?? 0, db = b.document?.disposition ?? 0;
    if (da === 0 || db === 0) continue;
    const s = areEnemies(a, b) ? "enemy" : da === db ? "ally" : null;
    if (s && !side) side = s;
    distance = Math.min(distance, tokenDistance(a, b));
  }
  return side ? { side, distance: Number.isFinite(distance) ? distance : null } : null;
}

/** A creature became Bloodied or Strained, or went Down: run origin-state expiries and Escalation hooks. */
export async function onStateChange(actor, words) {
  if (!words.length) return;
  try {
    const { emitTriggerCallout } = await import("./triggerfx.mjs");
    for (const w of words) {
      if (!["Bloodied", "Strained", "Down"].includes(w)) continue;
      emitTriggerCallout({
        title: w,
        compactTitle: false,
        kicker: `${actor.name} · State`,
        sub: w === "Bloodied" ? "Vigor threshold — Steadiness −1, space open" : (w === "Strained" ? "Resolve threshold — Speed −1" : "Dropped to 0 Health"),
        kind: "bane",
        img: actor.img || "",
        icon: "fa-solid fa-heart-crack",
        pingUuids: [actor.uuid].filter(Boolean),
        tether: null,
        dur: 2200,
        silent: true
      });
    }
  } catch (e) { /* no fx */ }
  for (const w of words) {
    if (["Down", "Bloodied", "Strained"].includes(w)) {
      try { const { endHeldBy } = await import("./conditions.mjs"); await endHeldBy(actor, w.toLowerCase()); } catch (e) { console.warn("twod12 | origin state end", e); }
    }
  }
  for (const w of words.filter(x => ["Down", "Bloodied", "Strained"].includes(x))) { try { await (await import("./areafx.mjs")).endZonesOfOrigin(actor, w.toLowerCase()); } catch (e) { console.warn("twod12 | Zones", e); } }   // v0.0.327: a Zone's "Origin goes Down"
  const combat = game.combat;
  if (!combat?.started) return;
  // v0.0.314 (pack AU; book, Elite Escalation): an Elite's phases, +1 Escalation when it becomes Bloodied and when it becomes Strained (once each)
  if (actor.type === "npc" && escalationOf(actor) !== null) for (const ph of elitePhases(words)) await raiseEscalation(actor, ph, { combat, label: `${actor.name} becomes ${ph === "bloodied" ? "Bloodied" : "Strained"} (Elite phase)` });
  // v0.0.426 (the audit): "An ally within N squares becomes Bloodied or goes Down" (Kindled Wrath): not Strained; the name is the ally's
  // v0.0.771 (stage 7b): each hook's `when` over the state change's facts (the creature it marked and an enemy it damaged: mark.mjs)
  const becomes = new Set(words.map(w => w.toLowerCase()));
  for (const c of combat.combatants) {
    const a = c.actor;
    if (!a || a === actor) continue;
    for (const h of escHooksOf(a)) {
      if (hookSite(h) !== "state") continue;
      const seen = seenBy(a, actor);
      if (!seen || !hookHolds(h, a, { actor, ...seen, becomes }, { "self:damaged:target": () => false })) continue;
      const named = words.filter(w => JSON.stringify(h.when).includes(`target:becomes:${w.toLowerCase()}`));   // the words its trigger names (Bloodied or Down)
      await raiseEscalation(a, "hook", { combat, label: `${h.source} (${actor.name} is ${(named.length ? named : words).join(" and ")})` });
    }
  }
}

/** v0.1.FX (the Effects review): a creature became, or stopped being, Bloodied or Strained (an undo included): the Zones and Auras whose rows ask it are read again. */
async function refreshAreas() {
  try { (await import("./areafx.mjs")).forgetAreas(); (await import("./zone.mjs")).scheduleZoneRefresh(); (await import("./aura.mjs")).scheduleAuraRefresh(); } catch (e) { console.warn("twod12 | Zones and Auras", e); }
}

export function registerStateHooks() {
  Hooks.on("preUpdateActor", (actor, changes, options) => {
    if (!["character", "npc"].includes(actor.type) || !foundry.utils.hasProperty(changes, "system.damage")) return;
    options.twod12States = { bloodied: !!actor.system?.bloodied, strained: !!actor.system?.strained, down: !!actor.system?.atZero };
  });
  Hooks.on("updateActor", async (actor, changes, options) => {
    if (!game.user.isActiveGM || !options.twod12States) return;
    const was = options.twod12States, now = { bloodied: !!actor.system?.bloodied, strained: !!actor.system?.strained, down: !!actor.system?.atZero };
    if (was.bloodied !== now.bloodied || was.strained !== now.strained) { refreshAreas(); import("./effects.mjs").then(m => m.refreshLight(actor)).catch(() => {}); }   // and a light "while they're Bloodied"
    if (options.twod12Reset) return;
    const words = stateChanges(was, now);
    try { await onStateChange(actor, words); } catch (e) { console.warn("twod12 | health states", e); }
  });
}
