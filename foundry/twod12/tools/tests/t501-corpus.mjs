// v0.0.745 (the Effect redesign, stage 1: the freeze; foundry/mockups/fx-redesign/final-spec.md section 6): the parity corpus shared by t501 (the
// frozen answers, lists and words), t502 (the frozen timing) (tools/words-table.mjs, which wrote the table, was deleted in v0.0.750). Every shipped rule, ending, Zone row and Reaction field
// (packs/_source; build the packs first), the rules written in book/cards (4.7), synthetic shapes (facts/engine-map.md section 4) and the contexts
// of engine-map section 4. Keys are names, never indexes, so a reordered corpus still compares. Call stubs() before importing a module.
import fs from "node:fs";
const ROOT = new URL("../../", import.meta.url);
const BOOK = new URL("../../../../book/cards/", import.meta.url);

/** The Foundry stand-ins the readers need (as t497 / t498). */
export function stubs() {
  const deep = () => new Proxy(function () {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()), construct: () => deep(), apply: () => deep() });
  globalThis.foundry = deep();
  Object.assign(globalThis.foundry, { utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)), escapeHTML: s => String(s), mergeObject: (a, b) => ({ ...a, ...b }) } });
  for (const n of ["Combat", "Combatant", "Actor", "Item", "ChatMessage", "TokenDocument", "Token", "Roll", "ActiveEffect", "Region", "JournalEntry", "Scene", "Application", "TextEditor"]) globalThis[n] ??= class { static create() {} };
  globalThis.Hooks = { on() {}, once() {} };
  globalThis.CONFIG = { Canvas: {}, TextEditor: { enrichers: [] }, statusEffects: [], specialStatusEffects: { BLIND: "blind" } };
  globalThis.game = { settings: { get: () => false }, user: { isGM: true, isActiveGM: true, id: "u", targets: new Set() }, items: [], packs: [], actors: [], combat: null, socket: { emit() {}, on() {} } };
  globalThis.ui = { notifications: { info() {}, warn() {}, error() {} } };
  globalThis.canvas = { ready: false, tokens: { placeables: [] } };
  globalThis.fromUuidSync = () => null;
}

const readJson = url => JSON.parse(fs.readFileSync(url, "utf8"));
const jsonIn = url => fs.readdirSync(url).filter(f => f.endsWith(".json")).sort().map(f => readJson(new URL(f, url)));

/**
 * The shipped hosts: every item in packs/_source with rules, ends or a zone, once by type and name (a PC's or an NPC's copy only when no pack has it), and
 * every Reaction (an Action with a moment). [{ name, pack, type, system }]
 */
export function shippedHosts() {
  const out = new Map();
  const add = (it, pack) => { const k = `${it.type}:${it.name}`; if (!out.has(k)) out.set(k, { key: `${pack.replace(/-item$/, "")}:${it.name}`, name: it.name, pack, type: it.type, system: it.system ?? {} }); };
  for (const pack of ["conditions", "effects", "features", "actions", "weapons", "classes"]) {
    const dir = new URL(`packs/_source/${pack}/`, ROOT);
    if (fs.existsSync(dir)) for (const d of jsonIn(dir)) add(d, pack);
  }
  for (const pack of ["npcs", "pcs"]) {
    const dir = new URL(`packs/_source/${pack}/`, ROOT);
    if (fs.existsSync(dir)) for (const d of jsonIn(dir)) for (const it of d.items ?? []) add(it, `${pack}-item`);
  }
  return [...out.values()];
}
/** v0.0.786 (the merge of pack-spell-cards): the hosts shipped after the freeze (Party 1's playtest Effects and Zones). The frozen answers (t501) and the
 *  words table Lucas approved (t506) have no row for them: both tests skip them by this list, until their words are shown to Lucas and added to the table. */
