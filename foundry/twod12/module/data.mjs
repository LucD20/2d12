import { boxesOf, leftOf, statesOf, gritSplit, EXHAUSTED_RESOLVE } from "./healthboxes.mjs";   // the trial of 2026-12-31: Vigor, Grit, Resolve
import { statesAuto, handStates } from "./autolevel.mjs";   // v0.1.52
import { areaWords } from "./linearea.mjs";
import { TWOD12, migrateTags, stageOf, stageMod, rallyPointsOf } from "./config.mjs";
import { classModifiers, classTrack } from "./modifiers.mjs";

import { applySpeedMods } from "./speedmods.mjs";
import { effectRules } from "./rulequery.mjs";   // v0.0.881: a card's Exhausted, by its rule
import { applyAttrDeltas, attrMods } from "./attrmods.mjs";   // E2: Riled, Winded
import { needChoices } from "./senseneeds.mjs";   // v0.0.682: a sense's needs, one list
import { rankAp, rankReactionAp } from "./npcbudget.mjs";
import { NPC_RANKS, NPC_ROLES, RATING_LABELS, rankOf, cvParts, computedCv, npcCvOf } from "./npcnumbers.mjs";
import { MINION_TICKS, minionState } from "./roundrules.mjs";   // the Bestiary's rebuild (2026-11-25): a Minion's ticks   // v0.0.407: the Bestiary's Stage 0 numbers
const { SchemaField, NumberField, StringField, BooleanField, ArrayField, SetField, HTMLField, ObjectField } = foundry.data.fields;
const AnyField = foundry.data.fields.AnyField ?? ObjectField;   // v0.0.783: a `when` term is a string or an object (V14 has AnyField; a test stub may not)
const int = (initial = 0, min = 0) => new NumberField({ required: true, nullable: false, integer: true, initial, min });
const sint = (initial = 0) => new NumberField({ required: true, nullable: false, integer: true, initial });
const str = (initial = "") => new StringField({ required: true, blank: true, initial });
const choice = (choices, initial = "") => new StringField({ required: true, blank: true, initial, choices });
const bool = (initial = false) => new BooleanField({ initial });
const traitsField = choices => new SetField(new StringField({ required: true, blank: false, choices }));
const keySet = choices => new SetField(new StringField({ required: true, blank: false, choices }));
const attrSet = () => new SetField(new StringField({ required: true, blank: false, choices: TWOD12.attributes }));
/** Unified Details rules host fields: canonical rules[], stored flag, and auto-built hover text (v0.0.605, Pack 1). */
const rulesFields = () => ({ rules: new ArrayField(new ObjectField()), autoHover: str() });

/** v0.0.881 (Lucas, 2026-12-19: Exhausted "Condition for everyone"): the Exhausted value that applies: the highest of the Sleep counter
 *  (system.exhausted, a PC's) and the Exhausted Conditions a card gave (each with its own value and duration; book, Chapter 8: only the highest applies). */
