// v0.0.752 (the Effect redesign, stage 6: the editor as a listing; foundry/mockups/fx-editor/, final-spec 2.10, fx-picker/decisions.md 1 to 11).
// Pure (the tests load it); imports facts.mjs and fxrules.mjs only; fxsheet.mjs draws it.
//   - a rule as its listing: one line for each thing it holds (its heads, each top-level term of its `when`, each part), in the sentence's order,
//     each with its keyword (on, if, unless, or, does, value, limit…; a run of one keyword shows it once), its words and its stored name;
//   - the lines' parts: the key paths each owns (t493: every key of a type is in one line; every control writes a path of its line);
//   - the `when` edits (add in the sentence's order, an "or", "unless", a value, a number, remove);
//   - the families a rule can read (the "+ Add › Only when…" menu, and the code view's completion): only those every part of the rule reads.
import { REGISTRY, POINTS, SLOTS, NUM_OPS, HOST_SUBJECTS, parseFact, termWords, slugTable, slugLabel, termIssues, toSlug } from "./facts.mjs";
import * as R from "./fxrules.mjs";

const isObj = v => !!v && typeof v === "object" && !Array.isArray(v);
const cap = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const plain = t => R.plainText(t ?? "");
const refN = (x, ctx, d) => ctx?.names?.[x?.uuid] || x?.name || d;

/* ------------------------------------------------------------------ the ten types, in words (the new rule's list, the rule's head line) */
export const TYPE_LIST = [
  ["rolls", "On matching Rolls", "Boons, Banes, extra damage, what a roll ignores"], ["stats", "A number on the sheet", "Defense, Speed, Guard, Resistance, Weakness…"],
  ["actionPoints", "Action Points", "more, fewer or lost AP"], ["atMoment", "At a moment", "damage, an Effect, an Action or a message when something happens"],
  ["grants", "Grants", "an Effect or an Action while it lasts"], ["changesAction", "Changes an Action", "a card line, a cost, a weapon property"],
  ["limits", "Limits", "what they can't do, how they move"], ["senses", "Senses", "sight, light, how they are perceived"],
  ["aura", "An Aura", "an area around them, with rows"], ["coreBehavior", "A core behavior", ""]
];
export const TYPE_NAME = Object.fromEntries(TYPE_LIST.map(([k, n]) => [k, n]));

/* ------------------------------------------------------------------ a stored value in short (the grey name at the right) */
const short = v => (Array.isArray(v) ? `[${v.map(short).join(", ")}]` : isObj(v) && (v.uuid || v.name) ? `“${v.name || v.uuid}”` : isObj(v) ? Object.entries(v).filter(([, x]) => x !== false && x !== "" && x !== 0 && !(Array.isArray(x) && !x.length)).map(([k, x]) => (x === true ? k : `${k} ${short(x)}`)).join(", ") : String(v));
export const storedOf = (key, v) => (v === true ? key : `${key}: ${short(v)}`);
/** A term as the code writes it, in short: `action:trait:fire`, `not: action:with-release`, `atLeast: [action:paid, 2]`. */
export const termStored = t => (typeof t === "string" ? t : !isObj(t) ? JSON.stringify(t) : t.not !== undefined ? `not: ${termStored(t.not)}`
  : Array.isArray(t.or) ? `or: ${t.or.map(termStored).join(" | ")}` : Array.isArray(t.and) ? `and: ${t.and.map(termStored).join(" | ")}`
  : (k => (k ? `${k}: [${t[k][0]}, ${t[k][1]}]` : JSON.stringify(t)))(NUM_OPS.find(k => Array.isArray(t[k]))));

