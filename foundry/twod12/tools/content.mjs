// The content of the system compendiums, in one place. Run `node tools/build-packs.mjs` to write packs/_source/*.json and compile packs/*.
// Text such as "1WB,1d4BH" and "greatsword: two-handed, melee, slash, 0/1d8/2d6" is read by the same code as the Action and Weapon generators.

// The generators read Foundry globals when they load: give them stand-ins.
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {} };
globalThis.Combat = class {};
globalThis.CONFIG = {};
globalThis.game = { settings: { get: () => true } };
import fs from "node:fs";
const { parseTierFull, convertEffects, parseWeaponText, weaponSystemData } = await import("../module/gen.mjs");
const { TWOD12 } = await import("../module/config.mjs");   // v0.0.407: talentsSetAside
const { PARTY1_CARDS, registerParty1Effects, registerParty1Classes, registerParty1Pcs } = await import("./party1-playtest.mjs");

export const SYSTEM = "twod12";
export const PACKS = {
  classes: { label: "Classes and Folk", types: ["folk", "class"] },
  features: { label: "Features and Talents", types: ["feature", "talent"] },
  actions: { label: "Actions", types: ["action"] },
  weapons: { label: "Weapons and Armor", types: ["weapon", "armor"] },
  effects: { label: "Effects", types: ["effect"] },
  conditions: { label: "Conditions", types: ["effect"] },
  npcs: { label: "NPCs", documentName: "Actor", types: ["npc"] },
  pcs: { label: "Player Characters", documentName: "Actor", types: ["character"] },
  scenes: { label: "Playtest Scenes", documentName: "Scene", types: [] }   // v0.0.836: tools/scenes.mjs
};

// v0.0.683: the ids in tools/ids.mjs (gen-basic.mjs reads them too)
import { iconOf } from "./icon-art.mjs";
import { areaWords } from "../module/linearea.mjs";
import { idOf, uuidOf } from "./ids.mjs";
export { idOf };

const docs = [];       // { pack, type, name, img, folder, system, flags }
const folders = [];    // { pack, name }
const add = (pack, type, name, img, system, folder = null) => docs.push({ pack, type, name, img, folder, system });

/* ------------------------------------------------------------------ helpers for Actions */
const fx0 = () => ({ all: [], t1: [], t2: [], t3: [] });
const version = (ap, t1, t2, t3, effects = "", extra = {}) => {
  const p = [t1, t2, t3].map(parseTierFull);
  return { ap, noTiers: false, t1: p[0].insts, t2: p[1].insts, t3: p[2].insts, x1: p[0].text, x2: p[1].text, x3: p[2].text, effects: convertEffects(effects), fx: fx0(), ...extra };
};
const noRoll = (ap, text, fxAll = []) => ({ ap, noTiers: true, t1: [], t2: [], t3: [], x1: "", x2: "", x3: "", effects: convertEffects(text), fx: { all: fxAll.map(u => ({ uuid: u, mode: "auto" })), t1: [], t2: [], t3: [] } });
const tiered = (v, fx) => ({ ...v, fx: { all: [], t1: [], t2: [], t3: [], ...Object.fromEntries(Object.entries(fx).map(([k, list]) => [k, list.map(u => ({ uuid: u, mode: "auto" }))])) } });

/* ------------------------------------------------------------------ Effects and Conditions (Pack 2: canonical 10-kind rules + ends + lifecycle) */
// v0.0.750 (the Effect redesign, stage 5): every rule, Ends and Zone below is written in the new shapes (final-spec.md 2.1-2.10), sparse
const R = (list = []) => list.map((r, i) => ({ id: `r${i + 1}`, ...r }));
const fxSys = (description, rules = [], extra = {}) => ({ description, rules: R(rules), ...extra });
const cond = (name, img, description, rules = [], extra = {}) => add("conditions", "effect", name, img, fxSys(description, rules, { isCondition: true, ...extra }), null);
const AIM = ["ranged", "projectile", "strike", "weapon"].map(k => `action:trait:${k}`);
const CI = id => `systems/twod12/icons/conditions/token/${id}.svg`;   // v0.0.626: the token set
// v0.0.407 (Stage 0 in Foundry; book, Chapter 8): Empowered has no value; Enfeebled is gone
cond("Empowered", CI("empowered"), "<p>The first time you deal damage on each of your turns, add 1d6! damage of the Action's pool and type (it explodes).</p>", [{ ruleType: "rolls", whoseRolls: "theirs", empowered: { amount: 1 } }]);
cond("Hindered", CI("hindered"), "<p>With no value, your Speed is halved, rounded down. With a value, such as Hindered 2, your Speed is reduced by the value instead, to a minimum of 1. With both, the lower Speed applies.</p>", [
  { ruleType: "stats", stat: "speed", amount: "floor(speed/2)", countsAs: "setTo", when: [{ not: "cause:valued" }] },
  { ruleType: "stats", stat: "speed", amount: -1, countsAs: "increase", timesValue: true, minimum: 1, when: ["cause:valued"] }
], { hasValue: true, valueOptional: true, hoverText: "Speed halved, rounded down. With a value: Speed lowered by it instead (minimum 1)." });   // v0.0.635: not "floor(speed÷2)"
cond("Immobilized", CI("immobilized"), "<p>You can't use Move Actions or Evade. Unless otherwise specified, you can remove Immobilized by spending 1 AP [Move] and meeting the Action DC of the Action that Immobilized you (11 + the Modifier it used) with a Body or Instinct Check: the one Move Action you can use while Immobilized (the Break Free Basic Action).</p>", [
  { ruleType: "stats", stat: "speed", amount: 0, countsAs: "setTo" },
  { ruleType: "limits", blocksActions: true, when: [{ or: ["action:trait:move", "action:name:evade"] }, { not: "action:name:break-free" }] },
  { ruleType: "limits", cantWillinglyMove: true },
  { ruleType: "coreBehavior", behavior: "forcedMoveLock" },
  { ruleType: "grants", action: { uuid: uuidOf("actions", "Break Free"), name: "Break Free" }, actionAs: "offer" }
]);
cond("Leaning", CI("leaning"), "<p>You calculate cover from one of your corners instead of the center, and your own cover is reduced by 1 level (Total → High → Medium → Low → none: leaning out of Total cover, you can be targeted). Click a corner of your square on the map to lean toward it: your token peeks out a little past it, unless a wall is in the way. It ends at the end of your turn, or when you stop Leaning (at any time on your turn, at no cost).</p>", [{ ruleType: "coreBehavior", behavior: "cornerPeek" }], { ends: { theyLeaveSquare: true } });
cond("Prone", CI("prone"), "<p>Your [Melee] Actions take 1 Bane (Field). Melee Actions against you gain 1 Boon (Field), and Ranged Actions against you suffer 1 Bane (Field). You can't Evade. The only [Move] Actions you can use are Crawl, Stand and Break Free.</p>", [
  { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1, named: "field" }, when: ["action:trait:melee"] },
  { ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { boons: 1, named: "field" }, when: ["action:trait:melee"] },
  { ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { banes: 1, named: "field" }, when: ["action:trait:ranged"] },
  { ruleType: "limits", blocksActions: true, when: [{ or: ["action:trait:move", "action:name:evade"] }, { not: { or: ["action:name:crawl", "action:name:stand", "action:name:break-free"] } }] },
  { ruleType: "coreBehavior", behavior: "lowPosture" },
  { ruleType: "grants", action: { uuid: uuidOf("actions", "Stand"), name: "Stand" }, actionAs: "offer" },
  { ruleType: "grants", action: { uuid: uuidOf("actions", "Crawl"), name: "Crawl" }, actionAs: "offer" }
]);

add("effects", "effect", "Hindered (until Move)", CI("hindered"), fxSys(
  "<p>For 1 round, the creature is Hindered until they use a Move Action. The effect lasts through that Move Action and ends once it is resolved.</p>",
  [{ ruleType: "stats", stat: "speed", amount: "floor(speed/2)", countsAs: "setTo" }],
  { ends: { duration: { until: "rounds", rounds: 1 }, theyUseAction: { when: ["action:trait:move"] } } }
), "Conditions");
// v0.0.631 (playtest 25, I1: Lucas, automate Hide's Tier 3; book, Hide's Tier 3: "It takes 1 Bane on Seek and Point Out against you (1 round)"):
// put on each creature the hider got a Tier 3 against, with the hider as its origin (Hide's Tier 3 chip, book/cards/basic-actions.json). Pure data:
// an act rule on two Actions by name (rollsource.mjs nameKey).
add("effects", "effect", "Hide (Tier 3)", "icons/svg/mystery-man.svg", fxSys(
  "<p>For 1 round, your Seek and Point Out against the creature that hid take 1 Bane.</p>",
  [
    { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: [{ or: ["action:name:seek", "action:name:point-out"] }, "target:is:origin"] }
  ],
  { negative: true, ends: { duration: { until: "rounds", rounds: 1 } }, hoverText: "1 Bane on your Seek and Point Out against the creature that hid (1 round)." }
), "Hiding");
// v0.0.683 (the Scoundrel's Foundry pass, version 3; Lucas approved): Feint's Tier 2 / 3 Boon as an Effect item, Needling Word's shape (was built in
// code, effects.mjs applyFeintEffect): self-applied, valued (1 Boon on a Tier 2, value 2 on a Tier 3), "vs. the target" from the Action's target.
add("effects", "effect", "Feint (Boon)", "icons/svg/daze.svg", fxSys(
  "<p>Your next [Strike] Action against the creature you feinted this turn has 1 Boon (2 Boons on a Tier 3: the value).</p>",
  [
    { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1, timesValue: true }, when: ["action:trait:strike", "target:is:aim"] }
  ],
  { ends: { duration: { until: "endOfTurn" }, theyUseAction: { when: ["action:trait:strike", "action:targets:aim"] } }, hoverText: "Boons equal to its value on your next [Strike] Action against the target (EoT).", hasValue: true, appliedToUser: true }
), "Basic Action Effects");
// v0.0.686 (the audit, B1): Feint's Critical as an Effect item (was built in code, effects.mjs applyFeintNoReactions): on the target, a `limit` rule
// "no Reactions against its origin" (the feinter), until the end of the feinter's turn. EFFECTS-PROTOCOL step 1: an existing kind and option.
add("effects", "effect", "Feinted (Critical)", "icons/svg/daze.svg", fxSys(
  "<p>Until the end of their turn, you can't use a Reaction for which the creature that feinted you is the triggering creature.</p>",
  [{ ruleType: "limits", cantReactToOrigin: true }],
  { negative: true, ends: { duration: { until: "endOfOriginTurn" } }, hoverText: "No Reactions against the creature that feinted you, until the end of that creature's turn." }
), "Basic Action Effects");
// OT (book 2026-10-30): Rimebrand is a turn buff with no roll.
add("effects", "effect", "Rimebrand", "icons/svg/frozen.svg", fxSys(
  "<p>Until the end of your turn, your [Weapon] Actions deal an extra [R] 1d4 Co, and the first one that deals damage on a Tier 3 makes the target Hindered (EoT).</p>",
  [
    { ruleType: "rolls", whoseRolls: "theirs", extraDamage: [{ dice: "1d4", pool: "M", subtype: "Co", tiers: [1, 2, 3] }, { dice: "", pool: "M", subtype: "Co", tiers: [3], effect: { uuid: uuidOf("conditions", "Hindered") }, text: "Hindered (EoT)" }], when: ["action:trait:weapon"] }
  ],
  { ends: { duration: { until: "endOfTurn" } }, appliedToUser: true }
), "Lesser Blessing");

for (const n of [1, 2]) add("effects", "effect", `Precise Aim (${n} Boon${n === 1 ? "" : "s"})`, "icons/svg/target.svg", fxSys(
  `<p>${n} Boon${n === 1 ? "" : "s"} on your next [Ranged, Projectile, Strike, Weapon] Action.</p>`,
  [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: n }, when: AIM }],
  { ends: { duration: { until: "endOfTurn" }, theyUseAction: { when: AIM } }, appliedToUser: true }
), "Sharpshooter");

const bloodlustFrom = ["strike", "melee", "ranged", "weapon", "power", "divine", "focus", "handle", "move"];
cond("Vulnerable", CI("vulnerable"), "<p>Actions against you gain as many Boons as the value of Vulnerable (Vulnerable 2: 2 Boons). Only the highest Vulnerable value applies.</p>", [{ ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { boons: 1, timesValue: true } }], { hasValue: true });
cond("Slowed", CI("slowed"), "<p>Slowed always has a value. You regain that many fewer AP at the end of your turn (Slowed 2: you regain 2), and your most AP is lowered by the value too. You don't lose AP when you become Slowed, only the next time you regain AP. A card's Slowed with no other duration ends once it has cost you those AP. Desperate, Dying and Shattered make you Slowed 1 (or 1 more) while they last.</p>", [{ ruleType: "actionPoints", how: "regainsLess", amount: 1, timesValue: true, endsAtTurnEnd: true }], { hasValue: true });
cond("Quickened", CI("quickened"), "<p>Quickened always has a value. When your turn starts, you gain that many AP, and your most AP is higher by the value while you are Quickened. You don't gain AP when you become Quickened, only when your next turn starts. A card that makes you Quickened always says how long it lasts. The extra AP you don't spend are lost with the others when you regain AP at the end of the turn.</p>", [{ ruleType: "actionPoints", how: "moreAtTurnStart", amount: 1, timesValue: true }], { hasValue: true });
cond("Imperiled", CI("imperiled"), "<p>You barely avoided a Deadly Hazard (hanging from a ledge, at the lip of a lava pit...). All your Rolls are Doomed, and you are Vulnerable 3. You are Imperiled until you are no longer in a Deadly Hazard. Leaving one usually takes an Action (such as using Climb to pull yourself up from a ledge), or being moved out of it to a legal square next to the hazard.</p>", [
  { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { doomed: true } },
  { ruleType: "grants", effect: { uuid: uuidOf("conditions", "Vulnerable"), name: "Vulnerable" }, effectValue: { how: "raiseTo", amount: 3 } }
], { ends: { theyLeaveSquare: true } });   // v0.0.725 (Lucas on v0.0.701: "It ends when you are not longer in a deadly hazard"): no start-of-turn rescue, no Slowed 1
cond("Squeezing", CI("squeezing"), "<p>You stopped moving while squeezing through a space one rank smaller than you: you don't fit completely in the space you are in. All your Rolls are Doomed and you are Vulnerable equal to half your level (rounded up) until you move to a space where you fit completely. Each square you move while squeezing counts as Difficult Terrain. The GM applies this condition (it is not detected on the map).</p>", [
  { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { doomed: true } },
  { ruleType: "limits", allTerrainDifficult: true },
  { ruleType: "grants", effect: { uuid: uuidOf("conditions", "Vulnerable"), name: "Vulnerable" }, effectValue: { how: "halfLevel" } }
]);
// v0.0.314 (pack AU; book, Chapter 8, the conditions pass) -> Pack 2 canonical rules[] + ends:
cond("Daunted", CI("daunted"), "<p>Daunted is always <b>of</b> a source (the creature or object that applied it). While you see the source (Clear or Obscured to you), all your Rolls take 1 Bane, and every square that brings you closer to it is Difficult Terrain for you (Forced Movement ignores it). Out of your Sight (a wall, Darkness), the Bane and the Difficult Terrain stop until you see it again.</p>", [
  { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: ["self:sees:origin"] },
  { ruleType: "limits", movement: { direction: "closerToOrigin", is: "difficultTerrain" }, when: ["self:sees:origin"] }
], { ends: { originBecomes: ["down"] }, userIsOrigin: true });
cond("Pressed", CI("pressed"), "<p>Pressed always has a value, such as Pressed 1. Your [Strike] Actions take that many Banes (Pressure) (with your other Pressure Banes, at most 2).</p>", [
  { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1, named: "pressure", timesValue: true }, when: ["action:trait:strike"] }
], { hasValue: true });
cond("Half-Blinded", CI("half-blinded"), "<p>Your Sight perceives no creature better than Obscured: a creature that would be Clear to you is Obscured (see Senses). Your other senses aren't affected.</p>", [{ ruleType: "senses", sight: "obscured" }]);
// v0.1.4 (Lucas, 2026-12-26; book, Chapter 8): the Bane is a rule; that it hears nothing and that [Auditory] can't reach it wait for his yes
// (foundry-backlog.md, VISUAL, AUDITORY, DEAFENED): until then the GM reads them here
cond("Deafened", CI("deafened"), "<p>Your Hearing perceives nothing. A creature you can't see is Unsensed to you, unless another of your senses perceives it (see Senses). You are immune to [Auditory] Actions: they can't target or affect you. Your [Incanted] Actions take 1 Bane. Every spell is Incanted unless Subtle removes it.</p>", [
  { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: ["action:trait:incanted"] },
  { ruleType: "senses", hearing: "cantHear" }
], { hoverText: "You hear nothing, [Auditory] Actions can't target or affect you, and your [Incanted] Actions take 1 Bane." });
cond("Provoked", CI("provoked"), "<p>Provoked always has a value and is always <b>by</b> a creature, such as Provoked 2 by the goblin. Your Actions against any creature other than them take that many Banes. An Action whose targets include that creature takes no Bane from Provoked, whatever its other targets.</p>", [
  { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1, timesValue: true }, when: [{ not: "action:targets:origin" }] }
], { ends: { originBecomes: ["down"] }, hoverText: "Banes equal to its value on your Actions against anyone but the creature that provoked you.", hasValue: true, userIsOrigin: true });   // the Scoundrel's Foundry pass (Chapter 8): was Taunted (1 Bane)
// the Scoundrel's Foundry pass (Chapter 8, Riled and Winded): an Attribute pair lower by the value, for everything it sets (E2, value stat "attribute")
cond("Riled", CI("riled"), "<p>Riled always has a value, such as Riled 1. Your Mind and Appeal are lower by that value, for everything they set: your Checks and Saves with them, your Mind DC and Appeal DC, your Attribute Actions with them and your rolls on the Shattered Table.</p>", [{ ruleType: "stats", stat: "attributes", attributes: ["mind", "appeal"], amount: -1, timesValue: true }], { hoverText: "Mind and Appeal lower by its value, for everything they set.", hasValue: true });
cond("Winded", CI("winded"), "<p>Winded always has a value, such as Winded 1. Your Body and Instinct are lower by that value, for everything they set: your Checks and Saves with them, your Body DC and Instinct DC, your Attribute Actions with them and your rolls on the Dying Table.</p>", [{ ruleType: "stats", stat: "attributes", attributes: ["body", "instinct"], amount: -1, timesValue: true }], { hoverText: "Body and Instinct lower by its value, for everything they set.", hasValue: true });
// Chapter 8, Staggered (X): one condition; what it names is chosen when it is applied (the condition window's type, a card's x:), each its own
cond("Staggered", CI("staggered"), "<p>Staggered always names what you can't use, such as Staggered (Reactions): you can't use Reactions. It can name Reactions, a trait (Staggered ([Spell]): your [Spell] Actions) or a Frequency (Staggered (Round): your Round Actions, a Reaction whose Frequency is Round included), nothing else. A Staggered that names something else is a separate condition, with its own duration.</p>", [{ ruleType: "limits", chosenWhenApplied: true }], { hoverText: "You can't use what it names: Reactions, a Frequency or a trait." });
// v0.0.881 (Lucas, 2026-12-19: Exhausted "Condition for everyone"; book, Chapter 8): a card's Exhausted (Frays of Sleep) on any creature, with its value
// and duration; data.mjs exhaustedNowOf applies the highest of it and a PC's Sleep counter (sleep.mjs): Speed, Banes on all Rolls, Resolve
cond("Exhausted", CI("exhausted"), "<p>Exhausted always has a value, such as Exhausted 2. While you are Exhausted, your Speed is reduced by the value (to a minimum of 1), all your Rolls take as many Banes as the value, and your Resolve is reduced by 4 times the value. If your Resolve reaches 0, you make a Mind Save DC 13 (Chapter 8).</p>", [{ ruleType: "coreBehavior", behavior: "exhaustedSleep" }], { hasValue: true, hoverText: "Speed lowered by the value (minimum 1), as many Banes on all your Rolls, and Resolve lowered by 4 times the value." });
cond("Dazed", CI("dazed"), "<p>Dazed always has a value, such as Dazed 1. When you become Dazed, you lose that many AP right away (on another creature's turn, from the AP you regained for your next turn). If you have fewer AP than the value, you lose the AP you have, and the rest is taken from the AP you regain at the end of your turn; then Dazed ends.</p>", [{ ruleType: "actionPoints", how: "losesNow", amount: 1, timesValue: true, restFromNextRegain: true }], { hasValue: true });
cond("Grabbed", CI("grabbed"), "<p>A creature holds you, within their Reach (the one that applied it): you are Immobilized and Vulnerable 1 (a higher Vulnerable applies instead). The holder's own Forced Movement or Reposition of you ignores your Immobilized; anyone else's needs a roll that beats the Action DC of the Action that grabbed you. When the holder Advances, they can drag you along: each square costs them 1 extra square of movement, and you move into the square they just left, never into Hazardous Terrain. Grabbed ends when the holder lets go (no Action), when you are no longer within their Reach, when they go Down or are Unconscious, or when you end Immobilized (1 AP [Move]: Break Free, a Body or Instinct Check against the Action DC of the Action that grabbed you). The holder can't use the hand or limb that holds you for anything else. Several creatures can hold you at once: each hold ends on its own, and one Break Free ends them all, against the highest of their Action DCs, with 2 Banes for each holder beyond the first.</p>", [
  { ruleType: "grants", effect: { uuid: uuidOf("conditions", "Immobilized"), name: "Immobilized" } },
  { ruleType: "grants", action: { uuid: uuidOf("actions", "Break Free"), name: "Break Free" }, actionAs: "offer" },
  { ruleType: "grants", effect: { uuid: uuidOf("conditions", "Vulnerable"), name: "Vulnerable" }, effectValue: { how: "raiseTo", amount: 1 } },
  { ruleType: "coreBehavior", behavior: "heldInReach" }
], { ends: { originBecomes: ["down"] }, userIsOrigin: true });
cond("Blinded", CI("blinded"), "<p>You can't see: for your Sight, everything is Darkness. Every square is Difficult Terrain for you. Creatures you only hear are Hidden to you, and you can't target a creature you don't perceive. Your Rolls are Doomed, except your Saves and the Rolls of [Unsighted] Actions; a skill Check that needs no sight isn't, at the GM's call. The Saves against your [Save] Actions are Favored. Actions with the Area trait still affect the creatures in their area. [Visual] Actions can't target or affect you.</p>", [
  { ruleType: "senses", sight: "cantSee" },
  { ruleType: "limits", allTerrainDifficult: true },
  // v0.0.815 (the book, Chapters 7 and 8): every Roll Doomed but Saves and [Unsighted] Actions
  { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { doomed: true }, when: [{ not: "roll:save" }, { not: "action:trait:unsighted" }] }
]);
// v0.0.414 (book, Chapter 8): Bleed is renamed Lingering (any damage type lingers); its key too since v0.0.945; Shake Off ends it
cond("Lingering", CI("lingering"), "<p><b>Lingering X (Attributes)</b> is damage that keeps coming: at the end of each of your turns, you take X damage, rolled each time. It is Vigor damage when the Attributes are Bo/In and Resolve damage when they are Mi/Ap, unless the Lingering writes its pool. You can end it with the Shake Off Action (1 AP), on yourself or on a Lingering creature within your Reach: a Save with the better of the two Attributes against DC 13 (or the Lingering's DC). Tier 1: no effect. Tier 2: you take half the Lingering at the end of this turn, then it ends. Tier 3: it ends. Healing doesn't end a Lingering; the end of the encounter does.</p>", [{ ruleType: "atMoment", moment: "turnEnd", when: ["user:is:self"], does: "damage", dice: "1" }], { ends: { save: { attribute: "betterOfBodyInstinct", dc: 13, rolled: "withShakeOff", onTier2: "halvedAndEnds" } }, ifAppliedAgain: { stacking: "onePerSubtype" }, hoverText: "Damage at the end of each of your turns; Shake Off (1 AP) and a Save end it." });