export function exhaustedNowOf(actor, counter = 0) {
  let n = Math.max(0, Math.trunc(Number(counter)) || 0);
  for (const e of actor?.effects ?? []) {
    // the Condition's rule (coreBehavior exhaustedSleep), not its status (t498); the Sleep counter (sleep.mjs) is system.exhausted
    if (e.disabled || e.flags?.twod12?.counter === "exhausted" || !effectRules(e).some(r => r.ruleType === "coreBehavior" && r.behavior === "exhaustedSleep")) continue;
    n = Math.max(n, Math.trunc(Number(e.flags?.twod12?.value)) || 1);
  }
  return n;
}
export class CharacterData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      level: int(1, 0),
      damage: new SchemaField({ bodyLethal: int(), bodyNonlethal: int(), mindLethal: int(), mindNonlethal: int() }),
      firstOut: str(""),   // which of Vigor ("B") and Resolve ("M") ran out first, "T" both at once (healthboxes.mjs firstOut): the Dominant Damage
      bodyWounds: int(), mindWounds: int(), rallyUsed: int(),
      health: new SchemaField({ value: int(), max: int() }),
      notes: new HTMLField(), appearance: new HTMLField(), background: new HTMLField(), gmNotes: new HTMLField(),   // the Notes tab (gmNotes: only the GM sees them)
      size: int(3, 1), exhausted: int(0, 0),
      coins: int(0, 0),   // the money it carries (v0.0.133: the Items tab's Gear line)
      // Defenses (v0.0.800; book, Chapter 2): AD = 11 + Defense points in it + items + bonuses; WD = 12 + Defense points in it + Ward value + bonuses.
      // An NPC types both Defenses instead (NpcData armorDef, wardDef). defensePlaces: where each Defense point went, by the level that gave it
      // ({ "1": ["ad", "wd", "vigor"], "4": [...], "12": [...] }; a point not placed counts in Armor Defense).
      defensePlaces: new ObjectField(),
      armor: choice(Object.fromEntries(Object.entries(TWOD12.armors).map(([k, v]) => [k, v.label])), "unarmored"), ward: int(0, 0),
      guard: int(0, 0),   // v0.0.181: Guard N (book, Chapter 4): takes damage before the Health, the higher value kept, 0 at the end of the encounter (guard.mjs)
      // v0.0.655 (the sheets pass, Assess; book, Chapter 11): the points in each skill (0 to +4); the Skills tab edits them (later in the pass)
      skills: new SchemaField(Object.fromEntries(Object.keys(TWOD12.skills).map(k => [k, int(0, 0)]))),
      // v0.0.662 (the Skills tab; book, Chapter 11, Knowledge): Knowledge starts at +2, one number for two written subjects
      knowledge: new SchemaField({ value: int(2, 0), subjects: new ArrayField(new StringField({ initial: "", blank: true })) }),
      dmgMods: str(""),   // v0.0.283 (pack chat-cards): "Resist 5 Fire, Weak 2 Holy, Immune Cold" (book, Chapter 1), read by the damage message
        // v0.0.254 (cards 4, Shield of Faith): the next damage this creature takes is reduced by this much, then it is 0
      surge: int(0, 0),   // v0.0.604 (the book, Chapter 10, a trial): what spells spend: the Escalation at the start, +1 a round after the first, +1 a raise; 0 at the end (escalation.mjs)
      // v0.0.898 (book, Chapter 10, Ranks): Path (8) and School (6) ranks (0 = unopened, 1..6)
      magic: new SchemaField({
        paths: new SchemaField(Object.fromEntries(Object.keys(TWOD12.paths).map(k => [k, int(0, 0)]))),
        schools: new SchemaField(Object.fromEntries(Object.keys(TWOD12.schools).map(k => [k, int(0, 0)])))
      }),
      escalation: int(1, 0),   // v0.0.243 (pack R): a level, never spent (1 to 6 since v0.0.407): 1 + the party's Momentum at the start of an encounter, +1 a round, +1 on a Critical and on the class hook once an encounter (escalation.mjs)
      // v0.0.243 (pack R; book, Health Pool): the class's high Health value goes to Vigor or to Resolve (the player's choice, Vigor by default); a folk that lets
      // the player choose the side of its bigger bonus (Human +3 / +2) puts it with the high value unless folkHigh says a side.
      healthHigh: choice({ vigor: "Vigor", resolve: "Resolve" }, "vigor"), folkHigh: choice({ "": "With the high value", vigor: "Vigor", resolve: "Resolve" }, ""), mainHand: choice({ right: "Right", left: "Left" }, "right"),   // v0.0.664 (Chapter 5 step 4; the creation window): which hand is the main hand
      tags: new SetField(new StringField({ required: true, blank: false })),   // Tags of the creature (a selection: the list is the world setting "Tags"); other rules refer to them
      // Senses beyond Sight and Hearing (see Senses): Sight Senses as switches, and other senses with a range and a condition.
      senses: new SchemaField({
        dimlight: bool(), darksight: bool(), noHeat: bool(), hearing: int(10, 0),   // Hearing range in squares (0: deaf)
        list: new ArrayField(new SchemaField({ name: str(), range: int(6, 0), gives: choice({ clear: "Clear", obscured: "Obscured", hidden: "Hidden" }, "clear"), needs: choice(needChoices(), "none") }))
      })
    };
  }

  static migrateData(source) {
    if (typeof source?.tags === "string") source.tags = migrateTags(source.tags);   // v0.0.105 stored text
    return super.migrateData(source);
  }

  prepareDerivedData() {
    const items = this.parent?.items ?? [];
    const folk = items.find(i => i.type === "folk");
    const cls = items.find(i => i.type === "class");
    const a = { body: 0, mind: 0, appeal: 0, instinct: 0 };
    if (folk) {
      for (const k of Object.keys(a)) a[k] += folk.system.attributes[k] ?? 0;
      if (folk.system.pickTwo) for (const k of folk.system.chosen) if (k in a) a[k] += 1;
    }
    if (cls) for (const k of (cls.system.chosenAttrs?.length ? cls.system.chosenAttrs : [cls.system.chosenA, cls.system.chosenB])) if (k in a) a[k] += 1;
    this.attributesBase = a; this.attributes = applyAttrDeltas(a, attrMods(this.parent));   // E2: Riled, Winded lower them for everything they set
    this.folkName = folk?.name ?? "None";
    this.className = cls?.name ?? "None";
    this.speed = (folk?.system.speed ?? 0) + (cls?.system.speedMod ?? 0);
    this.reach = folk?.system.reach ?? 1;
    this.size = folk?.system.size ?? 3;
    this.steadiness = Math.max(0, Number(folk?.system.steadiness) || 0);   // Features, Talents and effects that add to it: later
    this.exhaustedNow = exhaustedNowOf(this.parent, this.exhausted);   // v0.0.881: the counter or a card's Exhausted, the highest
    this.moveSpeed = applySpeedMods(this.parent, this.speed, { minus: this.exhaustedNow });   // Exhausted: Speed - value, minimum 1, before halving (v0.0.431)
    this.wounds = this.bodyWounds + this.mindWounds;

    const lv = this.level;
    this.stage = stageOf(lv);
    // v0.0.243 (pack R; book, Chapter 4): the Health line: the class's high and low values (the player assigns them: healthHigh), the folk's Vigor and
    // Resolve bonuses, the class's Stage steps, a floor of a third; the Attributes are out. A class from before pack R (no high value, a multiplier)
    // keeps the old formula until it is updated from the compendium.
    const csys = cls?.system, ssys = folk?.system;
    // v0.0.800 (book, Chapter 5, Defense Points): the class's points and the Stages', each in Armor Defense, Ward Defense, Vigor or Resolve
    this.defensePts = defensePointsOf({ classPoints: csys?.defensePoints ?? 0, level: lv, places: this.defensePlaces });
    this.healthPerPoint = TWOD12.healthPerDefensePoint?.[this.stage] ?? 4;
    const hl = healthLine({ high: csys?.healthHigh ?? 0, low: csys?.healthLow ?? 0, steps: { high1: csys?.stepHigh1 ?? 0, low1: csys?.stepLow1 ?? 0, high2: csys?.stepHigh2 ?? 0, low2: csys?.stepLow2 ?? 0, high3: csys?.stepHigh3 ?? 0, low3: csys?.stepLow3 ?? 0 },
      stage: this.stage, highSide: this.healthHigh === "resolve" ? "resolve" : "vigor", bonus: { v: ssys?.vigor ?? 0, r: ssys?.resolve ?? 0, pick: !!ssys?.pickHealth, side: this.folkHigh || "" },
      extra: { v: this.defensePts.vigor * this.healthPerPoint, r: this.defensePts.resolve * this.healthPerPoint } });
    let mdtFull;
    const oldClass = !!csys && !(Number(csys.healthHigh) > 0 || Number(csys.healthLow) > 0) && (Number(csys.bodyMult) > 0 || Number(csys.mindMult) > 0);
    if (!oldClass) { this.bdt = hl.vigor; mdtFull = hl.resolve; this.healthLine = hl; }
    else {
      // v0.0.181 (book before pack R): each threshold x (Level + 17) / 16, rounded up.
      const thr = (at, mult, sp) => Math.max(0, Math.ceil(((at + 2) * mult + sp) * ((Number(lv) || 0) + 17) / 16 - 1e-9));
      this.bdt = thr(a.body, csys.bodyMult ?? 0, ssys?.vigor ?? 0); mdtFull = thr(a.mind, csys.mindMult ?? 0, ssys?.resolve ?? 0);
      this.healthLine = { ...hl, vigor: this.bdt, resolve: mdtFull, pool: this.bdt + mdtFull, old: true };
    }
    // the trial (2026-12-31; book, Chapter 4, Health Pool): a third of each, rounded down, moves into Grit, the last step
    this.healthFull = { vigor: this.bdt, resolve: mdtFull };
    { const b = gritSplit(this.bdt, mdtFull); this.bdt = b.vigor; this.grit = b.grit; this.mdtFull = b.resolve; }
    this.mdt = Math.max(0, this.mdtFull - EXHAUSTED_RESOLVE * (this.exhaustedNow ?? 0));
    deriveHealth(this);

    this.rallyHeal = Math.ceil((this.bdt + this.mdtFull + this.grit) / 3);   // Rally Points use the Health Pool before Exhausted lowers Resolve; v0.0.583 (Lucas, 2026-11-30): a third (was a quarter)
    // v0.0.243 (pack R; book, Rally Points): the class's Rally value + 1 / 2 / 3 / 4 by Stage (v0.0.407: Stages 0 to 3).
    this.rallyMax = rallyPointsOf(csys?.rallyMod ?? 0, lv);
    this.rallyLeft = Math.max(0, this.rallyMax - this.rallyUsed);
    this.apPerTurn = TWOD12.apPerTurn;

    const cs = cls?.system;
    if (cs && (Number(cs.modHigh) > 0 || Number(cs.modLow) > 0)) {
      // v0.0.305 (pack MOD; book, Chapter 5): the class's two values, in the order the class fixes or the player chose, + the Stage steps (modifiers.mjs classTrack).
      const t = classTrack({ high: cs.modHigh, low: cs.modLow, order: cs.modOrder, lead: cs.modPriority === "power" ? "power" : "weapon", stage1: cs.modStage2, stage: this.stage, cap: TWOD12.modCap });
      this.modSource = "class"; this.modWeaponFirst = t.weaponFirst;
      this.weaponAttribute = ""; this.weaponAttrValue = 0; this.weaponMod = t.weapon;
      this.powerAttribute = ""; this.powerAttrValue = 0; this.powerMod = t.power;
      this.signatureAttribute = ""; this.signatureAttrValue = 0; this.signatureMod = t.signature; this.signatureFrom = t.from;
      this.modConflict = false;
      deriveDefenses(this, this.defensePts);
      this.magicAttribute = ""; this.magicAttrValue = 0; this.magicMod = this.powerMod;
      deriveSpeed(this);
      return;
    }
    // Before pack MOD (a class copy not yet updated from the compendium): the higher of the class's two Attributes each, never the same one (modifiers.mjs).
    // A class from before v0.0.117 that has no lists keeps the Attribute that was picked for it.
    this.modSource = cs ? "attrs" : "";
    const wKeys = cs ? ([...(cs.weaponAttrs ?? [])].length ? [...cs.weaponAttrs] : [cs.chosenWeapon].filter(Boolean)) : [];
    const pKeys = cs ? ([...(cs.magicAttrs ?? [])].length ? [...cs.magicAttrs] : [cs.chosenMagic].filter(Boolean)) : [];
    const cm = classModifiers(a, wKeys, pKeys, cs?.modPriority === "power" ? "power" : "weapon");
    // v0.0.243 (book, Chapter 5, pack R): the Stage step to both, +1 at Stage 3 (level 12 since v0.0.407), never above +4; the Signature Modifier follows the higher one.
    cm.weapon.mod = stageMod(cm.weapon.mod, lv); cm.power.mod = stageMod(cm.power.mod, lv);
    cm.signature.mod = cm.signature.from === "power" ? cm.power.mod : cm.weapon.mod;
    this.weaponAttribute = cm.weapon.key; this.weaponAttrValue = cm.weapon.value; this.weaponMod = cm.weapon.mod;
    this.powerAttribute = cm.power.key; this.powerAttrValue = cm.power.value; this.powerMod = cm.power.mod;
    this.signatureAttribute = cm.signature.key; this.signatureAttrValue = cm.signature.value; this.signatureMod = cm.signature.mod; this.signatureFrom = cm.signature.from;
    this.modConflict = cm.conflict;
    // v0.0.800: the Defenses from the Defense points (deriveDefenses).
    deriveDefenses(this, this.defensePts);
    this.magicAttribute = this.powerAttribute; this.magicAttrValue = this.powerAttrValue; this.magicMod = this.powerMod;   // the old names (Magic is Power now)
    deriveSpeed(this);
  }
}

