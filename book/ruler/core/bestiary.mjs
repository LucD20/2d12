// Chapter 14 Bestiary 3-rating math, computed CV, condition-rider margins, and Encounter Score.
// Imports Encounter Score directly from Foundry's roundrules.mjs so formulas stay identical.

import { encounterScore, scoreBand, ENCOUNTER_BANDS, MINION_TICKS } from "../../../foundry/twod12/module/roundrules.mjs";

export { encounterScore, scoreBand, ENCOUNTER_BANDS, MINION_TICKS };

/** Stage 0 base rank baselines (post-v0.0.542 Health x1.1 / dmg x0.9 and v0.0.585 3-tick Minions).
 *  Chapter 14: every rank has Armor and Ward Defense 13 and Arms and Power +2; "a rank never moves its Defenses or its Modifiers". */
export const RANKS = {
  minion:   { label: "Minion",   cv: 30,  ap: 3, hp: null, ticks: MINION_TICKS, dmgPerFight: 7,  dmgPerTurn: 7,   def: 13, mod: 2 },
  grunt:    { label: "Grunt",    cv: 50,  ap: 3, hp: 24,   ticks: null,         dmgPerFight: 21, dmgPerTurn: 8.5, def: 13, mod: 2 },
  standard: { label: "Standard", cv: 100, ap: 4, hp: 50,   ticks: null,         dmgPerFight: 42, dmgPerTurn: 17,  def: 13, mod: 2 },
  elite:    { label: "Elite",    cv: 200, ap: 4, hp: 99,   ticks: null,         dmgPerFight: 85, dmgPerTurn: 17,  def: 13, mod: 2 }
};

/** Chapter 14 three-step ratings (Low / Moderate / High). */
export const RATING_STEP = { low: -1, moderate: 0, mod: 0, high: 1 };
export const RATING_MULT = { low: 0.8, moderate: 1.0, mod: 1.0, high: 1.25 };

/** Chapter 14 Ratings table: the CV percentage of one step of each property. The steps' percentages are added up (not multiplied). */
export const CV_STEP_PCT = { hp: 12, dmg: 12, ad: 2, wd: 2, arms: 3, power: 3, speed: 5 };

/** Speed steps (Chapter 14): Low 4, Moderate 5, High 6; a number counts a step a point from 5 (Speed is 3 to 8). */
const speedSteps = sp => {
  if (sp === null || sp === undefined || sp === "") return 0;
  if (Number.isFinite(Number(sp))) return Math.max(3, Math.min(8, Math.trunc(Number(sp)))) - 5;
  return RATING_STEP[String(sp).toLowerCase()] ?? 0;
};

/** Chapter 14 six roles (label + tactical job hint, no stat presets). */
export const ROLES = {
  striker:    "High single-target pressure; punishes exposed or Bloodied targets.",
  soldier:    "Holds the line, protects allies, and punishes movement.",
  skirmisher: "Mobile flanker; shifts position and picks off isolated targets.",
  artillery:  "Ranged or Area damage from cover; fragile if engaged.",
  controller: "Shapes space with zones, Forced Movement, and debuff riders.",
  leader:     "Grants Boons, Guard, AP, or positioning to allies."
};

/**
 * Chapter 14 condition-rider damage-equivalent margins (on 1 PC, before multiplying by hit chance).
 * Written as a designer margin, not a hard target.
 */
export const RIDER_MARGINS = {
  vulnerable1: 3,
  hindered: 1.5,
  grabbed: 6,
  prone: 4,
  immobilized: 2.5,
  staggered: 1,
  halfBlinded: 1,
  taunted: 1,
  lingering1d10: 9,
  dazed: 3,     // per point
  slowed: 3     // per point
};

/** Chapter 14 party Health share bands (designer metric for playtest calibration). */
export const HEALTH_SHARE_BANDS = [
  { max: 0.25, label: "Easy" },
  { max: 0.45, label: "Normal" },
  { max: 0.55, label: "Hard" },
  { max: Infinity, label: "Deadly" }
];

const normRating = r => {
  const k = String(r ?? "moderate").toLowerCase();
  return k in RATING_STEP ? k : "moderate";
};

const round5 = n => Math.round(n / 5) * 5;

/**
 * Compute Stage 0 NPC stats and Chapter 14 CV from rank + 3-step ratings + optional extra abilities.
 * Supports independent AD/WD or Arms/Power ratings (`ad`, `wd`, `arms`, `power`) or paired `def` / `mod`.
 * Extra abilities: 1 Reaction and 1 Feature at rank size are free; extras scale CV by sqrt(1 + X/D) or sqrt(1 + Y/H).
 */