add("effects", "effect", "Bloodlust", "icons/svg/blood.svg", fxSys(
  "<p>For 1 round, your [Melee, Weapon] Actions are Empowered 1 and gain 2 Boons, and you take 1 Bane on Saves.</p>",
  [
    { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 2 }, when: ["action:trait:melee", "action:trait:weapon"] },
    { ruleType: "rolls", whoseRolls: "theirs", empowered: { amount: 1 }, when: ["action:trait:melee", "action:trait:weapon"] },
    { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: [{ or: ["source:trait:strike", "source:trait:melee", "source:trait:ranged", "source:trait:weapon", "source:trait:power", "source:trait:divine", "source:trait:focus", "source:trait:handle", "source:trait:move"] }] }
  ],
  { ends: { duration: { until: "rounds", rounds: 1 } }, appliedToUser: true }
), "Talents");

add("effects", "effect", "Double Shot (2 Attacks)", "icons/svg/combat.svg", fxSys(
  "<p>You can use Weapon Attack twice, each time against a different creature. These uses are free and don't count toward Weapon Attack's Frequency or the 3 Strikes of your turn.</p>",
  [{ ruleType: "grants", action: { name: "Weapon Attack" }, actionAs: "uses", useCount: 2, distinctTargets: true }],
  { ends: { duration: { until: "endOfTurn" } }, appliedToUser: true }
), "Sharpshooter");

/* ------------------------------------------------------------------ Actions */
add("effects", "effect", "Hallowed Dawn (1 Bane)", "icons/svg/degen.svg", fxSys(
  "<p>1 Bane on [Strike] Actions for 1 round (Hallowed Dawn).</p>",
  [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: ["action:trait:strike"] }],
  { ends: { duration: { until: "rounds", rounds: 1 } } }
), "Paladin");
add("effects", "effect", "Hallowed Dawn (Bright light 1)", "icons/svg/light.svg", fxSys(
  "<p>The creature sheds Bright light in a 1 Emanation (Dim light 1 more) for 1 round (Hallowed Dawn).</p>",
  [
    { ruleType: "senses", light: { bright: 1, dim: 1, color: "#ffd27a", alpha: 0.2, animation: { type: "sunburst", speed: 2, intensity: 3 } } }
  ],
  { ends: { duration: { until: "rounds", rounds: 1 } } }
), "Paladin");
for (const n of [1, 2]) add("effects", "effect", `Smite (Bright light ${n})`, "icons/svg/light.svg", fxSys(
  `<p>The creature sheds Bright light in a ${n} Emanation (Dim light ${n} more) and takes 1 Bane when they try to Hide, for 1 round (Smite).</p>`,
  // v0.0.653 (the mockup of the Check window found the note stale: Hide is written since v0.0.513): its Hide rolls take the Bane (by the Action's name)
  [{ ruleType: "senses", light: { bright: n, dim: n, color: "#ffd27a", alpha: 0.2, animation: { type: "sunburst", speed: 2, intensity: 3 } } }, { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: ["action:name:hide"] }],
  { ends: { duration: { until: "rounds", rounds: 1 } } }
), "Paladin");
// v0.0.613 (Smite's 3 AP Version, paladin-redesign decision 3b): Afterglow, on the target once Smite lands (every Tier): it sheds Bright light 2 and
// is Vulnerable 1, for 1 round (EFFECTS-PROTOCOL step 1: a `sense` light rule and a `grant` of Vulnerable; nothing new)
add("effects", "effect", "Afterglow", "icons/svg/light.svg", fxSys(
  "<p>The creature sheds Bright light in a 2 Emanation (Dim light 2 more) and is Vulnerable 1, for 1 round (Smite's Afterglow).</p>",
  [
    { ruleType: "senses", light: { bright: 2, dim: 2, color: "#ffd27a", alpha: 0.2, animation: { type: "sunburst", speed: 2, intensity: 3 } } },
    { ruleType: "grants", effect: { uuid: uuidOf("conditions", "Vulnerable"), name: "Vulnerable" }, effectValue: { how: "raiseTo", amount: 1 } }
  ],
  { negative: true, ends: { duration: { until: "rounds", rounds: 1 } } }
), "Paladin");
// v0.0.678 (the Scoundrel's Foundry pass, version 2; book/cards/stage0/scoundrel.json): Needling Word's Tier 2 / 3 Boon on your next [Weapon] Action
// against the target this turn. Self-applied, valued (the Strained line's chip gives it value 2; the higher value is kept), "vs. the target" (E10: the
// Action's target fills it in). EFFECTS-PROTOCOL step 1: an `act` rule with byValue, nothing new.
add("effects", "effect", "Needling Word (Boon)", "icons/svg/sound.svg", fxSys(
  "<p>Your next [Weapon] Action against the creature you needled this turn has 1 Boon (2 Boons if they were Strained: the value).</p>",
  [
    { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1, timesValue: true }, when: ["action:trait:weapon", "target:is:aim"] }
  ],
  { ends: { duration: { until: "endOfTurn" }, theyUseAction: { when: ["action:trait:weapon", "action:targets:aim"] } }, hoverText: "Boons equal to its value on your next [Weapon] Action against the target (EoT).", hasValue: true, appliedToUser: true }
), "Scoundrel");
// v0.0.684 (E7, the Scoundrel's Heckle: "That Action is Doomed against one of its targets, your choice"): on the heckled creature, its held Action is
// Doomed against the target the Heckler picked (the chip's vs:held fills the rule's target); it ends when that Action rolls against it, or at the end of
// the turn. EFFECTS-PROTOCOL step 1: an `act` rule (doomed, vs. the target), nothing new.
add("effects", "effect", "Heckle (Doomed)", "icons/svg/sound.svg", fxSys(
  "<p>The Action you were about to use is Doomed against the creature the heckler chose.</p>",
  [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { doomed: true }, when: ["target:is:aim"] }],
  { negative: true, ends: { duration: { until: "endOfTurn" }, theyRoll: { when: ["action:targets:aim"] } }, hoverText: "Your held Action's roll is Doomed against that target (it ends once that roll is made, or at the end of the turn)." }
), "Scoundrel");
add("effects", "effect", "Lay On Hands (Holy Strike)", "icons/svg/regen.svg", fxSys(
  "<p>Your next [Strike] Action deals an extra [R] 0/2d8/2d8 Ho (Tier 2 and 3).</p>",
  [
    { ruleType: "rolls", whoseRolls: "theirs", extraDamage: [{ dice: "2d8", pool: "M", subtype: "Ho", tiers: [2, 3] }], when: ["action:trait:strike"] }
  ],
  { ends: { theyUseAction: { when: ["action:trait:strike"] } }, appliedToUser: true }
), "Paladin");
// v0.0.724 (Shields pass audit, EFFECTS-PROTOCOL): canonical Effect item for Raise Shield (replaces inline hardcoded ActiveEffect).
add("effects", "effect", "Raised Shield", "icons/svg/shield.svg", fxSys(
  "<p>Armor Defense increases by this effect's value (your shield's Shield X) for 1 round. Ends early if you stop wielding the shield.</p>",
  [{ ruleType: "stats", stat: "defense", defense: "armor", amount: 1, countsAs: "bonus", named: "item", timesValue: true }],   // v0.0.938 (book: +1 AD (Item))
  { ends: { duration: { until: "rounds", rounds: 1 } }, hoverText: "Armor Defense +value (Item) for 1 round (ends early if you stop wielding the shield).", hasValue: true, appliedToUser: true }
), "General");
// v0.0.724 (Shields pass audit, EFFECTS-PROTOCOL): canonical Effect item for Buckler's Boss Punch (1 Boon on T1, 2 Boons on T2 and T3).
add("effects", "effect", "Boss Punch (Boon)", "icons/svg/shield.svg", fxSys(
  "<p>Your next [Strike] Action against the target this turn gains Boons equal to this effect's value (1 on Tier 1, 2 on Tiers 2 and 3).</p>",
  [
    { ruleType: "rolls", whoseRolls: "theirs", nextRollOnly: true, boonsAndBanes: { boons: 1, timesValue: true }, when: ["action:trait:strike", "target:is:aim"] }
  ],
  { ends: { duration: { until: "endOfTurn" }, theyUseAction: { when: ["action:trait:strike", "action:targets:aim"] } }, hoverText: "Boons equal to its value on your next [Strike] Action against the target (EoT).", hasValue: true, appliedToUser: true }
), "General");
// v0.0.880 (Lucas, 2026-12-19, n857: "it should give them on the situational tab"; "Tab only, any target"): Hammer Then Beak's two Basic Attacks
add("effects", "effect", "Hammer Then Beak (Attacks)", "icons/svg/sword.svg", fxSys(
  "<p>Two Basic Attacks with the weapon of Hammer Then Beak, free: the first deals Blunt damage, the second Pierce (the HUD's Situational tab, until the end of your turn).</p>",
  [
    { ruleType: "grants", action: { name: "Basic Attack" }, actionAs: "uses", useCount: 1, damageSubtype: "Bl", withCauseWeapon: true, askOnHud: true },
    { ruleType: "grants", action: { name: "Basic Attack" }, actionAs: "uses", useCount: 1, damageSubtype: "Pi", withCauseWeapon: true, askOnHud: true }
  ],
  { ends: { duration: { until: "endOfTurn" } }, hoverText: "Two Basic Attacks with the weapon, free: Blunt, then Pierce (EoT).", appliedToUser: true }
), "General");
add("effects", "effect", "Slip Away (Interact)", "icons/svg/wing.svg", fxSys(
  "<p>One Interact, free, to swap the weapon you hold for another you carry (Slip Away). Skip it with the HUD's Cancel.</p>",
  [{ ruleType: "grants", action: { name: "Interact" }, actionAs: "uses", askOnHud: true }],
  { ends: { duration: { until: "rounds", rounds: 1 } }, appliedToUser: true }
), "Archer");
add("effects", "effect", "Rolling Shot (Weapon Attack)", "icons/svg/target.svg", fxSys(
  "<p>One [Ranged, Projectile] Weapon Attack (1A), free (Rolling Shot, 1 AP): the button on the card, or the sheet's ticket.</p>",
  [{ ruleType: "grants", action: { name: "Weapon Attack" }, actionAs: "uses" }],
  { ends: { duration: { until: "endOfTurn" } }, appliedToUser: true }
), "Archer");
for (const [n, d] of [[2, "1d6"], [3, "2d6"]]) add("effects", "effect", `Rolling Shot (+${d} Pi)`, "icons/svg/target.svg", fxSys(
  `<p>One [Ranged, Projectile] Weapon Attack (1A), free, that deals an extra [V] ${d} Pi (Rolling Shot, ${n} AP): the button on the card, or the sheet's ticket.</p>`,
  [{ ruleType: "grants", action: { name: "Weapon Attack" }, actionAs: "uses" }, { ruleType: "rolls", whoseRolls: "theirs", extraDamage: [{ dice: d, pool: "B", subtype: "Pi", tiers: [2, 3] }], when: ["action:trait:ranged", "action:trait:projectile", "action:trait:strike"] }],
  { ends: { duration: { until: "endOfTurn" }, theyUseAction: { when: ["action:trait:strike"] } }, appliedToUser: true }
), "Archer");
add("effects", "effect", "Covering Shot (Weapon Attack, 1 Boon)", "icons/svg/target.svg", fxSys(
  "<p>One [Ranged, Projectile] Weapon Attack (1A) with 1 Boon against the attacker (Covering Shot). On a Tier 3, the ally takes half of the triggering damage: the attacker's next damage card lights its Half button.</p>",
  [
    { ruleType: "grants", action: { name: "Weapon Attack" }, actionAs: "uses", boonsAndBanes: { boons: 1 }, tierRiders: [{ tiers: [3], text: "" }] }
  ],
  { ends: { duration: { until: "endOfTurn" } }, appliedToUser: true }
), "Archer");
add("effects", "effect", "Overwatch (Weapon Attack)", "icons/svg/target.svg", fxSys(
  "<p>One [Ranged, Projectile] Weapon Attack (1A) against the triggering creature (Overwatch): on a Tier 2 or 3 they are Hindered (EoT), on a Critical also Pushed 2 (the chips on the attack's rows).</p>",
  [
    { ruleType: "grants", action: { name: "Weapon Attack" }, actionAs: "uses", tierRiders: [{ tiers: [2, 3], text: "The target is @Condition[hindered|rounds:eot]{Hindered (EoT)}." }, { tiers: [], text: "The target is also @Move[pushed|distance:2]{Pushed 2}.", onCritical: true }] }
  ],
  { ends: { duration: { until: "endOfTurn" } }, appliedToUser: true }
), "Archer");
add("effects", "effect", "Deathmark (Weapon Attack)", "icons/svg/target.svg", fxSys(
  "<p>The target of Deathmark went Down: choose a new Marked Quarry (0R) and make one [Ranged, Projectile] Weapon Attack (1A) against them, free (the sheet's ticket).</p>",
  [{ ruleType: "grants", action: { name: "Weapon Attack" }, actionAs: "uses" }],
  { ends: { duration: { until: "endOfTurn" } }, appliedToUser: true }
), "Archer");
add("effects", "effect", "Open Season (the Quarry)", "icons/svg/target.svg", fxSys(
  "<p>For 1 round, [Strike] Actions the Archer's allies make against this creature deal an extra [V] 1d6 Pi (Open Season).</p>",
  [
    { ruleType: "rolls", whoseRolls: "againstThem", extraDamage: [{ dice: "1d6", pool: "B", subtype: "Pi", tiers: [1, 2, 3] }], when: ["action:trait:strike", { not: "user:is:origin" }] }
  ],
  { ends: { duration: { until: "rounds", rounds: 1 } } }
), "Archer");
add("effects", "effect", "Open Season (Weapon Attack)", "icons/svg/target.svg", fxSys(
  "<p>One [Ranged, Projectile] Weapon Attack (1A) against your Marked Quarry, free (Open Season): the button on the card, or the sheet's ticket.</p>",
  [{ ruleType: "grants", action: { name: "Weapon Attack" }, actionAs: "uses" }],
  { ends: { duration: { until: "endOfTurn" } }, appliedToUser: true }
), "Archer");
add("effects", "effect", "Aim (Weapon Attack, 1 Boon)", "icons/svg/target.svg", fxSys(
  "<p>One [Ranged] Weapon Attack (1A) with 1 Boon, free (Aim); it ignores Low cover.</p>",
  [
    { ruleType: "grants", action: { name: "Weapon Attack" }, actionAs: "uses", boonsAndBanes: { boons: 1 } },
    { ruleType: "rolls", whoseRolls: "theirs", ignores: { lowCover: true }, when: ["action:trait:ranged"] }
  ],
  { ends: { duration: { until: "endOfTurn" } }, appliedToUser: true }
), "Talents");
add("effects", "effect", "Covering Fire (1 Bane)", "icons/svg/target.svg", fxSys(
  "<p>1 Bane on [Strike] Actions while in the Covering Fire (the old card).</p>",
  [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: ["action:trait:strike"] }]
), "Archer");
add("effects", "effect", "Covering Fire (+1 Defense)", "icons/svg/shield.svg", fxSys(
  "<p>+1 Defense while in the Covering Fire (the old card).</p>",
  [{ ruleType: "stats", stat: "defense", defense: "every", amount: 1, countsAs: "bonus" }]
), "Archer");
add("effects", "effect", "Covering Fire", "icons/svg/target.svg", { description: "<p>The covered ground (2 rounds): Difficult Terrain and Hazardous Terrain for enemies (Entering, Turn, Movement): [V] 2 + the origin's Weapon Modifier.</p>", where: "onMap", zone: { area: "fromAction", shape: "emanation", size: 2, inside: [{ row: "hazardousTerrain", affects: "enemies", patterns: ["entering", "turn", "movement"], damage: [{ dice: "2 + @origin.wpn", pool: "B", subtype: "W" }] }, { row: "difficultTerrain", affects: "enemies" }], outlineColor: "#c0603a", fillColor: "#c0603a" }, ends: { duration: { until: "rounds", rounds: 2 } } }, "Archer");
// v0.0.831 (the second playtest set, 2026-12-18; book, Chapter 14, "Ash Priest"): Sermon of Ash's Aura gives this to the priest and its allies inside
add("effects", "effect", "Sermon of Ash (Boon on Saves)", "icons/svg/aura.svg", fxSys(
  "<p>1 Boon on Saves while inside the Ash Priest's Aura (Sermon of Ash).</p>",
  [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["roll:save"] }]
), "Bestiary");
// v0.0.887 (Lucas, 2026-12-20, the Acolyte's spells; book, Chapter 14, Ash Acolyte): Ashfall's Zone, Anoint in Ash's Weakness, and the Lingering
// the ash catches into (a Lingering's shape: the Lingering condition's turn-end damage, Shake Off and stacking)
add("effects", "effect", "Ashfall", "icons/svg/aura.svg", {
  description: "<p>Falling ash (2 rounds): the Area is [OT: Obscured] for every creature that has no Fire Resistance or Fire Immunity.</p>",
  where: "onMap",
  zone: { area: "fromAction", shape: "burst", size: 1, inside: [
    { row: "obscuringTerrain", affects: "everyone", alsoOrigin: true, level: "obscured", directions: ["in", "out", "through"], when: [{ not: "target:resists:fire" }] }
  ], outlineColor: "#7a7470", fillColor: "#7a7470" },
  ends: { duration: { until: "rounds", rounds: 2 } }
}, "Bestiary");
add("effects", "effect", "Ash Catches", "icons/svg/fire.svg", fxSys(
  "<p>Lingering [V] 1d4 Fi (Bo/In): the ash of Anoint in Ash caught fire. At the end of each of your turns, you take 1d4 Fire Vigor damage; Shake Off ends it.</p>",
  [{ ruleType: "atMoment", moment: "turnEnd", when: ["user:is:self"], does: "damage", dice: "1d4", pool: "B", subtype: "Fi" }],
  { negative: true, ends: { save: { attribute: "betterOfBodyInstinct", dc: 13, rolled: "withShakeOff", onTier2: "halvedAndEnds" } }, ifAppliedAgain: { stacking: "onePerSubtype" } }
), "Bestiary");
add("effects", "effect", "Anointed in Ash", "icons/svg/fire.svg", fxSys(
  "<p>Weakness (Fire) 2 (EoT). If it came from a Tier 1, it is Weakness (Fire) 3, and the first time you take Fire damage while you have it, the ash catches: you also gain Lingering [V] 1d4 Fi (Bo/In).</p>",
  [{ ruleType: "stats", stat: "weakness", subtype: "Fi", amount: 2 },
   { ruleType: "stats", stat: "weakness", subtype: "Fi", amount: 3, when: [{ equals: ["cause:tier", 1] }] },   // the highest applies (v0.1.49: one Effect for both Tiers)
   { ruleType: "atMoment", moment: "damage", when: ["target:is:self", "damage:subtype:fire", { equals: ["cause:tier", 1] }], does: "givesEffect", effect: { uuid: uuidOf("effects", "Ash Catches"), name: "Ash Catches" } }],
  { negative: true, ends: { duration: { until: "endOfTurn" } } }
), "Bestiary");
// the Bestiary's rebuild (2026-11-25): Crack the Ground's broken floor (the Ogre Chieftain's Encounter Action)
add("effects", "effect", "Crack the Ground", "icons/svg/ice-aura.svg", { description: "<p>The cracked floor (Crack the Ground): Difficult Terrain for every creature until the encounter ends.</p>", where: "onMap", zone: { area: "fromAction", shape: "emanation", size: 2, inside: [{ row: "difficultTerrain", affects: "everyone", alsoOrigin: true }] }, ends: { duration: { until: "endOfEncounter" } } }, "Bestiary");
add("actions", "action", "Precise Aim", "icons/svg/eye.svg", {
  category: "Sharpshooter", level: 1, traits: ["focus"], frequency: "round", distance: "self",
  versions: [noRoll(1, "You gain 1 Boon on your next [Ranged, Projectile, Strike, Weapon] Action.", [uuidOf("effects", "Precise Aim (1 Boon)")]), noRoll(2, "You gain 2 Boons on your next [Ranged, Projectile, Strike, Weapon] Action.", [uuidOf("effects", "Precise Aim (2 Boons)")])]
}, "Archer");
// OT (book 2026-10-30): every Talent is a Talent item (Category, Level, Prerequisites, Theme as data); an Action Talent grants its Action,
// whose category is the Talent's head ("Combat Talent"), so the class window offers the Talent once.