/**
 * The Speed after the creature's effects (v0.1.3: last, since a Speed rule's formula can read the Modifiers), and the reductions it counts.
 * the core rework batch 2 (book, Chapter 4, Bloodied): Speed −2 (minimum 1, with Exhausted's, before halving); Steadiness −1 (it can go below 0: defense.mjs steadinessOf)
 * v0.0.535 (Lucas, 2026-11-27): the Speed −2 moved from Bloodied to Strained (minimum 1); Bloodied keeps its Steadiness −1 and opens its space (roundrules.mjs creatureWay)
 * v0.0.886 (Lucas, 2026-12-19: "lets just change the strained to -1"): Speed −1
 * v0.0.881: Exhausted for every creature.
 */
function deriveSpeed(m) {
  m.speedMinus = (m.exhaustedNow ?? 0) + (m.strained ? 1 : 0);   // v0.0.772 (P2): kept for the Speed of one use (speedmods.mjs speedFor)
  m.moveSpeed = applySpeedMods(m.parent, m.speed, { minus: m.speedMinus });
}

/** v0.0.800 (book, Chapter 5, Defense Points): the places a Defense point can go. */
export const DEFENSE_PLACES = ["ad", "wd", "vigor", "resolve"];
/**
 * v0.0.800 (book, Chapter 5, Defense Points): a PC's Defense points at its level: the class's at level 1, TWOD12.defensePointGains at Stages 1 and 3.
 * places: { level: [place per point] } (the actor's defensePlaces); a point not placed counts in Armor Defense. Pure (the tests load it).
 * Returns { ad, wd, vigor, resolve, total, slots: [{ level, i, k }] }.
 */
export function defensePointsOf({ classPoints = 0, level = 1, places = {} } = {}) {
  const gains = { 1: Math.max(0, Math.trunc(Number(classPoints)) || 0), ...(TWOD12.defensePointGains ?? {}) }, lv = Math.trunc(Number(level)) || 1;
  const out = { ad: 0, wd: 0, vigor: 0, resolve: 0, total: 0, slots: [] };
  for (const [l, n] of Object.entries(gains).map(([l, n]) => [Number(l), n]).sort((a, b) => a[0] - b[0])) {
    if (l > lv) continue;
    const list = Array.isArray(places?.[l]) ? places[l] : [];
    for (let i = 0; i < n; i++) { const k = DEFENSE_PLACES.includes(list[i]) ? list[i] : "ad"; out[k]++; out.total++; out.slots.push({ level: l, i, k }); }
  }
  return out;
}

/**
 * Armor and Ward: their values and DCs.
 * v0.0.800 (book, Chapter 2, Defenses): a PC's Armor Defense is 11 + its Defense points in it + a worn armor's bonus (no armor: the -2 rule); its Ward
 * Defense 12 + its Defense points in it + Ward value (the Power Modifier no longer adds). An NPC uses the typed Defenses of its stat block.
 */
export function deriveDefenses(m, pts = null) {   // exported for the tests (t135)
  const npc = m.parent?.type === "npc", B = TWOD12.defenseBase;
  const worn = npc ? null : ((m.parent?.itemTypes?.armor ?? []).find(i => i.system.worn) ?? null);   // an NPC's items are loot: its Defenses are its stat block's
  const key = worn ? worn.system.category : (npc ? m.armor : "unarmored");
  const a = TWOD12.armors[key] ?? TWOD12.armors.unarmored;
  m.armorKey = key; m.armorLabel = worn ? worn.name : a.label; m.armorItemId = worn?.id ?? "";
  const sgn = n => `${n >= 0 ? "+" : "\u2212"} ${Math.abs(n)}`;
  if (npc) {
    // The Bestiary: an NPC's Armor Defense and Ward Defense are typed values (a rating of its role's Defense table), never below 11.
    m.armorDC = Number(m.armorDef) || 0; m.wardDC = Number(m.wardDef) || 0;   // (the tables never give less than 11; a Custom number is taken as typed)
    m.armorValue = m.armorDC - B; m.wardValue = m.wardDC - B;
    m.armorParts = [`${m.armorDC}`]; m.wardParts = [`${m.wardDC}`];
  } else {
    const adPts = Math.max(0, Number(pts?.ad) || 0), wdPts = Math.max(0, Number(pts?.wd) || 0), W = TWOD12.wardBase ?? 12;
    const adBase = B + adPts;
    const wornBonus = worn ? Number(worn.system.bonus) || 0 : 0;
    m.armorBase = adBase;
    m.armorValue = adPts + wornBonus;
    m.armorDC = adBase + wornBonus;
    m.wardValue = Math.max(0, (Number(m.ward) || 0) + (worn ? Number(worn.system.ward) || 0 : 0));
    m.wardDC = W + wdPts + m.wardValue;
    m.armorParts = [`${B}`, ...(adPts ? [`${sgn(adPts)} (Defense points)`] : []), ...(wornBonus ? [`${sgn(wornBonus)} (${m.armorLabel})`] : [])];
    m.wardParts = [`${W}`, ...(wdPts ? [`${sgn(wdPts)} (Defense points)`] : []), ...(m.wardValue ? [`${sgn(m.wardValue)} (Ward value)`] : [])];
  }
  // The DCs of the Saves this creature makes others roll (Saves in the rules): 11 + the Weapon, Power or Signature Modifier,
  // or 11 + the Attribute (the core rework A7: the Attribute DC; was 11 + half the Attribute, rounded up, + 1). Cards write them as @Save[body|dc:@weapon.dc].
  const at = m.attributes ?? {};
  m.saveDC = { weapon: 11 + (Number(m.weaponMod) || 0), power: 11 + (Number(m.powerMod) || 0), signature: 11 + (Number(m.signatureMod) || 0),
    body: 11 + (Number(at.body) || 0), mind: 11 + (Number(at.mind) || 0), appeal: 11 + (Number(at.appeal) || 0), instinct: 11 + (Number(at.instinct) || 0) };
}

/**
 * v0.0.243 (pack R; book, Chapter 4, Health Pool): the Health line. The class gives a high and a low value; the player puts the high one on Vigor or
 * Resolve (highSide); each grows by the class's step for its value at Stages 2 and 3; the folk adds its bonus on each side (a folk with pick
 * lets the player put the bigger bonus on a side: with the high value unless side says one); neither threshold may be under a third of the pool
 * (rounded up): points move from the other one. Pure (the tests load it). Returns { vigor, resolve, pool, moved, highSide, bonusHighSide, parts }.
 */
export function healthLine({ high = 0, low = 0, steps = {}, stage = 0, highSide = "vigor", bonus = {}, extra = {} } = {}) {   // v0.0.800: extra = the Defense points in Health { v, r }, before the floor
  // v0.0.407 (Stage 0 in Foundry; book, Chapter 5): Stages 0 to 3; the class's steps at Stages 1, 2 and 3, each added to the ones before
  const n = v => Math.max(0, Math.trunc(Number(v)) || 0), st = Math.min(3, Math.max(0, Math.trunc(Number(stage)) || 0));
  let hi = n(high), lo = n(low);
  if (st >= 1) { hi += n(steps.high1); lo += n(steps.low1); }
  if (st >= 2) { hi += n(steps.high2); lo += n(steps.low2); }
  if (st >= 3) { hi += n(steps.high3); lo += n(steps.low3); }
  const hv = highSide === "resolve" ? "resolve" : "vigor";
  let bv = Math.trunc(Number(bonus.v)) || 0, br = Math.trunc(Number(bonus.r)) || 0;
  // A folk whose bigger bonus is the player's choice (Human +3 / +2): the typed Vigor bonus is the bigger one; its side follows the high value or the choice.
  let bonusHighSide = "";
  if (bonus.pick) {
    const big = Math.max(bv, br), small = Math.min(bv, br);
    bonusHighSide = bonus.side === "vigor" || bonus.side === "resolve" ? bonus.side : hv;
    bv = bonusHighSide === "vigor" ? big : small; br = bonusHighSide === "vigor" ? small : big;
  }
  const xv = Math.max(0, Math.trunc(Number(extra.v)) || 0), xr = Math.max(0, Math.trunc(Number(extra.r)) || 0);
  let vigor = (hv === "vigor" ? hi : lo) + bv + xv, resolve = (hv === "vigor" ? lo : hi) + br + xr;
  const pool = vigor + resolve, floor = Math.ceil(pool / 3 - 1e-9);
  let moved = 0;
  if (pool > 0 && vigor < floor) { moved = Math.min(floor - vigor, resolve); vigor += moved; resolve -= moved; }
  else if (pool > 0 && resolve < floor) { moved = Math.min(floor - resolve, vigor); resolve += moved; vigor -= moved; }
  return { vigor, resolve, pool, moved, highSide: hv, bonusHighSide, floor: pool > 0 ? floor : 0, classVigor: hv === "vigor" ? hi : lo, classResolve: hv === "vigor" ? lo : hi, bonusVigor: bv, bonusResolve: br, pointVigor: xv, pointResolve: xr };
}

