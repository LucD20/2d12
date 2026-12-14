# Checklist triage B: the rule editor and the button inks

Slice: fx6-try-it, fx6-vtabs-ink, fx6-button-ink, fx6-code-view, fx6-ends-listing, fx6-rows-listing, fx6-listing, fx5-applied-edit (8 tests).
Result: **1 test NOW** (one editor pass), **1 line for the playtest** (Durgan), **4 dropped**. 8 tests become 2.

| id | decision | owner | new one-line Do (and Expect) | reason |
|---|---|---|---|---|
| fx6-try-it | MERGE with `fx6-editor-pass` (NOW) | Aveline, Tobin | Steps 3 and 4 of the pass: Sworn Blade's Try it; Heckle's rule with the Goblin Sneak's token. | It is the re-check of Lucas's own Fail ("Sworn Blade 'try it' fails"). t514 now runs Try it over every shipped rule and Sworn Blade / Low Blow through the sheet's context, t512 the verdicts, so Low Blow, Fireblood's Fire Bolt and Gothic Harness are dropped from the Do. Only a human sees: the real sheet picks Basic Attack, and a real token is read. |
| fx6-button-ink | MERGE with `fx6-editor-pass` (NOW) | Kaela | Step 1 of the pass: "+ New rule", a segment, "+ Add", in dark then light. | Re-check of Lucas's Fail (black text when selected), Rev 2. t514 checks only the CSS's specificity; whether Foundry's theme really loses is seen only on screen. One look, not twelve clicks. |
| fx6-code-view | MERGE with `fx6-editor-pass` (NOW) | Kaela | Step 2 of the pass: "{ }", a bogus key, Save. | t511 covers the check, the completion's list and the saved key order. Only the typing in Foundry is unseen (the text box, Save going off and on, Esc). Completion with ↑ ↓ Tab is dropped: a comfort, not a blocker. |
| fx5-applied-edit | MERGE with `fx6-editor-pass` (NOW) | Kaela | Step 5 of the pass: Vulnerable 2 from the token HUD, edited from the dock, "+ Add an ending". | Rev 1 (a fix to re-check) and the only test of an edit to an applied Effect reaching the dock, the hover card and Shake Off. Moved from Tobin to Kaela so the pass keeps one sheet open. |
| fx6-vtabs-ink | PLAYTEST: Durgan (the Rally half); the Version tabs half DROP | Durgan | Watch for: when Durgan uses Steel Yourself at 2 AP, the Rally window's chosen count and "Use" are bronze with light text, never a cream box with black text. | t515 checks both blocks. The Rally window opens by itself on Durgan's turn. The Version tabs are already looked at by `ai-bronze-hover` (Aveline's Smite, selected tab, both themes): no second test for the same button. |
| fx6-listing | DROP | - | - | Lucas passed fx6-when-edit, fx6-new-rule and fx6-name-search, which all open a rule and click its lines; t510 and t493 hold the lines, their order and every control's path. Nothing left that only a human sees. |
| fx6-ends-listing | DROP | - | - | t510 part 7 checks each ending as a line, an ending's own `when` and a Zone's four endings. "+ Add an ending" itself is clicked in step 5 of the pass. The `when` of an ending is edited by the same code as a rule's `when` (passed). |
| fx6-rows-listing | DROP | - | - | t510 checks the rows' lines and their `when`; a row's `when` is edited by the same code as a rule's (passed). "The Zone uses the new row after it is placed again" belongs to `fx5-zone-light`. First real use is when an Aura or a Zone is built: a fault shows there. |

## The one test that replaces five

### fx6-editor-pass · the rule editor in one pass (replaces fx6-try-it, fx6-button-ink, fx6-code-view, fx5-applied-edit; Rev 1)
Do: Dark theme. (1) Open **Kaela (level 1)**'s Fireblood, Details: click "+ New rule" twice, open the second rule, click a line's segment ("or less"), "+ Add"; switch to the light theme and look once. (2) On that rule press "{ }", add `"bogus": 1,` above `oncePer`, then remove it and Save. (3) Open **Aveline (level 1)**'s Sworn Blade, its rule, "Try it"; pick Smite in "They use". (4) With the **Goblin Sneak**'s token on the scene, "Try it" on the rule of **Tobin (level 1)**'s Heckle.
(5) Give Kaela Vulnerable 2 for 2 rounds (token HUD), open it from her dock, set the value to 3, "+ Add an ending", a Body Save (Shake Off); close and hover it in the dock.
Expect: (1) A selected or pressed button is filled bronze with light text in both themes, never black text or a cream box. (2) `bogus` shows "Line N … isn't a key" and Save is off; removed, Save works and the listing comes back. (3) Basic Attack is already picked: "Applies."; Smite: "Doesn't apply." (4) The enemy and distance lines are read, no red "couldn't read the creatures" line. (5) "+ Add an ending" opens its list; the dock shows Vulnerable 3, the hover card names the Body Save with Shake Off, and Shake Off is in Kaela's Situational tab. No console error.

## Playtest lines (by creature)

- **Durgan** (Steel Yourself at 2 AP): the Rally window's chosen count and "Use" are bronze with light text, Cancel and the other counts outlined. (was fx6-vtabs-ink)

## Totals

| decision | tests |
|---|---|
| NOW (merged into `fx6-editor-pass`) | 4 become 1 |
| PLAYTEST | 1 (Durgan) |
| DROP | 3 whole, plus half of fx6-vtabs-ink |
| **Left of the 8** | **2** |

## Notes for whoever merges the three slices

- `ai-rule-editor` (another slice) also opens Kaela's Fireblood, Details, in both themes. If it stays, it can be step 0 of `fx6-editor-pass` rather than a test of its own.
- `ai-bronze-hover` (another slice) is what makes the Version tabs half of fx6-vtabs-ink a duplicate. If that test is dropped, add to the pass's step 3: "on Aveline's Smite, the selected Version tab is bronze with light text".
- Step 5 assumes the token HUD can give Kaela Vulnerable as it did Tobin, and that Shake Off shows in any PC's Situational tab (not checked in Foundry).
