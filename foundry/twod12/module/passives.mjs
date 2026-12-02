// Passives (Pack 2, v0.0.606): all passive Item hosts (Feature, Talent, Action, Weapon, Armor, Gear, Species)
// expose their canonical `rules[]` directly with automatic host gating (wielded / worn / carried / owned) and WeakMap caching.
// Each rule's own `gate.minEsc` and conditional gates are evaluated per-rule by `rulequery.mjs`.
import { upgradeRule, migrate, normGate } from "./fxrules.mjs";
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
  if (Array.isArray(s.rules) && s.rules.length) return s.rules.map(r => upgradeRule(typeof r?.toObject === "function" ? r.toObject() : r));
  if (s.settings?.length || s.noReactions || s.loseAp || s.conditions?.length || s.linked) return migrate(s, it.type || "feature").rules.map(upgradeRule);
  return [];
}

function itemSources(it) {
  const s = it.system ?? {};
  const rulesRaw = s.rules ?? null, settingsRaw = s.settings ?? null;
  const description = s.description ?? "", hover = String(s.hover ?? "").trim() || String(s.autoHover ?? "").trim();
  const srcUuid = it.getFlag?.(F, "sourceUuid") || it.uuid || "";
  const hit = itemCache.get(it);
  if (hit && hit.rulesRaw === rulesRaw && hit.settingsRaw === settingsRaw && hit.description === description && hit.hover === hover && hit.name === it.name && hit.srcUuid === srcUuid && hit.id === it.id) return hit.out;
  const rung = escRungOf(it);
  const rules = extractRules(it).map(r => (rung > normGate(r.gate, r).minEsc ? { ...r, minEsc: rung, gate: { ...normGate(r.gate, r), minEsc: rung } } : r));
  const byMin = new Map();
  for (const r of rules) {
    const min = normGate(r.gate, r).minEsc;
    if (!byMin.has(min)) byMin.set(min, []);
    byMin.get(min).push(r);
  }
  const out = [];
  for (const [min, list] of [...byMin.entries()].sort((a, b) => a[0] - b[0])) {
    const flags = { passive: true, minEscalation: min, rules: list, description, hover };
    out.push({
      id: `passive-${it.id}-${min}`,
      uuid: it.uuid ?? "",
      name: it.name,
      srcUuid,
      itemType: it.type,
      passive: true,
      rules: list,
      disabled: false,
      statuses: new Set(),
      flags: { [F]: flags },
      getFlag: (scope, k) => (scope === F ? flags[k] : undefined)
    });
  }
  if (typeof it === "object" && it) itemCache.set(it, { rulesRaw, settingsRaw, description, hover, name: it.name, srcUuid, id: it.id, out });
  return out;
}

const hasAnyRules = it => !!(it?.system?.rules?.length || it?.system?.settings?.length);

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
    ...(t.armor ?? []).filter(a => a.system?.worn && a.system?.rules?.length),
    ...(t.gear ?? []).filter(g => g.system?.carried !== false && (g.system?.quantity ?? 1) > 0 && g.system?.rules?.length),
    ...(t.species ?? []).filter(sp => sp.system?.rules?.length)
  ];
  for (const it of list) {
    if (it.type !== "action" && ruled.length && (it.type === "feature" || it.type === "talent") && tookOver(it)) continue;
    out.push(...itemSources(it));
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
  const min = Number(fl.minEscalation ?? e?.getFlag?.("twod12", "minEscalation")) || 0;
  return !!passive && min <= 0;
}
