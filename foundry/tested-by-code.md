# Tested by code: checks that need nobody

The checks that a headless test answers before every release (since v0.0.949; the rule: the head of `to-test.md`). Same format as `to-test.md`. The test of each is
`foundry/twod12/tools/tests/checklist/<id>.mjs`, and `t637` runs them all; it fails when one is red or missing. When a card changes on purpose, change
the text here and its test together. What only a screen can show about them is read by the live runner, or was in a Watch group of `to-test.md`.

**The second group** (since the test reset of 2026-12-28, `test-reset/README.md`): t637 checks everything in them that code can see. The rest needs a
real Foundry (a size, a drag, a sound, a second screen): `live-tests/` does it there, and Lucas runs it with one macro (`live-run` in `to-test.md`).

## Tested by code

### n1059-roll-answered · v0.1.70 · Swing and a Miss deals its damage; Follow-Through reads the Escalation
Do: Give **Tobin (level 1)** Swing and a Miss. Have an **Orc Warrior** hit him with a Basic Attack's Tier 1, twice.
Expect: On the first, Tobin's Escalation goes up by 1, then a damage card rolls [R] 1dE Ps on the orc with the new Escalation. On the second, nothing.
Do: The same with Tobin at Escalation 6.
Expect: The orc still takes 1d12, once in the fight.
Do: Trip an orc with **Thaugrim (level 1)**, then hit it with a Basic Attack's Tier 2 at Escalation 3.
Expect: The damage has 4 more from Follow-Through.

### n1058-tier-effects · v0.1.65 · Effects given by a Tier, as links
Do: In a fight, cast Brittle Frost, Hollow Siphon, Borrowed Pace and Crooked Step with Tirza, and Anoint in Ash with an Ash Acolyte, on an Orc Warrior.
Expect: On a Tier 1 the orc gains each spell's Effect once, for 2 rounds (Anoint in Ash: EoT). Borrowed Pace also gives Tirza her own. On a Tier 3 only Crooked Step gives one, the Stumble.

### n1057-affinity-3 · v0.1.63 · The Out-of-Combat Spells at Affinity 3
Do: Cast Lodestone Anchor, Makeshift Gear and Resin & Slick with Affinity 2, then with 3.
Expect: They last 1 hour at 2 and until a Sleep at 3. A pin in midair always lasts 10 minutes.
Do: With another lasting spell on, cast Briar-Weave at Nature 3, then Mind-Slate's Keep it at Thaumaturgy 3.
Expect: The other lasting spell stays. Briar-Weave puts nothing on its caster. The kept snapshot stays through a Sleep; keeping another replaces it.

### desperate-check · v0.1.62 · Nonlethal damage at the full Grit
Setup: **Durgan (level 1)** in a fight, his Health but a little gone to Lethal damage.
Do: Take him Down with Nonlethal damage under his full Grit, keep fighting, and end his turn.
Expect: He is Desperate, and there is no Check.
Do: Bring his Nonlethal damage to his full Grit, and keep fighting.
Expect: The window asks again. That damage asks for no Check.
Do: End his turn, then deal him more Nonlethal damage.
Expect: A Body Check each time. On a Tier 2 he may fall; on a Tier 1 he is Unconscious.
Do: Deal Lethal damage to a Desperate creature at their full Grit.
Expect: They are Dying, no longer Desperate.

### n1056-out-of-combat-spells · v0.1.59 · The Out-of-Combat Spells, cast from the sheet
Do: Outside an encounter, use Ember Hearth on Kaela's Spells tab as written, then its Forge heat, then another lasting spell.
Expect: The first costs no Surge, the second 1. The spell is on Kaela, and the other lasting one ends it. Searing-Etch leaves nothing and ends nothing.
Do: Move the clock 1 hour. Cast one that lasts until a Sleep, move the clock a day, then complete a Sleep.
Expect: The first ends after its hour. The second stays all day and ends with Kaela's own Sleep, not another creature's.
Do: Cast Fire Bolt outside an encounter, then Ember Hearth in one.
Expect: Each warns and is cast.

### n1055-where-they-stood · v0.1.59 · Footwork Lure's Slide, and Tempest Strike's second Push
Do: Use Footwork Lure, press its Evade and move, then press its Slide.
Expect: The target ends in the square you left. If they don't fit there, or are no longer next to it, they stay.
Do: Use Tempest Strike on an orc with a goblin and an ally beside it, Push the orc, then press the second Push.
Expect: The goblin is offered, not the ally, nor a wolf next to where the orc is now. It is Pushed away from where the orc stood.

### n1054-cleave-through · v0.1.59 · Cleave Through, on your own Action
Do: On your turn, put an enemy Down with a [Melee, Strike] Action. Do the same with an ally's Action, and off your turn.
Expect: Cleave Through is offered for the first alone. No other Reaction answers its own user's Action.

### n1053-level-two · v0.1.57 · Level 2's Talent slots, and the level 2 PCs
Do: Take each level 1 PC to level 2 in the class window, with the choices of their level 2 copy.
Expect: The Combat Talent slot lists the Combat Talents, the Skill Talent slot the Skill Talents they don't have. The result is the ready-made level 2 PC, item for item, with every slot filled.
Do: Open each level 2 PC's sheet, then use Footwork Lure (Tobin) and Reach Spell (Kaela).
Expect: The new Action is on the sheet. Each use posts its card and costs 1 AP.

### n1052-one-next-roll · v0.1.55 · Boons on one next roll, and Mirror Flicker's Banes
Do: Use Feint, Boss Punch and Needling Word on an orc, then attack another creature, then the orc.
Expect: 1 or 2 Boons by Tier, on the attack against the orc only, spent by it. Two Feints: the higher counts. Unused, they end with the turn.
Do: Have an orc Strike an ally near a creature with Mirror Flicker, with and without its stretch.
Expect: On a Tier 1 the Strike has 2 Banes (Pressure) by themselves; on a Tier 2, 1 Bane (Pressure), 2 with the stretch, and nothing is left after it. Eclipse's and Mirror Flicker's on one Action add up.

### n1051-pull · v0.1.55 · Moving a creature that others hold
Do: Have a creature grabbed by two allies and two enemies. Drag them with one ally, and fail the roll; next turn, pass it.
Expect: With the allies alone, nothing is asked. With the enemies, the bar asks for Body or Appeal against their highest DC. A Tier 1 stops you for the turn; a Tier 2 or 3 frees your movement of them for the turn. "They are willing" needs no roll.
Do: Move them with an Action that rolled.
Expect: No second roll: that roll is compared with the highest DC.

### n1050-area-taken-back · v0.1.49 · A placed Area whose use stops
Do: Cast Burning Ground. Cast it again elsewhere: Place, choose Heighten, place again, and have Eclipse disrupt it. Then Place and close the window. Then aim at two targets with a stretch, remove one with ×, and have Eclipse cancel the stretch.
Expect: After the disruption and after closing, only the first Zone stands and closing costs nothing. The removed target isn't asked about.

### n1049-stretches-by-tier · v0.1.49 · What a stretch gives on each Tier
Do: Cast Earth Uppercut, Grave Toll, False Omen and Frays of Sleep with and without their own stretch, and get each Tier.
Expect: Earth Uppercut: Pushed 1 on a Tier 2 or 3. Grave Toll: Winded 2 (1 round, or EoT on a Tier 2). False Omen: 1 Bane (Pressure) on the target's next Save. Frays of Sleep: no Evade (2 rounds, 1 round, EoT).

### n1048-stretch-rules · v0.1.47 · A stretch that changes its own spell's roll
Do: Use Eclipse with and without its own stretch. Cast Mind Needle with and without its stretch at a creature behind Medium Cover, and cancel the stretch with Eclipse.
Expect: Eclipse's Boon counts only with the stretch. Medium Cover is ignored only with Mind Needle's stretch, and its 2 Banes return when the stretch is cancelled.
Do: Use Veil Wall with its stretch and roll a Save.
Expect: The Save has 1 Bane (Pressure).

### n1047-cancelled-casting · v0.1.44 · A casting disrupted or cut back
Do: Near a creature with Eclipse, cast Burning Ground twice, Stonebind on two creatures (its stretch) and Flash Flood, and force Eclipse's Tiers.
Expect: Burning Ground disrupted: its earlier Zone stays. Stretches cancelled on Stonebind: its caster is asked who is no longer a target. Flash Flood's Save has Eclipse's Boon by name.

### n1046-eclipse-tiers · v0.1.42 · Eclipse's Tiers, and reaching up
Do: Have an enemy PC cast Fire Bolt, Grave Toll and Root Anchor near a creature with Eclipse, and force each Tier of Eclipse.
Expect: Tier 1: 1 Bane on the roll, 1 Boon on the Saves, or Riled 1. Tier 2 with no stretches: 2 Banes, 2 Boons, or Dazed 1. Tier 3: the spell is disrupted and what was spent stays spent.
Do: Cast again with Carry and use a Tier 2, near and then out of the spell's own Distance.
Expect: Near: 1 Bane, and the card says cancelled (Carry). Out of it: the spell is disrupted, and the message says why.
Do: Cast a spell 1 Circle above what Eclipse can Counter, then one 2 above.
Expect: 1 above: Eclipse is Doomed, the window says why, and a Tier 3 counts as a Tier 2. 2 above: not offered.

### n1044-heighten · v0.1.39 · Heighten in the roll window
Do: With Death Affinity 3, use Veiled Cast with X 1, open a Circle 1 Death [Save] spell and press Heighten Death.
Expect: 1 Surge more, the card says Heighten (Death 3), and Veiled Cast gives nothing: the spell is Circle 3. With X 3 it gives its Bane.
Do: Have an orc cast a spell above Eclipse's own Circle but within your reach, and use Eclipse.
Expect: Its window opens with the Heighten it needs chosen, and that Surge is paid.

### n1043-circle-counter · v0.1.37 · Veiled Cast's X, and Eclipse's Counter
Do: Use Veiled Cast with 6 Surge and choose 2.
Expect: 2 Surge are paid, and the Effect holds 2. Closing the question spends nothing.
Do: With X 1, use a Circle 1 [Save] spell on an orc; then again with a Circle 2 spell.
Expect: Circle 1: 1 Bane (Pressure) on the orc's Save, in the roll window and the Save window. Circle 2: nothing. The Effect ends both times.
Do: Have an orc cast a Circle 1 spell near a creature with Eclipse; then a spell of a Circle that creature can't Counter.
Expect: Eclipse is offered for the first only, and rolls against 11 + the Modifier the orc used.

### n1042-toll-tier-object · v0.1.36 · Crooked Step's price, and the level 2 cards of group 1
Do: Give an orc Crooked Step. On its turn, Advance or Evade with it, and refuse the price in the bar. On its next turn, take the price.
Expect: Refused: 1 square, then Prone. Paid: a [R] Psychic damage card, then its whole movement. The bar comes once a turn.
Do: Take an Opportunity Attack with a Basic Attack.
Expect: Its damage has no [Mod], as it is rolled and as the damage window shows it.
Do: Give **Thaugrim (level 1)** Thrill of the Kill. Damage an orc, let Thaugrim's next turn start, then have an ally put it Down.
Expect: Nothing. Damaged since that turn started: Thaugrim's Escalation goes up by 1.
Do: Hit an Ice Pillar with 10 [R] damage, then target it from 5 squares away.
Expect: It holds, and the attack reaches it.

### n1041-escalation-hooks · v0.1.35 · Four Features raise your Escalation by themselves
Do: Give **Thaugrim (level 1)** Battle Rhythm. Trip an orc to a Tier 2 or 3, then hit it with a Basic Attack's Tier 2 or 3.
Expect: Thaugrim's Escalation goes up by 1, once in the fight. Against another creature: nothing.
Do: Give **Tirza (level 1)** Coven's Due. Have an enemy get a Tier 1 on Hexing Stare's Save.
Expect: Tirza's Escalation goes up by 1.
Do: Give **Kaela (level 1)** Unchecked Power. Overcast a spell, or damage 2 enemies with one.
Expect: Kaela's Escalation goes up by 1: as the spell is used, or as the second enemy takes damage.
Do: Give **Ragde (level 1)** Gates Thrown Wide. Damage, move or give a Condition to 2 enemies with a spell of the active Gate, or pay AP for Channel Elements.
Expect: Ragde's Escalation goes up by 1. The free opening gives nothing.

### n1040-takes-target · v0.1.34 · A Reaction that takes the target's place, and four more settings
Setup: A fight with an **Orc Warrior**, **Durgan (level 1)**, **Aveline (level 1)**, who has **Interpose**, and **Kaela (level 1)**, who has **Stone Aegis** and **Death's Reprieve** (Actions compendium).
Do: Have the orc use a Strike on Durgan, and use Interpose in the Reactions window.
Expect: The orc's card names Aveline, against her Defense. Its damage to her is 3 less; another Action's isn't.
Do: Target Durgan and Aveline with one Action.
Expect: Interpose isn't offered.
Do: Hit Durgan with a Strike and use Stone Aegis, then again with its Overcast.
Expect: 5 less, then 8. Durgan has the Stone Aegis Effect (+2 Steadiness) until the orc starts another Action or the turn ends. A flying ally gets no offer.
Do: Bring Durgan to 5 from Down, hit them for 10, and use Death's Reprieve.
Expect: Durgan stays up, Winded 1. Hit for 15 instead, they go Down, with no Winded; with its Overcast they stay up.

### n1039-damage-cut · v0.1.32 · A Reaction that lowers the damage
Setup: A fight with an **Orc Warrior**, **Durgan (level 1)**, **Aveline (level 1)** and **Kaela (level 1)**, who has **Stone Aegis** and **Death's Reprieve** (Actions compendium).
Do: Hit Durgan with the orc's Strike for 15, and use Stone Aegis in the Reactions window.
Expect: Durgan takes 10, and the report says 5 were taken off. With Guard 6, 4 land. With Shield of Faith too, the half comes first.
Do: Hit Durgan and Aveline with one Strike, and use Stone Aegis.
Expect: The window asks which of them, with what each would take after it.
Do: Bring Durgan to 5 from Down, hit them for 10, and use Death's Reprieve.
Expect: It is offered only now. 2 land, and Durgan stays up. With Guard 6 and 2 from Down, the same hit leaves Guard 4.
Do: Drop **Hearthward (Boon)** on Durgan and hit them twice, using Hearth's Warmth.
Expect: The first hit is 3 less; the second is whole.

### n1038-level2-cards · v0.1.31 · Level 2's spells, Talents and Features on a creature
Setup: A fight with **Kaela (level 1)**, **Durnik Hearthguard (level 1)** (Plate) and an **Orc Warrior**. The Effects are in the Effects compendium.
Do: Drop **Brittle Frost (Tier 2)** on Durnik, then on Kaela (Cloth).
Expect: Durnik has Weakness Blunt 2 and none to Cold; Kaela has Weakness Cold 1 and none to Blunt.
Do: Drop **Root Anchor** on Durnik, on solid ground.
Expect: Steadiness 2 higher, and 1 Boon on Body Saves, none on Mind Saves.
Do: Have Durnik give the orc **Cutting Feint (Bane)**, and open the orc's Attack against Durnik, then against Kaela.
Expect: 1 Bane against Durnik only.
Do: Drop **Veiled Cast** on Kaela and open a spell, then an Arms Attack.
Expect: 1 Boon on the spell only.

### n1037-lowered-line · v0.1.29 · A hit lowered to 0 keeps its line in the log
Setup: A fight with **Tirza (level 1)** and an **Orc Warrior** under her Frays of Sleep.
Do: Hit Tirza with Hamstringing Axe for 3 damage or less, and open the Encounter Log.
Expect: Its line reads "takes 0 damage", with the raw damage and Frays of Sleep's part.
Do: Hit her for more than 3.
Expect: The line has the damage she took, the raw damage 3 higher, and Frays of Sleep.

### n1036-gm-begins · v0.1.25 · Only the GM begins
Setup: A fight with **Tobin (level 1)**, whose player is connected, and a creature with an Action at the start of the encounter.
Do: Look at the Start of the Encounter card as the player, before the GM's Begin.
Expect: The Action buttons are off ("The Actions open once the GM begins."). See the card works.
Do: As the GM, press Begin.
Expect: The player's Action buttons are on.
Do: As the player, use Tumble on three creatures and look at its card.
Expect: The order can be changed and Appeal or Instinct picked, with no Begin. The GM's Begin is off until one is picked, then names it.

### n1035-damage-once · v0.1.24 · A Save card's damage is dealt once
Setup: The test Save chain of chain-save, against **Aveline (level 1)** and **Durgan (level 1)**.
Do: Roll the Saves, press Damage, and press it again while the damage is landing.
Expect: The button is gone at the first press. The damage is rolled and dealt once.

### n1034-tumble-stop · v0.1.24 · Tumble's chain stops on a Tier 1
Setup: A fight with **Tobin (level 1)**, an **Orc Warrior** and a **Goblin Sneak**.
Do: Use Tumble on both and get a Tier 1 against the orc.
Expect: The card says that a Tier 1 stops the chain. It stops there, with no window against the goblin.