/** Health Pool values derived from the thresholds (bdt, mdt) and the recorded damage. Shared by characters and NPCs. */
/** v0.1.52: with "Bloodied, Strained and Down" off, the three are what the creature's statuses say; the damage no longer makes them. */
function byHandStates(m) {
  const st = handStates(m.parent?.effects, { full: m.pool > 0 && m.totalDamage >= m.pool });
  m.handStates = true; m.bloodied = st.bloodied; m.strained = st.strained; m.atZero = st.down;
}
function deriveHealth(m) {
  const d = m.damage;
  m.grit = m.isMinion ? 0 : Math.max(0, Number(m.grit) || 0);
  m.pool = m.bdt + m.mdt + m.grit;
  m.bodyDamage = d.bodyLethal + d.bodyNonlethal;
  m.mindDamage = d.mindLethal + d.mindNonlethal;
  m.lethal = d.bodyLethal + d.mindLethal;
  m.nonlethal = d.bodyNonlethal + d.mindNonlethal;
  m.totalDamage = m.lethal + m.nonlethal;
  const box = boxesOf(m), left = leftOf(box, d), st0 = statesOf(box, m.bodyDamage, m.mindDamage);
  m.vigorLeft = left.v; m.resolveLeft = left.r; m.gritLeft = left.g;
  m.hpLeft = m.pool - m.totalDamage;
  m.health = { value: Math.max(0, m.hpLeft), max: m.pool };
  m.bloodied = st0.bloodied; m.strained = st0.strained; m.atZero = st0.down;   // Vigor at 0, Resolve at 0, all three at 0
  if (!statesAuto()) byHandStates(m);   // v0.1.52
  // the Dominant Damage: which of the two ran out first (states.mjs keeps it as it happens); without a record (a Minion), the higher damage
  m.dominant = !m.isMinion && m.firstOut ? { B: "Body", M: "Mind" }[m.firstOut] ?? "Tie" : m.bodyDamage > m.mindDamage ? "Body" : (m.mindDamage > m.bodyDamage ? "Mind" : "Tie");
  let st = "";
  if (m.atZero) {
    if (m.nonlethal >= m.pool / 2) st = "Unconscious (Nonlethal 50%+)";
    else if (m.nonlethal > 0) st = "Choose: Unconscious or Desperate";
    else if (m.dominant === "Body") st = "Dying";
    else if (m.dominant === "Mind") st = "Shattered";
    else st = "Tie: the creature going down chooses Dying or Shattered";
  }
  m.zeroState = st;
}

// v0.0.665 (the NPC Builder remade): npcBuild, npcLead, npcModRatings and npcModValue (an NPC's numbers from the old ratings tables) are gone: its
// numbers are typed (NpcData; npcnumbers.mjs). The SIM keeps its frozen copy (archive/ruler-old/sim-2026-12/sim/tables.mjs).

export class NpcData extends CharacterData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      attributes: new SchemaField({ body: sint(), mind: sint(), appeal: sint(), instinct: sint() }),
      // v0.0.665 (the sheets pass, item 5: the NPC Builder remade; book, Chapter 14): every number typed. "role" is the rank (the key kept); npcRole a
      // label only (Chapter 14, Roles: npcnumbers.mjs NPC_ROLES). Vigor and Resolve any split (no floor); Arms and Power its Modifiers; damageRating
      // counts for the CV only (no dice: Lucas's answer 2); cvTyped: a CV the GM typed (0: computed, npcnumbers.mjs computedCv).
      role: choice(Object.fromEntries(Object.entries(NPC_RANKS).map(([k, v]) => [k, v.label])), "standard"),
      npcRole: choice({ "": "None", ...Object.fromEntries(Object.entries(NPC_ROLES).map(([k, v]) => [k, v.label])) }, ""),
      vigor: int(25, 0), resolve: int(25, 0), armorDef: sint(13), wardDef: sint(13), arms: sint(2), power: sint(2), speed: int(5, 0),
      damageRating: choice(RATING_LABELS, "moderate"), cvTyped: int(0, 0),
      // the Bestiary's rebuild (2026-11-25; book, Bestiary, Ticks): a Minion has ticks instead of Health (a typed number, 3 by default since v0.0.585); its damage
      // record holds the ticks it lost (one point each, in the pool and kind of the damage that removed it: roundrules.mjs tickBuckets); tickBy: the
      // pools of the damage that left it at 1 tick ("B", "M", "BM"), so it counts as Bloodied or Strained
      ticks: int(MINION_TICKS, 0), tickBy: str(""),
      armor: choice(Object.fromEntries(Object.entries(TWOD12.armors).map(([k, v]) => [k, v.label])), "medium"),   // its Armor type (for rules and Talents that ask); medium: a typical enemy
      useEscalation: bool(false),   // an NPC can have Escalation too (an elite foe): off by default. The cleanup audit (2026-11-26): its default Elite ladder (eliteLadder) is gone; a world's saved eliteLadder is dropped on load
      reachBase: int(1, 1),   // the creature's Reach (most are 1; a big creature or a long-limbed one more)
      steadiness: int(0, 0),   // v0.0.169: resistance to being moved: 0 unless its description says otherwise (Builder tab: 0 to 4)
      // v0.0.655 (the sheets pass, Assess; rules-backlog, the Assess item; the NPC Builder's answers: several skills and a custom DC): the skills an
      // Assess of it uses (none: a plain Mind or Instinct Check) and its DC (13; 16 for a creature marked rare; any number); what everyone knows of it
      // v0.0.671 (Lucas, the checklist on v0.0.670: "Knowledge should be DC per skill"; book, Chapter 14): each skill with its own DC; dc: with no skill
      assess: new SchemaField({ skills: new ArrayField(new SchemaField({ key: new StringField({ required: true, blank: false }), dc: int(13, 1) })), dc: int(13, 1) }),
      commonKnowledge: new HTMLField()
    };
  }

  prepareDerivedData() {
    // v0.0.665 (the NPC Builder remade; Chapter 14): its numbers are typed (Attributes, Vigor, Resolve, Defenses, Speed: as saved). AP a turn: 3 for a
    // Minor enemy, 4 for the others, and the Reaction Point (a Minion none). The CV: the typed one, or the rank's moved by its numbers (npcnumbers.mjs).
    const rank = rankOf(this.role);
    this.bdt = Math.max(0, Math.trunc(Number(this.vigor)) || 0); this.mdt = Math.max(0, Math.trunc(Number(this.resolve)) || 0);
    this.speed = Math.max(0, Math.trunc(Number(this.speed)) || 0); this.roleLabel = NPC_RANKS[rank].label; this.stage = stageOf(this.level);
    this.apPerTurn = rankAp(rank); this.reactionApMax = rankReactionAp(rank);
    // v0.0.673 (Lucas's checklist on v0.0.672: "CV for damage, ad and wd shows no +%"): the CV reads ad / wd / damage, the actor keeps armorDef /
    // wardDef / damageRating (its own `damage` is the damage it took), so they always counted 0: hand it the names it reads
    const cvIn = { vigor: this.vigor, resolve: this.resolve, damage: this.damageRating, ad: this.armorDef, wd: this.wardDef, arms: this.arms, power: this.power, speed: this.speed, cvTyped: this.cvTyped };
    this.cvParts = cvParts(rank, cvIn); this.cvComputed = computedCv(rank, cvIn); this.cv = npcCvOf(rank, cvIn);
    this.npcRoleLabel = NPC_ROLES[this.npcRole]?.label ?? "";
    // the Bestiary's rebuild (2026-11-25; book, Bestiary, Ticks): a Minion's ticks are its Health Pool (its damage record counts the ticks it
    // lost); with 1 tick left it counts as Bloodied or Strained by the pools of the damage that left it there (tickBy)
    this.isMinion = rank === "minion" && !(this.parent?.flags?.twod12?.object);   // a placed object (the Ice Pillar) keeps its Health
    // v0.0.881 (Exhausted for every creature; book, Chapter 8): Resolve lower by 3 times the value (no floor), Speed lower by the value
    this.exhaustedNow = exhaustedNowOf(this.parent, this.exhausted);
    // the trial (2026-12-31): a third of each goes into Grit, as a PC's; the typed Vigor and Resolve are the numbers before that step
    if (!this.isMinion) { this.healthFull = { vigor: this.bdt, resolve: this.mdt }; const b = gritSplit(this.bdt, this.mdt); this.bdt = b.vigor; this.mdt = b.resolve; this.grit = b.grit; this.mdtFull = b.resolve; }
    if (this.exhaustedNow) this.mdt = Math.max(0, this.mdt - EXHAUSTED_RESOLVE * this.exhaustedNow);
    if (this.isMinion) { this.bdt = Math.max(1, Math.trunc(Number(this.ticks)) || MINION_TICKS); this.mdt = 0; }
    deriveHealth(this);
    if (this.isMinion) {
      const ms = minionState({ max: this.bdt, lost: this.totalDamage, by: this.tickBy });
      this.ticksMax = ms.max; this.ticksLeft = ms.left; this.bloodied = ms.bloodied; this.strained = ms.strained;
      this.vigorLeft = ms.left; this.resolveLeft = 0;
      if (!statesAuto()) byHandStates(this);
    }
    this.wounds = 0;
    this.reach = Math.max(1, Number(this.reachBase) || 1);   // the stat block's Reach (edited in the sidebar)
    this.steadiness = Math.max(0, Number(this.steadiness) || 0);
    this.attributesBase = { ...(this.attributes ?? {}) }; this.attributes = applyAttrDeltas(this.attributesBase, attrMods(this.parent));   // E2: Riled, Winded (the typed numbers stay in attributesBase: the Builder)
    // NPCs do not use the Dying and Shattered tables: at 0 HP they die with more lethal damage, or fall unconscious with more nonlethal.
    if (this.atZero) this.zeroState = this.lethal > this.nonlethal ? "Dead (more Lethal damage)" : (this.nonlethal > this.lethal ? "Unconscious (more Nonlethal damage)" : "Dead or Unconscious (the GM chooses)");
    // v0.0.527 (Lucas, 2026-11-26: "Lets remove this rule"; book, Rally Points: "NPCs have no Rally Points"): none, and none an Action can let it
    // use (v0.0.340 to v0.0.526: one removed a quarter of its Health Pool; a Guard RP on an NPC is 0 now)
    this.rallyHeal = 0; this.rallyMax = 0; this.rallyLeft = 0;
    // v0.0.665: its two Modifiers are typed (Arms, Power; every rank's +2 by default; the cap kept). No Attribute behind them.
    this.weaponAttribute = ""; this.powerAttribute = ""; this.weaponAttrValue = 0; this.powerAttrValue = 0;
    this.weaponMod = Math.min(TWOD12.modCap, Math.trunc(Number(this.arms)) || 0); this.powerMod = Math.min(TWOD12.modCap, Math.trunc(Number(this.power)) || 0);
    this.modSource = "typed";
    const sigP = this.powerMod > this.weaponMod;
    this.signatureAttribute = ""; this.signatureAttrValue = 0; this.signatureMod = sigP ? this.powerMod : this.weaponMod; this.signatureFrom = sigP ? "power" : "weapon";
    this.modConflict = false;
    deriveDefenses(this);
    this.magicAttribute = this.powerAttribute; this.magicAttrValue = this.powerAttrValue; this.magicMod = this.powerMod;
    deriveSpeed(this);
  }
}