/* ------------------------------------------------------------------ each type's lines (parts) */
// A line: key; kw (its first word); title (its "+ Add" words); paths (the rule's keys it owns); pre (before the `when` lines); head (always there
// while it applies, never removed); applies(r, m); words(r, ctx); seed(r, m) (what "+ Add" writes: { key: value }).
const L = (key, kw, title, o = {}) => ({ key, kw, title, paths: o.paths ?? [key], pre: !!o.pre, head: !!o.head, applies: o.applies ?? (() => true), words: o.words ?? (() => title.toLowerCase()), seed: o.seed ?? (() => ({ [key]: PART_NEW[key]?.() ?? true })) });
/** The default each part, ending and optional key gets when it is added (the editor's "+ Add"). */
export const PART_NEW = {
  boonsAndBanes: () => ({ boons: 1 }), empowered: () => ({ amount: 1 }), extraDamage: () => [{ dice: "1d4", pool: "B", tiers: [1, 2, 3] }], lessDamage: () => ({ dice: "1d6" }), ignores: () => ({ lowCover: true }),
  raisesOwnCover: () => true, flanksWithAnyAlly: () => true, ignoresGuard: () => "all", showsNote: () => ({ title: "", text: "" }),
  blocksActions: () => true, cantReactToOrigin: () => true, cantWillinglyMove: () => true, movement: () => ({ direction: "closerToOrigin", is: "difficultTerrain" }), movementMode: () => ({ mode: "climb", is: "native" }),
  allTerrainDifficult: () => true, ignoresDifficultTerrain: () => true, passesThroughCreatures: () => true, creaturesNotDifficultTerrain: () => true,
  movementTriggersNoReactions: () => true, actionsTriggerNoReactions: () => true, cantUseConsumables: () => true, chosenWhenApplied: () => true, firstSquareOnly: () => true, spaceBlocksEnemies: () => true,
  light: () => ({ bright: 1, dim: 2, color: "#ffd27a", alpha: 0.5 }), givesSense: () => ({ name: "Sense", range: 6, perceivesAs: "hidden" }),
  timesValue: () => true, endsAtTurnEnd: () => true, restFromNextRegain: () => true, exceptOrigin: () => true, nextRollOnly: () => true, always: () => true,
  distinctTargets: () => true, askOnHud: () => true, withCauseWeapon: () => true, damageSubtype: () => "Bl", asReaction: () => true, message: () => ({ to: "ownersAndGm", text: "" }), effectValue: () => ({ how: "raiseTo", amount: 1 }),
  effect: () => ({}), action: () => ({}), lastsThroughIt: () => true, alsoOrigin: () => true, drawn: () => false, oncePer: () => "round", tierRiders: () => [{ tiers: [3], text: "" }],
  sight: () => "obscured", named: () => "field", minimum: () => 1, alliesWithin: () => 2, cardLine: () => "bloodied", line: () => "", secondUseOf: () => "",
  criticalText: () => "", effectsText: () => "",
  // the endings (final-spec 2.2, Ends)
  duration: () => ({ until: "rounds", rounds: 1 }), save: () => ({ attribute: "betterOfBodyInstinct", dc: 13, rolled: "endOfTurn", onTier2: "ends" }), originBecomes: () => ["down"],
  theyUseAction: () => true, theyRoll: () => true, theyLeaveSquare: () => true, originStopsThreatening: () => true, theyGainHigherGuard: () => true, answeredActionOver: () => true,
  originSustains: () => ({ ap: 1 }),
  someoneEndsIt: () => ({ who: "origin", ap: 1 }), originPlacesAgain: () => true
};
const theirs = r => (r.whoseRolls ?? "theirs") === "theirs", notSaves = r => r.whoseRolls !== "savesAgainstThem";
const amountW = a => R.formulaWords(String(a ?? ""));
const STAT_W = { material: "Material worn (Natural Armor)", coverGiven: "Cover given (in the way)", sizeRank: "Size Rank (for Requirements)", surgeStart: "Starting Surge", overcastRank: "Affinity for Overcast", defense: "Defense", speed: "Speed", guard: "Guard", rally: "Rally Points", attributes: "Attributes", frequencyUses: "Frequency uses", resistance: "Resistance", weakness: "Weakness", immunity: "Immunity" };
const DEF_W = { every: "every Defense", armor: "Armor Defense", ward: "Ward Defense", body: "the Body Defense", mind: "the Mind Defense", appeal: "the Appeal Defense", instinct: "the Instinct Defense", steadiness: "Steadiness" };
const COUNT_W = { bonus: "a bonus", increase: "an increase", setTo: "set to the number", atMost: "at most the number" };
const HOW_W = { moreAtTurnStart: "at the start of each of their turns", regainsLess: "when they regain AP at the end of their turn", losesNow: "now, once" };
export const MOMENT_W = { turnStart: "at the start of each of their turns", turnEnd: "at the end of each of their turns", encounterStart: "at the start of each encounter", actionUse: "after they use an Action", damage: "when they deal damage", stateChange: "when a creature becomes Bloodied or Strained, or goes Down", actionRoll: "when an Action's roll gets its Tier", effectGain: "when a creature gains an Effect" };
// v0.0.771 (stage 7b): a stateChange or actionRoll rule's moment in its old words, from its terms (fxrules.mjs momentTerms' label)
const SAID_W = { "Enemy Strike miss": "when an enemy misses them with a Strike", "Origin gains Prone/Hindered": "when their origin gains Prone or Hindered" };
const momentW = r => R.momentThey(r) || (SAID_W[R.momentLabel(r)] ?? MOMENT_W[r.moment] ?? r.moment);
const WHAT_W = { chargeLine: "a Charge's straight line", toll: "a price on an Action, or it is cut short", distance: "an Action's Distance", traits: "an Action's traits", useOption: "a choice before the roll, once a day", rollChoice: "the Modifier an Action rolls", surgeCost: "an Action's Surge cost", actionLine: "an Action's card line", apCost: "an Action's AP cost", evadeSquares: "the Evade distance", weaponProperty: "a weapon's property", startingMastery: "a starting Mastery", actionText: "an Action's text" };
const needsAmount = r => !["immunity", "frequencyUses", "material", "coverGiven"].includes(r.stat);
const onEffect = m => !m?.host || m.host === "effect";   // v0.1.3 (H4): with no moment, only an Effect gives uses (fxrules.mjs idleIssues)
const usesNoMoment = (r, m) => !!r.action && r.actionAs === "uses" && onEffect(m);
const doesW = (r, ctx) => (r.does === "damage" ? `deals ${r.dice || "…"}${r.pool ? ` [${r.pool === "M" ? "R" : "V"}]` : ""}${r.subtype ? ` ${slugLabel("subtype", r.subtype) || r.subtype}` : ""} damage`
  : r.does === "givesEffect" ? `gives ${refN(r.effect, ctx, "an Effect (drop one)")}` : r.does === "postsMessage" ? `posts “${r.message?.text || "…"}”` : r.does === "copiesApplied" ? "gains the same, for as long" : r.does === "offersAction" ? `offers ${refN(r.action, ctx, "an Action (drop one)")} for ${r.apCost ?? 0} AP${r.asReaction ? ", as a Reaction" : ""}` : "raises their Escalation by 1");
const LIMIT_W = { blocksActions: "blocks the Actions its “if” lines name", cantReactToOrigin: "can't use Reactions its origin triggers", cantWillinglyMove: "can't willingly move", allTerrainDifficult: "all terrain is Difficult Terrain", ignoresDifficultTerrain: "ignores Difficult Terrain", passesThroughCreatures: "passes through creatures without Collision", creaturesNotDifficultTerrain: "creatures aren't Difficult Terrain", movementTriggersNoReactions: "its movement triggers no enemy Reactions", actionsTriggerNoReactions: "its Actions trigger no enemy Reactions", cantUseConsumables: "can't use consumables", chosenWhenApplied: "blocks what is chosen when it is applied" , firstSquareOnly: "Difficult Terrain: only its first square a movement is free (with Ignores Difficult Terrain)", spaceBlocksEnemies: "no enemy moves through its space, even Bloodied"};

