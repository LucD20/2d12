// v0.0.665 (the sheets pass, item 5: the NPC Builder remade; book, Chapter 14, "The ranks", "An NPC's numbers", "Ratings", "Roles"): an NPC's numbers
// are typed (its Vigor, Resolve, Defenses, Modifiers, Speed; its Attributes), the rank gives the defaults, and the ratings (Low / Moderate / High) are
// presets a click fills. The computed CV is the rank's moved by every number on the presets' slope (Lucas's answer 1: a value of the GM's own moves it
// too), rounded to 5; a typed CV (cvTyped) overwrites it. Pure: numbers in, numbers out (data.mjs, the Builder tab, the tests).

/** Chapter 14, "The ranks": CV, the default Vigor / Resolve (a Minion: ticks, no Health). Every rank: AD 13, WD 13, Arms +2, Power +2, Speed 5. */
export const NPC_RANKS = {
  minion: { label: "Minion", cv: 30, vigor: 0, resolve: 0, ticks: 3 },
  grunt: { label: "Grunt", cv: 50, vigor: 12, resolve: 12 },
  standard: { label: "Standard", cv: 100, vigor: 25, resolve: 25 },
  elite: { label: "Elite", cv: 200, vigor: 50, resolve: 49 }
};
export const NPC_DEFAULTS = { ad: 13, wd: 13, arms: 2, power: 2, speed: 5 };
export const RATING_KEYS = ["low", "moderate", "high"];
export const RATING_LABELS = { low: "Low", moderate: "Moderate", high: "High" };
const HEALTH_X = [0.8, 1, 1.25], STEP = { health: 12, damage: 12, ad: 2, wd: 2, arms: 3, power: 3, speed: 5 };

/** Chapter 14, "Roles": a label only (its job; "Often" a hint), no numbers. */
export const NPC_ROLES = {
  striker: { label: "Striker", job: "Hits hardest and drops fast", often: "Damage High, Health Low" },
  soldier: { label: "Soldier", job: "Holds its ground and punishes an enemy that moves", often: "Health High, Defenses High, damage Low" },
  skirmisher: { label: "Skirmisher", job: "Moves in, strikes, gets out", often: "Defenses High, Health Low, Speed High" },
  artillery: { label: "Artillery", job: "Attacks from range; has an Area", often: "Damage High, Health Low, Defenses Low" },
  controller: { label: "Controller", job: "Sets conditions that land", often: "Modifiers High, damage Low" },
  leader: { label: "Leader", job: "Helps its allies", often: "All Moderate; its Actions carry its worth" }
};

const int = v => Math.trunc(Number(v)) || 0;
const half = x => Math.floor(x + 0.5 + 1e-9);   // half up (62.5 is 63)
export const rankOf = r => (NPC_RANKS[r] ? r : "standard");
/** The rank's default Health (Vigor + Resolve; a Minion 0). */
export const rankHealth = rank => { const R = NPC_RANKS[rankOf(rank)]; return R.vigor + R.resolve; };
/** Pure: the three presets of each property at a rank (Health ×0.8 / the rank's / ×1.25, rounded half up). */
export function npcPresets(rank) {
  const h = rankHealth(rank);
  return { health: rankOf(rank) === "minion" ? null : HEALTH_X.map(x => half(h * x)), damage: RATING_KEYS, ad: [12, 13, 14], wd: [12, 13, 14], arms: [1, 2, 3], power: [1, 2, 3], speed: [4, 5, 6] };
}
/** Pure: the rating a value sits on ("low" / "moderate" / "high"), or "" (a value of the GM's own). */
export function ratingOf(rank, key, value) {
  const p = npcPresets(rank)[key]; if (!p) return "";
  if (key === "damage") return RATING_KEYS.includes(value) ? value : "moderate";
  const i = p.indexOf(int(value)); return i < 0 ? "" : RATING_KEYS[i];
}
/**
 * Pure: what each property moves the computed CV by, in percent (Chapter 14, "Ratings": a step ±12% for Health and damage, ±2% a Defense point, ±3% a
 * Modifier point, ±5% a Speed point). A Health between or past the presets moves it on the same slope: 12% for each ×1.25 (a preset counts as its exact
 * step). v: { vigor, resolve, damage, ad, wd, arms, power, speed }.
 */