/* ------------------------------------------------------------------ Martial Talents */
// OT (Lucas 2026-10-30): Leg Sweep is a kick, Kickboxer's own Action: it uses your Fists even with no free hand.

/* ------------------------------------------------------------------ Features and Talents */
add("features", "feature", "Divine Connection", "icons/svg/aura.svg", { category: "Paladin Feature", level: 1, talents: 2, description: "<p>Select 1 Talent and 1 Talent with the Divine trait. (Retired in the rules; kept here to test Talent slots.)</p>" });


/* ------------------------------------------------------------------ Talents (book 16-talents.md; OT 2026-10-30): Category, Level, Prerequisites and Theme as data */
// Combat
add("effects", "effect", "Challenged", "icons/svg/combat.svg", fxSys(
  "<p>Your [Strike] Actions against creatures other than the one who challenged you take 1 Bane (Challenge, EoT).</p>",
  [
    { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: ["action:trait:strike", { not: "action:targets:origin" }] }
  ],
  { ends: { duration: { until: "endOfTurn" } } }
), "Talents");
// Mobility
// Magic
// Class Talents

/* ------------------------------------------------------------------ Weapons */
const weapon = (text, img, actions = []) => {
  const w = parseWeaponText(text);
  if (w.problems.length) throw new Error(`${text}: ${w.problems.join("; ")}`);
  add("weapons", "weapon", w.name, img, { ...weaponSystemData(w), actions });
};
// v0.0.407 (Stage 0 in Foundry; book, Chapter 15; archive/book-drafts/weapons-flat.md "DECIDED"): Tier 2 and Tier 3 as a flat part plus one die, which explodes (written
// 1d6! in the book: every weapon's die explodes, explode.mjs). The book's table where it has the weapon; the Greatsword, the one-handed Longsword, the
// Shortbow and the Longbow keep archive/book-drafts/weapons-flat.md's numbers until the Bows and Swords pass replaces them (foundry-backlog.md, F3).
// v0.0.412 (pack F3 part 2; book, Chapter 15, 2026-11-16): the weapon tables as the book writes them. The two Basic bows (Hunting Bow, Recurve Bow:
// Strung, one hand) replace the Shortbow and the Longbow; the Arming Sword replaces the one-handed Longsword, and the Longsword is the two-handed sword
// in the Greatsword's place; Light on the Dagger and the Handaxe. The other weapons are the book's placeholders (their numbers as written).
for (const [text, img] of [
  ["arming sword: melee, slash/pierce, 0/1d4+3/1d6+4", "icons/svg/sword.svg"], ["longsword: melee, two-handed, slash/pierce, 0/1d4+6/1d6+9", "icons/svg/sword.svg"],
  ["kukri: light, melee, tool, slash, 0/1d4+2/1d6+3", "icons/svg/sword.svg"], ["dirk: light, melee, thrown 4/8/12, concealable, pierce/slash, 0/1d4+2/1d4+4", "icons/svg/sword.svg"],
  ["buckler: light, melee, shield 1, blunt, 0/1d4/1d4+1", "icons/svg/shield.svg"], ["round shield: melee, shield 1, shove, blunt, 0/1d4+1/1d4+2", "icons/svg/shield.svg"],
  ["dagger: light, melee, pierce, thrown 4/8/12, 0/1d4+2/1d4+4", "icons/svg/sword.svg"], ["handaxe: light, melee, slash, thrown 4/8/12, 0/1d4+2/1d8+2", "icons/svg/sword.svg"],
  ["greataxe: melee, two-handed, slash, 0/1d6+4/1d8+10", "icons/svg/sword.svg"], ["mace: melee, blunt, 0/1d4+3/1d4+5", "icons/svg/sword.svg"], ["maul: melee, two-handed, blunt, 0/1d4+6/1d6+9", "icons/svg/sword.svg"], 
  // v0.0.857 (the Picks; book, Chapter 15, 2026-12-18): the Nadziak and the Mattock replace the placeholder Greatpick
  ["nadziak: melee, puncture 2 (mail), unassuming, pierce/blunt, 0/1d4+2/1d6+5", "icons/svg/sword.svg"], ["mattock: melee, two-handed, puncture 3 (mail), relocate, tool, vicious, pierce/slash, 0/1d6+4/1d6+9", "icons/svg/sword.svg"],
  ["spear: melee, pierce, thrown 4/8/12, 0/1d4+2/1d4+4", "icons/svg/sword.svg"], ["pike: long, melee, two-handed, pierce, range 3, 0/1d6+4/1d8+6", "icons/svg/sword.svg"],
  ["knuckle dagger: barehanded, melee, pierce, 0/1d4+2/1d4+3", "icons/svg/combat.svg"],
  ["hunting bow: projectile, strung, pierce, ranges 8/16/24, 0/1d4+1/1d4+2", "icons/svg/target.svg"], ["recurve bow: projectile, strung, pierce, ranges 6/12/18, 0/1d4+1/1d6+1", "icons/svg/target.svg"],
  ["hand crossbow: projectile, reload, pierce, ranges 6/12/24, 0/1d4/1d4+1", "icons/svg/target.svg"], ["crossbow: projectile, reload, two-handed, pierce, ranges 10/20/40, 0/1d4+2/1d4+4", "icons/svg/target.svg"],
  ["pistol: firearm, reload, pierce, ranges 5/10/20, 0/1d4/1d8+2", "icons/svg/target.svg"], ["musket: firearm, reload, two-handed, pierce, ranges 10/20/40, 0/1d4/1d8+4", "icons/svg/target.svg"]]) weapon(text, img);

/* ------------------------------------------------------------------ Armor (v0.0.793, the armor pass's 17 armors; book, Chapter 15, The Armors)
// Any character wears any armor; the category gives the drawbacks (config.mjs armorCategories, passives.mjs categorySources), the armor one
// passive, written as its rules. Its description is the book's Flavor line and passive. */
// v0.0.851 (book, Chapter 15, The Armors' Material column): each armor's material
const ARMOR_MATERIAL = { "Buff Coat": "leather", "Arming Doublet": "cloth", "Cuir Bouilli": "leather", "Gambeson": "cloth", "Brigandine": "scale", "Lamellar": "scale", "Almain Rivet": "plate", "Coat of Plates": "scale", "Reiver's Jack": "scale", "Hauberk": "mail", "Corslet": "plate", "Field Harness": "plate", "Gothic Harness": "plate", "Milanese Harness": "plate", "Foot Combat Harness": "plate", "Lancer's Harness": "plate", "Maximilian Harness": "plate" };
const armorDoc = (name, category, flavor, passive, rules = []) => {
  const material = ARMOR_MATERIAL[name];
  if (!material) throw new Error(`${name}: no material (ARMOR_MATERIAL)`);
  const cap = w => w[0].toUpperCase() + w.slice(1);
  add("weapons", "armor", name, "icons/svg/shield.svg", { description: `<p><i>${flavor}</i></p><p><b>${cap(category)}, ${cap(material)}.</b> <b>Passive:</b> ${passive}</p>`, category, material, bonus: 0, ward: 0, worn: false, rules }, "Armor");
};
const nameOr = (...n) => ({ or: n.map(x => `action:name:${x}`) });
const againstThem = (n, when, k = "banes") => ({ ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { [k]: n }, when });
// Light
armorDoc("Buff Coat", "light", "Thick oil-tanned hide, worn by scouts and riders who need to be gone before the fight finds them.", "while you aren't Engaged, your Speed is 1 higher.",
  [{ ruleType: "stats", stat: "speed", amount: 1, when: [{ not: "self:engaged" }], countsAs: "bonus" }]);
armorDoc("Arming Doublet", "light", "A padded doublet cut for movement, made to be fought in, not just worn under steel.", "when you end your own Prone with Stand, or your own Immobilized with Break Free, you Evade 1.",
  [{ ruleType: "changesAction", what: "actionLine", line: "Arming Doublet: if you ended your own Prone, you can @Move[evade|distance:1]{Evade 1}.", when: ["action:name:stand"] },
   { ruleType: "changesAction", what: "actionLine", line: "Arming Doublet: if you ended your own Immobilized, you can @Move[evade|distance:1]{Evade 1}.", when: ["action:name:break-free"] }]);
armorDoc("Cuir Bouilli", "light", "Hardened leather greaves and a molded breast, stiff enough to turn a thorn and a stone.", "your Evade Action can enter Difficult Terrain (not a creature's space), and on each Evade, the first square of it costs no extra movement. Other Evades (one a card gives you) can't.",
  [{ ruleType: "limits", ignoresDifficultTerrain: true, firstSquareOnly: true, when: ["action:name:evade"] }]);
armorDoc("Gambeson", "light", "Many layers of quilted linen that bind tight over a wound and cushion what a blow leaves behind.", "a Save to end a Lingering on you gains 2 Boons.",
  [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 2 }, when: ["action:name:shake-off"] }]);
// Medium
armorDoc("Brigandine", "medium", "Small steel plates riveted inside heavy cloth, each one ready to catch a point.", "Resistance Pierce 1.",
  [{ ruleType: "stats", stat: "resistance", subtype: "Pi", amount: 1 }]);
armorDoc("Lamellar", "medium", "Hundreds of small plates laced into a rigid shell that spreads a blow across the body.", "Resistance Blunt 1.",
  [{ ruleType: "stats", stat: "resistance", subtype: "Bl", amount: 1 }]);
armorDoc("Almain Rivet", "medium", "Breastplate, backplate and tassets on sliding rivets: the half-armor of pikemen who fought shoulder to shoulder.", "flanking gives no Boon against you. You are still flanked for every other rule.",
  [{ ruleType: "rolls", whoseRolls: "againstThem", ignores: { flankingBoon: true } }]);
armorDoc("Coat of Plates", "medium", "Large plates under a cloth cover: a torso that doesn't twist after a feint.", "a Feint or a Tumble against you takes 2 Banes.",
  [againstThem(2, [nameOr("feint", "tumble")])]);
armorDoc("Reiver's Jack", "medium", "Small plates sewn between layers of felt and canvas: a raider's coat that doesn't ring.", "Noisy doesn't apply to you, and a Seek or a Point Out against you takes 1 Bane.",
  [{ ruleType: "limits", ignoresDrawbacks: ["noisy"] }, againstThem(1, [nameOr("seek", "point-out")])]);
armorDoc("Hauberk", "medium", "A long mail shirt with its coif laced across the throat, made to keep a hand from closing on your neck.", "your Break Free gains 1 Boon, and a Grab against you takes 1 Bane.",
  [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["action:name:break-free"] }, againstThem(1, ["action:name:grab"])]);
armorDoc("Corslet", "medium", "Breast, back and tassets to the knee: a foot soldier's steel, worn to plant a heel and take the charge.", "a Shove or a Trip against you takes 1 Bane.",
  [againstThem(1, [nameOr("shove", "trip")])]);
// Heavy
armorDoc("Field Harness", "heavy", "Full plate for the field, built for a man who means to be standing where he started.", "Steadiness +1.",
  [{ ruleType: "stats", stat: "defense", defense: "steadiness", amount: 1, countsAs: "bonus" }]);
armorDoc("Gothic Harness", "heavy", "Fluted steel shaped for the armored fight, where the last of it happens on the ground.", "while you're Prone, [Melee, Strike] Actions against you are Doomed, and so are your own [Melee, Strike] Actions.",
  ["againstThem", "theirs"].map(w => ({ ruleType: "rolls", whoseRolls: w, boonsAndBanes: { doomed: true }, when: ["action:trait:melee", "action:trait:strike", "self:condition:prone"] })));
armorDoc("Milanese Harness", "heavy", "Smooth, rounded Italian plate: a wall of polished steel at the front of the line.", "being Bloodied doesn't let enemies move through your space.",
  [{ ruleType: "limits", spaceBlocksEnemies: true }]);
armorDoc("Foot Combat Harness", "heavy", "Tournament plate for the pollaxe at the barrier, closed and braced against being thrown down.", "a Grab, a Trip, a Shove, a Haul or a Relocate against you takes 1 Bane, and for its Requirements you count as 1 Size Rank higher. When you are willing, you can choose not to count either.",
  [againstThem(1, [nameOr("grab", "trip", "shove", "haul", "relocate"), "user:enemy"]), { ruleType: "stats", stat: "sizeRank", amount: 1, when: [nameOr("grab", "trip", "shove", "haul", "relocate"), "user:enemy"] }]);
armorDoc("Lancer's Harness", "heavy", "Plate with a lance rest and the weight forward, made for the moment of impact.", "Bulky doesn't apply to your Charge.",
  [{ ruleType: "limits", ignoresDrawbacks: ["bulky"], when: ["action:name:charge"] }]);
armorDoc("Maximilian Harness", "heavy", "Fluted plate down to heavy gauntlets that can close on a blade or a face.", "your Fists need no free hand: you can use them with both hands full, and they take no Bane for your hands. Your Fists lose the Non-threatening property. Your Fists don't free a hand for anything else (a [Handle] Action still needs one).",
  [{ ruleType: "changesAction", what: "weaponProperty", weapons: "fists", gainsOrLoses: "gains", property: "nofreehand" }, { ruleType: "changesAction", what: "weaponProperty", weapons: "fists", gainsOrLoses: "loses", property: "nonthreatening" }]);

/* ------------------------------------------------------------------ Folk, Classes, Archetypes */
// Pack R (v0.0.243; book, Folk): vigor / resolve are the Vigor and Resolve bonuses (Dwarf +4 / +1, Elf +1 / +4; the Human's +3 / +2 go where the player chooses: pickHealth).
// v0.0.657 (the Folk sheet): each folk's Flavor line and Description from Chapter 11; v0.0.658: its three features (FOLK_FEATURES, set once the cards are built)
const sp = (name, attrs, pickTwo, vigor, resolve, speed, steadiness = 0, pickHealth = false, flavor = "", description = "") => add("classes", "folk", name, "icons/svg/mystery-man.svg", { attributes: attrs, pickTwo, vigor, resolve, pickHealth, speed, reach: 1, steadiness, flavor, description });   // no Ward value since v0.0.162 (Ward Defense = 11 + Power Modifier)
sp("Human", { body: 0, mind: 0, appeal: 0, instinct: 0 }, true, 3, 2, 5, 0, true, "The most varied of the folk: no two are built alike, and they are hard to wear down and harder to predict.",
  "<p>You choose the two Attributes and the Health split when you build your character. They can't be changed later.</p>");
sp("Dwarf", { body: 1, mind: 1, appeal: -1, instinct: 1 }, false, 4, 1, 4, 1, false, "Broad, dense and close to the ground: slow to move, and slower to be moved.", "<p>A Dwarf is slow but hard to move.</p>");
sp("Elf", { body: -1, mind: 1, appeal: 1, instinct: 1 }, false, 1, 4, 6, 0, false, "Light, quick and keen-eyed, with old magic in the blood: the body gives before the mind does.", "<p>An Elf is fast but frail.</p>");
// v0.0.185 (pack C2): the classes' levels as sections (module/classlevels.mjs), from the book's "by Level" tables; the class window reads them.
// v0.0.409 (pack F2): the Paladin's Stage 0 Features (book/cards/stage0/paladin.json); Reckoning is an Action now (its Escalation 6 Action)
// v0.0.411 (pack F3): the Archer's Stage 0 Features (book/cards/stage0/archer.json)
// v0.0.678: the Scoundrel's Features too (Dirty Fighting, Gang Up, Low Blow, Swing and a Miss); the cards are made later (cardgen), so a list
const U = names => names.map(n => uuidOf(/^(Unchecked Power|Dirty Fighting|Gang Up|Low Blow|Swing and a Miss|Fireblood|Unburnt|Sworn Blade|Steady Draw|Kindled Wrath|Armor of Faith|Roving Judgment|Weight of Judgment|Tireless Vigil|Hallowed Stance|Shifting Aim|Thrill of the Kill|Lean and Loose|Blade and Bow|Clear Lines|Opening Shot|One More Arrow|Fleet)$/.test(n) ? "features" : "actions", n));
const OOC_CARDS = JSON.parse(fs.readFileSync(new URL("../../../book/cards/stage0/ooc-spells.json", import.meta.url), "utf8")).cards;
const OOC = OOC_CARDS.map(c => uuidOf("features", c.name));   // a level 2 caster chooses one whose Affinity it meets (the player checks it)
const sec = (id, title, kind, o = {}) => ({ id, title, kind, mode: o.mode ?? "choice", pick: o.pick ?? 1, items: o.items ?? [], pairs: (o.pairs ?? []).map(([a, b]) => ({ a, b })), freq: o.freq ?? "any", category: o.category ?? "", quick: o.quick ?? [],
  // a "groups" section (classlevels.mjs): the ways to open its groups, the groups, what its chosen items are called, a line under the groups
  modes: (o.modes ?? []).map(m => ({ id: m.id, name: m.name, groups: m.groups ?? 1, pick: m.pick ?? 0, text: m.text ?? "", grants: m.grants ?? [] })), groups: (o.groups ?? []).map(g => ({ id: g.id, name: g.name, grants: g.grants ?? [], ...(g.byMode ? { byMode: g.byMode } : {}), items: g.items ?? [] })), pickTitle: o.pickTitle ?? "", note: o.note ?? "" });   // v0.0.664: quick, the chapter's Quick build