export const TYPE_LINES = {
  rolls: [
    L("whoseRolls", "on", "Whose rolls", { pre: true, head: true, words: r => (theirs(r) ? "the Rolls they make" : notSaves(r) ? "Rolls made against them" : "Saves against their Actions") }),
    L("boonsAndBanes", "does", "Boons and Banes", { words: r => R.partSummary(r, "boonsAndBanes") }),
    L("empowered", "does", "Empowered", { applies: theirs, words: r => R.partSummary(r, "empowered") }),
    L("ignores", "does", "Ignores Cover, range or Engaged", { applies: theirs, words: r => `ignores ${R.partSummary(r, "ignores")}` }),
    L("ignoresGuard", "does", "Ignores Guard", { applies: theirs, words: r => (r.ignoresGuard === "all" ? "ignores all Guard" : `ignores ${r.ignoresGuard ?? "…"} Guard`) }),   // v0.0.852 (M4)
    L("raisesOwnCover", "does", "Raises their own Cover", { applies: theirs, words: () => "raises their own Cover by one level, up to High" }),
    L("flanksWithAnyAlly", "does", "Flanks with any ally", { applies: theirs, words: () => "flanks with any ally who threatens the target" }),
    L("extraDamage", "adds", "Extra damage", { applies: r => notSaves(r) || r.extraDamage, words: r => R.partSummary(r, "extraDamage") }),
    L("lessDamage", "does", "Less damage", { applies: theirs, words: r => R.partSummary(r, "lessDamage") }),   // v0.0.864 (E6)
    L("showsNote", "shows", "Shows a note", { applies: r => notSaves(r) || r.showsNote, words: r => `the note “${r.showsNote?.title || "…"}”` }),
    L("oncePer", "limit", "Once a round", { applies: r => (notSaves(r) && !r.nextRollOnly) || r.oncePer, words: () => "once a round" }),
    L("oneTarget", "to", "Only one target takes it", { applies: r => !!r.extraDamage && r.oncePer === "round" && r.whoseRolls === "theirs", seed: () => ({ oneTarget: true }), words: () => "one of the Action's targets takes the extra damage: its user picks which" }),   // v0.1.43
    L("nextRollOnly", "limit", "On the next roll only", { applies: r => (notSaves(r) && !r.oncePer) || r.nextRollOnly, words: () => "on the next roll only, then it is spent" })
  ],
  stats: [
    L("stat", "changes", "What changes", { pre: true, head: true, words: r => STAT_W[r.stat] ?? r.stat }),
    L("defense", "which", "Which Defense", { pre: true, head: true, applies: r => r.stat === "defense", words: r => DEF_W[r.defense] ?? r.defense }),
    L("subtype", "type", "The damage type", { pre: true, head: true, applies: r => ["resistance", "weakness", "immunity"].includes(r.stat), words: r => (r.subtype ? slugLabel("subtype", toSlug("subtype", r.subtype)) : "choose a damage type") }),
    L("material", "counts as", "The material", { pre: true, head: true, applies: r => r.stat === "material", words: r => `wearing ${slugLabel("material", r.material)}` }),
    L("coverLevel", "gives", "The cover it gives", { pre: true, head: true, applies: r => r.stat === "coverGiven", words: r => `${(R.COVER_GIVEN[r.coverLevel] ?? r.coverLevel).replace(/^./, c => c.toLowerCase())} to the creatures behind them` }),   // v0.0.869 (E15)
    L("attributes", "which", "Which Attributes", { pre: true, head: true, applies: r => r.stat === "attributes", words: r => (r.attributes ?? []).map(a => slugLabel("attribute", a)).join(" and ") || "choose the Attributes" }),
    L("fromRank", "limit", "From an Affinity on", { applies: r => r.stat === "overcastRank", seed: () => ({ fromRank: 2 }), words: r => `once it is ${r.fromRank} or higher` }),   // v0.0.939
    L("frequency", "gives", "Which Frequency", { pre: true, head: true, applies: r => r.stat === "frequencyUses", words: r => (r.frequency === "encounter" ? "their Encounter Actions a second time" : "their Round Actions twice a round") }),
    L("amount", "value", "The amount", { head: true, applies: needsAmount, words: r => (r.stat === "rally" ? `each Rally Point heals ${amountW(r.amount)} more` : amountW(r.amount)) }),
    L("countsAs", "counts as", "Counts as", { head: true, applies: r => ["defense", "speed"].includes(r.stat), words: r => COUNT_W[r.countsAs] ?? r.countsAs }),
    L("named", "named", "A named bonus", { applies: r => ["defense", "speed"].includes(r.stat) && r.countsAs === "bonus", words: r => `a ${cap(r.named)} bonus` }),
    L("timesValue", "value", "Times its value", { applies: r => ["defense", "speed", "attributes"].includes(r.stat), words: () => "times its value" }),
    L("minimum", "minimum", "A lowest Speed", { applies: r => r.stat === "speed", words: r => `never under ${r.minimum}` }),
    L("alliesWithin", "allies", "Their allies around them", { applies: r => r.stat === "rally", words: r => `and their allies within ${r.alliesWithin} squares` })
  ],
  actionPoints: [
    L("how", "on", "When", { pre: true, head: true, words: r => HOW_W[r.how] }),
    L("amount", "value", "The amount", { head: true, words: r => `${r.how === "regainsLess" ? "regains " : r.how === "losesNow" ? "loses " : ""}${amountW(r.amount)} AP${r.how === "regainsLess" ? " less" : r.how === "moreAtTurnStart" ? " more" : ""}` }),
    L("timesValue", "value", "Times its value", { words: () => "times its value" }),
    L("endsAtTurnEnd", "limit", "Ends once they spend AP", { applies: r => r.how === "regainsLess", words: () => "ends after they spend AP" }),
    L("restFromNextRegain", "limit", "The rest comes off their next regain", { applies: r => r.how === "losesNow", words: () => "what they can't lose now comes off their next regain" })
  ],
  atMoment: [
    L("moment", "on", "The moment", { pre: true, head: true, words: momentW }),
    L("does", "does", "What it does", { head: true, paths: ["does", "effect", "dice", "pool", "subtype", "message", "action", "apCost", "asReaction"], words: doesW }),
    // v0.1.3: each moment reads it; "+ Add" offers it after an Action only, and one written in { } stays (tidyRule)
    L("effectValue", "value", "Sets or raises its value", { applies: r => (["actionUse", "stateChange"].includes(r.moment) || !!r.effectValue) && r.does === "givesEffect", words: r => `${r.effectValue.how === "halfLevel" ? "becomes half their level" : `${r.effectValue.how === "raiseBy" ? "rises by" : "becomes at least"} ${r.effectValue.amount ?? 1}`}${r.effectValue.max ? `, ${r.effectValue.max} at most` : ""}` }),
    L("givesTo", "to", "The target gains it", { applies: r => R.GIVES_TARGET.includes(r.moment) && r.does === "givesEffect", seed: () => ({ givesTo: "target" }), words: r => (r.moment === "stateChange" ? "given to that creature, not to them" : r.anyTarget ? "given to each target, not to them" : "given to the target, not to them") }),
    L("against", "against", "Against the target", { applies: r => r.moment === "actionRoll" && r.does === "givesEffect" && !r.givesTo, seed: () => ({ against: "target" }), words: () => "against the creature the roll was against" }),
    L("anyTarget", "asks", "One of the targets is enough", { applies: r => R.asksEach(r), seed: () => ({ anyTarget: true }), words: () => "asked once for the Action: one of its targets is enough" }),
    L("oncePer", "limit", "Once a turn or an encounter", { applies: r => R.countsOnce(r), seed: () => ({ oncePer: "turn" }), words: r => `once per ${r.oncePer}` })
  ],
  grants: [
    L("grant", "gives", "What it gives", { pre: true, head: true, paths: ["effect", "action", "actionAs"], words: (r, ctx) => (r.action ? `the Action ${refN(r.action, ctx, "(drop one)")}${r.actionAs === "offer" ? ", offered" : r.actionAs === "uses" ? ", as uses" : ""}` : `the Effect ${refN(r.effect, ctx, "(drop one)")}`) }),
    L("effectValue", "value", "Its value", { applies: r => !!r.effect, words: r => (r.effectValue.how === "halfLevel" ? "half their level" : `${r.effectValue.how === "raiseBy" ? "raised by" : "at least"} ${r.effectValue.amount ?? 1}`) }),
    L("uses", "uses", "Uses and their AP", { paths: ["useCount", "apCost"], applies: usesNoMoment, seed: () => ({ useCount: 1, apCost: 0 }), words: r => `${r.useCount ?? 1} use${(r.useCount ?? 1) === 1 ? "" : "s"} for ${r.apCost ?? 0} AP` }),
    L("boonsAndBanes", "roll", "A Boon or a Bane on it", { applies: usesNoMoment, words: r => (r.boonsAndBanes.banes ? `${r.boonsAndBanes.banes} Bane` : `${r.boonsAndBanes.boons ?? 0} Boon`) }),
    L("distinctTargets", "limit", "A different creature each time", { applies: usesNoMoment, words: () => "a different creature each time" }),
    L("askOnHud", "limit", "Waits on the HUD", { applies: usesNoMoment, words: () => "waits on the HUD (can be cancelled)" }),
    // v0.0.880 (Hammer Then Beak): the granted use's weapon and damage subtype
    L("withCauseWeapon", "limit", "With the cause's weapon", { applies: usesNoMoment, words: () => "with the weapon of the Action that applied this effect" }),
    L("damageSubtype", "limit", "Its damage subtype", { applies: usesNoMoment, words: r => `its damage ${r.damageSubtype ?? "…"}` }),
    L("tierRiders", "tiers", "On its Tiers", { applies: usesNoMoment, words: r => (r.tierRiders ?? []).map(t => `${t.onCritical ? "Critical" : `T${(t.tiers ?? []).join("/")}`}: ${t.text || "…"}`).join("; ") })
  ],
  changesAction: [
    L("what", "changes", "What it changes", { pre: true, head: true, words: r => WHAT_W[r.what] }),
    L("toAp", "cost", "The new cost", { head: true, applies: r => r.what === "apCost", words: r => `costs ${r.toAp} AP` }),
    // v0.0.772 (P2, X3): the Surge cost changes by an amount, once a turn or an encounter if chosen
    L("amount", "cost", "The Surge it adds", { head: true, applies: r => r.what === "surgeCost", seed: () => ({ amount: 1 }), words: r => `costs ${Math.abs(Number(r.amount) || 0)} ${Number(r.amount) < 0 ? "less" : "more"} Surge` }),
    // v0.0.876 (E9, Crooked Step): a toll, more AP or the Action is cut short and its user gains an Effect
    L("toll", "cost", "The price, or else", { head: true, paths: ["ap", "dice", "pool", "subtype", "orSquares", "orEffect"], applies: r => r.what === "toll", seed: () => ({ ap: 1, orSquares: 1, oncePer: "turn" }), words: (r, ctx) => `${r.dice ? `[${r.pool === "M" ? "R" : "V"}] ${r.dice}${r.subtype ? ` ${r.subtype}` : ""}` : `${r.ap} AP more`}, or ${r.orSquares} sq. then ${r.orEffect?.uuid || r.orEffect?.name ? refN(r.orEffect, ctx, "an Effect") : "nothing"}` }),
    L("chargeLine", "line", "Its straight line", { head: true, paths: ["minSquares", "throughDifficult"], applies: r => r.what === "chargeLine", seed: () => ({ minSquares: 2 }), words: r => [r.minSquares ? `at least ${r.minSquares} sq.` : "", r.throughDifficult ? "through Difficult Terrain" : ""].filter(Boolean).join(", ") || "…" }),   // v0.0.877 (E11)
    L("oncePer", "limit", "Only the first each turn or encounter", { applies: r => r.what === "surgeCost" || r.what === "toll", seed: () => ({ oncePer: "turn" }), words: r => `only the first each ${r.oncePer}` }),
    L("modifier", "roll", "The Modifier it may roll", { head: true, applies: r => r.what === "rollChoice" && !r.defense, seed: () => ({ modifier: "signature" }), words: () => "the Signature Modifier instead" }),   // v0.0.873 (E12)
    L("against", "roll", "The Defense it may roll against", { head: true, paths: ["defense"], applies: r => r.what === "rollChoice", seed: () => ({ defense: "instinct" }), words: r => (r.defense === "lowest" ? "the target's lowest Defense, without asking" : `${R.rollAgainstW(r.defense)} instead of its own`) }),   // v0.0.939
    // v0.0.875 (E7): an Action's Distance (plus / bands / set to) and its traits (gains / loses)
    L("distance", "distance", "The Distance", { head: true, paths: ["plus", "bandsPlus", "setTo", "ifShorter", "times"], applies: r => r.what === "distance", seed: () => ({ plus: 3 }), words: r => (r.setTo ? `${r.setTo} sq.${r.ifShorter ? " if shorter" : ""}` : r.times ? `×${r.times} (first band only)` : [r.plus ? `+${r.plus} sq.` : "", r.bandsPlus ? `+${r.bandsPlus} sq. a band` : ""].filter(Boolean).join(", ")) }),
    L("traitChange", "traits", "The traits", { head: true, paths: ["gains", "loses"], applies: r => r.what === "traits", seed: () => ({ gains: ["melee"] }), words: r => [r.gains?.length ? `gains ${r.gains.join(", ")}` : "", r.loses?.length ? `loses ${r.loses.join(", ")}` : ""].filter(Boolean).join("; ") || "…" }),
    L("optional", "limit", "Only if its user wants it", { applies: r => r.what === "distance" || r.what === "traits", words: () => "only if its user wants it (they are asked)" }),   // v0.1.22; v0.1.36: traits too
    L("always", "limit", "Always (its rolls and DCs)", { applies: r => r.what === "rollChoice" && !r.defense, words: () => "always, for its rolls and DCs: no choice" }),   // v0.0.874 (E13)
    L("options", "choice", "What it may choose", { head: true, applies: r => r.what === "useOption", seed: () => ({ options: ["unfailing", "apLess"], oncePer: "rest" }), words: r => `${(r.options ?? []).map(o => ({ unfailing: "gains Unfailing", apLess: "1 AP less" })[o]).join(" or ")}, once a day` }),   // v0.0.874 (E13)
    L("squares", "value", "Extra squares", { head: true, applies: r => r.what === "evadeSquares", words: r => `${r.squares < 0 ? "−" : "+"}${Math.abs(r.squares)} square${Math.abs(r.squares) === 1 ? "" : "s"}` }),
    L("weaponProperty", "weapon", "The weapon and property", { head: true, paths: ["weapons", "gainsOrLoses", "property"], applies: r => r.what === "weaponProperty", words: r => `${r.weapons === "all" ? "all their weapons" : "their Fists"} ${r.gainsOrLoses} ${r.property}` }),
    L("startingMastery", "weapon", "The weapon and its Mastery", { head: true, paths: ["masteryProperty", "masteryAlso", "masteryCount", "masteryValue"], applies: r => r.what === "startingMastery", words: r => `${R.masteryPick(r, false)}, at ${r.masteryValue} Mastery` }),
    L("cardLine", "line", "A card line", { applies: r => r.what === "actionLine", words: r => `the line for a target ${R.TARGET_STATES[r.cardLine] ?? r.cardLine}` }),
    L("line", "text", "The line's text", { applies: r => r.what === "actionLine", words: r => r.line || "…" }),
    L("secondUseOf", "again", "A second use of a Feature", { applies: r => r.what === "actionLine", words: r => `${r.secondUseOf || "…"} a second time this round` }),
    L("extraDice", "adds", "Extra [D] on a Tier", { paths: ["extraDice", "extraDiceTier"], applies: r => r.what === "actionLine", seed: () => ({ extraDice: 1, extraDiceTier: 3 }), words: r => `${r.extraDice} [D] more on a Tier ${r.extraDiceTier}` }),
    L("spendAp", "spend", "Spend AP for more dice", { paths: ["spendAp", "spendForDice", "spendTiers"], applies: r => r.what === "actionLine", seed: () => ({ spendAp: 1, spendForDice: "2dE", spendTiers: [2, 3] }), words: r => `${r.spendAp} AP for ${r.spendForDice || "dice"} more, on a Tier ${(r.spendTiers ?? []).join(" or ")}` }),
    L("criticalText", "critical", "Critical text", { applies: r => r.what === "actionText", words: r => r.criticalText || "…" }),
    L("effectsText", "text", "Effects text", { applies: r => r.what === "actionText", words: r => r.effectsText || "…" })
  ],
  limits: [
    ...R.LIMIT_FLAGS.map(k => L(k, "limit", cap(LIMIT_W[k]), { words: () => LIMIT_W[k] })),
    // v0.0.772 (P2, X1): the armor drawbacks that don't apply to them ("Bulky doesn't apply", with its own "only when")
    L("ignoresDrawbacks", "limit", "Armor drawbacks that don't apply", { seed: () => ({ ignoresDrawbacks: ["bulky"] }), words: r => `${(r.ignoresDrawbacks ?? []).map(R.drawbackLabel).join(", ") || "…"} ${(r.ignoresDrawbacks ?? []).length > 1 ? "don't" : "doesn't"} apply` }),
    L("movement", "limit", "Moving closer to or away from its origin", { words: r => `moving ${r.movement.direction === "awayFromOrigin" ? "away from" : "closer to"} its origin ${r.movement.is === "notAllowed" ? "isn't allowed" : "is Difficult Terrain"}` }),
    // v0.0.791 (book, Chapter 3, Movement Modes): native or clumsy in a movement mode (the Climb Feature)
    L("movementMode", "limit", "A movement mode they are native or clumsy in", { words: r => R.movementModeW(r.movementMode) })
  ],
  senses: [
    L("sight", "sight", "Their sight", { words: r => (r.sight === "cantSee" ? "can't see" : "sees everything as Obscured") }),
    L("hearing", "hearing", "Their hearing", { seed: () => ({ hearing: "cantHear" }), words: () => "can't hear" }),
    L("perceived", "seen", "How others perceive them", { paths: ["perceivedShift", "perceivedBy", "exceptOrigin"], seed: () => ({ perceivedShift: -1, perceivedBy: "enemies" }), words: r => `${R.AFFECTS[r.perceivedBy] ?? "Enemies"} perceive them 1 step ${r.perceivedShift > 0 ? "better" : "worse"}${r.exceptOrigin ? " (not its origin)" : ""}` }),
    L("light", "light", "Token light", { words: r => `Bright ${r.light.bright}, Dim ${r.light.dim}` }),
    L("givesSense", "sense", "Gives a sense", { words: r => `${r.givesSense.name || "a sense"} ${r.givesSense.range ?? ""}` })
  ],
  aura: [
    L("size", "size", "Its size", { pre: true, head: true, words: r => `an Aura ${amountW(r.size)}` }),
    L("inside", "inside", "What it does inside", { head: true, words: (r, ctx) => R.normInside(r.inside).map(x => R.rowSummary(x, ctx)).join("; ") || "nothing yet" }),
    L("map", "map", "On the map", { head: true, paths: ["drawn", "outlineColor", "fillColor"], words: r => (r.drawn === false ? "not drawn" : "drawn: outline and squares") })
  ],
  coreBehavior: [
    L("behavior", "does", "The behavior", { pre: true, head: true, words: r => R.CORE_BEHAVIORS[r.behavior]?.label ?? r.behavior })
  ]
};
/** A line of a type by its key. */
export const lineOf = (type, key) => TYPE_LINES[type]?.find(l => l.key === key) ?? null;
const lineHas = (l, r) => l.head || l.paths.some(p => r[p] !== undefined);
/** The lines a rule shows (the set parts and the heads that apply), and the parts "+ Add" offers. m: { valued } (the host's value). */
export function partLines(rIn, m = {}) {
  const r = R.normRule(rIn), all = TYPE_LINES[r.ruleType] ?? [];
  const shown = all.filter(l => (l.head ? l.applies(r, m) : lineHas(l, r)));
  const offered = all.filter(l => !l.head && !lineHas(l, r) && l.applies(r, m));
  return { shown, offered };
}
/** After a change: a part that no longer applies is cleared, so the editor never stores what nothing reads (architecture.md 7, decision 4). */
export function tidyRule(r) {
  for (const l of TYPE_LINES[r.ruleType] ?? []) if (!l.applies(r, {})) for (const p of l.paths) delete r[p];
  return r;
}

