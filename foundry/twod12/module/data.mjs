import { TWOD12, migrateTags, npcHm, npcCv, stageOf, stageMod, rallyPointsOf } from "./config.mjs";
import { evalExpr } from "./refs.mjs";
import { classModifiers, classTrack } from "./modifiers.mjs";

import { applySpeedMods } from "./speedmods.mjs";
import { s0Health, npcDefenseOf, rankAp, rankReactionAp, cvSteps, cvWithSteps, ROLE_PRESETS } from "./npcbudget.mjs";
import { MINION_TICKS, minionState } from "./roundrules.mjs";   // the Bestiary's rebuild (2026-11-25): a Minion's ticks   // v0.0.407: the Bestiary's Stage 0 numbers
const { SchemaField, NumberField, StringField, BooleanField, ArrayField, SetField, HTMLField, ObjectField } = foundry.data.fields;
const int = (initial = 0, min = 0) => new NumberField({ required: true, nullable: false, integer: true, initial, min });
const sint = (initial = 0) => new NumberField({ required: true, nullable: false, integer: true, initial });
const str = (initial = "") => new StringField({ required: true, blank: true, initial });
const choice = (choices, initial = "") => new StringField({ required: true, blank: true, initial, choices });
const bool = (initial = false) => new BooleanField({ initial });
const traitsField = choices => new SetField(new StringField({ required: true, blank: false, choices }));
const attrSet = () => new SetField(new StringField({ required: true, blank: false, choices: TWOD12.attributes }));
/** Unified Details rules host fields: canonical rules[], stored flag, and auto-built hover text (v0.0.605, Pack 1). */
const rulesFields = () => ({ rules: new ArrayField(new ObjectField()), rulesOn: bool(), autoHover: str() });