// OT (book 2026-10-30): the Repertoire and Escalation lists with their options.
// Pack R-classes (book 2026-11-04): the Paladin rebuilt for pack R: a Hallmark Reaction (Shield of Faith or Bulwark of Faith), an Encounter Pick, one Escalation Passive per
// level (1, 2, 3) and an Apex (an Encounter Action that needs Escalation 3) at level 1, a Talent every level; Font of Mercy is an Escalation 1 Passive, Divine Surge too,
// Aura of Protection an Encounter Pick, Hand of Mercy a Talent. The Apexes are the class's "escActives" list (the Escalation Actions): the sheet and the class window keep working.
// v0.0.409 (pack F2; book, the Paladin by Level, 2026-11-16): the redesigned Paladin of Stage 0. Level 1: Judge and Smite, a Hallmark Action
// (Binding Light or Lay On Hands), a Hallmark Reaction (Shield of Faith or Rebuke), an Art (one of three, with Modes), the Escalation 2 ability, a
// Skill Talent; level 2: the Escalation hook (Kindled Wrath), an Encounter Pick, the Escalation 4 ability, a Talent; level 3: a second Art, the
// Escalation 6 ability, a Skill Talent; level 4 (not written yet): a Stage Talent. The Talent slots stay empty (Talents set aside). The rung of an
// Escalation ability is its section's title ("Escalation 2 Ability": escblock.mjs passiveThreshold). Modifiers fixed: Weapon +1, Power +2.
add("classes", "class", "Paladin", "icons/svg/angel.svg", {
  description: "<p>You stand in front so the others can stand back. A holy warrior who judges a foe before their god, shields the allies near them, and, when the fight has built long enough, brings all of it down in one blow.</p>", category: "Class", flavor: "Your god's strength flows through your weapon and your hands.",
  // Pack R (v0.0.243; book, Chapter 4 and the class stat block): high 20 / low 10; v0.0.527 (Lucas, 2026-11-26: "Health +½"): high 30 / low 15; v0.0.408: the Stage steps 0 until the book writes them; Rally 6 (+ 1 / 2 / 3 / 4 by Stage).
  choiceA: ["body", "appeal"], choiceB: ["mind", "instinct"], healthHigh: 30, healthLow: 15, stepHigh1: 0, stepLow1: 0, stepHigh2: 0, stepLow2: 0, stepHigh3: 0, stepLow3: 0, bodyMult: 0, mindMult: 0, rallyMod: 6, speedMod: 0,
  // core rework batch 3 (H1, book, Chapter 5): every class chooses its Modifier order (+2 / +1 either way).
  modHigh: 2, modLow: 1, modOrder: "either", defensePoints: 3, features: [],
  // batch 5 (Lucas, 2026-11-25): the Arts and the Escalation abilities (Passives and Reckoning) left the class; level 3 keeps only its Skill Talent.
  repertoire: [], escPassives: [], escActives: [],
  levels: [
    { sections: [sec("pal1attr", "Attribute increases", "attr", { pairs: [["body", "appeal"], ["mind", "instinct"]] }), sec("pal1core", "Features", "items", { mode: "granted", items: U(["Judge", "Smite", "Sworn Blade", "Drawing Light"]) }),
      sec("pal1hall", "Hallmark Action", "items", { items: U(["Binding Light", "Lay On Hands"]), quick: U(["Binding Light"]) }), sec("pal1react", "Hallmark Reaction", "items", { items: U(["Shield of Faith", "Rebuke"]), quick: U(["Shield of Faith"]) }),
      sec("pal1skill", "Skill Talent", "talent")] },
    // v0.0.936 (Lucas, 2026-12-23: "technically removed till we iron level 1 out"): the levels above 2 give nothing (v0.1.31: level 2 is the book's); their cards stay in the compendium
    // (what each gave: book/rules-src/set-aside/class-levels-above-1.md)
    { sections: [sec("pal2core", "Features", "items", { mode: "granted", items: U(["Kindled Wrath"]) }), sec("pal2talent", "Combat Talent", "talent", { category: "combat" }), sec("pal2skill", "Skill Talent", "talent", { category: "skill" })] }, { sections: [] }, { sections: [] }
  ]
});
// v0.0.411 (pack F3; book, the Archer by Level, 2026-11-16): the redesigned Archer of Stage 0, the Paladin's shape: level 1 Shifting Aim and Darting
// Blade, a Hallmark Action (Quick Shots or Strafe), a Hallmark Reaction (Slip Away or Snap Shot), an Art (Footwork, Trick Shots, Spotter), the
// Escalation 2 ability, a Skill Talent; level 2 Thrill of the Kill, an Encounter Pick (Volley, Hit and Run, Covering Fire), the Escalation 4 ability,
// a Talent; level 3 a second Art, the Escalation 6 ability, a Skill Talent. no quarry.

add("classes", "class", "Archer", "icons/svg/target.svg", {
  description: "<p>An Archer fights from a distance and never stands still: many small hits, a knife for the foe who gets close, and gone again.</p>", category: "Class", flavor: "You were made for the shot no one else would take.",
  // Pack R (v0.0.243): high 16 / low 8; v0.0.527 (Lucas, 2026-11-26: "Health +½"): high 24 / low 12; v0.0.408: the Stage steps 0 until the book writes them; Rally 5 (+ 1 / 2 / 3 / 4 by Stage).
  choiceA: ["body", "instinct"], choiceB: ["mind", "appeal"], healthHigh: 24, healthLow: 12, stepHigh1: 0, stepLow1: 0, stepHigh2: 0, stepLow2: 0, stepHigh3: 0, stepLow3: 0, bodyMult: 0, mindMult: 0, rallyMod: 5,
  // core rework batch 3 (H1, book, Chapter 5): every class chooses its Modifier order (+2 / +1 either way).
  modHigh: 2, modLow: 1, modOrder: "either", defensePoints: 1, speedMod: 1, features: [],
  // batch 5 (Lucas, 2026-11-25): the Arts and the Escalation Passives left the class; level 3 keeps only its Skill Talent.
  repertoire: [], escPassives: [], escActives: [],
  levels: [
    { sections: [sec("arc1attr", "Attribute increases", "attr", { pairs: [["body", "instinct"], ["mind", "appeal"]] }), sec("arc1core", "Features", "items", { mode: "granted", items: U(["Shifting Aim", "Darting Blade", "Steady Draw", "Harrying Shot"]) }),
      sec("arc1hall", "Hallmark Action", "items", { items: U(["Quick Shots", "Strafe"]), quick: U(["Quick Shots"]) }), sec("arc1react", "Hallmark Reaction", "items", { items: U(["Slip Away", "Snap Shot"]), quick: U(["Snap Shot"]) }),
      sec("arc1skill", "Skill Talent", "talent")] },
    // v0.0.936 (Lucas, 2026-12-23: "technically removed till we iron level 1 out"): the levels above 2 give nothing (v0.1.31: level 2 is the book's); their cards stay in the compendium
    // (what each gave: book/rules-src/set-aside/class-levels-above-1.md)
    { sections: [sec("arc2core", "Features", "items", { mode: "granted", items: U(["Thrill of the Kill"]) }), sec("arc2talent", "Combat Talent", "talent", { category: "combat" }), sec("arc2skill", "Skill Talent", "talent", { category: "skill" })] }, { sections: [] }, { sections: [] }
  ]
});

// v0.0.678 (the Scoundrel's Foundry pass, version 2; book, 16-scoundrel.md, a playtest trial): level 1 Dirty Fighting, Gang Up, Low Blow and Needling
// Word, a Hallmark Action (Get Under Its Skin or Cheap Distraction), a Hallmark Reaction (Take the Opening or Heckle), a Skill Talent; level 2 Swing and
// a Miss (the Escalation hook, Bronze) and a Talent (its Encounter Pick is not written yet). Starting Mastery 5 with a Light weapon: Dirty Fighting's
// modact mastery rule (the Archer's Shifting Aim precedent), so pc() takes start: "Dirty Fighting".
add("classes", "class", "Scoundrel", "icons/svg/daze.svg", {
  description: "<p>You don't fight fair, and you don't fight quiet. A frontline rogue with a quick blade and a quicker mouth: you stand in the foe's face, mock them until they swing wild, and cut them wherever they aren't looking. (A playtest trial: levels 1 and 2 are written.)</p>", category: "Class", flavor: "Every edge your friends give you becomes another wound.",
  choiceA: ["appeal", "instinct"], choiceB: ["body", "mind"], healthHigh: 28, healthLow: 14, stepHigh1: 0, stepLow1: 0, stepHigh2: 0, stepLow2: 0, stepHigh3: 0, stepLow3: 0, bodyMult: 0, mindMult: 0, rallyMod: 6,
  modHigh: 2, modLow: 1, modOrder: "either", defensePoints: 2, speedMod: 0, features: [],
  repertoire: [], escPassives: [], escActives: [],
  levels: [
    { sections: [sec("sco1attr", "Attribute increases", "attr", { pairs: [["appeal", "instinct"], ["body", "mind"]] }), sec("sco1core", "Features", "items", { mode: "granted", items: U(["Dirty Fighting", "Gang Up", "Low Blow", "Needling Word"]) }),
      sec("sco1hall", "Hallmark Action", "items", { items: U(["Get Under Its Skin", "Cheap Distraction"]), quick: U(["Get Under Its Skin"]) }), sec("sco1react", "Hallmark Reaction", "items", { items: U(["Take the Opening", "Heckle"]), quick: U(["Heckle"]) }),
      sec("sco1skill", "Skill Talent", "talent")] },
    // v0.0.936 (Lucas, 2026-12-23: "technically removed till we iron level 1 out"): the levels above 2 give nothing (v0.1.31: level 2 is the book's); their cards stay in the compendium
    // (what each gave: book/rules-src/set-aside/class-levels-above-1.md)
    { sections: [sec("sco2core", "Features", "items", { mode: "granted", items: U(["Swing and a Miss"]) }), sec("sco2talent", "Combat Talent", "talent", { category: "combat" }), sec("sco2skill", "Skill Talent", "talent", { category: "skill" })] }, { sections: [] }, { sections: [] }
  ]
});

// v0.0.604 (magic's playtest kit; the book, Sorcerer: Fire Bloodline, 17-sorcerer.md, a trial): the first caster. Each blood is a class of its own;
// the Fire Bloodline's level 1: Fireblood, Stoke and Unburnt; a Hallmark Action (Heartfire or Blood Bloom, [Innate] spells of the blood); no Hallmark
// Reaction and no Power Basic attack (a caster class); its spells (the book: two whose ranks it meets and two more of Fire; only two are written yet).
// The ranks (Fire 1 and a School) aren't tracked by Foundry yet: the spells written so far are Fire 1 • Evocation 1, and its Hallmarks are [Innate].
add("classes", "class", "Sorcerer: Fire Bloodline", "icons/svg/fire.svg", {
  description: "<p>You didn't learn magic: you were born with it. A dragon's fire runs in your veins; every flame you cast leaves its heat in you, and you choose when to let it all out. Your own fire can't burn you. (A playtest trial: levels 1 and 2 are written.)</p>", category: "Class", flavor: "The heat in your blood is yours to spend.",
  choiceA: ["appeal", "mind"], choiceB: ["body", "instinct"], healthHigh: 24, healthLow: 12, stepHigh1: 0, stepLow1: 0, stepHigh2: 0, stepLow2: 0, stepHigh3: 0, stepLow3: 0, bodyMult: 0, mindMult: 0, rallyMod: 5,
  modHigh: 2, modLow: 1, modOrder: "power", defensePoints: 1, speedMod: 0, features: [],
  magic: { paths: 1, schools: 1, startPaths: ["fire"] },   // book: Fire rank 1 and one School of your choice at rank 1
  repertoire: [], escPassives: [], escActives: [],
  levels: [
    { sections: [sec("sor1attr", "Attribute increases", "attr", { pairs: [["appeal", "mind"], ["body", "instinct"]] }), sec("sor1core", "Features", "items", { mode: "granted", items: U(["Fireblood", "Stoke", "Unburnt"]) }),
      sec("sor1hall", "Hallmark Action", "items", { items: U(["Heartfire", "Blood Bloom"]), quick: U(["Heartfire"]) }), sec("sor1spells", "Spells", "magic", { pick: 2, quick: U(["Fire Bolt", "Burning Ground"]) }),
      sec("sor1skill", "Skill Talent", "talent")] },
    { sections: [sec("sor2core", "Features", "items", { mode: "granted", items: U(["Unchecked Power"]) }), sec("sor2talent", "Combat Talent", "talent", { category: "combat" }), sec("sor2ooc", "Out-of-Combat Spell", "items", { items: OOC })] }, { sections: [] }, { sections: [] }   // levels 3 and 4 are not written yet
  ]
});

/* ------------------------------------------------------------------ NPCs (Actors, with their items inside) */
const { basicItemData, BASIC_ACTIONS, wanted } = await import("../module/basic.mjs");   // v0.0.214: no Weapon Attack or Fists Action on NPCs
// v0.0.334 (Lucas: "Basic Actions should have Actions in the compendium"): each Basic Action in the Actions compendium (folder Basic Actions), with its
// basic flag, so one dragged onto a creature works as the built-in one (a creature already has them all: this is for reading, the GM's own NPCs, a world copy)
for (const k of Object.keys(BASIC_ACTIONS)) { const d = basicItemData(k); docs.push({ pack: "actions", type: "action", name: d.name, img: d.img, folder: "Basic Actions", system: d.system, flags: d.flags }); }
const { fistsItemData } = await import("../module/fists.mjs");
const { NPC_RANKS } = await import("../module/npcnumbers.mjs");   // v0.0.665: the ranks' defaults
const actors = [];
// v0.0.184: the id includes the type, so a weapon and its Basic attack can share a name ("Cudgel"); a duplicate id stopped the whole build.
const embedded = (actorName, type, name, img, system, flags = {}) => ({ _id: idOf("Item", type === "action" ? `${actorName}:${name}` : `${actorName}:${type}:${name}`), name, type, img, system, flags, effects: [], folder: null, sort: 0, ownership: { default: 0 } });
const npcWeapon = (actorName, text, img) => { const w = parseWeaponText(text); if (w.problems.length) throw new Error(`${text}: ${w.problems.join("; ")}`); return embedded(actorName, "weapon", w.name, img, { ...weaponSystemData(w), wielded: true }); };
const npcAction = (actorName, name, img, system, flags = {}) => embedded(actorName, "action", name, img, system, flags);
// v0.0.855 (Lucas, 2026-12-18: "Assign yourself to the current NPCs, including weapons"; book, Chapter 14, "Its weapon is an item from the Gear
// document" and "An NPC's armor"): an NPC's weapon and armor are copies of the compendium's (its weapon wielded unless told, its armor worn).
const gearOf = (type, name) => { const d = docs.find(x => x.type === type && x.name === name); if (!d) throw new Error(`no ${type} called ${name}`); return d; };
const gearWeapon = (actorName, name, o = {}) => { const d = gearOf("weapon", name); return embedded(actorName, "weapon", d.name, d.img, { ...structuredClone(d.system), actions: [], wielded: true, ...o }); };
const gearArmor = (actorName, name) => { const d = gearOf("armor", name); return embedded(actorName, "armor", d.name, d.img, { ...structuredClone(d.system), worn: true }); };
// v0.0.665 (the NPC Builder remade; book, Chapter 14): an NPC's numbers are typed: its rank's defaults (npcnumbers.mjs NPC_RANKS) unless given.
const npc = ({ name, img, role, extra = [], npcRole = "", size = 3, sys = {} }) => {
  const R = NPC_RANKS[role], basics = Object.keys(BASIC_ACTIONS).filter(k => wanted({ type: "npc" }, k)).map(k => { const d = basicItemData(k, { npc: true }); return embedded(name, "action", d.name, d.img, d.system, d.flags); });
  actors.push({ name, img, system: { level: 1, size, role, npcRole, vigor: R.vigor, resolve: R.resolve, armorDef: 13, wardDef: 13, arms: 2, power: 2, speed: 5, damageRating: "moderate", cvTyped: 0, useEscalation: false, ...sys },
    items: [...extra, ...basics, (() => { const f = fistsItemData(), e = embedded(name, "weapon", f.name, f.img, f.system, f.flags); e._id = idOf("Item", `${name}:weapon:Fists`); return e; })()] });
};
// v0.0.333 (Lucas): the portraits (art/npcs/; the Grave Wisp's since 2026-11-25).
// v0.0.183 (Lucas: a complete rebuild, simple NPCs to test with): one NPC for each rank, at level 1. v0.0.407 (Stage 0 in Foundry): the Bestiary's
// Stage 0 examples (book: Example NPCs (Stage 0); their Actions: book/cards/bestiary.json, on the turn budget, the damage written whole); the Bandit
// Thug, a Grunt, is built the same way. The weapon in its hands is only what the attack looks like.
// The Bestiary's rebuild (2026-11-25; book, Bestiary, The playtest creatures; book/cards/goblin-sneak-redesign.md): the Goblin Sneak, the first Minion:
// 3 ticks (no Health; v0.0.585, it was 2), Armor Defense 13, Ward Defense 12, Weapon and Power +2 (typed), Instinct +2, Body 0, Mind 0, Appeal -1, Speed 6, Tag Goblin;
// 3 AP and no Reaction Point (its rank). Its cards: book/cards/stage0/bestiary.json; its old cards (Rusty Knife, Dirty Trick) left Foundry.
{
  const n = "Goblin Sneak", shiv = gearWeapon(n, "Dirk"), coat = gearArmor(n, "Buff Coat");
  npc({ name: n, img: "systems/twod12/art/npcs/goblin-sneak.png", role: "minion",
    sys: { attributes: { body: 0, mind: 0, appeal: -1, instinct: 2 }, wardDef: 12, speed: 6, ticks: 3, tags: ["goblin"], assess: { skills: [{ key: "survival", dc: 13 }], dc: 13 }, commonKnowledge: "<p>Goblins come in packs, and one that goes down only makes the rest angrier.</p>" }, extra: [shiv, coat] });
}
{
  const n = "Bandit Thug", club = npcWeapon(n, "cudgel: melee, blunt, 0/1d4/1d6", "icons/svg/combat.svg");
  npc({ name: n, img: "systems/twod12/art/npcs/bandit-thug.png", role: "grunt", sys: { attributes: { body: 1, mind: 0, appeal: -1, instinct: 0 } }, extra: [club] });   // v0.0.665: the Attributes it had (Body High), the rank's other defaults
}
// The Bestiary's rebuild (2026-11-25; book/bestiary-design.md, decisions 12 to 15; book/cards/orc-warrior-redesign.md): the Orc Warrior is the first
// Default Standard, built from the ground up: its numbers are typed (Custom), not read from the old tables: Health 50 since v0.0.542 (Vigor 31, Resolve 19; Lucas, 2026-11-28, after playtest 12: Health x1.1; 45: 28 / 17 from v0.0.527, Vigor 28,
// Resolve 17; it was 36: 22 / 14, the default's 18 / 18 with 4 moved; Lucas, 2026-11-26: a quarter more staying power), Armor and Ward Defense 13, Body +2, Instinct +1, Appeal +1, Mind -1; Weapon and Power +2 (a Standard's Medium).
// Its cards: book/cards/stage0/bestiary.json (two Basic attacks, a Special, a Reaction, a Feature). The old sheet's cards (Cleaver, Brutal Swing,
// Avenge Kin) left Foundry: OLD_CLASS_DOCS keeps them for the tests of the machinery they exercised.
{
  const n = "Orc Warrior", axe = gearWeapon(n, "Handaxe"), jav = gearWeapon(n, "Spear", { wielded: false, thrownRange: "6" }), mail = gearArmor(n, "Hauberk");   // the Spear on its back: the Barbed Javelin's Setup draws it; its Range is the card's 6 squares (Chapter 14)
  npc({ name: n, img: "systems/twod12/art/npcs/orc-warrior.png", role: "standard",
    extra: [axe, jav, mail], sys: { attributes: { body: 2, mind: -1, appeal: 1, instinct: 1 }, vigor: 31, resolve: 19, assess: { skills: [{ key: "survival", dc: 13 }], dc: 13 }, commonKnowledge: "<p>Orcs fight harder once they bleed.</p>" } });   // v0.0.655 (Assess): every stat block has an Assess and a Common knowledge line (book, Chapter 14)
}
// The Bestiary's rebuild (2026-11-25; book/cards/grave-wisp-redesign.md): the Grave Wisp, the first Grunt: Health 24 (Vigor 9, Resolve 15) since v0.0.542 (22: 8 / 14 from v0.0.527; 18: 6 / 12 before), Armor
// Defense 12, Ward Defense 14, Weapon and Power +2, Mind +2, Instinct +1, Appeal 0, Body -1, Speed 6, Resistance Psychic 3, Weakness Holy 3,
// Immunity Cold; 3 AP and the Reaction Point (its rank); no weapon (its Actions are Power Actions). Its portrait: art/npcs/grave-wisp.png (Lucas).
{
  npc({ name: "Grave Wisp", img: "systems/twod12/art/npcs/grave-wisp.png", role: "grunt",
    sys: { attributes: { body: -1, mind: 2, appeal: 0, instinct: 1 }, vigor: 9, resolve: 15, armorDef: 12, wardDef: 14, speed: 6, dmgMods: "Resistance Psychic 3, Weakness Holy 3, Immunity Cold", assess: { skills: [{ key: "religion", dc: 13 }], dc: 13 }, commonKnowledge: "<p>Holy things burn the restless dead.</p>" } });
}
// The Bestiary's rebuild (2026-11-25; book/cards/ogre-chieftain-redesign.md): the Ogre Chieftain, the first Elite: Health 99 (Vigor 61, Resolve 38) since v0.0.542 (90: 55 / 35 from v0.0.527; 72: 44 / 28 before),
// Armor Defense 14, Ward Defense 12, Weapon and Power +2, Body +3, Instinct +1, Appeal +1, Mind -1, Large (4), Reach 2, Steadiness 1, Speed 5, Tag
// Ogre; 4 AP and the Reaction Point; no Escalation (Elite Escalation is deprecated); its extra is its Encounter Action, Crack the Ground. A club in
// one hand, the other free (Crushing Grip). Its old cards (Club, Overhead Smash, Ground Slam, Rally the Tribe) left Foundry.
{
  const n = "Ogre Chieftain", club = gearWeapon(n, "Mace");   // its Natural Armor (Leather): added with the Features, below
  npc({ name: n, img: "systems/twod12/art/npcs/ogre-chieftain.png", role: "elite", size: 4,
    sys: { attributes: { body: 3, mind: -1, appeal: 1, instinct: 1 }, vigor: 61, resolve: 38, armorDef: 14, wardDef: 12, reachBase: 2, steadiness: 1, tags: ["ogre"], assess: { skills: [{ key: "survival", dc: 13 }], dc: 13 }, commonKnowledge: "<p>An ogre throws anything they can lift, their own goblins included.</p>" }, extra: [club] });
}
// v0.0.831 (the second playtest set, 2026-12-18; Lucas: "lets create new NPCs and playtest maps"; book, Chapter 14, "The second playtest set";
// the record: book/bestiary-design.md, "The Ash Cult"): the Ash Cult (Acolyte, Priest, Pyre Guard, Templar) and the Wolf of Chapter 14's guide.
// Their cards: book/cards/stage0/bestiary.json. Each weapon is an item linked to the Actions that use it; the damage is the card's (Chapter 14).
{
  const n = "Ash Acolyte", sickle = gearWeapon(n, "Kukri"), robe = gearArmor(n, "Gambeson");
  npc({ name: n, img: "systems/twod12/art/npcs/ash-acolyte.png", role: "minion",
    sys: { attributes: { body: 1, mind: 0, appeal: 0, instinct: 1 }, ticks: 3, dmgMods: "Resistance Fire 2", tags: ["ashbound", "humanoid"], assess: { skills: [{ key: "religion", dc: 13 }], dc: 13 }, commonKnowledge: "<p>The Ash Cult's faithful believe the pyre takes the worthy, and they walk into it when told.</p>" }, extra: [sickle, robe] });
}
{
  const n = "Ash Priest", censer = gearWeapon(n, "Mace");
  npc({ name: n, img: "systems/twod12/art/npcs/ash-priest.png", role: "standard", npcRole: "controller",
    sys: { attributes: { body: -1, mind: 2, appeal: 1, instinct: 1 }, vigor: 20, resolve: 30, armorDef: 12, wardDef: 14, power: 3, damageRating: "low", dmgMods: "Resistance Fire 2", tags: ["ashbound", "humanoid"], assess: { skills: [{ key: "religion", dc: 13 }], dc: 13 }, commonKnowledge: "<p>The priests speak for the pyre, and their faithful stand firmer near them.</p>" }, extra: [censer] });
}
{
  const n = "Pyre Guard", spear = gearWeapon(n, "Spear"), brig = gearArmor(n, "Brigandine");
  npc({ name: n, img: "systems/twod12/art/npcs/pyre-guard.png", role: "standard", npcRole: "soldier",
    sys: { attributes: { body: 2, mind: 0, appeal: 0, instinct: 1 }, vigor: 41, resolve: 22, armorDef: 14, damageRating: "low", reachBase: 2, steadiness: 1, dmgMods: "Resistance Fire 2", tags: ["ashbound", "humanoid"], assess: { skills: [{ key: "survival", dc: 13 }], dc: 13 }, commonKnowledge: "<p>A pyre guard doesn't chase you; they wait for you to walk past.</p>" }, extra: [spear, brig] });
}
{
  const n = "Ash Templar", sword = gearWeapon(n, "Arming Sword"), plate = gearArmor(n, "Field Harness");
  npc({ name: n, img: "systems/twod12/art/npcs/ash-templar.png", role: "elite",
    sys: { attributes: { body: 2, mind: 0, appeal: 2, instinct: 0 }, vigor: 55, resolve: 44, armorDef: 14, wardDef: 12, steadiness: 1, dmgMods: "Resistance Fire 2", tags: ["ashbound", "humanoid"], assess: { skills: [{ key: "religion", dc: 13 }], dc: 13 }, commonKnowledge: "<p>A templar has walked through the pyre once already.</p>" }, extra: [sword, plate] });
}
{
  npc({ name: "Wolf", img: "systems/twod12/art/npcs/wolf.png", role: "grunt", npcRole: "skirmisher",
    sys: { attributes: { body: 1, mind: -1, appeal: 0, instinct: 2 }, vigor: 12, resolve: 7, armorDef: 14, wardDef: 14, speed: 7, tags: ["beast"], assess: { skills: [{ key: "survival", dc: 13 }], dc: 13 }, commonKnowledge: "<p>Wolves hunt in packs and go for the legs.</p>" } });
}
actors.forEach(a => { a.system.level = 1; });

