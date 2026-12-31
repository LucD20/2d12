// "Once a round, a turn, an encounter, a day" (v0.1.8, the Effects review, pack 2: five places kept it, in three formats). Every use a rule may make only
// once is remembered in ONE place, the actor's flag twod12.once: { [key]: { at, vs?, msg? } }.
//   key: onceKey(effect, kind, index), the rule's (kind: which part of it was used); or a fixed one ("esc~crit").
//   at: when it was used: "<combat>:<round>:<turn>" in an encounter, "rest:<n>" for a daily use (n: the Rests taken: the actor's flag restCount).
//   vs: the creatures it was used against (Low Blow's second use); msg: the chat card it came from (a retarget of that card takes it back).
// per (a rule's `oncePer`): "round" (a turn-cycle: from the start of the creature's turn to the start of its next one), "turn", "encounter", "day".
import { turnCycleBlocked } from "./usage.mjs";
import { sameKey } from "./rulequery.mjs";
import { turnAt, ownTurnAt } from "./places.mjs";   // v0.1.21: the turn, whatever its index in the order now
const F = "twod12";

/** v0.0.779 (the new Stacking, C13): the key is the effect's (sameKey), not the instance's: two instances of one card are used once together. */
export const onceKey = (e, kind, i) => `${String(sameKey(e) || e.id).replace(/\./g, "_")}~${kind}${i}`;
export const ownIndex = (c, actor) => c.turns.findIndex(x => x.actor === actor || (actor?.isToken && x.tokenId === actor.token?.id));
/** What the creature has used: { [key]: { at, vs, msg } }. */
const sent = new Map();   // v0.1.8: what this client just asked the GM to stamp (writeOnce), until the GM's stamp arrives: a second quick Apply counts it
export const onceOf = actor => { const own = actor?.getFlag?.(F, "once") ?? actor?.flags?.[F]?.once ?? {}, s = actor && sent.get(actor.uuid); return s && Date.now() - s.t < 5000 ? { ...own, ...s.entries } : own; };
const rests = actor => Number(actor?.getFlag?.(F, "restCount") ?? actor?.flags?.[F]?.restCount) || 0;
/** Pure: now, as `at` says it; "": there is nothing to count in (no encounter). */
export const onceNow = (per, combat, actor = null) => (per === "day" ? `rest:${rests(actor)}` : combat?.started && combat.id ? `${combat.id}:${Number(combat.round) || 0}:${Number(turnAt(combat)) || 0}` : "");
/** Pure: was this used already, in the round, turn, encounter or day in progress? The entry, or null. kept: another record than the creature's own. */
export function onceUsed(actor, key, per, { combat = globalThis.game?.combat, kept = onceOf(actor) } = {}) {
  const x = kept?.[key], now = onceNow(per, combat, actor), at = String(x?.at ?? "");
  if (!at || !now) return null;
  if (per === "day" || per === "turn") return at === now ? x : null;
  const p = at.split(":"), n = now.split(":"), t = Number(p.pop()), r = Number(p.pop());
  if (p.join(":") !== n.slice(0, -2).join(":")) return null;   // another encounter, or a day's
  return per === "encounter" || turnCycleBlocked(Number(combat.round) || 0, Number(turnAt(combat)) || 0, ownTurnAt(combat, actor), [r, t]) ? x : null;
}
/** Pure: may a rule run now? No `oncePer`: always. Once a round counts only in an encounter; once a turn, or an encounter, waits for one. */
export const onceOk = (rule, actor, key, opts = {}) => !rule?.oncePer || ((rule.oncePer === "round" || !!onceNow(rule.oncePer, opts.combat === undefined ? globalThis.game?.combat : opts.combat, actor)) && !onceUsed(actor, key, rule.oncePer, opts));
/** Pure: writes in `kept` that a rule with a "once" ran now. extra: { vs, msg }. */
export function stampOnce(rule, actor, kept, key, { combat = globalThis.game?.combat, ...extra } = {}) {
  const at = rule?.oncePer ? onceNow(rule.oncePer, combat, actor) : "";
  if (at) kept[key] = { at, ...extra };
}
/** v0.1.36 (Thrill of the Kill, "since the start of your most recent turn"): has `by` damaged `actor` in its own turn-cycle in progress (damage.mjs noteHurtBy)? Before
 *  its first turn of the encounter, since the encounter started. */
export const damagedLately = (by, actor, combat = globalThis.game?.combat) => {
  const x = (actor?.getFlag?.(F, "hurtBy")?.by ?? []).find(h => h?.uuid === by?.uuid);
  return !!x && !!onceUsed(by, "hurt", "round", { combat, kept: { hurt: x } });
};
/** Remembers these uses: { [key]: entry, or null to take one back }. Only an owner writes; else the GM (damage.mjs). */
export async function writeOnce(actor, entries) {
  if (!actor || !Object.keys(entries ?? {}).length) return;
  if (actor.isOwner === false) {
    const s = sent.get(actor.uuid), t = Date.now();
    sent.set(actor.uuid, { t, entries: { ...(s && t - s.t < 5000 ? s.entries : {}), ...entries } });
    return globalThis.game?.socket?.emit("system.twod12", { type: "writeOnce", actorUuid: actor.uuid, entries });
  }
  await actor.setFlag(F, "once", { ...onceOf(actor), ...entries });
}

/* ------------------------------------------------------------------ once a round (the rolls' parts) */
/** Was this setting already used in the creature's current turn-cycle? (Out of combat: never.) */
export const onceBlocked = (actor, key) => !!onceUsed(actor, key, "round");
/** v0.0.678 (E8): the creatures a once-a-round use was against this turn-cycle ([] when unused or unknown). */
export const onceTargets = (actor, key) => (onceUsed(actor, key, "round")?.vs ?? []).filter(Boolean);
/** Remember that these settings were used now (only in combat). vs { key: [target uuids] } (E8, Low Blow): the creatures each use was against. */
export async function markOnce(actor, keys, vs = {}) {
  const at = onceNow("round", globalThis.game?.combat, actor);
  if (at) await writeOnce(actor, Object.fromEntries([...new Set(keys ?? [])].map(k => [k, { at, ...((vs ?? {})[k]?.length ? { vs: vs[k] } : {}) }])));
}
