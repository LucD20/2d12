# The keys the item sheets don't show

Written by `keys.mjs` from `module/data.mjs` (every key of the nine types is in one of the lists there; a new one prints a warning). A path with `[]` is inside each entry of a list. The value is the first one the compendium ships.

**53 settings have no field** (Action 32, Feature 5, Talent 2, Weapon 3, Effect 1, Folk 1, Class 9). 4 more have part of one.

## No field

| Type | Key | What it does | A value that ships |
|---|---|---|---|
| Action | `ranks` | the Path and School ranks a spell needs, on its bar | `"Fire 1 • Evocation 1"` Blood Bloom |
| Action | `skill` | the skill its Check adds | `"athletics"` Climb |
| Action | `rollLabel` | the name of its roll line on the card | `"Check"` Assess |
| Action | `structure` | written as the book's cards: no [Mod] is added to a Tier by itself | `true` Bear the Blow |
| Action | `lines` | the card's own labeled lines, before the roll | `[{"label":"Special","text":"The Check is the skill on the creature's Assess line, with Mind or Instinct: a ...` Assess |
| Action | `special` | the card's Special line | `"The groups: Hurts (its Resistances, Weaknesses and Immunities), Guard (its Armor Defense and Ward Defense)...` Assess |
| Action | `stateLines` | the Bloodied and Strained lines, after the Tiers or before the roll | `{"bloodiedBefore":"On a Tier 2, it is @Condition[dazed\|value:1\|rounds:1]{Dazed 1} too."}` Cheap Distraction |
| Action | `engagedOk` | its [Ranged] roll isn't Doomed while you are Engaged | `true` Drawing Light |
| Action | `noOffhandBane` | no Bane for the off hand on this [Strike] | `true` Boss Punch |
| Action | `bloodRelease` | readies the release of its user's bloodline stacks | `true` Stoke |
| Action | `areaCfg.ht` | the Hazardous Terrain its area leaves: entering, turn | none ships |
| Action | `versions[].surge` | the Surge this Version spends | `1` Frays of Sleep |
| Action | `versions[].modeTraits` | the traits this Mode adds | none ships |
| Action | `versions[].modeDistance` | this Mode's Distance | `"weapon"` Rime Strike |
| Action | `versions[].modeTargets` | this Mode's Target | none ships |
| Action | `versions[].modeVs` | what this Mode rolls against | none ships |
| Action | `versions[].requirements` | this Version's Requirement | `"Your Speed is 5 or higher."` Crawl |
| Action | `versions[].special` | this Version's Special line | `"You can use this only at the start of an encounter, or as a Reaction (0R; Trigger: the creature you Judged...` Judge |
| Action | `versions[].adds` | what it adds to the Version it builds on | `"As the 2 AP Version, but the Immobilized lasts until the target Breaks Free."` Binding Light |
| Action | `versions[].base` | the AP of the Version it builds on | `2` Binding Light |
| Action | `versions[].face` | the lines the card prints for it, in place of its Tiers | `[{"label":"","text":"As the 2 AP Version, but the Immobilized lasts until the target Breaks Free."}]` Binding Light |
| Action | `versions[].extraLines` | its own labeled lines, after the Tiers | `[{"label":"Afterglow","text":"The target sheds Bright light 2 and is Vulnerable 1 (1 round)."}]` Smite |
| Action | `versions[].ownState` | the Bloodied or Strained line printed under this Version | `["strained"]` Get Under Its Skin |
| Action | `versions[].stateLines` | this Mode's own Bloodied and Strained lines | none ships |
| Action | `versions[].diceRule` | how its dice change: smite, profane or heat | `"heat"` Heartfire |
| Action | `versions[].noArea` | it places no Area and acts on its user | `true` Heat Haze |
| Action | `versions[].noFrequency` | it doesn't count toward the Frequency | `true` Heat Haze |
| Action | `versions[].chipRoll` | the roll line when a button makes the roll | `"The better of the Lingering's two Attributes, against DC 13 or the DC the Lingering writes @ShakeOff[save]...` Shake Off |
| Action | `versions[].chipTiers` | that roll's three Tier texts | `["No effect.","The target takes half the Lingering at the end of the current turn (whoever's turn it is), t...` Shake Off |
| Action | `versions[].orTiers` | two Tiers on one line: 12 or 23 | `"23"` Break Free |
| Action | `versions[].tiersWritten` | the Tiers the card prints: 1, 2, 3 | `"23"` Sickle Cut (on Ash Acolyte) |
| Action | `versions[].effectFirst` | its Effect is printed above the roll | none ships |
| Feature | `choiceLabel` | the heading of its choice | none ships |
| Feature | `choiceCount` | how many are chosen | none ships |
| Feature | `choiceOptions` | the Actions, Features and Talents to choose from | none ships |
| Feature | `choosesOnRest` | on a Rest its owner chooses a Talent of this category | `"combat"` Combat Hallmark |
| Feature | `escalationRung` | the Escalation an Escalation Passive starts at | none ships |
| Talent | `category` | the word before its level (Talent) | `"Talent"` Cold Domain |
| Talent | `requirements` | its Requirement as text, used when it has no Prerequisites | none ships |
| Weapon | `hands` | the hands it is held with (Generate Weapon writes it) | `2` Longsword |
| Weapon | `subtypes` | every damage subtype it can deal (Generate Weapon writes it) | `["Sl","Pi"]` Arming Sword |
| Weapon | `shieldValue` | the X of Shield X (Generate Weapon writes it) | `1` Buckler |
| Effect | `userIsOrigin` | it always needs its origin | `true` Daunted |
| Folk | `always` | the Features every member has, beside the one it chooses | `["(uuid in features)"]` Dwarf |
| Class | `defensePoints` | its Defense points at level 1 | `2` Kineticist |
| Class | `category` | the word under its name (Class) | none ships |
| Class | `levels[].sections[].kind` | what a section is: items, attr, talent, magic, groups | `"attr"` Archer |
| Class | `levels[].sections[].category` | the category of a section's Talents | none ships |
| Class | `levels[].sections[].quick` | the cards Quick build picks | `["(uuid in actions)"]` Archer |
| Class | `levels[].sections[].modes` | the ways to open groups (Dual Gate, Single Gate) | `[{"id":"dual","name":"Dual Gate","groups":2,"pick":0,"text":"two Gates.","grants":[]},{"id":"single","name"...` Kineticist |
| Class | `levels[].sections[].groups` | the groups to open (Earth, Fire), with what each gives and offers | `[{"id":"earth","name":"Earth","grants":["(uuid in actions)","(uuid in actions)"],"byMode":{"single":["(uuid...` Kineticist |
| Class | `levels[].sections[].pickTitle` | what the chosen cards are called (Spells) | `"Spells"` Kineticist |
| Class | `levels[].sections[].note` | a line under the groups | `"Air and Water are not written yet"` Kineticist |

## Part of a field

| Type | Key | What it does | A value that ships |
|---|---|---|---|
| Action | `versions[].mode` | the name of its Mode (the sheet offers Weapon and Power only) | `"Earth Gate"` Channel Elements |
| Action | `versions[].fx.t1` | Effects on a Tier 1 (the sheet takes one out, and can't add it) | `[{"uuid":"(uuid in effects)","mode":"auto"},{"uuid":"(uuid in effects)","mode":"auto"}]` Borrowed Pace |
| Action | `versions[].fx.t2` | Effects on a Tier 2 (the same) | `[{"uuid":"(uuid in effects)","mode":"auto"},{"uuid":"(uuid in effects)","mode":"auto"}]` Borrowed Pace |
| Action | `versions[].fx.t3` | Effects on a Tier 3 (the same) | `[{"uuid":"(uuid in effects)","mode":"auto"}]` Crooked Step |

## Written by the system or by play

The code view leaves them out, and Save keeps them as they are.

| Type | Key | What it holds |
|---|---|---|
| Action | `area` | the Area line, from the Area settings |
| Action | `autoHover` | the hover text, from the rules |
| Feature | `autoHover` | the hover text, from the rules |
| Feature | `chosenId` | the Talent chosen on the last Rest |
| Talent | `autoHover` | the hover text, from the rules |
| Weapon | `autoHover` | the hover text, from the rules |
| Weapon | `wielded` | in hand |
| Weapon | `hand` | which hand holds it |
| Weapon | `unloaded` | needs a Reload |
| Weapon | `dropped` | on the ground |
| Armor | `autoHover` | the hover text, from the rules |
| Armor | `dropped` | on the ground |
| Gear | `autoHover` | the hover text, from the rules |
| Gear | `inUse` | worn or held now |
| Effect | `autoHover` | the hover text, from the rules |
| Folk | `autoHover` | the hover text, from the rules |
| Folk | `chosen` | the two Attributes its player chose |
| Class | `chosenA` | the player's Attributes |
| Class | `chosenB` | the player's Attributes |
| Class | `chosenAttrs` | the player's Attributes |
| Class | `modPriority` | the player's leading Modifier |
| Class | `modStage2` | the Modifier raised at Stage 1 |
| Class | `levels[].sections[].id` | the section's own id |

## Old, on the Class

- `bodyMult`: from an earlier version; no class ships it
- `mindMult`: from an earlier version; no class ships it
- `weaponAttrs`: from an earlier version; no class ships it
- `magicAttrs`: from an earlier version; no class ships it
- `chosenWeapon`: from an earlier version; no class ships it
- `chosenMagic`: from an earlier version; no class ships it
- `choiceA`: written by every class; nothing in module/ reads it
- `choiceB`: written by every class; nothing in module/ reads it
- `features`: from an earlier version; no class ships it
- `repertoire`: from an earlier version; no class ships it
- `escPassives`: from an earlier version; no class ships it
- `escActives`: from an earlier version; no class ships it
- `levels[].sections[].freq`: only a Repertoire section reads it
