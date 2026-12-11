// v0.0.745 (the Effect redesign, stage 1: the freeze; foundry/mockups/fx-redesign/final-spec.md section 6): the parity corpus shared by t501 (the
// frozen answers, lists and words), t502 (the frozen timing) and tools/words-table.mjs. Every shipped rule, ending, Zone row and Reaction field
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
const hasEnds = s => Object.values(s?.ends ?? {}).some(v => v && typeof v === "object" ? v.on : !!v);
export const ruleHosts = () => shippedHosts().filter(h => Array.isArray(h.system.rules) && h.system.rules.length);
export const endHosts = () => shippedHosts().filter(h => hasEnds(h.system));
export const zoneHosts = () => shippedHosts().filter(h => h.system.zone?.inside);
export const reactionHosts = () => shippedHosts().filter(h => h.type === "action" && h.system.moment);
/** An ending's parts that are on (39 on 28 hosts): [[part, value]]; `down` and `originState` are one part (the origin goes Down). */
export const endParts = ends => Object.entries(ends ?? {}).filter(([k, v]) => (v && typeof v === "object" ? v.on : !!v) && !(k === "down" && ends.originState?.on));
/** A Zone's rows (8 on 5 Zones): [[row key, row]]; carries[] counted once each (carry / carry2 are its synced copies). */
export function zoneRowsOf(inside) {
  const x = inside ?? {}, out = [];
  const carries = Array.isArray(x.carries) && x.carries.length ? x.carries : [x.carry, x.carry2].filter(Boolean);
  carries.forEach((c, i) => { if (c?.on) out.push([`carries[${i}]`, c]); });
  for (const k of ["heal", "ht", "diff", "guard"]) if (x[k]?.on) out.push([k, x[k]]);
  return out;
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

/** Synthetic rule shapes (engine-map section 4): each filter key alone and in pairs, empty, the markers, from, attrs, basic, minAp, own, the block lists, vs, gates. */
export const SYNTH_RULES = [
  ["act-empty", { kind: "act", bb: { on: true, boons: 1 } }],
  ["act-all-strike", { kind: "act", filter: { all: ["strike"] }, bb: { on: true, boons: 1 } }],
  ["act-all-ranged-strike", { kind: "act", filter: { all: ["ranged", "strike"] }, bb: { on: true, boons: 1 } }],
  ["act-any-melee-ranged", { kind: "act", filter: { any: ["melee", "ranged"] }, bb: { on: true, banes: 1 } }],
  ["act-not-spell", { kind: "act", filter: { not: ["spell"] }, bb: { on: true, boons: 1 } }],
  ["act-all-any-not", { kind: "act", filter: { all: ["strike"], any: ["melee"], not: ["spell"] }, bb: { on: true, boons: 2 } }],
  ["act-roll", { kind: "act", filter: { all: ["__roll"] }, bb: { on: true, boons: 1 } }],
  ["act-save", { kind: "act", filter: { all: ["__save"] }, bb: { on: true, favored: true } }],
  ["act-save-from-magical", { kind: "act", filter: { all: ["__save"] }, from: ["magical"], bb: { on: true, favored: true } }],
  ["act-from-fire-spell", { kind: "act", from: ["fire", "spell"], bb: { on: true, boons: 1 } }],
  ["act-check", { kind: "act", filter: { all: ["__check"] }, bb: { on: true, boons: 1 } }],
  ["act-attrs-body", { kind: "act", attrs: ["body"], bb: { on: true, banes: 1 } }],
  ["act-attrs-mind-appeal", { kind: "act", attrs: ["mind", "appeal"], bb: { on: true, banes: 1 } }],
  ["act-name-shove", { kind: "act", filter: { any: ["__name:shove"] }, bb: { on: true, boons: 1 } }],
  ["act-basic-shove", { kind: "act", filter: { basic: "shove" }, bb: { on: true, boons: 1 } }],
  ["act-basic-shove-strike", { kind: "act", filter: { basic: "shove", all: ["strike"] }, bb: { on: true, boons: 1 } }],
  ["act-skill-stealth", { kind: "act", filter: { any: ["__skill:stealth"] }, bb: { on: true, banes: 1 } }],
  ["act-light", { kind: "act", filter: { all: ["weapon", "__light"] }, dmg: { on: true, list: [{ dice: "1d4", pool: "B", sub: "Pi", tiers: [1, 2, 3] }] } }],
  ["act-twohanded-t3", { kind: "act", filter: { all: ["melee", "__twohanded"] }, dmg: { on: true, list: [{ dice: "2", pool: "B", tiers: [3] }] } }],
  ["act-dmg-round", { kind: "act", filter: { all: ["strike"] }, uses: "round", dmg: { on: true, list: [{ dice: "[Boons]d4!", pool: "M", sub: "Ps", tiers: [1, 2, 3] }] } }],
  ["act-against-melee", { kind: "act", dir: "against", filter: { any: ["melee"] }, bb: { on: true, boons: 1, name: "field" } }],
  ["act-against-dmg", { kind: "act", dir: "against", filter: { all: ["strike"] }, dmg: { on: true, list: [{ dice: "1d6", pool: "B", sub: "Pi", tiers: [1, 2, 3] }] } }],
  ["act-against-notorigin-dmg", { kind: "act", dir: "against", vs: "notorigin", dmg: { on: true, list: [{ dice: "1d6", pool: "B", tiers: [2, 3] }] } }],
  ["act-vs-origin", { kind: "act", vs: "origin", bb: { on: true, banes: 1 } }],
  ["act-vs-notorigin", { kind: "act", vs: "notorigin", bb: { on: true, banes: 1, byValue: true } }],
  ["act-vs-marked", { kind: "act", vs: "marked", filter: { all: ["strike"] }, bb: { on: true, boons: 1 } }],
  ["act-vs-target", { kind: "act", vs: "target", filter: { all: ["strike"] }, bb: { on: true, boons: 1 } }],
  ["act-next", { kind: "act", id: "nx", uses: "next", filter: { all: ["strike"] }, bb: { on: true, boons: 1 } }],
  ["act-ign-range", { kind: "act", filter: { all: ["projectile"] }, ign: { on: true, range: "one" } }],
  ["act-ign-engaged", { kind: "act", filter: { all: ["ranged"] }, ign: { on: true, engaged: true, coverHigher: true } }],
  ["act-ign-daunted", { kind: "act", ign: { on: true, daunted: true } }],
  ["act-emp", { kind: "act", filter: { all: ["spell"] }, emp: { on: true, emp: 1 } }],
  ["act-note-body", { kind: "act", filter: { all: ["body"] }, note: { on: true, title: "Note", text: "a note" } }],
  ["gate-minesc2", { kind: "act", bb: { on: true, boons: 1 }, gate: { minEsc: 2 } }],
  ["gate-sees", { kind: "act", bb: { on: true, banes: 1 }, gate: { sees: true } }],
  ["gate-self-bloodied", { kind: "act", bb: { on: true, boons: 1 }, gate: { selfState: "bloodied" } }],
  ["gate-target-strained", { kind: "act", bb: { on: true, boons: 1 }, gate: { targetState: "strained" } }],
  ["gate-moved", { kind: "act", filter: { all: ["ranged", "strike"] }, bb: { on: true, boons: 1 }, gate: { turnMove: "movedSinceStrike" } }],
  ["gate-stayed", { kind: "act", bb: { on: true, boons: 1 }, gate: { turnMove: "stayedThisTurn" } }],
  ["gate-hascond-prone", { kind: "act", bb: { on: true, boons: 1 }, gate: { hasCond: "Prone" } }],
  ["gate-lackscond-prone", { kind: "act", bb: { on: true, boons: 1 }, gate: { lacksCond: "Prone" } }],
  ["gate-when-target-prone", { kind: "act", bb: { on: true, boons: 1 }, gate: { when: ["target:cond:prone"] } }],
  ["gate-when-esc", { kind: "act", bb: { on: true, boons: 1 }, gate: { when: [{ gte: ["esc", 2] }] } }],
  ["gate-when-bad", { kind: "act", bb: { on: true, boons: 1 }, gate: { when: ["bad term", "Prone"] } }],
  ...[0, 1, 2, 3, 4].map(n => [`moment-minap${n}`, { kind: "moment", trigger: "afterAction", do: "grantEffect", fx: "Compendium.twod12.effects.Item.x", fxName: "X", filter: { all: ["fire"] }, minAp: n }]),
  ["moment-basic-shove", { kind: "moment", trigger: "afterAction", do: "grantEffect", fx: "x", fxName: "X", filter: { basic: "shove" } }],
  ["moment-nofilter", { kind: "moment", trigger: "afterAction", do: "grantEffect", fx: "x", fxName: "X" }],
  ["resist-own", { kind: "value", stat: "resist", rw: "immune", rwSub: "Fi", own: { on: true, traits: [] } }],
  ["resist-own-fire", { kind: "value", stat: "resist", rw: "resist", rwSub: "Fi", rwVal: 3, own: { on: true, traits: ["fire"] } }],
  ["resist-plain", { kind: "value", stat: "resist", rwSub: "Sl", rwVal: 2 }],
  ["block-traits-move", { kind: "limit", blockActions: { on: true, traits: ["move"] } }],
  ["block-basic", { kind: "limit", blockActions: { on: true, basic: ["safeMovement", "shove"] } }],
  ["block-freq-round", { kind: "limit", blockActions: { on: true, freqs: ["round"] } }],
  ["block-except-key", { kind: "limit", blockActions: { on: true, traits: ["move"], exceptBasic: ["crawl"] } }],
  ["block-except-name", { kind: "limit", blockActions: { on: true, traits: ["move"], exceptBasic: ["Break Free"] } }],
  ["block-empty", { kind: "limit", blockActions: { on: true } }],
  ["apcost-basic", { kind: "modact", mode: "apCost", targetBasic: "leaning", fromAp: 1, toAp: 0 }],
  ["apcost-mark", { kind: "modact", mode: "apCost", markKind: "judge", fromAp: 1, toAp: 0, gate: { minEsc: 2 } }],
  ["line-any", { kind: "modact", mode: "basicLine", lineText: "a line", gate: { targetState: "either" } }],
  ["line-shove", { kind: "modact", mode: "basicLine", targetBasic: "shove", lineText: "a line" }],
  ["grant-offers", { kind: "grant", itemType: "action", itemName: "Stand", item: "C.actions.Stand", amode: "offers" }],
  ["grant-offers-gated", { kind: "grant", itemType: "action", itemName: "Crawl", amode: "offers", gate: { selfState: "bloodied" } }]
];
/** Synthetic endings: the action part's shapes (empty, a filter, __roll, __save, __leave, after, a target). */
export const SYNTH_ENDS = [
  ["end-action-empty", { action: { on: true } }],
  ["end-action-strike", { action: { on: true, filter: { all: ["strike"] } } }],
  ["end-action-any", { action: { on: true, filter: { any: ["melee", "spell"] } } }],
  ["end-action-not", { action: { on: true, filter: { not: ["move"] } } }],
  ["end-action-roll", { action: { on: true, filter: { all: ["__roll"] } } }],
  ["end-action-roll-not", { action: { on: true, filter: { all: ["__roll"], not: ["strike"] } } }],
  ["end-action-save", { action: { on: true, filter: { all: ["__save"] } } }],
  ["end-action-leave", { action: { on: true, filter: { all: ["__leave"] } } }],
  ["end-action-after", { action: { on: true, after: true } }],
  ["end-action-target", { action: { on: true, filter: { all: ["strike"] }, targetUuid: "Actor.goblin" } }],
  ["end-mixed", { time: { on: true, mode: "rounds", rounds: 3 }, save: { on: true, attr: "mind", dc: "origin", when: "shakeOff", t2: "ends" }, originState: { on: true, states: ["down", "bloodied"] }, unthreatened: { on: true } }]
];
/** Synthetic rows: a row `when` for each context fact (engine-map section 4). */
export const SYNTH_ROWS = [
  ["row-ap3", { diff: { on: true, who: "all", when: ["context:ap:3"] } }],
  ["row-tier3", { guard: { on: true, who: "allies", formula: "2", when: ["context:tier:3"] } }],
  ["row-trait-fire", { carries: [{ on: true, who: "enemies", fx: "x", fxName: "X", when: ["context:trait:fire"] }] }],
  ["row-not-ap1", { ht: { on: true, who: "all", list: [{ dice: "1", pool: "B" }], when: [{ not: "context:ap:1" }] } }],
  ["row-none", { diff: { on: true, who: "enemies" } }]
];

/** The roll contexts (engine-map section 4): traits as the readers get them (rollsource.mjs rollTraits and the Save / Check builders). */
export const ROLLS = [
  ["sheet", { traits: [] }],
  ["melee-strike", { traits: ["__action", "__name:basic-attack", "strike", "melee", "weapon", "__attack", "body"], basicKey: "basicWeaponAttack", name: "Basic Attack" }],
  ["melee-strike-light", { traits: ["__action", "__name:quick-cut", "strike", "melee", "weapon", "__attack", "__light", "instinct"], name: "Quick Cut" }],
  ["melee-strike-2h", { traits: ["__action", "__name:cleave", "strike", "melee", "weapon", "__attack", "__twohanded", "body"], name: "Cleave" }],
  ["ranged-projectile", { traits: ["__action", "__name:aimed-shot", "strike", "ranged", "weapon", "projectile", "__attack", "instinct"], name: "Aimed Shot" }],
  ["ranged-firearm", { traits: ["__action", "__name:fire", "strike", "ranged", "weapon", "firearm", "__attack", "instinct"], name: "Fire" }],
  ["fire-spell", { traits: ["__action", "__name:fire-bolt", "spell", "fire", "magical", "ranged", "strike", "mind"], name: "Fire Bolt", ap: 2 }],
  ["fire-spell-1ap", { traits: ["__action", "__name:spark", "spell", "fire", "magical", "mind"], name: "Spark", ap: 1 }],
  ["fire-spell-3ap", { traits: ["__action", "__name:blaze", "spell", "fire", "magical", "area", "mind"], name: "Blaze", ap: 3 }],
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
export const ZONE_CTXS = [["none", null], ["ap1", { ap: 1 }], ["ap2", { ap: 2 }], ["ap3", { ap: 3, traits: ["fire", "spell"] }], ["tier3", { tier: 3, ap: 2 }], ["fire-t1", { tier: 1, traits: ["Fire"] }]];
/** Damage sources for resistApplies: none (the sheet), the bearer's own with traits, another creature's. */
export const RESIST_SRCS = [["sheet", null], ["own-fire-spell", { own: true, traits: ["fire", "spell"] }], ["own-fire", { own: true, traits: ["fire"] }], ["own-none", { own: true, traits: [] }], ["other-fire-spell", { own: false, traits: ["fire", "spell"] }]];

/** v0.0.746: Foundry's status list as twod12.mjs registers it ({ id, name }; bleed is named Lingering), for the facts' condition slugs. */
export function statusEffects() {
  const src = fs.readFileSync(new URL("module/twod12.mjs", ROOT), "utf8");
  const names = { bleed: "Lingering" };
  return [...src.matchAll(/\["([a-z-]+)", CI\(/g)].map(m => ({ id: m[1], name: names[m[1]] ?? m[1].split("-").map(w => w[0].toUpperCase() + w.slice(1)).join("-") }));
}
