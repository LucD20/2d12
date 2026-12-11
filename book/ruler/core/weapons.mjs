// Weapon damage [W] read live from the book's weapon tables (book/rules-src/15-gear.md), so the ruler never keeps its own copy.
// A weapon's [W] is "a flat number plus at most one small die" on each Tier (Chapter 15, Weapon Damage); [D] is that Tier's die alone.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const GEAR = path.join(HERE, "../../rules-src/15-gear.md");

/** The eight designed weapons (CLAUDE.md); every other row of the tables is a placeholder. */
export const DESIGNED_WEAPONS = ["Arming Sword", "Longsword", "Kukri", "Dirk", "Buckler", "Round Shield", "Hunting Bow", "Recurve Bow"];

const dieOf = s => (String(s).match(/\d*d\d+!?/) ?? [""])[0];

let cache = null;
/** All weapons of the tables: { name: { name, tiers: ["0", "6 + 1d4!", "9 + 1d6!"], dice: ["", "1d4!", "1d6!"], designed } }. */
export function loadWeapons() {
  if (cache) return cache;
  cache = {};
  for (const line of fs.readFileSync(GEAR, "utf8").split("\n")) {
    if (!line.startsWith("| ")) continue;
    const cells = line.split("|").map(c => c.trim());
    const dmg = cells.find(c => /^\[V\] .+ \/ .+ \/ .+$/.test(c));
    if (!dmg) continue;
    const name = cells[1];
    const tiers = dmg.replace(/^\[V\]\s*/, "").split("/").map(t => t.trim());
    if (tiers.length !== 3) continue;
    cache[name.toLowerCase()] = { name, tiers, dice: tiers.map(dieOf), designed: DESIGNED_WEAPONS.includes(name) };
  }
  return cache;
}

/** A weapon by name (case-insensitive), or null. */
export function weaponByName(name) {
  if (!name) return null;
  return loadWeapons()[String(name).toLowerCase()] ?? null;
}

/** The weapon's [W] and [D] on one Tier (index 0..2), for formulaStats. */
export const weaponTier = (weapon, idx) => (weapon ? { w: weapon.tiers[idx] ?? "0", d: weapon.dice[idx] ?? "" } : null);
