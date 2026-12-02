// Deterministic Action / Spell card evaluator reading live Stage 0 cards from book/cards/.
// Zero hardcoded card names: works on Paladin, Archer, Basic Actions, and any new class (e.g. Sorcerer).

import { loadFoundryCards, hasVersions } from "../../cards/load.mjs";
import { expectedVersionDamage, strikeRepeatComparison } from "./dice.mjs";

const AP_RE = /(\d+)\s*AP/i;

/** Extract numeric AP cost from a card Version's ap/cost/label (returns 0 for 0 AP / Free). */
export function apCostOf(version, card) {
  if (Number.isFinite(Number(version?.ap))) return Number(version.ap);
  const raw = String(version?.cost ?? version?.label ?? card?.cost ?? "");
  const m = AP_RE.exec(raw);
  return m ? Number(m[1]) : 0;
}

/** Extract all damage terms from a Tier text string (e.g. "Deal 2 + 1d10! Sl damage." -> "2 + 1d10!"). */
export function extractTierDamage(text) {
  const s = String(text ?? "").replace(/\u2212/g, "-");
  // Match expressions like "1 + 1d10!", "2d6 + 3", "1d8! + 1dE", "1[W] + [Mod] + [R] 1d6!", or plain "4 Vigor damage"
  const clean = s.replace(/\[(?:V|R|B|M|C)\]/g, " ");
  const term = "(?:\\b\\d*d(?:\\d+|E)\\b!?|\\b\\d*\\s*\\[(?:W|D|Mod)\\]|\\b\\d+\\b)";
  const re = new RegExp(`(?:${term}(?:\\s*[+-]\\s*(?:${term}|Arms|Power|Signature))*)`, "g");
  const parts = [];
  for (const m of clean.matchAll(re)) {
    const chunk = m[0].trim();
    if (/\d*d(?:\d+|E)|\[(?:W|D|Mod)\]/.test(chunk)) parts.push(chunk);
  }
  if (parts.length) return parts.join(" + ");
  const flat = clean.match(/\b(\d+)\s+(?:[A-Za-z]+\s+)?damage\b/i);
  return flat ? flat[1] : "";
}

/** Determine whether a card uses a Save instead of an attack roll. */
export const isSaveCard = card => /\bsave\b/i.test(String(card?.vs ?? ""));

/** Determine whether a card has the [Area] trait or an explicit Area field. */
export const isAreaCard = card =>
  Boolean(card?.area) || (card?.traits ?? []).some(t => String(t).toLowerCase() === "area");

/** Determine whether a card is an At-will [Strike]. */
export const isAtWillStrike = card =>
  String(card?.frequency ?? "").toLowerCase() === "at-will" &&
  (card?.traits ?? []).some(t => String(t).toLowerCase() === "strike");

/** Load all live cards (Stage 0 classes, Basic Actions, Bestiary, etc.) that have rollable Versions. */
export function loadLiveActionCards() {
  return loadFoundryCards().filter(c => hasVersions(c) || Array.isArray(c?.foundry?.version?.tiers) || Array.isArray(c?.tiers));
}

function versionsOf(card) {
  if (Array.isArray(card.versions) && card.versions.length) return card.versions;
  if (card?.foundry?.version) return [card.foundry.version];
  if (Array.isArray(card.tiers)) return [{ ap: card.ap ?? 1, tiers: card.tiers, crit: card.crit }];
  return [];
}

/**
 * Evaluate all Versions of a card under standard Stage 0 assumptions.
 * opts: { mod (default 3), dc (default 13), esc (default 1), weaponDie (default "1d8!"), areaTargets (default 2) }
 */
export function evaluateCard(card, opts = {}) {
  const { mod = 3, dc = 13, esc = 1, weaponDie = "1d8!", areaTargets = 2 } = opts;
  const save = isSaveCard(card);
  const area = isAreaCard(card);
  const atWillStrike = isAtWillStrike(card);
  const targets = area ? areaTargets : 1;

  const versions = versionsOf(card).map((v, idx) => {
    const ap = apCostOf(v, card);
    const arr = Array.isArray(v.tiers) ? v.tiers : null;
    const tiers = {
      t1: extractTierDamage(arr ? arr[0] : (v.t1 ?? v.tier1 ?? "")),
      t2: extractTierDamage(arr ? arr[1] : (v.t2 ?? v.tier2 ?? "")),
      t3: extractTierDamage(arr ? arr[2] : (v.t3 ?? v.tier3 ?? "")),
      crit: v.crit ? extractTierDamage(v.crit) : ""
    };
    const ev = expectedVersionDamage(tiers, { mod, dc, esc, weaponDie, save, targets });
    const repeat = atWillStrike && !save
      ? strikeRepeatComparison(tiers, { mod, dc, esc, weaponDie, targets })
      : null;

    return {
      index: idx,
      label: v.label || (ap ? `${ap} AP` : "Use"),
      ap,
      tiers,
      ev: Math.round(ev.total * 100) / 100,
      perTarget: Math.round(ev.perTarget * 100) / 100,
      dePerAp: ap > 0 ? Math.round((ev.total / ap) * 100) / 100 : null,
      explosionBonus: Math.round(ev.explosionBonus * 100) / 100,
      explosionShare: Math.round(ev.explosionShare * 1000) / 10,   // percent
      odds: ev.odds,
      repeatEv: repeat ? Math.round(repeat.repeat.total * 100) / 100 : null,
      repeatDePerAp: repeat && ap > 0 ? Math.round((repeat.repeat.total / ap) * 100) / 100 : null
    };
  });

  return {
    name: card.name,
    file: card._file ?? "",
    frequency: card.frequency ?? "",
    traits: card.traits ?? [],
    save,
    area,
    atWillStrike,
    versions
  };
}

/** Evaluate all live Stage 0 Action/Spell cards and sort by file then name. */
export function evaluateAllCards(opts = {}) {
  return loadLiveActionCards()
    .map(c => evaluateCard(c, opts))
    .filter(r => r.versions.some(v => v.ev > 0))
    .sort((a, b) => a.file.localeCompare(b.file) || a.name.localeCompare(b.name));
}