### n1033-alone · v0.1.24 · A Last Gasp goes off by itself
Setup: A fight with **Thaugrim (level 1)** beside a **Grave Wisp**, then beside an **Ash Acolyte**, each 1 hit from Down.
Do: Take the wisp Down.
Expect: Dying Flare's card posts with no window and no bar to press. It asks Thaugrim's Save.
Do: Take the Acolyte Down.
Expect: Kindling's card posts the same way, and the Acolyte's square burns.

### fx10-editor · v0.1.3 · The Effect editor says what doesn't work
Setup: Make a world item, an Effect named Home Burn, and open its Details tab.
Do: Add a rule: their Rolls deal 1d6 + @origin.powr more Fire damage.
Expect: Under the rule, a line says it can't be read, and names powr.
Do: Correct it to @origin.pow, press Try it.
Expect: The line is gone. Try it says that it has no test: it always applies.
Do: Make a Feature with a rule that gives Guard 3.
Expect: Under the rule: Guard comes from an Effect, and to put the rule on an Effect the Feature gives.

### fx11-worn-clock · v0.1.5 · Worn gear, and rounds by the clock
Setup: No combat running. Make a world item, a piece of gear named Home Boots, and drop it on **Tobin (level 1)**. Open the one on his sheet.
Do: Set "Gives its rules while" to Worn. On its Details tab add a rule: Speed, 1, an increase.
Expect: The Inventory's Gear line has a button that says Carried. His Speed hasn't changed.
Do: Press the button and choose Wear it.
Expect: It says Worn, and his Speed is 1 higher.
Do: Change it to Held, hold it with the Where button of its Inventory line, then look at the hand tiles in the HUD.
Expect: The rule still counts. The hand tiles don't show the boots (a known gap).
Do: Give an **Orc Warrior** Blinded for 2 rounds, then move the game's clock 10 seconds.
Expect: Its time shows 1 round left. 10 seconds more end it.

### n971-follow-through · v0.0.971 · Follow-Through by itself
Setup: A fight with a new **Thaugrim (level 1)** and an **Orc Warrior** next to him, on his turn.
Do: Trip the orc until a Tier 2 or 3.
Expect: Thaugrim gets Follow-Through with no button pressed. The card says "Follow-Through" beside the orc's name.
Do: Use Basic Attack on the orc.
Expect: The window counts 1 Boon from Follow-Through.

### n976-quick-study · v0.0.976 · Quick Study: the free Assess, then the lowest Defense
Setup: A fight with a new **Tirza (level 1)** and the **Ash Acolyte**, on her turn, with the Acolyte targeted.
Do: Use Quick Study.
Expect: The Assess window opens at once and costs no AP.
Do: Get a Tier 2 or 3 and pick a group. Then open Basic Attack against the Acolyte.
Expect: The window rolls against the Acolyte's lowest Defense and names it.

### n948-half-line · v0.0.948 · No "turned away" line
Do: Have an **Orc Warrior** that **Aveline (level 1)** has Judged hit her ally, and answer with her Shield of Faith.
Expect: The damage is halved and the Reactions report says it. No separate chat line says "takes half of the damage".

### fx10-own-fire · v0.1.3 · Kaela's own Fire doesn't hurt her
Do: When **Kaela (level 1)** stands in her own Blood Bloom.
Expect: Its damage card shows Fire as Immune on her row, and Apply deals her nothing.

### ash-templar · v0.0.836 · Ash Templar
Do: When the **Ash Templar** uses Brand of Dread.
Expect: It rolls Arms vs. Armor Defense and deals [R] Slash.
Do: When it uses Call of the Pyre and gets a Tier 2 or 3.
Expect: The card has the Pulled button.
Do: When it uses Pyre Burst.
Expect: Its 1 Emanation asks each creature's Instinct Save.

### chain-gm · v0.0.783 · The player logged out: the GM rolls
Setup: The test chain-begin again, with **Tobin**'s player logged out.
Do: As the GM, pick Instinct for Tobin, then click Begin: Instinct.
Expect: The GM gets every window, each against that creature's Instinct DC.

### n1027-init-list · v0.1.12 · The Initiative window's list
Setup: An encounter with **Aveline (level 1)**, an **Orc Warrior** and five **Goblin Sneak**.
Do: Open Initiative.
Expect: The goblins are numbered 1 to 5 and the nearest ones are paired. The sentence on top and the Roll button give the same number of rolls.
Do: Press Swap in a squad, then Roll.
Expect: The one now first leads, and both have its result. Every goblin keeps its number after the roll.

### n1028-build-squad · v0.1.12 · Build Squad's clicks
Setup: An encounter with four **Goblin Sneak**, an **Orc Warrior** and **Aveline (level 1)**.
Do: Click two goblins, Aveline, then one of the two again.
Expect: The two are a squad and the first one clicked acts first. Aveline is refused with the reason. The one clicked again is out and its partner waits.
Do: Click the orc, Undo, then a goblin, then another with Shift.
Expect: The orc joins with a warning. Undo takes it out. Shift adds a third.

### n1026-stoke-save · v0.1.11 · Stoke's dice on Blood Bloom
Setup: A fight with **Kaela (level 1)**, an **Orc Warrior** and two **Goblin Sneak**.
Do: Release 2 stacks into a Blood Bloom on all three.
Expect: One creature is chosen before the Saves, and the chat says which.
Do: Roll the Saves and the damage, the orc and a goblin on the same Tier.
Expect: The orc's damage has 2d8! Fire more. The goblin's hasn't.
Do: Roll the damage before the chosen creature has saved.
Expect: The dice wait for it.

### n1025-swap-line · v0.1.11 · The initiative Swap in the Encounter Log
Setup: A fight with **Sylwen (level 1)**, an **Orc Warrior** and **Kaela (level 1)**, in that order.
Do: On Sylwen's turn, swap with Kaela.
Expect: Kaela's turn opens with "Sylwen swaps initiative with Kaela (1A), now number 3". Sylwen has 1 AP less.

### n1024-tied-line · v0.1.11 · A straight line between two squares takes the cheaper one
Do: Drag from N8 to J7 with a pew on K8 and L8, then back.
Expect: 4 squares around the pew (5 when a diagonal was already walked this turn), never 1 more.
Do: The same on open ground, then with the pew's squares blocked.
Expect: Open: the ruler keeps your straight line. Blocked: it goes by the other side.

### n1022-one-fall-window · v0.1.9 · One window when several creatures fall
Setup: A fight with **Kaela (level 1)**, **Durgan (level 1)** and four **Goblin Sneak**, two of them 1 tick from Down.
Do: Put both Down with one Blood Bloom.
Expect: One Reactions window, "Goblin Sneak 1 and Goblin Sneak 2 go Down". Each of the two others is asked once, by its number.
Do: Use Goblin Shriek with one of them.
Expect: It is used once. The report names both falls.
Do: Open two moments of one Action at once, and answer both with the same goblin.
Expect: The second is refused, the chat says why, and no AP is paid.

### n1004-deafened · v0.1.4 · Deafened, [Auditory] and [Visual]
Setup: **Kaela (level 1)**, **Tirza (level 1)** and an **Orc Warrior** 3 squares away.
Do: Deafen Kaela, then use Fire Bolt, a Basic Attack and Demoralize on the orc; then Fire Bolt with Subtle (I).
Expect: 1 Bane on Fire Bolt, on its own line. None on the others, nor on her own Saves and Checks.
Do: Deafen Tirza and use Hexing Stare.
Expect: The orc's Save has 1 Boon.
Do: Read the cards.
Expect: Needling Word, Heckle, Rouse, Jeer, Howl, Roar and Word of Ash are [Auditory]; Feint is [Visual]; Hexing Stare is neither. Demoralize and Point Out say how each trait is gained.
Do: Set the orc's Hearing to 0.
Expect: It no longer hears Tirza.

### n1001-grabbed · v0.1.2 · Grabbed: out of Reach, the holder's own moves, Drag
Setup: **Durgan (level 1)** beside an **Orc Warrior** he has Grabbed, in a combat.
Do: Shove the orc out of his Reach, or walk him away without Drag.
Expect: Grabbed ends, with its Immobilized and Vulnerable.
Do: Turn on Drag, then move him.
Expect: Each square costs 2. The orc follows and is still held. A path too long, or over an [HT] area, is refused.
Do: Finish the Advance, then press Ctrl+Z.
Expect: The orc stays on the last square he left and Drag goes off; the undo takes both back.
Do: Drag it diagonally, around a turn, and with a second held creature.
Expect: The closest moves into each square he leaves. The other stays, or moves 1 square within his Reach.

### n999-help-an-ally · v0.1.0 · Break Free, Stand and Rouse on an ally
Setup: A fight with **Durgan (level 1)** Immobilized and **Kaela (level 1)** beside him, and an **Orc Warrior**.
Do: Kaela targets Durgan and uses Break Free: a Tier 1, then a Tier 2.
Expect: It rolls against the Action DC of what holds Durgan. Tier 1 changes nothing; Tier 2 frees him.
Do: Use it with the orc targeted, with Durgan out of Reach, and on herself.
Expect: Only her own Immobilized can be ended then.
Do: Target a Prone Durgan and use Interact, then Stand; use Stand with a Prone orc targeted, and with Durgan out of Reach.
Expect: Interact asks nothing. Stand ends his Prone; the orc's and an ally's out of Reach stay.
Do: Durgan is Vulnerable 2 and Daunted; Kaela uses Rouse with 1 AP, then with 2 AP; close a roll window; use it on an ally with neither.
Expect: He is Quickened 1. Each roll opens by itself with its Action DC and her higher Attribute; its Tier lowers or ends the condition. Closed, nothing changes; with neither, no roll. A Grabbed's Vulnerable stays.

### n998-next-and-compact · v0.0.998 · Next turn on top; Reactions without a footer or a sentence
Setup: A fight's turn order, seen by the GM, by a player on their character's turn and by a player on another's.
Do: Draw the turn order over the HUD, the Order tab and the Combat tab.
Expect: One Next in each for the GM and the player on turn, none for the other player. It stands after Previous turn; the acting row keeps Swap only; every button has its tooltip.
Do: Draw a waiting Reaction in the Situational tab and in the Reactions window.
Expect: No sentence about the Trigger; with one ally, their name. The window has no footer, and the GM's buttons are in its title bar.
Do: Change many things at once.
Expect: The HUD draws again 300 ms after the first change at the latest.

### n997-hidden-names-screen · v0.0.997 · A hidden name stays hidden on the whole screen
Setup: The fight of n994-hidden-names, two clients.
Do: As a player, be offered a Reaction by the **Orc Warrior**, target it, and open a window that names it.
Expect: The HUD, the window, the notices, the tooltips and the map's labels say "Creature". The buttons still work.
Do: Open a journal that names the orc.
Expect: The journal reads as it was written.

### n996-hidden-names-chat · v0.0.996 · A hidden name stays hidden in the Turn dock and the chat
Setup: The fight of n994-hidden-names, two clients.
Do: As a player, watch the **Orc Warrior** take its turn, hit **Durgan (level 1)** and end the turn.
Expect: The Turn dock, every card and every line say "Creature"; Durgan keeps his name. The card's buttons still work.
Do: As the GM, look at the same messages.
Expect: The orc's name everywhere.
Do: As the GM, type a message with the orc's name in it.
Expect: The players read what was typed.

### n995-one-window · v0.0.995 · One Reactions window for several creatures
Setup: **Aveline (level 1)** has Judged an **Orc Warrior**; **Durgan (level 1)**, **Kaela (level 1)** and **Sylwen (level 1)** are beside it.
Do: Hit Durgan and Kaela with one Cleaving Arc, and use Shield of Faith on Kaela.
Expect: One window, before any damage. Kaela takes 8, Durgan 15. The report has a line for each, and Undo gives each back its own.
Do: Do it again with Kaela too far away.
Expect: Her row is struck, "Too far", and can't be picked.
Do: Do it again with Kaela's Guard above the damage.
Expect: Only Durgan is asked about, as before.
Do: Hit Durgan and Aveline with one Area, and use Bear the Blow. Then undo Aveline's own damage.
Expect: Aveline keeps the part she took for Durgan: the half, 3 less.

### n994-hidden-names · v0.0.994 · A hidden name stays hidden in the turn order
Setup: A started fight with **Durgan (level 1)**, an **Orc Warrior** whose token shows its name to nobody, and an **Ogre Chieftain** whose token shows it on a hover. Two clients.
Do: As a player, look at the Order tab, the glance and the Combat tab.
Expect: The orc is "Creature"; the ogre and Durgan have their names.
Do: Look at the same as the GM.
Expect: Every name.

### n991-second-fight · v0.0.991 · The notes after the Kaela fight
Setup: **Durgan (level 1)** with his weapon in both hands, and an **Orc Warrior**.
Do: Use Rebuke on the orc's turn, then Trip on yours.
Expect: The Reactions message stays where it was; Trip's Tier isn't written on it.
Do: Click the weapon in the HUD.
Expect: "Both hands", and its properties by name.
Do: Bloody the orc and use its Blood for Blood.
Expect: Its button is Hamstringing Axe with 1 Bane.

### n989-pew-edge · v0.0.989 · A move over the edge of a pew costs what the ruler reads
Setup: **Tobin (level 1)**, **Kaela (level 1)** and an **Orc Warrior** beside a pew (Difficult Terrain), with the points Foundry adds at its edge.
Do: Drag Tobin two diagonals, then one more onto the pew; then back.
Expect: 5 squares, one Advance, none left; then 4 squares, one Advance, 1 left.
Do: Drag the orc diagonally off the pew, beside Kaela.
Expect: It moves for 1 square. A line through Kaela's own square is still refused.

### n986-flank-log · v0.0.988 · Darting Blade's Flanking, and the log's Flanking and Charge squares
Setup: **Sylwen (level 1)** with the bow in hand beside an **Orc Warrior**, **Tobin (level 1)** on the opposite side, **Aveline (level 1)**.
Do: Use Darting Blade on the orc.
Expect: 1 Boon for Flanking in the roll window and the roll; the log marks the orc as flanked.
Do: Use a Basic Attack, then Smite, with an ally opposite; then a Basic Attack with nobody opposite.
Expect: The log marks the first two as flanked, not the third.
Do: Charge with the orc from P6 to L6.
Expect: The log's line says P6 to L6.

### n985-charge-reason · v0.0.985 · Why an enemy can't be Charged
Setup: An **Orc Warrior** and **Sylwen (level 1)** on an open map.
Do: Start a Charge with Sylwen 2 squares left and 3 down of the orc.
Expect: "Too close": the clear line has only 2 squares before the axe reaches Sylwen.
Do: Put a wall between them with room to Charge.
Expect: "No straight line".
Do: Place Sylwen where the Charge needs exactly its maximum movement, then 1 square more.
Expect: Sylwen can be Charged, then "Too far".

### n987-pick-windows · v0.0.987 · Choosing one: a creature in the HUD, anything else in one compact window
Setup: **Tobin (level 1)**, **Durgan (level 1)**, an **Orc Warrior** and an **Ogre Chieftain** in a fight.
Do: Open a list, a confirmation and the Mastery question; use Basic Attack out of turn.
Expect: No second header. A list has its rows and Cancel; a confirmation has its button at the left and Cancel at the right end. "Basic Attack: not your turn" is red.
Do: Pick one of two targets of a held Action, as the GM and as a player who sees no names.
Expect: Pictures with names for the GM, pictures and numbers for that player. No window opens.

### n986-weapon-line · v0.0.986 · One Roll: in hand, thrown or Fists on the Weapon line
Setup: **Sylwen (level 1)** wields only her Dirk, next to an **Orc Warrior**.
Do: Target the Orc and open Basic Attack.
Expect: The card's Weapon line offers Dirk, Dirk thrown and Fists, on the Dirk; one Roll.
Do: Click Dirk thrown, then Fists.
Expect: Nothing is rolled; the Distance, the traits, the Tiers and the Banes follow each choice.
Do: Roll with the Fists chosen.
Expect: The attack and its damage are the Fists'; she keeps the Dirk.
Do: Move the Orc 6 squares away and open it again.
Expect: It opens on thrown; the Dirk in hand and the Fists are struck, with the reason.
Do: Fill her other hand and open it next to the Orc.
Expect: The Fists are not offered.

### n986-weapon-props · v0.0.986 · The weapon's properties in the roll's fold
Setup: **Thaugrim (level 1)** with his Mattock, next to an **Orc Warrior** in Mail with Guard.
Do: Attack it and click the result line.
Expect: After the total: Mattock and its properties, names only. Puncture is first and in ink.
Do: Attack with a Critical, then a target with no Guard, then look as a player from whom target details are hidden.
Expect: Vicious is in ink on the Critical; Puncture is quiet with no Guard, and for that player.

### n984-npc-basic · v0.0.984 · An NPC's Charge attacks with its own weapon
Setup: An **Orc Warrior** and **Sylwen (level 1)**.
Do: Charge with the orc and use the Charge's Basic Attack; then Blood for Blood.
Expect: The Charge attacks with Hamstringing Axe, never its Fists. Blood for Blood takes the one of its two Basic attacks that reaches.
Do: Drop its axe, then its spear too.
Expect: Only Barbed Javelin is left, then the Basic Attack card with its Fists.

