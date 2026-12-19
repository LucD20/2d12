# Fix plan: Lucas's notes on v0.0.880 and the Ash Cult encounter report (2026-12-19)

Status: built in v0.0.881 (Lucas: "Build v0.0.881"), all of Batch A and the answers; Q6 (Frays of Sleep on a second Strike) not found in the code: a checklist test watches it (n864-frays-less-damage Rev 1). Sources: Lucas's list, the encounter report "vs Ash Acolyte, Wolf, Ash Priest, Ash Templar (4 rounds)", three code reviews (HUD, magic, movement and report). Paths are under `foundry/twod12/` unless named.

New standing rule, recorded in `.claude/rules/foundry-style.md` ("Button labels"; t599 checks every chip): a chip or button label is at most 3 words, numbers not counted; the rest of the sentence is plain text.

## Batch A: plain bugs (no decision needed)

| # | Item | Cause found | Fix | Size |
|---|---|---|---|---|
| A1 | Fault Line can't be placed in range | `config.mjs:785 areaConfigOf` still forces `within: 0` on every Line (the v0.0.214 "a Line starts from you" rule), so v0.0.878's two-click placement never turns on. t596 only read template.mjs, so it passed. The chat card's Place Area chip writes no `within` either. | Pass the card's `within` for Lines; add `within` to the chip; a test that runs `areaConfigOf` on Fault Line. | S |
| A2 | The HUD Distance ignores Reach Spell | `hud.mjs hudDistance` reads the item's own Distance; the changed Distance (`actionChangesFor` + `changedView`) is only built when the Action is used. | Run the change on the HUD line (and check the sheet's range column). | S |
| A3 | Save Actions show "0 (0)" in the report's Actions table (Frays of Sleep, Fault Line, Pyre Burst) | Damage is credited to an Action row through `actLog`; Strikes pass it, the Save path (`saveActionCfg`, `inline.mjs saveDamage`) never does. The Offense "Dealt" column was right. | Carry the Action's log id through the Save card. | S |
| A4 | Mind Needle's Strained line logged twice | `statelines.mjs tierOk` matches "On a Tier 3" but the card says "On Tier 3", so a Tier 2 hit passes the gate and logs the line (the Effect chip correctly refused). | Accept "On Tier 3" / "On a Tier 3" (and the 2 forms). | S |
| A5 | The Ash Priest's Advance logged twice "from N7" | The Reaction stack's **Move back** puts the token back and refunds the AP but never voids the Advance's log line (Ctrl+Z does). | Move back voids the line, or shortens it on a partial move back. | S-M |
| A6 | Exhausted has no hover text, and does nothing on NPCs | Exhausted has no Condition item; `effects.mjs BARE_STATUSES` makes `@Condition[exhausted…]` a bare Foundry status on NPCs: no text, no rules, value and "(2 rounds)" dropped. PCs go through `sleep.mjs` (has a text, ignores the duration). So Frays of Sleep's T1 Exhausted 1 did nothing to the Ash Templar. | Text: S. Working on every creature: question Q7. | S / M |
| A7 | AP stamps stay after the mouse leaves a HUD line | Pure CSS: `hud.css:864` shows them on `:hover, :focus-within`; a clicked stamp keeps focus, so its line keeps them until you click elsewhere. | `:focus-visible` instead (keyboard only). | S |
| A8 | Minion "-1 Tick" | Floating text exists (`floattext.mjs`); a Minion's tick shows as a plain "−1". | Minions show "−1 Tick" / "−2 Ticks" in the pool's colour. | S |
| A9 | Long chip labels (the new rule) | 7 labels over 3 words: Mind Needle ("reduced by 1 level"), Hold the Hex ("Extend by 1 round"), Living Stone and Stonebind Grit ("Difficult Terrain"), Pounce ("Advances"), Needling Word ("2 Boons", borderline), and one unused constant in content.mjs (delete). | Shorten; a card-lint check in release-check so it stays. | S |
| A10 | Ember Toss deals Resolve | Lucas asked. A card change, not a rule change (the rules allow [R] on any Action). | `14-bestiary.md:405` then `bestiary.json`: [V] → [R] on all three rows. | S |

## Batch B: decisions for Lucas

