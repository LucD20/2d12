# Classic's last surfaces, and the Reactions report (a mockup)

Nothing here is applied. The pages run the system's real modules and stylesheets in a browser, with Foundry stubbed.

## Files

- `classic-last.css`: Classic's paint, sections 26 to 34, to append to `styles/look-classic.css`. Paint only; it passes the paint rule of `t618` (checked with a copy of the test's own expressions).
- `classic-last-tokens.css`: 8 new colors (`--clr-seam`, `--clr-step-on`, `--clr-vig-strap`, `--clr-res-strap`, `--clr-side-ink`, `--clr-side-ink-2`, `--clr-boon-plate`, `--clr-bane-plate`), to append to `look-classic-tokens.css`.
- `reactions.css`: the Reactions report's layout and Modern colors (both looks). Classic's paint for it is section 34.
- `sizes.css`: no new `--look-*` token was needed. It holds one layout fix for both looks (Area height, below).
- `g1` to `g8` (`.html` + `.mjs`), `lib2.mjs`, `serve.mjs`, `page.css`: the pages. `lib2.mjs` imports `gallery/looks/rest/lib.mjs` and `cards.mjs`.
- `shoot.mjs`: `cd foundry/twod12 && node ../mockups/classic-last/shoot.mjs [g3 ...]`. It writes `shots/` and `shots/report.txt`.

`serve.mjs` also serves these stylesheets under `/foundry/twod12/styles/classic-last--NAME.css`. A picture named in a token (`--art-*`) is looked for beside the stylesheet that uses it, so the paint must be read from `styles/` to find its pictures.

## Shots

`sheets/` holds the pictures kept in git (Classic, dark beside light; `reactions-1` and `-2`: Modern beside Classic). `shots/` is made by `shoot.mjs` and is not kept.
Added at the review (2026-12-23): section 35 of `classic-last.css` (main buttons raised in every window), and in `sizes.css` the Encounter Builder's band colors, the World Clock's close button and date fields.

Each is Modern beside Classic, scale 2: `creation`, `initiative`, `logs`, `tools`, `builders`, `card`, `chat`, `reactions`, each as `-dark.jpg` and `-light.jpg`.

Last run: no page error, no box of another size between the looks (the chat cards of sections 8 and 17, which already have their own sizes, are left out of that count).

## What each group draws

1. `creation`: the creation window (Folk empty, Class, Level 1, Skills, Summary) and the Choices window.
2. `initiative`: the GM's window, a player's window, the Initiative chat card.
3. `logs`: Encounter Log (four tabs), Damage Report, the "encounter ends" pick window.
4. `tools`: World Clock (date folded and open), Cover height and its chat snapshot, Area height (Burst, Line).
5. `builders`: Create Button (three states), Generate Action, Encounter Builder (full, empty), NPC Builder tab.
6. `card`: the Action card on hover, under a sheet row, short, a Feature, in the HUD's card, in an item sheet, in chat, in the card window.
7. `chat`: the Reactions card while open (three states), Start of the Encounter (three states), trigger cards, Save card, damage card, the older damage card, Turn Log line, follow-up line, weapon card.
8. `reactions`: the Reactions report (next section).

## The Reactions report (group 8)

One `<details class="twod12 chat rxr">`, written right after the chat card that set the Reactions off. Closed: how many Reactions and how the trigger ended. Open: the trigger, one step per Reaction in the order they resolved, the ending; then Show on map. A click on a step opens its Action.

With no card to sit under it is a chat line of its own, and its closed line also names the trigger. Move back is on that closed line and in the open foot.

`reportHtml()` in `g8.mjs` is the proposed renderer. It replaces `chainSummaryHtml` (`stackpanel.mjs`) and the resolved card (`doneHtml`, `moment.mjs`). The last surface of the page shows today's two for the same states.

States drawn, closed and open: one Reaction that halved a held damage; three Reactions with a Tier, one spent; a movement (with Move back, and after it); a movement stopped; an Action that never happened; no recorded result ("Used"); Reactions cancelled by the GM.

Numbering: Reactions are 1 to n, as on the map's pins and in the live stack. The trigger and the ending have a mark, not a number, so "2" is the same Reaction everywhere.

### What chat already says, and what only the report says

Read from the code, not seen in Foundry:

- A Reaction's own card (`chatcards.mjs` attack or Save card, or its text card): its name, cost, target, the roll against the Defense, its Tier, its damage dice.
- A disrupted movement posts its own line (`moment.mjs`, `disruptMove`).
- The damage card shows the damage rolled and who took it. It does not show the held amount beside the final one.
- Only the report says: the order the Reactions resolved in; what each one answered and when; that one was spent with no effect and why the trigger never happened; the held damage beside the final one.
- Told twice: each Reaction's Tier (its own card and its step). On "against" and "landed" moments today's list is already under the card, so the report replaces it, it does not add to it.

### What building it needs

Callers of `openMoment` (`moment.mjs`), by the `base` each makes:

