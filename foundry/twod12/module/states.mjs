// Health states (v0.0.243, pack R; book, Chapter 4): a creature becomes Bloodied or Strained, or goes Down. The one reader of the moment stateChange
// (v0.1.8, the Effects review, 4: mark.mjs had two more): every creature of the encounter answers it with its `atMoment` rules, its own change
// included: an Effect, a message, an Action offered, its Escalation raised (Kindled Wrath, Thrill of the Kill). The active GM's client does it.
import { rulesOfType, shortName, momentFacts } from "./rulequery.mjs";
import { momentRules, giveOwn, gainLine, valueFromRule, messageOf, postMessages } from "./automation.mjs";
import { onceKey, onceOk, stampOnce, writeOnce, damagedLately } from "./once.mjs";
import { MOMENT_PAIRS } from "./fxrules.mjs";
import { esc } from "./util.mjs";
import { boxesOf, statesOf, firstOut, changeOf } from "./healthboxes.mjs";   // the three boxes (the trial of 2026-12-31)
import { conditionsAuto, statesAuto, handStates } from "./autolevel.mjs";   // v0.1.52
import { giveFx, holdRule } from "./byhand.mjs";
import { raiseEscalation, escalationOf, elitePhases } from "./escalation.mjs";
import { tokenDistance } from "./light.mjs";
import { areEnemies } from "./engaged.mjs";
export const DOWN_STATUSES = ["dead", "unconscious", "desperate", "dying", "shattered"];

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

/**
 * v0.1.8: the rules that answer this change, read at once: who marked the creature, and who damaged it, are still known (its marks end when it goes
 * Down). words: ["Bloodied", "Strained", "Down"]. Outside an encounter only the creature's own rules are. [{ bearer, does, rule, effect, index }].
 */
export function stateHits(actor, words, combat = globalThis.game?.combat) {
  const becomes = new Set((words ?? []).map(w => w.toLowerCase())), out = [];
  if (!becomes.size) return out;
  const all = [actor, ...(combat?.started ? [...combat.combatants].map(c => c.actor) : [])].filter(Boolean);
  for (const a of new Map(all.map(x => [x.uuid ?? x, x])).values()) {
    const seen = a === actor ? { side: null, distance: 0 } : seenBy(a, actor) ?? { side: null, distance: null };
    const mf = momentFacts("stateChange", { self: a, targets: [{ actor, ...seen, becomes }], rel: { "self:damaged:target": () => damagedLately(a, actor, combat) } });
    for (const does of MOMENT_PAIRS.stateChange) for (const x of momentRules(a, "stateChange", does, mf)) out.push({ bearer: a, does, ...x });
  }
  return out;
}
/** Runs them (the active GM). "Once a turn", "once an encounter" count for each rule; the Escalation is once an encounter by itself. */
export async function runStateHits(actor, words, hits, combat = globalThis.game?.combat) {
  const said = r => { const n = words.filter(w => JSON.stringify(r.when ?? []).includes(`target:becomes:${w.toLowerCase()}`)); return `${actor.name} is ${(n.length ? n : words).join(" and ")}`; };   // the words its trigger names
  for (const { bearer, does, rule: r, effect: e, index } of hits) {
    try {
      if (does === "raisesEscalation") { if (combat?.started) await raiseEscalation(bearer, "hook", { combat, label: `${shortName(e.name)} (${said(r)})` }); continue; }
      const key = onceKey(e, "c", index), once = {};
      if (!onceOk(r, bearer, key, { combat })) continue;
      stampOnce(r, bearer, once, key, { combat });
      await writeOnce(bearer, once);
      if (does !== "givesEffect") { await postMessages(bearer, "state", { list: [messageOf({ rule: r, effect: e }, "state")], said: said(r), mark: actor.name }); continue; }
      const { originInfo } = await import("./effects.mjs"), fx = await fromUuid(r.effect.uuid);
      if (fx?.type !== "effect") continue;
      if (r.givesTo === "target" && bearer !== actor) {
        const value = valueFromRule(r, fx, actor);
        if (!await giveFx([fx.uuid], [actor.uuid], originInfo(bearer.uuid), { toTarget: true, ...(value === undefined ? {} : { value }) }, { lead: `<b>${esc(shortName(e.name))}</b> (${esc(said(r))}):` })) continue;
        await gainLine(bearer, e, fx, value, said(r), actor.name);
        continue;
      }
      if (!conditionsAuto()) { await holdRule(r, fx, bearer, originInfo(bearer.uuid), { why: said(r), e }); continue; }
      const got = await giveOwn(r, fx, bearer, originInfo(bearer.uuid));
      if (got.changed) await gainLine(bearer, e, fx, got.value, said(r));
    } catch (err) { console.warn("twod12 | a health state's rule", err); }
  }
}

