// What an edit of an applied effect changes on it (fxapplied.mjs uses it; kept apart so the tests can load it without the sheets).
import { isValued } from "./effects.mjs";
import { isExhaustedFx } from "./sleep.mjs";
import { itemRules, itemEnds, grantsFromRules, resolveHoverText, effectRules, effectEnds, effectIfAppliedAgain } from "./rulequery.mjs";
import { normIfAppliedAgain, replaceWhole } from "./fxrules.mjs";

const F = "twod12";

/** What changes on the applied effect when its rules / ends / ifAppliedAgain change. Pure: the tests call it. v0.0.750: its ends and ifAppliedAgain are
 *  stored whole (ForcedReplacement: a removed ending is gone, final-spec 4.5). */
export function appliedUpdate(fx, system, source, name, img) {
  const old = foundry.utils.deepClone(fx.flags?.[F] ?? {});
  const rules = itemRules(system, "effect");
  const ends = itemEnds(system);
  const again = normIfAppliedAgain(system.ifAppliedAgain);
  // A granted use keeps what was already spent, as long as it is the same Action.
  const grants = grantsFromRules(rules).map((g, i) => {
    const o = old.grants?.[i];
    if (!o || o.spec !== g.spec) return g;
    const spent = Math.max(0, (o.count ?? g.count) - (o.left ?? o.count ?? g.count));
    return { ...g, left: Math.max(0, g.count - spent), used: o.used ?? [] };
  });
  const hover = resolveHoverText({ ...system, rules, ends }, fx.origin ?? "");
  const sourceCopy = { ...(source ?? {}), rules, ends, ifAppliedAgain: again };
  const update = isExhaustedFx(fx) ? {} : { img };
  Object.assign(update, {
    [`flags.${F}.rules`]: rules,
    [`flags.${F}.ends`]: replaceWhole(ends),
    [`flags.${F}.ifAppliedAgain`]: replaceWhole(again),
    [`flags.${F}.grants`]: grants,
    [`flags.${F}.spent`]: old.spent ?? [],
    [`flags.${F}.hover`]: hover,
    [`flags.${F}.description`]: system.description ?? "",
    [`flags.${F}.source`]: sourceCopy
  });
  if (isExhaustedFx(fx)) { /* "Exhausted N": the name follows its value (sleep.mjs) */ }
  else if (isValued(fx)) { update.name = `${name} ${Number(fx.getFlag(F, "value")) || 1}`; update[`flags.${F}.baseName`] = name; }
  else update.name = name;
  const durOf = du => (du ? { until: du.until, rounds: du.rounds ?? 1 } : { until: "", rounds: 1 });
  const rawD = durOf(ends.duration);
  const d = rawD.until === "fading" && (!system.hasValue || (system.valueOptional && !isValued(fx))) ? { until: "rounds", rounds: 1 } : rawD, od = old.duration ?? {};
  const sd = old.source?.ends?.duration ? durOf(old.source.ends.duration) : null;
  const keepFading = od.until === "fading" && (!sd || (d.until === sd.until && d.rounds === sd.rounds));
  if (!keepFading && (d.until !== od.until || (d.until === "rounds" && d.rounds !== od.rounds))) {
    update[`flags.${F}.duration`] = { until: d.until, rounds: d.rounds };
    update[`flags.${F}.remaining`] = d.until === "fading" ? (Number(fx.getFlag?.(F, "value")) || 1) : d.rounds;
  }
  const riderRulesOf = rs => (rs ?? []).filter(r => r.ruleType === "grants" && r.effect && !r.moment && r.effect.uuid);
  const toRider = r => ({ uuid: r.effect.uuid, name: r.effect.name, value: r.effectValue?.amount, valued: !!r.effectValue, mode: r.effectValue?.how });
  const oldC = riderRulesOf(old.source?.rules).map(toRider);
  const newRules = riderRulesOf(rules), newC = newRules.map(toRider);
  const addedRules = newRules.filter(r => !oldC.some(o => o.uuid === r.effect.uuid));
  const updated = newC.filter(c => {
    const prev = oldC.find(o => o.uuid === c.uuid);
    return prev && c.valued && (Number(prev.value) !== Number(c.value) || prev.mode !== c.mode);
  });
  const lightOf = rs => (rs ?? []).find(r => r.ruleType === "senses" && r.light)?.light ?? null;
  const oldLight = lightOf(old.rules ?? old.source?.rules ?? []), newLight = lightOf(rules);
  const lightChanged = JSON.stringify(oldLight) !== JSON.stringify(newLight);
  return {
    update,
    added: newC.filter(c => c.uuid && !oldC.some(o => o.uuid === c.uuid)),
    addedRules,
    removed: oldC.filter(c => c.uuid && !newC.some(o => o.uuid === c.uuid)),
    updated,
    light: newLight,
    lightChanged,
    duration: update[`flags.${F}.duration`] ?? old.duration ?? { until: d.until, rounds: d.rounds }
  };
}

/** Rebuild an Effect item's editable system data from an applied effect's flags (when no `source` snapshot exists). */
export function sourceFromFlags(fx) {
  const f = fx.flags?.[F] ?? {};
  const rules = effectRules(fx);
  const ends = effectEnds(fx);
  const again = effectIfAppliedAgain(fx);
  return {
    description: f.description ?? fx.description ?? "",
    hoverText: f.hover ?? "",
    rules,
    ends,
    ifAppliedAgain: again,
    hasValue: f.value != null && !isExhaustedFx(fx),
    isCondition: !!(fx.statuses?.size),
    appliedToUser: false,
    where: "onCreature",
    zone: {}
  };
}