export const AFTER_FREEZE = new Set(["Heat Shimmer", "Heat Haze", "Fault Line", "Living Stone (Earth Gate)"]);
const partOn = v => v !== undefined && v !== null && v !== false && !(Array.isArray(v) && !v.length);
const hasEnds = s => Object.values(s?.ends ?? {}).some(partOn);
export const ruleHosts = () => shippedHosts().filter(h => Array.isArray(h.system.rules) && h.system.rules.length);
export const endHosts = () => shippedHosts().filter(h => hasEnds(h.system));
export const zoneHosts = () => shippedHosts().filter(h => Array.isArray(h.system.zone?.inside) && h.system.zone.inside.length);
export const reactionHosts = () => shippedHosts().filter(h => h.type === "action" && h.system.moment);
/** An ending's parts that are on (v0.0.750: the new part names: duration, save, originBecomes, theyUseAction, theyRoll, theyLeaveSquare, ...): [[part, value]]. */
export const endParts = ends => Object.entries(ends ?? {}).filter(([, v]) => partOn(v));
/** The words table's (and t501-frozen's) name of an ending part (the old Ends' keys). */
export const OLD_PART = { duration: "time", save: "save", originBecomes: "originState", theyUseAction: "action", theyRoll: "action", theyLeaveSquare: "leave", originStopsThreatening: "unthreatened", theyGainHigherGuard: "higherGuard", someoneEndsIt: "someone", originPlacesAgain: "recast" };
const ROW_KEY = { heals: "heal", hazardousTerrain: "ht", difficultTerrain: "diff", gainsGuard: "guard" };
/** A Zone's rows (8 on 5 Zones): [[row key, row]], keyed as the words table has them (carries[i] for the Effects it gives, heal, ht, diff, guard). */
export function zoneRowsOf(inside) {
  let c = 0;
  return (Array.isArray(inside) ? inside : []).map(r => [r.row === "givesEffect" ? `carries[${c++}]` : ROW_KEY[r.row] ?? r.row, r]);
}
/** The Reaction's moment fields, as the readers see them (moment.mjs collectReactions). */
export const momentFields = s => Object.fromEntries(Object.entries(s ?? {}).filter(([k, v]) => k.startsWith("moment") && v !== "" && v !== null && !(Array.isArray(v) && !v.length) && v !== false && v !== 0));

/** The rules written in book/cards (4.7): [{ key, name, file, rules }]. */
export function bookRules() {
  const out = [];
  for (const f of ["archer.json", "paladin.json", "set-aside/talents.json", ...fs.readdirSync(new URL("stage0/", BOOK)).filter(f => f.endsWith(".json")).sort().map(f => `stage0/${f}`)]) {
    const url = new URL(f, BOOK);
    if (!fs.existsSync(url)) continue;
    const d = readJson(url), cards = Array.isArray(d) ? d : d.cards ?? [];
    for (const c of cards) if (Array.isArray(c?.foundry?.rules) && c.foundry.rules.length) out.push({ key: `book:${f}:${c.name}`, name: c.name, file: f, rules: c.foundry.rules, ends: c.foundry.ends ?? null });
  }
  return out;
}

