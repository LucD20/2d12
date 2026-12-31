// Split Actions (Round 10 of the rules): an Action with two modes, Weapon and Power, chosen each time it is used. In the chosen mode it takes the
// mode's trait (Weapon or Power) and is an Action of that mode for every rule; only its traits and damage differ (the versions marked with that
// mode); Frequency, target, trigger and Critical are shared. A version has a Mode (none, Weapon, Power): the Action's versions for the mode (and the
// ones with no mode) are the ones it offers. A Power mode with Distance "Weapon" uses Reach.
export const SPLIT_TRAIT = { weapon: "weapon", power: "power" };
export const SPLIT_LABEL = { weapon: "Weapon mode", power: "Power mode" };

/** Which modes this Action has versions for (in the order Weapon, Power). */
export const splitModes = item => ["weapon", "power"].filter(m => (item?.system?.versions ?? []).some(v => v.mode === m));

const over = (target, extra) => new Proxy(target, {
  get(t, p) { if (typeof p === "string" && Object.hasOwn(extra, p)) return extra[p]; const v = Reflect.get(t, p, t); return typeof v === "function" ? v.bind(t) : v; }
});

/** The Action as it is in one mode: the same item (id, flags, name) with the mode's trait added and only the mode's versions. */
export function splitView(item, mode) {
  const sys = item.system;
  const traits = new Set([...sys.traits, SPLIT_TRAIT[mode], ...(mode === "weapon" ? ["arms"] : [])]);   // v0.0.541: the Weapon mode rolls Arms and needs a weapon
  const versions = [...(sys.versions ?? [])].filter(v => !v.mode || v.mode === mode);
  const own = versions.find(v => v.mode === mode);   // the mode's own Distance and the Defense or Attribute it names, as a Mode's (modeView)
  const distance = own?.modeDistance || (mode === "power" && /^\s*weapon\s*$/i.test(sys.distance ?? "") ? "reach" : sys.distance);
  return over(item, { system: over(sys, { traits, versions, distance, ...(own?.modeVs ? { vs: own.modeVs } : {}) }), splitMode: mode });
}

/* ---- v0.0.409 (pack F2; book, Reading an Action: Modes): an Art has three Modes, one chosen each time it is used ---- */
/** The Modes of an Action (its Versions' mode names that are not Weapon or Power), in their order. */
export const artModes = item => [...new Set((item?.system?.versions ?? []).map(v => String(v.mode ?? "")).filter(m => m && !SPLIT_TRAIT[m]))];
/**
 * v0.0.870 (Lucas, 2026-12-19: "Add it"): the Action as one Version that places no Area (`noArea`: Heat Haze's 0 AP toggle): that Version alone,
 * no Area, Target You, Distance Self (config.mjs actsOnUser). null when that Version has an Area of its own (no noArea).
 */
export function noAreaView(item, ap) {
  const sys = item?.system, v = (sys?.versions ?? []).find(x => Number(x.ap) === Number(ap));
  if (!v?.noArea) return null;
  return over(item, { system: over(sys, { versions: [v], area: "", areaCfg: { ...(sys.areaCfg ?? {}), size: 0, keep: false }, targets: "You", distance: "self" }), noAreaAp: Number(ap) });
}
/** v0.1.39 (book, Heighten): a spell with this casting's numbers ("Fire 3 · Evocation 1"); printedRanks: what its card writes, which its stretches are counted from. */
export const heightenView = (item, ranks, printedRanks) => { const own = { ranks }; return over(item, { system: over(item.system, own), printedRanks, unheighten: () => { own.ranks = printedRanks; } }); };   // unheighten (v0.1.42): this casting's Heighten was cancelled
/** The Action as it is in one Mode: that Mode's Version only, with the Mode's own traits, Distance, Target and roll (the card's when it writes none). */
export function modeView(item, mode) {
  const sys = item.system, v = (sys.versions ?? []).find(x => x.mode === mode);
  if (!v) return item;
  const traits = new Set([...sys.traits, ...(v.modeTraits ?? [])]);
  const extra = { traits, versions: [v] };
  if (v.modeDistance) extra.distance = v.modeDistance;
  if (v.modeTargets) extra.targets = v.modeTargets;
  if (v.modeVs) extra.vs = v.modeVs;
  return over(item, { system: over(sys, extra), splitMode: mode, artMode: mode });
}

/** v0.0.877 (E11, Battering Charge): the Action used from another Action's card (an @Use button: the Charge's Basic Attack): its facts carry
 *  action:via (rulequery.mjs itemIdMarks), and its card's flag keeps it (the damage's lines). via: the other Action's name. */
export const viaView = (item, via) => (via && item && !item.viaAction ? over(item, { viaAction: String(via) }) : item);