/* ------------------------------------------------------------------ The Paladin (Rounds 11 and 12 of the rules) */
// A version made from a damage text and a free text for each Tier (the damage as the card's dice, the text as its words).
const vt = (ap, tiers, effects = "", extra = {}) => {
  const p = tiers.map(([d, t]) => { const r = parseTierFull(d || ""); return { insts: r.insts, text: [r.text, t ? convertEffects(t) : ""].filter(Boolean).join(" ") }; });
  return { ap, noTiers: false, t1: p[0].insts, t2: p[1].insts, t3: p[2].insts, x1: p[0].text, x2: p[1].text, x3: p[2].text, effects: convertEffects(effects), fx: fx0(), ...extra };
};
const FX = (name, img, system) => add("effects", "effect", name, img, system, "Paladin");
const nod = { all: [], any: [], none: [] };
const dur = (type, rounds = 1) => ({ type, rounds });
// v0.0.261 (cards session 5, Lucas): Consecrated Ground is a Zone
FX("Consecrated Ground (1 Bane)", "icons/svg/sun.svg", fxSys(
  "<p>1 Bane on [Weapon], [Power] and [Signature] Actions while in the Consecrated Ground.</p>",
  [
    { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: [{ or: ["action:trait:weapon", "action:trait:power", "action:trait:signature"] }] }
  ]
));
FX("Consecrated Ground", "icons/svg/sun.svg", { description: "<p>The consecrated ground (3 rounds): Difficult Terrain for enemies; you and your allies who start a turn in it gain Guard equal to 2 + your Power Modifier.</p>", where: "onMap", zone: { area: "fromAction", shape: "emanation", size: 2, inside: [{ row: "difficultTerrain", affects: "enemies" }, { row: "gainsGuard", affects: "allies", alsoOrigin: true, amount: "@origin.pow + 2" }], outlineColor: "#d4a62a", fillColor: "#d4a62a" }, ends: { duration: { until: "rounds", rounds: 3 } } });

// Effects the Paladin's cards apply
FX("Divine Power (1 Bane)", "icons/svg/degen.svg", fxSys(
  "<p>1 Bane on [Strike] Actions (EoT).</p>",
  [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: ["action:trait:strike"] }],
  { ends: { duration: { until: "endOfTurn" } } }
));
FX("Beacon (+1 Defense)", "icons/svg/shield.svg", fxSys(
  "<p>+1 Defense while you are inside the Beacon's Aura.</p>",
  [{ ruleType: "stats", stat: "defense", defense: "every", amount: 1, countsAs: "bonus" }]
));
FX("Divine Vigil (Boon against Fear)", "icons/svg/aura.svg", fxSys(
  "<p>1 Boon on Saves against [Fear] Actions, while you are inside Divine Vigil's Aura.</p>",
  [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["roll:save", "source:trait:fear"] }]
));
FX("Divine Surge", "icons/svg/sun.svg", fxSys(
  "<p>For 1 round, the next time an ally deals damage to this creature, they deal an extra @Damage[1d8[mind,holy]]{[R] 1d8 Ho} (Divine Surge). Then remove this mark.</p>",
  [],
  { ends: { duration: { until: "rounds", rounds: 1 } } }
));

// Features: the Paladin's core features, the passives of the picks, and the choices
FX("Radiant Zeal", "icons/svg/sun.svg", fxSys(
  "<p>Your next [Strike] Action that deals damage deals an extra [R] 1d6 Ho (Radiant Zeal, while your Escalation is 1 or more). Given again at the start of each of your turns.</p>",
  [
    { ruleType: "rolls", whoseRolls: "theirs", extraDamage: [{ dice: "1d6", pool: "M", subtype: "Ho", tiers: [1, 2, 3] }], when: ["action:trait:strike", { atLeast: ["self:escalation", 1] }] }
  ],
  { ends: { theyUseAction: { when: ["action:trait:strike"] } }, appliedToUser: true }
));
add("features", "feature", "Aegis", "icons/svg/shield.svg", { category: "Paladin Feature", level: 1, description: "<p>At the start of each encounter, choose one ally. While you are within 3 squares of them, you and they gain 1 Boon on Saves. (Not automated: choose the ally and add the Boon by hand.)</p>" });
add("features", "feature", "Mercy's Reward", "icons/svg/regen.svg", { category: "Paladin Feature", level: 1, description: "<p>When you heal an ally with Lay On Hands, your next Smite is Empowered 2. It is used up by that Smite. (Not automated.)</p>" });
add("features", "feature", "Divine Vigil", "icons/svg/aura.svg", { category: "Paladin Escalation", level: 1, description: "<p>While your Escalation is 2 or more, you and your allies in an Aura 3 around you gain 1 Boon on Saves against [Fear] Actions.</p>", rules: [{ id: "r0", ruleType: "aura", size: 3, inside: [{ row: "givesEffect", affects: "allies", alsoOrigin: true, effect: { uuid: uuidOf("effects", "Divine Vigil (Boon against Fear)") } }], outlineColor: "#d4a62a", fillColor: "#d4a62a", when: [{ atLeast: ["self:escalation", 2] }] }] });
add("features", "feature", "Avenger's Oath", "icons/svg/sword.svg", { category: "Paladin Escalation", level: 1, description: "<p>While your Escalation is 2 or more, when an ally within 5 squares becomes Bloodied, you gain 1 Boon on your next [Strike] Action. (Not automated.)</p>" });

// Actions: the picks
const PAL = "Paladin Feature";
add("actions", "action", "Vow of Enmity", "icons/svg/sword.svg", { category: PAL, level: 1, traits: ["divine", "power"], frequency: "round", targets: "One / one / two creatures", distance: "5", versions: [
  vt(1, [["", "No effect."], ["", "Your next [Strike] Action against them gains 1 Boon, and you increase your Empowered value by 1 for that Strike."], ["1d8MH", "As Tier 2."]]),
  vt(2, [["", "No effect."], ["1d6MH", "As 1 AP."], ["1d6MH", "As Tier 2, and the target is Vulnerable 1 (EoT)."]]),
  vt(3, [["", "No effect."], ["1d6MH", "As 2 AP."], ["1d6MH", "As 2 AP."]])] }, "Paladin");
// OT (book 2026-10-30): Shield of Faith is a 0R Escalation Active (Escalation 1), 1d8 + your Power Modifier.
add("actions", "action", "Rebuke (old)", "icons/svg/sun.svg", { category: PAL, level: 1, traits: ["divine", "power"], frequency: "turn", reaction: true, reactionKind: "trigger", targets: "The triggering creature", distance: "reach", trigger: "An enemy within Reach damages an ally.", versions: [
  vt(1, [["1d4+1MH", ""], ["1d6+1MH", ""], ["1d8+1MH", ""]], "", { critical: "The target is Vulnerable 1 (EoT)." }),
  vt(2, [["1d6+1MH", "Pushed 1."], ["1d8+1MH", "Pushed 2."], ["1d10+1MH", "Pushed 3."]], "", { critical: "The target is Vulnerable 1 for 1 round." })] }, "Paladin");
add("actions", "action", "Champion's Challenge", "icons/svg/combat.svg", { category: PAL, level: 1, traits: ["divine", "power"], frequency: "round", targets: "One / two creatures", distance: "5", versions: [
  vt(1, [["", "No effect."], ["", "1 Bane on [Strike] and [Power] Actions against anyone other than you (EoT)."], ["", "As Tier 2, but 2 Banes instead of 1."]]),
  vt(2, [["", "No effect."], ["", "As 1 AP."], ["", "As 1 AP."]])] }, "Paladin");
const dr = (ap, extra) => [
  vt(ap, [["1WB,1d10MH", ""], ["1WB,1d12MH", ""], ["1WB,2d8MH", ""]], extra, { mode: "weapon", critical: "The target is Pushed 3." }),
  vt(ap, [["2d8MH", ""], ["2d10MH", ""], ["2d12MH", ""]], extra, { mode: "power", critical: "The target is Pushed 3." })];
add("actions", "action", "Divine Retribution", "icons/svg/sword.svg", { category: PAL, level: 1, traits: ["divine", "strike", "split"], frequency: "encounter", reaction: true, reactionKind: "trigger", targets: "The triggering creature", distance: "weapon", trigger: "You take damage from an enemy within the Distance of this Action.", versions: [
  ...dr(2, ""), ...dr(3, "As 2R, and every enemy in an Emanation 2 centered on you, except the triggering creature, must make an Appeal Save: [R] 1d10 Ho; Pushed 2 / [R] 1d8 Ho / 0.")] }, "Paladin");
// the Escalation Actives
const PE = "Paladin Escalation";
add("actions", "action", "Call to Arms", "icons/svg/angel.svg", { category: PE, level: 1, traits: ["divine"], frequency: "round", escalation: 1, targets: "One Down ally", distance: "3", versions: [noRoll(0, "The ally can use 1 Rally Point.")] }, "Paladin");
add("actions", "action", "Judgment", "icons/svg/sword.svg", { category: PE, level: 1, traits: ["divine", "power"], frequency: "round", escalation: 2, targets: "One enemy", distance: "reach", versions: [vt(1, [["", "No effect."], ["2d6MH", "Hindered (EoT)"], ["2d8MH", "Hindered (EoT)"]])] }, "Paladin");
// v0.0.330 (Lucas: "create one yourself for testing purposes"): a test Action whose area deals damage, through a Zone (an Effect placed on the map).
add("effects", "effect", "Fire Patch (test Zone)", "icons/svg/fire.svg", { description: "<p>Burning ground: a creature that enters it takes [V] 1d6 Fire (at most once per turn-cycle). Lasts 3 rounds. A test Zone.</p>", where: "onMap", zone: { area: "fromAction", shape: "emanation", size: 2, inside: [{ row: "hazardousTerrain", affects: "everyone", alsoOrigin: true, patterns: ["entering"], damage: [{ dice: "1d6", pool: "B", subtype: "Fi" }] }], outlineColor: "#e8582a", fillColor: "#e8582a" }, ends: { duration: { until: "rounds", rounds: 3 } } }, "Testing");
add("actions", "action", "Fire Patch (test)", "icons/svg/fire.svg", { category: "Testing", level: 0, traits: ["area"], frequency: "atwill", targets: "The squares of the Area", flavor: "The ground catches, and it does not go out.",
  areaCfg: { size: 1, shape: "emanation", within: 5, targets: "all", center: false, keep: true, rounds: 3 },
  versions: [noRoll(1, "You set the ground on fire for 3 rounds. A creature that enters it takes [V] 1d6 Fire (once per turn-cycle).", [uuidOf("effects", "Fire Patch (test Zone)")])] }, "Testing");