/** Synthetic shapes (engine-map section 4), in the new shapes (v0.0.750: final-spec 2.1-2.10; written once from the old ones by the stage 5 key map; the keys are the old ones, so t501-frozen.json still compares). */
export const SYNTH_RULES = [
  ["act-empty", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 } }],
  ["act-all-strike", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["action:trait:strike"] }],
  ["act-all-ranged-strike", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["action:trait:ranged", "action:trait:strike"] }],
  ["act-any-melee-ranged", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: [{ or: ["action:trait:melee", "action:trait:ranged"] }] }],
  ["act-not-spell", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: [{ not: "action:trait:spell" }] }],
  ["act-all-any-not", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 2 }, when: ["action:trait:strike", "action:trait:melee", { not: "action:trait:spell" }] }],
  ["act-roll", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 } }],   // any roll: no term
  ["act-save", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { favored: true }, when: ["roll:save"] }],
  ["act-save-from-magical", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { favored: true }, when: ["roll:save", "source:trait:magical"] }],
  ["act-from-fire-spell", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: [{ or: ["source:path:fire", "source:trait:spell"] }] }],
  ["act-check", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["roll:check"] }],
  ["act-attrs-body", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: ["roll:attribute:body"] }],
  ["act-attrs-mind-appeal", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: [{ or: ["roll:attribute:mind", "roll:attribute:appeal"] }] }],
  ["act-name-shove", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["action:name:shove"] }],
  ["act-basic-shove", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["action:name:shove"] }],
  ["act-basic-shove-strike", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["action:name:shove", "action:trait:strike"] }],
  ["act-skill-stealth", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: ["roll:skill:stealth"] }],
  ["act-light", { ruleType: "rolls", whoseRolls: "theirs", extraDamage: [{ dice: "1d4", pool: "B", subtype: "Pi", tiers: [1, 2, 3] }], when: ["action:trait:weapon", "weapon:property:light"] }],
  ["act-twohanded-t3", { ruleType: "rolls", whoseRolls: "theirs", extraDamage: [{ dice: "2", pool: "B", tiers: [3] }], when: ["action:trait:melee", "weapon:property:two-handed"] }],
  ["act-dmg-round", { ruleType: "rolls", whoseRolls: "theirs", oncePer: "round", extraDamage: [{ dice: "[Boons]d4!", pool: "M", subtype: "Ps", tiers: [1, 2, 3] }], when: ["action:trait:strike"] }],
  ["act-against-melee", { ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { boons: 1, named: "field" }, when: ["action:trait:melee"] }],
  ["act-against-dmg", { ruleType: "rolls", whoseRolls: "againstThem", extraDamage: [{ dice: "1d6", pool: "B", subtype: "Pi", tiers: [1, 2, 3] }], when: ["action:trait:strike"] }],
  ["act-against-notorigin-dmg", { ruleType: "rolls", whoseRolls: "againstThem", extraDamage: [{ dice: "1d6", pool: "B", tiers: [2, 3] }], when: [{ not: "user:is:origin" }] }],
  ["act-vs-origin", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: ["target:is:origin"] }],
  ["act-vs-notorigin", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1, timesValue: true }, when: [{ not: "action:targets:origin" }] }],
  ["act-vs-marked", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["action:trait:strike", "target:mark:marked"] }],
  ["act-vs-target", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["action:trait:strike", "target:is:aim"] }],
  ["act-next", { id: "nx", ruleType: "rolls", whoseRolls: "theirs", nextRollOnly: true, boonsAndBanes: { boons: 1 }, when: ["action:trait:strike"] }],
  ["act-ign-range", { ruleType: "rolls", whoseRolls: "theirs", ignores: { rangeBanes: "one" }, when: ["action:trait:projectile"] }],
  ["act-ign-engaged", { ruleType: "rolls", whoseRolls: "theirs", ignores: { engagedBane: true }, raisesOwnCover: true, when: ["action:trait:ranged"] }],
  ["act-ign-daunted", { ruleType: "rolls", whoseRolls: "theirs", ignores: { conditions: ["daunted"] } }],
  ["act-emp", { ruleType: "rolls", whoseRolls: "theirs", empowered: { amount: 1 }, when: ["action:trait:spell"] }],
  ["act-note-body", { ruleType: "rolls", whoseRolls: "theirs", showsNote: { title: "Note", text: "a note" }, when: ["roll:attribute:body"] }],
  ["gate-minesc2", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: [{ atLeast: ["self:escalation", 2] }] }],
  ["gate-sees", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: ["self:sees:origin"] }],
  ["gate-self-bloodied", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["self:bloodied"] }],
  ["gate-target-strained", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["target:strained"] }],
  ["gate-moved", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["action:trait:ranged", "action:trait:strike", "self:moved-since-strike"] }],
  ["gate-stayed", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: [{ not: "self:left-square" }] }],
  ["gate-hascond-prone", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["self:effect:prone"] }],
  ["gate-lackscond-prone", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: [{ not: "self:effect:prone" }] }],
  ["gate-when-target-prone", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["target:condition:prone"] }],
  ["gate-when-esc", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: [{ atLeast: ["self:escalation", 2] }] }],
  ["gate-when-bad", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: [{ invalid: "bad term", why: "\"bad term\" can't be read" }, { invalid: "Prone", why: "\"Prone\" can't be read" }] }],
  ["moment-minap0", { ruleType: "atMoment", moment: "actionUse", does: "givesEffect", effect: { uuid: "Compendium.twod12.effects.Item.x", name: "X" }, when: ["action:path:fire"] }],
  ["moment-minap1", { ruleType: "atMoment", moment: "actionUse", does: "givesEffect", effect: { uuid: "Compendium.twod12.effects.Item.x", name: "X" }, when: ["action:path:fire", { atLeast: ["action:paid", 1] }] }],
  ["moment-minap2", { ruleType: "atMoment", moment: "actionUse", does: "givesEffect", effect: { uuid: "Compendium.twod12.effects.Item.x", name: "X" }, when: ["action:path:fire", { atLeast: ["action:paid", 2] }] }],
  ["moment-minap3", { ruleType: "atMoment", moment: "actionUse", does: "givesEffect", effect: { uuid: "Compendium.twod12.effects.Item.x", name: "X" }, when: ["action:path:fire", { atLeast: ["action:paid", 3] }] }],
  ["moment-minap4", { ruleType: "atMoment", moment: "actionUse", does: "givesEffect", effect: { uuid: "Compendium.twod12.effects.Item.x", name: "X" }, when: ["action:path:fire", { atLeast: ["action:paid", 4] }] }],
  ["moment-basic-shove", { ruleType: "atMoment", moment: "actionUse", does: "givesEffect", effect: { uuid: "x", name: "X" }, when: ["action:name:shove"] }],
  ["moment-nofilter", { ruleType: "atMoment", moment: "actionUse", does: "givesEffect", effect: { uuid: "x", name: "X" } }],
  ["resist-own", { ruleType: "stats", stat: "immunity", subtype: "Fi", when: ["user:is:self"] }],
  ["resist-own-fire", { ruleType: "stats", stat: "resistance", subtype: "Fi", amount: 3, when: ["source:path:fire", "user:is:self"] }],
  ["resist-plain", { ruleType: "stats", stat: "resistance", subtype: "Sl", amount: 2 }],
  ["block-traits-move", { ruleType: "limits", blocksActions: true, when: ["action:trait:move"] }],
  ["block-basic", { ruleType: "limits", blocksActions: true, when: [{ or: ["action:name:evade", "action:name:shove"] }] }],
  ["block-freq-round", { ruleType: "limits", blocksActions: true, when: ["action:frequency:round"] }],
  ["block-except-key", { ruleType: "limits", blocksActions: true, when: ["action:trait:move", { not: "action:name:crawl" }] }],
  ["block-except-name", { ruleType: "limits", blocksActions: true, when: ["action:trait:move", { not: "action:name:break-free" }] }],
  ["block-empty", null],   // an empty block was nothing: no rule
  ["apcost-basic", { ruleType: "changesAction", what: "apCost", toAp: 0, when: ["action:name:lean", { equals: ["action:ap", 1] }] }],
  ["apcost-mark", { ruleType: "changesAction", what: "apCost", toAp: 0, when: ["action:name:judge", { equals: ["action:ap", 1] }, { atLeast: ["self:escalation", 2] }] }],
  ["line-any", { ruleType: "changesAction", what: "actionLine", cardLine: "either", line: "a line", when: ["action:name:basic-attack"] }],
  ["line-shove", { ruleType: "changesAction", what: "actionLine", line: "a line", when: ["action:name:shove"] }],
  ["grant-offers", { ruleType: "grants", action: { uuid: "C.actions.Stand", name: "Stand" }, actionAs: "offer" }],
  ["grant-offers-gated", { ruleType: "grants", action: { name: "Crawl" }, actionAs: "offer", when: ["self:bloodied"] }]
];
export const SYNTH_ENDS = [
  ["end-action-empty", { theyUseAction: true }],
  ["end-action-strike", { theyUseAction: { when: ["action:trait:strike"] } }],
  ["end-action-any", { theyUseAction: { when: [{ or: ["action:trait:melee", "action:trait:spell"] }] } }],
  ["end-action-not", { theyUseAction: { when: [{ not: "action:trait:move" }] } }],
  ["end-action-roll", { theyRoll: true }],
  ["end-action-roll-not", { theyRoll: { when: [{ not: "action:trait:strike" }] } }],
  ["end-action-save", { theyRoll: { when: ["roll:save"] } }],
  ["end-action-leave", { theyLeaveSquare: true }],
  ["end-action-after", { theyUseAction: { lastsThroughIt: true } }],
  ["end-action-target", { theyUseAction: { when: ["action:trait:strike", "action:targets:aim"] } }],
  ["end-mixed", { duration: { until: "rounds", rounds: 3 }, save: { attribute: "mind", dc: "origin", rolled: "withShakeOff", onTier2: "ends" }, originBecomes: ["down", "bloodied"], originStopsThreatening: true }]
];
export const SYNTH_ROWS = [
  ["row-ap3", [{ row: "difficultTerrain", affects: "everyone", when: [{ equals: ["cause:ap", 3] }] }]],
  ["row-tier3", [{ row: "gainsGuard", affects: "allies", amount: 2, when: [{ equals: ["cause:tier", 3] }] }]],
  ["row-trait-fire", [{ row: "givesEffect", affects: "enemies", effect: { uuid: "x", name: "X" }, when: ["cause:path:fire"] }]],
  ["row-not-ap1", [{ row: "hazardousTerrain", affects: "everyone", patterns: ["entering", "turn"], damage: [{ dice: "1", pool: "B" }], when: [{ not: { equals: ["cause:ap", 1] } }] }]],
  ["row-none", [{ row: "difficultTerrain", affects: "enemies" }]]
];