/** v0.1.36 (Opportunity Attack, "without adding [Mod] to its damage"): the Action with no [Mod] written on its Tiers; what is added by itself on Tiers 2 and
 *  3 is the roll source's attrMode ("none": actions.mjs). A damage that was [Mod] alone goes. */
export const noModVersion = v => over(v, Object.fromEntries(["t1", "t2", "t3"].map(k => [k, (v?.[k] ?? []).filter(i => !i.useAt || i.dice || i.useW || i.useD).map(i => (i.useAt ? { ...i, useAt: false } : i))])));
export const noModView = item => over(item, { system: over(item.system, { versions: (item.system.versions ?? []).map(noModVersion) }), noModView: true });

/* ---- v0.0.875 (E7, Reach Spell and Weapon Infusion; Lucas, 2026-12-19: "Build with the warning") ---- */
/** Pure: the numbers of a Distance in squares ("6", "4 / 8 / 12 sq."), or null (Self, Reach, Weapon, a text). */
export const distanceNums = text => { const t = String(text ?? "").trim(); return /^\d+(\s*\/\s*\d+)*\s*(sq\.?|squares?)?$/i.test(t) ? t.match(/\d+/g).map(Number) : null; };
/** Pure: a Distance after `changesAction` distance rules (in order): plus to a single number, bandsPlus (else plus) to each band, setTo (ifShorter: only
 *  when the longest is shorter), times (v0.0.881). Only a Distance in squares changes. Returns the new text ("9", "6/10/14") or the text unchanged. */
export function changedDistance(text, rules = []) {
  let n = distanceNums(text);
  if (!n) return text;
  for (const r of rules) {
    if (r.setTo) { const to = distanceNums(r.setTo); if (to && (!r.ifShorter || Math.max(...n) < Math.max(...to))) n = to; continue; }
    // v0.0.881 (Reach Spell, "Double the Distance"): times multiplies a single number; with bands, only the first (the next ones never shorter than it)
    if (r.times > 1) { const f = n[0] * r.times; n = [f, ...n.slice(1).map(x => Math.max(x, f))]; continue; }
    const add = n.length > 1 ? (Number(r.bandsPlus ?? r.plus) || 0) : (Number(r.plus ?? r.bandsPlus) || 0);
    n = n.map(x => x + add);
  }
  return n.join("/");
}
/** v0.1.22. Pure: what the user chooses between when a rule that changes this Action's Distance or traits is optional (ch: actionChangesFor's): { own, other,
 *  gains, loses } (v0.1.36: the traits the change brings and takes); null: nothing to choose (or a Distance that isn't in squares, which no rule changes). */
export function changeChoice(item, ch) {
  const sys = item?.system, list = [...(ch?.distance ?? []), ...(ch?.traits ?? [])];
  if (!sys || !list.some(r => r.optional)) return null;
  const a = changedView(item, ch)?.system ?? sys, b = changedView(item, { ...ch, optional: true })?.system ?? sys, ta = [...(a.traits ?? [])], tb = [...(b.traits ?? [])];
  const gains = tb.filter(t => !ta.includes(t)), loses = ta.filter(t => !tb.includes(t));
  return !distanceNums(a.distance) || (a.distance === b.distance && !gains.length && !loses.length) ? null : { own: a.distance, other: b.distance, gains, loses };
}
/** The Action as its `changesAction` distance and traits rules change it while it is used (ch: { distance: [rules], traits: [rules]; optional: the
 *  optional ones count too, the user chose them }): its Distance (and an Area's placement range, a plus only) and its traits. null: nothing changes. */
export function changedView(item, ch) {
  const sys = item?.system, now = l => (l ?? []).filter(r => !r.optional || ch.optional);
  ch = ch ? { ...ch, distance: now(ch.distance), traits: now(ch.traits) } : null;
  const loses = ch?.traits.flatMap(r => r.loses ?? []) ?? [], gains = ch?.traits.flatMap(r => r.gains ?? []) ?? [];
  if (!sys || (!ch?.distance.length && !gains.length && !loses.length)) return null;
  const extra = {};
  if (ch.distance.length) {
    const d = changedDistance(sys.distance, ch.distance);
    if (d !== sys.distance) extra.distance = d;
    const w = Number(sys.areaCfg?.within) || 0;
    if (w > 0) { const nw = ch.distance.reduce((t, r) => (r.setTo ? t : r.times > 1 ? t * r.times : t + (Number(r.plus ?? r.bandsPlus) || 0)), w); if (nw !== w) extra.areaCfg = { ...sys.areaCfg, within: nw }; }
  }
  if (gains.length || loses.length) extra.traits = new Set([...[...(sys.traits ?? [])].filter(t => !loses.includes(t)), ...gains]);
  if (!Object.keys(extra).length) return null;
  return over(item, { system: over(sys, extra), changedView: true, unchanged: item });   // unchanged (v0.1.39): a new Heighten reads its changes again
}