// v0.0.604 (the book, Chapter 10's first spells, a trial): Burning Ground's Zone, 2 rounds: Hazardous Terrain for every creature [HT: Entering, Turn],
// [V] 1d8! Fi a hit (its origin too: Unburnt, an Immunity limited to its own [Fire, Spell] Actions, makes a Fire Sorcerer immune to it: the Zone keeps
// the placing Action's traits); placing it again ends the earlier one (Ends: recast). v0.0.612: canonical (its rules, its Ends and lifecycle as written).
// v0.0.744 (Lucas: "Merge"): the 3 AP Version's Zone is this one too (its own Effect from v0.0.613 to 743, Sorcerer S23, S26): its Difficult Terrain
// row works only when the 3 AP Version placed it (the row's `when`, the placed Zone's context; EFFECTS-PROTOCOL: a Zone's inside.ht and inside.diff;
// Safe, when it is bought, would be ht.who "enemies" with diff kept "all")
add("effects", "effect", "Burning Ground", "icons/svg/fire.svg", { description: "<p>Burning ground (2 rounds): Hazardous Terrain for every creature [HT: Entering, Turn]: [V] 2 + 1d6! Fi, once a turn-cycle. From the 3 AP Version, it is also Difficult Terrain for every creature while it burns. When its origin uses Burning Ground again, this one ends.</p>", where: "onMap", zone: { area: "fromAction", shape: "emanation", size: 2, inside: [{ row: "hazardousTerrain", affects: "everyone", alsoOrigin: true, patterns: ["entering", "turn"], damage: [{ dice: "2 + 1d6!", pool: "B", subtype: "Fi" }] }, { row: "difficultTerrain", affects: "everyone", alsoOrigin: true, when: [{ equals: ["cause:ap", 3] }] }], outlineColor: "#e8582a", fillColor: "#e8582a" }, ends: { duration: { until: "rounds", rounds: 2 }, originPlacesAgain: true } }, "Spells");
// v0.0.613 (Sorcerer S28 to S33; book, Chapter 3, Trail): Cinder Stride's Trail, a Zone of the shape "trail" (the squares its user left during the
// Advance, one area): 2 rounds, Hazardous Terrain for every creature [HT] Entering and Turn, [V] 2 Fi (its user too: Unburnt makes a Fire Sorcerer immune,
// the Zone keeps the Action's traits). The card's @Move[advance|...|trail:...] places it once the Advance ends (trail.mjs).
add("effects", "effect", "Cinder Stride (Trail)", "icons/svg/fire.svg", { description: "<p>Your Trail burns (2 rounds): Hazardous Terrain for every creature [HT: Entering, Turn]: [V] 2 Fi, once a turn-cycle, one area however many squares it has.</p>", where: "onMap", zone: { area: "setHere", shape: "trail", size: 1, inside: [{ row: "hazardousTerrain", affects: "everyone", alsoOrigin: true, patterns: ["entering", "turn"], damage: [{ dice: "2", pool: "B", subtype: "Fi" }] }], outlineColor: "#e8582a", fillColor: "#e8582a" }, ends: { duration: { until: "rounds", rounds: 2 }, originPlacesAgain: true } }, "Spells");
// v0.0.613 (Sorcerer S32, S33): Cinder Mantle, on the user (1 round): its own Guard 2 + Power (a per-source Guard Effect, v0.0.610: it ends when that
// Guard reaches 0, so the Resistance ends once you have lost as much Guard as the Mantle gave) and Fire Resistance 2 + Power; it ends too when a higher
// Guard is applied (Ends: higher Guard).
add("effects", "effect", "Cinder Mantle", "icons/svg/fire-shield.svg", fxSys(
  "<p>Fire Resistance equal to 2 + your Power Modifier (1 round).</p>",
  [{ ruleType: "stats", stat: "resistance", subtype: "Fi", amount: "2 + @origin.pow" }],
  { ends: { duration: { until: "rounds", rounds: 1 } }, appliedToUser: true }
), "Spells");
// v0.1.31 (level 2's review): the Resistance no longer ends with the Guard, so the Guard is an Effect of its own
add("effects", "effect", "Cinder Mantle (Guard)", "icons/svg/fire-shield.svg", fxSys(
  "<p>Guard equal to 2 + your Power Modifier (1 round). It ends when that Guard is gone, or when you gain a higher Guard than it from another effect.</p>",
  [{ ruleType: "stats", stat: "guard", amount: "2 + @origin.pow" }],
  { ends: { duration: { until: "rounds", rounds: 1 }, theyGainHigherGuard: true }, appliedToUser: true }
), "Spells");
// v0.1.31 (level 2's spells; Lucas, 2026-12-30: "Start on Foundry"): what they leave on a creature or on the map
{
  const HELD = { duration: { until: "rounds", rounds: 2 }, originBecomes: ["down", "bloodied", "strained"] }, WOVEN = { exclusiveGroup: "woven" }, SUST = { duration: { until: "rounds", rounds: 1 }, originBecomes: ["down", "bloodied", "strained"] }, SUST_MAP = { ...SUST, originPlacesAgain: true };
  const METAL = { or: ["self:material:mail", "self:material:scale", "self:material:plate", "self:tag:metal"] }, weak = (subtype, amount, when = []) => ({ ruleType: "stats", stat: "weakness", subtype, amount, ...(when.length ? { when } : {}) });
  const fx = (name, img, text, rules, o) => add("effects", "effect", name, `icons/svg/${img}.svg`, fxSys(`<p>${text}</p>`, rules, o), "Spells");
  const zone = (name, img, text, shape, size, inside, ends, color) => add("effects", "effect", name, `icons/svg/${img}.svg`, { description: `<p>${text}</p>`, where: "onMap", zone: { area: "fromAction", shape, size, inside, outlineColor: color, fillColor: color }, ends }, "Spells");
  fx("Brittle Frost (Tier 1)", "frozen", "Weakness Cold 2, and Weakness Blunt 2 while you wear Mail, Scale or Plate or have the Metal Tag (2 rounds, while the caster holds the spell).", [weak("Co", 2), weak("Bl", 2, [METAL])], { negative: true, automation: "silver", automationNote: "the Weaknesses, by the armor the target wears or its Metal Tag.", ends: HELD, ifAppliedAgain: WOVEN });
  fx("Brittle Frost (Tier 2)", "frozen", "Weakness Blunt 2 while you wear Mail, Scale or Plate or have the Metal Tag; otherwise Weakness Cold 1 (2 rounds, while the caster holds the spell).", [weak("Bl", 2, [METAL]), weak("Co", 1, [{ not: METAL }])], { negative: true, automation: "silver", automationNote: "the Weaknesses, by the armor the target wears or its Metal Tag.", ends: HELD, ifAppliedAgain: WOVEN });
  // v0.1.49 (False Omen's Overcast)
  fx("False Omen (Bane)", "terror", "Your next Save takes 1 Bane (Pressure) (EoT).", [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1, named: "pressure" }, when: ["roll:save"] }], { negative: true, ends: { duration: { until: "endOfTurn" }, theyRoll: { when: ["roll:save"] } } });
  fx("Hollow Siphon", "degen", "Whenever you would gain Guard, heal or use a Rally Point, halve the amount (rounded down). Once a round when you take Vigor damage, the caster gains Guard (3 on a Tier 1, 2 on a Tier 2). 2 rounds, while the caster holds the spell.", [], { negative: true, automation: "bronze", automationNote: "how long it lasts. By hand: the halving and the caster's Guard.", ends: HELD, ifAppliedAgain: WOVEN });
  const NEXT = (when, until = { until: "endOfTurn" }) => ({ ends: { duration: until, theyUseAction: { when } } });
  const UPTO = { atMost: ["action:circle", "@value"] };   // v0.1.37
  add("effects", "effect", "Veiled Cast", "icons/svg/silenced.svg", fxSys("<p>Your next [Spell] Action this turn, if its Circle is this Effect's value (the Surge you spent) or lower, gains [Subtle] and 1 Boon on its roll, or its targets take 1 Bane (Pressure) on the Saves they roll as you cast it.</p>", [{ ruleType: "changesAction", what: "traits", gains: ["subtle"], when: ["action:trait:spell", UPTO] }, { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["action:trait:spell", UPTO, { not: "action:trait:save" }] }, { ruleType: "rolls", whoseRolls: "savesAgainstThem", boonsAndBanes: { banes: 1, named: "pressure" }, when: ["action:trait:spell", UPTO] }], { hasValue: true, ...NEXT(["action:trait:spell"]), appliedToUser: true }), "Talents (playtest)");
  // v0.1.42 (Eclipse, Tiers 1 and 2): on the caster, before the spell it answers rolls
  add("effects", "effect", "Eclipse (Banes)", "icons/svg/daze.svg", fxSys("<p>The spell you are casting takes 1 Bane (Pressure) on its roll for each 1 of this Effect's value, or its targets gain that many Boons on their Saves against it.</p>", [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1, named: "pressure", timesValue: true }, when: ["action:trait:spell", { not: "action:trait:save" }] }, { ruleType: "rolls", whoseRolls: "savesAgainstThem", boonsAndBanes: { boons: 1, timesValue: true }, when: ["action:trait:spell"] }], { hasValue: true, negative: true, ...NEXT(["action:trait:spell"]) }), "Spells");
  add("effects", "effect", "Iron Grit (Boon)", "icons/svg/regen.svg", fxSys("<p>Your next [Strike] Action this turn gains 1 Boon.</p>", [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["action:trait:strike"] }], { ...NEXT(["action:trait:strike"]), appliedToUser: true }), "Weaponmaster (Playtest)");
  add("effects", "effect", "Cutting Feint (Bane)", "icons/svg/daze.svg", fxSys("<p>Your next [Strike] Action against the creature that feinted takes 1 Bane (Pressure) (1 round).</p>", [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1, named: "pressure" }, when: ["action:trait:strike", "target:is:origin"] }], { negative: true, ...NEXT(["action:trait:strike", "action:targets:origin"], { until: "rounds", rounds: 1 }) }), "Weaponmaster (Playtest)");
  add("effects", "effect", "Hearthward (Boon)", "icons/svg/fire-shield.svg", fxSys("<p>1 Boon (Support) on Saves while you are in the Hearthward. Once, damage from an enemy or a hazard is 3 less (Hearth's Warmth).</p>", [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1, named: "support" }, when: ["roll:save"] }, { ruleType: "grants", action: { uuid: uuidOf("actions", "Hearth's Warmth"), name: "Hearth's Warmth" }, actionAs: "known" }], {}), "Talents (playtest)");
  zone("Hearthward", "fire-shield", "Hearth warmth (1 round): its origin and their allies inside gain 1 Boon (Support) on Saves. Once for each creature, damage from an enemy or a hazard can be reduced by 3 (minimum 0).", "emanation", 1, [{ row: "givesEffect", affects: "allies", alsoOrigin: true, effect: { uuid: uuidOf("effects", "Hearthward (Boon)"), name: "Hearthward (Boon)" } }], { duration: { until: "rounds", rounds: 1 }, originPlacesAgain: true }, "#e8a04a");
  // v0.1.34 (Stone Aegis: "the target gains +2 Steadiness against that Action"): it ends when the Action the spell answered is over
  add("effects", "effect", "Stone Aegis", "icons/svg/shield.svg", fxSys("<p>+2 Steadiness against the Action the slab answered.</p>", [{ ruleType: "stats", stat: "defense", defense: "steadiness", amount: 2, countsAs: "bonus" }], { ends: { answeredActionOver: true } }), "Spells");
  fx("Wind Ward", "windmill", "[Ranged] Actions against you take 1 Bane (Environment). Once per turn-cycle, when an enemy's [Ranged] roll against you gets a Tier 1, you can Evade 1.", [{ ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { banes: 1, named: "environment" }, when: ["action:trait:ranged"] }], { ends: SUST });
  fx("Root Anchor (Guard)", "oak", "Guard 3 from Root Anchor.", [{ ruleType: "stats", stat: "guard", amount: 3 }], { ends: { duration: { until: "rounds", rounds: 1 }, theyGainHigherGuard: true } });
  fx("Root Anchor", "oak", "While you are on solid ground: +2 Steadiness, 1 Boon on Body Saves, and Guard 3 at the start of each of your turns.", [
    { ruleType: "stats", stat: "defense", defense: "steadiness", amount: 2, countsAs: "bonus", when: ["self:solid-ground"] },
    { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["roll:save", "roll:attribute:body", "self:solid-ground"] },
    { ruleType: "atMoment", moment: "turnStart", does: "givesEffect", effect: { uuid: uuidOf("effects", "Root Anchor (Guard)"), name: "Root Anchor (Guard)" }, when: ["user:is:self", "self:solid-ground"] }], { ends: SUST });
  zone("Flash Flood", "waterfall", "Ankle-deep freezing water (2 rounds): Hazardous Terrain only for Prone creatures. One that falls Prone in it, or ends its turn Prone in it, takes [V] 1d6! Co.", "burst", 2, [{ row: "hazardousTerrain", affects: "everyone", alsoOrigin: true, patterns: ["turn"], damage: [{ dice: "1d6!", pool: "B", subtype: "Co" }], when: ["target:condition:prone"] }], { duration: { until: "rounds", rounds: 2 }, originPlacesAgain: true }, "#4a90c2");
  zone("Briar Snare", "net", "Briars: Difficult Terrain. The first time each creature tries to leave in a turn-cycle using its own movement, it makes a Body Save against the caster's Power DC.", "emanation", 1, [{ row: "difficultTerrain", affects: "everyone", alsoOrigin: true }], SUST_MAP, "#4f7a3a");
  zone("Slipstream", "windmill", "A wind along the Line: moving a square upwind is Difficult Terrain; moving downwind gives 2 extra squares once per movement (1 if it is an Evade).", "line", 5, [], SUST_MAP, "#9fc3d6");
}
// v0.0.612 (Sorcerer S31, Lucas: "A for both"; the book, Sorcerer: Fire Bloodline): the Fireblood stacks are a valued Effect on the Sorcerer
// ("Fireblood 2", on the token). The Feature gives it (1 at the start of an encounter; +1 after a [Fire, Spell] Action of 2 AP or more, once a turn,
// at most 3: its two `moment` rules, book/cards/stage0/sorcerer.json); it ends with the encounter and when its origin, the Sorcerer, goes Down.
// It has no rule of its own: Stoke and Heartfire's heat dice read its value (blood.mjs).
add("effects", "effect", "Fireblood", "icons/svg/fire.svg", fxSys(
  "<p>Your Fireblood stacks (at most 3). Stoke releases them into your next [Fire, Spell] Action this turn (1d8! each); Heartfire adds 1d6! for each one you hold to its Tiers 2 and 3. They end when the encounter ends and when you go Down.</p>",
  [],
  { ends: { duration: { until: "endOfEncounter" }, originBecomes: ["down"] }, automation: "gold", hasValue: true, maxValue: 3, appliedToUser: true }
), "Sorcerer");   // v0.0.616: at most 3 (its own cap)
// v0.0.616 (Lucas, 2026-12-03: "After using Stoke, there is no indication that it is currently active" → "Stoked Effect pill"): the release Stoke
// readies, an Effect on the Sorcerer (its Version gives it: book/cards/stage0/sorcerer.json, Stoke's foundry.version.fx). blood.mjs reads it (the
// turn it was readied in: its appliedRound / appliedTurn) and ends it: when the release goes into an Action, at the end of the turn (1 stack lost)
// or at once when there was no stack to release. No rule of its own.
add("effects", "effect", "Stoked", "icons/svg/fire.svg", fxSys(
  "<p>Stoke is readied: your next [Fire, Spell] Action this turn deals [V] 1d8! Fi more for each Fireblood stack you have, and the stacks are spent. Unused by the end of your turn, you lose 1 stack.</p>",
  [],
  { ends: { duration: { until: "endOfEncounter" }, originBecomes: ["down"] }, automation: "gold", appliedToUser: true }
), "Sorcerer");
add("actions", "action", "Sanctified Ground", "icons/svg/aura.svg", { category: PE, level: 1, traits: ["divine", "area"], frequency: "round", escalation: 2, targets: "All creatures in the Area", areaCfg: { size: 1, shape: "emanation", within: 5, targets: "all", center: false, keep: true, rounds: 2 }, versions: [noRoll(1, "You fill the Emanation with Holy light for 2 rounds. Enemies in it take 1 Bane on [Strike] Actions.")] }, "Paladin");

add("effects", "effect", "Hunter's Focus", "icons/svg/eye.svg", fxSys(
  "<p>For the rest of the encounter, against your Marked Quarry: you gain 1 Boon and Empowered 1, and you take less damage from each of their Actions, reduced by your Signature Modifier (you choose which instance). The damage reduction is not automated.</p>",
  [
    { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["target:mark:marked"] },
    { ruleType: "rolls", whoseRolls: "theirs", empowered: { amount: 1 }, when: ["target:mark:marked"] }
  ],
  { appliedToUser: true }
), "Archer");
/* ------------------------------------------------------------------ The Archer (from the book's cards; Save Actions and Marked Quarry are automated in the next passes) */
add("actions", "action", "Quick Draw", "icons/svg/target.svg", {"category": "Archer Feature", "level": 1, "traits": ["ranged", "projectile", "strike", "weapon"], "frequency": "turn", "targets": "The triggering creature", "distance": "weapon", "reaction": true, "reactionKind": "interrupt", "trigger": "An enemy within 5 squares moves closer to you.", versions: [noRoll(1, "Make a @Use[Weapon Attack|label:Weapon Attack (1A)] against the triggering creature.")] }, "Archer");
add("actions", "action", "Wing Clip", "icons/svg/target.svg", {"category": "Archer Feature", "level": 1, "traits": ["ranged", "projectile", "strike", "weapon"], "frequency": "round", "targets": "One creature", "distance": "weapon", versions: [vt(1, [["1WB", ""], ["1WB, 1d4BPi", ""], ["1WB, 1d6BPi", "Hindered (EoT)"]], "")] }, "Archer");
add("actions", "action", "True Shot", "icons/svg/target.svg", {"category": "Archer Feature", "level": 1, "traits": ["focus"], "frequency": "round", "distance": "self", versions: [noRoll(1, "Your next [Strike] Action ignores Cover.")] }, "Archer");
add("actions", "action", "Suppressing Fire", "icons/svg/target.svg", {"category": "Archer Feature", "level": 1, "traits": ["ranged", "projectile", "weapon"], "frequency": "round", "targets": "One creature", "distance": "weapon", versions: [noRoll(1, "Until the end of your next turn, the target takes 1 Bane on [Ranged, Strike] and [Power, Ranged] Actions against creatures other than you.")] }, "Archer");
add("actions", "action", "Steady Aim", "icons/svg/target.svg", {"category": "Archer Escalation", "level": 1, "traits": ["focus"], "frequency": "round", "distance": "self", "escalation": 1, versions: [noRoll(0, "Your next [Projectile, Strike] gains 1 Boon, and all of the weapon's ranges increase by 5.")] }, "Archer");
add("effects", "effect", "Vanish (+1 Defense)", "icons/svg/invisible.svg", fxSys(
  "<p>+1 Defense for 1 round (Vanish).</p>",
  [{ ruleType: "stats", stat: "defense", defense: "every", amount: 1, countsAs: "bonus" }],
  { ends: { duration: { until: "rounds", rounds: 1 } }, appliedToUser: true }
), "Archer");
add("effects", "effect", "Pinning Shot", "icons/svg/net.svg", fxSys(
  "<p>Your next Weapon Attack this turn is free; on a Tier 2 or 3 the target is Immobilized (EoT) (Pinning Shot).</p>",
  [
    { ruleType: "grants", action: { name: "Weapon Attack" }, actionAs: "uses" },
    { ruleType: "rolls", whoseRolls: "theirs", extraDamage: [{ dice: "", pool: "B", tiers: [2, 3], effect: { uuid: uuidOf("conditions", "Immobilized") }, text: "Immobilized (EoT)" }], when: ["action:trait:strike"] }
  ],
  { ends: { duration: { until: "endOfTurn" }, theyUseAction: { when: ["action:trait:strike"] } }, appliedToUser: true }
), "Archer");
add("effects", "effect", "Twin Shot", "icons/svg/target.svg", fxSys(
  "<p>Your next Weapon Attack this turn is free: target two creatures no more than 5 squares apart; it deals an extra [V] 1d6 Pi to each of them (Twin Shot).</p>",
  [
    { ruleType: "grants", action: { name: "Weapon Attack" }, actionAs: "uses" },
    { ruleType: "rolls", whoseRolls: "theirs", extraDamage: [{ dice: "1d6", pool: "B", subtype: "Pi", tiers: [1, 2, 3] }], when: ["action:trait:ranged", "action:trait:projectile", "action:trait:strike"] }
  ],
  { ends: { duration: { until: "endOfTurn" }, theyUseAction: { when: ["action:trait:strike"] } }, appliedToUser: true }
), "Archer");
add("actions", "action", "Perfect Shot", "icons/svg/target.svg", {"category": "Archer Escalation", "level": 1, "traits": ["focus"], "frequency": "round", "distance": "self", "escalation": 3, versions: [noRoll(0, "Your next [Projectile, Strike] is Favored and Empowered 2, and ignores Cover.")] }, "Archer");
add("features", "feature", "Bow Mastery", "icons/svg/target.svg", { category: "Archer Feature", level: 1, description: "<p>Choose one Projectile weapon, such as a bow or a crossbow. You start with **3 Mastery** with it, so its Weapon Technique is unlocked (see Mastery).</p>", rules: [{ id: "r0", ruleType: "changesAction", what: "startingMastery", masteryProperty: "projectile", masteryValue: 3 }] }, "Archer");
add("features", "feature", "Patient Hunter", "icons/svg/target.svg", { category: "Archer Escalation", level: 1, description: "<p>While your Escalation is 2 or more, if you have not left your square since the start of your last turn, gain 1 Boon on [Projectile, Strike] Actions until you leave your square.</p>" }, "Archer");
add("effects", "effect", "Harried", "icons/svg/downgrade.svg", fxSys(
  "<p>1 Bane on [Strike] Actions (Harrying Shots, EoT).</p>",
  [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: ["action:trait:strike"] }],
  { ends: { duration: { until: "endOfTurn" } } }
), "Archer");
add("effects", "effect", "Killer's Focus", "icons/svg/target.svg", fxSys(
  "<p>Your next [Projectile, Strike, Weapon] Action deals an extra [V] 1d6 Pi (Killer's Focus, while your Escalation is 2 or more). Given again at the start of each of your turns.</p>",
  [
    { ruleType: "rolls", whoseRolls: "theirs", extraDamage: [{ dice: "1d6", pool: "B", subtype: "Pi", tiers: [1, 2, 3] }], when: ["action:trait:projectile", "action:trait:strike", "action:trait:weapon", { atLeast: ["self:escalation", 2] }] }
  ],
  { ends: { theyUseAction: { when: ["action:trait:projectile", "action:trait:strike", "action:trait:weapon"] } }, appliedToUser: true }
), "Archer");

// pack TALENTS-PT (2026-11-20; book/cards/talents-playtest.md): Take Aim's effect
add("effects", "effect", "Take Aim", "icons/svg/target.svg", fxSys(
  "<p>Until the end of your turn (EoT), your [Ranged, Strike] Actions gain 1 Boon and take no Bane for the far range. It ends when you leave your square (Take Aim).</p>",
  [
    { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["action:trait:ranged", "action:trait:strike"] },
    { ruleType: "rolls", whoseRolls: "theirs", ignores: { rangeBanes: "far" }, when: ["action:trait:ranged", "action:trait:strike"] }
  ],
  { ends: { duration: { until: "endOfTurn" }, theyLeaveSquare: true }, appliedToUser: true }
), "Talents (playtest)");

// v0.0.734 (the Effects audit, step 1; Lucas: "plan step 1 with fable, then start with opus"): an Action never holds always-on rules for what its use
// does. The four Folk Actions that did (Light Step, Never the Same Way Twice, Rooted Line, Unbound Mind) apply these Effects from their Version's fx.
add("effects", "effect", "Light Step", "icons/svg/wingfoot.svg", fxSys(
  "<p>Until the end of your turn (EoT), your Advances don't trigger enemies' Reactions and ignore Difficult Terrain (Light Step).</p>",
  [{ ruleType: "limits", ignoresDifficultTerrain: true, movementTriggersNoReactions: true, when: ["action:name:advance"] }],
  { ends: { duration: { until: "endOfTurn" } }, appliedToUser: true }
), "Folk");
add("effects", "effect", "Never the Same Way Twice", "icons/svg/daze.svg", fxSys(
  "<p>Your next Action this turn doesn't trigger enemies' Reactions; it ends once that Action is over, or at the end of your turn (Never the Same Way Twice).</p>",
  [{ ruleType: "limits", actionsTriggerNoReactions: true }],
  { ends: { duration: { until: "endOfTurn" }, theyUseAction: { lastsThroughIt: true } }, appliedToUser: true }
), "Folk");
// v0.0.976 (Lucas: "Add lowest Defense"): Quick Study's free Assess, and what a Tier 2 or 3 on it gives against that creature
add("effects", "effect", "Quick Study (Lowest Defense)", "icons/svg/book.svg", fxSys(
  "<p>Your next Action this turn that rolls against the creature you assessed rolls against their lowest Defense: their Armor Defense, their Ward Defense or one of their four Attribute DCs.</p>",
  [{ ruleType: "changesAction", what: "rollChoice", defense: "lowest", when: ["target:is:aim"] }],
  { ends: { duration: { until: "endOfTurn" }, theyRoll: { when: [{ not: "action:name:assess" }, { not: "action:name:break-free" }, "action:targets:aim"] } }, appliedToUser: true }
), "Folk");
add("effects", "effect", "Quick Study", "icons/svg/book.svg", fxSys(
  "<p>On a Tier 2 or 3 on your Assess, your next Action this turn that rolls against that creature rolls against their lowest Defense.</p>",
  [{ ruleType: "atMoment", moment: "actionRoll", does: "givesEffect", effect: { uuid: uuidOf("effects", "Quick Study (Lowest Defense)"), name: "Quick Study (Lowest Defense)" }, against: "target", when: ["action:name:assess", { atLeast: ["action:tier", 2] }, "user:is:self"] }],
  { ends: { duration: { until: "endOfTurn" }, theyUseAction: { when: ["action:name:assess"], lastsThroughIt: true } }, appliedToUser: true }
), "Folk");
add("effects", "effect", "Rooted Line", "icons/svg/anchor.svg", fxSys(
  "<p>Steadiness increases by 2 (1 round; Rooted Line).</p>",
  [{ ruleType: "stats", stat: "defense", defense: "steadiness", amount: 2, countsAs: "increase" }],
  { ends: { duration: { until: "rounds", rounds: 1 } } }
), "Folk");
add("effects", "effect", "Unbound Mind", "icons/svg/aura.svg", fxSys(
  "<p>Your next Save against a [Magical] Action is Favored. It ends when you make a Save, or at the end of your turn (Unbound Mind).</p>",
  [
    { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { favored: true }, when: ["roll:save", "source:trait:magical"] }
  ],
  { ends: { duration: { until: "endOfTurn" }, theyRoll: { when: ["roll:save"] } }, appliedToUser: true }
), "Folk");

