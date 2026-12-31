// The Actions tab of the new sheet (v0.0.131), kept pure so the tests can check it:
//   what changes an Action right now (green and red chips), whether its weapon is Unloaded, its cost / range / Frequency labels,
//   and the groups (Cost, Source, Frequency, None) and orders (Custom, Usage, Name, Cost) of the table.
import { actionSlugOf } from "./facts.mjs";   // v0.0.771 (P1, C8 + C9): the name rules know an Action by
import { isBaseSource } from "./passives.mjs";
import { matches, derivedMods, shortName } from "./effects.mjs";
import { rollSource, rollTraits } from "./rollsource.mjs";
import { timeWord } from "./price.mjs";
import { TWOD12, effectiveFrequency, handsUsed, costsR } from "./config.mjs";
import { rulesOfType, activeEntries, effectRules, effectValue, flagOf, rollFacts, ruleHolds } from "./rulequery.mjs";
const F = "twod12";

const tiersText = list => (list?.length && list.length < 3 ? ` (Tier ${list.map(t => String(t).replace("t", "")).join(", ")})` : "");
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

/** The traits effects see when this creature uses this Action (as the roll does). */
export const traitsFor = (actor, item) => rollTraits(item.system.traits ?? new Set(), rollSource(actor?.system ?? {}, item.system), actionSlugOf(item));

/**
 * What changes this Action right now, against the creature's base (gear and always-on passives are the base and never show):
 * applied effects, conditions and Escalation passives, and the banes of the creature's own state (Bloodied, Strained...).
 * { chips: [{ text, cls: "up"|"down", why }], empowered, enfeebled, bonuses: { 1: [...], 2: [...], 3: [...] } }
 */
export function actionChanges(actor, item) {
  const traits = traitsFor(actor, item);
  const byName = new Map();   // one chip per source: its parts are listed in the hover
  const add = (name, part, good) => {
    const c = byName.get(name) ?? { text: name, up: 0, down: 0, parts: [] };
    c.parts.push(part); if (good) c.up++; else c.down++;
    byName.set(name, c);
  };
  for (const m of derivedMods(actor)) if (matches(m, traits)) { if (m.banes) add(m.name, plural(m.banes, "Bane"), false); if (m.boons) add(m.name, plural(m.boons, "Boon"), true); }
  let emp = 0, enf = 0;
  const bonuses = { 1: [], 2: [], 3: [] };
  const empSeen = new Set();
  const facts = rollFacts(actor, traits, { name: actionSlugOf(item) });
  for (const { rule: r, effect: e, isBase } of rulesOfType(actor, "rolls", { event: facts })) {   // v0.0.772 (P2, C6): a drawback switch limited to this Action
    if (isBase || r.whoseRolls !== "theirs") continue;
    if (!ruleHolds(r, facts, e, ["roll"])) continue;   // v0.0.750: the rule's roll terms over this Action
    const name = shortName(e.name);
    const bb = r.boonsAndBanes;
    if (bb) {
      const k = bb.timesValue ? effectValue(e) : 1;
      if (bb.boons) add(name, plural(bb.boons * k, "Boon"), true);
      if (bb.banes) add(name, plural(bb.banes * k, "Bane"), false);
      if (bb.favored) add(name, "Favored", true);
      if (bb.doomed) add(name, "Doomed", false);
    }
    if (r.empowered && (Number(r.empowered.amount) || 0) > 0) {
      emp = 1; empSeen.add(e.id);
      add(name, "Empowered: +1d6! on the first damage of each of your turns", true);
    }
    if (r.extraDamage) {
      for (const b of r.extraDamage) {
        const tiers = b.tiers?.length ? b.tiers : [1, 2, 3];
        const pool = b.pool || "B";
        const dmg = [b.dice ? `[${({ B: "V", M: "R" })[pool] ?? pool}] ${b.dice}${b.subtype ? ` ${b.subtype}` : ""}` : "", b.text || ""].filter(Boolean).join("; ");
        if (!dmg) continue;
        for (const t of tiers) bonuses[Number(String(t).replace("t", ""))]?.push({ text: `+ ${dmg}`, source: name });
        add(name, `+ ${dmg}${tiersText(tiers)}`, true);
      }
    }
  }
  for (const e of activeEntries(actor)) {
    if (isBaseSource(e) || empSeen.has(e.id) || effectRules(e).length) continue;
    if (e.statuses?.has?.("empowered")) { emp = 1; add(shortName(e.name), "+1d6! on the first damage of each of your turns", true); }
  }
  const chips = [...byName.values()].map(c => ({ text: c.text, cls: c.up >= c.down ? "up" : "down", why: c.parts.join("; ") }));
  return { chips, empowered: emp, enfeebled: enf, net: emp - enf, bonuses };
}