### n984-turn-end · v0.0.984 · A turn ends once
Setup: **Sylwen (level 1)**, an **Orc Warrior** and **Durgan (level 1)** in a combat, Lingering on both PCs.
Do: End the turns one by one for two rounds.
Expect: Each Lingering deals its damage once a round, at the end of its creature's own turn, never at its start.
Do: Have Sylwen swap with Durgan at the start of her turn, then end the turns.
Expect: Nothing at the swap; hers once, at the end of the turn she waited for.

### n983-corner-step · v0.0.983 · A diagonal beside a wall
Setup: **Sylwen (level 1)** in the square just right of a wall, with "No cutting wall corners" on.
Do: Drag her one square diagonally away from the wall, up and then down.
Expect: Both are open, and the route is the one diagonal.
Do: Put a wall that ends at the corner point of that diagonal.
Expect: That diagonal is shut and the route goes around it; the others stay open.

### n980-save-senses · v0.0.981 · Your Senses and Cover on a [Save] Action with a target
Setup: **Tirza (level 1)**, an **Orc Warrior** 3 squares from her and a **Goblin Sneak**; **Kaela (level 1)** for the area.
Do: Use Hexing Stare on the orc while it is Clear, Obscured, Hidden or Unsensed to her, then while she is Hidden to it, both are Obscured, or she is Blinded.
Expect: Its Save has nothing, 1 Boon, Favored, a warning, nothing, 1 Boon, Favored, in the window and on the card.
Do: Put a wall that blocks two corners between them, and use Hexing Stare, then Anoint in Ash (**Ash Acolyte**, [Ranged]) from the same square.
Expect: Hexing Stare gives its Save nothing, Anoint in Ash 2 Boons.
Do: Place Blood Bloom on an Obscured orc and a Hidden goblin, then again with Kaela Blinded.
Expect: Nothing the first time; both Saves are Favored the second.

### n979-npc-ranks · v0.0.979 · An NPC's hands and ranks, and who knows a spell
Setup: **Orc Warrior**, **Ash Priest**, **Ash Acolyte**, **Kaela (level 1)** and **Aveline (level 1)**.
Do: Put the Orc's Spear, then its Handaxe, in the off hand and make a Strike.
Expect: The Loot tab says the Banes, the HUD names both hands, and the roll has the off-hand Banes.
Do: Read the ranks of each creature, then raise and lower the Priest's Fire.
Expect: The Priest has Fire 1 and Thaumaturgy 1 from its spell and never less; the Orc has none and no Spells tab.
Do: Cast Fire Bolt with Kaela and Anoint in Ash with the Acolyte.
Expect: Each card carries what the other side's creatures know, by their ranks. Only the GM's screen draws it.

### n978-dwarf-bulky · v0.0.978 · Heavy armor doesn't slow a Dwarf
Setup: **Durnik Hearthguard (level 1)**, **Thaugrim (level 1)** and **Aveline (level 1)**, each in their Heavy armor.
Do: Read their Speed.
Expect: Durnik and Thaugrim have Speed 4, a Dwarf's own. Aveline, a Human, has 1 less than her folk's.

### n975-wall-engaged · v0.0.975 · A wall stops Engaged and Flanking
Setup: **Sylwen (level 1)** next to an **Orc Warrior**; **Durgan (level 1)** and **Aveline (level 1)** apart.
Do: Open Sylwen's shot at the orc.
Expect: "You are Engaged (Doomed)".
Do: Put a wall between them and open it again.
Expect: No Engaged line.
Do: Put Durgan and Aveline on opposite sides of the orc, the wall on Durgan's side.
Expect: No Flanking: Durgan has no Line of Effect to it.
Do: Take the wall away.
Expect: They flank, 1 Boon.

### n972-log-facts · v0.0.972 · The log keeps the map and how each creature stood
Setup: **Sylwen (level 1)** and a Prone **Orc Warrior** 5 squares away, behind a wall that gives it Cover. The combat isn't linked to a scene.
Do: Shoot the orc.
Expect: The Action's line has both squares, the distance, the Cover, Prone, and what gave each Boon and Bane.
Do: End the orc's Prone.
Expect: The log says "Orc Warrior: Prone ends".
Do: Raise a wall, then end the encounter.
Expect: The archive has the map at the start, the map at the end and the system's version.

### n970-minions-whole · v0.0.970 · Every Minion counts its whole CV
Setup: The Encounter Builder with 4 PCs.
Do: Add 8 Goblin Sneaks.
Expect: The score is 20, Easy, with no note about half-price Minions.
Do: Make them 12.
Expect: The score is 44, Normal.

### n968-heat-haze-save · v0.0.968 · Heat Haze asks for an Instinct Save
Setup: **Ragde (level 1)** with his Fire Gate active and an **Orc Warrior** within 2 squares.
Do: Use Heat Haze's 1 AP Version.
Expect: The orc's Save is an Instinct Save against DC 13.
Do: Open the card of any other Save Action.
Expect: It names its Save's Attribute.

### n967-favored-odds · v0.0.967 · A Favored roll's odds at a very high Defense
Setup: Designer mode, a roll with a Modifier of 0 and a Critical row.
Do: Make it Favored against a Defense of 25.
Expect: The odds are 65% / 29% / 3% and 2% for the Critical.

### n964-cone-squares · v0.0.964 · A card's Cone: its squares, heights, walls and burning ground
Setup: **Kaela (level 1)**, an **Orc Warrior**, two **Goblin Sneaks** and an **Ogre Chieftain**. Blood Bloom's Area is set to Cone 5, Burning Ground's to Cone 3.
Do: Aim Blood Bloom to her right, then to a corner, then at her own square.
Expect: 1, 3, 5, 7, 3 squares; then 5, 4, 4, 3, 1; then nothing to place.
Do: Aim it at a goblin 1 up beside her, one 1 up 2 squares away, and the orc behind a wall.
Expect: The near goblin is Above, the far one hit, and the orc has no Line of Effect.
Do: Press R, then place it.
Expect: Over heads takes both goblins for 1 Bane. "In empty air" is never offered.
Do: Aim it with Kaela flying 2 up, then from the ogre.
Expect: Its heights follow her. The ogre's starts at one square.
Do: Use Burning Ground on the ground, 1 up and 2 up.
Expect: Its Zone covers the Cone's squares; from 1 up, not the one beside her; from 2 up nothing stays, and a notice says so.

### n962-save-cover · v0.0.962 · Cover on a Save Action is one creature's own
Setup: **Kaela (level 1)**, an **Orc Warrior** and a **Goblin Sneak** 5 to 7 squares from her, with a low wall in front of the orc.
Do: Place Blood Bloom so that both are in it and the wall is between its Point of Origin and the orc.
Expect: "Their Saves": the orc has 2 Boons from Medium cover, the goblin none. "Your side" gives nothing.
Do: Add 1 Bane under "Your side" and press Use.
Expect: The orc's Save has 3 Boons and the goblin's 1, in the window and on the card.

### n922-class-rules · v0.0.922 · Class rules on the Class sheet
Do: Open the **Kineticist** class item in View mode.
Expect: A **Class rules** section stands between By Stage and By level, with Complexity, how it plays, Gates, and what Channel Elements and Elemental Blast do.
Do: Switch it to Edit mode.
Expect: The rich-text editor is still at the bottom.
Do: Import a new **Ragde (level 1)** and look under By level.
Expect: Features has Channel Elements; Earth Gate has Elemental Blast (Earth) and Living Stone; Fire Gate has Elemental Blast (Fire) and Heat Haze.

### n936-classes · v0.0.936 · The Weaponmaster in creation; levels 1 and 2 only
Do: Create a character (New character) with **Weaponmaster**, pressing nothing but the choices.
Expect: Body +1 and Instinct +1. It asks for Weapon Training (Master of One or Jack of Trades), 2 of 6 Fundamentals and a Skill Talent. Its Modifiers are fixed at Arms +2, Power +1.
Do: Create one with **Sorcerer: Fire Bloodline**.
Expect: Its Modifiers are fixed at Power +2, Arms +1.
Do: Open the **Paladin** and **Archer** class items.
Expect: Level 2 shows its cards; neither shows anything at level 3 or higher.
Do: Give **Aveline (level 1)** level 2.
Expect: She gains Kindled Wrath, and the window asks for a Combat Talent and a Skill Talent.

### n933-ah-wall · v0.0.933 · Behind a wall
Do: With **Kaela (level 1)** selected, drag the area behind a wall.
Expect: Red, "No Line of Effect to the Point of Origin.", and nobody listed.
Do: Put it on her side, by the end of a short wall that an **Orc Warrior** stands behind but that Kaela can see around.
Expect: The orc is "Blocked".

### n933-ah-gm · v0.0.933 · The GM's window and its Snapshot
Do: As GM, with no token selected, open Area height near a **Goblin Sneak** hidden from the players and an **Orc Warrior** they see.
Expect: The window says "Seen by the GM: everyone." and shows both.
Do: Press Snapshot.
Expect: The chat picture shows the orc and not the goblin, and its Hit line doesn't name the goblin.

### n931-area-wall · v0.0.931 · Line of Effect to the Point of Origin
Setup: **Kaela (level 1)** next to a wall.
Do: Aim Blood Bloom behind the wall and click.
Expect: Red, "No Line of Effect to the Point of Origin.", and the click places nothing.
Do: Aim at a corner on her side and click.
Expect: It places.
Do: Repeat with her Leaning at the wall's end.
Expect: She can also place where her Leaning corner reaches.

### n931-area-unseen · v0.0.931 · No hint of an unseen creature
Setup: On a player's client, **Kaela (level 1)**, a **Goblin Sneak** the player can't see and an **Orc Warrior** they can.
Do: Aim Blood Bloom at squares holding both.
Expect: The bar and the side view count only the orc, and the mouse doesn't snap to the goblin.
Do: Place it.
Expect: Both are affected.

### n831-cuir-terrain · v0.0.831 · Cuir Bouilli's Evade pays for Difficult Terrain after its first square
Setup: Press Stage (it also makes the Difficult Terrain), or give **Sylwen (level 1)** the Cuir Bouilli (worn, in place of her Buff Coat) next to an area of Difficult Terrain at least 2 squares deep. In combat.
Do: On her turn, use her Evade's 2 AP Version from the HUD (half her Speed: 3 squares) and drag her 2 squares into it, one at a time.
Expect: The first square of Difficult Terrain costs 1 of the Evade's squares and the second costs 2. The ruler and the Evade's bar agree.
Do: On her next turn use it again, but move her 1 square along the terrain's edge first, then 1 square into it.
Expect: 1 square of the Evade is left.
Do: Drag her 1 square deeper.
Expect: Refused: "Evade has 1 square left".
Rev: 2

### armor-cuir-bouilli · v0.0.880 · Cuir Bouilli: an Evade into Difficult Terrain, in combat
Setup: Press Stage (it also makes the Difficult Terrain), or give **Sylwen (level 1)** the Cuir Bouilli (worn, in place of her Buff Coat). In a combat, on her turn, next to Difficult Terrain. If a step fails, paste `game.combat.combatant.getFlag("twod12","ignoreTerrain")` after clicking Evade.
Do: Use Evade from the HUD and enter the Difficult Terrain.
Expect: The Evade's area shows that square at no extra, and she can end there.
Do: Advance through it.
Expect: The Advance pays as usual.
Do: Take the armor off and use Evade again.
Expect: The Evade can't enter it.
Rev: 3

### log-map · v0.0.773 · The Encounter Log's JSON carries the fight's map
Setup: A square-grid scene with a wall through a few squares, a wall drawn exactly on a grid line, a solid Tile and a Difficult Terrain region.
Do: Start a combat with **Kaela (level 1)** and the **Goblin Sneak**, move each once and end the combat.
Expect: No console error when the fight ends.
Do: Open the Encounter Log, pick that fight in its list, open the Export tab, click JSON (beside Analysis Bundle and Classic Short), then Copy.
Expect: Near the end of the JSON there is a "map" with "grid": text rows the size of the scene plus a border of "#", "#" on the squares the wall passes through and under the Tile, "~" on the Difficult Terrain, "." elsewhere.
Do: Read its "walls".
Expect: Every wall is listed. The one on a grid line has no "#" in the grid (that is expected).
Do: Copy the JSON during a live combat.
Expect: The same map is there.
Do: Do it once on a gridless scene.
Expect: There is no "map" and nothing breaks.
Rev: 3

### n944-hud-thrown · v0.0.944 · The Weapon line's name beside a Thrown weapon's Range
Setup: Select **Kaela (level 1)** (her Dirk in hand).
Do: In the Token HUD's Actions tab, look at the Weapon group's Basic Attack line.
Expect: It reads "Basic Attack" then "[V] 1 sq. · thrown 4 / 8 / 12".
Do: Hover it.
Expect: Its stamps show and nothing moves.
Do: Open her sheet's Actions tab and look at the Basic Attack row's Distance.
Expect: It still reads "Weapon (1 sq., thrown 4 / 8 / 12 sq.)".

