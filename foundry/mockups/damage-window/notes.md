# The damage roll window (mockup, 2026-12-14)

Lucas: "do you think we should do a damage dialog like pf2 does? You click, opens a dialog with each instance of damage and what each thing is adding to the roll, you can add extra damage rolls etc. Which we can then mostly discard this and mockup a damage roll window".

A mockup only: nothing in `foundry/twod12` changed, nothing committed. Read at v0.0.756.

- `index.html`: the six screens (built by `node build.mjs`; the cards by the system's `chatcards.mjs`, the window by hand in `rolldlg.mjs`'s markup, with the system's real stylesheets).
- `screen-1.png` to `screen-6.png`: one picture a screen (`node shots.cjs`; it also checks for cut text and text past its window: none).
- `damage-window.css`: the only new CSS (43 rules under `.twod12.rolldlg.dmgwin`, `--ui-*` tokens only, no hex).

## The idea

The chat card keeps one button, **Damage**. It opens a window that is the roll window's sibling (`rollwindow.mjs`): the same frame and gold-ruled head, the same folding groups, the same lines with a box to tick, the same result box with each term over its source's name, the same footer with one filled button.

From top to bottom:

1. **The head:** the Action's name, who rolls, and the Tier each target got, drawn as the card's own Tier line (its Tier color, the target's picture, the damage as the card writes it).
2. **The damage:** what is in the roll without asking. One line a contribution: the weapon's dice, the Modifier, a dice rule (Smite dice), an Effect's extra damage. A grey box is fixed; a ticked box is an Effect that can be left out of this roll; a dash is one that doesn't apply, its reason written under it in red.
3. **Extras:** what the player may add. First the fixed row (Empowered by hand, "+ Extra damage"), then one line an optional extra, unticked, its cost at the right of its line ("1 AP · once an encounter", "once a round"). Any number can be ticked.
4. **The result box:** one line an **instance** of damage (a pool and a type, and a target when they differ), its terms each over its source's name, its sum at the right. This is what is rolled.
5. **The footer:** what the roll will cost or spend, and **Roll damage**.

Every line starts with the pool's mark (heart: Vigor, brain: Resolve) and ends its amount with the type's letters in the type's color, so a line says which instance it joins.

## The screens

1. **One extra to choose.** Sylwen's Basic Attack (Hunting Bow), Tier 2 against the Orc Warrior. The damage: 1d4!+1 Pi (Hunting Bow), +2 (Modifier). Extras: Steady Draw unticked, "1 AP · once an encounter", "2dE more, as the weapon's damage. The Escalation die is a d6 now." Result: Vigor, Pierce: 1d4! + 3.
2. **Two extras ticked, one typed by hand.** Tobin's Basic Attack (Dirk), Tier 3 against the Goblin Sneak. Open Season on the Goblin is an automatic line (ticked, can be left out). Dirty Fighting (2d4! Ps to Resolve, "for each Boon that counts on this roll: 2") and a second once-a-round extra are both ticked. "+ Extra damage" added a typed line: dice, pool, type, a name. Three instances in the result. The footer names what is spent. Beside it, the Extras group later in the round: "Dirty Fighting · second use (Low Blow)" offered, and an extra already used, off with its reason.
3. **Several targets.** Kaela's Fire Bolt with Carry: one roll, Tier 3 on the Orc Warrior, Tier 2 on the Goblin Sneak. "Each target" has a block a creature (the roll window's own sub-blocks): its Tier's dice, Stoke's dice (one target only), the Empowered die with a pick of the creature it goes to, and Resistance / Weakness as a note ("Not rolled: taken off when the damage is applied"). One result line a target.
4. **Two damages in one Action.** Aveline's Smite (2 AP), Tier 3: Slash to Vigor (Longsword, Modifier), Holy to Resolve (Smite dice, 1 more on Tier 3). "Smite dice as d8s" doesn't apply and says why. The Empowered die has a pick of the damage it joins. Two result lines.
5. **An extra that can't be paid.** Sylwen with no AP: Steady Draw stays listed, off, with "Can't be added: you have no AP left (it costs 1 AP)." No hover.
6. **Light.** Screen 1 with the light tokens.

## Choices I made

- **A sibling of the roll window, not a pick window.** The brief names both; the roll window is the closer relative (lines to tick, a result, a Roll button), and it is the system's own window (an ApplicationV2 like `pickwindow.mjs`, never a DialogV2). It would be `class DamageWindow` beside `RollWindow`, drawing from a pure `dmgdlg.mjs`.
- **Lines for contributions, the result box for instances.** A contribution is a line; the instances only appear in the result. The alternative (a group an instance) breaks when an extra's instance is new (Dirty Fighting's Resolve Psychic on a Vigor Pierce attack).
- **Two groups only: "The damage" (automatic) and "Extras" (your choice).** Several targets add "Each target", as the roll window does.
- **The cost is on the line, at the right, AP in bold ink.** The reason a line is off is the line's second text, in the Bane color, as "Doesn't apply" is in the roll window.
- **An unticked extra's amount is struck through,** as an unticked line's is in the roll window (v0.0.654: "the strike says it").
- **Picks inside a line** (the creature the Empowered die goes to, the damage it joins) use the roll window's Version buttons. Today both are asked by a pick bar after the click (`chooseEmpowered`).
- **Resistance and Weakness are notes, not terms:** they are counted at Apply today (per pool, with choices), and the window does not change that.
- **No roll mode select, no Target button in the footer:** the damage follows its card's roll and its card's targets.
- **Nothing is spent before Roll damage.** Closing the window spends nothing and the card's Damage button is still there.
- **No hover text anywhere;** the close button and the cross have an `aria-label`.
- **Stand-ins (not the game's):** "Twist the Knife" (a second once-a-round extra: none exists for Tobin), "Lamp oil" (the typed extra), Resistance Fire 3 and Weakness Fire 2, every number (the Tiers' dice, the Modifiers, Escalation 2 and 3, 2 Boons). Real: Steady Draw, Dirty Fighting, Low Blow, Open Season, Fire Bolt and Carry, Stoke, Smite and its dice, Empowered's rules.