| Moment (base.kind) | Card to sit under | Its id today |
|---|---|---|
| attack rolled (`against`) | the attacker's Action card | `lastCardId` by actor: the newest card of that creature, a guess |
| damage landed (`landed`), a creature goes Down | the damage card | `lastCardId`: the newest damage card, a guess |
| damage about to land (`strike`, `damage`, `down`; held) | the damage card whose Apply was clicked | none: `damageMoment` gets `from` without a message id |
| Action about to be used (`use`, held) | its card is posted after the Reactions | none |
| forced movement, Save, effect about to apply (`use`, held) | the card whose button was clicked | none (`move.mjs` has `ctx.message.id`) |
| movement, standing up (`move`, `stand`) | none | own line |
| end of turn (`turnend`), a mark fell (`markdown`) | none | own line |

- The two `lastCardId` guesses pick the wrong card when another card is posted in between. Pass the message id from the click instead.
- A card posted after the Reactions resolve (a held Action): keep the report on the moment, and attach it when that creature's Action card is created. If the Action never happens there is no card: post the own line.
- Who may edit: `attachReactionChain` writes only when the client owns the card or is the GM, and falls back to a separate card. Send it to the GM by socket, as `followup.mjs` does, so a player's stack can write under another player's card.
- The buttons (`rxOpen`, `rxPan`, `rxBack`) read the state from the message's `rx` flag. Under another card the state needs a place there, for example `flags.twod12.rxr[<moment id>]`.
- A result that arrives late (an Opportunity Attack rolled after the stack closed, `registerLateResults`) is rewritten into the moment's own message today. Under a card it must rewrite the report in that card.
- `theme.mjs` themes `.twod12.chat` and `.twod12-rx-chain` after a card. The report has the class `twod12 chat`, so it is themed already.

Steps that lack stored data ("needs data"):

- How much each Reaction took off. `out.blocked` is written only when exactly one protecting Reaction was used (`moment.mjs` line 812). With two, store each one's amount (`row.out.blocked`).
- Why a damage changed when it was halved: the step shows the amount, not "half". Store the kind (`row.out.how`: `half`, `halfVigor`, `shared`).
- "When" is derived from `row.moment` and `row.kind`, both stored. The words are the table `WHEN` in `g8.mjs`; they are mine and need Lucas's reading.
- Why a Reaction was spent. `out.spent` is stored, the reason is not; the drawing says "no effect".
- The ending of a moment that holds nothing and has no attack ("goes on"): nothing is stored, so the report only says it went on.

## Markup copied by hand

- Window frames: `win()` of the earlier mockup, with each window's own classes from its `DEFAULT_OPTIONS`.
- The wrappers of the Action card (tooltip, sheet row, HUD card, item sheet): from `gallery/gallery.mjs` `WRAP`.
- The "encounter ends" model: from `escalation.mjs` `askEncounterEnd`.
- Generate Action: the fill that `genwindow.mjs` `_refresh` does.
- The NPC Builder tab's wrapper: from `actor-sheet-pc.hbs`.
- Group 8's chat: assembled by hand from the real card functions. Which cards a live Reaction posts, and in what order, was not checked in Foundry.
- Font Awesome glyphs are svg stand-ins inside `<i>`. The paint colors the `<i>`, never the svg.

## Faults in both looks

- Initiative: the "0" of an unused Boons or Banes stepper is 1.6 to 2.0 to 1 in light; a player's "Instinct +0" chip is 2.1 in dark. Classic paints both readable; Modern still has them.
- Area height: a stepper's number sits under its buttons (fixed in `sizes.css`, for both looks). "HT" on a dimmed row is faint in light.
- World Clock: the close button of the title bar takes the window's button style (`.clockwin button`). The "Set the date" fields overflow the 400 px window, and the checkbox sits above its label. The last two may come from my stand-in frame.
- Start of the Encounter: a long Action name is cut on the row being used ("ark Quarry 1A") at chat width.
- Damage Report: the lead text and the totals over the bar are near 4.4 to 1. Create Button: "Tier 1" and "Tier 3" labels are 3.3 and 3.9 in dark.
- Cover height and Area height: axis numbers and the Turn Log's small icon are under 4.5 (drawn, not text to read).
- `usedBarHtml` ("Reactions used") is no longer called (`moment.mjs` line 846). It can go.

## Unsure

- The hover card, the HUD's card, the card sent to chat, the Reactions card, the older damage card and the weapon card get a frame made of shadows (3 px), not the rim picture: the picture needs a border on every side, which is a size.
- The Action card keeps its frequency wash under the name. A leather band did not hold on every wrapper (the card in chat).
- The title-bar rule copies section 18's `!important` (one, on the header's background).
- Wells are near black in dark (the existing `--clr-well`). A text field and a result look alike there.
- The pick window's disabled Confirm (section 20, not mine) is not dashed like the other disabled buttons.

## Unpainted, not drawn

Heal window (`.twod12-healwin`: its frame is in section 26, its inside is not), Refresh menu, the applied-effect sheet (`.twod12-applied`), the Initiative popover (`.iwin-pop-portal`), `.usedlg`, `.hptip`, `.twod12-swap`, `.twod12-sbpop`, `.twod12-artcard`, `.twod12-trig-feed`, `.twod12-tests`, `.twod12-escore`, `.twod12-newchar`, `.twod12-reset`, `.twod12-exportchat`, `.twod12-rap`, `.twod12-fxtab`, `.btnmsg`, `.typedmsg`, `.catalog`, the old Save card (`.savecard`, `inline.mjs`).