| # | Item | What I found | Options |
|---|---|---|---|
| Q1 | Reach Spell's amount | Tirza and Ragde have Speed 5; their spells reach 4 to 8. Overcast Carry is +2 sq. for 1 Surge, so Reach Spell must beat it for 1 AP. | **+Speed** (as good as an Advance you don't make: 6 → 11); **double the Distance** (6 → 12, bands: first band only); **+6 sq., +4 per band** (data only); keep +3 at **0 AP**. |
| Q2 | When Reach Spell and Weapon Infusion end | Both last through the Action they change and end when you start the next one (or at end of turn), so the icon stays on the token after the spell. The log shows "(EoT)". If it also survived a later Action, the suspects are a free/granted use or a HUD Move; no runtime test covers it. | **End when the changed Action resolves** (the icon goes at once), or keep "until the next Action" and fix the paths that miss it. |
| Q3 | The note on a changed spell | There is already a data-only card line (`changesAction what:"actionLine"`, Weapon Infusion (Thrown) uses it). | **A static line**: "Reach Spell: Distance +3 sq." (S); or **a live line** under the Distance: "6 → 9 sq. (Reach Spell)" (M). |
| Q4 | The name for "metamagic" | Never decided. The book's category is "Talents That Modify Actions" (`set-aside/16-talents.md`, magic-design, talents-design); research notes say Overcast is the built-in metamagic; "casting techniques" was a rejected Sorcerer option. | Keep **"Talents That Modify Actions"** (no new word), name it (e.g. **"Casting Technique"** as a tag), or another word. |
| Q5 | Pounce's path | The code already lets the GM drag freely; only the words say "in a straight line" (book 14-bestiary.md:347, the card, the automation note). | **Any path up to its Speed, ending adjacent** (the words change); the same but **no Difficult Terrain** (like a Charge); keep the line. |
| Q6 | Frays of Sleep "only the first Strike" | The text means every Strike while it lasts, and Foundry rolls the 1d6 on every damage roll; the log can't show which. The Exhausted 1 part did nothing (A6). | Did the second Strike's damage card lack the "Frays of Sleep: N less damage" line? If so it's a bug to trace; if it was Exhausted you missed, A6 explains it. |
| Q7 | Exhausted on NPCs | Today Exhausted is a PC-only counter tied to Sleep. | **A valued Condition for every creature** that honours its duration (M), or keep it PC-only and remove it from NPC cards. |
| Q8 | The Features tab | The HUD has Actions / Reactions / Basic; the sheet already lists passives. | What it lists (Features only, or Features + passive Talents + Folk traits); what a click does (show the card, or open the sheet); NPCs too? |
| Q9 | Apply damage automatically | `autoApplyDamage`, world setting, default off; the "Full automation" preset turns it on. A Resist/Guard split row still waits for a click. | **Default on** for everyone, or only turned on in the playtest world. |

## Batch C: the encounter report (64%, Deadly)

- The Ash Acolyte becoming Strained is correct: the book makes a Minion with 1 tick left Bloodied or Strained by the pool of the damage (14-bestiary.md:97). Frays of Sleep took 2 ticks as Resolve.
- The Wolf looks over its 3 AP (Advance 7, Advance 6, Pounce at 2 AP). Pounce's own Setup Advance may be logged as a separate Advance line, or the Move back gap (A5) doubled a line. To check in the next report; not traced.
- Balance: Thaugrim took 91% and Durnik 94%; the Ash Templar's Searing Cut is where it came from. Exhausted and part of Frays doing nothing to it (A6) made it hit harder than written. Judge the CV after A6 is fixed, not on this fight.
- Untested in Foundry: everything since v0.0.865. Batch D of the v0.0.863 plan (Cuir Bouilli, Living Stone, the CombatTracker error) still needs its run.

## Answers (Lucas, 2026-12-19)

- Q1 Reach Spell: **Double the Distance** (first band only for banded spells). Needs a `times` field on `changesAction` distance: a protocol Step 3 extension, proposed before building.
- Q2: **ends when the changed Action resolves** (Reach Spell and Weapon Infusion). Check that Weapon Infusion's damage and traits are read before it ends.
- Q3: **a static line**; no new word, the category stays "Talents That Modify Actions".
- Q5 Pounce: **any path, ends adjacent**.
- Q6 Frays of Sleep: **the second Strike had no "less damage" line**: a bug to trace (first suspect: the traits passed at `actions.mjs` ~2441).
- Q7 Exhausted: **a valued Condition for every creature**, with its duration.
- Q8 Features tab: **Features, passive Talents and Folk traits, PCs and NPCs**; a click shows the card.
- Q9: **Apply damage automatically defaults to on.**
