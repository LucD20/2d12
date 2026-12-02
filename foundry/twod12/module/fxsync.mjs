// What an edit of an applied effect changes on it (fxapplied.mjs uses it; kept apart so the tests can load it without the sheets).
import { isValued } from "./effects.mjs";
import { isExhaustedFx } from "./sleep.mjs";
import { itemRules, itemEnds, grantsFromRules, resolveHoverText, effectRules, effectEnds, effectLifecycle } from "./rulequery.mjs";
import { normLifecycle } from "./fxrules.mjs";

const F = "twod12";

/** What changes on the applied effect when its rules/ends/lifecycle change. Pure: the tests call it. */
export function appliedUpdate(fx, system, source, name, img) {
  const old = foundry.utils.deepClone(fx.flags?.[F] ?? {});
  const rules = itemRules(system, "effect");
  const ends = itemEnds(system);
  const lifecycle = normLifecycle(system.lifecycle);
  // A granted use keeps what was already spent, as long as it is the same Action.
  const grants = grantsFromRules(rules).map((g, i) => {
    const o = old.grants?.[i];
    if (!o || o.spec !== g.spec) return g;
    const spent = Math.max(0, (o.count ?? g.count) - (o.left ?? o.count ?? g.count));
    return { ...g, left: Math.max(0, g.count - spent), used: o.used ?? [] };
  });
  const hover = resolveHoverText({ ...system, rules, ends }, fx.origin ?? "");
  const sourceCopy = { ...(source ?? {}), rules, ends, lifecycle };
  const update = isExhaustedFx(fx) ? {} : { img };
  Object.assign(update, {
    [`flags.${F}.rules`]: rules,
    [`flags.${F}.ends`]: ends,
    [`flags.${F}.lifecycle`]: lifecycle,
    [`flags.${F}.grants`]: grants,
    [`flags.${F}.spent`]: old.spent ?? [],
    [`flags.${F}.hover`]: hover,
    [`flags.${F}.description`]: system.description ?? "",
    [`flags.${F}.source`]: sourceCopy
  });
  if (isExhaustedFx(fx)) { /* "Exhausted N": the name follows its value (sleep.mjs) */ }
  else if (isValued(fx)) { update.name = `${name} ${Number(fx.getFlag(F, "value")) || 1}`; update[`flags.${F}.baseName`] = name; }
  else update.name = name;
  const rawD = ends.time.on ? { type: ends.time.mode, rounds: ends.time.rounds } : (system.duration ?? { type: "", rounds: 1 });
  const d = rawD.type === "fading" && !system.valued ? { type: "rounds", rounds: 1 } : rawD, od = old.duration ?? {};
  const sd = old.source?.ends?.time?.on ? { type: old.source.ends.time.mode, rounds: old.source.ends.time.rounds } : (old.source?.duration ?? null);
  const keepFading = od.type === "fading" && (!sd || (d.type === sd.type && d.rounds === sd.rounds));
  if (!keepFading && (d.type !== od.type || (d.type === "rounds" && d.rounds !== od.rounds))) {
    update[`flags.${F}.duration`] = { type: d.type, rounds: d.rounds };
    update[`flags.${F}.remaining`] = d.type === "fading" ? (Number(fx.getFlag?.(F, "value")) || 1) : d.rounds;
  }
  const riderRulesOf = rs => (rs ?? []).filter(r => r.kind === "grant" && r.itemType === "effect" && r.when === "lasts" && r.item);
  const toRider = r => ({ uuid: r.item, name: r.itemName, value: r.val, valued: r.valued, mode: r.valMode });
  const oldC = old.source?.rules ? riderRulesOf(old.source.rules).map(toRider) : (old.source?.conditions ?? []);
  const newRules = riderRulesOf(rules), newC = newRules.map(toRider);
  const addedRules = newRules.filter(r => !oldC.some(o => o.uuid === r.item));
  const updated = newC.filter(c => {
    const prev = oldC.find(o => o.uuid === c.uuid);
    return prev && c.valued && (Number(prev.value) !== Number(c.value) || prev.mode !== c.mode);
  });
  const lightOf = rs => (rs ?? []).find(r => r.kind === "sense" && r.light?.on)?.light ?? null;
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
    duration: update[`flags.${F}.duration`] ?? old.duration ?? { type: d.type, rounds: d.rounds }
  };
}

/** Rebuild an Effect item's editable system data from an applied effect's flags (when no `source` snapshot exists). */
export function sourceFromFlags(fx) {
  const f = fx.flags?.[F] ?? {};
  const rules = effectRules(fx);
  const ends = effectEnds(fx);
  const lifecycle = effectLifecycle(fx);
  return {
    description: f.description ?? fx.description ?? "",
    hover: f.hover ?? "",
    rules,
    rulesOn: true,
    ends,
    lifecycle,
    duration: ends.time.on ? { type: ends.time.mode, rounds: ends.time.rounds } : { type: "", rounds: 1 },
    valued: f.value != null && !isExhaustedFx(fx),
    isCondition: !!(fx.statuses?.size),
    selfApplied: false,
    where: "creature",
    zone: {}
  };
}