export class FolkData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: new HTMLField(),
      attributes: new SchemaField({ body: sint(), mind: sint(), appeal: sint(), instinct: sint() }),
      pickTwo: bool(),
      // vigor / resolve: the folk's Vigor and Resolve bonuses (pack R, v0.0.243: Dwarf +4 / +1, Elf +1 / +4; the keys keep their old names).
      // pickHealth: the player chooses which threshold gets the bigger bonus (Human +3 / +2): the bigger one is typed as the Vigor bonus.
      vigor: sint(), resolve: sint(), pickHealth: bool(), speed: int(5), reach: int(1, 0), size: int(3, 1),
      steadiness: sint(),   // v0.0.169: resistance to being moved (Dwarf 1, the others 0); v0.0.657 (Lucas): any number, negatives included
      chosen: attrSet(),
      // v0.0.657 (the Folk sheet): its italic line; its three features and its Folk Arts as the UUIDs of Action or Feature items (an item can't hold
      // items: the class's levels work the same way). The mechanics live on those items, never on the folk.
      flavor: str(), features: new ArrayField(str()), arts: new ArrayField(str()),
      always: new ArrayField(str()),   // v0.1.6: the features every member has (the Dwarf's Born to the Weight), beside the one it chooses
      ...rulesFields()
    };
  }
}
/**
 * v0.0.407 (Stage 0 in Foundry; book, Chapter 5): a class copy saved before the Stages moved (Stage 1 was levels 1-4, Stage 2 5-7, Stage 3 8-10) has
 * Health steps at Stages 2 and 3 and none at Stage 1. v0.0.408 (Lucas, 2026-11-17: "0 until written"): the book hasn't written the steps of Stages 1
 * to 3 yet, so every step is 0 until it does (pack R's steps are not carried over). Only a copy with no stepHigh1 key.
 */
export function migrateClassSteps(source) {
  if (!source || typeof source !== "object" || "stepHigh1" in source || !("stepHigh2" in source || "stepLow2" in source)) return source;
  for (const n of [1, 2, 3]) { source[`stepHigh${n}`] = 0; source[`stepLow${n}`] = 0; }
  return source;
}

export class ClassData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: new HTMLField(),
      choiceA: attrSet(), choiceB: attrSet(),
      // bodyMult / mindMult: the Health multipliers of a class from before pack R (kept so an old copy still computes until it is updated).
      bodyMult: new NumberField({ required: true, nullable: false, initial: 0, min: 0, step: 0.5 }), mindMult: new NumberField({ required: true, nullable: false, initial: 0, min: 0, step: 0.5 }), rallyMod: sint(), speedMod: sint(),
      // v0.0.243 (pack R; book, Chapter 4): the class's high and low Health values and the steps each grows by at Stages 1, 2 and 3 (v0.0.407: Stages 0
      // to 3; v0.0.408: all 0 until the book writes them, Lucas 2026-11-17).
      healthHigh: int(0, 0), healthLow: int(0, 0), stepHigh1: int(0, 0), stepLow1: int(0, 0), stepHigh2: int(0, 0), stepLow2: int(0, 0), stepHigh3: int(0, 0), stepLow3: int(0, 0),
      weaponAttrs: attrSet(), magicAttrs: attrSet(),
      // v0.1.10 (Lucas, the Effects review, 23): the magic it starts with (magic.mjs classMagicPlan): how many Paths and Schools it opens at rank 1; which can
      // be chosen (none named: all); the ones it always has, counted in the number; pathOnly: its spells need only their Path
      magic: new SchemaField({ paths: int(0, 0), schools: int(0, 0), pathsFrom: keySet(TWOD12.paths), schoolsFrom: keySet(TWOD12.schools), startPaths: keySet(TWOD12.paths), startSchools: keySet(TWOD12.schools), pathOnly: bool() }),
      features: new ArrayField(new SchemaField({ uuid: str(), level: int(1, 0) })),
      chosenA: str(), chosenB: str(), chosenWeapon: str(), chosenMagic: str(),   // chosenWeapon / chosenMagic: only for classes from before v0.0.117
      modPriority: choice({ weapon: "Arms Modifier", power: "Power Modifier" }, "weapon"),   // pack MOD: which Modifier leads (an "either" class) and takes a Signature tie; before: which kept an Attribute both would use
      // v0.0.305 (pack MOD; book, Chapter 5): the class's two Modifier values (Paladin +2 / +1 either way; Archer Weapon +2, Power +1). 0 / 0: a class
      // from before keeps the Attribute formula until it is updated from the compendium. modStage2: the Modifier the player raises at Stage 1 ("" = the lead one;
      // the key kept from pack MOD, when it was the Stage 2 pick: v0.0.407 moved it to Stage 1, level 4).
      modHigh: sint(0), modLow: sint(0), modOrder: choice({ either: "Either way (the player chooses)", weapon: "Arms Modifier first", power: "Power Modifier first" }, "either"),
      modStage2: choice({ "": "The higher one", weapon: "Arms Modifier", power: "Power Modifier" }, ""),
      defensePoints: int(1, 0),   // v0.0.800 (book, Chapter 5, Defense Points): the class's Defense points at level 1 (Paladin 3, Scoundrel 2, Archer 1, Sorcerer 1); was baseAd
      // v0.0.185 (pack C2): the class sheet's new fields, the Repertoire and Escalation lists, and the levels as sections (classlevels.mjs).
      category: new StringField({ required: true, blank: true, initial: "Class" }), flavor: str(),
      repertoire: new ArrayField(str()), escPassives: new ArrayField(str()), escActives: new ArrayField(str()),
      levels: new ArrayField(new SchemaField({ sections: new ArrayField(new SchemaField({
        id: str(), title: str(), kind: choice({ items: "Items I drop", attr: "Attribute increase", repertoire: "From the Repertoire", talent: "Talent", groups: "Groups to open", magic: "Spells (the Magic step)" }, "items"),
        mode: choice({ granted: "Granted", choice: "Choice" }, "choice"), pick: int(1, 0), items: new ArrayField(str()),
        pairs: new ArrayField(new SchemaField({ a: str(), b: str() })),
        freq: choice({ any: "Any", passive: "Passive", turn: "Turn", round: "Round", encounter: "Encounter", daily: "Daily" }, "any"), category: str(),
        quick: new ArrayField(str()),   // v0.0.664 (the creation window's Quick build): the chapter's "Quick build" pick(s) of a choice (uuids)
        // a "groups" section (classlevels.mjs; the Kineticist's Gates): the ways to open its groups, the groups (what each gives, what can be chosen
        // from it), what the chosen items are called and a line under the groups
        modes: new ArrayField(new SchemaField({ id: str(), name: str(), groups: int(1, 1), pick: int(0, 0), text: str(), grants: new ArrayField(str()) })),   // pick (v0.0.937): how many cards this way chooses, 0: the section's
        groups: new ArrayField(new SchemaField({ id: str(), name: str(), grants: new ArrayField(str()), byMode: new ObjectField(), items: new ArrayField(str()) })),
        pickTitle: str(), note: str()
      })) })),
      chosenAttrs: new ArrayField(str())   // on a character's copy: every Attribute increase chosen in the class window, level by level
    };
  }
  static migrateData(source) { migrateClassSteps(source); return super.migrateData(source); }   // v0.0.408: an old copy's Health steps to 0 (not written yet)
}

