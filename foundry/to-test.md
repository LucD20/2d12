# To test in Foundry: the running list

The one list of what Lucas tries in Foundry (since v0.0.425; it replaced the per-version "TO TEST" sections of foundry-backlog.md, which stay as
history). **Foundry shows it:** turn on the world setting **Test checklist** (GM): a bar shows one test at a time (Shift+K shows or hides it),
Pass / Fail / Skip; a Fail asks what happened and keeps the console's errors; the bar's List has every test and **Copy report** (paste it to
Claude). The answers are saved in the world.

**How Claude keeps it** (`foundry/twod12/tools/build-checklist.mjs` builds `foundry/twod12/checklist.json` from this file; t268 fails when they
differ):
- `## Group` = where you meet it in play. `### id · vX · Title`, then `Do:` and `Expect:` (a field can go on over several lines), and `Rev: N`
  when a test's text is rewritten so that it must be tried again (its old answer no longer counts).
- A new version adds its tests here (in the group where they are met), rewrites a test it changes (Rev + 1) and deletes a test it replaces.
- A test Lucas reports as passed is deleted from here in the next version (the report's PASS line); a failed one stays until its fix (Rev + 1).
- Only what the automated tests can't see: how it looks, how it feels, Foundry itself. v0.0.387 to v0.0.406 are not here: Lucas tested them at
  the merge ("All works except momentum").
- **Each test's Do names the creature to test it with** (Lucas, 2026-11-18: "When asking for an action on the checklist, write which PC has it").
- The names: the compendium's PCs Aveline (Paladin, Smite), Durgan (Paladin, Lay On Hands), Sylwen (Archer, Quick Shots), Kaela (Sorcerer, Fire Bloodline, since v0.0.604;
  she was the Strafe Archer), Tobin (Scoundrel, Get Under Its Skin and Heckle, since v0.0.678); the NPCs Goblin Sneak, Orc Warrior, Grave Wisp, Ogre Chieftain.

## The Test checklist

## The map

## Characters and sheets

### folk-gold · v0.0.733 · Stone Blood is offered on a melee Strike's damage, and reads its Trigger
Do: In a combat, an **Orc Warrior** hits **Durgan (level 1)** with its Hamstringing Axe (melee Strike) that damages him; then its Barbed Javelin (ranged) damages him.
Expect: The axe's damage offers Durgan Stone Blood in the HUD's Situational tab, whose sentence reads "A [Melee, Strike] Action damages you" (not "Durgan takes 5 damage from Orc Warrior"); used, its Guard 6 chip gives him Guard 6. The Javelin doesn't offer it.
Rev: 4

## Hiding

## The HUD

## Starting a combat

## The roll dialog

### fx-engine-load · v0.0.746 · The fact engine loads and changes nothing
Do: Load the world on v0.0.746 and open the console (F12); open **Kaela**'s roll dialog for a Strike at the **Goblin Sneak** while she has Take Aim.
Expect: No error in the console; the dialog's chips are as on v0.0.745 (Take Aim's Boon counts). Nothing reads the new engine yet.

### fx-save-prone · v0.0.747 · Prone gives a Field Boon on a Save against a Ranged Save Action
Do: Make **Tobin** Prone; **Kaela** uses Blood Bloom on him. Look at the Save card's row for Tobin and at his Save in the roll dialog.
Expect: Tobin's Save has 1 Field Boon from Prone ("Prone (1 Field Boon)"); no Bane. Before v0.0.747 Prone gave nothing on a Save.

### fx-save-vulnerable · v0.0.747 · Vulnerable's Banes on a Save come from its rule
Do: Give **Tobin** Vulnerable 2; **Kaela** uses Blood Bloom on him.
Expect: Tobin's Save has 2 Banes from Vulnerable 2, as before; with Vulnerable 1 and Vulnerable 3 on him, only the 3 counts.

### fx-two-targets · v0.0.747 · A rule aimed at one creature goes on that target's line only
Do: **Tobin** uses Feint on the **Goblin Sneak** (Tier 2: Feint (Boon)), then opens a Strike's roll dialog at the Goblin Sneak and the **Orc Warrior** together; then at the Orc Warrior alone. Then a **Goblin Sneak** that Hid at Tier 3 is the target of **Sylwen**'s Quick Shots with another creature.
Expect: Feint's Boon shows once, named "(Goblin Sneak)", on the Goblin's line; at the Orc alone it shows greyed (n/a) with "only against" and its creature. Hide (Tier 3)'s Bane shows on the Goblin Sneak's line only, once.

