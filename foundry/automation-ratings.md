# Automation ratings (Claude's own, v0.0.413, 2026-11-17; Shake Off added in v0.0.414)

Lucas asked (2026-11-17): "rate the automations yourself, from bronze to gold, of all the actions we created, including the basic actions. No
mithril nor diamond, only from bronze to gold." This is Claude's reading of what Foundry does for each card in the compendium, from each card's
automationNote and the code. Since v0.0.418 (Lucas, playtest 5: Mithril and Diamond retired) **this rating is the card's `automation` field** (the diamond
on the card shows it; editable on the item). Not checked in Foundry itself: Lucas's tests stay the source of truth.

**Not kept up since v0.0.871:** the rating in force is the card's own `automation` field, and what is by hand its `automationNote`; where a row here differs, the card is right.

**The scale**
- **Gold:** the whole card runs: its roll, damage, conditions, movement (a button counts), and every limit it states is checked.
- **Silver:** it runs, but one limit or a minor part is left to the player (named).
- **Bronze:** a main part of what the card does is by hand, or the card isn't written yet.

## Basic Actions (20)
| Card | Rating | What is by hand |
|---|---|---|
| Basic Attack | Gold | (the Weapon Attack until v0.0.480) |
| Advance | Gold | |
| Evade | Gold | |
| Charge | Gold | v0.0.525: it stops where the target is within the normal Range of the weapon it attacks with (the pick bar asks when its weapons differ) |
| Crawl | Silver | the 2 AP Version's "Your Speed is 5 or higher" isn't checked; v0.0.528: its movement ignores Difficult Terrain (`@Move[...|dt:ignore]`) |
| Reload | Silver | the Tier 1 "next Reload attempt gains 2 Boons" isn't carried to the next roll |
| Interact | Bronze | drawing, stowing and swapping are done on the hands buttons, not by the card; only waking a creature is offered |
| Steel Yourself | Gold | |
| Regrip | Silver | the card is text; the regrip itself is on the hands buttons |
| Release | Gold | |
| Stand | Gold | |
| Break Free | Gold | (v0.0.477: its card rolls the Check against the Action DC of what holds you; Tier 2 or 3 frees; v0.0.999: an Immobilized ally targeted within Reach is the one freed; v0.0.520: you choose Body or Instinct, a Roll button each) |
| Lean | Gold | (v0.0.477: Leaning ends when the creature leaves its square) |
| Climb | Bronze | (v0.0.790: the Athletics Check rolls; the climb is moved by hand) |
| Relocate | Gold | |
| Trip | Gold | |
| Drop Prone | Gold | (v0.0.850) |
| Grab | Gold | (v0.0.850) the holder letting go is the "Let go" hand menu; v0.1.1: it ends out of Reach by itself, and the holder has Drag |
| Shake Off | Silver | "within your Reach" isn't checked (v0.0.414); with several Lingerings the pick bar asks which one it ends (v0.0.521); v0.0.525: its card writes the book's Save line (its button) and three Tiers; v0.0.631: the Save opens as soon as it is used (the chip's onuse) |
| Shove | Gold | |
| Haul | Gold | |
| Rouse | Gold | (Aid until v0.0.999) v0.1.0: Quickened 1 on use; the rolls against Daunted and (2 AP) Vulnerable open by themselves and their Tier lowers or ends the condition |
| Demoralize | Gold |  |
| Feint | Gold | (v0.0.527: 1 Boon on a Tier 2, 2 Boons on a Tier 3, as an Effect on your next [Strike] against the target this turn; v0.0.683: from its Tier text; v0.1.55: a `@Boon` button; v0.0.686: its Critical is the Effect item "Feinted (Critical)", a button in its Critical row) |
| Tend (was Heal, v0.0.520) | Silver | the Check against DC 13 and the Rally Point button on the card; standing from Prone on Tier 3 by hand. |
| Tumble | Silver | the movement (the Advance or the Evade) passes enemies' spaces and the diagonal between two of them (never ending in one); the card posts first: its Appeal and Instinct Checks roll against the targeted creatures' DC (v0.0.510). |
| Hide | Gold | v0.0.513: the roll against each targeted creature's Instinct DC; Tier 2 or 3: Unsensed (it can't see you) or Hidden (your High Cover) to it, per creature; v0.0.631: Tier 3's Bane on its Seek and Point Out, the Effect Hide (Tier 3) on each of those creatures (1 round). |
| Sneak | Silver | v0.0.513: the Advance keeps Hide (Unsensed to Hidden when seen, Hidden kept during it, the end of turn check); no Reactions from those it is Hidden to. |
| Seek | Silver | v0.0.513: targets by itself the creatures Hidden or Unsensed to you from Hide within 5 or 10 squares, no Senses on the roll, 1 step better on Tier 2 or 3; Tier 3's Boon on Point Out: by hand. |
| Point Out | Silver | v0.0.513: Tier 2 one ally within 10 squares (picked), Tier 3 every ally: 1 step better against the target; v0.0.525: Unsensed becomes Hidden whatever the reason, never better than you perceive it; whether each ally can see or hear you: by hand. v0.0.526: it lasts until the target uses Hide again. |
| Hide | Bronze | not written in the book yet (a placeholder) |