export function buildNpc({
  rank = "standard",
  hp = "moderate",
  dmg = "moderate",
  def = "moderate",
  ad = null,
  wd = null,
  mod = "moderate",
  arms = null,
  power = null,
  speed = null,
  extraDmg = 0,
  extraHp = 0,
  rwLines = []
} = {}) {
  const rkKey = String(rank).toLowerCase();
  const base = RANKS[rkKey];
  if (!base) throw new Error(`Unknown rank "${rank}" (expected: ${Object.keys(RANKS).join(", ")})`);

  const rHp = normRating(hp);
  const rDmg = normRating(dmg);
  const rAd = normRating(ad ?? def);
  const rWd = normRating(wd ?? def);
  const rArms = normRating(arms ?? mod);
  const rPower = normRating(power ?? mod);

  const hpStep = RATING_STEP[rHp];
  const dmgStep = RATING_STEP[rDmg];
  const spSteps = speedSteps(speed);

  const computedHp = base.hp === null ? null : Math.round(base.hp * RATING_MULT[rHp]);
  const computedDmgTurn = Math.round(base.dmgPerTurn * RATING_MULT[rDmg] * 10) / 10;
  const computedDmgFight = Math.round(base.dmgPerFight * RATING_MULT[rDmg] * 10) / 10;

  // Minions take every rating but Health (they have ticks).
  const pct = (base.hp === null ? 0 : hpStep * CV_STEP_PCT.hp) + dmgStep * CV_STEP_PCT.dmg
    + RATING_STEP[rAd] * CV_STEP_PCT.ad + RATING_STEP[rWd] * CV_STEP_PCT.wd
    + RATING_STEP[rArms] * CV_STEP_PCT.arms + RATING_STEP[rPower] * CV_STEP_PCT.power
    + spSteps * CV_STEP_PCT.speed;
  let rawCv = base.cv * (1 + pct / 100);

  // Extras: sqrt(1 + X / D) and sqrt(1 + Y / H)
  const xDmg = Math.max(0, Number(extraDmg) || 0);
  const yHp = Math.max(0, Number(extraHp) || 0);
  if (xDmg > 0 && computedDmgFight > 0) rawCv *= Math.sqrt(1 + xDmg / computedDmgFight);
  if (yHp > 0 && (computedHp ?? 0) > 0) rawCv *= Math.sqrt(1 + yHp / computedHp);

  // Optional R/W matchup adjustment (Chapter 14: N * (H / 7) * share; Immunity = Resist 7)
  let rwExtraHp = 0;
  for (const line of rwLines ?? []) {
    const val = line.kind === "immune" ? 7 : line.kind === "weak" ? -(Number(line.value) || 0) : (Number(line.value) || 0);
    const share = Math.max(0, Math.min(1, Number(line.share) || 0));
    rwExtraHp += val * ((computedHp ?? 15) / 7) * share;
  }
  const cvWithRw = rwExtraHp !== 0 && (computedHp ?? 0) > 0
    ? round5(rawCv * Math.sqrt(Math.max(0.25, 1 + rwExtraHp / computedHp)))
    : round5(rawCv);

  return {
    rank: base.label,
    ap: base.ap,
    hp: computedHp,
    ticks: base.ticks,
    ad: base.def + RATING_STEP[rAd],
    wd: base.def + RATING_STEP[rWd],
    arms: base.mod + RATING_STEP[rArms],
    power: base.mod + RATING_STEP[rPower],
    speed: 5 + spSteps,
    dmgPerTurn: computedDmgTurn,
    dmgPerFight: computedDmgFight,
    rawCv: Math.round(rawCv * 10) / 10,
    cv: round5(rawCv),
    cvWithRw
  };
}

/** Price a condition rider margin (damage equivalent on 1 PC) given its landing chance. */
export function riderValue(conditionKey, { chance = 0.65, points = 1 } = {}) {
  const base = RIDER_MARGINS[conditionKey] ?? 0;
  const scaled = (conditionKey === "dazed" || conditionKey === "slowed") ? base * Math.max(1, Number(points) || 1) : base;
  return Math.round(scaled * Math.max(0, Math.min(1, Number(chance) || 0)) * 100) / 100;
}

/** Area Action target multiplier (Chapter 14: priced as 2 targets; 3+ targets deal ~2/3 each). */
export const areaTargetMultiplier = expectedTargets => {
  const n = Math.max(1, Number(expectedTargets) || 1);
  return n >= 3 ? (n * 2) / 3 : n;
};

/** Evaluate an encounter lineup (array of enemy CVs + PC count) using Foundry's exact Encounter Score. */
export function evaluateEncounter(cvs = [], nPcs = 4) {
  const r = encounterScore(cvs, nPcs);
  const score = r?.score ?? 0;
  const totalCv = (cvs ?? []).reduce((s, v) => s + (Number(v && typeof v === "object" ? v.cv : v) || 0), 0);
  // Rough expected % party Health taken calibrated to Chapter 14 bands (Normal ~38 -> ~38% Health)
  const estHealthShare = Math.min(1, Math.round((score / 100) * 100) / 100);
  return {
    nPcs,
    enemyCount: cvs.length,
    totalCv,
    cvPerPc: nPcs > 0 ? Math.round((totalCv / nPcs) * 10) / 10 : 0,
    score,
    rawScore: r?.raw ?? score,
    band: r?.band ?? scoreBand(score)?.band ?? "Unknown",
    estHealthShare
  };
}