/** A creature became Bloodied or Strained, or went Down: run origin-state expiries and the rules that answer it. */
export async function onStateChange(actor, words, hits = stateHits(actor, words)) {
  if (!words.length) return;
  try {
    const { emitTriggerCallout } = await import("./triggerfx.mjs");
    for (const w of words) {
      if (!["Bloodied", "Strained", "Down"].includes(w)) continue;
      emitTriggerCallout({
        title: w,
        compactTitle: false,
        kicker: `${actor.name} · State`,
        sub: w === "Bloodied" ? "Vigor at 0 — Speed −1" : (w === "Strained" ? "Resolve at 0 — Surge costs 1 more" : "Dropped to 0 Health"),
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
  // v0.0.314 (pack AU; book, Elite Escalation): an Elite's phases, +1 Escalation when it becomes Bloodied and when it becomes Strained (once each)
  if (combat?.started && actor.type === "npc" && escalationOf(actor) !== null) for (const ph of elitePhases(words)) await raiseEscalation(actor, ph, { combat, label: `${actor.name} becomes ${ph === "bloodied" ? "Bloodied" : "Strained"} (Elite phase)` });
  await runStateHits(actor, words, hits, combat);
}

/** v0.1.3 (the Effects review): a creature became, or stopped being, Bloodied or Strained (an undo included): the Zones and Auras whose rows ask it are read again. */
async function refreshAreas() {
  try { (await import("./areafx.mjs")).forgetAreas(); (await import("./zone.mjs")).scheduleZoneRefresh(); (await import("./aura.mjs")).scheduleAuraRefresh(); } catch (e) { console.warn("twod12 | Zones and Auras", e); }
}

/** v0.1.52: a state set by hand (the setting is off): what that status changed, answered as the damage's change is, and written in the Encounter Log. */
async function setByHand(effect) {
  const actor = effect.parent;
  if (statesAuto() || !game.user.isActiveGM || actor?.documentName !== "Actor" || !["character", "npc"].includes(actor.type)) return;
  const full = actor.system?.pool > 0 && actor.system.totalDamage >= actor.system.pool, was = handStates(actor.effects, { full, skip: effect.id }), now = handStates(actor.effects, { full });
  if (was.bloodied === now.bloodied && was.strained === now.strained && was.down === now.down) return;
  if (was.bloodied !== now.bloodied || was.strained !== now.strained) refreshAreas();
  const words = stateChanges(was, now), hits = stateHits(actor, words);   // read at once: its marks end as it goes Down
  if (!words.length) return;
  try { const { logStateChange } = await import("./enclog.mjs"); for (const w of words) logStateChange(actor, w); } catch (e) { /* no log */ }
  await onStateChange(actor, words, hits);
  const { landedMoment } = await import("./moment.mjs");
  landedMoment(actor, 0, null, now.down && !was.down, { before: was, state: now });   // the Triggers of "becomes Bloodied" and "goes Down"
}
export function registerStateHooks() {
  Hooks.on("createActiveEffect", effect => { setByHand(effect).catch(e => console.warn("twod12 | a state set by hand", e)); });
  Hooks.on("deleteActiveEffect", effect => { if (!statesAuto() && ["bloodied", "strained"].some(k => effect.statuses?.has?.(k))) refreshAreas(); });
  Hooks.on("preUpdateActor", (actor, changes, options) => {
    if (!["character", "npc"].includes(actor.type) || !foundry.utils.hasProperty(changes, "system.damage")) return;
    // the Dominant Damage (book, Chapter 4): which of Vigor and Resolve ran out first, written with the damage that did it
    const s = actor.system ?? {}, box = boxesOf(s), d0 = s.damage ?? {}, d1 = { ...d0, ...changes.system.damage }, tot = d => [["bodyLethal", "bodyNonlethal"], ["mindLethal", "mindNonlethal"]].map(ks => ks.reduce((n, k) => n + (Number(d[k]) || 0), 0));
    const [v0, r0] = tot(d0), [v1, r1] = tot(d1);
    if (!s.isMinion) foundry.utils.setProperty(changes, "system.firstOut", firstOut(s.firstOut ?? "", statesOf(box, v0, r0), statesOf(box, v1, r1), { v: v1 - v0, r: r1 - r0 }));
    options.twod12States = { bloodied: !!actor.system?.bloodied, strained: !!actor.system?.strained, down: !!actor.system?.atZero, damage: v0 + r0, hit: changeOf(d0, d1) };
  });
  Hooks.on("updateActor", async (actor, changes, options) => {
    if (!game.user.isActiveGM || !options.twod12States) return;
    const was = options.twod12States, now = { bloodied: !!actor.system?.bloodied, strained: !!actor.system?.strained, down: !!actor.system?.atZero };
    if (was.bloodied !== now.bloodied || was.strained !== now.strained) refreshAreas();
    if (options.twod12Reset) { if (!options.twod12ResetTurn) try { await (await import("./breaking.mjs")).undoBreaking(actor, was, now); } catch (e) { console.warn("twod12 | Breaking Point", e); } return; }
    const words = stateChanges(was, now);
    try { await onStateChange(actor, words); } catch (e) { console.warn("twod12 | health states", e); }
    const hit = { v: (was.hit?.bodyLethal ?? 0) + (was.hit?.bodyNonlethal ?? 0), r: (was.hit?.mindLethal ?? 0) + (was.hit?.mindNonlethal ?? 0) };
    if ((words.length || hit.v > 0 || hit.r > 0) && statesAuto()) try { await (await import("./breaking.mjs")).breakingPoint(actor, words, { own: !!options.twod12OwnDmg, hit, before: was.damage ?? 0 }); } catch (e) { console.warn("twod12 | Breaking Point", e); }
  });
}