### n944-hud-two-weapons · v0.0.944 · Two weapons in hand: each Range once, the main hand first
Do: Give **Sylwen (level 1)** her Dirk in the off hand with the Recurve Bow in the main hand (the Gear tab's 1H buttons), and look at the HUD's Basic Attack line.
Expect: It reads "6 / 12 / 18 sq." first, then "1 sq. · thrown 4 / 8 / 12", cut with an ellipsis if the column is narrow, the Action's name whole.
Do: Regrip to swap the hands and look again.
Expect: The Dirk's part comes first.
Do: Give **Tobin (level 1)** a second Dirk from the compendium, both in hand, and look at his line.
Expect: It reads "1 sq. · thrown 4 / 8 / 12" once.

### n873-brutish-grip · v0.0.873 · Brutish Grip: Shove and Trip with both hands full, rolled with Signature
Setup: Give **Thaugrim (level 1)** Brutish Grip in his class window and a weapon in each hand (or one in both), next to an enemy.
Do: Use Shove.
Expect: No Release question. The dialog has "Roll · Body" and "Roll · Signature vs. Body".
Do: Use Trip.
Expect: No Release question. The dialog also has "Signature vs. Instinct".
Do: Roll one of them with Signature.
Expect: The roll uses his Signature Modifier against the Defense on the button, and adds nothing to the damage.

### n867-hold-the-hex · v0.0.936 · Hold the Hex extends everything one Witch Action gave
Setup: **Tirza (level 1)** has Riled the **Ash Acolyte** with Hexing Stare, then used Lay a Hex and Frays of Sleep on it (a Tier 1: Exhausted 1 and less damage).
Do: Use Hold the Hex on it.
Expect: The window asks "Which Action?" and lists Hexing Stare and Frays of Sleep with what each gave.
Do: Pick Frays of Sleep.
Expect: Both of its effects show one more round, Riled doesn't, and the card names both.
Do: Next round, use Hold the Hex on it again.
Expect: Only Hexing Stare's Riled can be extended, if it is still there. With nothing left, a warning says everything was already extended once.
Do: Later, move Tirza behind a wall (no Line of Effect to it).
Expect: A line for each extension says it ends.
Rev: 3

### n879-borrowed-pace · v0.0.942 · Borrowed Pace: the Speed cap, the copied Prone, the +1 Speed
Setup: A started combat.
Do: Have **Tirza (level 1)** cast Borrowed Pace on a **Wolf** (Speed 7) until it rolls Tier 1.
Expect: The Wolf gains only Borrowed Pace, no Hindered. Tirza has Borrowed Pace (Pace) and 1 more Speed. The Wolf's Speed equals her new Speed.
Do: Make Tirza Prone (Token HUD).
Expect: The Wolf becomes Prone.
Do: Give Tirza Hindered for 1 round.
Expect: The Wolf is Hindered for 1 round, and its Speed follows hers.
Do: Make Tirza Bloodied.
Expect: Both Effects end.
Do: Cast it on an **Orc Warrior** (Speed 5, no faster than her) until Tier 1.
Expect: Tirza gets no +1 Speed.
Do: Watch any Tier 2 or 3 you got on the way.
Expect: On Tier 2 there is no copy; on Tier 3, nothing.
Rev: 1

### n863-mind-needle-exposed · v0.0.942 · Mind Needle's Strained line lowers the target's Cover
Setup: Press Stage, or drop **Mind Needle** on **Tirza (level 1)** and make a **Goblin Sneak** behind Medium Cover Strained.
Do: Get a Tier 3 on the goblin with Tirza's Mind Needle and press the Strained line's "reduced by 1 level" button.
Expect: The goblin gains Mind Needle (Exposed) until the end of the turn.
Do: Roll **Ragde (level 1)**'s Elemental Blast at it.
Expect: His roll shows Low Cover (one level lower, naming Mind Needle (Exposed)).
Do: Roll Tirza's Mind Needle at it again.
Expect: Her own roll sees Low Cover too.
Rev: 1

### n863-feed-on-misery · v0.0.942 · Feed on Misery adds 1d8! once a round
Setup: Press Stage, or drop **Mind Needle** on **Tirza (level 1)**.
Do: Use Hexing Stare on a **Goblin Sneak**, then hit it with Mind Needle and press Damage.
Expect: Feed on Misery is a line under Extras, not ticked.
Do: Tick it.
Expect: It adds 1d8! [R] Psychic.
Do: Hit the goblin again the same round and look at Extras.
Expect: The line warns that it was used this round.
Do: In a new round, hit a goblin whose only condition is Empowered.
Expect: The window has no such line.
Do: Hit one under Crooked Step's curse, cast without Lay a Hex; then one cast after it.
Expect: The line shows only for the second: Lay a Hex made that spell [Witch].
Do: Hit one that another creature made Riled.
Expect: The window has no such line.
Rev: 4

### n864-frays-less-damage · v0.0.982 · Frays of Sleep weakens every Strike, and Exhausted works on an NPC
Setup: With **Tirza (level 1)**, cast Frays of Sleep on an **Orc Warrior** until it gets Tier 1 on its Mind Save, and give the orc Exhausted 1.
Do: Open the orc's sheet and click Speed.
Expect: The breakdown lists "Exhausted −1" under the Base, and the total is the Speed shown.
Do: Click Speed on its Token HUD.
Expect: The same breakdown and total.
Do: Cast it on the orc again, and let it get a Tier 2.
Expect: Its Strikes still deal 3 less damage, not 6.
Rev: 1

### n938-climbing · v0.0.938 · Climbing makes Actions Doomed
Setup: In a combat, choose Climb as the movement of **Sylwen (level 1)**'s token (Token HUD).
Do: Open Basic Attack's roll window on an **Orc Warrior**, and in it "The roll".
Expect: It shows "Climbing (Doomed)", on.
Do: Open the Climb Action's roll window.
Expect: It has no such chip.
Do: Drop the **Climb** Feature on her and open Basic Attack's window again.
Expect: The chip is gone.
Do: Remove the Feature, set her movement back to Walk and open Basic Attack's window.
Expect: No such chip.

### n938-shield-item · v0.0.938 · Raise Shield is an Item bonus
Do: Give **Durgan (level 1)** a **Round Shield** in his off hand, use Raise Shield, then hover or open his Armor Defense on the sheet.
Expect: It is higher by his shield's value.
Do: Open the Raised Shield Effect.
Expect: It reads "+1 bonus to Armor Defense (Item), times its value".

### n938-fading-twice · v0.0.938 · A Fading condition that comes twice
Setup: A combat, on the turn of **Kaela (level 1)**.
Do: Put Vulnerable 2 (Fading) on an **Orc Warrior**, then Vulnerable 1 for 3 rounds.
Expect: The orc has both. Vulnerable 2 counts: rolls against it have 2 Boons, never 3.
Do: End turns until Kaela's next turn has ended.
Expect: Both are at 1, and it gives 1 Boon.
Do: End turns for two more rounds.
Expect: The Fading one ends first; the other stays until its third round ends.

### n938-dying-both-pools · v0.0.938 · Dying, and a hit on both pools
Setup: Make **Thaugrim (level 1)** Dying and keep fighting.
Do: Deal him 4 Vigor and 2 Resolve damage in one hit.
Expect: One Check only: Body. If he had Resolve damage before this hit, it doesn't count.
Do: Deal him 2 Vigor and 4 Resolve in one hit.
Expect: One Check only: Mind.
Do: Deal him 3 and 3 in one hit.
Expect: A window asks which one, then one Check.

### n938-zero-ap · v0.0.938 · A turn that starts with 0 AP
Setup: A combat with a **Grave Wisp** and **Sylwen (level 1)**.
Do: Set the wisp's AP to 0, start its turn, and on that turn make it Down with damage.
Expect: Dying Flare still goes off.
Do: Start Sylwen's turn with 0 AP and try an Action.
Expect: She can use none.
Do: Give her a chance to react.
Expect: Her Reactions are refused with "its turn started with 0 AP".

### n937-overcast-cap · v0.1.68 · The Overcast's limit is the Surge, and Carry twice
Setup: Give **Kaela (level 1)** Fire 2 and Evocation 3 (Choices, as the GM). In combat with an **Orc Warrior**, at Escalation 1.
Do: With 0 Surge, open Fire Bolt's roll window and its Overcast.
Expect: Every stretch is off ("Needs 1 Surge").
Do: The same with 1 Surge.
Expect: One stretch can be bought.
Do: The same with 5 Surge: choose Carry, then the row "Carry again".
Expect: Both can be bought at Escalation 1, and the Distance shows +4 squares.
Do: Roll.
Expect: It spends 2 Surge and the card reads "Carry ×2 (+4 sq)".

### n937-surge-outside · v0.0.940 · Surge when a fight starts
Setup: With no combat, set the party's Momentum to 1.
Do: Start a combat with **Tirza (level 1)** and an **Orc Warrior**, look at her Surge on the HUD, and end it as overcome.
Expect: In the combat her Surge starts at 2 (1, and 1 from Momentum).
Rev: 2

### n937-npc-surge · v0.0.937 · An NPC that casts spells has Surge
Setup: Drop **Fire Bolt** (Actions compendium) on an **Ash Priest**, start a combat with it, **Kaela (level 1)** and an **Orc Warrior**.
Do: Select the Ash Priest in round 1.
Expect: Its HUD shows Surge 1.
Do: Play to round 2 and look again.
Expect: Surge 2.
Do: Select the orc.
Expect: It shows no Surge.

### n937-magic-mastery · v0.0.937 · Mastery with a Path or a School
Do: Open the Mastery tab of **Kaela (level 1)**.
Expect: It lists Path: Fire and School: Evocation with the rank each step gives.
Do: Set Path: Fire to 9. In a combat with an **Orc Warrior**, cast Fire Bolt and use Basic Attack, then end it as overcome (a normal encounter).
Expect: The window offers the weapon, Path: Fire and School: Evocation.
Do: Choose Path: Fire.
Expect: The chat says that Kaela gains 1 Path: Fire Mastery (10): "Fire Affinity 2! Choose a new spell whose Affinities you meet."
Do: Open her Spells tab.
Expect: It reads Fire 2.

### n937-woven · v0.0.937 · One [Woven] spell at a time
Setup: A combat.
Do: Cast Borrowed Pace with **Tirza (level 1)** on an **Orc Warrior** until Tier 1 or 2, then in a later turn on a **Wolf** until it lands.
Expect: The orc's Borrowed Pace is gone and the wolf has it. Tirza's own Borrowed Pace (Pace), when the spell gives it, stays with the newest cast only.

### n936-gate-spells · v0.0.936 · Only the active Gate's spells
Setup: Import a new **Ragde (level 1)**, in combat with an **Orc Warrior**, with no Gate active.
Do: Try Fault Line and Heat Shimmer.
Expect: Both are refused: "Gate Spells: they can't use Earth spells" (or Fire spells).
Do: Activate the Earth Gate with Channel Elements and use Fault Line, then try Heat Shimmer.
Expect: Fault Line works, Heat Shimmer is refused.
Do: Switch to the Fire Gate and use Heat Shimmer.
Expect: It works, and Fault Line's Difficult Terrain stays on the map.

### n939-instinct · v0.0.939 · The Weaponmaster rolls against the Instinct DC
Setup: Import a new **Thaugrim (level 1)** and target an **Orc Warrior** that isn't Bloodied.
Do: Open Basic Attack.
Expect: The window has one Roll.
Do: Close it, make the orc Bloodied and open it again.
Expect: It has Roll and "Roll · vs. Instinct DC".
Do: Press "Roll · vs. Instinct DC".
Expect: It rolls at once, and the card reads "vs In" with the orc's Instinct DC, not "AD".
Do: Change the card's target to a **Goblin Sneak** that isn't Bloodied.
Expect: The Tier is checked against the goblin's Armor Defense.
Rev: 1

### n939-mastery · v0.0.939 · Choosing the weapons you start with
Do: Drop **Jack of Trades** (Features) on **Aveline (level 1)**, open her Mastery tab and follow its link.
Expect: It asks twice, any weapon or shield but Fists, never the same one. Both have 5 Mastery.
Do: Drop **Dirty Fighting** on her and do the same.
Expect: It lists only Light Melee weapons and the Buckler, no Fists.
Rev: 1

### n939-steady-draw · v0.0.939 · Steady Draw only with a bow
Setup: A new **Sylwen (level 1)** and a Strained **Orc Warrior**.
Do: Use Basic Attack on it with the Recurve Bow.
Expect: "The roll" names Steady Draw, and the damage window offers 2dE on a Tier 2 or 3.
Do: Use it with a Dirk.
Expect: Neither shows.
Rev: 1

### n939-single-gate · v0.0.939 · Single Gate's Overcast rank and second use
Setup: Create a **Kineticist** with Single Gate and Fire. In combat with the Fire Gate active.
Do: Use Heat Haze's 1 AP Version three times.
Expect: The second use in the encounter has no warning. The third is marked spent and warns "Used twice this encounter".
Do: As the GM, set Fire to Affinity 2 and open Heat Shimmer's roll window at Escalation 4.
Expect: It lets you buy one stretch more with Fire than Affinity 2 alone gives.
Rev: 1

### n936-weaponmaster · v0.0.936 · Follow-Through and the Weaponmaster's lines
Setup: Import a new **Thaugrim (level 1)**, in combat with an **Orc Warrior** and a **Goblin Sneak**. The Bloodied orc is test n939-instinct.
Do: Trip the orc and get a Tier 2 or 3.
Expect: Thaugrim gets Follow-Through (Boon) by himself, against the orc.
Do: Use Basic Attack on the orc.
Expect: Follow-Through gives 1 Boon (Prone gives its own), and 1 + his Escalation more damage on a Tier 2 or 3. The Effect goes when his next Action starts or his turn ends, and the next window doesn't show it.
Do: Trip the orc again, but hit the goblin.
Expect: There is no Boon from it, and the Effect ends in the same way.
Rev: 3

### n885-ragde-notes · v0.0.942 · Channel Elements at the start, the Gate lock, the Stone Slab, the burning square
Setup: **Ragde (level 1)**, Earth Gate active, and an **Ash Templar** that is already Bloodied.
Do: Use Elemental Blast (Earth) on it until a Tier 2.
Expect: The card doesn't show the Bloodied line.
Do: Use it until a Tier 3.
Expect: The card shows Pushed 1.
Rev: 2

### n872-heat-haze-frequency · v0.0.872 · Heat Haze's toggle keeps the Encounter use
Setup: A started combat.
Do: Have **Ragde (level 1)** use Heat Haze's 0 AP from the sheet (the roll dialog).
Expect: The dialog shows no Area for the 0 AP.
Do: Use its 1 AP blast.
Expect: There is no "Used this encounter" warning.
Do: In another encounter, use the 1 AP first, then the 0 AP.
Expect: The 0 AP has no warning.
Do: Open the 1 AP again.
Expect: Now it has the warning.

### n871-heat-haze-toggle · v0.0.871 · Heat Haze's 0 AP switches the smoke off
Setup: Heat Haze (Smoke) on **Ragde (level 1)**.
Do: On his turn, use Heat Haze's 0 AP again from the Token HUD.
Expect: The smoke Effect is removed, with no AP spent.
Do: Use it once more.
Expect: The smoke comes back.
Do: Use it on another creature's turn.
Expect: The smoke is removed, with no AP spent and no "not your turn" question.

### you-too-zone · v0.0.789 · Heat Haze's zone follows "You too"
Setup: **Ragde (level 1)** beside an enemy, with Heat Haze's 1 AP Version ready.
Do: When Ragde uses it with "You too" on, hover the area.
Expect: Ragde makes the Save too. The card over the area says "Everyone".
Do: End his next turn inside the area.
Expect: He takes 1d4! Fire, like the enemy.
Do: Later, use it with "You too" off and hover the area.
Expect: No Save for Ragde. The card says "Everyone but you".
Do: End his next turn inside it.
Expect: He takes no Fire; the enemy still does.

### n887-anoint · v0.0.887 · Anoint in Ash
Do: When an **Ash Acolyte** casts Anoint in Ash on **Thaugrim (level 1)** and he gets a Tier 1 on his Instinct Save.
Expect: He gains Anointed in Ash (Weakness (Fire) 3, EoT).
Do: Have the **Ash Templar** hit him with Searing Cut (Fire).
Expect: The Fire damage is 3 higher, and he also gains Ash Catches (a Lingering 1d4 Fi with Shake Off).
Do: On another cast, get a Tier 2.
Expect: It gives Weakness (Fire) 2 only.
Do: While Anointed, take a Slash hit.
Expect: It gives no Ash Catches.
Rev: 2

### n945-hud-card · v0.0.945 · A spell's card from the HUD
Do: Right-click Blood Bloom in **Kaela (level 1)**'s Token HUD, in Modern and in Classic.
Expect: Under the Flavor, the card shows the Path and the School with their ranks ("Fire 1 · Evocation 1"). No Magical and no Ranged trait. Each "+N Surge" starts its own line.
Do: Right-click a spell of **Tirza (level 1)**.
Expect: Its Path and School show in the same place, and it has no Magical trait.

### n916-weapon-column · v0.0.986 · A Boon of one weapon, under it
Setup: **Tobin (level 1)** wields his Dirk and a Buckler, next to an **Orc Warrior**, with **Aveline (level 1)** on its other side.
Do: Target the Orc, use Basic Attack and click Thrown in the Dirk's column.
Expect: "Flanking" sits under the Buckler, and "Doomed: You are Engaged" under the Dirk. Each "Your roll" counts only what is above and under it, and "The roll" lists only what counts for both.
Do: Click "Flanking" under the Buckler, and roll it.
Expect: The click strikes Flanking and lowers that column.
Do: Open Basic Attack again, the Dirk in hand.
Expect: "Off hand (Light)" is under the Buckler, and Flanking is back in "The roll".
Rev: 2

### n915-fireblood-try · v0.0.915 · Fireblood's Try it
Do: On **Kaela (level 1)**, open the Fireblood Feature, open its second rule and press Try it.
Expect: It starts with a Fire spell of 2 AP picked and says "Applies."
Do: Under "They use", pick Burning Ground.
Expect: It applies too ("has Path Fire").
Do: Pick Fire Bolt.
Expect: It fails only on its cost.
Do: Pick Basic Attack.
Expect: It doesn't apply. In none of the four does a line say unknown.
Rev: 1

### n915-save-window · v0.0.915 · A Save Action's roll window, shorter
Do: As **Kaela (level 1)**, use Blood Bloom on an **Orc Warrior** and open "Your side", "Their Saves" and "The damage".
Expect: No "Boons don't count; each Bane: 1 Boon on every Save" and no "each rolls ... against ...". The numbers are the same as before.
Do: Switch Nonlethal on, then open her Basic Attack's window and look at Nonlethal there.
Expect: No "your choice" on Nonlethal, in either.

### loh-line-distance · v0.0.915 · Lay On Hands' short button
Setup: Import **Durgan (level 1)** again. In combat, target an ally 5 or more squares away.
Do: Use Lay On Hands and look at the card's Setup.
Expect: The button reads "Advance 4" only (his Speed), and the rest is plain text: "squares in a straight line toward the target."
Do: Press the button.
Expect: It still opens the straight-line bar, and he moves up to 4.
Rev: 2

### n880-guard-ignored · v0.0.915 · The ledger names the Guard ignored, after Apply too
Do: When **Tobin (level 1)** hits an **Orc Warrior** that has Guard 5 with Gap Thrust (the Dirk) and the damage is applied, click the damage number.
Expect: It shows the dice only.
Do: Click the "=" beside Undo.
Expect: The full report: the dice, "Guard (all 5 ignored) 0", then what he takes.
Do: Hit the same orc with a normal Basic Attack and click its "=".
Expect: It shows "Guard −5" there.
Rev: 1

### rx7b-shriek · v0.0.880 · Goblin Shriek needs Line of Effect to the one who downed its ally
Do: When a goblin ally of the **Goblin Sneak** goes Down, with the Sneak in the open within 6 squares of the attacker.
Expect: Goblin Shriek is offered (Jeer against the attacker). It doesn't matter whether the Sneak sees the fallen goblin.
Do: When one goes Down with the Sneak behind a wall from the attacker.
Expect: It is not offered; the chat names why (no Line of Effect).
Rev: 2

### n880-hide-combat · v0.0.880 · Hide counts only the combat's creatures
Do: When the **Goblin Sneak** Hides in a combat while a token that isn't in the combat stands on the scene.
Expect: The Hide card and the Hidden marks list only creatures in the combat.
Do: Hide out of combat.
Expect: Every token counts, as before.

### n948-your-roll · v0.0.948 · "Your roll" lists what applies
Setup: **Tobin (level 1)** with his Dirk in hand.
Do: Open the cards of Basic Attack, Heckle and Hide on his sheet.
Expect: Your roll shows Dirty Fighting on Basic Attack, neither on Heckle, and Noisy on Hide.
Do: Put the Dirk away and open Basic Attack again.
Expect: Dirty Fighting is gone.

### fx10-cards · v0.1.3 · The cards whose behavior the Effects review changed
Setup: A fight with **Ragde (level 1)**, **Tirza (level 1)**, **Thaugrim (level 1)** and two **Orc Warrior**. Drop **Cinder Stride** (Actions compendium) on Ragde.
Do: Use Cinder Stride with Ragde and move.
Expect: One Trail on the squares left behind, for 2 rounds.
Do: Tirza gives an orc Crooked Step, then is Defeated.
Expect: It ends when it would have ended with Tirza standing.
Do: Put Cinder Mantle on a creature from two casters, with Power 1 and Power 4, in both orders.
Expect: Resist Fire 6 each time, from the higher Power.
Do: Thaugrim has Follow-Through about one orc and hits both with one Action, both on Tier 2.
Expect: Its 1 + Escalation more damage is on that orc's damage alone.

### n1010-ogre-line · v0.1.6 · A Large creature picks where its Line starts
Setup: The **Ogre Chieftain**, with **Tobin (level 1)** beside its upper row and **Sylwen (level 1)** 3 squares away in its lower row.
Do: Aim Crack the Ground at Sylwen from each square of that side.
Expect: From the lower one it takes her row; from the upper one, Tobin's square and Sylwen's. The placed area keeps those squares.

### n1011-ogre-steps · v0.1.6 · A Large creature pays its squares
Setup: The **Ogre Chieftain** on open floor.
Do: Move it 4 squares straight while Foundry prices each step 1 dearer.
Expect: It pays 4. A Medium creature still takes Foundry's price.

### n1012-after-fight-2 · v0.1.6 · Heckle, Reach (2), the Demoralize sign, Born to the Weight
Setup: **Durgan (level 1)**, **Durnik Hearthguard (level 1)**, **Thaugrim (level 1)**, **Tobin (level 1)** and an **Orc Warrior**.
Do: Use Heckle as a Reaction.
Expect: Its row waits for no damage; a Reaction that hits still does.
Do: Read "Reach (2)" at 2 and 3 squares.
Expect: In reach, then out of it.
Do: Demoralize the orc with Durgan, then target it.
Expect: The sign shows for Durgan alone, only while the orc is targeted.
Do: Give Thaugrim the Dwarf folk again, then the Human one.
Expect: One Born to the Weight, then none, and Heavy armor lowers the Speed.

### n1013-quick-shots · v0.1.6 · Quick Shots' Hindered
Setup: **Sylwen (level 1)** and an **Orc Warrior** in a fight.
Do: Use Quick Shots at 3 AP on each Tier.
Expect: The damage card gives Hindered (EoT) once, every time.

### n1017-see-and-hear · v0.1.7 · [Visual] and [Auditory] refuse who can't see or hear you
Setup: **Tobin (level 1)**, **Sylwen (level 1)**, an **Orc Warrior**, a **Goblin Sneak** and a **Wolf** in a fight.
Do: Give the orc Deafened and use Demoralize on it.
Expect: Its Hearing is 0. Only the look is left, so nothing is asked.
Do: Use Demoralize on the goblin, then again and close the question.
Expect: Asked once, and the roll has the trait picked. Closed, the Action isn't used.
Do: Give the orc Blinded too and use Demoralize on it.
Expect: Refused: it can neither see nor hear Tobin.
Do: Make Tobin Unsensed to the goblin.
Expect: An [Auditory] Action reaches it, a [Visual] one doesn't.
Do: Give Sylwen Deafened; Rouse her with Tobin, then use the wolf's Howl on both.
Expect: Rouse is refused. Howl leaves her out and says so.
Do: Give Sylwen Prone.
Expect: Slip Away can't be used, Snap Shot can.

## Tested by code, and the rest by the live runner

### n1029-init-map · v0.1.12 · The short Initiative window and the map
Setup: Add four **Goblin Sneak**, one far off the screen. Start an encounter with every creature and open Initiative. Do it in Modern, then look once in Classic.
Do: Move the mouse over a goblin's row, then over a squad's.
Expect: Its token has a ring and its name, and the rest of the map is dimmed. A squad's two are joined and marked 1st and 2nd.
Do: Move the mouse over the row of the goblin off the screen, then click it.
Expect: An arrow at the edge points to it. The click moves the map there and opens its settings under the row.
Do: Click a token on the map.
Expect: Its settings open in the window.
Do: Press Build Squad, click two goblins, then press Done.
Expect: The window makes way for a bar at the bottom. The two are joined on the map, and one row in the window.
Do: Press Build Squad, click a goblin, then press Esc.
Expect: The window comes back and nothing changed.
Do: Press Roll.
Expect: The window closes and the map has no marks left.

### n926-look-classic · v0.0.960 · Classic's new tab pictures
Setup: Look on Classic. Open **Aveline (level 1)**'s sheet and an **Orc Warrior**'s sheet, in Dark, then in Light.
Do: Open each tab of both sheets.
Expect: Each tab's painted picture shows the same thing as in Modern (Spells a book, Notes a quill in an inkwell).

### n986-weapon-look · v0.0.986 · The Weapon line, and the weapon's properties on the card
Setup: **Sylwen (level 1)** wields only her Dirk and **Durgan (level 1)** two weapons, one of them Thrown, both next to the **Orc Warrior**. Do it in Modern, then look once in Classic.
Do: Target the orc with Sylwen, open Basic Attack and click each choice on the Weapon line.
Expect: Nothing is rolled. The window stays in its place and the card follows the choice.
Do: Choose Dirk, thrown and roll.
Expect: The Dirk is thrown and leaves her hand.
Do: Click the result on the card, then one of the weapon's properties.
Expect: The rules page opens at that property.
Do: Open Durgan's Basic Attack and click Thrown in the weapon's column.
Expect: Only that column changes, and its Roll button says (thrown).
Do: Open Sylwen's Basic Attack from her sheet.
Expect: The same Weapon line, with the Fists.

### n987-heckle-pick · v0.0.987 · Heckle's target, and the small windows
Setup: A fight: **Tobin (level 1)**, **Aveline (level 1)** and **Durgan (level 1)** near the **Ogre Chieftain**. Do it in Modern, then look once in Classic.
Do: Have the ogre use Great Sweep on two or more of them, and answer with Tobin's Heckle.
Expect: The question is in the HUD's Situational tab, with a picture for each target and the same numbers on their tokens.
Do: Click one of the numbered tokens.
Expect: The question closes and only the roll against that creature is Doomed.
Do: With too few AP left, use Shake Off with Durgan (an Action used at once, with no window of its own).
Expect: A small window: "Use it anyway" in red at the left, Cancel at the right.
Do: End the encounter.
Expect: The small window shows the Momentum and three rows. One click answers.
Do: With 0 AP, open an Action with one Version (Basic Attack).
Expect: Its window says that the AP are missing, and Roll still works.

### n990-order-glance · v0.0.990 · The turn order over the HUD
Setup: A fight with **Aveline (level 1)**, **Durgan (level 1)**, **Sylwen (level 1)**, the **Orc Warrior** and the **Ogre Chieftain**, begun, Turn order "In the HUD". Aveline selected. Do it in Modern, then look once in Classic.
Do: Look above the HUD's right pane and press Next a few times.
Expect: Who acts and its AP, then the next turns as pictures. Each number is that creature's AP; a gold line marks the next Round.
Do: Spend AP with Aveline, then with someone out of turn.
Expect: Their numbers go down at once.
Do: Hover a picture, then click it.
Expect: It behaves as its row in the Order tab: the token lights up, then is selected.
Do: Wait for a Reaction to be offered, with the Turn dock floating.
Expect: Nothing covers the glance; what stood above the HUD there is higher.

### n993-reaction-offer · v0.0.993 · When a Reaction is offered
Setup: A started fight: **Durgan (level 1)** and two **Orc Warrior**s, all adjacent. Durgan selected, the HUD's Reactions tab open. Look once in Classic too.
Do: Left click the word Always on Rebuke's line.
Expect: The panel opens over the line. A right-click on the line still opens the card.
Do: Press Never, then drag an orc one square.
Expect: The panel stays open after Never. The drag offers no Rebuke, and its line says Never.
Do: Press Only against, then click one orc's token on the map.
Expect: Both orcs wear the numbers of the panel's pictures. The picked one's ring stands out, and no token is selected.
Do: Click the empty map, then drag each orc one square.
Expect: The panel closes. Rebuke is offered for the picked orc only.
Do: End the fight and look at Rebuke's line.
Expect: It says Always again.

### n1016-sheet-theme · v0.1.6 · Sheets follow Foundry's theme
Setup: Foundry's own theme on Dark.
Do: Open **Durgan (level 1)**'s sheet.
Expect: It is dark.
Do: Open the sheet's settings window (Configure Sheet) and save it with nothing changed, then open another character's sheet.
Expect: Both are still dark.

### fx12-while-it-holds · v0.1.8 · Actions and lights that follow their rule
Setup: A fight with **Tobin (level 1)** and an **Orc Warrior**. Make two world items: a Feature named Home Rage and a piece of gear named Home Lantern, "Gives its rules while" on Held.
Do: On Home Rage add a rule: gives, drop the Action **Cinder Stride**, "The Action", only when Bloodied. Drop the Feature on Tobin.
Expect: The rule says "They have the Action Cinder Stride, while they're Bloodied." Tobin doesn't have the Action.
Do: Damage Tobin until he is Bloodied.
Expect: Cinder Stride is in the Granted area of his sheet, from Home Rage.
Do: Heal him.
Expect: It is gone.
Do: On Home Lantern add a rule: Senses, Token light. Drop it on Tobin and hold it.
Expect: His token sheds light.
Do: Put the lantern away.
Expect: His token is dark again.

### fx13-item-text · v0.1.13 · A class's magic, and an item as text
Setup: Copy the **Witch** class and the Action **Gap Thrust** into the world (Import), and open both.
Do: Read the Witch's Magic part, then press Edit and set her Paths to 2 and Veil to Always has.
Expect: The numbers and ticks change at once. Done shows 2 Paths, always Veil, and 1 to choose.
Do: On Gap Thrust press { }, then click "rollLabel" in the list and type a word.
Expect: The line is written and marked in the text. Save turns on.
Do: Press Save, then change "ap": 1 to "ap": "1".
Expect: It saved. Now its line is red, a message names it, and Save is off.
Do: Press Revert, then open the Paladin in the compendium and press { }.
Expect: The text can be read and not changed.

### n1031-fall-place · v0.1.21 · The turn order when a creature falls
Setup: A new encounter with **Aveline (level 1)**, **Durgan (level 1)**, an **Orc Warrior** and an **Ogre Chieftain**, started.
Do: In the orc's turn, deal Durgan damage up to the Health Pool and let Durgan collapse.
Expect: Durgan's picture moves to just before the orc, and it is still the orc's turn, on the HUD and in the tracker.
Do: End turns until Durgan's has passed. The Check is due at its end.
Expect: The Check comes first and the next creature can act without waiting. Nobody's turn is skipped or played twice.
Do: Heal Durgan so they get up, then play one more round.
Expect: Durgan keeps the new place, with one turn in the round. The first turn after getting up has 3 AP (regained while still Slowed), the next one 4.
Do: End turns to the next round. On the turn of the first of the two PCs, swap with the other before acting.
Expect: The two trade places and the other's turn starts. The first keeps the AP left for later in the round.

### n998-next-compact · v0.0.998 · Next turn on top, and shorter Reactions
Setup: A fight of **Aveline (level 1)**, **Durgan (level 1)**, **Sylwen (level 1)**, an **Orc Warrior** and an **Ogre Chieftain**, as the GM, Turn order "In the HUD". Do it in Modern, then look once in Classic.
Do: Press Next on the turn order above the HUD, then at the top of the Order tab, then at the top of the Combat tab.
Expect: Each one ends the turn, and the order moves at once. The acting creature's row has Swap only.
Do: Look at the right side of the turn order above the HUD, and at the AP numbers on its pictures.
Expect: Its edge meets the HUD's edge. The numbers are blue, as the AP pips.
Do: Hover each button at the top of the Combat tab.
Expect: Each says what it does, and its icon stands in the middle.
Do: Aveline has Judged the **Orc Warrior**. Hit **Durgan** and **Sylwen** with Cleaving Arc.
Expect: The Reactions window is one short block with Skip the rest and Cancel at its top. Aveline's Situational tab shows the Reaction with no sentence about its Trigger.
Do: Drag the Reactions window by its title, then press one of its top buttons.
Expect: The window moves with the drag, and the button works.

### n1001-drag · v0.1.2 · Dragging a held creature
Setup: The **Ogre Chieftain** beside **Durgan (level 1)**, in a combat, on the Ogre's turn. Give Durgan Grabbed with the Ogre as its source.
Do: On the Ogre's HUD, open the Situational tab.
Expect: "Holding Durgan", with a Drag button.
Do: Click Drag and start to drag the Ogre's token.
Expect: The area is about half as wide, and the ruler counts 2 a square.
Do: Drop it 2 squares away, with a turn.
Expect: Durgan follows its path and ends beside it, still held.
Do: Use up the Advance, or press End movement.
Expect: If the Ogre just left more than one square, Durgan's possible squares light up and a click puts him there. Drag goes off and he is still held.

### n956-token-size · v0.0.965 · Token pictures at the token's size
Setup: A fight, Turn order "In the HUD", with **Ragde (level 1)**, **Tirza (level 1)** and **Durnik Hearthguard (level 1)** as the compendium has them (Dynamic Ring on, Subject Scale 1). Turn the **Ogre Chieftain**'s ring off, with Scale 2.
Do: Look at them in the Order tab and in the HUD (select one, target another), next to their tokens on the map.
Expect: Each figure fills its frame as it fills its ring on the map. What stands out of the ring there passes the frame's edge a little, with no square cut.
Do: Set Ragde's Subject Scale to 1.3.
Expect: He grows in the HUD as on the map.
Do: Set Turn order back to the strip, then attack with Ragde.
Expect: The same in the strip, the chat card and, against several targets, the roll window (against one it has no picture). Names, AP and Initiative numbers stay readable.
Do: Have Tirza use Lay a Hex, then Crooked Step on the ogre until its Save fails.
Expect: The mark's seal shows Tirza filling its ring.

### n941-order-tabs · v0.0.941 · Which tab opens
Setup: Turn order "In the HUD", during a fight. Select **Aveline** with no target and open the Order tab.
Do: Target the **Orc Warrior**, then clear the target.
Expect: Order stays open. The target makes Target available but does not take the tab.
Do: Open Order again and select **Durgan**.
Expect: Order stays open.
Do: Have the orc attack him so a Reaction waits.
Expect: The pane goes to Situational.
Do: Answer the Reaction.
Expect: Order comes back.
Do: Deselect every token.
Expect: The party cards show with the Order pane at their right.
Do: Turn "Show the Action HUD" off.
Expect: The strip at the top comes back.

### n945-overcast-tier · v0.0.945 · Blood Bloom's +1 Surge
Setup: In combat, give **Kaela (level 1)** Fire 2 and enough Surge, and target two **Orc Warriors**.
Do: Use Blood Bloom and open Overcast in the roll dialog.
Expect: The stretch shows a Lingering button, never "@Condition[...".
Do: Hover the Lingering button and click it.
Expect: The click doesn't choose the stretch.
Do: Choose +1 Surge.
Expect: The dialog's Tier 1 line also shows Lingering; Tiers 2 and 3 don't.
Do: Cast.
Expect: 1 Surge is spent.
Do: Roll the Saves and apply the damage.
Expect: An orc with a Tier 1 takes the damage and gets Lingering without another click. An orc with a Tier 2 or 3 doesn't get it.

### n946-gates · v0.0.946 · A Gate's Actions show with their Gate
Setup: Import a new **Ragde (level 1)**. In each step look at his sheet's Actions tab and at his Token HUD's Actions and Reactions.
Do: Look with no Gate active.
Expect: Channel Elements is there. Elemental Blast (Earth) and (Fire), Living Stone and Heat Haze are not, though the Build tab lists them.
Do: Use Channel Elements for the Earth Gate.
Expect: The sheet and the HUD change by themselves: they show Elemental Blast (Earth) and Living Stone.
Do: On his next turn, switch to the Fire Gate.
Expect: They show Elemental Blast (Fire) and Heat Haze instead.
Do: Delete the Gate's Effect.
Expect: All four are gone again.
Do: With the Earth Gate active, let an **Orc Warrior** hit him with a Strike.
Expect: The Strike still offers Living Stone.

### fx10-trail-light · v0.1.3 · Cinder Stride's Trail, and a light that ends
Setup: A fight with **Kaela (level 1)** and an **Orc Warrior**. Drop the Action **Cinder Stride** (Actions compendium) on Kaela.
Do: Use Cinder Stride with Kaela and move 4 squares.
Expect: The squares left behind burn, for 2 rounds.
Do: Move the orc into the Trail, then to another of its squares.
Expect: It takes 2 Fire damage, once a round.
Do: Drop the Effect **Afterglow** (Effects compendium) on the orc, then play until it runs out.
Expect: Its token sheds light while Afterglow lasts, then none.
Do: Drop Afterglow on the orc again, then delete it from its sheet.
Expect: The token is dark again at once.

### n1014-fight-2-signs · v0.1.6 · The AP diamond and the Demoralize sign
Setup: A fight with **Durgan (level 1)** and two **Orc Warrior** within 5 squares. Do it in Modern, then look once in Classic.
Do: On Durgan's turn, look at the turn order over the HUD.
Expect: Each AP number stands upright on a blue diamond, like the AP pips.
Do: Demoralize one orc, then target it again.
Expect: A small round Demoralize sign, struck through, stands on its token.
Do: Target the other orc instead.
Expect: No sign on either.

### n1020-down-window · v0.1.7 · The Down window
Setup: **Durgan (level 1)** in a fight, his damage 1 under his Health Pool. Do it in Modern, then once in Classic.
Do: Deal him 3 damage and wait for the Dying Table's dice.
Expect: The Down window opens after the dice stop, with the Table's result at the top and two columns.
Do: Look for a ×, then press Escape.
Expect: The window has no ×, and it stays.
Do: Click Keep fighting.
Expect: It closes, and Durgan is Dying and Slowed.

### n1021-how-demoralize · v0.1.7 · How you Demoralize
Setup: A fight with **Tobin (level 1)** and two **Orc Warrior** 3 squares away.
Do: Use Demoralize on the orc.
Expect: A small window asks "How do you do it?": Look or gesture, Voice or noise. The roll window then shows the trait you picked.
Do: Give the other orc Deafened and use Demoralize on it.
Expect: No question; the roll window says Visual.

### n1023-one-window-look · v0.1.9 · One Reactions window when several creatures fall
Setup: A fight with **Kaela (level 1)** and four **Goblin Sneak**, two of them next to each other and 1 tick from Down.
Do: Put both Down with one Blood Bloom.
Expect: One Reactions window names both and asks each other goblin once, by its number. An arrow goes to each fallen goblin.
Do: Hover each row of the window.
Expect: The goblin with that number lights up on the map.

### n1015-ogre-line · v0.1.6 · The Ogre's moves and its Line
Setup: The **Ogre Chieftain** on open floor between pews; **Tobin (level 1)** beside its upper row, **Sylwen (level 1)** 3 squares away in its lower row.
Do: Use Crack the Ground and aim at Sylwen, then press E or click Start on the bar.
Expect: Start goes from 2/2 to 1/2, and the Line passes over Tobin and Sylwen.
Do: Drag the ogre 4 squares straight.
Expect: The ruler reads 4. If not, tell Claude and paste `game.twod12.rulerTrace()`: call it, drag, call it again.

### n953-ah-line-cone · v0.0.958 · Line, Cone and Over heads in Area height
Setup: As GM, open Area height (2d12 Tools) and select no token.
Do: Press Line, and + until the size is 8.
Expect: A Line starts at a player's character. The list says who it hits.
Do: In the window's map, press on the **Ash Acolyte** and drag to **Tirza (level 1)**.
Expect: The Line now starts at the Acolyte and hits Tirza.
Do: Press Cone, set the size to 5 and drag around the Acolyte.
Expect: The Cone turns with the mouse: 1, 3, 5, 7, 3 squares in front, or 5, 4, 4, 3, 1 on a corner.
Do: Set Tirza's elevation to 3 squares, 2 squares in front of the Acolyte, and aim the Cone at her.
Expect: She is "Above", on the list and in the side view.
Do: Set her elevation back to 0 and press Over heads.
Expect: "1 Bane" shows beside it. She is "Below", and the Cone on the map is only a dashed outline.

### n961-over-heads · v0.0.961 · An area over heads and in empty air
Setup: **Kaela (level 1)**, with **Sylwen (level 1)** and an **Ash Acolyte** side by side within 6 squares of her. The Acolyte's elevation is 1 square. No wall near them.
Do: Use Blood Bloom, aim at the corner between the two and press Over heads.
Expect: The bar says "1 Bane". The side view shows Sylwen Below and the Acolyte hit.
Do: Press R until Level is chosen, then E until the height is 3 squares.
Expect: "In empty air" is ticked, and the bar says "1 Bane".
Do: Click "In empty air" off, then on again, and press Place.
Expect: The Bane goes and comes back. The roll window lists "In empty air", and the targets gain 1 Boon.

### n964-cone · v0.0.964 · An Action with a Cone
Setup: **Kaela (level 1)**, with **Sylwen (level 1)** 1 square in front of her and an **Ash Acolyte** 2 squares behind Sylwen. No wall near them. Open the Details tab of Kaela's Blood Bloom.
Do: Under An Area, set Shape to Cone. In the Version, set the Area's Size to 5.
Expect: The card reads "Area: Cone 5", with no Distance.
Do: Use Blood Bloom and move the mouse around Kaela.
Expect: The Cone turns with the mouse and always starts at one square next to her. Straight, its rows are 1, 3, 5, 7 and 3 squares.
Do: Aim it at the two and press Place.
Expect: Both have a gold ring while you aim. The roll window lists both under "Their Saves".
Do: Set Shape back to Burst and Size to 2.
Expect: The card reads "2 Burst" and has its Distance again.

### n963-combat-window · v0.0.963 · The Combat window and before the fight
Setup: As the GM, in the Classic look, **Tirza (level 1)**, **Sylwen (level 1)** and an **Ash Acolyte** on the map and no encounter. Open the Combat tab.
Do: Press New Encounter, add the three tokens and press Init.
Expect: Momentum 0 to 4, Init 3 and Begin are at the top. Init opens the Initiative window.
Do: Right-click the Combat icon in the sidebar.
Expect: The same list opens in a window with the bronze frame. Only our list shows, with nothing of Foundry's above or below it.
Do: Drag the window's corner to make it larger.
Expect: It resizes, and the list fills it.
Do: Begin, then change the AP in the window.
Expect: The sidebar's tab changes too.

### n969-wolf-back · v0.0.969 · Move back, then the same way again
Setup: A fight with a **Wolf** on its turn. Difficult Terrain on two squares diagonal to it.
Do: Advance through both squares and on, 7 squares in all, with an odd number of diagonals. Note the squares left.
Expect: The movement uses exactly 7.
Do: Open its report, press Move back, then walk the same way.
Expect: The same 7, with no second Advance. Move back shows only in the open report.
Do: Place an area over a token and point at that token.
Expect: The area's tooltip shows.
Do: Where the Reaction could also come partway, press Move back and pick that square.
Expect: What the squares gone back had cost comes back (5 for 3 with Difficult Terrain), and the AP stays spent.

### n989-pew-drag · v0.0.989 · A drag over the edge of a pew
Setup: The Burnt Chapel, a fight on Tobin's turn: **Tobin (level 1)** on the floor diagonal to a pew's corner square, **Kaela (level 1)** on the floor beside both squares.
Do: Drag Tobin that one diagonal onto the pew.
Expect: The ruler says 2 (1 more for the pew). 1 AP is spent and 3 squares are left.
Do: On an **Orc Warrior**'s turn, drag it from that pew square along the same diagonal, past Kaela.
Expect: It moves; no message about Kaela's space.

### n974-woven-seal · v0.0.974 · A Woven spell shows on its caster
Setup: A fight with **Tirza (level 1)** and the **Ash Acolyte** 3 squares away, on her turn.
Do: Cast Borrowed Pace on it until its Save is a Tier 1 or 2.
Expect: Tirza's token has a teal diamond seal with the spell's picture.
Do: Open her Situational tab, then end her turn and look again.
Expect: A Borrowed Pace row says "Held on Ash Acolyte" and the rounds left. End it is there on her turn only.
Do: On her next turn, press End it.
Expect: The seal, the row and the Acolyte's Effect are gone.

### n977-assess · v0.0.977 · Assess: one window, one card, and Other
Setup: A fight with a new **Tirza (level 1)** and the **Ash Acolyte**, on her turn, with the Acolyte targeted.
Do: Use Assess until you get a Tier 2 or 3.
Expect: The window opens only after the dice stop, and shows the Acolyte's picture, the Tier and six groups.
Do: Pick Other, write a question and press Learn.
Expect: The roll's own card shows the question, with a field for your answer.
Do: Write an answer and press Enter.
Expect: The answer takes the field's place in the card.
Do: Assess the Acolyte again and pick Guard; then Assess it a third time.
Expect: The third window shows Guard as Known, with its numbers.

### n979-npc-hands-magic · v0.0.979 · An NPC's hands, Spells tab and who knows a spell
Setup: Import a new **Orc Warrior** and **Ash Priest** and place them with **Kaela (level 1)** in a combat. Give the Orc's token its turn.
Do: On the Orc's HUD, click a hand tile and draw the Spear into the off hand.
Expect: The menu opens above the tile. The Spear is drawn for 1 AP, and only this token changes.
Do: Open the Orc's Loot tab.
Expect: Each weapon says its hand, and the Spear's line says 2 Banes. The Where menu opens and works.
Do: On the Ash Priest's Builder tab, add a Path and raise it with +.
Expect: The Spells tab shows the new rank.
Do: Cast Fire Bolt with Kaela and open "Who knows the spell" under its card.
Expect: The Ash Priest knows the Path, Fire. The Orc knows nothing.

### n928-faint-labels · v0.0.928 · Faint labels in Modern
Setup: Look on Modern, the sheet of **Aveline (level 1)** open and her token selected in a fight against an **Orc Warrior**. Do every step in Light, then again in Dark.
Do: Look at the HUD's Surge badge and the Vigor and Resolve bars.
Expect: Surge and the words on both bars are easy to read.
Do: Hover an Action's line in the HUD.
Expect: The Distance and [V/R] on that line are easy to read.
Do: Move the sheet's title bar over a bright part of the map.
Expect: The window's title and the sheet's Level line are easy to read, and the title bar is still see-through. Nothing moved.

### n984-orc-charge · v0.0.984 · The orc's Charge and Lingering in a fight
Do: Charge with an **Orc Warrior**, then press its Basic Attack on the Charge's card.
Expect: The roll window opens on Hamstringing Axe, with 1 Boon.
Do: Have a creature with Lingering play two turns, and swap in one of them.
Expect: One Lingering card a round, at the end of its own turn.

### n954-action-rows · v0.0.954 · Smaller Action rows
Do: Open the Actions tab of **Aveline (level 1)** and of the **Orc Warrior**, with Designer mode off.
Expect: Smaller names and AP chips, lower rows. The distance is quieter than the name; the Defense (AD) is bright and bold. No diamond after a name.
Do: With both sheets open, turn on Designer mode in the settings.
Expect: The diamonds show after the names at once, without closing a sheet.
Do: Click the AP chip of Smite on **Aveline (level 1)**.
Expect: The roll window opens; the chip is still easy to hit.

### n934-classic-hit · v0.0.959 · The hit and the numbers in Classic
Do: With Look on Classic, have **Aveline (level 1)** hit an **Orc Warrior** with Smite and Apply the damage.
Expect: A painted cut in a few held pictures; the token jolts and returns to its exact place; the number has a heart and breaks up at the end.
Do: Do it again with a Critical.
Expect: The number is gold and larger.
Do: Have damage go to the Resolve of **Aveline (level 1)**.
Expect: The number has a brain.
Do: Give the orc Hindered.
Expect: Its text rises well clear of the token and there is time to read it.
Do: Set Look to Modern and repeat one hit and one Critical.
Expect: The Critical is gold and larger here too, and the token returns to its exact place.

### n934-classic-tally · v0.0.934 · The tally and the callouts in Classic
Setup: In 2d12 Settings turn on the roll animation. Look on Classic.
Do: In Dark and then in Light, make a Favored attack with **Durgan** on an **Orc Warrior** and roll its damage.
Expect: Bronze plates that move in steps, with no fade; the dropped die has a red line through it.
Do: Let a Reaction trigger.
Expect: Its callout matches the plates.
Do: Look at a Slash damage roll in Modern, Light.
Expect: The Slash number is dark grey and easy to read.

### n880-warn-mark · v0.0.915 · A card used against its Requirement shows a red ⚠
Setup: Look in dark and in light.
Do: When **Thaugrim (level 1)** uses Raven's Beak (the Mattock) against an **Orc Warrior** that isn't Prone.
Expect: The chat card has a small bright red ⚠ after its name, easy to see, with the reason on hover.
Do: Use it against a Prone orc.
Expect: No ⚠.

### stack-two-auras · v0.0.779 · Two allies' same aura count once, without a flicker
Setup: Give **Aveline (level 1)** and **Durgan (level 1)** the same hand-made Aura Effect (an aura row giving an Effect "+1 Defense, Support" to allies).
Do: Stand **Sylwen (level 1)** in both and look at her dock.
Expect: One instance is faint, and her Defense is 1 higher, not 2.
Do: Walk Aveline away.
Expect: Nothing flickers in the dock, and the +1 stays.

### w949-paladin-looks · v0.0.949 · What code can't see: Lay On Hands' line, the Guard ledger
Do: When **Durgan (level 1)** uses Lay On Hands on an ally 5 or more squares away, press "Advance 4".
Expect: The straight-line bar opens, and he stops after 4 squares. The squares are free: he pays Lay On Hands' own AP only.
Do: When damage meets Guard, click the "=" beside Undo.
Expect: The Guard line is easy to find in the report.

### n1026-stoke-pick · v0.1.11 · Stoke on Blood Bloom: choosing the creature
Do: With **Kaela (level 1)**, use Stoke, then Blood Bloom on two or more creatures.
Expect: The map asks which creature takes the dice, before any Save. Its damage has them; the others' hasn't.

### n1004-deafened-look · v0.1.4 · Deafened's ear, and its Bane in the roll window
Do: Give **Kaela (level 1)** Deafened from the condition window.
Expect: A crossed-out ear on her token and her sheet, easy to tell from Blinded's eye.
Do: Use Fire Bolt.
Expect: Deafened's 1 Bane has its own line; a Basic Attack has none.

### n931-area-air · v0.0.931 · A lasting area in the air, and one around a flyer
Do: With **Kaela (level 1)** place Burning Ground 1 square up, then again with "In empty air" turned off.
Expect: In empty air the bar is red, a notice gives the reason and nothing is placed. With it off, the fire covers its 4 squares.
Do: Place it again 2 squares up.
Expect: A notice says nothing stays on the map.
Do: Set **Ragde (level 1)**'s elevation to 3 squares and use Heat Haze with a **Goblin Sneak** on the ground beside him.
Expect: Heat Haze's bar opens the side view, with the goblin Below and not a target.

### n938-stoke-resolves · v0.0.938 · Stoke's stacks go when the spell resolves
Setup: In a combat, **Kaela (level 1)** at 2 Fireblood stacks.
Do: Use Stoke, then Fire Bolt on an **Orc Warrior**, and watch her token's Effects while the roll plays.
Expect: Stoked goes when Fire Bolt is used; Fireblood 2 goes when its card is out.
Do: Roll the damage.
Expect: It has 2d8! more, and Kaela gains no stack.

### n945-lingering · v0.0.945 · Bleed is Lingering
Setup: Import a new **Kaela (level 1)** and an **Orc Warrior**.
Do: Open the Token HUD's status palette and give the orc Lingering.
Expect: The name and the drop icon read Lingering in the palette, on the token and on the sheet, with no broken picture.
Do: End the orc's turn.
Expect: The damage and the Save come as before.
Do: Apply it from a card's button.
Expect: The same name and icon.

### fx5-zone-light · v0.0.750 · Once: a placed Zone and an applied light follow their edits
Do: Once, while **Kaela (level 1)**'s Burning Ground is on the map: double-click it, add a Difficult Terrain row, save.
Expect: The area takes the new row at once (its squares, origin and rounds stay).
Do: Once, while the Afterglow of **Aveline (level 1)**'s 3 AP Smite is on a creature: open the Effect from that creature's dock, Bright 2 → 3, save.
Expect: The token's light grows to 3 squares of Bright light.

### last-gasp · v0.0.889 · Last Gasp: Dying Flare before the Evade
Setup: In combat, **Sylwen (level 1)** stands next to a **Grave Wisp**.
Do: Hit it with Darting Blade so it goes Down.
Expect: In this order: the damage card lands and the wisp is Down; Dying Flare goes off by itself (no Reactions window, no click), its card posts and its 1 Emanation hits Sylwen (her Save); only then does her Evade start.
Do: Use a Darting Blade whose damage the target's Guard takes whole.
Expect: The Evade starts at once.
Do: Have **Tobin (level 1)** Assess a second wisp and get a Tier 2.
Expect: Last Gasp is one of the groups to pick. Picked, the card names Dying Flare.

### w949-sylwen-looks · v0.0.949 · What code can't see: Cuir Bouilli's Evade, the Weapon line's width
Do: When **Sylwen (level 1)**, wearing a Cuir Bouilli dropped on her, evades next to Difficult Terrain.
Expect: The drawn area, the ruler and the Evade's bar agree, and the next drag is refused when too few squares are left.
Do: With a Dirk and the Recurve Bow in hand, look at the HUD's Basic Attack line.
Expect: The Distance is the part cut, and the Action's name is whole.
Do: Drag her too far through the rubble, then a legal way into it.
Expect: The refused drag keeps the free square: the first square of rubble still costs 1.

### n918-sent-button · v0.0.918 · A button sent from Create Button
Do: Open Create Button, write "Body Check, DC 13" and press Send to chat.
Expect: The card has the typed card's button look (the icon in its own small cell).
Do: Click the button as **Tobin (level 1)**, then close the roll window without rolling.
Expect: The card doesn't change.
Do: Click it again and roll.
Expect: The button has a tick, and the foot reads "Body Check DC 13" and Tobin.
Do: Unselect Tobin, send "Pressed 1" and click it with an **Orc Warrior** targeted.
Expect: The same button look, and the foot names Orc Warrior.

### n920-buttons-everywhere · v0.0.920 · The new buttons on every surface
Do: On **Tobin (level 1)**, open Get Under Its Skin on the sheet's Actions tab, in the HUD and in its roll dialog, then roll it against an **Orc Warrior** and look at the chat card; open Tumble too.
Expect: Every button inside a text has the chat card's look: the icon in its own cell, the label level with the words around it, nothing cut.
Do: Click a button's icon, then a button's name.
Expect: The icon uses it. An Effect's name opens the Effect. The name of a Condition, a roll or a movement uses it as the icon does, and a right-click opens its rule.
Do: Look at one of them in Light.
Expect: The same look.

### n877-battering-charge · v0.0.936 · Through the Press: 2 squares, through Difficult Terrain, its Tier lines
Do: When **Thaugrim (level 1)** Charges an enemy 2 squares away.
Expect: The picker accepts 2 squares. His Charge moves no farther than his Speed (no +2).
Do: Charge an enemy behind an ally, with the ally's space on the line.
Expect: The picker accepts the line through the ally (1 extra square).
Do: Use the Basic Attack from the Charge card on a Bloodied enemy.
Expect: Its card shows, with buttons, "On a Tier 2 or 3, the target is Pushed 1" and "On a Tier 3, the target is Prone".
Do: Use Basic Attack once from the HUD.
Expect: Its card shows neither line.

### n936-fundamentals · v0.0.936 · Press the Advantage and Second Wind
Setup: Drop **Press the Advantage** and **Second Wind** (Features compendium) on **Thaugrim (level 1)**.
Do: Hit an **Orc Warrior** with Basic Attack until a Tier 2 and a Tier 3.
Expect: The card offers Push 1 on the Tier 2 and Push 2 on the Tier 3.
Do: Press the Push.
Expect: Thaugrim is offered to follow in a straight line, no farther than the orc went.
Do: Use Steel Yourself for 1 AP.
Expect: Its card has the line Second Wind with Guard 3 and Guard 4.
Do: Press Guard 3.
Expect: He has Guard 3.

### w949-thaugrim-looks · v0.0.949 · What code can't see: Shove and Trip's buttons, the Dying window
Do: When **Thaugrim (level 1)**, with Brutish Grip and both hands full, uses Shove or Trip.
Expect: The dialog's Body and Signature buttons fit and read well.
Do: When he is Dying and takes the same damage to both pools.
Expect: The window asks "which Check" on his player's screen, with the question above its buttons.

### n898-hex · v0.0.942 · Lay a Hex at 1 AP, the hex seal, the HT tooltip
Setup: In a combat with **Tirza (level 1)** and an **Ash Acolyte**.
Do: Use Lay a Hex.
Expect: It costs 1 AP. Tirza's own token shows no seal.
Do: Use Crooked Step on the Acolyte until it fails its Save.
Expect: While the curse lasts, the Acolyte's token shows a violet seal with Tirza's picture, like Judge's mark. It goes when the curse ends.
Do: Read Crooked Step's Tier 3.
Expect: "The target's next movement with an Action costs 1 extra square to start (EoT)."
Do: Have an **Ash Acolyte** go Down (Kindling) and hover its burning square.
Expect: The tooltip says "Hazardous Terrain [HT: Entering]".

### n939-sustained · v0.0.939 · Holding a [Sustained] spell
Setup: Add Mind Needle to **Tirza (level 1)**, with the trait Sustained, and to its Tiers a condition that lasts 1 round. If a player owns Tirza, have them connected.
Do: In combat, cast it on an **Orc Warrior** and open the HUD's Situational tab.
Expect: The tab lists the spell with Hold and End it, and Hold is off on the turn she cast it.
Do: On her next turn, press "Hold · 1 AP".
Expect: It takes 1 AP and the condition stays.
Do: On the turn after, end the turn without paying.
Expect: She regains her AP, then a bar asks (on her player's screen, if a player owns her).
Do: Choose Hold it.
Expect: It takes 1 AP and the condition stays.
Do: The next time the bar asks, choose Let it end.
Expect: The condition is removed.

### w949-tirza-looks · v0.0.949 · What code can't see: Hold the Hex's window, Borrowed Pace on the map
Do: When **Tirza (level 1)** uses Hold the Hex on a creature under two of her Actions.
Expect: A window titled "Extend: <the creature>" asks which Action and lists both, and the card names what it extended.
Do: When Borrowed Pace is on a creature faster than her, drag them both.
Expect: Her ruler has 1 more square of Speed, and its Speed is the same as hers.
Do: When the Strained line of Mind Needle (added to her) lowered a creature's Cover, open **Ragde (level 1)**'s roll at it.
Expect: His window shows the Cover one level lower.

### n864-squares · v0.0.864 · Difficult and burning squares under a creature
Setup: Drop **Stonebind** on **Ragde (level 1)**. In combat with an **Orc Warrior**, Earth Gate active. No window asks first in any step, and the targets stay.
Do: Cast Stonebind on the orc and press its Effect's button.
Expect: The orc's square becomes Difficult Terrain (2 rounds).
Do: Use Living Stone when a Strike would hit him and press its button.
Expect: Ragde's own square becomes Difficult Terrain.
Do: With the Fire Gate, get a Critical with Elemental Blast and press the button on its Critical row.
Expect: One square of the orc (the nearest to Ragde) becomes [HT: Turn] 2 Fi for 1 round.
Do: End the combat.
Expect: All three are removed.

### n869-heat-haze-cover · v0.0.870 · Heat Haze's smoke gives Medium cover
Setup: In a started combat, give **Ragde (level 1)** his Fire Gate (Channel Elements) and stand him between the **Orc Warrior** and an ally.
Do: Use Heat Haze's 0 AP Version from the roll dialog, and once from the Token HUD.
Expect: No Area to place and no Area button in the dialog. Heat Haze (Smoke) is on Ragde.
Do: Have the Orc Strike the ally.
Expect: The Orc's roll dialog shows Medium cover (2 Field Banes), not Low, and says that Ragde is in the way.
Do: Remove the Effect (or switch the Fire Gate off) and open the Strike again.
Expect: It is Low again.
Do: Use the 1 AP Version.
Expect: It still places its 2 Emanation.

### merge-ot-zone · v0.0.786 · Heat Shimmer places an [OT: Obscured] Zone that Sight reads
Do: With **Ragde (level 1)**, use Heat Shimmer on a square between him and a **Goblin Sneak** in bright light, then hover the placed area.
Expect: A 2 Burst Zone for 1 round whose card says "Everyone: [OT: Obscured]".
Do: Target the goblin with Ragde.
Expect: Ragde perceives it as Obscured (the reason names Heat Shimmer [OT]).
Do: Put him where the line to the goblin only touches the area's corner.
Expect: It is still Clear.

### heat-shimmer-damage · v0.0.788 · Heat Shimmer burns a creature that acts without moving
Do: When **Ragde (level 1)** places Heat Shimmer over a **Goblin Sneak**, look at the goblin's Effects.
Expect: It has Shimmering Heat while inside.
Do: On the goblin's turn, have it make a Basic Attack.
Expect: After the attack's card, a [V] 2 Fi damage card targets it (from Ragde).
Do: Have it Advance out of the area.
Expect: No damage card, and the Effect goes when it leaves.

### w949-ragde-looks · v0.0.949 · What code can't see: Heat Haze's uses and Saves
Do: When **Ragde (level 1)** uses Heat Haze's 1 AP a second time in an encounter, after its 0 AP.
Expect: The first use had no "Used this encounter" or "Used this turn" warning, the second has it.
Do: When he places it with "You too" on.
Expect: He gets his own Save on the map.
Do: When it is another creature's turn, switch the smoke off with the 0 AP.
Expect: No "not your turn" question.

### ash-acolyte · v0.0.881 · Ash Acolyte and Wolf
Do: When an **Ash Acolyte** acts, look at its ticks and its squad.
Expect: It has 3 ticks and acts in squads of 2.
Do: When an Acolyte loses a tick.
Expect: "−1 Tick" floats over it.
Do: When it uses Ember Toss.
Expect: It deals Resolve damage.
Do: When a **Wolf** uses Bite.
Expect: Once its damage lands, its Evade 1 starts by itself. The card has Prone on a Tier 3.
Do: When it uses Pounce, press "Advances".
Expect: The Wolf moves on any path.
Do: When an Acolyte is Pushed into the ravine of The Sunken Road.
Expect: Nothing automatic: the ravine is the GM's, and a Minor enemy pushed in dies.

### ash-priest · v0.0.836 · Ash Priest
Do: When the **Ash Priest** uses Word of Ash.
Expect: It deals [R] Psychic damage, and Half-Blinded (EoT) on a Tier 3.
Do: When an ally within 2 squares of it (its Sermon of Ash Aura) makes a Save.
Expect: The ally has 1 Boon on the Save.

### n890-priest · v0.0.891 · The Ash Priest: Censer Smoke and Feed the Pyre
Do: In combat, have an **Ash Priest** use Censer Smoke on a 1 Burst holding **Thaugrim (level 1)**, **Tirza (level 1)** and an **Ash Acolyte**.
Expect: Only Thaugrim and Tirza make the Save: Body, DC 14, with no attack roll. The Acolyte (Resistance Fire 2) is left out by itself.
Do: Roll the Saves.
Expect: A Tier 1 gives Dazed 1 (an AP lost) and Half-Blinded (EoT), a Tier 2 Half-Blinded (EoT). Nobody takes damage.
Do: Open the Action's sheet, Area part.
Expect: "Only a creature that has no Fire Resistance or Immunity".
Do: Have **Durnik Hearthguard (level 1)** take that Acolyte Down, and use Feed the Pyre.
Expect: It is offered. Durnik is Daunted of the priest for 1 round, with no roll.
Do: Roll with Durnik, now and on his next turn.
Expect: His Rolls take 1 Bane while he sees the priest, both times.

### n892-templar · v0.0.892 · The Ash Templar: Fire, Daunted, the shield and the burning ring
Do: In combat, have an **Ash Templar** hit **Thaugrim (level 1)** with Searing Cut.
Expect: The damage is Fire.
Do: Hit him with Brand of Dread until a Tier 3.
Expect: Thaugrim is also Daunted of the templar (EoT).
Do: Have **Tirza (level 1)** Strike an **Ash Acolyte** within 2 squares of the Templar.
Expect: The Reactions message opens with Shield the Faithful.
Do: Use Shield the Faithful.
Expect: The Templar takes the rounded-up half and the Acolyte the rest.
Do: Have the Templar use Pyre Burst with Thaugrim and the Acolyte next to it.
Expect: Its Tier 1 is [V] 12 + 4d6 Fi. Its 1 Emanation then becomes a fire Zone (2 rounds) that hits nobody on the spot.
Do: End Thaugrim's next turn in the ring, then the Acolyte's.
Expect: Thaugrim takes [V] 2 Fi, the Ashbound 0 (Resistance Fire 2).

### n899-not-one-step · v0.0.899 · The Pyre Guard: a movement that stops, burning pitch
Setup: In combat, put **Tirza (level 1)** 2 squares from a **Pyre Guard**.
Do: Advance her 4 squares past it and use Not One Step (an Interrupt, offered for the last square within 2 that she leaves), with a Spear Thrust of Tier 1 or 2.
Expect: Nothing more happens: Tirza keeps her square and the movement she has left.
Do: Do it again on later turns until the Spear Thrust lands a Tier 3.
Expect: She goes back to the square where Not One Step came. The chat says "Tirza's movement is disrupted by Not One Step: it ends here". She has no movement left (a new Advance costs AP).
Do: Have the Guard hit **Thaugrim (level 1)** with Pitch Pot until a Tier 3.
Expect: It also puts Lingering [V] 1d4 Fi (Bo/In) on him.
Do: Do that with Anoint in Ash's Ash Catches already on him.
Expect: The two Fire Lingerings shouldn't both run: note whether they do.

### n902-howl · v0.0.902 · The Wolf's Howl unnerves
Do: In combat, have a **Wolf** use Howl on **Durnik Hearthguard (level 1)** and get a Tier 1 or 2.
Expect: It only deals its damage.
Do: Use it until a Tier 3.
Expect: The card shows a Daunted chip.
Do: Click the chip, then roll with Durnik.
Expect: Durnik is Daunted (EoT) and his rolls take 1 Bane while he sees the Wolf.

### n1032-swap-empty · v0.1.23 · Swapping with an empty place
Setup: A started fight with 2 of the players' creatures against 4 enemies; one of the two acts first and has used no Action.
Do: Press Swap on the acting creature.
Expect: A window lists the ally, who "acts now", and each empty place with who acts just before it.
Do: Pick an empty place.
Expect: The next creature in the order acts now. The first one has 1 AP less, is Frozen, and takes its turn at the new place in this round, once.

### n935-guitar · v0.1.56 · Recorded sounds on the rolls
Setup: As the GM, with a second client open: on both, 2d12 Settings, Me, Sound, set Players' roll sounds and Enemies' roll sounds to Guitar and save. Turn on the roll animation.
Do: Attack an **Orc Warrior** with **Aveline (level 1)** a few times and roll the damage.
Expect: Both clients hear a guitar note on each number and a riff on the result. The tally stays until the riff fades, and the riff isn't cut off.
Do: Have the orc attack her.
Expect: Its notes and riff are a darker set.
Do: Turn the roll animation off and attack again.
Expect: Only the result plays, after the 3D dice stop.
Do: On the second client, turn off Hit and collision sounds, then attack again.
Expect: The second client is silent.
Do: On the GM's client only, set Players' roll sounds back to Steel and leather. Turn the second client's Hit and collision sounds on again, then attack.
Expect: The GM hears the old sounds and the second client the guitar.
Do: On the GM's client, set Players' roll sounds to Arcade and Enemies' roll sounds to Town drums. Attack, then have the orc attack.
Expect: The GM hears Arcade for Aveline and Town drums for the orc.

### n916-typed-card · v0.0.917 · A typed message with buttons is a card
Setup: As the GM, with **Aveline (level 1)**, **Orc Warrior** and **Goblin Sneak** on the map, and a player connected if you can.
Do: Type in chat: "Collapsing ceiling", a new line (Shift+Enter), "Each creature takes @Damage[2d6 Bl|to:targets], then is @Condition[pressed|value:1|to:targets]."
Expect: A card with a gold left edge and no Foundry box around it. "Collapsing ceiling" is its title and the buttons are in the sentence. Your name, the time and the trash bin are in its top line.
Do: Click the Pressed icon with nobody targeted.
Expect: "no target" shows at the foot.
Do: Click it with the Orc and the Goblin targeted, then again on Aveline (a connected player clicks one too).
Expect: The button gets a tick, and the foot lists Orc Warrior, Goblin Sneak and Aveline, on every screen.
Do: Look at the card in Light.
Expect: It reads as well.
Do: Click the trash bin.
Expect: The card is deleted.
Do: Type a message with no button.
Expect: It looks as Foundry draws it.

### batch-b-motion-perf · v0.0.773 · Smooth pan with Reactions/Conditions/Light overlay & unified Reaction chime
Setup: Put 3 conditions on **Orc Warrior** (with Condition discs on), turn on the Light levels overlay, and trigger **Shield of Faith** on **Aveline (level 1)** so the Reaction arrow is live.
Do: Listen as the Reaction triggers.
Expect: The bronze Reaction chime plays.
Do: Pan the canvas and hover tokens.
Expect: It stays smooth, without the Reaction arrows flickering or the Light levels stuttering.
Do: Zoom.
Expect: The Reaction pin rescales cleanly.
Do: Turn "Hit and collision sounds" off and trigger a Reaction.
Expect: No chime.

### w949-gm-looks · v0.0.949 · What code can't see: Hide, Goblin Shriek and the log's JSON
Do: When a **Goblin Sneak** Hides, or its ally goes Down.
Expect: The Hidden marks are on the right creatures, and Goblin Shriek is offered only with Line of Effect.
Do: After a fight, press JSON in the Encounter Log, then Copy.
Expect: JSON shows the text in the window and Copy copies it, with the map in it and no console error.

### n1031-check-player · v0.1.21 · A player's Dying Check and the end of the turn
Setup: A player connected with **Aveline (level 1)**, Dying, in a fight with an **Orc Warrior**. Dice So Nice on, if you use it.
Do: End Aveline's turn, and the player rolls the Check.
Expect: The orc's turn begins at once. When the Check is over, Aveline's EoT effects end and her AP come back, once.
Do: Aveline is Down and Unconscious, not Dying. Let 1 hour pass.
Expect: Nobody is asked anything. Aveline gets up with 1 Health left, in her Grit.

### n1030-init-player · v0.1.12 · The players' Initiative window
Setup: A player connected with **Aveline (level 1)**, and an encounter with her and two **Goblin Sneak**, one hidden.
Do: The GM opens Initiative and the player looks at their window.
Expect: It has one big Roll button and the party. "In sight" leaves out the hidden goblin and doesn't say who has rolled.
Do: The player presses Body, one of the four Attributes over Roll (v0.1.30).
Expect: The Check reads Body, and so does the GM's row. A Check that the GM asked of her alone holds: no pick.
Do: The player presses Roll.
Expect: Their result replaces the button, and the GM's row for Aveline shows it.

### chain-save · v0.0.785 · A Save chain: one list, one Save at a time, in order
Setup: A fight with **Aveline**, **Durgan**, **Sylwen** and **Kaela** in it (Kaela's player logged out). On the **Ogre Chieftain** make a test Action (Traits Chain, Save, Power; a Body Save; Tier 1 2d6, Tier 2 1d6; the Chain field `["roll:critical"]`).
Do: Target the four and use it.
Expect: One head "Body Save · DC 13 · Chain 4 creatures", the Tier lines, "The chain stops on a Critical.", then one row a creature (no second "Chain" head, nobody twice), with one line between blocks. "4 Saves, top first" and one Begin, no Roll all.
Do: Reorder them on its card and click Begin.
Expect: The head says "Chain 2 of 4" while it runs. Each player gets its own Save window in the chosen order; the GM gets Kaela's.
Do: Look at the rows while it runs.
Expect: Only the row now has Roll ("X makes their Save."), and the waiting rows are dimmed.
Do: Roll each Save.
Expect: A rolled row shows its Tier and total. Each Tier's damage is rolled once and applies itself: the row has its tick, = and Undo.

### chain-save-crit · v0.0.785 · A Critical Save stops it, then the card folds
Do: When the **Ogre Chieftain** uses the test Save chain from the test chain-save on **Aveline**, **Durgan** and **Sylwen**, set the DC to 1 in Durgan's Save window (a total 20 over it is a Critical).
Expect: The head says "Chain stopped at 2". Durgan's row has the gold Critical pill and "Stops", Sylwen's is dimmed "Not reached". The last line reads "The chain stops: Durgan's Save is a Tier 3, a Critical."
Do: Press Damage (it applies itself).
Expect: The card folds to its head and the chips of those who rolled (Durgan's a Critical), as a finished Save card.
Do: Open the Encounter Log.
Expect: It says "stopped at Durgan".

### chain-order · v0.0.783 · The order: drag, arrows, remove, target again
Setup: **Tobin**'s chain card with several targets, with Tobin's player connected. Do every step as Tobin's player, then again as the GM. The numbers follow each change, for everyone.
Do: Drag the **Ogre Chieftain** to the top, then move it down one with its arrow.
Expect: The order changes for everyone each time.
Do: Remove the **Orc Warrior** with its cross.
Expect: Its row is gone for everyone.
Do: Target the Orc Warrior again beside the others (Shift+T) and click the crosshairs.
Expect: It comes back last.
Do: Look at the card as a player who doesn't own Tobin.
Expect: No handles, arrows, crosses or Begin, only "Tobin sets the order, then the GM begins."

### chain-begin · v0.0.783 · Begin: one window a creature, in order
Setup: Give the **Orc Warrior** an Effect "rolls against them, 1 Bane, only Tumble" (action:name:tumble). **Tobin**'s card, with his player logged in.
Do: As the player, pick Appeal (their card has no Begin). As the GM, click Begin: Appeal.
Expect: One window at a time on the player's screen, "(link 1 of 3)" then "(link 2 of 3)", each against that creature's Appeal DC. Begin can't be clicked twice, and the order can't change any more.
Do: Open each window's Banes.
Expect: The Orc Warrior's has its 1 Bane, the others don't.
Do: Roll each window.
Expect: Each roll posts its card, and the chain card moves under it with the row's Tier and "total vs DC".

### n832-undo-shared · v0.0.832 · Undo is shared: the GM and the owner undo a creature's last move
Setup: A player logged in as **Sylwen (level 1)** (or a second browser), on her turn. Every undo must put her back where that drag started and give back its squares and AP, on both screens (her bar may take a moment on the player's screen).
Do: Have the player drag her 3 squares. As the GM, select her token and press Ctrl+Z.
Expect: The drag is undone on both screens.
Do: Have the player drag her again, reload the GM's page (F5), then press Ctrl+Z as the GM.
Expect: The undo after the reload still works.
Do: Have the player drag and press Ctrl+Z right after dropping.
Expect: It undoes the drag just made.
Do: Have a player who doesn't own her try to undo her move.
Expect: They can't.

### dsn-effects-wait · v0.0.756 · Blood Bloom with Dice So Nice (was also fx-save-vulnerable)
Setup: Dice So Nice on (it starts off: its settings, "Enable 3D dice"). A Vulnerable target if there is one.
Do: When **Kaela (level 1)** uses Blood Bloom.
Expect: No dice roll on use. A Vulnerable target's "Their Saves" reads "Vulnerable ▼N" once.
Do: Roll the target's Save.
Expect: Only the Save's dice roll. The Save card's sum reads "Vulnerable ▼N" once.
Do: Press the card's Damage button.
Expect: Only now do the damage dice roll.
Do: Have **Tirza (level 1)** use Hexing Stare on a creature and roll its Save to a Tier 1.
Expect: Riled appears on it only after the Save's dice have landed.

### fx10-players · v0.1.3 · What a player's screen asks the GM's to do
Setup: Drop **Swing and a Miss** (Features compendium) on an **Orc Warrior** and switch its Escalation on in its sheet. Drop **Cinder Stride** on **Kaela (level 1)**. One player has **Thaugrim (level 1)**, another has Kaela.
Do: Attack the orc with Thaugrim, from the player's screen, until a Tier 1.
Expect: The orc's Escalation goes up by 1, once in the fight, and Thaugrim takes [R] 1dE Ps.
Do: Use Cinder Stride from the other player's screen.
Expect: The Trail is on the map for everyone.

### v150-by-hand · v0.1.50 · AP, movement and Reactions by hand
Setup: **Aveline (level 1)** and an **Orc Warrior** in a fight, on the Orc's turn.
Do: Switch AP off, then use an Action and a Reaction.
Expect: Nothing is taken and nothing is asked. The + and the − still work.
Do: Switch Movement off and drag past an enemy, twice the Speed.
Expect: The token goes; no AP and no squares are spent. An Evade's squares are still counted.
Do: Switch Offer Reactions off, then set off Push Through.
Expect: Nobody is offered a Reaction.

### v152-conditions-states · v0.1.52 · Conditions, Bloodied and Down by hand
Setup: **Aveline (level 1)** and two **Orc Warriors** in a fight.
Do: Switch Conditions and Effects off, then hit both orcs with a Pressed 2, roll a Save, run a chain, use an Action with no roll.
Expect: Nothing lands. Each waits on the card with its creature's name; a click gives it once, as it would have landed. A new target drops the old one's.
Do: Switch Bloodied, Strained and Down off, then deal damage past Vigor and past the Health Pool.
Expect: The orc is neither Bloodied nor Down.
Do: Set Bloodied, then Dead, by hand.
Expect: The sheet, the bars and the rules follow. Unconscious with health left is asleep, not Down.

### v154-turns-areas · v0.1.54 · Boons, turns, Escalation and areas by hand
Setup: **Aveline (level 1)**, **Kaela (level 1)** and an **Orc Warrior** in a fight.
Do: Switch Boons and Banes off and open a roll window.
Expect: No line starts ticked. A roll that skips the window opens it when a line waits for its tick.
Do: Switch Turn start and end off; end the turn of a creature with Lingering and Pressed 2.
Expect: Both wait on its End of Turn card. A click deals the damage, another ends Pressed.
Do: Switch Escalation off and start a round.
Expect: One line asks. Clicked twice, it raises everyone by 1, once.
Do: Switch Auras and Zones off and walk into a Zone, then out.
Expect: One line names the creature. The click gives the Effect, and it stays after leaving. Switched on again, it goes.

### first-sign-in · v0.1.52 · The first sign in window
Setup: Any world, loaded with this version as the GM.
Do: Load the world.
Expect: The window opens by itself about 2 seconds after the world is ready, after any question about updating the sheets. The three loops play. The level picked fits your present settings.
Do: Switch AP off, then Movement off.
Expect: The example at the right changes to that switch, on its Off side. "2 changed" shows above the list.
Do: Press Next, pick Classic, then play each sound.
Expect: The whole interface turns Classic at once, before anything is saved. Each of the 12 Play buttons sends a sound out; at Foundry's Interface volume 0 the chime is silent too.
Do: Press Finish and load the world again.
Expect: It doesn't open. 2d12 Settings shows what you picked.
Do: In a fight, use an Action, then drag a token through an enemy's space.
Expect: The Action takes no AP. The drag goes through and spends nothing (v150-by-hand).

### conditions-by-hand · v0.1.52 · Conditions, Bloodied and Down by hand, in the chat and the HUD
Setup: **Aveline (level 1)** with 10 Longsword Mastery and an **Orc Warrior** in a fight. In 2d12 Settings, switch off "Conditions and Effects" and "Bloodied, Strained and Down".
Do: Hit the Orc Warrior with Thwart Cut's Tier 2 and apply the damage.
Expect: The orc has no Pressed. Under the card: "Orc Warrior: Pressed 2".
Do: Click that "Pressed 2" twice.
Expect: The orc is Pressed 2, once. The line shows a check.
Do: Deal the orc damage past its Vigor, then past its whole Health Pool, as much Lethal as Nonlethal, then 2 more Lethal.
Expect: No Bloodied, no skull, no Down window (with the switch on, this damage asks the GM).
Do: Set Bloodied from the token's palette.
Expect: The token and the HUD say Bloodied, and so does the sheet, under Conditions.
Do: Switch "Bloodied, Strained and Down" on again.
Expect: The orc is Down from the damage it has: the sheet's Down box, the HUD and the token say Dead.

### turns-by-hand · v0.1.54 · Turns, Escalation and areas by hand, in the chat
Setup: **Kaela (level 1)**, **Tobin (level 1)**, **Durgan (level 2)** and an **Orc Warrior** in a fight, in round 1. In 2d12 Settings, switch off "Boons and Banes", "Turn start and end", "Escalation" and "Auras and Zones".
Do: Give Kaela Lingering and Pressed 2 until the end of her turn, then end her turn.
Expect: Her End of Turn card has one line, "Kaela:", with "Lingering" and "Pressed 2 ends" to click. Nothing has happened yet. Each click does its part, once, and shows a check.
Do: Go to round 2 and click the line twice.
Expect: "Round 2: Escalation +1". Everyone rises by 1, once.
Do: Use Durgan's Hearthward, then walk Kaela in and out.
Expect: One line names her. The click gives the Effect, and it stays when she leaves.
Do: Attack the orc with Tobin, Durgan on its other side.
Expect: Flanking is in the roll window, not ticked.

### npc-down-word · v0.1.86 · An NPC at 0 says Dead or Unconscious, never Dying
Setup: Three **Orc Warriors** and **Aveline (level 1)** in a fight. "Bloodied, Strained and Down" is on.
Do: Kill the first with Vigor damage, heal it, then kill it with Resolve damage.
Expect: The HUD, the sheet and the token say Dead both times.
Do: Fill the second one's Health Pool with as much Lethal as Nonlethal damage.
Expect: One window asks. Until it is answered all three say "Dead or Unconscious", then what the GM chose.
Do: Switch "Bloodied, Strained and Down" off, fill the third one's Health Pool, then switch it on.
Expect: It is Dead, on its token and in the turns too. One that sleeps with health left stays as it was. Nothing is asked, marked or posted for a creature that isn't on the map.

### grit-bars · v0.1.75 · The bars on the map, the HUD and the sheet
Setup: **Durgan (level 1)**, a **Goblin Sneak**, an **Orc Warrior** and an **Ash Priest** on a map, in a fight.
Do: Look at the tokens, the HUD and a sheet, in Modern and then in Classic.
Expect: On the token: red and blue bars over a green one, inside its lower edge, with a bronze line between red and blue and no symbols. In the HUD and on the sheet: numbers and no names, the heart and the anvil at the left, the brain at the right.
Do: Deal the orc 10 Vigor damage from its Token HUD (type -10 in the red box).
Expect: The red part shrinks from right to left with a pale trail. The Turn order and the HUD follow. Nothing jumps.
Do: Deal it 15 more Vigor damage.
Expect: On the token the red side is empty. In the HUD the bar cracks and the heart breaks; Grit turns brighter and goes down to 12. The ribbon says Bloodied.
Do: Hold Shift and click the red box on the orc's sheet with the right button, three times.
Expect: Violet stripes grow over Grit's line from the right, on the token too. You still see how much Grit is left.
Do: Give Durgan three conditions, place him alone and select him. Then put him on the square at the orc's right and select nothing.
Expect: Selected, his discs are over the orange frame and the bars. Beside the orc, no disc covers the orc's picture.
Do: Open Durgan's sheet, pop it out, click the red bar beside its number, then right-click it. Right-click Grit.
Expect: The same bars in the new window. A click heals 1, a right-click deals 1. Nothing happens on Grit.

### grit-disc-order · v0.1.86 · A disc never covers the creature beside it
Setup: **Durgan (level 1)** with three conditions and an **Orc Warrior**, nothing selected.
Do: Put Durgan on the square at the orc's right: placed on the map before the orc, then after it, then both made by a macro.
Expect: Each time his discs that lie on the orc's square are under its picture, and still over the map.
Do: Raise Durgan 5 squares, then the orc in his place.
Expect: The same: no disc covers the orc's picture.
Do: Move Durgan away from the orc.
Expect: All his discs are over the bars again.

### breaking-point · v0.1.58 · The first time Bloodied or Strained
Setup: **Durgan (level 1)** and an **Orc Warrior** in a fight.
Do: Hit Durgan with an attack that takes his Vigor to 0.
Expect: One line says this is a Breaking Point and offers Prone. Clicked twice, he is Prone, once. The heart on his sheet breaks.
Do: Heal him to full and take his Vigor to 0 again.
Expect: No second line in this fight. The heart stayed broken while his Vigor was full.
Do: Heal him to full and end the encounter.
Expect: The heart is whole again, on a sheet that stayed open.

### grit-heal · v0.1.76 · Healing
Do: Spend two Rally Points of **Aveline (level 1)** and open her sheet, in Modern and then in Classic.
Expect: Her Rally Points are green coins with a plus, a spent one is an empty place, and the line doesn't break in two.
Do: With **Durgan (level 1)** Bloodied and missing Grit and Resolve, use Steel Yourself for 1 AP and press Rally on its card.
Expect: The window shows Grit filling first, then Vigor and Resolve with "Change the split". The chat says how much went to each. The coin about to be spent has a bronze edge.
Do: The same with his Resolve whole.
Expect: Grit, then Vigor. There is nothing to split, so "Change the split" isn't there.

### core-ui-modern · v0.1.74 · Foundry's interface in Modern: the colors
Setup: Look on Modern, Foundry's color schemes on Dark. The code reads the colors that the system gives Foundry; the live runner reads what V14 draws.
Do: Look at the scene controls, the players, the hotbar and the sidebar's tabs.
Expect: Dark warm panels. A control that is on is solid bronze with a light icon, told apart from the others while the bars are faded by half. No blue-black, purple or orange.
Do: Look at the chat's plain messages, a whisper and a roll.
Expect: They have the ground of the system's own cards. The name, the time and the result read at 4.5 to 1.
Do: Look at Configure Settings, a journal page and Configure Scene.
Expect: The head has a bronze line. Fields, labels, hints and tabs read at 4.5 to 1. A tick box is seen at 3 to 1, ticked (bronze) or empty; a disabled one is fainter. Only Save is given the bronze fill.

### core-ui-classic · v0.1.69 · Foundry's interface in Classic: the colors
Setup: Look on Classic, Foundry's color schemes on Dark.
Do: Look at the bars, then at one of Foundry's windows.
Expect: A control that is on is lit bronze. The window's head is the sheet's leather, its frame the bronze rim. Every word reads at 4.5 to 1, an icon at 3 to 1. No blue-black, purple or orange.
Do: Right-click an actor in the sidebar and hover an entry.
Expect: The menu has the same rim. The entry under the mouse has another ground and lighter words.
Do: Look at the players' box and at the writing tools over the chat's message box.
Expect: The box has a bronze edge. The tools are a brown strap, lit from above.

### core-ui-switch · v0.1.60 · Foundry's interface on Light, and the switch: the colors and the classes
Do: Set both of Foundry's color schemes to Light, in both looks.
Expect: Every panel has a light ground with dark words that read at 4.5 to 1, an icon at 3 to 1. In Modern a tick box is seen at 3 to 1, ticked or empty. No blue, purple or orange.
Do: With messages in the chat and a window popped out, switch "Style Foundry's interface" off, then on.
Expect: This page and the popped out window lose the style at once. The messages drawn before get Foundry's own scheme back. On again, all of it returns.