### fx-cornered-chip · v0.0.747 · Cornered's Boon is on its Shove; other rolls show it n/a
Do: Make an **Orc Warrior** Bloodied; open its Shove's roll dialog, then a Strike's.
Expect: The Shove has Cornered's 1 Boon (one chip, not two); the Strike shows Cornered greyed with "only their Shove".

### fx-block-mode · v0.0.747 · A drag under Daunted and a blocked Action still work
Do: Give **Tobin** Daunted and drag a creature (or try the Action Daunted stops); then give him a Staggered that blocks an Action trait and try that Action.
Expect: Each is blocked or allowed as on v0.0.746, with the same message; no console error.

### fx-use-time · v0.0.747 · A use takes no longer
Do: **Kaela** uses a Strike at three targets while she has several Effects (Take Aim, a Fireblood stack) and they have Conditions.
Expect: The roll dialog opens as fast as before (no visible pause); its chips are as on v0.0.746 but for the n/a ones.

### gate-words · v0.0.740 · Shifting Aim opens after a move, from the facts
Do: In a combat, on her turn, **Sylwen (level 1)** opens a ranged Strike's roll dialog before moving; then moves one square and opens it again; then makes the Strike and opens another ranged Strike's dialog.
Expect: Before moving and after the Strike, no Shifting Aim chip. After moving, the 1 Field Boon chip as before, once (not twice); her sheet's Actions tab may now show a green Shifting Aim chip on her ranged Strikes while it applies. No console error.

### gate-when · v0.0.740 · A gate's "Also" row: Target has Prone
Do: On **Tobin (level 1)**, the GM gives him an Effect with a Boon on rolls (any applied Effect with an "On matching Rolls" Boon), opens it, and in "When it works" clicks "+ A condition": Target · has · Prone. Tobin then targets a Prone **Goblin Sneak** and opens a Strike's roll dialog; then targets an **Orc Warrior** that isn't Prone.
Expect: The rule's summary reads "target has Prone" and its hover card "against a target with Prone". Against the Prone Goblin Sneak the Boon is in the dialog; against the Orc Warrior it isn't (its "Doesn't apply" line says "the target doesn't have Prone"). Changing the row to "doesn't have" swaps the two.

### steady-draw-tiers · v0.0.737 · Steady Draw's chip pays on its Spend tiers
Do: In a combat, **Sylwen (level 1)** makes a Basic Attack against an **Orc Warrior** with the roll dialog's Steady Draw chip (1 AP: 2dE more) on, once getting a Tier 1 and once a Tier 2 or 3 (two encounters, or reset it).
Expect: The chip reads "on a Tier 2 or 3" as before. On a Tier 1 no AP is spent and no dE is added; on a Tier 2 or 3 she pays 1 AP and the damage gets 2dE more, once an encounter.

### no-narration · v0.0.732 · Only the card, no restating line
Do: **Tobin (level 1)** uses Release on his Dirk, then Regrip (from the sheet and from the HUD), and stows a weapon. **Sylwen (level 1)** reloads, and throws a Dirk if she has one.
Expect: Each does what it does with no chat line saying so (no "Release (0 AP): ...", "Regrip ...", "stows ...", "reloads ...", "is thrown and lands ..."). A skipped Action still posts its "skips" line.

## Conditions and their Tiers

### sparse-conditions · v0.0.738 · Conditions from the sparse packs work as before
Do: In a new world, in a combat, give an **Orc Warrior** Prone, Immobilized and Daunted from the token HUD (Daunted with **Durgan (level 1)** as its origin), and hover each; then **Durgan (level 1)** uses Raise Shield; open the **Grave Wisp**'s sheet and **Kaela (level 1)**'s Fireblood.
Expect: Each Condition does what it did in v0.0.737: Prone's Banes and Boons on melee and ranged rolls, Immobilized can't be moved, Daunted names Durgan; the hover texts read the same; Raise Shield's Guard and its end. The sheets' rules show as before. No console error.

### formula-numbers · v0.0.739 · Formulas give the same numbers through the one resolver
Do: In a combat, give an **Orc Warrior** Hindered and Slowed 2 from the token HUD and start its turn; **Durgan (level 1)** uses Charge (its distance reads speed+2*has(Battering Charge)); **Kaela (level 1)** applies Cinder Mantle to herself.
Expect: The Orc's Speed is halved, rounded down, and it regains 2 fewer AP; Durgan's Charge moves his Speed + 0 (no Battering Charge), at least 3; Kaela gains Guard 2 + her Power Modifier and Fire Resistance of the same, its sentence "the origin's Power Modifier". No console error.