/* ------------------------------------------------------------------ the `when` lines */
const factFam = s => (typeof s === "string" ? parseFact(s)?.family ?? null : null);
const leafFact = t => (typeof t === "string" ? t : isObj(t) && t.not !== undefined ? leafFact(t.not) : isObj(t) ? (NUM_OPS.map(k => (Array.isArray(t[k]) ? t[k][0] : null)).find(Boolean) ?? null) : null);
/** A term's slot (2.10): the slot of its family; an `or` takes its alternatives' slot when they share one; else "" (written in content). */
export function termSlot(t) {
  if (isObj(t) && Array.isArray(t.or)) { const s = [...new Set(t.or.map(termSlot))]; return s.length === 1 && t.or.every(x => !(isObj(x) && (x.and || x.or))) ? s[0] : ""; }
  if (isObj(t) && Array.isArray(t.and)) return "";
  return factFam(leafFact(t))?.slot ?? "";
}
const SLOT_ORDER = { action: 0, roll: 0, weapon: 0, against: 1, damage: 2, self: 3, origin: 4, cause: 5 };
const orderOf = t => { const f = leafFact(isObj(t) && Array.isArray(t.or) ? t.or[0] : isObj(t) && Array.isArray(t.and) ? t.and[0] : t); const fam = factFam(f); return fam ? SLOT_ORDER[fam.slot] ?? 9 : 9; };
/** One alternative's words after its keyword: a `not` says "unless" and its fact's words. */
// After the keyword "if" or "unless", the clause's own "while" is dropped ("if the target is Prone", "unless they're Half-Blinded").
const noWhile = w => w.replace(/^, ?/, "").replace(/^while /, "");
function altWords(t, names, wf = null) {
  if (wf) return isObj(t) && t.not !== undefined ? { neg: true, words: noWhile(wf(t.not, names)) } : { neg: false, words: noWhile(wf(t, names)) };   // v0.0.774: a trigger's words
  if (isObj(t) && t.not !== undefined) {
    const w = termWords(t, false, names);
    return { neg: true, words: /^unless /.test(w) ? w.replace(/^unless /, "") : noWhile(termWords(t.not, false, names)) };
  }
  return { neg: false, words: noWhile(termWords(t, false, names)) };
}
/** The lines of a `when` (one per top-level term; an `or` one per alternative), each { id, i, j, kw, words, stored, neg, sub, content }. */
export function whenLines(when, names = null, prefix = "w", wf = null) {
  const out = [];
  (Array.isArray(when) ? when : []).forEach((t, i) => {
    if (isObj(t) && Array.isArray(t.or) && termSlot(t)) {
      t.or.forEach((x, j) => { const a = altWords(x, names, wf); out.push({ id: `${prefix}:${i}.${j}`, i, j, kw: j ? "or" : a.neg ? "unless" : "if", words: a.words, stored: j ? termStored(x) : `or: ${termStored(x)}`, neg: a.neg, sub: j > 0, term: x }); });
      return;
    }
    if (isObj(t) && (Array.isArray(t.or) || Array.isArray(t.and))) { out.push({ id: `${prefix}:${i}`, i, j: -1, kw: "if", words: wf ? wf(t, names) : termWords(t, false, names), stored: termStored(t), content: true, term: t }); return; }
    const a = altWords(t, names, wf);
    out.push({ id: `${prefix}:${i}`, i, j: -1, kw: a.neg ? "unless" : "if", words: a.words, stored: termStored(t), neg: a.neg, term: t, bad: termIssues(t).length > 0 });
  });
  return out;
}
/** Decision 11.2: a run of consecutive lines with one keyword shows it once (an "or" always shows). */
export function collapseKeywords(lines) {
  let prev = null;
  for (const l of lines) { l.showKw = l.kw === "or" || l.kw !== prev; prev = l.kw; }
  return lines;
}

