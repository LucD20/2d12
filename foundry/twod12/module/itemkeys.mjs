// v0.1.13 (the Effects review, question 24): what the { } view of an item says about its keys, by type (itemcode.mjs draws it).
//   HIDDEN  a setting the sheet has no field for (or only part of one: "part"), with its words
//   KEPT    what the system or the play writes: never in the text, and Save leaves it as it is
//   OLD     from an earlier version, no card ships it: the same
// A key of the schema (data.mjs) must be here or have a field on its sheet: t745 fails on a new one that isn't. A path with [] is inside each entry.
const V = "versions[].", S = "levels[].sections[].";
export const HIDDEN = {
  action: {
    "ranks": ["the Path and School ranks a spell needs, on its bar"],
    "skill": ["the skill its Check adds"],
    "rollLabel": ["the name of its roll line on the card"],
    "structure": ["written as the book's cards: no [Mod] is added to a Tier by itself"],
    "lines": ["the card's own labeled lines, before the roll"],
    "special": ["the card's Special line"],
    "stateLines": ["the Bloodied and Strained lines, after the Tiers or before the roll"],
    "engagedOk": ["its [Ranged] roll isn't Doomed while you are Engaged"],
    "noOffhandBane": ["no Bane for the off hand on this [Strike]"],
    "bloodRelease": ["readies the release of its user's bloodline stacks"],
    "areaCfg.ht": ["the Hazardous Terrain its area leaves: entering, turn"],
    [V + "surge"]: ["the Surge this Version spends"],
    [V + "mode"]: ["the name of its Mode (the sheet offers Weapon and Power only)", "part"],
    [V + "modeTraits"]: ["the traits this Mode adds"],
    [V + "modeDistance"]: ["this Mode's Distance"],
    [V + "modeTargets"]: ["this Mode's Target"],
    [V + "modeVs"]: ["what this Mode rolls against"],
    [V + "requirements"]: ["this Version's Requirement"],
    [V + "special"]: ["this Version's Special line"],
    [V + "adds"]: ["what it adds to the Version it builds on"],
    [V + "base"]: ["the AP of the Version it builds on"],
    [V + "face"]: ["the lines the card prints for it, in place of its Tiers"],
    [V + "extraLines"]: ["its own labeled lines, after the Tiers"],
    [V + "ownState"]: ["the Bloodied or Strained line printed under this Version"],
    [V + "stateLines"]: ["this Mode's own Bloodied and Strained lines"],
    [V + "diceRule"]: ["how its dice change: smite, profane or heat"],
    [V + "noArea"]: ["it places no Area and acts on its user"],
    [V + "noFrequency"]: ["it doesn't count toward the Frequency"],
    [V + "chipRoll"]: ["the roll line when a button makes the roll"],
    [V + "chipTiers"]: ["that roll's three Tier texts"],
    [V + "orTiers"]: ["two Tiers on one line: 12 or 23"],
    [V + "tiersWritten"]: ["the Tiers the card prints: 1, 2, 3"],
    [V + "effectFirst"]: ["its Effect is printed above the roll"],
    [V + "fx.t1"]: ["Effects on a Tier 1 (the sheet takes one out, and can't add it)", "part"],
    [V + "fx.t2"]: ["Effects on a Tier 2 (the same)", "part"],
    [V + "fx.t3"]: ["Effects on a Tier 3 (the same)", "part"]
  },
  feature: {
    "choiceLabel": ["the heading of its choice"],
    "choiceCount": ["how many are chosen"],
    "choiceOptions": ["the Actions, Features and Talents to choose from"],
    "choosesOnRest": ["on a Rest its owner chooses a Talent of this category"],
    "escalationRung": ["the Escalation an Escalation Passive starts at"]
  },
  talent: {
    "category": ["the word before its level (Talent)"],
    "requirements": ["its Requirement as text, used when it has no Prerequisites"]
  },
  weapon: {
    "hands": ["the hands it is held with (Generate Weapon writes it)"],
    "subtypes": ["every damage subtype it can deal (Generate Weapon writes it)"],
    "shieldValue": ["the X of Shield X (Generate Weapon writes it)"]
  },
  armor: {}, gear: {},
  effect: { "userIsOrigin": ["it always needs its origin"] },
  folk: { "always": ["the Features every member has, beside the one it chooses"] },
  class: {
    "defensePoints": ["its Defense points at level 1"],
    "category": ["the word under its name (Class)"],
    [S + "kind"]: ["what a section is: items, attr, talent, magic, groups"],
    [S + "category"]: ["the category of a section's Talents"],
    [S + "quick"]: ["the cards Quick build picks"],
    [S + "modes"]: ["the ways to open groups (Dual Gate, Single Gate)"],
    [S + "groups"]: ["the groups to open (Earth, Fire), with what each gives and offers"],
    [S + "pickTitle"]: ["what the chosen cards are called (Spells)"],
    [S + "note"]: ["a line under the groups"],
    [S + "freq"]: ["the Frequency a Repertoire section offers"]
  }
};
export const KEPT = {
  action: { area: "the Area line, from the Area settings", autoHover: "the hover text, from the rules" },
  feature: { autoHover: "the hover text, from the rules", chosenId: "the Talent chosen on the last Rest" },
  talent: { autoHover: "the hover text, from the rules" },
  weapon: { autoHover: "the hover text, from the rules", wielded: "in hand", hand: "which hand holds it", unloaded: "needs a Reload", dropped: "on the ground" },
  armor: { autoHover: "the hover text, from the rules", dropped: "on the ground" },
  gear: { autoHover: "the hover text, from the rules", inUse: "worn or held now" },
  effect: { autoHover: "the hover text, from the rules" },
  folk: { autoHover: "the hover text, from the rules", chosen: "the two Attributes its player chose" },
  class: { chosenA: "the player's Attributes", chosenB: "the player's Attributes", chosenAttrs: "the player's Attributes", modPriority: "the player's leading Modifier", modStage2: "the Modifier raised at Stage 1" }
};
export const OLD = {
  class: { bodyMult: "", mindMult: "", weaponAttrs: "", magicAttrs: "", chosenWeapon: "", chosenMagic: "", choiceA: "written by every class; nothing in module/ reads it", choiceB: "written by every class; nothing in module/ reads it", features: "", repertoire: "", escPassives: "", escActives: "" }
};