// pack TALENTS-PT (Rime Strike's Ice Pillar): a placed object, not a creature. Its settings are flags anyone can edit on the actor: object.solid (walls
// around its square block movement and Line of Effect: pillar.mjs), object.breakAt (one Action's damage of at least this breaks it; less does nothing:
// damage.mjs), object.saveTier (its Tier against a Save; by hand for now). Its Defenses are set to the Action DC when it is placed.
actors.push({ name: "Ice Pillar", img: "icons/svg/frozen.svg", tokenExtra: { disposition: 0, displayBars: 0 }, flags: { twod12: { object: { solid: true, breakAt: 5, saveTier: 1 } } },
  system: { level: 1, size: 3, role: "minion", npcRole: "", speed: 0, reachBase: 1, attributes: { body: 0, mind: 0, appeal: 0, instinct: 0 },
    vigor: 5, resolve: 5, armorDef: 13, wardDef: 13, arms: 2, power: 2, damageRating: "low", useEscalation: false }, items: [] });
// v0.0.878 (E5, Fault Line's 3 AP Version): the Stone Slab, an object like the Ice Pillar (solid, one Action's 5 damage breaks it); placed with
// @Place[...|in:area|defense:action], it goes when its Fault Line area goes
actors.push({ name: "Stone Slab", img: "icons/svg/ruins.svg", tokenExtra: { disposition: 0, displayBars: 0 }, flags: { twod12: { object: { solid: true, breakAt: 5, saveTier: 1 } } },
  system: { level: 1, size: 3, role: "minion", npcRole: "", speed: 0, reachBase: 1, attributes: { body: 0, mind: 0, appeal: 0, instinct: 0 },
    vigor: 5, resolve: 5, armorDef: 13, wardDef: 13, arms: 2, power: 2, damageRating: "low", useEscalation: false }, items: [] });

/* ------------------------------------------------------------------ the cards of book/cards/*.json (pack CS, 2026-11-03): one source for the book, Foundry and the ruler.
   A card with Versions is an Action item, one without is a Feature; {{fx:Name}} and {{action:Name}} in a card are the compendium uuids. The Basic Actions
   come through module/basic-data.mjs (tools/gen-basic.mjs); the Techniques (weapon) and the NPC Actions (npc) follow in CS-3. The format: book/cards/README.md. */
const { loadCards, cardSystem, featureSystem, talentSystem, isAction, inlineCards } = await import("./cardgen.mjs");
// v0.0.246: {{link:Name|label}} (a book link to a card) is Foundry's link to the compendium item, which opens it to read (an Action, else a Feature or Talent).
export const resolveRefs = s => s.replace(/\{\{npc:([^}]+)\}\}/g, (m, n) => `Compendium.${SYSTEM}.npcs.Actor.${idOf("Actor", n)}`).replace(/\{\{fx:([^}]+)\}\}/g, (m, n) => uuidOf("effects", n)).replace(/\{\{action:([^}]+)\}\}/g, (m, n) => uuidOf("actions", n))
  .replace(/\{\{link:([^}|]+)\|([^}]+)\}\}/g, (m, n, label) => { const c = ALL_CARDS.find(x => x.name === n) ?? ALL_CARDS.flatMap(x => inlineCards(x)).find(x => x.name === n); return `@UUID[${uuidOf(c && isAction(c) ? "actions" : "features", n)}]{${label}}`; });   // v0.0.254: an inline Action links to its item too
// the cleanup audit (2026-11-26): the set-aside cards (book/cards/set-aside/: the placeholder weapons' Techniques, the set-aside Talents) are built
// here only into deprecatedDocs (the tests' fixtures, foundry/deprecated/); CARDS is what the live packs are built from
const { isSetAside } = await import(new URL("../../../book/cards/load.mjs", import.meta.url).href);
const ALL_CARDS = loadCards(undefined, { setAside: true });
export const CARDS = ALL_CARDS.filter(c => !isSetAside(c));
for (const c of ALL_CARDS) {
  if (c.foundry?.basic) continue;
  if (c.foundry === false) continue;   // v0.0.360: a card kept only for the ruler (Marked Quarry: the Mark Quarry Action holds its rules)
  const img = c.foundry?.img ?? "icons/svg/sword.svg", folder = c.foundry?.folder ?? null;
  if (c.npc) {   // an NPC's Action (CS-3): embedded on its actor after the weapon in its hands, before the Basic Actions
    const actor = actors.find(a => a.name === c.npc); if (!actor) throw new Error(`${c.name}: no NPC called ${c.npc}`);
    const w = c.foundry?.npcWeapon ? actor.items.find(i => i.type === "weapon" && i.name.toLowerCase() === c.foundry.npcWeapon.toLowerCase()) : null;
    if (c.foundry?.npcWeapon && !w) throw new Error(`${c.name}: ${c.npc} has no weapon called ${c.foundry.npcWeapon}`);
    // the Bestiary's rebuild (2026-11-25): an NPC's card with no Versions is its Feature (Cornered), embedded like its Actions
    const it = isAction(c) ? npcAction(c.npc, c.name, img, cardSystem(c, resolveRefs), w ? { twod12: { weaponId: w._id } } : {}) : embedded(c.npc, "feature", c.name, img, featureSystem(c, resolveRefs));
    const at = actor.items.findIndex(i => i.flags?.twod12?.basic);
    actor.items.splice(at < 0 ? actor.items.length : at, 0, it);
    continue;
  }
  if (isAction(c)) add("actions", "action", c.name, img, cardSystem(c, resolveRefs), folder);
  if (c.talent) add("features", "talent", c.name, img, talentSystem(c, resolveRefs), null);   // a Talent (and, with Versions, the Action it grants, above)
  else if (!isAction(c)) add("features", "feature", c.name, img, featureSystem(c, resolveRefs), folder);
  if (c.weapon) { const w = docs.find(d => d.type === "weapon" && d.name.toLowerCase() === c.weapon.toLowerCase()); if (w) (w.system.actions ??= []).push(uuidOf("actions", c.name)); }   // a Technique on its weapon (when the weapon is in the compendium)
  for (const a of inlineCards(c)) add("actions", "action", a.name, a.foundry.img ?? "icons/svg/sword.svg", cardSystem(a, resolveRefs), "Inline");   // v0.0.249: the card's inline Actions (Beacon's Step)
}
// v0.0.855 (book, Chapter 14, the playtest creatures): a creature's Natural Armor is the compendium's Feature, copied onto it
for (const [npcName, feat] of [["Ogre Chieftain", "Natural Armor (Leather)"]]) {
  const actor = actors.find(a => a.name === npcName), d = docs.find(x => x.type === "feature" && x.name === feat);
  if (!actor || !d) throw new Error(`Natural Armor: ${npcName} or ${feat} is missing`);
  const at = actor.items.findIndex(i => i.flags?.twod12?.basic);
  actor.items.splice(at < 0 ? actor.items.length : at, 0, embedded(npcName, "feature", d.name, d.img, structuredClone(d.system)));
}
const { fromStructure } = await import(new URL("../../../book/cards/load.mjs", import.meta.url).href);
const PARTY1_DOCS = new Set();
// v0.1.32: the part of Hearthward that lowers damage, a 0R Reaction its Effect gives ("known"): the damage waits, Use takes 3 off
const HELD_LESS = [
  { name: "Hearth's Warmth", category: "Combat Talent", frequency: "Encounter", traits: ["divine"], img: "fire-shield", text: "An enemy or a hazard would damage you while you are in the Hearthward.", when: ["target:is:self", { not: "user:ally" }], flavor: "The warmth closes over the wound before it opens." }
];
for (const x of HELD_LESS) {
  const c = fromStructure({ name: x.name, category: x.category, level: 2, structure: 2, flavor: x.flavor, frequency: x.frequency, cost: "0R", traits: x.traits, target: "You", body: [{ label: "Interrupt", text: x.text }, { label: "Effect", text: "Reduce that damage by 3 (minimum 0)." }], foundry: { automation: "gold", automationNote: "offered by itself when the damage would land (it waits); Use takes 3 off.", trigger: { moment: "damage", when: x.when }, reactsTo: "self", heldLess: 3 } });
  add("actions", "action", c.name, `icons/svg/${x.img}.svg`, cardSystem(c, resolveRefs), "Talents (playtest)");
}
// v0.1.31 (book, Chapter 10, Magic Outside an Encounter): the Out-of-Combat Spells are Features the caster reads (no roll window: they are cast in play
// outside a fight); the class picks one at level 2 (OOC, above the classes)
for (const c of OOC_CARDS) {
  const t = [`**Affinity:** ${c.ranks}.`, `**Casting:** ${c.cost}.`, ...c.body.map(b => `**${b.label}:** ${b.text}`)];
  add("features", "feature", c.name, "icons/svg/book.svg", featureSystem({ name: c.name, category: c.category, level: c.level, flavor: c.flavor, traits: c.traits ?? [], structure: 2, text: t.join("\n\n"), paras: t, foundry: { automation: "bronze", automationNote: "nothing. By hand: the casting time, the Surge, the Check and the effect." } }, resolveRefs), "Out-of-Combat Spells");
  const sys = docs[docs.length - 1].system; sys.description = sys.description.replaceAll("\n\n", "</p><p>");
}
registerParty1Effects({ add, fxSys, track: () => PARTY1_DOCS.add(docs[docs.length - 1]) });
for (const raw of PARTY1_CARDS) {
  const c = fromStructure(raw.cost ? raw : { ...raw, cost: "Passive" });
  const img = c.foundry?.img ?? "icons/svg/sword.svg", folder = c.foundry?.folder ?? null;
  if (isAction(c)) { add("actions", "action", c.name, img, cardSystem(c, resolveRefs), folder); PARTY1_DOCS.add(docs[docs.length - 1]); }
  if (c.talent) { add("features", "talent", c.name, img, talentSystem(c, resolveRefs), folder); PARTY1_DOCS.add(docs[docs.length - 1]); }
  else if (!isAction(c)) { add("features", "feature", c.name, img, featureSystem(c, resolveRefs), folder); PARTY1_DOCS.add(docs[docs.length - 1]); }
}
registerParty1Classes({ add, sec, OOC, U: names => names.map(n => uuidOf(docs.find(d => d.name === n && d.type === "feature") ? "features" : "actions", n)) });

// v0.0.658 (the sheets pass, item 2, phase 3; book, Chapter 11): each folk's three features (book/cards/stage0/folk.json, the order of the chapter)
const FOLK_FEATURES = { Human: ["Quick Study", "Push Through", "Never the Same Way Twice"], Dwarf: ["Stone Blood", "Rooted Line", "Stone-Sense"], Elf: ["Light Step", "Sharp Eyes", "Unbound Mind"] };
for (const [folk, names] of Object.entries(FOLK_FEATURES)) docs.find(d => d.type === "folk" && d.name === folk).system.features = names.map(n => { const c = CARDS.find(x => x.name === n); if (!c) throw new Error(`${folk}: no card ${n}`); return uuidOf(isAction(c) ? "actions" : "features", n); });
// v0.1.6 (Lucas: "The Dwarf in Foundry doesn't show the heavy armor feature"): what every member of a folk has, beside its one choice
const FOLK_ALWAYS = { Dwarf: ["Born to the Weight"] };
for (const [folk, names] of Object.entries(FOLK_ALWAYS)) docs.find(d => d.type === "folk" && d.name === folk).system.always = names.map(n => uuidOf("features", n));
// v0.0.411 (pack F3): pack R's Paladin and Archer cards (book/cards/paladin.json, archer.json, which the ruler keeps), built as before but kept out
// of the packs: the tests of the machinery they exercised read them (OLD_CLASS_DOCS; the same shape as docs).
const { loadCards: loadOldFiles } = await import(new URL("../../../book/cards/load.mjs", import.meta.url).href);
// v0.0.412: and the gear cards the bows and swords replaced (Skirmish Shot, Heartseeker, Guarded Cut, Reaping Sweep: load.mjs FOUNDRY_OVERLAY's drop)
const { FOUNDRY_OVERLAY } = await import(new URL("../../../book/cards/load.mjs", import.meta.url).href);
const OLD_GEAR = new Set(Object.values(FOUNDRY_OVERLAY).flatMap(o => o.drop ?? []));
export const OLD_CLASS_DOCS = loadOldFiles(undefined, { setAside: true }).filter(c => (["paladin.json", "archer.json"].includes(c._file) || OLD_GEAR.has(c.name)) && c.foundry !== false).flatMap(c => {
  const img = c.foundry?.img ?? "icons/svg/sword.svg", out = [];
  if (isAction(c)) out.push({ pack: "actions", type: "action", name: c.name, img, folder: "old", system: cardSystem(c, resolveRefs), old: true });
  else out.push({ pack: "features", type: "feature", name: c.name, img, folder: "old", system: featureSystem(c, resolveRefs), old: true });
  for (const a of inlineCards(c)) out.push({ pack: "actions", type: "action", name: a.name, img, folder: "old", system: cardSystem(a, resolveRefs), old: true });
  return out;
});
// v0.0.185: the pick Features of v0.0.181 (Hallmark Action, Encounter Pick, Talent (Level 1)...) are gone: the classes have levels now.
// The cards the P1 and A1 builds left out (archive/book-drafts/paladin-old-cards.md, archive/book-drafts/archer-old-cards.md): kept in the compendium, in folders of their own, for the Options step.
const OLD = { "Paladin (old cards)": ["Aegis", "Mercy's Reward", "Divine Vigil", "Avenger's Oath", "Vow of Enmity", "Rebuke (old)", "Champion's Challenge", "Divine Retribution", "Call to Arms", "Judgment", "Sanctified Ground", "Divine Vigil (Boon against Fear)",
    // v0.0.409 (pack F2): the effects of the Paladin's pack R cards, out of Foundry's Paladin with them (kept for old worlds' sheets)
    "Divine Power (1 Bane)", "Beacon (+1 Defense)", "Divine Surge", "Radiant Zeal", "Lay On Hands (Holy Strike)", "Smite (Bright light 1)", "Smite (Bright light 2)", "Hallowed Dawn (1 Bane)", "Hallowed Dawn (Bright light 1)", "Consecrated Ground (1 Bane)"],
  "Archer (old cards)": ["Precise Aim", "Precise Aim (1 Boon)", "Precise Aim (2 Boons)", "Quick Draw", "Wing Clip", "True Shot", "Suppressing Fire", "Steady Aim", "Perfect Shot", "Bow Mastery", "Patient Hunter",
    // v0.0.411 (pack F3): the effects of pack R's Archer cards, out of Foundry's Archer with them (kept for old worlds' sheets)
    "Double Shot (2 Attacks)", "Rolling Shot (Weapon Attack)", "Rolling Shot (+1d6 Pi)", "Rolling Shot (+2d6 Pi)", "Covering Shot (Weapon Attack, 1 Boon)", "Overwatch (Weapon Attack)", "Deathmark (Weapon Attack)",
    "Open Season (the Quarry)", "Open Season (Weapon Attack)", "Covering Fire (1 Bane)", "Covering Fire (+1 Defense)", "Hunter's Focus", "Vanish (+1 Defense)", "Pinning Shot", "Twin Shot", "Harried", "Killer's Focus"] };
for (const [folder, names] of Object.entries(OLD)) for (const n of names) { const d = docs.filter(x => x.name === n); if (!d.length) throw new Error(`No item called ${n}`); d.forEach(x => { x.folder = folder; }); }