### formula-rally · v0.0.739 · A per-creature heal reads Rally Points
Do: Drag Miraculous Recovery onto **Aveline (level 1)**, target **Durgan (level 1)** and use it; press its Heal chip.
Expect: Durgan's heal window offers twice his Rally Point heal (rp*2), as before v0.0.739. No console error.

### blinded-terrain · v0.0.741 · Blinded and Squeezing make every square Difficult, read from their rules
Do: In a combat, give the **Grave Wisp** Blinded from the token HUD and drag it a few squares in bright light; then give **Durgan (level 1)** Squeezing and drag him; then make a Check for Durgan.
Expect: Every square costs the Wisp double (as Darkness); Durgan's squares cost double too, and his Check is Doomed with "Squeezing" named as the reason, as before v0.0.741.

### quickened-text · v0.0.743 · Quickened's text has no one-turn default
Do: In a combat, give **Aveline (level 1)** Quickened 1 from the token HUD and open the Condition's card from her token.
Expect: Its text ends with "A card that makes you Quickened always says how long it lasts." and no longer says a card's Quickened lasts one turn.

### slowed-quickened · v0.0.741 · Slowed and Quickened are read from their AP rules
Do: In a combat, give an **Orc Warrior** Slowed 2 and **Aveline (level 1)** Quickened 1 from the token HUD; end the Orc's turn, then start Aveline's.
Expect: The Orc regains 2 AP (4 - 2) and its Slowed ends after it has cost; Aveline starts her turn with 5 AP. Same as v0.0.740.

### prone-immobilized · v0.0.741 · Prone, Immobilized and Leaning are read from their core rules
Do: Give a **Goblin Sneak** Prone and try Evade; give the **Ogre Chieftain** Immobilized and drag it in a combat; give **Sylwen (level 1)** Leaning at a wall corner and target the Goblin.
Expect: The Goblin can't Evade ("is Prone and can't Evade"); the Ogre can't be dragged ("is Immobilized and can't move: Break Free first"), and Break Free shows in its Situational tab; Sylwen's cover is counted from her corner. Same as v0.0.740.

### context-tier · v0.0.742 · An applied Effect keeps the Action and Tier that gave it
Do: In a combat, **Tobin (level 1)** targets an **Orc Warrior** and uses Feint until he gets a Tier 3; hover the Feint (Boon) in his Effect dock; then he Strikes the Orc.
Expect: The dock card's From line reads "Yourself · Feint, Tier 3"; its value is 2 and his Strike against the Orc has 2 Boons, as before v0.0.742. No console error.

### context-damage · v0.0.742 · Effects from a damage card and a Zone keep their Action
Do: An **Orc Warrior** hits **Durgan (level 1)** with Brutal Swing for a Tier that knocks him Prone; then **Kaela (level 1)** places Burning Ground on an **Orc Warrior**; hover each Effect in the dock.
Expect: Durgan's Prone works as before; each Effect's From line names its Action (with the Tier when the card had one). No console error.

## Movement

## Reactions and Judge

### d7-drop-ally · v0.0.745 · Decision 7: is Drop & Absorb offered when an ally is hit?
Do: In a combat, **Kaela (level 1)** (Drop & Absorb) stands beside **Aveline (level 1)**; an **Orc Warrior** hits Aveline with a [Strike] for Vigor damage.
Expect: Today's behavior, recorded for the redesign's stage 7: say in the report whether Drop & Absorb is offered to Kaela (the code says yes; the card says only for her own damage). Pass = offered, Fail = not offered.

### d7-drop-prone · v0.0.745 · Decision 7: is Drop & Absorb offered while Kaela is Prone?
Do: In a combat, make **Kaela (level 1)** Prone (token HUD); an **Orc Warrior** hits her with a [Strike] for Vigor damage.
Expect: Today's behavior, recorded for stage 7: say whether Drop & Absorb is offered to her (the code doesn't test Prone; the card says "while you aren't Prone"). Pass = offered, Fail = not offered.

### d7-shield-wall · v0.0.745 · Decision 7: is Shield Wall offered with no shield raised?
Do: In a combat, give **Aveline (level 1)** the Action Shield Wall (compendium Actions), with no Raised Shield on her; an **Orc Warrior** Strikes **Durgan (level 1)** beside her.
Expect: Today's behavior, recorded for stage 7: say whether Shield Wall is offered to Aveline (the code doesn't test the shield; the card says "while your shield is raised"). Pass = offered, Fail = not offered.