## Weapon Techniques (6; the knives' and shields' four are not rated here yet)
| Card | Rating | What is by hand |
|---|---|---|
| Wounding Shot | Gold | |
| Circling Shot | Gold | (v0.0.858: its Tier 3 Evade is gone; the Setup's Evade 1 runs) |
| Seizing Cut | Silver | the hand that holds the Grabbed creature isn't marked busy (v0.0.440: the Reposition and the Tier 3 Slide run by themselves, then Grabbed) |
| Thwart Cut | Silver | Pressed doesn't end when you stop threatening the target |
| Hammer Then Beak | Silver | the same target for both Basic Attacks (v0.0.857: two buttons, Blunt then Pierce, with the Nadziak) |
| Raven's Beak | Gold | |

## The Paladin (13 Actions, 6 Features)
> **v0.0.507 (batch 5):** the Arts (Lantern of Faith, Hold the Line, Commandment, Footwork, Trick Shots, Spotter), the Escalation Passives and Reckoning left the classes: their rows below are history (the cards are in `foundry/deprecated/`).

| Card | Rating | What is by hand |
|---|---|---|
| Judge | Gold | (v0.0.633: the 0 AP use at the start of an encounter is a row of the start stack, asked in the Situational tab; the 0R is a Reaction to the moment "the creature you marked goes Down", its cheapest Version used as one) |
| Smite | Gold | (v0.0.613: its 3 AP Version, the extra Smite die and Afterglow's Bright light 2 and Vulnerable 1, by the card) |
| Binding Light | Gold | (v0.0.613: its 3 AP Version's Immobilized lasts until the target Breaks Free) |
| Lay On Hands | Silver | the Setup's Advance in a straight line toward the target (v0.0.536: Guard 4 + Pow) |
| Shield of Faith | Gold | (v0.1.87: 2 + the Power Modifier less, `heldLess` a formula; v0.0.535: offered by itself only for the creature you Judged, the moment strikeDamage with momentMarked judge) |
| Rebuke | Gold | (v0.0.535: the moment enemyMoves within 3, no standing up; the damage and the Pressure Bane run on Use) |
| Lantern of Faith | Gold | |
| Hold the Line | Silver | Brace's squares stay where you used it if you move (Foundry's Aura follows you); Trade Places between different Sizes is refused (v0.0.431) |
| Commandment | Silver | Courage (an Aura 3: ignore Daunted) is only a reminder |
| Bulwark of Faith | Gold | |
| Consecrated Ground | Gold | (v0.0.536: Guard 2 + Pow at each turn's start inside) |
| Word of Radiance | Gold | |
| Reckoning | Gold | |
| Armor of Faith (Feature) | Gold | |
| Roving Judgment (Feature) | Gold | |
| Kindled Wrath (Feature) | Gold | |
| Weight of Judgment (Feature) | Bronze | the Judged creature's Speed −2 is by hand (it is the whole Feature) |
| Tireless Vigil (Feature) | Silver | that its AP (v0.0.535: gained with the regain, lost at the turn's start) pays only for [Divine] Reactions |
| Hallowed Stance (Feature) | Silver | once on your turn |

## The Archer (11 Actions, 8 Features)
| Card | Rating | What is by hand |
|---|---|---|
| Darting Blade | Silver | drawing and stowing the Light weapon |
| Quick Shots | Silver | a Critical's Basic Attack (1A): its button on the card (v0.0.536; it was the 1 AP back); v0.0.613: its 3 AP Version (Hindered (EoT)) runs by itself |
| Strafe | Gold | |
| Slip Away | Gold | (v0.0.537: the moment enemyEndsTurn; the Evade 1 starts by itself; the Interact (1A) a granted use on the HUD, Cancel skips it) |
| Snap Shot | Silver | the Evade 1 before the shot: its button on the card (v0.0.535) |
| Footwork | Silver | Hands Busy's Interact or Reload; Weave through unwilling creatures |
| Trick Shots | Gold | |
| Spotter | Silver | Keep Low is only a reminder; Find the Gap's Cover one level lower |
| Volley | Gold | |
| Covering Fire | Gold | |
| Shifting Aim (Feature) | Gold | v0.0.525: on another creature's turn too (a move made during that turn counts) |
| Lean and Loose (Feature) | Gold | |
| Blade and Bow (Feature) | Gold | |
| Thrill of the Kill (Feature) | Gold | |
| Clear Lines (Feature) | Gold | |
| Opening Shot (Feature) | Bronze | the ally's Weapon Attack (1R), its payoff, is by hand (only a line names the allies) |
| One More Arrow (Feature) | Gold | |
| Fleet (Feature) | Silver | an Evade entering Difficult Terrain |

## The playtest Talents (7 cards; v0.0.475, pack TALENTS-PT; `book/cards/stage0/talents-pt.json`)
| Card | Rating | What is by hand |
|---|---|---|
| Take Aim (Talent and Action) | Gold | |
| Cold Domain (Talent) | Gold | (it gives Rime Strike) |
| Rime Strike | Silver | the Ice Pillar's Tier 1 against a Save (the GM picks it), the damage a Collision deals it, an object other than the Ice Pillar as the target |
| Shared Burden (Talent) | Gold | (it gives Oath of Burden and Bear the Blow) |
| Oath of Burden | Gold | |
| Bear the Blow | Gold | (a damage with no damage types, an old card's Apply, is split after the ally's Resistance) |
| Ricochet (Talent and Action) | Gold | (the Setup's "a new square each step" is the player's drag) |

## The Sorcerer: Fire Bloodline and the first spells (v0.0.604, a playtest trial; `book/cards/stage0/sorcerer.json`, `spells.json`)
| Card | Rating | What is by hand |
|---|---|---|
| Fireblood (Feature; v0.0.612: its stacks are the Effect "Fireblood N", Gold, given and raised by the Feature's two rules) | Gold | |
| Stoke | Silver | its dice on a spell with no Tiers (Burning Ground): add them to one creature by hand (the chat line gives the number) |
| Unburnt (Feature; v0.0.612: an Immunity to Fire limited to her own [Fire, Spell] Actions) | Gold | (a [Fire, Spell] Action of hers that dealt another damage type would not be spared: none is written) |
| Heartfire | Gold | its Overcast (not usable at rank 1) |
| Blood Bloom | Silver | its Overcast (not usable at rank 1) |
| Fire Bolt | Gold | its Overcast (not usable at rank 1) |
| Burning Ground | Gold | its Overcast, Safe included (not usable at rank 1); v0.0.613: its 3 AP Version (a 2 Burst, Difficult Terrain while it burns) runs by itself |
| Cinder Stride | Silver | v0.0.613: the Trail's Hazardous Terrain and Cinder Mantle run by themselves; its Overcast (Echo, Safe; not usable at rank 1) by hand |

## The folk features (v0.0.658, the sheets pass; `book/cards/stage0/folk.json`; Chapter 11)
Text first (the plan's phase 3): each is raised one card at a time through EFFECTS-PROTOCOL, with Lucas.
| Card | Rating | What is by hand |
|---|---|---|
| Quick Study (Human) | Gold | v0.0.976: its use opens the Assess for 0 AP; on a Tier 2 or 3 the next roll against that creature faces its lowest Defense |
| Push Through (Human) | Gold | offered by itself before the condition is put on; Use keeps it off (several at once: you choose one) (v0.0.772) |
| Never the Same Way Twice (Human) | Gold | v0.0.736: its Effect blocks the enemies' Reactions to your next Action and ends by itself once that Action is over (`ends.action.after`) |
| Stone Blood (Dwarf) | Bronze | no Reaction prompt when you become Bloodied; its Guard 6 is a chip on the card |
| Rooted Line (Dwarf) | Gold | v0.0.736: 0R Interrupt offered when you or an ally within your Reach would be Pushed, Pulled or Slid (`wouldForcedMove`); used on you and each ally within your Reach (`momentTarget: "group"`): +2 Steadiness for 1 round, read after |
| Stone-Sense (Dwarf) | Gold | v0.0.734: Lesser Tremorsense granted with its need (same ground, no thick wall) |
| Light Step (Elf) | Gold | v0.0.734: its Effect (until EoT) ignores Difficult Terrain and blocks the enemies' Reactions to your movement |
| Sharp Eyes (Elf) | Bronze | Seek used from the Basic Actions; what it finds shared by hand |
| Unbound Mind (Elf) | Gold | v0.0.736: 0R Interrupt offered when you would make a Save against a [Magical] Action (`wouldSave`, held before the roll); that Save is Favored and the Effect ends once it is made |

## The Skill Talents (v0.0.663, the sheets pass; `book/cards/stage0/skill-talents.json`; Chapter 11)
A Skill Talent changes what a Check can do outside a fight; the GM rules the outcome, so text is what they need: the Check is rolled from the Skills tab.
| Card | Rating | What is by hand |
|---|---|---|
| Hidden Ways (Survival; Sylwen) | Bronze | the Survival Check from the Skills tab; the way and the find ruled by the GM |
| Look at Me (Intimidation; Kaela) | Bronze | the Intimidation Check from the Skills tab; the anger ruled by the GM |
| Sour Milk (Spellcraft; Tirza) | Bronze | the Spellcraft Check from the Skills tab; the misfortunes ruled by the GM |
| Strong Back (Athletics, Survival; Durgan) | Bronze | the ally's cost taken by hand (a Condition, an item, the damage) |
| Sworn Before the Gods (Religion; Aveline) | Bronze | the Religion Check from the Skills tab; the oath ruled by the GM |

## The Scoundrel (v0.0.678, a playtest trial; `book/cards/stage0/scoundrel.json`; archive/foundry-plans/scoundrel-foundry-plan.md)
| Card | Rating | What is by hand |
|---|---|---|
| Dirty Fighting (Feature) | Gold | (v0.0.711: chosen after the roll, a "+ Dirty Fighting" button left of the card's Damage (v0.0.710 put it on a line under it), once a round, [R] 1d4! Ps per Boon that counts on each target; off with none; Starting Mastery 5 with the Light weapon) |
| Gang Up (Feature) | Gold | |
| Low Blow (Feature) | Gold | (the line on the Basic Attack; Dirty Fighting's second use on another target) |
| Needling Word | Gold | (v0.0.683: its Boon ends on your next [Weapon] Action against the target, as the card says) |
| Get Under Its Skin | Gold | v0.0.685: the Strained line raises the Provoked by you 1 (at most 3), its duration kept (`@Condition[provoked|add:1|max:3]`) |
| Cheap Distraction | Gold | |
| Take the Opening | Gold | (v0.0.683: offered when an ally's [Strike] makes a creature you threaten Bloodied or Strained, this blow and not before; its 1 Boon on the roll) |
| Heckle | Gold | v0.0.687: 2R. v0.0.684 (E7): offered as an Interrupt when an enemy within 5 squares that can hear you would use a Round or Encounter Action (held before its roll); you pick one of its targets: the Action is Doomed against it (Heckle (Doomed)), and Riled 1. Riled counts from the creature's next roll (the held Action's Modifier is already set) |
| Swing and a Miss (Feature, level 2) | Gold | v0.1.70: the raise, then [R] 1dE Ps to the enemy that missed |

## Party 1's draft classes (v0.0.862; `tools/party1-playtest.mjs`, `book/playtests/playtest-drafts/party-1.md`; what waits: `foundry/party1-auto-plan.md`)
| Card | Rating | What is by hand |
|---|---|---|
| Combat Hallmark (Weaponmaster, level 2: switched off in v0.0.936) | Gold | v0.0.874: the chosen Talent, its Signature Modifier, the daily Unfailing or −1 AP |
| Follow-Through (Weaponmaster) | Gold | v0.0.971: given by the roll itself on a Tier 2 or 3, against that target, once a turn |
| Weaponmaster's Basic Attack | Gold | v0.0.939: a Roll button "vs. Instinct DC" while the target is Bloodied |
| Master of One, Jack of Trades (Weaponmaster) | Gold | v0.0.939: the Mastery tab asks for the weapon or shield (two for Jack of Trades) and sets its Mastery |
| Through the Press (Weaponmaster; Battering Charge until v0.0.936) | Silver | the Push and Prone buttons pressed on the right Tier |
| Brutish Grip (Weaponmaster) | Gold | Shove and Trip's Range isn't checked |
| Press the Advantage (Weaponmaster) | Silver | v0.0.936: the Push button of the right Tier; the follow is offered |
| Second Wind (Weaponmaster) | Silver | v0.0.936: the Guard button of the Version used |
| Opportunity Attack (Talent) | Gold | (v0.0.868: Reach and Stand, E14) |
| Vicious Swing (Talent) | Gold | v0.0.863: its 2 extra damage against Guard runs (E1) |
| Hexing Stare (Witch; Evil Eye until v0.0.883) | Gold | |
| Lay a Hex (Witch) | Gold | v0.0.883: the next [Spell] Action gains [Witch] (`changesAction` traits), so Hold the Hex can extend it |
| Hold the Hex (Witch) | Gold | v0.0.940: each hex once; v0.0.936: everything one Action gave, together; v0.0.867: `@Extend[witch|rounds:1|loe:yes|once:yes]`; the extra round comes off when the Witch loses Line of Effect (E8) |
| Feed on Misery (Witch) | Gold | v0.1.38: its 1d8!, once a round, offered against a negative effect one of your [Witch] Actions gave (v0.1.40); with several such targets you pick which one takes it (v0.1.43), on a spell with a Save too (v0.1.41) |
| Mind Needle | Gold | its Overcast (not usable at rank 1); v0.0.863: the Strained line runs (E3) |
| Crooked Step | Bronze | the movement curse (E9) |
| Borrowed Pace | Bronze | the Speed cap, the copied Conditions, the +1 Speed (E10); v0.0.937: another [Woven] spell ends it; v0.0.974: a seal on its caster, End it in the HUD |
| Frays of Sleep | Gold | its Overcast (not usable at rank 1); v0.0.864: the 1d6 less Strike damage runs (E6) |
| Reach Spell (Talent) | Bronze | the +3 Distance (E7) |
| Channel Elements (Kineticist) | Gold | (the Single Gate choice) |
| Single Gate (Earth), Single Gate (Fire) (Kineticist) | Gold | v0.0.939: the starting Surge, the rank for Overcast, the second use of the Gate's Encounter Action |
| Gate Spells (Kineticist) | Gold | v0.0.936: the spells of a Gate that isn't active are refused |
| Elemental Blast (Kineticist) | Gold | v0.0.864: the Fire Gate's burning square is a button (E4) |
| Living Stone (Kineticist) | Gold | v0.0.864: the Difficult Terrain on your square is a button (E4); standing on a creature by hand |
| Heat Haze (Kineticist) | Gold | v0.1.91: its passive (Medium cover to creatures behind) is on with the Fire Gate |
| Bedrock Fist (Kineticist) | Gold | v0.1.91 |
| Fault Line | Silver | the Stone Slab (E5) |
| Stonebind | Gold | its Overcast (not usable at rank 1); v0.0.864: the Difficult Terrain square is a button (E4) |
| Heat Shimmer | Gold | its Overcast |
| Weapon Infusion (Talent) | Bronze | the weapon form (E7) |

## Totals
| | Gold | Silver | Bronze |
|---|---|---|---|
| Basic Actions (20) | 14 | 4 | 2 |
| Weapon Techniques (6) | 2 | 4 | 0 |
| Paladin (19) | 12 | 6 | 1 |
| Archer (18; v0.0.535: Hit and Run removed, Snap Shot Silver; v0.0.537: Slip Away Gold) | 11 | 6 | 1 |
| Playtest Talents (7) | 6 | 1 | 0 |
| Sorcerer: Fire Bloodline and the first spells (7; v0.0.604) | 5 | 2 | 0 |
| Folk features (9; v0.0.658) | 0 | 0 | 9 |
| Skill Talents (4; v0.0.663) | 0 | 0 | 4 |
| Scoundrel (9; v0.0.678; v0.0.683: Take the Opening Gold; v0.0.684: Heckle Gold; v0.0.685: Get Under Its Skin Gold) | 8 | 0 | 1 |
| Party 1's draft classes (22; v0.0.871) | 14 | 1 | 7 |
| **All (119)** | **71** | **23** | **25** |

**The Bronze ones, the first to raise:** Opening Shot (the ally's 1R Weapon Attack as a
button on the line), Weight of Judgment (a Speed −2 effect on the Judged creature), Interact (the draw / stow / swap as its choices), Hide (waits
for the book).

## The Bestiary's rebuilt creatures (v0.0.519, 2026-11-25; `book/cards/stage0/bestiary.json`; Chapter 14's stat blocks)

### Goblin Sneak (Minion; the record: `book/cards/goblin-sneak-redesign.md`)
| Card | Rating | What is by hand |
|---|---|---|
| Shiv | Gold | |
| Jeer | Gold | |
| Knife in the Back | Gold | (its Requirement, the flank, warns as every Requirement does) |
| Goblin Shriek | Gold | (v0.0.535, renamed from Shriek and Scatter; offered by itself: the moment allyDown with the Goblin Tag, used on the creature that put it Down; v0.0.613: Jeer is rolled at once on Trigger) |

### Grave Wisp (Grunt; `book/cards/grave-wisp-redesign.md`)
| Card | Rating | What is by hand |
|---|---|---|
| Drifting | Gold | (the hook drift: movement through creatures, no Difficult Terrain from them) |
| Climb (Feature) | Silver | (v0.0.791: climbing costs 1 square a square and Climb's Check is Favored; holding its place on a Tier 1, Evading and fighting on a wall by hand) |
| Slipping Touch | Gold | (the Tier 1's Evade 1 is a button) |
| Guttering Glance | Gold | |
| Pass Through | Silver | the Setup's straight line and the targets (up to two enemies whose space it passed): the GM's |
| Dying Flare | Gold | (v0.0.775: a Last Gasp Trigger, offered by itself to the Down wisp once the damage lands, in the Down's stack, without perceiving its attacker; 0R) |

### Orc Warrior (Standard; `book/cards/orc-warrior-redesign.md`)
| Card | Rating | What is by hand |
|---|---|---|
| Hamstringing Axe | Gold | |
| Barbed Javelin | Gold | (the Setup's draw is text: an NPC's items are flavor) |
| Cleaving Arc | Silver | its Requirement (the second target adjacent to the first) by hand |
| Blood for Blood | Gold | (v0.0.519: offered by itself, the moment selfDamage with Vigor and Bloodied; its Basic attack button takes the one that reaches) |
| Cornered | Gold | (v0.0.519: the hook stateBoon) |
| Either Hand | Gold | (v0.1.81: the Barbed Javelin's own switch, `noOffhandBane`) |

### Ogre Chieftain (Elite; `book/cards/ogre-chieftain-redesign.md`)
| Card | Rating | What is by hand |
|---|---|---|
| Crushing Grip | Silver | one creature held at a time (a second Grab: the GM ends the first) |
| Roar | Gold | |
| Great Sweep | Gold | |
| Hurled Goblin | Silver | its Requirement (a willing Minion ally within its Reach) and the landing (the GM moves the Minion to an empty square adjacent to the target) |
| Crack the Ground | Gold | (the Line 3 and its Zone, Difficult Terrain for every creature until the encounter ends) |
| Backhand | Gold | (v0.0.535: offered by itself, the moment enemyEndsTurn within 1; the 1d6 damage and the Push 2 are buttons) |

**The four creatures (24 cards): 20 Gold, 4 Silver, 0 Bronze.**

## The armors (17; v0.0.793, the armor pass; `tools/content.mjs armorDoc`; the category's drawbacks since v0.0.772)
| Card | Rating | What is by hand |
|---|---|---|
| Buff Coat | Gold | (+1 Speed while not Engaged; a creature with no token on the map gets none) |
| Arming Doublet | Silver | the Evade 1 is a line on the Stand and Break Free cards the player clicks; only if they ended their own Prone or Immobilized |
| Cuir Bouilli | Silver | the Evade's area shows every Difficult Terrain square at no extra while its first square is unused; the move itself charges only the first |
| Gambeson | Gold | (its 2 Boons on Shake Off's Save) |
| Brigandine | Gold | |
| Lamellar | Gold | |
| Almain Rivet | Gold | (a Field Bane that cancels the flank's Field Boon) |
| Coat of Plates | Gold | |
| Reiver's Jack | Gold | |
| Hauberk | Gold | |
| Corslet | Gold | |
| Field Harness | Gold | |
| Gothic Harness | Gold | |
| Milanese Harness | Bronze | v0.1.58: "Becoming Bloodied doesn't knock you Prone": don't click the Breaking Point's Prone |
| Foot Combat Harness | Silver | "when you are willing" reads "made by an enemy" until the willing rule is built |
| Lancer's Harness | Gold | |
| Maximilian Harness | Silver | the Fists need no free hand and threaten; no hand is freed for [Handle] Actions is not checked |

**The armors: 13 Gold, 4 Silver, 0 Bronze.**
