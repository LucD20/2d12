# Playtest 26, Actions in subsections: Weapon, Spells, Class

Lucas (2026-12-03, notes on v0.0.634): "Sheet actions subsections: Might be worth to separate Weapon and Spells under the actions as
subsections, in the token hud and sheet. [mockup]"

Mockup: `index.html` (one file, dark / light switch, Google Fonts, drawn by a small script from one list of Actions). Nothing is built.
Each option is drawn four times: the HUD's Actions tab and the sheet's Actions tab, for Kaela (level 1) and Sylwen (level 1). The HUD's deck is
at its real height (hud.css: 172 px, 129 px under the tab words); the heights are measured on the page.

## What it runs into

Both surfaces already sort Actions by Frequency (the HUD's columns: `hud.mjs colsOf`; the sheet's sections: `sheetmodel.mjs SECTION_ORDER`).
A group is a second way to sort the same Actions, so every option is an answer to "which of the two is the heading".

## The rule the mockup uses (question 1)

Read in this order:

1. **Weapon:** what the weapon in hand gives: the Weapon Attack and that weapon's Technique.
2. **Spells:** every other Action with the [Spell] trait, an [Innate] one too.
3. **Class:** what is left.

The [Weapon] trait alone can't be the rule: Quick Shots has it (and so do most Archer and Paladin cards), so Weapon would hold everything.

| | Class | Spells | Weapon |
|---|---|---|---|
| Kaela | (none: not drawn) | Blood Bloom, Cinder Stride, Fire Bolt | Weapon Attack |
| Sylwen | Quick Shots | (none: not drawn) | Circling Shot, Weapon Attack |

**An empty group is not drawn:** no header, no gap, no "none" line. The order is always Class, Spells, Weapon.

## The options

| | HUD, Kaela | HUD, Sylwen | Sheet, Kaela | Sheet, Sylwen |
|---|---|---|---|---|
| Today | 68 px | 68 px | 210 px | 246 px |
| A. Groups inside each Frequency | 102 px | 102 px | 275 px | 311 px |
| B. Groups in the place of the Frequency | 122 px | 99 px | 210 px | 246 px |
| C. The group over its Frequencies | 85 px | 62 px | 275 px | 311 px |

(The HUD scrolls past 129 px.)

- **A. Groups inside each Frequency.** The Frequency stays the heading (the HUD's columns, the sheet's sections). Inside each, a quiet word
  ("Spells", "Weapon") starts each group. New: that one word line (sans, normal case, the quiet ink, no rule, no fill). The smallest change to
  the code (a sort and a line). The same group's word is written once per Frequency, and the HUD pays a line for each.
- **B. Groups in the place of the Frequency.** The group is the heading. HUD: one column a group (the column head's own look, without the
  square: a group has no color); inside it the Frequency is a small line with its square, and each line keeps its Frequency's strip. Sheet:
  one section a group; each row writes its Frequency at its right end, the way a Reaction's row does today (`showFq`), so the sheet gets
  no new kind of line and is exactly as tall as today. The Weapon section's heading names the weapon in hand in the heading's note
  (`ps2-bsub`, the place "from other effects" has on Granted).
- **C. The group over its Frequencies.** Both headings, the group first. HUD: the Frequency columns stay as they are, side by side; the group's
  word sits over its own columns, a hairline between two groups. It costs one line of height, once, whatever the number of groups, and spends
  width. Sheet: one section a group; inside it a quiet line with the Frequency's diamond starts each Frequency.

## Recommendation: the group first, as C on the HUD and as B on the sheet

They are one idea (Weapon, Spells and Class are the headings, as his note asks) in the form each surface has room for.

- **The HUD is short and wide.** It shows five lines. A and B add a word line for each group or Frequency in a column: Kaela's Spells column
  in B is already 122 of 129 px at level 1, so a second spell pick scrolls. C adds 17 px once and puts the rest in width, which the bar has.
  Its risk is the other way: three groups of three Frequencies are nine columns (110 px each at least; today's limit is six, then "+N more").
- **The sheet is tall.** B reads as a stat block (a heading, its lines), adds no new kind of line and no height. A and C add 65 px for these
  two PCs and put a heading inside a heading. What B gives up: the Frequency is no longer a heading on the sheet, only a word with its diamond
  on each row; inside a group the rows are still in the Frequencies' order.
- If the same letter on both surfaces matters more: **C on both** (the sheet's C is A turned inside out, and it is the one that keeps both
  words as headings).

## Questions for Lucas (each with the default the mockup draws)

1. **The rule.** By where the Action comes from (the three lines above), not by the [Weapon] trait alone? Default: yes.
2. **Blood Bloom** (a Hallmark, [Innate] [Spell] [Sorcerer]): Spells or Class? Default: Spells (everything that reads [Spell] treats it as
   one, and the player looks for what she can cast in one place). The other reading gives Kaela a Class group with one Action in it.
3. **The order.** Class, Spells, Weapon (the signature first, the staple last, as the sheet's Frequencies go from Round to At will)?
   Default: yes. Or Weapon first, as the most clicked.
4. **The third group's word.** "Class", the class's own name ("Archer"), or "Other"? Default: "Class". An Action that is none of the three
   (a Talent's, a species') has no place yet: default, it goes under "Other", last.
5. **One group only** (a Paladin with no spell and no class Action left): is its heading still drawn? Default: yes, so a thing never changes
   place when a second group appears.
6. **Reactions.** The sheet's Reactions section and the HUD's Reactions tab are not grouped (Slip Away stays where it is). Default: not grouped.
7. **Granted and Escalation** stay above the groups, as today, ungrouped. Default: yes.
8. **The sheet's Favorites tab** and **NPCs** (the HUD's "Attacks", the NPC sheet): not grouped. Default: PCs' Actions tabs only.
9. **A weapon carried, not in hand** (Sylwen's Dagger): nothing of it is listed, as today. On the sheet (B, C) the Weapon heading's note
   names the weapon in hand; with two in hand, both ("Arming Sword, Dagger"). Default: yes; the HUD writes only "Weapon".
10. **The HUD's dragged order** (v0.0.588): a drag moves a line inside its group and Frequency only. Default: yes.

## Not checked, and what differs from the brief

- Drawn by hand from `hud.css` and `actor-sheets.css` / `system.css` values (the `--ui-*` tokens of `styles/tokens.css`, as the pt24 mockup
  did; `style-tokens.css` holds the older `--s-*` set), not with the system's stylesheets or in Foundry. The HUD's deck is at the page's
  width; its real width follows the screen.
- The HUD's tab words are drawn as the code has them (`HUD_TABS_PC`: Actions, Reactions, Basic; the Situational section is the right pane,
  not a tab). Only the Actions tab is drawn.
- The HUD's column heads (small capitals, spaced) are today's and are left alone; the new lines are in normal case.
- Distances and "Vs." are written from the cards, not computed (the Dagger's Weapon Attack as "1 sq."). No Opportunity Attack is drawn (the
  card is set aside in the book); if the PCs have it, it sits in Reactions and nothing changes.
- A fuller character (level 3 and up, three groups) is not drawn: the recommendation's width risk on the HUD is argued, not shown.