### light-step · v0.0.734 · Light Step is an Effect until the end of the turn
Do: In a combat, set **Sylwen (level 1)**'s token Hostile. Before using anything, move her through Difficult Terrain and within reach of **Durgan (level 1)**. Next turn, use her Light Step, then move the same way. End her turn.
Expect: Before: Difficult Terrain costs double and Durgan is offered Rebuke. After Light Step: the Effect Light Step is on her (its hover names what it does), Difficult Terrain costs normal, Rebuke shows as blocked "Light Step: triggers no Reactions". At the end of her turn the Effect is gone.

### never-twice · v0.0.736 · Never the Same Way Twice ends once its Action is over
Do: Set **Kaela (level 1)**'s token Hostile, within 5 squares of **Tobin (level 1)** and near **Durgan (level 1)**. Use her Never the Same Way Twice, then Blood Bloom on Tobin and Durgan (roll their Saves, apply the damage). Then Advance near Durgan.
Expect: Heckle and the Reactions to Blood Bloom's Saves and damage show blocked "Never the Same Way Twice: triggers no Reactions". The Effect is gone when she starts the Advance (no hand end), and that Advance offers Rebuke.
Rev: 2
### rooted-line · v0.0.736 · Rooted Line is offered when an ally within Reach would be pushed
Do: Drag Rooted Line (Actions, Folk) onto **Durgan (level 1)**, with **Aveline (level 1)** adjacent. In combat, an **Orc Warrior** uses Shove (Basic Actions) on Aveline. Repeat with Durgan himself pushed, and with Aveline 2 squares away.
Expect: Before the push squares are chosen, Durgan is asked for Rooted Line. Used, Durgan and Aveline both get the Effect Rooted Line (+2 Steadiness, 1 round) and the push is 2 shorter. Durgan pushed: offered too. Aveline 2 squares away: not offered. Before any push, no Steadiness bonus.
Rev: 2
### unbound-mind · v0.0.736 · Unbound Mind is offered before a Save against a [Magical] Action
Do: Drag Unbound Mind (Actions, Folk) onto **Sylwen (level 1)**. In combat, **Kaela (level 1)** uses Blood Bloom on her; click Sylwen's Save on the card (once as her player, once with the GM's Roll all). Then a Save from a non-[Magical] Action.
Expect: The Reaction prompt comes before the roll dialog; used, the dialog shows the Save Favored from Unbound Mind, and the Effect is gone after the roll. The non-[Magical] Save offers nothing and rolls at once.
Rev: 2
### stone-sense · v0.0.734 · Stone-Sense's Tremorsense needs the same ground
Do: Drag Stone-Sense (Features, Folk) onto **Durgan (level 1)**. Put a Hidden **Goblin Sneak** within 4 squares on his ground, then on a raised level (or behind a thick wall).
Expect: On his ground, Durgan perceives the Goblin as Obscured (the ground look); raised or behind the wall, he doesn't. Its hover reads "Has Lesser Tremorsense (4 sq.): perceives creatures as Obscured (same ground)".

### dying-flare-save · v0.0.715 · Dying Flare's Save card updates after rolling and dealing damage
Do: With **Tobin (level 1)** and **Durgan (level 1)** adjacent to a **Grave Wisp**, kill the Grave Wisp so **Dying Flare** triggers; roll Tobin's Save and click Damage while Durgan rolls.
Expect: Each rolled target updates to its Tier result and never reverts to "Roll" after Damage is posted.

## Areas, light and Cover

### burning-ground-merge · v0.0.744 · Burning Ground is one Effect; only the 3 AP cast is Difficult Terrain
Do: In a combat on a square grid, **Kaela (level 1)** casts Burning Ground with 2 AP near an **Orc Warrior**; on her next turn she casts it again with 3 AP; move the Orc through each and hover the area.
Expect: Both areas are labelled Burning Ground (no "(3 AP)"); the 2 AP one isn't Difficult Terrain, the 3 AP one is (movement costs double, its hover card says so); fire damage as before ([V] 2 + 1d6! Fi, [HT: Entering, Turn]), 2 rounds, and the recast ends the 2 AP area. No console error.

## Ending an encounter and resting

### mastery-player · v0.0.702 · A player picks their own Mastery
Do: With a player logged in as **Sylwen (level 1)**, win a Normal or harder encounter where she used both the Recurve Bow and the Dirk.
Expect: The pick of which weapon gets +1 Mastery opens on the player's screen, not the GM's.

## The Encounter Log

## Windows

