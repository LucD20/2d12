// v0.0.793 (the armor pass, P3; Lucas 2026-12-14, "Yes": new facts read on the map): the measures behind the facts X:engaged, user:flanks and a roll's
// user:ally / user:enemy (facts.mjs), given to the pure layers through escalation.mjs setMapGate. A creature with no token on the canvas: unknown.
import { setMapGate } from "./escalation.mjs";
import { isEngaged, areEnemies } from "./engaged.mjs";
import { tokenDistance } from "./light.mjs";
import { flankingFor } from "./flanking.mjs";
import { rulesOfType } from "./rulequery.mjs";

const tokenOf = actor => actor?.token?.object ?? actor?.getActiveTokens?.()[0] ?? null;
let busy = false;
const guarded = fn => (...a) => { if (busy) return null; busy = true; try { return fn(...a); } catch (e) { return null; } finally { busy = false; } };

/** Pure: a side from two dispositions (Foundry: 1 friendly, -1 hostile, 0 neutral, -2 secret): "ally", "enemy" or null (neutral: nobody's). */
export const sideOf = (a, b) => {
  const x = Number(a) || 0, y = Number(b) || 0;
  if (x === -2 || y === -2 || !x || !y) return null;
  return (x > 0) === (y > 0) ? "ally" : "enemy";
};

/** A creature whose `stats` rules read Engaged (Buff Coat): its prepared Speed and Defenses depend on where the tokens stand. */
const readsEngaged = actor => { try { return rulesOfType(actor, "stats", { withInactive: true }).some(x => JSON.stringify(x.rule.when ?? []).includes(":engaged")); } catch (e) { return false; } };
let refreshQueued = false;
/** v0.0.793: after a token moves, appears or goes, re-prepare the creatures on the scene whose stats read Engaged (an Advance reads the prepared Speed). */
function refreshEngaged() {
  if (refreshQueued) return;
  refreshQueued = true;
  setTimeout(() => {
    refreshQueued = false;
    for (const t of globalThis.canvas?.tokens?.placeables ?? []) {
      const a = t.actor; if (!a || !readsEngaged(a)) continue;
      try { a.reset(); if (a.sheet?.rendered) a.sheet.render(false); } catch (e) { /* a creature that can't be prepared now keeps its last data */ }
    }
  }, 0);
}

const tokensOf = a => (a?.isToken && a.token ? [a.token.object ?? a.token] : (a?.getActiveTokens?.() ?? []));
/** The squares between two creatures' nearest tokens (adjacent: 1), whatever their sides; null: one has no token here. */
export function squaresTo(a, b) {
  const all = tokensOf(a).flatMap(x => tokensOf(b).map(y => Number(tokenDistance(x, y)))).filter(Number.isFinite);
  return all.length ? Math.min(...all) : null;
}

export function registerMapFacts() {
  Hooks.on("updateToken", (doc, ch) => { if (ch && ("x" in ch || "y" in ch || "disposition" in ch || "hidden" in ch)) refreshEngaged(); });
  Hooks.on("createToken", refreshEngaged);
  Hooks.on("deleteToken", refreshEngaged);
  Hooks.on("updateCombat", refreshEngaged);
  setMapGate("engaged", guarded(actor => { const t = tokenOf(actor); return t ? isEngaged(t) : null; }));
  setMapGate("flanks", guarded((roller, bearer) => { const a = tokenOf(roller), b = tokenOf(bearer); return a && b ? (flankingFor(a, b).boons ?? 0) > 0 : null; }));
  setMapGate("distance", squaresTo);   // v0.1.7: target:distance, user:distance
  setMapGate("side", (actor, bearer) => { const a = tokenOf(actor), b = tokenOf(bearer); if (!a || !b) return null; return areEnemies(a, b) ? "enemy" : sideOf(a.document?.disposition, b.document?.disposition); });
}