/** The Reload weapon this Action can't use because it is Unloaded (its own weapon; or a Weapon Action whose wielded weapons are all unloaded). */
export function unloadedWeapon(actor, item) {
  const linked = item.getFlag?.(F, "weaponId");
  const weapons = actor?.itemTypes?.weapon ?? [];
  const isOut = w => !!w && w.system.traits?.has?.("reload") && !!w.system.unloaded;
  if (linked) { const w = weapons.find(x => x.id === linked); return isOut(w) ? w : null; }
  if (!item.system.traits?.has?.("weapon") || flagOf(item, "basic") === "reload") return null;
  // v0.0.222 (Lucas: the Fists showed "Unloaded" while the crossbow was): an Action that uses the Fists (Fists, Pummel, a kick) never waits for a
  // reload, and a [Weapon] Action that isn't Ranged can still use the Fists when a hand is free.
  if (["fists", "kick"].includes(item.system.weaponUse) || flagOf(item, "basic") === "fists") return null;
  if (!item.system.traits?.has?.("ranged") && handsUsed(actor) < 2) return null;
  // The weapons in hand this Action could use: a Melee Action a melee (or Thrown) weapon, a Ranged Action a ranged or Thrown one.
  const t = item.system.traits, wt = w => w.system.traits;
  const fits = w => (t.has("melee") ? wt(w)?.has?.("melee") || wt(w)?.has?.("thrown") : true) && (t.has("ranged") ? wt(w)?.has?.("ranged") || wt(w)?.has?.("thrown") : true);
  const held = weapons.filter(w => w.system.wielded && !wt(w)?.has?.("barehanded") && fits(w));
  return held.length && held.every(isOut) ? held[0] : null;
}

/** The cost as the table shows it: "1 AP", "1/2/3", "0 AP", "1R", "2/3R". */
export function costText(item) {
  const aps = [...new Set((item.system.versions ?? []).map(v => Number(v.ap) || 0))].sort((a, b) => a - b);
  if (!aps.length) return "\u2014";
  if (item.system.castingTime) return timeWord(item.system, 0, { short: true });
  if (costsR(item.system)) return `${aps.join("/")}R`;
  return aps.length > 1 ? aps.join("/") : `${aps[0]} AP`;
}

export const FREQ_KEYS = ["atwill", "turn", "round", "encounter", "daily", ""];
/** The Frequency column: "Round"; a Daily one says how many uses are left ("Daily 0/1"). */
export function frequencyText(item, usedToday = false) {
  const f = effectiveFrequency(item.system);
  if (!f) return "\u2014";
  return f === "daily" ? `Daily ${usedToday ? 0 : 1}/1` : TWOD12.frequencies[f];
}

/** Which Cost group a row is in. */
export function costGroup(item) {
  if (item.system.reaction) return "Reactions";
  if (item.system.castingTime) return "Outside an encounter";
  const aps = (item.system.versions ?? []).map(v => Number(v.ap) || 0);
  return aps.length && aps.every(n => n === 0) ? "0 AP" : "On your turn";
}

export const GROUP_BY = { cost: "Cost", source: "Source", frequency: "Frequency", none: "None" };
export const SORT_BY = { custom: "Custom (drag to reorder)", usage: "Usage", name: "Name", cost: "Cost" };
/** Older saved sort choices of v0.0.130 and before. */
export const sortKeyOf = k => ({ frequency: "usage", source: "custom" }[k] ?? (k in SORT_BY ? k : "custom"));

/**
 * Rows into groups. rows: { id, name, minAp, freq, cost, source }. order: the saved custom order (ids).
 * The custom order holds inside each group; Group by None gives one list.
 */
export function groupRows(rows, { groupBy = "cost", sort = "custom", order = [], sourceLabels = [] } = {}) {
  const idx = id => { const k = order.indexOf(id); return k < 0 ? 9999 : k; };
  const fq = r => { const k = FREQ_KEYS.indexOf(r.freq ?? ""); return k < 0 ? 9 : k; };
  const cmp = {
    custom: (x, y) => idx(x.id) - idx(y.id) || x.name.localeCompare(y.name),
    usage: (x, y) => fq(x) - fq(y) || x.name.localeCompare(y.name),
    name: (x, y) => x.name.localeCompare(y.name),
    cost: (x, y) => x.minAp - y.minAp || x.name.localeCompare(y.name)
  }[sort] ?? ((x, y) => idx(x.id) - idx(y.id));
  const sorted = [...rows].sort(cmp);
  if (groupBy === "none") return [{ key: "", label: "", rows: sorted }];
  const labels = groupBy === "cost" ? ["On your turn", "Reactions", "0 AP", "Outside an encounter"]
    : groupBy === "frequency" ? FREQ_KEYS.map(k => (k ? TWOD12.frequencies[k] : "No limit"))
      : sourceLabels;
  const keyOf = r => (groupBy === "cost" ? r.cost : groupBy === "frequency" ? (r.freq ? TWOD12.frequencies[r.freq] : "No limit") : r.source);
  return labels.map(label => ({ key: label, label, rows: sorted.filter(r => keyOf(r) === label) })).filter(g => g.rows.length);
}