/* ------------------------------------------------------------------ a rule's listing */
/**
 * A rule as its listing: { type, name, lines } in the sentence's order: the heads said first (`pre`), the `when` lines, then the rest.
 * Each line: { id ("p:<key>" a part, "w:<i>" / "w:<i>.<j>" a term), kw, showKw, words, stored, head, neg, sub, content }.
 */
export function ruleListing(rIn, ctx = {}, m = {}) {
  const r = R.normRule(rIn), { shown } = partLines(r, m), names = ctx.names ?? null;
  const part = l => ({ id: `p:${l.key}`, key: l.key, kw: l.kw, words: plain(l.words(r, ctx)), stored: l.paths.filter(p => r[p] !== undefined).map(p => storedOf(p, r[p])).join(", ") || l.paths[0], head: l.head });
  const lines = [...shown.filter(l => l.pre).map(part), ...whenLines(r.when, names), ...shown.filter(l => !l.pre).map(part)];
  return { type: r.ruleType, name: TYPE_NAME[r.ruleType] ?? r.ruleType, lines: collapseKeywords(lines) };
}

/* ------------------------------------------------------------------ the `when` edits (pure: each returns the new list, or undefined when empty) */
const out = w => (w.length ? w : undefined);
const copy = when => structuredClone(Array.isArray(when) ? when : []);
/** Add a term where the sentence puts it (2.3 rule 11): after the last term of its slot or an earlier one. */
export function addTerm(when, term) {
  const w = copy(when), o = orderOf(term);
  let at = w.length;
  for (let i = 0; i < w.length; i++) if (orderOf(w[i]) > o) { at = i; break; }
  w.splice(at, 0, term);
  return w;
}
/** Add an alternative ("or…") to the term at i: an `or` gains one; a single term becomes an `or` of two. */
export function addAlt(when, i, term) {
  const w = copy(when), t = w[i];
  if (t === undefined) return addTerm(when, term);
  w[i] = isObj(t) && Array.isArray(t.or) ? { or: [...t.or, term] } : { or: [t, term] };
  return w;
}
/** Remove the term at i (an alternative j of an `or`: an `or` left with one is that term). */
export function removeAt(when, i, j = -1) {
  const w = copy(when);
  if (j >= 0 && isObj(w[i]) && Array.isArray(w[i].or)) { const l = w[i].or.filter((x, k) => k !== j); w[i] = l.length === 1 ? l[0] : { or: l }; }
  else w.splice(i, 1);
  return out(w);
}
const at = (w, i, j) => (j >= 0 ? w[i].or[j] : w[i]);
const setAt = (w, i, j, v) => { if (j >= 0) w[i].or[j] = v; else w[i] = v; };
/** "make it unless" / "make it if": a `not` on the term or off it. */
export function negateAt(when, i, j = -1) {
  const w = copy(when), t = at(w, i, j);
  setAt(w, i, j, isObj(t) && t.not !== undefined ? t.not : { not: t });
  return w;
}
/** A fact's value changed (`action:trait:fire` to `action:trait:spell`), its `not` kept. */
export function setValueAt(when, i, j, value) {
  const w = copy(when), t = at(w, i, j), neg = isObj(t) && t.not !== undefined, f = neg ? t.not : t;
  if (typeof f !== "string") return w;
  const p = f.split(":"), nf = `${p[0]}:${p[1]}:${value}`;
  setAt(w, i, j, neg ? { not: nf } : nf);
  return w;
}
/** A comparison's word or number changed: { op, n }. */
export function setNumberAt(when, i, j, { op, n } = {}) {
  const w = copy(when), t = at(w, i, j), neg = isObj(t) && t.not !== undefined, c = neg ? t.not : t, k = NUM_OPS.find(x => Array.isArray(c?.[x]));
  if (!k) return w;
  const nc = { [op && NUM_OPS.includes(op) ? op : k]: [c[k][0], n === undefined ? c[k][1] : n] };
  setAt(w, i, j, neg ? { not: nc } : nc);
  return w;
}
/** The term "+" writes for a family and a value: a flag, `subject:property:value`, or a comparison. */
export function termFor(famKey, value = "", { op = "atLeast", n = 2 } = {}) {
  const F = REGISTRY.get(famKey);
  if (!F) return null;
  if (F.type === "number") return { [op]: [famKey, n] };
  return F.values === null ? famKey : `${famKey}:${value}`;
}

