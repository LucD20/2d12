// Passives (Pack 2, v0.0.606): all passive Item hosts (Feature, Talent, Action, Weapon, Armor, Gear, Folk)
// expose their canonical `rules[]` directly with automatic host gating (wielded / worn / carried / owned) and WeakMap caching.
// Each rule's `when` (its Escalation term too) is tested per rule by `rulequery.mjs`.
import { normRule } from "./fxrules.mjs";
import { TWOD12 } from "./config.mjs";
/** A rule's Escalation term: the N of "their Escalation is at least N", or 0. */
export const rungOf = r => Math.max(0, ...(r?.when ?? []).map(t => (Array.isArray(t?.atLeast) && t.atLeast[0] === "self:escalation" ? Number(t.atLeast[1]) || 0 : 0)));
const F = "twod12";

function escRungOf(it) {
  if (!it?.system?.escalationPassive) return 0;
  const k = it?.parent?.itemTypes?.class?.[0] ?? null, secId = it?.getFlag?.(F, "classSection");
  const sec = secId ? (k?.system?.levels ?? []).flatMap(l => l.sections ?? []).find(x => x.id === secId) : null;
  const rung = Number(String(sec?.title ?? "").match(/^Escalation\s+(\d)/i)?.[1]) || 0;
  if (rung) return Math.min(6, rung);
  const own = Math.trunc(Number(it?.system?.escalationRung)) || 0;
  if (own > 0) return Math.min(6, own);
  return 0;
}

const itemCache = new WeakMap();
function extractRules(it) {
  const s = it?.system ?? {};
  return Array.isArray(s.rules) ? s.rules.map(r => normRule(typeof r?.toObject === "function" ? r.toObject() : r)) : [];
}

function itemSources(it) {
  const s = it.system ?? {};
  const rulesRaw = s.rules ?? null;
  const description = s.description ?? "", hover = String(s.hover ?? "").trim() || String(s.autoHover ?? "").trim();
  const srcUuid = it.getFlag?.(F, "sourceUuid") || it.uuid || "";
  const hit = itemCache.get(it);
  if (hit && hit.rulesRaw === rulesRaw && hit.description === description && hit.hover === hover && hit.name === it.name && hit.srcUuid === srcUuid && hit.id === it.id) return hit.out;
  // v0.0.750 (the Effect redesign, stage 5): an Escalation Passive's rung is a term of each rule's `when` ("while their Escalation is at least N"),
  // its own higher term kept; one passive per item (the old per-rung layer is gone)
  const rung = escRungOf(it);
  const rules = extractRules(it).map(r => (rung > rungOf(r) ? { ...r, when: [...(r.when ?? []).filter(t => t?.atLeast?.[0] !== "self:escalation"), { atLeast: ["self:escalation", rung] }] } : r));
  const flags = { passive: true, rules, description, hover };
  const out = rules.length ? [{
    id: `passive-${it.id}`,
    uuid: it.uuid ?? "",
    name: it.name,
    srcUuid,
    itemType: it.type,
    ...(it.type === "weapon" ? { hostWeaponId: it.id } : {}),   // v0.0.856: weapon:is:host
    ...(s.chosenId ? { hostChosenId: s.chosenId } : {}),   // v0.0.874: action:chosen:host (a Feature's choice made on a Rest)
    slug: s.slug || "",   // v0.0.778 (the new Stacking): rulequery.mjs sameKey (two of the same item count once)
    passive: true,
    rules,
    disabled: false,
    statuses: new Set(),
    flags: { [F]: flags },
    getFlag: (scope, k) => (scope === F ? flags[k] : undefined)
  }] : [];
  if (typeof it === "object" && it) itemCache.set(it, { rulesRaw, description, hover, name: it.name, srcUuid, id: it.id, out });
  return out;
}

const hasAnyRules = it => !!it?.system?.rules?.length;

function itemsByType(actor) {
  if (actor?.itemTypes) return actor.itemTypes;
  const raw = actor?.items?.contents ?? (typeof actor?.items?.[Symbol.iterator] === "function" ? [...actor.items] : null);
  if (!raw) return null;
  const t = {};
  for (const it of raw) if (it?.type) (t[it.type] ??= []).push(it);
  return t;
}

/** The passives of a creature across all passive item hosts, carrying canonical `rules[]` directly. */
export function passiveSources(actor) {
  const out = [];
  const t = itemsByType(actor);
  if (!t) return out;
  const ruled = (t.action ?? []).filter(hasAnyRules);
  const tookOver = it => ruled.some(a => a.getFlag?.(F, "featureId") === it.id || a.getFlag?.(F, "talentId") === it.id || (it.system?.actions ?? []).includes(a.getFlag?.(F, "sourceUuid") || "\u0000"));
  const list = [
    ...(t.feature ?? []),
    ...(t.talent ?? []),
    ...ruled,
    ...(t.weapon ?? []).filter(w => w.system?.wielded && w.system?.rules?.length),
    // v0.0.850 (book, Chapter 14, An NPC's armor: "it gives the material and nothing else"): an NPC's worn armor brings no passive
    ...(actor?.type === "character" ? (t.armor ?? []).filter(a => a.system?.worn && a.system?.rules?.length) : []),
    ...(t.gear ?? []).filter(g => g.system?.carried !== false && (g.system?.quantity ?? 1) > 0 && g.system?.rules?.length),
    ...(t.folk ?? []).filter(sp => sp.system?.rules?.length)
  ];
  for (const it of list) {
    if (it.type !== "action" && ruled.length && (it.type === "feature" || it.type === "talent") && tookOver(it)) continue;
    out.push(...itemSources(it));
  }
  out.push(...categorySources(actor, t), ...propertySources(actor, t));
  return out;
}