export function cvParts(rank, v = {}) {
  const rk = rankOf(rank), base = rankHealth(rk), h = int(v.vigor) + int(v.resolve), hr = ratingOf(rk, "health", h);
  const health = rk === "minion" || base <= 0 ? 0 : hr ? STEP.health * (RATING_KEYS.indexOf(hr) - 1) : h <= 0 ? -100 : half(STEP.health * Math.log(h / base) / Math.log(1.25));
  // v0.0.671 (the checklist on v0.0.670: "Damage buttons didnt change CV"): the actor keeps it as damageRating (v.damage was never set there)
  const dmg = STEP.damage * (RATING_KEYS.indexOf(ratingOf(rk, "damage", v.damage ?? v.damageRating)) - 1);
  const pt = (k, d) => STEP[k] * (int(v[k] ?? d) - d);
  return { health, damage: dmg, ad: pt("ad", 13), wd: pt("wd", 13), arms: pt("arms", 2), power: pt("power", 2), speed: pt("speed", 5) };
}
/** Pure: the computed CV: the rank's × (1 + the percentages), rounded to 5 (half up: 52.5 is 55), never under 0. */
export function computedCv(rank, v = {}) {
  const pct = Object.values(cvParts(rank, v)).reduce((a, b) => a + b, 0);
  return Math.max(0, half(NPC_RANKS[rankOf(rank)].cv * (1 + pct / 100) / 5) * 5);
}
/** Pure: the CV it counts for: the typed one (cvTyped above 0) or the computed one. */
export const npcCvOf = (rank, v = {}) => (int(v.cvTyped) > 0 ? int(v.cvTyped) : computedCv(rank, v));

/** Pure: the notes of numbers outside the rule's ranges (Lucas's answer 4: allowed, with a small note). */
export function rangeNotes(v = {}) {
  const out = [], at = v.attributes ?? {}, names = { body: "Body", mind: "Mind", appeal: "Appeal", instinct: "Instinct" };
  const off = Object.keys(names).filter(k => int(at[k]) < -1 || int(at[k]) > 3);
  if (off.length) out.push(`${off.map(k => names[k]).join(", ")} outside −1 to +3 (Chapter 14's range).`);
  if (v.speed != null && (int(v.speed) < 3 || int(v.speed) > 8)) out.push("Speed outside 3 to 8: a faster creature has a way of moving (a Feature).");
  return out;
}

/** Pure: a new Health total, the Vigor / Resolve split kept (Vigor's share, rounded half up). */
export function splitHealth(total, vigor, resolve) {
  const t = Math.max(0, int(total)), v = Math.max(0, int(vigor)), r = Math.max(0, int(resolve)), sum = v + r;
  const nv = sum > 0 ? half(t * v / sum) : Math.ceil(t / 2);
  return { vigor: nv, resolve: t - nv };
}
/**
 * Pure: the numbers when the rank changes (the brief's reading, kept): a Health that sits on a preset keeps its rating (Health High stays High); one of
 * the GM's own scales by the two ranks' Health; the split is kept; a Minion has none (its ticks are kept). Defenses, Modifiers and Speed don't depend on
 * the rank. Returns { vigor, resolve }.
 */
export function rankChange(from, to, v = {}) {
  const f = rankOf(from), t = rankOf(to);
  if (t === "minion") return { vigor: 0, resolve: 0 };
  const h = int(v.vigor) + int(v.resolve), R = NPC_RANKS[t];
  if (f === "minion" || h <= 0) return { vigor: R.vigor, resolve: R.resolve };
  const r = ratingOf(f, "health", h), total = r ? npcPresets(t).health[RATING_KEYS.indexOf(r)] : half(h * rankHealth(t) / rankHealth(f));
  return splitHealth(total, v.vigor, v.resolve);
}