export class FeatureData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: new HTMLField(), hover: str(), flavor: str(), actions: new ArrayField(str()),
      slug: str(),   // v0.0.771 (P1, C9; Lucas: "Yes to slug"): the name rules know it by (action:name:, self:effect:); blank: its name (facts.mjs actionSlugOf)
      // A choice: when the item is granted, the player picks "choiceCount" of these (Actions, Features or Talents).
      choiceLabel: str(), choiceCount: int(1, 1), choiceOptions: new ArrayField(str()),
      category: str(), level: int(1, 0),
      // v0.0.874 (E13, Combat Hallmark): on a Rest its owner chooses one of their Talents of this category (rest.mjs); its rules name it with action:chosen:host
      choosesOnRest: str(), chosenId: str(),
      // How many Talents this Feature gives: each one is a Talent slot on the character sheet.
      talents: int(0, 0),
      // v0.0.187: an Escalation Passive (the Features tab shows it in its Escalation section).
      escalationPassive: bool(),
      escalationRung: int(0, 0),   // v0.0.409 (pack F2): an Escalation ability's rung (2, 4 or 6; the card's Escalation), when no class section names it
      automation: choice(TWOD12.automationRanks, ""), automationNote: str(),   // v0.0.215: what is done by hand (the diamond tooltip)
      ...rulesFields()
    };
  }
  static migrateData(source) {
    if (source && source.escalationPassive === undefined && /escalation/i.test(String(source.category ?? ""))) source.escalationPassive = true;   // v0.0.187
    return super.migrateData(source);
  }
}

const instance = () => new SchemaField({
  pool: choice(TWOD12.pools, "B"), useW: bool(), wCount: int(1, 1), useD: bool(), dCount: int(1, 1), dice: str(),
  useAt: bool(), subtype: choice(TWOD12.subtypes)
});
const tier = () => new ArrayField(instance());
const fxList = () => new ArrayField(new SchemaField({ uuid: str(), mode: choice({ auto: "Automatically applied", conditional: "Conditional", down: "After the damage, when the target is Down" }, "auto"),
  when: new ArrayField(new AnyField()), duration: new ObjectField() }));   // v0.1.61: given while its terms hold, with a length of its own ({ until, rounds })   // v0.0.266: down (Deathmark)

export class ActionData extends foundry.abstract.TypeDataModel {
  /** v0.0.186: Mark Quarry marked by its category before; now by its "Marks the target" box. */
  static migrateData(source) {
    if (source && source.marksTarget === undefined && source.category === "Marked Quarry") source.marksTarget = true;
    return super.migrateData(source);
  }
  /** An Action with an Area always has the Area trait (see the Area trait). */
  prepareDerivedData() {
    super.prepareDerivedData?.();
    // The Area settings write the Area text ("1 Emanation"); with size 0 the Action has no Area. v0.0.176 (book: an Area Action has an Area line
    // and can have a Distance line): how far the area can be placed is the Distance ("10 sq.", "Your weapon's normal range"), shown on its own line.
    const c = this.areaCfg;
    if (c) {
      // v0.0.214: a Line is written "Line 10" (the value after the word) and has no Distance: it always starts from you.
      // v0.0.215: versions with their own size write them all, by AP ("2 / 3 Emanation").
      const sizes = c.size > 0 ? [...new Set([...(this.versions ?? [])].sort((a, b) => a.ap - b.ap).map(v => v.areaSize || c.size))] : [];
      const sz = sizes.length > 1 ? sizes.join(" / ") : c.size;
      this.area = c.size > 0 ? areaWords(c.shape, sz) : "";
      // v0.0.894 (Lucas, Fight 2's notes: "Fault Line has no distance in the chat card"): a Line with a Distance (v0.0.878, book Chapter 3) shows it too
      this.areaDistance = c.size > 0 && c.shape !== "cone" && (c.shape !== "line" || c.within > 0) ? (c.withinRange ? `Your weapon's ${c.withinRange} range` : (c.within > 0 ? `${c.within} sq.` : "")) : "";
    }
    if (String(this.area ?? "").trim() && this.traits instanceof Set && !this.traits.has("area")) this.traits.add("area");
    if (this.traits instanceof Set && this.traits.has("spell")) this.traits.delete("magical");   // v0.0.945: a spell doesn't print [Magical]; the rules still read it (config.mjs effectiveActionTraits)
  }