export class CharacterData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      level: int(1, 0),
      damage: new SchemaField({ bodyLethal: int(), bodyNonlethal: int(), mindLethal: int(), mindNonlethal: int() }),
      bodyWounds: int(), mindWounds: int(), rallyUsed: int(),
      health: new SchemaField({ value: int(), max: int() }),
      notes: new HTMLField(), appearance: new HTMLField(), background: new HTMLField(), gmNotes: new HTMLField(),   // the Notes tab (gmNotes: only the GM sees them)
      size: int(3, 1), exhausted: int(0, 0),
      coins: int(0, 0),   // the money it carries (v0.0.133: the Items tab's Gear line)
      // Defenses: the armor worn (its value: 0 / 1 / 2 / 3) and the Ward value (charms, holy symbols, features). Armor Defense (AD) = 11 + Armor value + bonuses;
      // Ward Defense (WD) = 11 + Power Modifier + Ward value + bonuses (v0.0.162). An NPC types both Defenses instead (NpcData armorDef, wardDef).
      armor: choice(Object.fromEntries(Object.entries(TWOD12.armors).map(([k, v]) => [k, v.label])), "unarmored"), ward: int(0, 0),
      guard: int(0, 0),   // v0.0.181: Guard N (book, Chapter 4): takes damage before the Health, the higher value kept, 0 at the end of the encounter (guard.mjs)
      // v0.0.655 (the sheets pass, Assess; book, Chapter 11): the points in each skill (0 to +4); the Skills tab edits them (later in the pass)
      skills: new SchemaField(Object.fromEntries(Object.keys(TWOD12.skills).map(k => [k, int(0, 0)]))),
      // v0.0.662 (the Skills tab; book, Chapter 11, Knowledge): Knowledge starts at +2, one number for two written subjects
      knowledge: new SchemaField({ value: int(2, 0), subjects: new ArrayField(new StringField({ initial: "", blank: true })) }),
      dmgMods: str(""),   // v0.0.283 (pack chat-cards): "Resist 5 Fire, Weak 2 Holy, Immune Cold" (book, Chapter 1), read by the damage message
      reduceNext: int(0, 0), reduceFrom: new StringField({ initial: "", blank: true }),   // v0.0.454 (D2): what gave the reduction (Shield of Faith), for the breakdown
        // v0.0.254 (cards 4, Shield of Faith): the next damage this creature takes is reduced by this much, then it is 0
      surge: int(0, 0),   // v0.0.604 (the book, Chapter 10, a trial): what spells spend: the Escalation at the start, +1 a round after the first, +1 a raise; 0 at the end (escalation.mjs)
      escalation: int(1, 0),   // v0.0.243 (pack R): a level, never spent (1 to 6 since v0.0.407): 1 + the party's Momentum at the start of an encounter, +1 a round, +1 on a Critical and on the class hook once an encounter (escalation.mjs)
      // v0.0.243 (pack R; book, Health Pool): the class's high Health value goes to Vigor or to Resolve (the player's choice, Vigor by default); a folk that lets
      // the player choose the side of its bigger bonus (Human +3 / +2) puts it with the high value unless folkHigh says a side.
      healthHigh: choice({ vigor: "Vigor", resolve: "Resolve" }, "vigor"), folkHigh: choice({ "": "With the high value", vigor: "Vigor", resolve: "Resolve" }, ""), mainHand: choice({ right: "Right", left: "Left" }, "right"),   // v0.0.664 (Chapter 5 step 4; the creation window): which hand is the main hand
      tags: new SetField(new StringField({ required: true, blank: false })),   // Tags of the creature (a selection: the list is the world setting "Tags"); other rules refer to them
      // Senses beyond Sight and Hearing (see Senses): Sight Senses as switches, and other senses with a range and a condition.
      senses: new SchemaField({
        dimlight: bool(), darksight: bool(), noHeat: bool(), hearing: int(10, 0),   // Hearing range in squares (0: deaf)
        list: new ArrayField(new SchemaField({ name: str(), range: int(6, 0), gives: choice({ clear: "Clear", obscured: "Obscured", hidden: "Hidden" }, "clear"), needs: choice({ none: "Nothing", heat: "Heat", ground: "Same ground" }, "none") }))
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
    this.attributes = a;
    this.folkName = folk?.name ?? "None";
    this.className = cls?.name ?? "None";
    this.speed = (folk?.system.speed ?? 0) + (cls?.system.speedMod ?? 0);
    this.reach = folk?.system.reach ?? 1;
    this.size = folk?.system.size ?? 3;
    this.steadiness = Math.max(0, Number(folk?.system.steadiness) || 0);   // Features, Talents and effects that add to it: later
    this.moveSpeed = applySpeedMods(this.parent, this.speed, { minus: this.exhausted > 0 ? this.exhausted : 0 });   // Exhausted: Speed - value, minimum 1, before halving (v0.0.431)
    this.wounds = this.bodyWounds + this.mindWounds;

    const lv = this.level;
    this.stage = stageOf(lv);
    // v0.0.243 (pack R; book, Chapter 4): the Health line: the class's high and low values (the player assigns them: healthHigh), the folk's Vigor and
    // Resolve bonuses, the class's Stage steps, a floor of a third; the Attributes are out. A class from before pack R (no high value, a multiplier)
    // keeps the old formula until it is updated from the compendium.
    const csys = cls?.system, ssys = folk?.system;
    const hl = healthLine({ high: csys?.healthHigh ?? 0, low: csys?.healthLow ?? 0, steps: { high1: csys?.stepHigh1 ?? 0, low1: csys?.stepLow1 ?? 0, high2: csys?.stepHigh2 ?? 0, low2: csys?.stepLow2 ?? 0, high3: csys?.stepHigh3 ?? 0, low3: csys?.stepLow3 ?? 0 },
      stage: this.stage, highSide: this.healthHigh === "resolve" ? "resolve" : "vigor", bonus: { v: ssys?.vigor ?? 0, r: ssys?.resolve ?? 0, pick: !!ssys?.pickHealth, side: this.folkHigh || "" } });
    let mdtFull;
    const oldClass = !!csys && !(Number(csys.healthHigh) > 0 || Number(csys.healthLow) > 0) && (Number(csys.bodyMult) > 0 || Number(csys.mindMult) > 0);
    if (!oldClass) { this.bdt = hl.vigor; mdtFull = hl.resolve; this.healthLine = hl; }
    else {
      // v0.0.181 (book before pack R): each threshold x (Level + 17) / 16, rounded up.
      const thr = (at, mult, sp) => Math.max(0, Math.ceil(((at + 2) * mult + sp) * ((Number(lv) || 0) + 17) / 16 - 1e-9));
      this.bdt = thr(a.body, csys.bodyMult ?? 0, ssys?.vigor ?? 0); mdtFull = thr(a.mind, csys.mindMult ?? 0, ssys?.resolve ?? 0);
      this.healthLine = { ...hl, vigor: this.bdt, resolve: mdtFull, pool: this.bdt + mdtFull, old: true };
    }
    this.mdt = Math.max(0, mdtFull - 4 * (this.exhausted ?? 0));   // Exhausted: - 4 x value
    deriveHealth(this);
    // the core rework batch 2 (book, Chapter 4, Bloodied): Speed −2 (minimum 1, with Exhausted's, before halving); Steadiness −1 (it can go below 0: defense.mjs steadinessOf)
    // v0.0.535 (Lucas, 2026-11-27): the Speed −2 moved from Bloodied to Strained (minimum 1); Bloodied keeps its Steadiness −1 and opens its space (roundrules.mjs creatureWay)
    this.moveSpeed = applySpeedMods(this.parent, this.speed, { minus: (this.exhausted > 0 ? this.exhausted : 0) + (this.strained ? 2 : 0) });

    this.rallyHeal = Math.ceil((this.bdt + mdtFull) / 3);   // Rally Points use the Health Pool before Exhausted lowers Resolve; v0.0.583 (Lucas, 2026-11-30): a third (was a quarter)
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
      this.armorTraining = cs.armorTraining || "light";
      deriveDefenses(this, this.armorTraining);
      this.magicAttribute = ""; this.magicAttrValue = 0; this.magicMod = this.powerMod;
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
    // Armor Training: the class's (Light by default without a class); Unarmored is always trained. Untrained: Rolls Doomed, Actions against Armor or Ward Favored.
    this.armorTraining = cs?.armorTraining || "light";
    deriveDefenses(this, this.armorTraining);
    this.magicAttribute = this.powerAttribute; this.magicAttrValue = this.powerAttrValue; this.magicMod = this.powerMod;   // the old names (Magic is Power now)
  }
}