/** The roll contexts (engine-map section 4): traits as the readers get them (rollsource.mjs rollTraits and the Save / Check builders). */
export const ROLLS = [
  ["sheet", { traits: [] }],
  ["melee-strike", { traits: ["__action", "__name:basic-attack", "strike", "melee", "weapon", "__attack", "body"], basicKey: "basicWeaponAttack", name: "Basic Attack" }],
  ["melee-strike-light", { traits: ["__action", "__name:quick-cut", "strike", "melee", "weapon", "__attack", "__light", "instinct"], name: "Quick Cut" }],
  ["melee-strike-2h", { traits: ["__action", "__name:cleave", "strike", "melee", "weapon", "__attack", "__twohanded", "body"], name: "Cleave" }],
  ["ranged-projectile", { traits: ["__action", "__name:aimed-shot", "strike", "ranged", "weapon", "projectile", "__attack", "instinct"], name: "Aimed Shot" }],
  ["ranged-firearm", { traits: ["__action", "__name:fire", "strike", "ranged", "weapon", "firearm", "__attack", "instinct"], name: "Fire" }],
  ["fire-spell", { traits: ["__action", "__name:fire-bolt", "__path:fire", "__school:evocation", "spell", "magical", "ranged", "strike", "mind"], name: "Fire Bolt", ap: 2 }],
  ["fire-spell-1ap", { traits: ["__action", "__name:spark", "__path:fire", "__school:evocation", "spell", "magical", "mind"], name: "Spark", ap: 1 }],
  ["fire-spell-3ap", { traits: ["__action", "__name:blaze", "__path:fire", "__school:evocation", "spell", "magical", "area", "mind"], name: "Blaze", ap: 3 }],
  ["save-mind-magical", { traits: ["__save", "mind"], from: ["__action", "spell", "magical", "mind"] }],
  ["save-body-none", { traits: ["__save", "body"], from: null }],
  ["shake-off", { traits: ["__save"], from: null }],
  ["check-body", { traits: ["__check", "body"] }],
  ["check-stealth", { traits: ["__check", "instinct", "__skill:stealth"] }],
  ["initiative", { traits: ["__check", "instinct"] }],
  ["break-free", { traits: ["__action", "__attr", "body", "__name:break-free"], basicKey: "breakFree", name: "Break Free" }],
  ["advance-drag", { traits: ["move"], basicKey: "advance", name: "Advance" }],
  ["shove", { traits: ["__action", "__attr", "body", "__name:shove"], basicKey: "shove", name: "Shove" }],
  ["take-the-opening", { traits: ["__action", "__name:take-the-opening", "strike", "melee", "weapon"], name: "Take the Opening", freq: "encounter" }],
  ["seek", { traits: ["__action", "__check", "instinct", "__name:seek"], basicKey: "seek", name: "Seek" }],
  ["tumble", { traits: ["__action", "__name:tumble", "move", "instinct"], basicKey: "tumble", name: "Tumble" }],
  ["crawl", { traits: ["move"], basicKey: "crawl", name: "Crawl" }],
  ["stand", { traits: ["move"], basicKey: "stand", name: "Stand" }],
  ["evade", { traits: ["move"], basicKey: "safeMovement", name: "Evade" }],
  ["round-reaction", { traits: ["__action", "strike", "melee"], name: "Some Reaction", freq: "round" }],
  ["leaning", { traits: ["__action"], basicKey: "leaning", name: "Lean", ap: 1 }]
];
/** Who is targeted: none, one (Bloodied / Strained / Prone), two with the origin among them, the marked one. */
export const TARGETS = [["none", []], ["goblin", ["goblin"]], ["bloodied-orc", ["orc"]], ["origin-ogre", ["ogre"]], ["goblin+ogre", ["goblin", "ogre"]], ["wisp-strained", ["wisp"]]];
/** Gate contexts for gateWhyNot (the old keys; t497's shape). */
export function gateCtxs() {
  const B = ["seesOrigin", "selfBloodied", "selfStrained", "targetBloodied", "targetStrained", "movedSinceStrike", "stayedThisTurn", "targetAsLine"];
  const out = [["empty", {}]];
  for (let i = 0; i < 16; i++) {
    const c = { escalation: i % 4 };
    B.forEach((k, j) => { if ((i * 7 + j * 3) % 5 < 2) c[k] = k === "seesOrigin" ? i % 3 !== 0 : true; });
    c.statuses = new Set(i % 3 === 1 ? ["prone"] : i % 3 === 2 ? ["dazed", "prone"] : []);
    c.effectNames = new Set(i % 4 === 1 ? ["Rimebrand (2)"] : i % 4 === 2 ? ["Dazed"] : []);
    if (i % 6 === 3) c.originName = "Ogre Chieftain";
    out.push([`g${i}`, c]);
  }
  return out;
}
/** Zone / Aura contexts (zone.ctx, an Effect's context): none, each AP, a Tier, traits. */
export const ZONE_CTXS = [["none", null], ["ap1", { ap: 1 }], ["ap2", { ap: 2 }], ["ap3", { ap: 3, traits: ["__path:fire", "spell"] }], ["tier3", { tier: 3, ap: 2 }], ["fire-t1", { tier: 1, traits: ["__path:fire"] }]];
/** Damage sources for resistApplies: none (the sheet), the bearer's own with traits, another creature's. */
export const RESIST_SRCS = [["sheet", null], ["own-fire-spell", { own: true, traits: ["__path:fire", "spell"] }], ["own-fire", { own: true, traits: ["__path:fire"] }], ["own-none", { own: true, traits: [] }], ["other-fire-spell", { own: false, traits: ["__path:fire", "spell"] }]];

/** v0.0.746: Foundry's status list as twod12.mjs registers it ({ id, name }; bleed is named Lingering), for the facts' condition slugs. */
export function statusEffects() {
  const src = fs.readFileSync(new URL("module/twod12.mjs", ROOT), "utf8");
  const names = { bleed: "Lingering" };
  return [...src.matchAll(/\["([a-z-]+)", CI\(/g)].map(m => ({ id: m[1], name: names[m[1]] ?? m[1].split("-").map(w => w[0].toUpperCase() + w.slice(1)).join("-") }));
}