  static defineSchema() {
    return {
      description: new HTMLField(),
      slug: str(),   // v0.0.771 (P1, C9; Lucas: "Yes to slug"): the name rules know it by (action:name:, self:effect:); blank: its name (facts.mjs actionSlugOf)
      category: str(),
      level: int(0, 0),
      traits: traitsField(TWOD12.actionTraits),
      targets: str(),
      distance: str(),
      requirements: str(),
      triggerText: str(),   // v0.0.771 (stage 7b): the card's Interrupt / Trigger line (was `trigger`)
      reaction: bool(),
      reactionKind: choice({ interrupt: "Interrupt", trigger: "Trigger" }, "trigger"),
      // v0.0.771 (the Effect redesign, stage 7b; stage7-proposal.md): when a Reaction is offered: { moment (fxrules.mjs MOMENT_LIST), when (terms read
      // over the moment's facts) }; {} none. Who it is used on (fxrules.mjs REACTS_TO) and what a used Interrupt does to the damage it holds (HELD_DAMAGE)
      trigger: new ObjectField(), reactsTo: choice({ user: "The triggering creature", target: "The creature it is done to", self: "You", pick: "A creature you pick", group: "You and each ally" }, "user"),
      heldDamage: choice({ "": "None", halve: "The creature takes half (rounded up)", halveVigor: "The creature takes half of the Vigor part (rounded up)", shareHalf: "Half to you (rounded up)", shareHalfUnresisted: "Half to you (rounded up), past your Resistance and Immunity" }, ""),
      heldLess: int(0, 0),   // v0.1.32 (Lucas: "Build the damage cut"): a used Interrupt lowers the damage it holds by this much (minimum 0); with a share, its user's part
      // v0.1.34 (Lucas: "Build all five"): takesTarget: a used Interrupt at "an Action would be used" makes its user the target instead of the creature it is
      // used on (heldLess is then that Action's damage to them)
      takesTarget: bool(),
      // v0.0.899 (Lucas, 2026-12-21, the Pyre Guard's Not One Step, "build the movement stop"): a Reaction whose roll, on this Tier or
      // more, disrupts the triggering creature's movement (book, Chapter 2, Disrupting Actions): it ends in the square where the Reaction came
      // v0.1.42 (Eclipse): one result for each Tier (it was disruptsMove, "Tier N or more"), for an Action about to be used too, whose stretches it can cancel
      heldAction: new SchemaField(Object.fromEntries(["t1", "t2", "t3"].map(t => [t, choice({ "": "Nothing", disrupt: "It is disrupted", cancelStretches: "Its Overcast stretches are cancelled" }, "")]))),
      heldEffects: choice({ "": "None", preventOne: "One of them isn't put on (you choose)", preventAll: "None of them is put on" }, ""),   // v0.0.772 (stage 7c): what a used Interrupt does to the Effects it holds (effectGain)
      // v0.0.783 ([Chain], Lucas 2026-12-15: the stop "as when terms", the Effects gate's extension approved): what stops a [Chain] Action's links,
      // a `when` list read after each link over that link's roll (rulequery.mjs chainStopHolds; checked by fxrules.mjs chainIssues); [] never
      chainStops: new ArrayField(new AnyField()),
      reactionUse: bool(),   // v0.0.633 (I4 slice 2, Judge's 0R): not a Reaction, but its cheapest Version is used as one at its trigger
      castingTime: str(),   // v0.1.59 (book, Chapter 10, Magic Outside an Encounter): "10 minutes": it is used outside an encounter, takes this long and costs no AP; "" an Action of a turn
      engagedOk: bool(),   // v0.0.520 (the cleanup audit, B3-025): its [Ranged] roll isn't Doomed for being Engaged (the card says so: Drawing Light)
      reqFlank: bool(),   // the Bestiary's rebuild: its Requirement "it flanks the target" (actions.mjs; flanking.mjs flankingFor)
      flavor: str(),
      area: str(),
      setup: str(),
      // The Area, as the Place Area button uses it: size, shape, how far it can be placed (0 = around you), who it targets, and its options.
      areaCfg: new SchemaField({
        size: int(0, 0),
        shape: choice({ emanation: "Emanation", burst: "Burst", line: "Line", cone: "Cone" }, "emanation"),
        within: int(0, 0),
        targets: choice({ all: "All", allies: "Allies", enemies: "Enemies" }, "all"),
        center: bool(),
        keep: bool(),
        rounds: int(0, 0),
        withinRange: choice({ "": "A number of squares", normal: "The weapon's normal range", far: "The weapon's far range", maximum: "The weapon's maximum range" }, ""),   // v0.0.159
        ht: str(),   // Hazardous Terrain patterns of the area it leaves ("entering+turn"; empty: none)
        // v0.0.891 (Lucas, 2026-12-20, "Build it now"; Censer Smoke): who among its creatures it affects, `when` terms about each creature (target:…),
        // read with a Zone row's facts (rulequery.mjs areaTargetFits; checked by fxrules.mjs areaWhenIssues); [] every creature its side lets in
        when: new ArrayField(new AnyField())
      }),
      prerequisites: str(),
      vs: choice(TWOD12.vsChoices),
      // the core rework batch 2 (book, Chapter 2, Effect Timing): the card's Bloodied and Strained lines: after the Tiers (this Action's damage counts)
      // or above the roll ("Before": the target must already be so); their buttons run after the damage lands on a target in that state (ccdamage.mjs)
      stateLines: new SchemaField({ bloodied: str(), strained: str(), bloodiedBefore: str(), strainedBefore: str(), either: str(), eitherBefore: str() }),   // v0.0.678 (E9): Bloodied/Strained
      frequency: choice(TWOD12.frequencies),
      escalation: int(0, 0),   // the Escalation it costs on top of its AP (an Escalation Action); 0: none
      ranks: str(),   // v0.0.604 (the book, Chapter 10, a trial): a spell's minimum ranks, printed on its bar ("Fire 1 • Evocation 1")
      bloodRelease: bool(),   // v0.0.604 (the Sorcerer's Stoke): using it readies the release of its user's bloodline stacks into its next matching Action (blood.mjs)
      // v0.0.411 (pack F2, the card's look): a Structure card (book/cards/stage0): its own labeled lines before the roll (Judged, Smite dice) and its
      // Special after it; the card draws them under their labels (an old card's prose stays the description)
      structure: bool(), lines: new ArrayField(new SchemaField({ label: str(), text: str() })), special: str(),
      // v0.0.952 (Lucas): a spell's Overcast (magic.mjs): the School's stretches it may buy, and its own: the Surge, the words, the Tiers it adds to and what it gives them
      overcast: new SchemaField({ school: new ArrayField(str()), stretches: new ArrayField(new SchemaField({ surge: int(1, 1), text: str(), tiers: new ArrayField(int(1, 1)), gives: str(), heldLess: int(0, 0) })) }),   // heldLess (v0.1.34): the damage cut this stretch gives instead of the card's
     
      marksTarget: bool(), markKind: str(),   // v0.0.409 (pack F2): "judge": the mark is Judged (Judge: it counts as Profane for its marker)
      basicAttack: bool(),   // v0.0.216 (Lucas): an NPC's Basic attack: used when an Action calls for a Weapon Attack (NPCs have none)
      basicRating: choice({ terrible: "Terrible", low: "Low", medium: "Medium", high: "High", extreme: "Extreme" }, "medium"),   // v0.0.291 (PACK NPC-SHEET): the Basic attack's rating (the Bestiary's suggested average; the dice stay the GM's)
      weaponUse: choice(TWOD12.weaponUses, ""),
      skill: choice(Object.fromEntries([["", "None"], ...Object.entries(TWOD12.skills).map(([k, v]) => [k, v.label])]), ""),   // v0.0.792 (book, Chapter 11: a card that names a skill Check): its Check adds that skill (Climb: Athletics)
      rollLabel: str(),   // 2026-12-15: the roll line's label the card writes (Climb: "Athletics Check"); "" = Attack / Check / Roll by its vs
      weaponNeeds: choice(TWOD12.weaponNeeds, ""),   // v0.0.444: the property its weapon must have (Darting Blade: Light)   // v0.0.207: which weapon a Weapon Action uses (Pummel: only the Fists; Leg Sweep: a kick)
      noOffhandBane: bool(),   // v0.0.721 (Shields pass, Boss Punch): no off-hand Bane on this Strike
      automation: choice(TWOD12.automationRanks, ""), automationNote: str(),   // v0.0.215: what is done by hand (the diamond tooltip)
      ...rulesFields(),
      versions: new ArrayField(
        new SchemaField({
          ap: int(1, 0),   // 0: a 0 AP Action (only on your turn), or a 0R Reaction
          surge: int(0, 0),   // v0.0.862 (Party 1, Frays of Sleep: "2 AP · 1 Surge"): the Surge this Version spends on use (hooks.mjs effectiveSurge)
          chooseX: bool(),   // v0.1.37 (Veiled Cast): its user chooses how much of it they pay on use, at least the number written (price.mjs xOf): the Surge, or with none the Effect it spends
          spends: new SchemaField({ uuid: str(), name: str(), amount: int(0, 0) }),   // v0.1.15: the Effect it spends on use ("3 Fury"; price.mjs)
          // a Split Action's versions ("weapon" / "power"); v0.0.409 (pack F2): any other text is an Art's Mode (its name), with its own traits,
          // Distance, Target and roll (empty: the Action's); "" for the others
          mode: str(), modeTraits: new ArrayField(str()), modeDistance: str(), modeTargets: str(), modeVs: str(),
          special: str(),   // v0.0.411: a Structure block's Special line (Judge's 0 AP: when it can be used)
          noArea: bool(),
          noFrequency: bool(),   // v0.0.872 (Lucas, 2026-12-19: Heat Haze's toggle "doesn't use" the Encounter use): this Version doesn't count toward the Action's Frequency   // v0.0.870 (Lucas, 2026-12-19: "Add it"; Heat Haze's 0 AP toggle): this Version places no Area and acts on its user (split.mjs noAreaView)
          // v0.0.613 (card-structure part 3 revised, mockup I9 C): a costlier Version that writes what it adds ("As the 2 AP Version, with ..."):
          // adds (that sentence), base (the AP of the Version it builds on), face (the card's lines for it, as the book writes them); its tiers,
          // effects and critical stay resolved (what Foundry rolls); extraLines: a block's own labeled lines (Smite's Afterglow)
          adds: str(), base: int(0, 0), face: new ArrayField(new SchemaField({ label: str(), text: str() })), extraLines: new ArrayField(new SchemaField({ label: str(), text: str() })),
          // v0.0.678 (Get Under Its Skin): the Bloodied / Strained lines this block writes itself (the card model draws them in this block)
          ownState: new ArrayField(str()),
          stateLines: new ObjectField(),   // v0.0.864 (E4): an Art's Mode's own Bloodied / Strained lines (Elemental Blast's Fire Gate); read before the card's
          requirements: str(),   // v0.0.520 (the cleanup audit, B2-015): a Version's own Requirement line (Crawl's 2 AP: "Your Speed is 5 or higher.")
          diceRule: str(),   // v0.0.409: "smite" (Smite's dice by Escalation, d8s against a Profane creature) or "profane" (d6s become d8s against one)
          noTiers: bool(),
          // v0.0.525 (B2-015, Shake Off's face): a Version whose roll a button makes (another creature rolls it): the card's roll line (ending in the
          // button) and its three Tier texts, drawn by the card model; the Version itself makes no roll (noTiers)
          chipRoll: str(), chipTiers: new ArrayField(str()),
          orTiers: str(),
          tiersWritten: str(), effectFirst: bool(),   // v0.0.429 (CARD-ONE step 6): the Tiers the card writes; its Effect above the roll   // v0.0.426: "23" / "12" when the card writes "Tier 2 or 3" / "Tier 1 or 2" (one line on the card)
          areaSize: int(0, 0),   // v0.0.215: this version's Area size (0: the Action's); Word of Radiance is "2 / 3 Emanation"
          areaRounds: int(0, 0),   // v0.0.261 (Consecrated Ground): this version's rounds for the kept area (0: the Action's)
          t1: tier(),
          t2: tier(),
          t3: tier(),
          x1: str(),
          x2: str(),
          x3: str(),
          critical: str(),
          effects: str(),
          after: str(),   // v0.0.246 (cards 1): chips run one after the other once the damage is applied (Smite 3 AP: the Guard's "who", then the Pushes)
          fx: new SchemaField({ all: fxList(), t1: fxList(), t2: fxList(), t3: fxList() })
        })
      )
    };
  }
}