/**
 * Armor and Ward: their values and DCs, and whether the armor worn is beyond the creature's training.
 * The worn Armor item decides (its category, plus its bonus; its Ward adds to the creature's). Without one, a character is Unarmored
 * and an NPC uses the armor of its stat block (the Armor choice on its sheet).
 */
export function deriveDefenses(m, training) {   // exported for the tests (t135)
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
    m.armorUntrained = false;
  } else {
    m.armorValue = a.value + (worn ? Number(worn.system.bonus) || 0 : 0);
    m.armorDC = B + m.armorValue;
    // Ward Defense = 11 + Power Modifier + Ward value (items and features; folk give none since v0.0.162).
    const pm = Number(m.powerMod) || 0;
    m.wardValue = Math.max(0, (Number(m.ward) || 0) + (worn ? Number(worn.system.ward) || 0 : 0));
    m.wardDC = B + pm + m.wardValue;
    m.armorParts = [`${B}`, `${sgn(m.armorValue)} (${m.armorLabel})`];
    m.wardParts = [`${B}`, `${sgn(pm)} (Power Modifier)`, ...(m.wardValue ? [`${sgn(m.wardValue)} (Ward value)`] : [])];
    const need = a.rank, have = TWOD12.armors[training]?.rank ?? 3;
    m.armorUntrained = need > 0 && need > have;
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
export function healthLine({ high = 0, low = 0, steps = {}, stage = 0, highSide = "vigor", bonus = {} } = {}) {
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
  let vigor = (hv === "vigor" ? hi : lo) + bv, resolve = (hv === "vigor" ? lo : hi) + br;
  const pool = vigor + resolve, floor = Math.ceil(pool / 3 - 1e-9);
  let moved = 0;
  if (pool > 0 && vigor < floor) { moved = Math.min(floor - vigor, resolve); vigor += moved; resolve -= moved; }
  else if (pool > 0 && resolve < floor) { moved = Math.min(floor - resolve, vigor); resolve += moved; vigor -= moved; }
  return { vigor, resolve, pool, moved, highSide: hv, bonusHighSide, floor: pool > 0 ? floor : 0, classVigor: hv === "vigor" ? hi : lo, classResolve: hv === "vigor" ? lo : hi, bonusVigor: bv, bonusResolve: br };
}

/** Health Pool values derived from the thresholds (bdt, mdt) and the recorded damage. Shared by characters and NPCs. */
function deriveHealth(m) {
  const d = m.damage;
  m.pool = m.bdt + m.mdt;
  m.bodyDamage = d.bodyLethal + d.bodyNonlethal;
  m.mindDamage = d.mindLethal + d.mindNonlethal;
  m.lethal = d.bodyLethal + d.mindLethal;
  m.nonlethal = d.bodyNonlethal + d.mindNonlethal;
  m.totalDamage = m.lethal + m.nonlethal;
  m.vigorLeft = m.bdt - m.bodyDamage;
  m.resolveLeft = m.mdt - m.mindDamage;
  m.hpLeft = m.pool - m.totalDamage;
  m.health = { value: Math.max(0, m.hpLeft), max: m.pool };
  m.bloodied = m.bdt > 0 && m.bodyDamage >= m.bdt;   // equal or more than the threshold
  m.strained = m.mdt > 0 && m.mindDamage >= m.mdt;
  m.atZero = m.pool > 0 && m.totalDamage >= m.pool;
  m.dominant = m.bodyDamage > m.mindDamage ? "Body" : (m.mindDamage > m.bodyDamage ? "Mind" : "Tie");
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

/**
 * The Bestiary (v0.0.163): an NPC's numbers from its role and its ratings. A rating can be "custom": then the typed number is used
 * (custom.<attribute>, custom.bodyHealth / mindHealth, armorDef / wardDef). Health uses the row of the NPC's Stage (v0.0.181).
 * Returns { role, rating(key), attributes, bodyHm, mindHm, bdt, mdt, armorDef, wardDef } (hm null when custom).
 */
export function npcBuild(sys) {
  const role = TWOD12.npcRoles[sys.role] ?? TWOD12.npcRoles.standard, R = TWOD12.npcRatings;
  const rating = k => { let r = sys.ratings?.[k] || "medium"; if (r !== "custom" && !R[r]) r = "medium"; if (r === "extreme" && !role.extreme) r = "high"; return r; };
  const attributes = {};
  for (const k of Object.keys(TWOD12.attributes)) attributes[k] = rating(k) === "custom" ? (Number(sys.custom?.[k]) || 0) : role.attr + R[rating(k)].off;
  const hmOf = r => npcHm(sys.role, r, sys.level);   // v0.0.181: the row of the level's Stage
  // v0.0.407 (Stage 0 in Foundry; the Bestiary, Health): at Stage 0 an NPC's Vigor and Resolve are each its rating's ready number (no Attribute, no
  // multiplier: hm null); the later Stages keep pack R's rows until the book writes them
  const s0 = stageOf(sys.level) === 0, rank = TWOD12.npcRoles[sys.role] ? sys.role : "standard";
  const health = (key, attr) => { const r = rating(`${key}Hm`); if (r === "custom") return { hm: null, v: Number(sys.custom?.[`${key}Health`]) || 0 };
    if (s0) return { hm: null, v: s0Health(rank, r) };
    const hm = hmOf(r); return { hm, v: Math.max(0, Math.ceil((attr + 2) * hm + role.hb - 1e-9)) }; };
  const b = health("body", attributes.body), m = health("mind", attributes.mind);
  // A Custom number is used as typed, even outside the tables (the Builder tab warns). v0.0.407 (the Bestiary, Defenses): two points a rating
  // going up, from the rank's table (config.mjs npcDefense; a Minion's one point), at every Stage
  const def = (k, typed) => (rating(k) === "custom" ? (Number(typed) || 0) : npcDefenseOf(rank, rating(k)));
  const sr = String(sys.ratings?.speed ?? "5"), speed = sr === "custom" ? Math.max(0, Number(sys.speed) || 0) : (Number(sr) || 5);
  return { role, rating, attributes, bodyHm: b.hm, mindHm: m.hm, bdt: b.v, mdt: m.v, armorDef: def("ad", sys.armorDef), wardDef: def("wd", sys.wardDef), speed, speedCustom: sr === "custom" };
}

/** Pack MOD: an NPC's lead Modifier: its modLead, or, for an NPC from before (""), the old Weapon / Power Attribute that is higher (Weapon on a tie). */
export function npcLead(sys) {
  if (sys?.modLead === "weapon" || sys?.modLead === "power") return sys.modLead;
  const at = sys?.attributes ?? {}, w = Number(at[sys?.weaponAttribute ?? "body"]) || 0, p = Number(at[sys?.powerAttribute ?? "mind"]) || 0;
  return p > w ? "power" : "weapon";
}

/** v0.0.307 (Lucas; the Bestiary): an NPC's Weapon and Power Modifier ratings. A rating left at "" is the default: the lead Modifier
 *  (npcLead) Medium, the other Low (a Standard's Medium too). Returns { weapon, power } rating keys. */
export function npcModRatings(sys) {
  const lead = npcLead(sys), other = sys?.role === "standard" ? "medium" : "low", r = sys?.ratings ?? {};
  return { weapon: r.wmod || (lead === "weapon" ? "medium" : other), power: r.pmod || (lead === "power" ? "medium" : other) };
}
/** The Modifier of a rating for a role (the book's table; a Minion's Extreme is its High). */
export function npcModValue(roleKey, rating) {
  const role = TWOD12.npcRoles[roleKey] ?? TWOD12.npcRoles.standard, i = TWOD12.npcRatings[rating]?.i ?? 2;
  return Math.min(TWOD12.modCap, role.modBy[Math.min(i, role.modBy.length - 1)]);
}

export class NpcData extends CharacterData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      attributes: new SchemaField({ body: sint(), mind: sint(), appeal: sint(), instinct: sint() }),
      speed: int(5), weaponAttribute: choice(TWOD12.attributes, "body"), powerAttribute: choice(TWOD12.attributes, "mind"),   // before pack MOD: only read when modLead is ""
      modLead: choice({ "": "Default", weapon: "Arms Modifier", power: "Power Modifier" }, ""),   // v0.0.307: only read for a rating left at its default   // v0.0.305 (pack MOD): which of the role's Modifiers is the higher one
      // The Bestiary (v0.0.163): its role and a rating for each number ("custom": the typed number below is used).
      // v0.0.407 (the Bestiary, Lucas 2026-11-12): "role" is the rank (Minion, Grunt, Standard, Elite; the key kept); npcRole is the new optional role,
      // a preset of ratings (Striker...: npcbudget.mjs ROLE_PRESETS), no rules of its own
      role: choice(Object.fromEntries(Object.entries(TWOD12.npcRoles).map(([k, v]) => [k, v.label])), "standard"),
      npcRole: choice({ "": "None", ...Object.fromEntries(Object.entries(ROLE_PRESETS).map(([k, v]) => [k, v.label])) }, ""),
      ratings: new SchemaField(Object.fromEntries([["body", "high"], ["mind", "medium"], ["appeal", "low"], ["instinct", "medium"], ["bodyHm", "medium"], ["mindHm", "medium"], ["ad", "medium"], ["wd", "medium"], ["damage", "medium"]]
        .map(([k, d]) => [k, choice({ terrible: "Terrible", low: "Low", medium: "Medium", high: "High", extreme: "Extreme", custom: "Custom" }, d)])
        .concat([["speed", choice({ 3: "3", 4: "4", 5: "5", 6: "6", 7: "7", custom: "Custom" }, "5")]])
        // v0.0.307 (Lucas): the Weapon and Power Modifiers as ratings ("" = the default: npcModRatings)
        // the Bestiary's rebuild (2026-11-25): "custom", a typed Modifier (custom.weapon / custom.power), as the new creatures' numbers are typed
        .concat(["wmod", "pmod"].map(k => [k, choice({ "": "Default", terrible: "Terrible", low: "Low", medium: "Medium", high: "High", extreme: "Extreme", custom: "Custom" }, "")])))),   // speed: Custom uses system.speed
      custom: new SchemaField({ body: sint(), mind: sint(), appeal: sint(), instinct: sint(), bodyHealth: sint(10), mindHealth: sint(10), weapon: sint(2), power: sint(2) }),
      // the Bestiary's rebuild (2026-11-25; book, Bestiary, Ticks): a Minion has ticks instead of Health (a typed number, 3 by default since v0.0.585); its damage
      // record holds the ticks it lost (one point each, in the pool and kind of the damage that removed it: roundrules.mjs tickBuckets); tickBy: the
      // pools of the damage that left it at 1 tick ("B", "M", "BM"), so it counts as Bloodied or Strained
      ticks: int(MINION_TICKS, 0), tickBy: str(""),
      armor: choice(Object.fromEntries(Object.entries(TWOD12.armors).map(([k, v]) => [k, v.label])), "medium"),   // its Armor type (for rules and Talents that ask); medium: a typical enemy
      armorDef: sint(13), wardDef: sint(13),   // its typed Armor Defense and Ward Defense, used when that rating is Custom (any number)
      useEscalation: bool(false),   // an NPC can have Escalation too (an elite foe): off by default. The cleanup audit (2026-11-26): its default Elite ladder (eliteLadder) is gone; a world's saved eliteLadder is dropped on load
      reachBase: int(1, 1),   // the creature's Reach (most are 1; a big creature or a long-limbed one more)
      steadiness: int(0, 0),   // v0.0.169: resistance to being moved: 0 unless its description says otherwise (Builder tab: 0 to 4)
      // v0.0.655 (the sheets pass, Assess; rules-backlog, the Assess item; the NPC Builder's answers: several skills and a custom DC): the skills an
      // Assess of it uses (none: a plain Mind or Instinct Check) and its DC (13; 16 for a creature marked rare; any number); what everyone knows of it
      assess: new SchemaField({ skills: new ArrayField(new StringField({ required: true, blank: false })), dc: int(13, 1) }),
      commonKnowledge: new HTMLField()
    };
  }

  prepareDerivedData() {
    // The Bestiary: Attributes, Health and Defenses come from the role and the ratings (npcBuild). AP a turn: 3 for a Minion, 4 for the others (pack R), and the Reaction Point for every NPC.
    const nb = npcBuild(this);
    Object.assign(this.attributes, nb.attributes);
    this.bdt = Math.max(0, nb.bdt); this.mdt = Math.max(0, nb.mdt); this.armorDef = nb.armorDef; this.wardDef = nb.wardDef; this.speed = nb.speed;
    this.bodyHm = nb.bodyHm; this.mindHm = nb.mindHm; this.roleLabel = nb.role.label; this.stage = stageOf(this.level);
    // v0.0.407 (the Bestiary): a Minion's and a Grunt's 3 AP, a Minion's no Reaction Point; the CV moves with its ratings (npcbudget.mjs cvSteps)
    const rank = TWOD12.npcRoles[this.role] ? this.role : "standard";
    this.apPerTurn = rankAp(rank); this.reactionApMax = rankReactionAp(rank);
    this.cvBase = npcCv(this.role, this.level); this.cvSteps = cvSteps(rank, this.ratings ?? {}, npcModRatings(this)); this.cv = cvWithSteps(rank, this.cvBase, this.cvSteps);
    this.npcRoleLabel = ROLE_PRESETS[this.npcRole]?.label ?? "";
    // the Bestiary's rebuild (2026-11-25; book, Bestiary, Ticks): a Minion's ticks are its Health Pool (its damage record counts the ticks it
    // lost); with 1 tick left it counts as Bloodied or Strained by the pools of the damage that left it there (tickBy)
    this.isMinion = rank === "minion" && !(this.parent?.flags?.twod12?.object);   // a placed object (the Ice Pillar) keeps its Health
    if (this.isMinion) { this.bdt = Math.max(1, Math.trunc(Number(this.ticks)) || MINION_TICKS); this.mdt = 0; }
    deriveHealth(this);
    if (this.isMinion) {
      const ms = minionState({ max: this.bdt, lost: this.totalDamage, by: this.tickBy });
      this.ticksMax = ms.max; this.ticksLeft = ms.left; this.bloodied = ms.bloodied; this.strained = ms.strained;
      this.vigorLeft = ms.left; this.resolveLeft = 0;
    }
    this.wounds = 0;
    this.reach = Math.max(1, Number(this.reachBase) || 1);   // the stat block's Reach (edited in the sidebar)
    this.steadiness = Math.max(0, Number(this.steadiness) || 0);
    this.moveSpeed = applySpeedMods(this.parent, this.speed, { minus: this.strained ? 2 : 0 });   // v0.0.535: Strained, Speed −2 (minimum 1); Bloodied no longer
    // NPCs do not use the Dying and Shattered tables: at 0 HP they die with more lethal damage, or fall unconscious with more nonlethal.
    if (this.atZero) this.zeroState = this.lethal > this.nonlethal ? "Dead (more Lethal damage)" : (this.nonlethal > this.lethal ? "Unconscious (more Nonlethal damage)" : "Dead or Unconscious (the GM chooses)");
    // v0.0.527 (Lucas, 2026-11-26: "Lets remove this rule"; book, Rally Points: "NPCs have no Rally Points"): none, and none an Action can let it
    // use (v0.0.340 to v0.0.526: one removed a quarter of its Health Pool; a Guard RP on an NPC is 0 now)
    this.rallyHeal = 0; this.rallyMax = 0; this.rallyLeft = 0;
    // v0.0.305 (pack MOD; the Bestiary, Attributes and Modifiers): the role's two Modifiers (Minion and Grunt +2 / +1, Standard +2 / +2, Elite +3 / +2),
    // the lead one chosen (modLead; "" = the old Weapon / Power Attribute that is higher, Weapon on a tie). No Stage step; Signature: the higher.
    // v0.0.307 (Lucas): each Modifier is a rating of the role's table (npcModRatings, npcModValue).
    this.modLeadKey = npcLead(this);
    const mr = npcModRatings(this);
    this.modRatings = mr;
    this.modSource = "role";
    const typedMod = k => Math.min(TWOD12.modCap, Math.trunc(Number(this.custom?.[k])) || 0);   // the Bestiary's rebuild: a typed Modifier
    this.weaponAttrValue = 0; this.weaponMod = mr.weapon === "custom" ? typedMod("weapon") : npcModValue(this.role, mr.weapon); this.powerAttrValue = 0; this.powerMod = mr.power === "custom" ? typedMod("power") : npcModValue(this.role, mr.power);
    const sigP = this.powerMod > this.weaponMod;
    this.signatureAttribute = ""; this.signatureAttrValue = 0; this.signatureMod = sigP ? this.powerMod : this.weaponMod; this.signatureFrom = sigP ? "power" : "weapon";
    this.modConflict = false;
    this.armorTraining = "heavy";   // NPCs wear what their stat block says
    deriveDefenses(this, this.armorTraining);
    this.magicAttribute = this.powerAttribute; this.magicAttrValue = this.powerAttrValue; this.magicMod = this.powerMod;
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
      features: new ArrayField(new SchemaField({ uuid: str(), level: int(1, 0) })),
      chosenA: str(), chosenB: str(), chosenWeapon: str(), chosenMagic: str(),   // chosenWeapon / chosenMagic: only for classes from before v0.0.117
      modPriority: choice({ weapon: "Arms Modifier", power: "Power Modifier" }, "weapon"),   // pack MOD: which Modifier leads (an "either" class) and takes a Signature tie; before: which kept an Attribute both would use
      // v0.0.305 (pack MOD; book, Chapter 5): the class's two Modifier values (Paladin +2 / +1 either way; Archer Weapon +2, Power +1). 0 / 0: a class
      // from before keeps the Attribute formula until it is updated from the compendium. modStage2: the Modifier the player raises at Stage 1 ("" = the lead one;
      // the key kept from pack MOD, when it was the Stage 2 pick: v0.0.407 moved it to Stage 1, level 4).
      modHigh: sint(0), modLow: sint(0), modOrder: choice({ either: "Either way (the player chooses)", weapon: "Arms Modifier first", power: "Power Modifier first" }, "either"),
      modStage2: choice({ "": "The higher one", weapon: "Arms Modifier", power: "Power Modifier" }, ""),
      armorTraining: choice(TWOD12.armorTrainings, "light"),
      // v0.0.185 (pack C2): the class sheet's new fields, the Repertoire and Escalation lists, and the levels as sections (classlevels.mjs).
      category: new StringField({ required: true, blank: true, initial: "Class" }), flavor: str(),
      repertoire: new ArrayField(str()), escPassives: new ArrayField(str()), escActives: new ArrayField(str()),
      levels: new ArrayField(new SchemaField({ sections: new ArrayField(new SchemaField({
        id: str(), title: str(), kind: choice({ items: "Items I drop", attr: "Attribute increase", repertoire: "From the Repertoire", talent: "Talent" }, "items"),
        mode: choice({ granted: "Granted", choice: "Choice" }, "choice"), pick: int(1, 0), items: new ArrayField(str()),
        pairs: new ArrayField(new SchemaField({ a: str(), b: str() })),
        freq: choice({ any: "Any", passive: "Passive", turn: "Turn", round: "Round", encounter: "Encounter", daily: "Daily" }, "any"), category: str(),
        quick: new ArrayField(str())   // v0.0.664 (the creation window's Quick build): the chapter's "Quick build" pick(s) of a choice (uuids)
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
      // A choice: when the item is granted, the player picks "choiceCount" of these (Actions, Features or Talents).
      choiceLabel: str(), choiceCount: int(1, 1), choiceOptions: new ArrayField(str()),
      category: str(), level: int(1, 0),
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
const fxList = () => new ArrayField(new SchemaField({ uuid: str(), mode: choice({ auto: "Automatically applied", conditional: "Conditional", down: "After the damage, when the target is Down" }, "auto") }));   // v0.0.266: down (Deathmark)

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
      this.area = c.size > 0 ? (c.shape === "line" ? `Line ${sz}` : `${sz} ${c.shape === "burst" ? "Burst" : "Emanation"}`) : "";
      this.areaDistance = c.size > 0 && c.shape !== "line" ? (c.withinRange ? `Your weapon's ${c.withinRange} range` : (c.within > 0 ? `${c.within} sq.` : "")) : "";
    }
    if (String(this.area ?? "").trim() && this.traits instanceof Set && !this.traits.has("area")) this.traits.add("area");
    // v0.0.359: a Reaction's Within written as a formula is worked out for the creature that has the Action, when it is read (its Modifiers and Stage
    // are ready by then), so every reader of momentRange gets the number. On an Action with no creature: 0 (anywhere, or the Action's Distance).
    const expr = String(this.momentRangeExpr ?? "").trim();
    if (expr) {
      const stored = this.momentRange, self = this;
      try { Object.defineProperty(this, "momentRange", { configurable: true, enumerable: true, set() { /* the formula decides */ }, get() { const actor = self.parent?.parent; if (!actor?.system) return stored; const v = evalExpr(expr, actor); return Number.isFinite(v) ? Math.max(0, Math.trunc(v)) : stored; } }); } catch (e) { /* keep the number */ }
    }
  }

  static defineSchema() {
    return {
      description: new HTMLField(),
      category: str(),
      level: int(0, 0),
      traits: traitsField(TWOD12.actionTraits),
      targets: str(),
      distance: str(),
      requirements: str(),
      trigger: str(),
      reaction: bool(),
      reactionKind: choice({ interrupt: "Interrupt", trigger: "Trigger" }, "trigger"),
      // v0.0.261 (Lucas, Divine Intervention): a Reaction with a moment is offered by itself when the moment comes (within this many squares; 0: anywhere)
      momentRangeExpr: str(),   // v0.0.359 (Lucas: "the Reaction's Within is still not a formula"): Within as a formula (pow+2, stage, speed/2); empty: the number
      moment: choice(TWOD12.moments, ""), momentRange: int(0, 0), momentThreat: bool(),   // v0.0.303: only a creature you threaten (Opportunity Attack)
     
      // v0.0.272 (pack RX): the Reaction's owner counts as the creature of the moment too ("you or an ally"); whom the Reaction is used on
      reactionUse: bool(),   // v0.0.633 (I4 slice 2, Judge's 0R): not a Reaction, but its cheapest Version is used as one at its Moment
      momentSelf: bool(), momentTarget: choice(TWOD12.momentTargets, "subject"),
      // the Bestiary's rebuild (2026-11-25): what the moment needs: the pool that took damage (B Vigor, M Resolve), the owner's state after it
      // (Bloodied, Strained), the subject's Tag (a word of the world's Tags: "goblin")
      engagedOk: bool(),   // v0.0.520 (the cleanup audit, B3-025): its [Ranged] roll isn't Doomed for being Engaged (the card says so: Drawing Light)
      reqFlank: bool(),   // the Bestiary's rebuild: its Requirement "it flanks the target" (actions.mjs; flanking.mjs flankingFor)
      momentPool: choice({ "": "Any", B: "Vigor", M: "Resolve" }, ""), momentState: choice({ "": "Any", bloodied: "Bloodied", strained: "Strained" }, ""), momentTag: str(),
      flavor: str(),
      area: str(),
      setup: str(),
      // The Area, as the Place Area button uses it: size, shape, how far it can be placed (0 = around you), who it targets, and its options.
      areaCfg: new SchemaField({
        size: int(0, 0),
        shape: choice({ emanation: "Emanation", burst: "Burst", line: "Line" }, "emanation"),
        within: int(0, 0),
        targets: choice({ all: "All", allies: "Allies", enemies: "Enemies" }, "all"),
        center: bool(),
        keep: bool(),
        rounds: int(0, 0),
        withinRange: choice({ "": "A number of squares", normal: "The weapon's normal range", far: "The weapon's far range", maximum: "The weapon's maximum range" }, ""),   // v0.0.159
        ht: str()   // Hazardous Terrain patterns of the area it leaves ("entering+turn"; empty: none)
      }),
      prerequisites: str(),
      vs: choice(TWOD12.vsChoices),
      // the core rework batch 2 (book, Chapter 2, Effect Timing): the card's Bloodied and Strained lines: after the Tiers (this Action's damage counts)
      // or above the roll ("Before": the target must already be so); their buttons run after the damage lands on a target in that state (ccdamage.mjs)
      stateLines: new SchemaField({ bloodied: str(), strained: str(), bloodiedBefore: str(), strainedBefore: str() }),
      frequency: choice(TWOD12.frequencies),
      escalation: int(0, 0),   // the Escalation it costs on top of its AP (an Escalation Action); 0: none
      ranks: str(),   // v0.0.604 (the book, Chapter 10, a trial): a spell's minimum ranks, printed on its bar ("Fire 1 • Evocation 1")
      bloodRelease: bool(),   // v0.0.604 (the Sorcerer's Stoke): using it readies the release of its user's bloodline stacks into its next matching Action (blood.mjs)
      // v0.0.411 (pack F2, the card's look): a Structure card (book/cards/stage0): its own labeled lines before the roll (Judged, Smite dice) and its
      // Special after it; the card draws them under their labels (an old card's prose stays the description)
      structure: bool(), lines: new ArrayField(new SchemaField({ label: str(), text: str() })), special: str(),
      linesAfter: new ArrayField(new SchemaField({ label: str(), text: str() })),   // v0.0.604: its labeled lines after the Tiers and the Special (a spell's Overcast)
      // pack TALENTS-PT: momentSplit "half":
      // used for its moment, the held damage is split with its user, half (rounded up, each damage type on its own) to the user (share.mjs)
      momentSplit: choice({ "": "None", half: "Half to you (rounded up)", halve: "The creature takes half (rounded up)", lands: "It lands even if its creature goes Down" }, ""),   // v0.0.640: lands (Dying Flare)   // v0.0.535 (Shield of Faith): halve
      momentMarked: str(),   // v0.0.535 (Shield of Faith: "The creature you Judged would damage..."): the triggering creature must be the one you marked with this kind ("judge")
      marksTarget: bool(), markKind: str(),   // v0.0.409 (pack F2): "judge": the mark is Judged (Judge: it counts as Profane for its marker)
      basicAttack: bool(),   // v0.0.216 (Lucas): an NPC's Basic attack: used when an Action calls for a Weapon Attack (NPCs have none)
      basicRating: choice({ terrible: "Terrible", low: "Low", medium: "Medium", high: "High", extreme: "Extreme" }, "medium"),   // v0.0.291 (PACK NPC-SHEET): the Basic attack's rating (the Bestiary's suggested average; the dice stay the GM's)
      weaponUse: choice(TWOD12.weaponUses, ""),
      weaponNeeds: choice(TWOD12.weaponNeeds, ""),   // v0.0.444: the property its weapon must have (Darting Blade: Light)   // v0.0.207: which weapon a Weapon Action uses (Pummel: only the Fists; Leg Sweep: a kick)
      automation: choice(TWOD12.automationRanks, ""), automationNote: str(),   // v0.0.215: what is done by hand (the diamond tooltip)
      ...rulesFields(),
      versions: new ArrayField(
        new SchemaField({
          ap: int(1, 0),   // 0: a 0 AP Action (only on your turn), or a 0R Reaction
          // a Split Action's versions ("weapon" / "power"); v0.0.409 (pack F2): any other text is an Art's Mode (its name), with its own traits,
          // Distance, Target and roll (empty: the Action's); "" for the others
          mode: str(), modeTraits: new ArrayField(str()), modeDistance: str(), modeTargets: str(), modeVs: str(),
          special: str(),   // v0.0.411: a Structure block's Special line (Judge's 0 AP: when it can be used)
          // v0.0.613 (card-structure part 3 revised, mockup I9 C): a costlier Version that writes what it adds ("As the 2 AP Version, with ..."):
          // adds (that sentence), base (the AP of the Version it builds on), face (the card's lines for it, as the book writes them); its tiers,
          // effects and critical stay resolved (what Foundry rolls); extraLines: a block's own labeled lines (Smite's Afterglow)
          adds: str(), base: int(0, 0), face: new ArrayField(new SchemaField({ label: str(), text: str() })), extraLines: new ArrayField(new SchemaField({ label: str(), text: str() })),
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

/** Armor (Round 12): its category gives the Armor value (Light 1, Medium 2, Heavy 3), a rare armor adds a bonus, a Warded one adds Ward. Worn: the one in use. */
export class ArmorData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: new HTMLField(),
      category: choice({ light: "Light", medium: "Medium", heavy: "Heavy" }, "light"),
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
    return { description: new HTMLField(), quantity: int(1, 0), weight: num(), cost: num(), ...rulesFields() };
  }
}

export class TalentData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: new HTMLField(), hover: str(), flavor: str(), category: str(), level: int(1, 0), frequency: choice(TWOD12.frequencies),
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
    return {
      description: new HTMLField(),
      hover: str(),   // short text shown on the chip of this effect in a roll (empty: autoHover / description)
      isCondition: bool(),
      valued: bool(),   // a condition with a value (Vulnerable 2): the value is kept on the effect on the creature
      valueMax: int(0, 0),   // v0.0.616 (Lucas, 2026-12-03: "Value on details tab needs a limit"): the most its value can be (0: no cap; Fireblood 3)
      selfApplied: bool(),
      automation: choice(TWOD12.automationRanks, ""), automationNote: str(),
      duration: new SchemaField({ type: choice(TWOD12.durationTypes, ""), rounds: int(1, 1) }),
      ...rulesFields(), ends: new ObjectField(), lifecycle: new ObjectField(),
      where: choice({ creature: "On a creature", map: "On the map (a Zone)" }, "creature"), zone: new ObjectField()
    };
  }
}
