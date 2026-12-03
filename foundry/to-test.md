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
  she was the Strafe Archer); the NPCs Goblin Sneak, Orc Warrior, Grave Wisp, Ogre Chieftain.

## Characters and sheets

### pcs-level1 · v0.0.631 · The four level 1 PCs
Rev: 2
Do: In a new world, open the PCs compendium; import **Aveline (level 1)**, **Durgan (level 1)**, **Sylwen (level 1)** and **Kaela (level 1)** and open each sheet; drag one onto a scene.
Expect: Only these four PCs, no level 4 ones. Aveline has Binding Light and Shield of Faith (Appeal 2); Durgan has Lay On Hands and Rebuke (Mind 2); Sylwen has Quick Shots, Slip Away, the Recurve Bow with Circling Shot, and a Dagger; Kaela has Heartfire, Fire Bolt, Burning Ground and Cinder Stride (Body 2). Each sheet opens without an error, the token shows the PC's portrait and first name, and the HUD lists the Actions.

## Hiding

### hide-t3-bane · v0.0.631 · Hide's Tier 3 Bane is applied
Rev: 1
Do: With **Sylwen** out of an Orc Warrior's sight (or behind High Cover), target the Orc Warrior and use Hide until a Tier 3 lands. Then, as the GM, use **Seek** with that Orc Warrior.
Expect: The Orc Warrior gets the Effect **Hide (Tier 3)** (hover: 1 Bane on Seek and Point Out against the creature that hid, 1 round); its Seek against Sylwen shows 1 Bane in the roll; a Seek or another Action against anyone else has no Bane from it; the Effect is gone after 1 round. Hide's card no longer says "by hand".

## The HUD

## Starting a combat

### judge-start-free-map · v0.0.633 · The start of the encounter: the stack, then Judge in the Situational tab
Rev: 2
Do: Put **Aveline (level 1)**, **Durgan (level 1)** and two Orc Warriors on a scene and start the combat. As the GM, drag Durgan's row above Aveline's in the "Start of the Encounter" card, then click Resolve; while Durgan's question waits, click and target tokens on the map; answer it, then Aveline's.
Expect: The card lists both Paladins' Judge rows in turn order (0 AP), and the drag changes the order. On Resolve, only Durgan's Situational tab asks "Judge · Start of the encounter · 0 AP: Which creature?"; Aveline's opens only after Durgan answers (or skips). Selecting and targeting tokens works while a question waits; each picture picked is Judged; the card ticks each row and ends with the first turn's name.

### situational-offers · v0.0.632 · The Situational tab reads what a condition offers
Rev: 1
Do: Make **Aveline (level 1)** Prone (the token's conditions), open her HUD's Situational tab; then also make her Grabbed by an Orc Warrior; then remove both. Open the Prone condition's sheet (the conditions compendium), its Rules tab, and click the Stand grant.
Expect: Prone: a line "Prone" with Stand (filled) and Crawl (outlined), as before. Grabbed added: a second line "Grabbed · Immobilized" with Break Free. Both removed: the lines are gone. Prone's sheet shows a grant whose Gives reads **Offers it**, with the sentence "Offers Stand in the Situational tab while this effect lasts". Durgan's Lingering line with Shake Off is unchanged.

## The roll dialog

## Chat cards

## Conditions and their Tiers

### quick-shots-hindered · v0.0.631 · Quick Shots' 3 AP Version applies Hindered
Rev: 1
Do: With **Sylwen (level 1)**, target an Orc Warrior and use Quick Shots' 3 AP Version; apply the damage.
Expect: On any Tier, the Orc Warrior becomes Hindered (EoT) by itself, with no click on an Effects button.

### hindered-ends-line · v0.0.631 · A condition's hover card says when it ends
Rev: 1
Do: Make an Orc Warrior Hindered (EoT) with **Sylwen**'s Quick Shots (3 AP), then hover its Hindered in the Effect dock.
Expect: Its Ends line reads "At the end of the turn (EoT)", not "Until removed".

### speed-halved-or-reduced · v0.0.631 · Halving and a reduction don't stack
Rev: 1
Do: Make **Aveline (level 1)** (Speed 5) Strained, then Hindered; read her Speed on the HUD.
Expect: Speed 2 (5 − 2 is 3, 5 halved is 2: the lower), not 1. With Hindered alone 2, with Strained alone 3.

### shake-off-one-click · v0.0.631 · Shake Off opens its Save at once
Rev: 1
Do: Give **Durgan (level 1)** a Lingering (an Orc Warrior's Barbed Javelin, or the Situational tab's Add), then click Shake Off in his HUD's Situational tab.
Expect: The Save's roll window opens at once (no click on the chat card first); its result ends, halves or keeps the Lingering as before. The card's Save button still works if clicked again.

## Movement

### whole-squares · v0.0.631 · A movement costs whole squares
Rev: 1
Do: In combat, with a **Grave Wisp** (flying, elevation above 0), use Advance and drag it 6 squares in one or two drags.
Expect: The strip reads whole squares left (never "5.74 sq"); a drag within the squares left costs no new AP and starts no new Advance.

## Reactions and Judge

### rejudge-situational · v0.0.633 · Re-judge as a Reaction, enemies only
Rev: 2
Do: With **Aveline (level 1)** Judging a Grave Wisp, beside **Sylwen** and two Orc Warriors, bring the Grave Wisp Down. Use Aveline's Judge from the Reactions prompt.
Expect: A Reactions prompt (its timer, the stack) offers Aveline's **Judge (0R)**, "the creature Aveline marked goes Down"; no "went Down" chat card for Judge. Use: her Situational tab asks "Judge · Mark fell · 0R: Which creature?" with only the Orc Warriors standing (not Sylwen, not the wisp); the one picked is Judged as a Reaction (Staggered warns; Pass offers nothing). Also: target Sylwen and use Judge (1 AP): she is not Judged.

## Areas, light and Cover

## Ending an encounter and resting

## The Encounter Log

### log-pt25 · v0.0.631 · The log's moves and Lingering ticks
Rev: 1
Do: With an **Orc Warrior** (Speed 5), drag 10 squares in one turn (2 AP); give **Sylwen (level 1)** a Lingering and end her turn; open the Encounter Log.
Expect: The Orc's line reads "Advance 10 (2A)"; Sylwen's Lingering damage is in Sylwen's own turn (with its source), not in the next creature's, even when its card is applied after the turn passed.

## Windows