/* ------------------------------------------------------------------ what a rule can read (the "+ Add › Only when…" menu, completion) */
/** The points a rule is read at (2.5); a rule with no part yet: standing (S). */
export const pointsOf = r => { const p = [...new Set(R.rulePoints(r).map(x => x.point).filter(Boolean))]; return p.length ? p : ["S"]; };
/** Can a family (with one role, for a relation) be read at every one of these points, on this host, by these readers (fxrules.mjs readersOf, v0.1.3)? */
export function familyReads(F, points, { host = "effect", role = "", readers = [] } = {}) {
  if (Array.isArray(F.points) && !F.points.length) return false;   // stage 7: no reader yet
  const subs = F.type === "relation" ? [F.subject, role || (F.only ?? [])[0]] : [F.subject];
  if (host !== "effect" && host !== "zone" && subs.some(s => HOST_SUBJECTS.includes(s))) return false;
  return points.every(pt => subs.every(s => (POINTS[pt] ?? []).includes(s)) && (!F.points || F.points.includes(pt))) && R.canAsk(readers, F, role, host);
}
/** The roles a relation family offers here. */
export const rolesFor = (F, points, o = {}) => (F.only ?? []).filter(role => familyReads(F, points, { ...o, role }));
/** A family can't be set twice when it is a bare flag, a relation or a number already in the list (decision: the mockup's choice 8). */
const onceFams = when => new Set(copy(when).flatMap(t => (isObj(t) && Array.isArray(t.or) ? t.or : [t])).map(leafFact).filter(Boolean).map(f => { const p = parseFact(f), F = p?.family; return F && (F.values === null || F.type === "number") ? F.key : F?.type === "relation" ? f : ""; }).filter(Boolean));
/**
 * The families a rule can read, by slot in the sentence's order (final-spec 2.10, decision 25: a family is offered only on the parts that read it):
 * [{ slot, title, sub, fams: [{ key, menu, picker, roles }] }], and `left`: the families this rule can't read (the "Not offered" footer).
 */