### probe-p · v0.0.745 · Probe P: does saving an Ends or Zone object replace it or merge it?
Do: In a scene, with **Kaela (level 1)** in the world, as GM open the console (F12) and paste this, then Enter: `(async () => { const out = [], full = { time: { on: true, mode: "eot" }, leave: { on: true } }, cut = { time: { on: true, mode: "eot" } }; const OP = foundry.data.operators ?? {}; const WAYS = { "1 forced replacement (==key)": p => { const i = p.lastIndexOf("."); return { [`${p.slice(0, i)}.==${p.slice(i + 1)}`]: cut }; }, "1b ForcedReplacement operator": p => ({ [p]: OP.ForcedReplacement.create(cut) }), "2 deletion key (-=leave)": p => ({ [p]: cut, [`${p}.-=leave`]: null }), "2b ForcedDeletion operator": p => ({ [p]: cut, [`${p}.leave`]: OP.ForcedDeletion.create() }), "0 plain update": p => ({ [p]: cut }) }; const kaela = game.actors.find(a => a.name.startsWith("Kaela")); const MAKE = { "Effect item (system.ends)": [() => Item.create({ name: "Probe P", type: "effect", system: { ends: full } }), "system.ends"], "applied Effect on Kaela (flags.twod12.ends)": [async () => (await kaela.createEmbeddedDocuments("ActiveEffect", [{ name: "Probe P", flags: { twod12: { ends: full } } }]))[0], "flags.twod12.ends"], "placed Zone (flags.twod12.zone)": [async () => (await canvas.scene.createEmbeddedDocuments("Region", [{ name: "Probe P", shapes: [{ type: "rectangle", x: 0, y: 0, width: 200, height: 200 }], flags: { twod12: { zone: full } } }]))[0], "flags.twod12.zone"] }; for (const [what, [make, path]] of Object.entries(MAKE)) for (const [way, upd] of Object.entries(WAYS)) { let d = null; try { d = await make(); await d.update(upd(path)); const v = foundry.utils.getProperty(d._source, path); out.push(`${what} | way ${way}: ${v?.leave ? "MERGED (leave kept)" : "REPLACED (leave gone)"}${v?.time?.on ? "" : " (time lost!)"}`); } catch (e) { out.push(`${what} | way ${way}: ERROR ${e.message}`); } try { await d?.delete(); } catch (e) {} } console.log(`PROBE P (${game.release.version})\n${out.join("\n")}`); })();`
Expect: It prints "PROBE P" and 15 lines (an Effect item, an applied Effect on Kaela, a placed Zone; each by five ways) and leaves no "Probe P" behind. Paste the lines in your report (they decide how the redesign's breaking version saves Ends and Zones, final-spec.md 2.9). "0 plain update" should say MERGED (today's problem); a way that says REPLACED with no "time lost" is the one to use.

### sparse-edit · v0.0.738 · An Effect edited in its sheet saves and reopens
Do: As GM, import the Condition **Hindered** (compendium Conditions) into the world, open it, change its rule (e.g. its value or a Boon), change its Ends, save, close and reopen it; then apply it to an **Orc Warrior** from the token HUD.
Expect: The change is kept after reopening, the rest of the rule reads as before (no field reset), and the Orc Warrior's applied Hindered works with the change. No console error.

### fx-editor-kinds · v0.0.737 · Every rule pane draws from the kind registry
Do: As GM, open **Kaela (level 1)**'s Feature Fireblood and the Condition **Slowed** (compendium Conditions), and an Effect of your own: add one rule of each kind (Add menu) and click each in the list. On a Moment rule, go through every Trigger; on an AP rule, every Timing.
Expect: Each pane draws with its sentence, no console error. The Moment's Does row offers only what its trigger runs (turn end: Damage; start of turn and of encounter: Grant Effect and Message; Mark Down: Message and +1 Escalation; enemy Strike miss, new in the list: +1 Escalation); Heal and Guard are gone. AP: Regain's amount goes −4 to 0, Turn start's 0 to 4; no "Max AP" toggle; a Basic Action line has no "per Encounter / Round". Fireblood and Slowed read as before.

### effects-cleanup · v0.0.735 · Effects still work after the legacy code left
Do: In a new world, open the Effect **Take Aim** (compendium Effects) and the Condition **Prone**: look at their Rules and Ends panes, change an end, save. Apply Take Aim to **Sylwen (level 1)** and Prone to an **Orc Warrior**. Hover both on the HUD and in the Effects catalog.
Expect: The panes open with no error (no "Old setting" or legacy pane); Ends offers End of Turn and Shake Off saves only; the saved change sticks. Each Effect shows its duration ("until the end of your turn") on the HUD, the catalog and the tooltip. The console shows no twod12 error.