/* ------------------------------------------------------------------ Player characters: ready to play, with their weapon in hand */
const PACK_OF = { folk: "classes", class: "classes", feature: "features", talent: "features", action: "actions", weapon: "weapons", armor: "weapons", effect: "effects" };
const docOf = (type, name) => { const d = docs.find(x => x.type === type && x.name === name); if (!d) throw new Error(`No ${type} called ${name}`); return d; };
const byUuid = u => docs.find(d => uuidOf(PACK_OF[d.type], d.name) === u);
const copyDoc = (who, type, name, flags = {}, extra = {}) => {
  const d = docOf(type, name);
  return { _id: idOf("Item", `${who}:${type}:${name}`), name, type, img: d.img, system: { ...JSON.parse(JSON.stringify(d.system)), ...extra }, flags: { twod12: { sourceUuid: uuidOf(PACK_OF[type], name), ...flags } }, effects: [], folder: null, sort: 0, ownership: { default: 0 } };
};
const pcs = [];
// v0.0.185: built as the class window would: the class copy records the choices of level 1 (flags classPicks / classAttrs, chosenAttrs) and
// every item the class gave carries classLevel and classSection (a Talent also its slot), so levelling and re-dropping the class work on them.
// v0.0.189 (Lucas: "too similar"): picks by level ({ 1: {...}, 2: {...}, 3: {...} }), so a PC can be built at level 3 as the class window would.
const pc = ({ name, token = "", img, folk, folkFeature = "", skills = {}, knowledge = [], chosen, cls, attrs, picks, level = 1, lead = "weapon", weapon = "", weaponName = "", weaponMastery = 0, armor = "", extras = [], health = "", start = "", choices = {}, talents = [], skillTalent = "", defense = null, ring = false, magic = null }) => {
  const c = docOf("class", cls), lv1 = c.system.levels[0].sections, attrSec = lv1.find(x => x.kind === "attr");
  const byLevel0 = typeof Object.values(picks)[0] === "string" ? { 1: picks } : picks;
  // v0.0.407 (Stage 0 in Foundry; book, Chapter 5): no Daily Pick in Stage 0 and the Talents set aside: the builds keep their other picks
  const kindAt = (L, id) => c.system.levels[L - 1]?.sections?.find(x => x.id === id)?.kind;
  const byLevel = Object.fromEntries(Object.entries(byLevel0).map(([L, m]) => [L, Object.fromEntries(Object.entries(m).filter(([id]) => kindAt(Number(L), id) && !(TWOD12.talentsSetAside && kindAt(Number(L), id) === "talent")))]));
  const uu = x => uuidOf(PACK_OF[docOf(lv1Type(x), x).type], x);
  // a "groups" section's pick is { mode, groups: [ids], items: [names] }: kept as the class window keeps it (classlevels.mjs modeKey, groupsKey)
  const pickedAt = L => Object.fromEntries(Object.entries(byLevel[L] ?? {}).flatMap(([id, n]) => (kindAt(Number(L), id) === "groups" ? [[id, (n.items ?? []).map(uu)], [`${id}/mode`, [n.mode]], [`${id}/groups`, [...(n.groups ?? [])]]] : [[id, [n].flat().map(uu)]])));   // v0.0.604: a section of two picks (the Sorcerer's spells) takes a list
  const classPicks = Object.fromEntries(Array.from({ length: level }, (_, i) => [i + 1, pickedAt(i + 1)]));
  const items = [copyDoc(name, "folk", folk, {}, chosen ? { chosen } : {}),
    copyDoc(name, "class", cls, { classPicks, classAttrs: { 1: attrs } }, { chosenA: attrs[0], chosenB: attrs[1], chosenAttrs: attrs, chosenWeapon: "", chosenMagic: "", modPriority: lead })];
  if (!attrSec) throw new Error(`${cls}: no Attribute section at level 1`);
  // v0.0.909: a PC's class increases must be what the class offers (one from each pair, two different Attributes)
  { const ps = attrSec.pairs.map(p => [p.a, p.b].filter(Boolean)), [x, y] = attrs, fits = (i, j) => ps[0].includes(i) && ps[1].includes(j);
    if (attrs.length !== 2 || ps.length !== 2 || x === y || !(fits(x, y) || fits(y, x))) throw new Error(`${name}: ${cls} doesn't offer ${attrs.join(" and ")} (${ps.map(p => p.join(" or ")).join("; ")})`); }
  // v0.0.658 (Lucas's answer 14): the one folk feature the character has (Chapter 11), as the Folk window grants it
  if (folkFeature) { const t = lv1Type(folkFeature); if (!docOf("folk", folk).system.features.includes(uuidOf(PACK_OF[t], folkFeature))) throw new Error(`${folkFeature} is not a ${folk} feature`); items.push(copyDoc(name, t, folkFeature, { grantedBy: "folk" })); }
  for (const n of FOLK_ALWAYS[folk] ?? []) items.push(copyDoc(name, "feature", n, { grantedBy: "folk", folkAlways: true }));
  const give = (n, section, kind, L, group = "") => {
    const type = lv1Type(n), it = copyDoc(name, type, n, { classLevel: L, classSection: section, ...(group ? { classGroup: group } : {}), ...(type === "feature" ? { grantedBy: "class", level: L } : {}), ...(kind === "talent" ? { slot: `class:${L}:${section}:0` } : {}) });
    items.push(it);
    // v0.0.331: a Talent with a choice (Lesser Blessing): the chosen Action, as grants.mjs grantChoices adds it
    if (choices[n]) { const a = docOf("action", choices[n]); it.flags.twod12.choices = [uuidOf("actions", a.name)]; items.push(copyDoc(name, "action", a.name, { talentId: it._id, choice: true })); }
    for (const u of (it.system.actions ?? [])) { const a = byUuid(u); if (a) items.push(copyDoc(name, "action", a.name, { [type === "talent" ? "talentId" : "featureId"]: it._id })); }
  };
  for (let L = 1; L <= level; L++) {
    const secs = c.system.levels[L - 1]?.sections ?? [];
    for (const x of secs.filter(x => x.kind === "items" && x.mode === "granted")) for (const u of x.items) { if (!byUuid(u)) throw new Error(`${cls} level ${L}: no item ${u}`); give(byUuid(u).name, x.id, x.kind, L); }
    for (const [id, n] of Object.entries(byLevel[L] ?? {})) {
      const sec = secs.find(x => x.id === id); if (!sec) throw new Error(`${cls} level ${L}: no section ${id}`);
      if (sec.kind === "groups") {
        // as classlevels.mjs levelPlan gives it: the mode's grants, each open group's grants, then the chosen items, each with its group
        const mode = sec.modes.find(m => m.id === n.mode), open = sec.groups.filter(g => (n.groups ?? []).includes(g.id));
        if (!mode || open.length !== Math.min(mode.groups, sec.groups.length)) throw new Error(`${cls} level ${L}: ${sec.title} needs a mode and its groups`);
        for (const u of mode.grants) give(byUuid(u).name, id, "items", L);
        for (const g of open) for (const u of g.grants) give(byUuid(u).name, id, "items", L, g.id);
        for (const x of n.items ?? []) { const g = open.find(y => y.items.includes(uu(x))); if (!g) throw new Error(`${cls} level ${L}: ${x} is in no open group of ${sec.title}`); give(x, id, "items", L, g.id); }
      } else for (const x of [n].flat()) give(x, id, sec.kind, L);
    }
  }
  for (const [type, n] of extras) items.push(copyDoc(name, type, n, {}));
  // pack TALENTS-PT (book/cards/talents-playtest.md): the playtest Talent, outside the class's slots (the sheet's "Extra" row: the Talents are set
  // aside in the class window), and the Actions it gives
  // v0.0.663: the level 1 Skill Talent (book/skills-design.md), shown on the Skills and Build tabs; v0.0.673 (Lucas's checklist on v0.0.672: it
  // showed under "Other"): in its class section's slot, as the class window and the creation window give it
  if (skillTalent) { const sk = lv1.find(x => x.kind === "talent" && /skill/i.test(x.title ?? "")); if (sk) give(skillTalent, sk.id, "talent", 1); else items.push(copyDoc(name, "talent", skillTalent)); }
  for (const n of talents) { const it = copyDoc(name, "talent", n, { playtest: true }); items.push(it); for (const u of (it.system.actions ?? [])) { const a = byUuid(u); if (a) items.push(copyDoc(name, "action", a.name, { talentId: it._id })); } }
  // v0.0.874 (E13): a pregen's Feature that chooses on a Rest (Combat Hallmark) starts with its first Talent of that category chosen
  for (const f of items.filter(x => x.type === "feature" && x.system?.choosesOnRest && !x.system.chosenId)) { const t = items.find(x => x.type === "talent" && x.system?.group === f.system.choosesOnRest); if (t) f.system.chosenId = t._id; }
  if (weapon) {
    const w = copyDoc(name, "weapon", weapon, {}, { wielded: true });
    if (weaponName) w.name = weaponName;
    items.push(w);
    for (const u of (w.system.actions ?? [])) { const a = byUuid(u); if (a) items.push(copyDoc(name, "action", a.name, { weaponId: w._id })); }
  }
  for (const k of Object.keys(BASIC_ACTIONS)) { const d = basicItemData(k); items.push({ _id: idOf("Item", `${name}:basic:${d.name}`), name: d.name, type: "action", img: d.img, system: d.system, flags: d.flags, effects: [], folder: null, sort: 0, ownership: { default: 0 } }); }
  { const f = fistsItemData(); items.push({ _id: idOf("Item", `${name}:Fists`), name: f.name, type: "weapon", img: f.img, system: f.system, flags: f.flags, effects: [], folder: null, sort: 0, ownership: { default: 0 } }); }
  if (armor) {
    const ar = copyDoc(name, "armor", armor, {}, { worn: true });
    items.push(ar);
  }
  // v0.0.331: the Mastery tab's entry for the weapon (mastery.mjs: flags twod12.mastery by kind), and a Starting Mastery already chosen (Sharpshooter: 3)
  const mkey = weapon ? String(weapon).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") : "";
  const startSys = start ? docOf("feature", start).system : null;
  const startValue = Math.max(Number(weaponMastery) || 0, startSys ? ((startSys.rules ?? []).find(r => r.ruleType === "changesAction" && r.what === "startingMastery")?.masteryValue ?? 0) : 0);
  const flags = { twod12: { ...(mkey ? { mastery: { [mkey]: { name: weapon, value: startValue } } } : {}), ...(start ? { startMastery: { [idOf("Item", `${name}:feature:${start}`)]: weapon } } : {}) } };
  // the class's high Health value on Vigor or Resolve (the character's healthHigh; a Human's +3 goes with it: folkHigh "")
  // v0.0.662 (the Skills tab; book/skills-design.md, "The PCs' skills, DECIDED"): the 3 skill points and the two Knowledge subjects (placeholders there)
  for (const k of Object.keys(skills)) if (!(k in TWOD12.skills)) throw new Error(`${name}: no skill ${k}`);
  // v0.0.837: ring = the picture is a Dynamic Token Ring subject (a cut-out with no frame); build-packs.mjs turns the ring on with it
  pcs.push({ name, token, img, ...(ring ? { tokenRing: true } : {}), system: { level, skills, knowledge: { value: 2, subjects: knowledge }, ...(health ? { healthHigh: health, folkHigh: "" } : {}), ...(defense ? { defensePlaces: { 1: defense } } : {}), ...(magic ? { magic } : {}) }, items, flags });   // v0.0.801: where the level 1 Defense points go (AD unless placed)
};
// The type of an item by its name (a Feature, a Talent or an Action), for the picks above.
// v0.0.188: a Talent before the Action it grants (Aim).
function lv1Type(n) { const d = ["talent", "feature", "action"].map(t => docs.find(x => x.name === n && x.type === t)).find(Boolean); if (!d) throw new Error(`No item called ${n}`); return d.type; }
const ART = n => `systems/twod12/art/pcs/${n}`;
// v0.0.630 (Lucas, 2026-12-03): four level 1 PCs, named "<name> (level 1)".
// v0.0.721 (Knives + Armor passes): pregens rebuilt with Gothic Harness / Buff Coat / Gambeson / Brigandine and Dirk.
// The judging Paladin: Binding Light and Shield of Faith, Appeal and Instinct, Power first; a Longsword and Gothic Harness.
pc({ name: "Aveline (level 1)", token: "Aveline", skillTalent: "Sworn Before the Gods", img: ART("aveline.png"), folk: "Human", folkFeature: "Push Through", skills: { religion: 2, persuasion: 1 }, knowledge: ["Her order's history", "Noble courts"], chosen: ["body", "appeal"], cls: "Paladin", attrs: ["appeal", "instinct"], lead: "power", health: "vigor",
  picks: { 1: { pal1hall: "Binding Light", pal1react: "Shield of Faith" } }, weapon: "Longsword", armor: "Field Harness" });
// The mending Paladin: Lay On Hands and Rebuke, Body and Mind, Power first; an Arming Sword and Gothic Harness.
pc({ name: "Durgan (level 1)", token: "Durgan", skillTalent: "Strong Back", img: ART("durgan.png"), folk: "Dwarf", folkFeature: "Stone Blood", skills: { medicine: 2, craft: 1 }, knowledge: ["Stonework and mines", "Dwarven clans"], cls: "Paladin", attrs: ["body", "mind"], lead: "power", health: "vigor",
  picks: { 1: { pal1hall: "Lay On Hands", pal1react: "Rebuke" } }, weapon: "Arming Sword", armor: "Almain Rivet" });
// The far Archer: Quick Shots and Slip Away, Instinct and Appeal; the Recurve Bow, a Dirk, Buff Coat.
pc({ name: "Sylwen (level 1)", token: "Sylwen", skillTalent: "Hidden Ways", img: ART("sylwen.webp"), folk: "Elf", folkFeature: "Light Step", skills: { survival: 2, perception: 1 }, knowledge: ["The Elderwood", "Wolves"], cls: "Archer", attrs: ["instinct", "appeal"], health: "vigor", start: "Shifting Aim",
  picks: { 1: { arc1hall: "Quick Shots", arc1react: "Slip Away" } }, extras: [["weapon", "Dirk"]], weapon: "Recurve Bow", weaponMastery: 10, armor: "Buff Coat" });
// Kaela, a Human Sorcerer of the Fire Bloodline: Blood Bloom, Fire Bolt, Burning Ground; a Dirk, Buff Coat. v0.1.31: a second one knows Backdraft in Burning Ground's place (a level 1 caster knows two spells).
pc({ name: "Kaela (level 1)", token: "Kaela", skillTalent: "Look at Me", img: ART("kaela.webp"), folk: "Human", folkFeature: "Never the Same Way Twice", skills: { arcana: 2, intimidation: 1 }, knowledge: ["Fire spirits", "City streets"], chosen: ["mind", "instinct"], cls: "Sorcerer: Fire Bloodline", attrs: ["mind", "instinct"], lead: "power", health: "resolve", defense: ["wd"],
  picks: { 1: { sor1hall: "Blood Bloom", sor1spells: ["Fire Bolt", "Burning Ground"] } }, weapon: "Dirk", armor: "Buff Coat",
  magic: { paths: { fire: 1 }, schools: { evocation: 1 } } });
pc({ name: "Kaela (level 1, Backdraft)", token: "Kaela", skillTalent: "Look at Me", img: ART("kaela.webp"), folk: "Human", folkFeature: "Never the Same Way Twice", skills: { arcana: 2, intimidation: 1 }, knowledge: ["Fire spirits", "City streets"], chosen: ["mind", "instinct"], cls: "Sorcerer: Fire Bloodline", attrs: ["mind", "instinct"], lead: "power", health: "resolve", defense: ["wd"],
  picks: { 1: { sor1hall: "Blood Bloom", sor1spells: ["Fire Bolt", "Backdraft"] } }, weapon: "Dirk", armor: "Buff Coat",
  magic: { paths: { fire: 1 }, schools: { evocation: 1 } } });
// Tobin, a Human Scoundrel: Get Under Its Skin and Heckle, Appeal and Body, Arms first; a Dirk (Light: Dirty Fighting, Starting Mastery 5; Mastery 10 since v0.0.910, Lucas: "Make Tobin have mastery 10") and Brigandine.
pc({ name: "Tobin (level 1)", token: "Tobin", skillTalent: "Look at Me", img: ART("tobin.png"), folk: "Human", folkFeature: "Quick Study", skills: { intimidation: 2, stealth: 1 }, knowledge: ["Taverns and gambling dens", "City streets"], chosen: ["appeal", "instinct"], cls: "Scoundrel", attrs: ["appeal", "body"], lead: "weapon", health: "vigor", start: "Dirty Fighting",
  picks: { 1: { sco1hall: "Get Under Its Skin", sco1react: "Heckle" } }, weapon: "Dirk", weaponMastery: 10, armor: "Almain Rivet" });
// Tobin (Cheap Distraction & Take the Opening): Dirk and Brigandine.
pc({ name: "Tobin (level 1, Cheap Distraction)", token: "Tobin", skillTalent: "Look at Me", img: ART("tobin.png"), folk: "Human", folkFeature: "Quick Study", skills: { intimidation: 2, stealth: 1 }, knowledge: ["Taverns and gambling dens", "City streets"], chosen: ["appeal", "instinct"], cls: "Scoundrel", attrs: ["appeal", "body"], lead: "weapon", health: "vigor", start: "Dirty Fighting",
  picks: { 1: { sco1hall: "Cheap Distraction", sco1react: "Take the Opening" } }, weapon: "Dirk", weaponMastery: 10, armor: "Almain Rivet" });
// Playtest Party 1 (Durnik Hearthguard, Thaugrim, Tirza, Ragde — armor since v0.0.893)
registerParty1Pcs({ pc });

const FOLDER_OF = { folk: "Folk", class: "Class", feature: "Feature", talent: "Talent" };
for (const d of docs) if ((d.pack === "classes" || d.pack === "features") && !d.folder) d.folder = FOLDER_OF[d.type] ?? null;

// the cleanup audit (2026-11-26, Lucas: "Remove them"): the FLAVOR, AUTO and AUTO_NOTE lists are gone (they named only old cards: every card
// carries its own flavor and automation).
for (const c of ALL_CARDS) for (const d of docs) if (d.type === "effect" && d.name === c.name && c.foundry?.automation) { d.system.automation = c.foundry.automation; if (c.foundry.automationNote) d.system.automationNote = c.foundry.automationNote; }   // an Effect named like a card (Divine Surge, Pinning Shot) shows the card's rank
// v0.0.187: the Escalation Passives say so (the Features tab's Escalation section); a card says it with foundry.escalationPassive (Font of Mercy).
for (const d of docs) if (d.type === "feature" && (/escalation/i.test(d.system.category ?? ""))) d.system.escalationPassive = true;

// v0.0.323 (PACK EFFECT-SHEET): every Effect, Feature and Talent carries its rules (the Details tab's source), its Ends and the hover text built from
// them. The names of the dropped Effects come from the packs.
{
  const FX = await import("../module/fxrules.mjs");
  const names = Object.fromEntries(docs.map(d => [uuidOf(d.pack, d.name), d.name]));
  (await import("../module/facts.mjs")).noteNames(docs.filter(d => ["action", "effect"].includes(d.type)).map(d => d.name));   // v0.1.13
  // the Area line as the data model writes it (data.mjs: "2 / 3 Emanation", the Versions' own sizes)
  const areaOfCfg = sy => { const c = sy?.areaCfg; if (!c?.size) return String(sy?.area ?? ""); const sizes = [...new Set([...(sy.versions ?? [])].sort((a, b) => a.ap - b.ap).map(v => v.areaSize || c.size))], sz = sizes.length > 1 ? sizes.join(" / ") : c.size; return areaWords(c.shape, sz); };
  const ruled = list => (list ?? []).map((r, i) => FX.sparseRule({ ...r, id: r.id || `r${i + 1}` }));   // an id for each (the editor's selection, spent and once-a keys)
  const withRules = d => {
    if (!["effect", "feature", "talent"].includes(d.type) && !(d.type === "action" && d.system?.rules?.length)) {   // v0.0.360: an Action that holds rules
      if (d.system?.rules?.length) d.system.rules = ruled(d.system.rules);   // v0.1.3 (H9): armor, weapons, gear and Folk too: a rule with no id couldn't be opened or removed on its sheet
      return;
    }
    const sys = (d.system ??= {});
    const ends0 = sys.ends;
    // v0.0.735 (the Effects cleanup): every item is written in canonical rules; v0.0.750 (stage 5, final-spec 2.9): stored sparse
    sys.rules = ruled(sys.rules);
    if (d.type === "effect") {
      sys.ends = FX.sparseEnds(ends0 ?? {});
      sys.ifAppliedAgain = FX.sparseIfAppliedAgain(sys.ifAppliedAgain ?? {});
    }
    // v0.0.327 (PACK ZONE): an old Zone (Consecrated Ground) is the effect placed on the map
    // v0.0.330: an Effect written already on the map (Fire Patch): its Zone as written
    if (d.type === "effect" && sys.where === "onMap" && sys.zone) { sys.zone = FX.sparseZone(sys.zone); const act = docs.find(a => a.type === "action" && (a.system?.versions ?? []).some(v => Object.values(v.fx ?? {}).some(l => (l ?? []).some(x => x?.uuid === uuidOf(d.pack, d.name))))); sys.autoHover = `${FX.plainText(FX.zoneSentence(sys.zone, { originName: "{origin}", names, action: act ? { area: areaOfCfg(act.system) } : null }))} ${FX.zoneEndsSentence(sys.ends, { originName: "{origin}" })}`; return; }
    sys.autoHover = d.type === "effect" ? FX.hoverCardText(sys.rules, sys.ends, { originName: "{origin}", names, host: d.type }) : FX.hoverCardText(sys.rules, {}, { originName: "its origin", names, host: d.type }).replace(/\s*Lasts until removed\.$/, "");
  };
  for (const d of docs) withRules(d);
  for (const a of [...actors, ...pcs]) for (const it of a.items ?? []) withRules(it);
}

// v0.0.413 (Lucas, 2026-11-17: "anything that we haven't done, either delete or put into a deprecated folder for future reference, including NPCs. I
// want just thing we worked on to matter"): what the redesigns didn't touch leaves the packs. Kept: the Basic Actions, the conditions, the folk, the
// armor, the redesigned Paladin and Archer (their cards, effects and classes), the four designed weapons and their Techniques, the Dagger (the Archer's
// cards need a Light weapon), the Bestiary's four Stage 0 example NPCs, the pregenerated PCs. Out: pack R's class cards and their effects (the "old
// cards" folders), the Talents (set aside in the book) and what they grant, the placeholder weapons and their Techniques, the test Zone, Divine
// Connection, the Bandit Thug (not in the book). They are written to foundry/deprecated/ (tools/dump-deprecated.mjs; Foundry's own data, ready to
// import) and kept here as deprecatedDocs / deprecatedActors for the tests of the machinery they exercised.
export const REMOVED_B5 = [
  "Armor of Faith", "Roving Judgment", "Weight of Judgment", "Tireless Vigil", "Reckoning", "Hallowed Stance",
  "Lean and Loose", "Blade and Bow", "Clear Lines", "Opening Shot", "One More Arrow", "Fleet"];
export const DEPRECATED = {
  folders: ["Paladin (old cards)", "Archer (old cards)", "Testing", "Talents", "Lesser Blessing", "Weapon Techniques"],
  types: ["talent"],
  // batch 5 (Lucas, 2026-11-25: "Remove arts, remove escalation passives"): the six Arts, their effects, the Escalation Passives and Reckoning
  // (an Apex candidate: rules-backlog.md). Their cards stay in book/cards/stage0/ (unprinted) for a later return.
  names: [...REMOVED_B5, "Divine Connection", "Hindered (until Move)", "Dagger", "Light Armor", "Medium Armor", "Heavy Armor", "Handaxe", "Greataxe", "Mace", "Maul", "Spear", "Pike", "Knuckle Dagger", "Hand Crossbow", "Crossbow", "Pistol", "Musket"],
  actors: ["Bandit Thug"]
};
// pack TALENTS-PT: the playtest Talents (book/cards/stage0/talents-pt.json) and Party 1 playtest cards stay; every other Talent is still set aside
const PT_TALENTS = new Set(CARDS.filter(c => ["stage0/talents-pt.json", "stage0/skill-talents.json"].includes(c._file)).map(c => c.name));   // v0.0.663: the Skill Talents too
const isDeprecated = d => !PARTY1_DOCS.has(d) && (DEPRECATED.folders.includes(d.folder) || (DEPRECATED.types.includes(d.type) && !PT_TALENTS.has(d.name)) || DEPRECATED.names.includes(d.name));
export const deprecatedDocs = docs.filter(isDeprecated);
export const deprecatedActors = actors.filter(a => DEPRECATED.actors.includes(a.name));
for (let i = docs.length - 1; i >= 0; i--) if (isDeprecated(docs[i])) docs.splice(i, 1);
for (let i = actors.length - 1; i >= 0; i--) if (DEPRECATED.actors.includes(actors[i].name)) actors.splice(i, 1);
{
  // a kept weapon loses a deprecated Technique (the Dagger's Stick and Slip), on the packs and on the pregens
  const gone0 = new Set(deprecatedDocs.map(d => uuidOf(d.pack, d.name)));
  for (const d of docs) if (d.type === "weapon" && d.system?.actions) d.system.actions = d.system.actions.filter(u => !gone0.has(u));
  for (const a of [...actors, ...pcs]) {
    a.items = (a.items ?? []).filter(i => !gone0.has(i.flags?.twod12?.sourceUuid));
    for (const i of a.items) if (i.type === "weapon" && i.system?.actions) i.system.actions = i.system.actions.filter(u => !gone0.has(u));
  }
}
{
  // nothing kept may point to what left (a weapon's Technique, an Action's effect, a class's Feature, a pregen's item)
  const gone = new Set(deprecatedDocs.map(d => uuidOf(d.pack, d.name))), keptIds = new Set(docs.map(d => uuidOf(d.pack, d.name)));
  const bad = [];
  for (const x of [...docs, ...actors, ...pcs]) for (const u of JSON.stringify(x).match(/Compendium\.twod12\.[a-z]+\.Item\.[A-Za-z0-9]{16}/g) ?? []) if (gone.has(u) && !keptIds.has(u)) bad.push(`${x.name} -> ${deprecatedDocs.find(d => uuidOf(d.pack, d.name) === u)?.name}`);
  if (bad.length) throw new Error(`Kept content points to deprecated items: ${[...new Set(bad)].join("; ")}`);
}
{
  // the painted icons (tools/icon-art.mjs; the style: foundry/icon-style.md): a card with one shows it everywhere (the packs, the NPCs, the pregens)
  const paint = d => { if (["action", "feature", "talent"].includes(d.type) && iconOf(d.name)) d.img = iconOf(d.name); };
  docs.forEach(paint);
  for (const a of [...actors, ...pcs]) (a.items ?? []).forEach(paint);
}
/** Every document, the deprecated ones too (for the tests of the machinery). */
export const allDocs = [...docs, ...deprecatedDocs];

export { docs, folders, uuidOf, actors, pcs };