export function familiesFor(rIn, { host = "effect", points = null, readers = null } = {}) {
  const r = isObj(rIn) && rIn.ruleType ? R.normRule(rIn) : rIn ?? {}, o = { host, readers: readers ?? R.readersOf(r) }, pts = points ?? pointsOf(r), once = onceFams(r.when);
  const slots = SLOTS.map(([slot, title, sub]) => ({ slot, title, sub, fams: [] })), left = [];
  for (const F of REGISTRY.values()) {
    const roles = F.type === "relation" ? rolesFor(F, pts, o) : null;
    const ok = F.type === "relation" ? roles.length > 0 : familyReads(F, pts, o);
    if (!ok) { if (!(Array.isArray(F.points) && !F.points.length)) left.push(F); continue; }
    if (once.has(F.key) || (roles && roles.every(ro => once.has(`${F.key}:${ro}`)))) continue;
    slots.find(s => s.slot === F.slot)?.fams.push({ key: F.key, menu: F.menu, picker: F.picker, roles: roles?.filter(ro => !once.has(`${F.key}:${ro}`)) ?? null });
  }
  return { slots: slots.filter(s => s.fams.length), left, points: pts };
}
/** A list family's values: [[slug, label]] (a slug table; a closed list; a relation's roles). */
export function valuesFor(famKey, { roles = null } = {}) {
  const F = REGISTRY.get(famKey);
  if (!F) return [];
  if (F.values === "roles") return (roles ?? F.only ?? []).map(ro => [ro, ROLE_WORDS[ro] ?? ro]);
  if (F.values === "closed") return F.closed.map(v => [v, cap(v)]);
  const t = slugTable(F.values);
  const list = t ? [...t.label.entries()].map(([s, l]) => [s, String(l).replace(/\s*\[[^\]]*\]\s*/g, " ").trim()]) : [];
  return F.any ? [["any", F.any], ...list] : list;   // v0.0.863 (E2): X:condition:any; v0.1.40: the family says so
}
const ROLE_WORDS = { origin: "its origin", aim: "the creature it is aimed at", self: "them", target: "the target", user: "the creature" };
/** The words "+ Add" says before a value is picked ("has a trait…"), and the number words of a comparison. */
export const NUM_WORDS = [["atLeast", "or more"], ["atMost", "or less"], ["equals", "exactly"]];

/** The type of a part line in words, for the head of the opened rule ("Rule 2 · At a moment"). */
export const ruleHead = (r, i) => `Rule ${i + 1} · ${TYPE_NAME[r.ruleType] ?? r.ruleType}`;
/** Why a new rule can't be stored yet (choice 10), in words, or "". */
export function draftNeeds(rIn) {
  const r = R.normRule(rIn);
  if (!R.isEmptyRule(r)) return "";
  const need = { rolls: "one thing it does (+ Add: Boons and Banes, Extra damage…)", grants: "an Effect or an Action to give (drop one on it)", limits: "one limit (+ Add)", senses: "one sense (+ Add)", atMoment: "the Effect it gives (drop one on it)", aura: "a row that does something inside", stats: "a damage type or an amount" }[r.ruleType] ?? "one more line";
  return `A ${TYPE_NAME[r.ruleType] ?? r.ruleType} rule needs ${need}.`;
}
export const familyOf = k => REGISTRY.get(k) ?? null;
export const slotTitle = s => SLOTS.find(x => x[0] === s)?.[1] ?? s;

/* ------------------------------------------------------------------ the Ends and an area's rows as listings (v0.0.753) */
export { ENDS_LIST, ZONE_ENDS_LIST, ENDS_WHEN } from "./fxrules.mjs";   // v0.1.3 (M7): the check reads them too
/** Where a `when` is held: "" the opened rule; "ends.theyUseAction" an ending; "inside.2" / "zone.inside.2" an area's row. Its points and host. */
export function whereReads(ws, host = "effect") {
  if (!ws) return null;
  const k = ws.split(".")[1];
  if (ws.startsWith("ends.")) return { points: [R.ENDS_WHEN[k] ?? "S"], host, readers: R.readersAt(ws) };
  return { points: ["Z"], host: ws.startsWith("zone.") ? "zone" : host, readers: R.readersAt("inside") };
}
const endWords = (k, e, ctx, zone) => {
  const one = { [k]: k in R.ENDS_WHEN ? true : e[k] };
  return (zone ? R.zoneEndsSentence(one, ctx) : R.endsSentence(one, ctx)).replace(/^Lasts /, "").replace(/\.$/, "").replace(/^until /, "");
};
/** An Effect's endings as lines ("until", their words, the stored name), an ending's own `when` lines under it. zone: a Zone's. */
export function endsLines(eIn, ctx = {}, { zone = false } = {}) {
  const e = R.normEnds(eIn), out = [], list = zone ? R.ZONE_ENDS_LIST : R.ENDS_LIST;
  for (const [k] of list) {
    if (e[k] === undefined) continue;
    const v = isObj(e[k]) && e[k].when ? Object.fromEntries(Object.entries(e[k]).filter(([x]) => x !== "when")) : e[k];
    out.push({ id: `e:${k}`, key: k, kw: k === "duration" ? "lasts" : "until", words: endWords(k, e, ctx, zone), stored: isObj(v) && !Object.keys(v).length ? k : storedOf(k, v) });
    if (R.ENDS_WHEN[k] && isObj(e[k])) for (const l of whenLines(e[k].when, ctx.names ?? null, `w@ends.${k}`)) out.push({ ...l, ws: `ends.${k}`, sub: true });
  }
  return collapseKeywords(out);
}
/** An area's rows (an Aura's or a Zone's `inside`) as lines: "for" who, the row's kind and words; its `when` lines under it. p: "inside" or "zone.inside". */
export function rowLines(p, rowsIn, ctx = {}) {
  const out = [];
  R.normInside(rowsIn).forEach((row, i) => {
    const said = R.rowSummary({ ...row, when: undefined }, ctx).split(" · ").slice(1).join(" · ");
    out.push({ id: `row:${p}.${i}`, i, kw: "for", words: `${(R.AFFECTS[row.affects] ?? row.affects).toLowerCase()}${row.alsoOrigin ? " and its origin" : ""}: ${R.ROW_KINDS[row.row] ?? row.row}${said ? `, ${said}` : ""}`, stored: `row: ${row.row}, affects: ${row.affects}` });
    for (const l of whenLines(row.when, ctx.names ?? null, `w@${p}.${i}`)) out.push({ ...l, ws: `${p}.${i}`, sub: true });
  });
  return collapseKeywords(out);
}

