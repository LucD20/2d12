# The settings window, redesigned: a mockup (2026-12-16)

Lucas: "Mock up the redesign". Nothing in the system is changed. The names, hints, choices and defaults are v0.0.799's, word for word (`module/settingsui.mjs` and each key's `register`).

## The files

- `A.html` (`A.png`): the GM's view, the Table tab, the Rules group. Two rows differ from their defaults (Apply damage automatically: saved; Party Momentum: not saved yet). The preset "Hide numbers from players" is open and lists the three settings it would change. The footer counts 3 changes not saved (the other two are in Initiative and Reactions).
- `B.html` (`B.png`): a player's view. No Table tab; the Reaction alerts group; nothing changed; the filter empty; Save is greyed.
- `C.html` (`C.png`): the other layout, same content as A with no list at the left: a tab is one page, the groups one under the other, a line of links to jump to a group, the filter at its right. Drawn at full height; in Foundry the window would scroll.
- `settings.css`, `settings.js` (the settings' data and the page's behavior), `shoot.mjs` (the screenshots; it also checks nothing is wider than the window).

The pages work: tabs, groups, the filter, presets (open, Apply), every control, Reset, Reset group, Save and Cancel.

## The choices I made

- **Colors:** the system's `--ui-*` tokens, copied into `settings.css` (as `checklist-673` does), not `style-tokens.css`'s older `--s-*` set. The only other colors are the four turn-order colors, which are those settings' values.
- **The mark** sits under the control: "changed (default Off)  Reset", and "changed, not saved" while the edit waits for Save. The list at the left says "2 changed" under a group's name.
- **A switch is a small rectangle** with On / Off written beside it, not a round pill.
- **A preset** is an outlined button with its state in it: "changes 3" or "matches" (green: the one color with a meaning here). Open, it lists each setting, its group and "Off → On"; Apply changes the form only, and Save saves.
- **"Defaults" on Table leaves Party Momentum and the Creature Tags alone**: they are the table's state, not a preference.
- **"Full show"** is my guess: Roll animation on, the roll windows back, Area animations Full, floating numbers on, sounds on, the pulse on.
- **"Reloads the page"** is a line of its own under the hint (in the warning ink), so I took that sentence out of the two hints.
- **A player doesn't see "Time bar above the chat (GM)"**, a client setting only a GM uses.
- **The filter** searches the open tab, shows every match under its group's heading, and says "2 more in Me" with a link when the other tab has matches.
- **No icons** in the list of groups (today's accordions have one each): the words are enough, and it avoids the kit look.
- **Source Serif 4** only on a group's title (21 px); everything else Source Sans 3.

## Open questions

1. A (the list at the left) or C (one page a tab)? My pick: A; C is simpler to build and nearer today's accordions.
2. Should "changed" mean "differs from the default" (drawn) or only "not saved yet"? Drawn: both, in one mark.
3. Party Momentum and Creature Tags are state more than settings. Should they move out of this window later (Momentum is already on the Combat Strip)?
4. Which settings does "Full show" set? And should "Fast testing" also turn off the Reaction alerts' pulse and callouts?
5. "Seconds shown" has no range in the system, so it is drawn as a number box alone. A range (0 to 30)?
6. Light theme: not drawn (the window would follow Foundry's Applications scheme, as the other windows do).
7. Where it opens from: a "2d12 Settings" button in Foundry's Configure Settings (a settings menu). Foundry's own 2d12 list would then be empty or gone; keybindings stay in Configure Controls.

## Lucas's pick and the text audit (2026-12-16)

- "I like B": the layout of A and B (the list of groups at the left) is the one to build; C is not taken.
- The texts follow v0.0.800's audit (Wikipedia, "Signs of AI writing"): a hint never repeats its name, says only the Off case or a fact, no filler or "not X but Y"; a group's line only where it says more than its title (What players see).