const tierDamage = () => new SchemaField({
  pool: choice(TWOD12.pools, "B"), count: int(0), die: choice(TWOD12.dice, ""), mod: sint()
});

export class WeaponData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: new HTMLField(),
      traits: traitsField(TWOD12.weaponTraits),
      subtype: choice(TWOD12.subtypes, "Sl"),
      subtypes: new ArrayField(choice(TWOD12.subtypes, "Sl")),   // v0.0.721 (Knives pass): multi-subtype weapons (e.g. Slash / Pierce)
      shieldValue: int(0, 0),   // v0.0.721 (Shields pass): Shield X value (e.g. 1 for Buckler & Round Shield)
      puncture: new SchemaField({ amount: int(0, 0), material: choice(TWOD12.armorMaterials, "mail") }),   // v0.0.853 (M5): Puncture X (material)
      range: str(), reach: int(0),   // range: every weapon's Range ("1", "1/2", "10/20/40"); reach: the old extra Reach (a melee weapon without a Range uses 1 + it)
      thrownRange: str(),   // a Thrown weapon's Range when thrown ("4/8/12")
      weaponGroup: str(),   // v0.0.343: its Weapon Group (blades, axes...; empty: from its name, the book's table)
      masteryGroup: str(),   // v0.0.154: the kind of weapon its Mastery counts for (empty: its name), so a +1 Greatsword shares the Greatsword's
      hands: int(1, 1), unloaded: bool(),
      damage: new SchemaField({ t1: tierDamage(), t2: tierDamage(), t3: tierDamage() }),
      actions: new ArrayField(str()),
      wielded: bool(),
      hand: str(),   // v0.0.208: the hand that holds it, "main" or "off" (empty: by order; a two-handed grip uses both)
      dropped: bool(),   // v0.0.139: on the ground (not in hand, not worn); Worn = not wielded and not dropped
      ...rulesFields()
    };
  }
}

/** Armor (v0.0.721, Architecture A + C): category (Light / Medium / Heavy) gives its drawbacks (v0.0.772, P2: config.mjs armorCategories, read by passives.mjs); rules carry its passive; actions holds its 0R Encounter Reaction. */
export class ArmorData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: new HTMLField(),
      category: choice({ light: "Light", medium: "Medium", heavy: "Heavy" }, "light"),
      material: choice(TWOD12.armorMaterials, "cloth"),   // v0.0.851 (book, Chapter 15, Armor Materials): read by the fact X:material
      bonus: sint(0), ward: int(0, 0),
      worn: bool(),
      dropped: bool(),   // v0.0.139: on the ground; not worn and not dropped = Carried
      ...rulesFields()
    };
  }
}

/** Gear and loot (v0.0.133): anything carried that is not a weapon or armor. Weight and cost are per item; the Items tab adds them up. */
export class GearData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const num = () => new NumberField({ required: true, nullable: false, initial: 0, min: 0 });
    // v0.1.5 (Lucas, the Effects review, 2: "it must be either worn or held (if it is a held item)"): `use`, how it gives what its rules give ("": it is only
    // carried); `inUse`, whether it is worn or held now (loadout.mjs gearInUse)
    return { description: new HTMLField(), quantity: int(1, 0), weight: num(), cost: num(), use: choice({ "": "Only carried", ...TWOD12.gearUse }, ""), inUse: bool(), ...rulesFields() };
  }
}

export class TalentData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: new HTMLField(), hover: str(), flavor: str(), category: str(), level: int(1, 0), frequency: choice(TWOD12.frequencies),
      slug: str(),   // v0.0.771 (P1, C9; Lucas: "Yes to slug"): the name rules know it by (action:name:, self:effect:); blank: its name (facts.mjs actionSlugOf)
      traits: traitsField(TWOD12.actionTraits), requirements: str(), actions: new ArrayField(str()),
      // A choice: when the item is granted, the player picks "choiceCount" of these (Actions, Features or Talents).
      choiceLabel: str(), choiceCount: int(1, 1), choiceOptions: new ArrayField(str()),
      ...rulesFields(),
      // v0.0.186 (pack C-a; book 16-talents.md): the Category (Combat, Mobility, Magic, Skill), the Prerequisites as data the Talent picker checks
      // (each a Talent by name, a Level, an Action with a trait, an Attribute at a value, or Other: free text, not checked; all of them, or any one),
      // and a theme tag (Unarmed, Great Weapon, Marksman, Divine) the picker can filter by. "requirements" stays as the old free text.
      group: choice(TWOD12.talentGroups, ""),   // v0.0.590: no group by default (only Skill exists)
      prereqs: new ArrayField(new SchemaField({ kind: choice(TWOD12.prereqKinds, "talent"), name: str(), value: int(0) })),
      prereqMode: choice({ all: "all of these", any: "any one of these" }, "all"),
      automation: choice(TWOD12.automationRanks, ""), automationNote: str(),   // v0.0.215: what is done by hand (the diamond tooltip)
      theme: str()
    };
  }
  static migrateData(source) {
    // v0.0.186: "Combat Talent" in the Category becomes the Category field.
    const m = /^\s*(combat|mobility|magic|skill)\s+talent\s*$/i.exec(String(source?.category ?? ""));
    if (m && source.group === undefined) { source.group = m[1].toLowerCase(); source.category = "Talent"; }
    return super.migrateData(source);
  }
}

export class EffectData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    // v0.0.750 (the Effect redesign, stage 5): the fields' new names (final-spec 2.2); old worlds don't read
    return {
      description: new HTMLField(),
      slug: str(),   // v0.0.771 (P1, C9; Lucas: "Yes to slug"): the name rules know it by (action:name:, self:effect:); blank: its name (facts.mjs actionSlugOf)
      hoverText: str(),   // short text shown on the chip of this effect in a roll (empty: autoHover / description)
      isCondition: bool(),
      negative: bool(),   // v0.0.939 (book, Chapter 2, Negative Effects): an Effect that isn't a Condition and is negative (rulequery.mjs isNegative: X:negative-effect)
      hasValue: bool(),   // a condition with a value (Vulnerable 2): the value is kept on the effect on the creature
      valueOptional: bool(),   // v0.0.957 (Hindered or Hindered X): its value can be left out; its rules ask with cause:valued
      maxValue: int(0, 0),   // v0.0.616 (Lucas, 2026-12-03: "Value on details tab needs a limit"): the most its value can be (0: no cap; Fireblood 3)
      appliedToUser: bool(),
      userIsOrigin: bool(),   // an Effect that always needs its origin (condrules.mjs needsOrigin)
      keepsAfterEncounter: bool(),   // it doesn't end with the encounter (rulequery.mjs endsWithEncounter)
      automation: choice(TWOD12.automationRanks, ""), automationNote: str(),
      ...rulesFields(), ends: new ObjectField(), ifAppliedAgain: new ObjectField(),
      where: choice({ onCreature: "On a creature", onMap: "On the map (a Zone)" }, "onCreature"), zone: new ObjectField()
    };
  }
}