/* ------------------------------------------------------------------ a Reaction's trigger as a listing (v0.0.774, stage 7d) */
// The Action sheet's Reaction section, in layout D like a rule: "is" Interrupt or Trigger, "on" its moment, its `when` lines ("if", "unless", "or"),
// "used on" (reactsTo), "holds" (heldDamage, heldEffects: an Interrupt's, at its moment), "card" (triggerText). Each line owns its paths in the
// Action's system (t493); fxreaction.mjs draws it and its fields (TRIGGER_FIELDS).
const sysGet = (s, p) => String(p).split(".").reduce((a, k) => (a == null ? a : a[k]), s);
export const kindOf = s => (s?.reactionKind === "interrupt" ? "interrupt" : "trigger");
export const momentOf = s => (R.MOMENT_LIST[s?.trigger?.moment] ? s.trigger.moment : "");
/** The words of a moment, as an Interrupt ("a creature would leave a square") or a Trigger. */
export const momentWords = (k, kind = "trigger") => { const m = R.MOMENT_LIST[k]; return !m ? "used by hand (no moment)" : kind === "interrupt" && m.interrupt ? m.inter : m.trig; };
export const KIND_W = { interrupt: "an Interrupt (before it happens)", trigger: "a Trigger (after it happens)" };
export const TRIGGER_LINES = [
  L("kind", "is", "Interrupt or Trigger", { paths: ["reactionKind"], pre: true, head: true, words: s => KIND_W[kindOf(s)] }),
  L("moment", "on", "The moment", { paths: ["trigger.moment"], pre: true, head: true, words: s => momentWords(momentOf(s), kindOf(s)) }),
  L("reactsTo", "used on", "Who it is used on", { head: true, applies: s => !!momentOf(s), words: s => (R.REACTS_TO[s.reactsTo ?? "user"] ?? String(s.reactsTo)).toLowerCase() }),
  L("heldDamage", "holds", "What it does to the damage it holds", { applies: s => kindOf(s) === "interrupt" && momentOf(s) === "damage", seed: () => ({ heldDamage: "halve" }), words: s => (R.HELD_DAMAGE[s.heldDamage] ?? s.heldDamage).replace(/^./, c => c.toLowerCase()) }),
  L("heldLess", "holds", "Lowers the damage it holds", { applies: s => kindOf(s) === "interrupt" && (momentOf(s) === "damage" || !!s.takesTarget), seed: () => ({ heldLess: 3 }), words: s => R.heldLessW(s).replace(/^./, c => c.toLowerCase()) }),   // v0.1.32
  // v0.1.34: "The Action targets you instead of them" (Interpose)
  L("takesTarget", "then", "You take the target's place", { applies: s => kindOf(s) === "interrupt" && momentOf(s) === "actionUse", seed: () => ({ takesTarget: true, reactsTo: "target" }), words: () => "the Action targets you instead of them" }),
  L("heldAction", "then", "What each Tier does to the Action it answers", { paths: ["heldAction.t1", "heldAction.t2", "heldAction.t3"], applies: s => R.HELD_ACTION_AT.includes(momentOf(s)) && (momentOf(s) !== "actionUse" || kindOf(s) === "interrupt"), seed: () => ({ heldAction: { t3: "disrupt" } }), words: s => R.heldActionW(s).replace(/^./, c => c.toLowerCase()) }),   // v0.1.42 (Eclipse; Not One Step, v0.0.899)
  L("heldEffects", "holds", "What it does to the Effects it holds", { applies: s => kindOf(s) === "interrupt" && momentOf(s) === "effectGain", seed: () => ({ heldEffects: "preventOne" }), words: s => (R.HELD_EFFECTS[s.heldEffects] ?? s.heldEffects).replace(/^./, c => c.toLowerCase()) }),
  // v0.0.868 (E14): the other moments it may come at (`also`), shown when set; written in the code view ({ }), taken out here
  L("also", "or", "Another moment it comes at", { paths: ["trigger.also"], applies: () => false, words: s => (Array.isArray(s.trigger?.also) ? s.trigger.also : []).map(a => R.triggerSentence(a, kindOf(s)).replace(/\.$/, "")).join("; or ") || "none" }),
  L("triggerText", "card", "The card's line", { head: true, words: s => R.plainText(s.triggerText ?? "") || "none: the sentence above is shown" })
];
export const triggerLineOf = key => TRIGGER_LINES.find(l => l.key === key) ?? null;
const trigHas = (l, s) => l.paths.some(p => { const v = sysGet(s, p); return v !== undefined && v !== null && v !== "" && v !== 0 && v !== false; });   // 0, false: heldLess, takesTarget unset
/** The trigger's lines shown (the heads that apply, the held lines set) and the ones "+ Add" offers. s: the Action's system (plain). */
export function triggerParts(s = {}) {
  const shown = TRIGGER_LINES.filter(l => (l.head ? l.applies(s) : trigHas(l, s)));
  const offered = TRIGGER_LINES.filter(l => !l.head && !trigHas(l, s) && l.applies(s));
  return { shown, offered };
}
/** Where a trigger's `when` is read: its moment's point, on an Action (null: no moment, nothing to read). */
export const triggerReads = s => (momentOf(s) ? { points: [R.MOMENT_LIST[momentOf(s)].point], host: "action", readers: R.readersAt("trigger", momentOf(s), { auto: !(s.reaction || s.reactionUse) }) } : null);
/** The families "+ Add › Only when…" offers a trigger: only those its moment can read (a role its moment lacks is never offered). */
export function triggerFamilies(s = {}) {
  const wr = triggerReads(s);
  return wr ? familiesFor({ when: s.trigger?.when }, wr) : { slots: [], left: [], points: [] };
}
/** The trigger as its listing: { sentence, lines } (each line as a rule's: id "p:<key>" a part, "w@trigger:<i>" a term, with ws "trigger"). */
export function triggerListing(s = {}, ctx = {}) {
  const names = ctx.names ?? null, { shown } = triggerParts(s), wf = (t, nm) => R.triggerTermWords(t, { names: nm });
  const part = l => ({ id: `p:${l.key}`, key: l.key, kw: l.kw, words: plain(l.words(s, ctx)), stored: l.key === "triggerText" ? "triggerText" : l.paths.filter(p => trigHas(l, s) || l.head).map(p => storedOf(p.replace(/^trigger\./, ""), sysGet(s, p) ?? "")).join(", ") || l.paths[0], head: l.head });
  const terms = momentOf(s) ? whenLines(s.trigger?.when, names, "w@trigger", wf).map(l => ({ ...l, ws: "trigger" })) : [];
  const lines = [...shown.filter(l => l.pre).map(part), ...terms, ...shown.filter(l => !l.pre).map(part)];
  return { sentence: momentOf(s) ? R.triggerSentence(s.trigger, kindOf(s), names) : "Used by hand: no moment offers it.", lines: collapseKeywords(lines) };
}
/** The stored trigger after an edit: { moment, when } in that order, an empty `when` left out; null when it has no moment (the key is removed). */
export function sparseTrigger(tr) {
  if (!isObj(tr) || !R.MOMENT_LIST[tr.moment]) return null;
  // v0.0.868 (E14): `also` stays (each alternative sparse; an empty list left out)
  const also = (Array.isArray(tr.also) ? tr.also : []).map(sparseTrigger).filter(Boolean);
  return { moment: tr.moment, ...(Array.isArray(tr.when) && tr.when.length ? { when: tr.when } : {}), ...(also.length ? { also } : {}) };
}