## What changes against today

- **Gone from the card:** "+ Steady Draw (1 AP: 2dE)" (`actions.mjs steadyOffer`) and every "+ <name>" once-a-round extra (`bonus.mjs extraChoices`, `chatcards.mjs extraBtns`, `data-twod12="rollDamageExtra"`). The card's foot is the target and Damage on every card.
- **B3 is not needed:** no "+ N" fold, no in-card list, no rule on the letters of target + extra (build-plan.md questions 1 to 3, 5 and 7 are answered by the window; question 6, a second real extra to test with, still stands).
- **Two extras at once become possible.** Today a click on an extra rolls the damage with that one only.
- **Steady Draw with no AP** is off with its reason before the click; today it warns after it (`actions.mjs:2238`). The same for an extra used this round or this encounter (today the button is just missing).
- **Low Blow's second use** says so on its line; today it reads "+ Dirty Fighting" again.
- **New:** an extra damage typed by hand; an automatic Effect left out of one damage roll; Empowered added by hand at the damage (today only in the roll window, before the roll).
- **Could move in (questions 4 and 5):** the Empowered pick bar and the Critical's pick bar.
- **Unchanged:** the roll window (Smite's "Spend 1R" stays there: it is paid before the roll), the damage written into the card, Apply, Resistance / Weakness at Apply, the GM's "Roll the damage again" (keeps what was chosen, spends nothing twice).

## A modifier key to roll straight (asked in the brief)

**Does the roll window have it?** Partly, and not on the window itself:

- The HUD: a per-player setting "Skip roll dialog" (`hudSkipDialog`) rolls at once with the dialog's defaults, and **Shift does the opposite of the setting** (`hud.mjs:943`: `skip = setting !== shift`; `rollwindow.mjs askAction`, `o.skip`). If something stops the roll, the window opens anyway and says why.
- An Art's card: a click goes straight to the chat, Shift opens the dialog (`actions.mjs:599`, `artcard.mjs:65`).
- The sheet: Shift on an Action means something else (`noGrant`), so the sheet has no skip.
- A chat card's Damage button reads no key today (`twod12.mjs:510`).

**Should the damage window have it? Yes, the same rule as the HUD:** Shift-click on Damage does the opposite of "Skip roll dialog". Straight means: everything automatic in, no optional extra, no typed extra. Nothing is lost by skipping, since an extra is never ticked by default.

## Questions for Lucas

1. **Does Damage always open the window, or only when there is something to choose?** With nothing optional (Smite in screen 4) the window is one more click. *Recommendation: always open (one habit, and Empowered and "+ Extra damage" are always there); Shift-click and "Skip roll dialog" roll straight.*
2. **Is an extra ever ticked by default?** *Recommendation: no. A cost or a once-a-round use is never spent without a click.*
3. **Who may type an extra damage ("+ Extra damage")?** *Recommendation: everyone who can roll the damage; its line on the card carries its name and "by hand", as the roll window's by-hand Boons do.*
4. **The Empowered pick (which creature, which damage) moves into the window?** Today a pick bar asks after the click. *Recommendation: yes, as drawn; the pick bar stays for a straight roll.*
5. **The Critical's extra (the card's Critical row, always optional) becomes a line in Extras?** Today a pick bar asks before its die is rolled. *Recommendation: yes: "Critical · your choice", ticked by default being the one exception to question 2, since it costs nothing. Not drawn.*
6. **Resistance and Weakness in the window:** shown to the GM only, or to players too? They can give away a creature's line. *Recommendation: follow the setting that hides the enemy Defenses (`hideDef`): hidden from players when it is on.*
7. **An automatic Effect can be unticked for one roll (Open Season in screen 2)?** *Recommendation: yes, as in the roll window; a fixed part of the Action (the weapon, the Modifier, a dice rule) can't.*
8. **Several targets and a once-a-round extra (Dirty Fighting, "against each target, its own Boons"):** one tick for every target it can count on, or one a target? *Recommendation: one tick in Extras, its amount written in each target's block (they differ by Boons); Low Blow's second use is its own line.*
9. **"Roll the damage again" (GM):** rolls straight with what was chosen, or opens the window with those ticks? *Recommendation: straight, as today.*
10. **The name on the button when something is paid:** "Roll damage · 1 AP", as the roll window's "Roll · 2 AP"? *Recommendation: yes (not drawn: no screen has a paid extra ticked).*

## Lucas's answers (2026-12-14)

"Yes, but one thing: It needs to allow multiple damage additions and never prevent a toggle, just a warning like 'used this round already' is enough". All ten questions: the recommendations. Changes to the mockup: "+ Extra damage" adds any number of lines; no extra is ever off: one already used this round, or Steady Draw with no AP, can still be ticked and shows its warning on the line ("used this round already", "no AP left"). Replaces B3; built when his next checklist arrives.

Steady Draw ticked with no AP left: its 2dE are rolled and no AP is spent (Lucas, 2026-12-14: "Yes, no AP spent is fine, since the warning is enough").