/* v0.0.772 (P2; Lucas: "drawbacks are built-in named rules from the category"): a PC's worn armor's category (none when it wears none) gives one
 * source a drawback (its `drawback` key is what a `limits` ignoresDrawbacks rule names: rulequery.mjs rulesOfType) and one for the category's
 * unnamed rules. NPCs get none (Lucas, Q5: an NPC's card numbers are final). The sources are static: cached by category and armor. */
const catCache = new Map();
const builtIn = (id, name, rules, o) => {
  const flags = { passive: true, rules, description: "", hover: "" };
  return { id, uuid: "", name, passive: true, builtIn: true, rules, disabled: false, statuses: new Set(), flags: { [F]: flags }, getFlag: (scope, k) => (scope === F ? flags[k] : undefined), ...o };
};
/** v0.0.788: the worn armor (or null) and its category key: a worn armor without one is Light; a PC with none wears "none"; an NPC with no worn
 *  armor item has no category it can be read by (null: its card's numbers hold its armor). Read by categorySources and the fact self:armor. */
export function wornArmorOf(actor, types = itemsByType(actor)) {
  const worn = (types?.armor ?? []).find(a => a.system?.worn) ?? null;
  return { worn, category: worn ? worn.system?.category ?? "light" : actor?.type === "character" ? "none" : null };
}
export function categorySources(actor, types = itemsByType(actor)) {
  if (actor?.type !== "character") return [];
  const T = TWOD12;
  const { worn, category: cat } = wornArmorOf(actor, types), def = T.armorCategories?.[cat];
  if (!def) return [];
  const srcUuid = worn ? (worn.getFlag?.(F, "sourceUuid") || worn.uuid || "") : "", key = `${cat}|${srcUuid}|${worn?.name ?? ""}`;
  if (catCache.has(key)) return catCache.get(key);
  const from = { srcUuid, itemType: "armor", armorName: worn?.name ?? "" }, out = [];
  for (const d of def.drawbacks ?? []) {
    const db = T.armorDrawbacks?.[d];
    if (!db) continue;
    const rules = [...(db.rules ?? []), ...(def.drawbackRules?.[d] ?? [])].map(r => normRule(r));
    out.push(builtIn(`passive-drawback-${d}`, db.label ?? d, rules, { ...from, drawback: d }));
  }
  if (def.rules?.length) out.push(builtIn(`passive-armor-${cat}`, def.label ?? cat, def.rules.map(r => normRule(r)), from));
  catCache.set(key, out);
  return out;
}

/** v0.0.853 (Lucas, 2026-12-18, M5; book, Chapter 15): each wielded weapon's Puncture and Vicious give a built-in source of the property's rules
 *  (config weaponPropertyRules), for PCs and NPCs alike; "{amount}" and "{material}" are the weapon's puncture values. v0.0.856: one source for
 *  each weapon, its host (weapon:is:host), so a Strike reads only the rules of the weapon it is made with. Cached by weapon and values. */
const propCache = new Map();
export function propertySources(actor, types = itemsByType(actor)) {
  const out = [], defs = TWOD12.weaponPropertyRules ?? {};
  for (const w of (types?.weapon ?? []).filter(x => x.system?.wielded)) {
    const tr = w.system?.traits, has = k => (tr?.has ? tr.has(k) : (Array.isArray(tr) && tr.includes(k)));
    for (const [prop, rules] of Object.entries(defs)) {
      if (!has(prop)) continue;
      const amt = Math.max(0, Math.trunc(Number(w.system?.puncture?.amount)) || 0), mat = w.system?.puncture?.material || "mail";
      if (prop === "puncture" && !amt) continue;
      const key = `${w.id}|${prop === "puncture" ? `${prop}|${amt}|${mat}` : prop}`;
      if (!propCache.has(key)) {
        const fill = v => (typeof v === "string" ? v.replace("{amount}", String(amt)).replace("{material}", mat) : v);
        const built = rules.map(r => normRule(JSON.parse(JSON.stringify(r), (k, v) => (k === "ignoresGuard" && v === "{amount}" ? amt : fill(v)))));
        const label = prop === "puncture" ? `Puncture ${amt} (${TWOD12.armorMaterials?.[mat] ?? mat})` : (TWOD12.weaponTraits?.[prop] ?? prop);
        propCache.set(key, builtIn(`passive-property-${prop}-${w.id}`, label, built, { itemType: "weapon", property: prop, hostWeaponId: w.id, srcUuid: w.getFlag?.(F, "sourceUuid") || w.uuid || "" }));
      }
      out.push(propCache.get(key));
    }
  }
  return out;
}

/** The applied effects and the passives of a creature, for anything that reads what changes its rolls. */
export const allEffects = actor => [...(actor?.effects ?? []), ...passiveSources(actor)];

/**
 * Part of the creature's base (v0.0.130): a passive that always works. Applied effects and gated/Escalation passives are not:
 * the sheet shows what they change in green (better) or red (worse) against the base.
 */
export function isBaseSource(e) {
  const fl = e?.flags?.twod12 ?? {};
  const passive = e?.passive ?? fl.passive ?? e?.getFlag?.("twod12", "passive");
  const rules = fl.rules ?? e?.getFlag?.("twod12", "rules") ?? [];
  return !!passive && !rules.some(r => rungOf(r) > 0);   // v0.0.750: an Escalation passive's rung is in its rules' `when`
}
/** v0.0.948 (Lucas: "Dont make items change the color of the attributes like Speed"): the rules of a worn armor, a wielded weapon or carried gear; the
 *  sheet's green and red count them in the reference, whatever their `when`, so only Features' gated rules, Effects and Conditions color a number. */
export const isGearSource = e => !!e?.passive && ["armor", "weapon", "gear"].includes(e.itemType);
